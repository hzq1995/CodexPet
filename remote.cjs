// SPDX-License-Identifier: MIT
// Local Desktop metadata and event markers only. No SSH, no credentials or server access.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const {promises:io}=fs
const UUID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const sshHost=h=>typeof h==='string'&&/^remote-ssh(?:-discovered)?:[^\s\x00-\x1f]{1,240}$/i.test(h)
const clean=v=>typeof v==='string'?v.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,100):''
function inventory(file,titles){
  const {DatabaseSync}=require('node:sqlite')
  const db=new DatabaseSync(file,{readOnly:true,allowExtension:false,timeout:40})
  try{
    const hosts=new Map(),names=new Map()
    const row=db.prepare("select value from settings where scope='global' and key='thread-project-membership-host-ids'").get()
    for(const [id,h] of Object.entries(JSON.parse(row?.value||'{}'))){
      if(UUID.test(id)&&sshHost(h))hosts.set(id,h)
    }
    if(titles&&hosts.size){
      for(const row of db.prepare("select value from settings where key='thread-descriptions-v1' and scope like 'electron-owner-atoms:%'").all()){
        for(const [id,v] of Object.entries(JSON.parse(row.value)))if(hosts.has(id)&&clean(v))names.set(id,clean(v))
      }
    }
    return {hosts,names}
  }finally{db.close()}
}
function marker(l){
  // Accept only known log emitters. Never interpret message bodies as events.
  if(l.length>16384 || !l.includes('Id='))return
  const m=/^(\S+) info \[([a-zA-Z-]+)\] (.+)$/.exec(l)
  if(!m)return
  const at=Date.parse(m[1]),msg=m[3]
  if(!Number.isFinite(at))return
  let state,hint,start=false,end=false,key='conversationId'
  if(m[2]==='AppServerConnection' && msg.startsWith('response_routed ') && msg.includes(' errorCode=null ')){
    const method=/ method=turn\/(start|steer|interrupt)(?: |$)/.exec(msg)?.[1]
    if(method){
      end=method==='interrupt';start=method==='start'
      state=end?'cancelled':'thinking'
    }else if(/ method=thread\/readState\/update(?: |$)/.test(msg))hint='read'
    else return
  }else if(m[2]==='cumberbatch'&&msg.startsWith('cumberbatch_safety_decision ')){
    hint='prediction';key='sourceThreadId'
  }else if(m[2]==='host-app-server-manager'&&/^Reasoning summary (?:item completed|part added) /.test(msg)){
    state='thinking';key='threadId'
  }else if(m[2]==='electron-message-handler'&&msg.startsWith('[desktop-notifications] received turn-complete ')){
    end=true;state='success'
  }else return
  const id=new RegExp('(?:^| )'+key+'=([a-f0-9-]+)(?: |$)','i').exec(msg)?.[1]
  if(!id||!UUID.test(id))return
  const candidate=/(?:^| )(?:turnId|sourceTurnId)=([a-f0-9-]+)(?: |$)/i.exec(msg)?.[1]
  const turn=candidate&&UUID.test(candidate)?candidate:undefined
  if(hint)return {id,at,hint,turn}
  return {at,id,state,start,end,turn}
}
// These two messages are hints, never activity. A read receipt can also be
// generated just by opening a chat. Match both after the last known progress,
// including the exact source turn of the follow-up prediction.
function reconcile(prev,e,initial=false){
  if(prev&&e.at<prev.at)return prev
  if(e.hint){
    if(!prev||prev.end||!prev.turn||prev.state==='waiting')return prev
    if(e.hint==='prediction'&&e.turn!==prev.turn)return prev
    const next={...prev,[e.hint]:e.at}
    if(Math.abs(next.read-next.prediction)<=90000){
      return {id:prev.id,at:e.at,turn:prev.turn,since:prev.since,state:'success',
        start:false,end:true,inferred:true,initial}
    }
    return next
  }
  if(prev?.end&&!e.start){
    if(e.turn&&prev.turn&&prev.turn!==e.turn&&!e.end){
      return {...e,since:e.at,start:true,initial}
    }
    if(!prev.inferred&&!e.end)return prev
  }
  if(e.end&&e.turn&&prev?.turn&&e.turn!==prev.turn)return prev
  return {...e,since:e.start||!prev?e.at:prev.since,initial}
}

function roots(local){
  return [path.join(local,'Codex','Logs'),path.join(local,'Packages','OpenAI.Codex_2p2nqsd0c76g0','LocalCache','Local','Codex','Logs')]
}
function watchRemote({home,local=process.env.LOCALAPPDATA,onChange,showTitles=()=>true,now=Date.now}){
  if(!local)return ()=>{}
  const file=path.join(home,'.codex-global-state.sqlite')
  const logs=new Map(),deferred=new Map(),routes=new Map()
  let stopped=false,busy=false,first=true,refresh=0,indexAt=0,privacy,lastStamp,hosts=new Map(),names=new Map()
  const ttl=1800000
  function updateIndex(time){
    const enabled=showTitles()
    if(!enabled)names.clear()
    if(indexAt>time&&enabled===privacy)return
    indexAt=time+3500
    try{
      const st=fs.statSync(file),stamp=st.size+'|'+st.mtimeMs
      if(lastStamp===stamp&&enabled===privacy&&privacy!==undefined&&time-lastScan<15000)return
      const idx=inventory(file,enabled)
      hosts=idx.hosts;names=idx.names;lastStamp=stamp;privacy=enabled;lastScan=time
    }catch{}
  }
  let lastScan=0
  async function discover(time){
    if(refresh>time)return
    refresh=time+5500
    const days=new Set()
    for(const t of [time,time-86400000,time+86400000])days.add(new Date(t).toISOString().slice(0,10).replaceAll('-','/'))
    for(const root of roots(local))for(const day of days){
      const dir=path.join(root,day)
      try{
        for(const f of await io.readdir(dir,{withFileTypes:true})){
          if(!f.isFile()||!/^codex-desktop-[\w-]+\.log$/i.test(f.name))continue
          const p=path.join(dir,f.name)
          if(!logs.has(p))logs.set(p,{pos:0,part:''})
        }
      }catch{}
    }
    for(const f of logs.keys())if(![...days].some(d=>f.includes(path.normalize(d))))logs.delete(f)
  }
  async function tail(f,c,events,time){
    let h
    try{
      const st=await io.lstat(f)
      if(!st.isFile()||st.isSymbolicLink()||st.size===c.pos)return
      if(st.size<c.pos){c.pos=0;c.part=''}
      const pos=Math.max(c.pos,st.size-4*1024*1024)
      h=await io.open(f,'r')
      const b=Buffer.alloc(st.size-pos),{bytesRead}=await h.read(b,0,b.length,pos)
      const lines=((pos===c.pos?c.part:'')+b.toString('utf8',0,bytesRead)).split('\n')
      if(pos>c.pos)lines.shift()
      const part=lines.pop()||''
      c.part=part.length<=16384?part:'';c.pos=pos+bytesRead
      for(const l of lines){
        const ev=marker(l.trimEnd())
        if(ev&&time-ev.at<=ttl&&ev.at<=time+60000)events.push(ev)
        // Also learn the host for a newly created conversation before SQLite is updated.
        const route=l.includes('ownerRoutePath=/local/')&&/^\S+ info \[electron-message-handler\] IAB_LIFECYCLE received browser sidebar owner sync .* ownerRoutePath=\/local\/([\da-f-]+)\?hostId=([^ &]+)/.exec(l)
        if(route&&UUID.test(route[1])){
          try{const host=decodeURIComponent(route[2]);if(sshHost(host))routes.set(route[1],host)}catch{}
        }
      }
    }catch(err){if(err.code==='ENOENT')logs.delete(f)}
    finally{if(h)await h.close().catch(()=>{})}
  }
  async function tick(){
    if(busy||stopped)return
    busy=true
    try{
      const time=now(),events=[]
      updateIndex(time)
      await discover(time)
      for(const [f,c] of logs){if(stopped)return;await tail(f,c,events,time)}
      if(stopped)return
      for(const e of events.sort((a,b)=>a.at-b.at)){
        const row=reconcile(deferred.get(e.id),e,first)
        if(row)deferred.set(e.id,row)
      }
      const ready=[]
      for(const [id,e] of deferred){
        if(time-e.at>ttl){deferred.delete(id);continue}
        const host=hosts.get(id)||routes.get(id)
        if(host)ready.push({...e,host,remote:true,description:showTitles()?names.get(id):undefined})
      }
      onChange(ready)
      first=false
    }finally{busy=false}
  }
  void tick()
  const timer=setInterval(tick,1500)
  return ()=>{stopped=true;clearInterval(timer);names.clear();deferred.clear()}
}
module.exports={marker,inventory,watchRemote,sshHost,reconcile}

