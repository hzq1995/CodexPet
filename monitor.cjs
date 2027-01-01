// SPDX-License-Identifier: MIT
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const {watchRemote}=require('./remote.cjs')
const {promises: io} = fs
const ID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'
const FILE = new RegExp('^rollout-[\\dT_:-]+-(' + ID + ')\\.jsonl$', 'i')
const SSH_IDLE = 4*60_000, ACTIVE = 20*60_000, HISTORY = 30*60_000, CELEBRATE = 9000
const MAX_LINE = 8192, TAIL = 384*1024
const labels = {thinking:'正在思考', working:'正在执行', result:'整理结果', waiting:'等你确认', success:'已结束', error:'执行出错', cancelled:'已中断'}
const phrases = {thinking:'让我想一想…',working:'正在忙着干活',result:'正在整理结果',waiting:'有件事等你确认',success:'这一轮完成啦！',error:'出错了，点我查看',cancelled:'这一轮已中断'}

// Inspect only the structured prefix. Quoted tool output and nested user messages
// cannot become events. Discard the rest of even very long lines without decoding it.
function event(prefix) {
  const m = /^\s*\{"timestamp"\s*:\s*"([^"]+)"\s*,\s*(?:"ordinal"\s*:\s*\d+\s*,\s*)?"type"\s*:\s*"(event_msg|response_item)"\s*,\s*"payload"\s*:\s*\{\s*"type"\s*:\s*"([a-z_]+)"/.exec(prefix)
  if (!m) return
  const at = Date.parse(m[1])
  if (!Number.isFinite(at)) return
  const kind = m[3]
  if (m[2]==='event_msg') {
    switch (kind) {
      case 'task_started': case 'turn_started': return {at,state:'thinking',start:true}
      case 'task_complete': case 'task_completed': case 'turn_completed': return {at,state:'success',end:true}
      case 'turn_aborted': case 'task_aborted': return {at,state:'cancelled',end:true}
      case 'task_failed': case 'turn_failed': case 'error': return {at,state:'error',end:true}
      case 'exec_approval_request': case 'apply_patch_approval_request':
      case 'request_user_input': case 'approval_request': return {at,state:'waiting'}
      case 'exec_command_begin': case 'mcp_tool_call_begin': case 'patch_apply_begin': return {at,state:'working'}
      case 'exec_command_end': case 'mcp_tool_call_end': case 'patch_apply_end': return {at,state:'result'}
      case 'user_message': case 'agent_message': case 'agent_reasoning': return {at,state:'thinking'}
    }
  } else {
    switch (kind) {
      case 'reasoning': return {at,state:'thinking'}
      case 'web_search_call': case 'image_generation_call': case 'local_shell_call':
      case 'function_call': case 'custom_tool_call': {
        const name = /"name"\s*:\s*"([\w.-]+)"/.exec(prefix.split(/"(?:input|arguments)"\s*:/,1)[0])?.[1]
        return {at,state:/^(?:request_user_input|request_user_input_async)$/.test(name) ? 'waiting' : 'working'}
      }
      case 'custom_tool_call_output': case 'function_call_output': return {at,state:'result'}
    }
  }
}
class Timeline {
  constructor(){this.rows=new Map()}
  apply(id,e,now,initial=false){
    if (!e || now-e.at>HISTORY || e.at>now+60_000) return
    const prev = this.rows.get(id)
    if (prev && (e.at<prev.at || (prev.end && !prev.inferred && !e.start && !e.end))) return
    if(e.remote&&prev?.at===e.at&&prev.end===!!e.end&&!!prev.inferred===!!e.inferred){
      prev.description=e.description;prev.host=e.host;return
    }
    const row={id, at:e.at, state:e.state, end:!!e.end,
      since:e.start || !prev ? e.at : prev.since,
      announce:!!e.end && !e.inferred && !initial && e.state!=='cancelled'}
    if(e.remote)Object.assign(row,{remote:true,inferred:!!e.inferred,host:e.host,description:e.description,since:e.since||row.since})
    this.rows.set(id,row)
  }
  snapshot(now){
    const rows=[]
    for(const [id,r] of this.rows){
      if(now-r.at>(r.end?HISTORY:ACTIVE)){this.rows.delete(id);continue}
      // Absence of SSH activity is neither a request for input nor a completion.
      // Keep the row in memory so the next marker can resume the same turn.
      const remoteActivity=r.remote&&!r.end&&r.state!=='waiting'
      if(remoteActivity&&now-r.at>=SSH_IDLE)continue
      rows.push({...r,label:remoteActivity?'进行中':labels[r.state]})
    }
    rows.sort((a,b)=>Number(a.end)-Number(b.end) || b.at-a.at)
    const active=rows.filter(r=>!r.end)
    const waiting=active.find(r=>r.state==='waiting')
    const done=rows.find(r=>r.announce && now-r.at < CELEBRATE)
    const pick=waiting || done || active[0]
    const count=active.length
    let target={state:null,task:null,sessionId:null}
    if(pick){
      const suffix=pick.end && count ? '  ·  还有 '+count+' 个任务' : count>1 ? '  ·  '+count+' 个任务':''
      target={state:pick.state,task:phrases[pick.state]+suffix,sessionId:pick.id}
    }
    return {rows:rows.slice(0,count+8),count,target}
  }
}

// Keep at most one unfinished prefix, including when a JSONL record spans many writes.
function consume(cursor, data, receive) {
  for (let i=0;i<data.length;){
    const nl=data.indexOf(10,i)
    const stop=nl===-1?data.length:nl
    if(!cursor.skip && cursor.line.length<MAX_LINE){
      cursor.line=Buffer.concat([cursor.line,data.subarray(i,Math.min(stop,i+MAX_LINE-cursor.line.length))])
    }
    if(nl===-1) break
    if(!cursor.skip) receive(event(cursor.line.toString('utf8')))
    cursor.line=Buffer.alloc(0)
    cursor.skip=false
    i=nl+1
  }
}
function monitor({home=process.env.CODEX_HOME||path.join(os.homedir(),'.codex'),onChange,now=Date.now,remote=false,showTitles}){
  const root=path.resolve(home,'sessions')
  const files=new Map(), timeline=new Timeline(), pending=new Set()
  let closed=false, scanning=false, reading=false, available=false, watch, debounce, last='', lastSent=0
  let lastTarget={state:null,task:null,sessionId:null}
  function send(){
    if(closed) return
    const time=now(), item=timeline.snapshot(time), next=item.target
    // Do not restart a video on every fast tool response.
    if(next.state && !['success','error','waiting'].includes(next.state) &&
        ['working','result','thinking'].includes(lastTarget.state) && time-lastSent<3000
        && item.rows.some(r=>r.id===lastTarget.sessionId && !r.end)
        && (next.state!==lastTarget.state || next.sessionId!==lastTarget.sessionId)) item.target=lastTarget
    const key=JSON.stringify([available,item])
    if(key===last)return
    if(item.target.state!==lastTarget.state || item.target.sessionId!==lastTarget.sessionId) lastSent=time
    last=key;lastTarget=item.target
    onChange({...item,available:available||item.rows.some(r=>r.remote)})
  }
  async function read(file){
    const c=files.get(file)
    if(!c||c.ignore||closed)return
    let h
    try {
      const st=await io.lstat(file)
      if(!st.isFile() || st.isSymbolicLink() || !st.size)return
      if(st.size===c.pos && c.seen)return
      h=await io.open(file,'r')
      if(!c.seen || st.size<c.pos){
        const meta=Buffer.alloc(16384)
        const {bytesRead}=await h.read(meta,0,meta.length,0)
        const first=meta.toString('utf8',0,bytesRead).split('\n',1)[0].split(/"base_instructions"\s*:/,1)[0]
        if(!/"originator"\s*:\s*"Codex Desktop"/.test(first) || /"source"\s*:\s*\{\s*"subagent"/.test(first)){
          if(bytesRead>=meta.length || meta.subarray(0,bytesRead).includes(10))c.ignore=true
          return
        }
        c.pos=0;c.line=Buffer.alloc(0);c.skip=false
      }
      // Windows can retain an old write time while a log is open. Use the length and
      // complete event timestamps, never the directory mtime, to decide activity.
      let start=c.pos
      if(st.size-start>TAIL){
        start=st.size-TAIL
        c.skip=true;c.line=Buffer.alloc(0)
      }
      const buf=Buffer.alloc(st.size-start)
      const {bytesRead}=await h.read(buf,0,buf.length,start)
      if(closed)return
      const time=now()
      consume(c,buf.subarray(0,bytesRead),e=>timeline.apply(c.id,e,time,c.initial && !c.seen))
      c.pos=start+bytesRead;c.seen=true
    }catch(e){if(e.code==='ENOENT'){files.delete(file);timeline.rows.delete(c.id)}}
    finally{if(h)await h.close().catch(()=>{})}
  }
  async function drain(){
    if(reading||closed)return
    reading=true
    try{
      while(!closed && pending.size){
        const batch=[]
        for(const f of pending){batch.push(f);pending.delete(f);if(batch.length===5)break}
        await Promise.all(batch.map(read))
        send()
      }
    }finally{reading=false}
  }
  function add(file,initial){
    const m=FILE.exec(path.basename(file))
    if(!m)return
    if(!files.has(file))files.set(file,{id:m[1],pos:0,initial,seen:false})
    if(!files.get(file).ignore)pending.add(file)
  }
  function beginWatch(){
    if(watch||closed)return
    try{
      watch=fs.watch(root,{recursive:true},(_,s)=>{
        if(closed||!s|| !/^\d{4}[\\/]\d\d[\\/]\d\d[\\/]rollout-[a-f0-9T:_-]+\.jsonl$/i.test(s))return
        add(path.join(root,s),false)
        clearTimeout(debounce);debounce=setTimeout(drain,120)
      })
      watch.on('error',()=>{watch?.close();watch=null})
    }catch{}
  }
  async function scan(initial=false){
    if(scanning||closed)return
    scanning=true
    try{
      const dirs=async (dir,digits)=>(await io.readdir(dir,{withFileTypes:true})).filter(d=>d.isDirectory()&&digits.test(d.name)).map(d=>path.join(dir,d.name))
      const years=await dirs(root,/^\d{4}$/)
      available=true;beginWatch()
      for(const y of years.reverse()){
        for(const m of (await dirs(y,/^\d\d$/)).reverse()){
          for(const day of (await dirs(m,/^\d\d$/)).reverse()){
            if(closed)return
            for(const file of await io.readdir(day,{withFileTypes:true})){
              if(!file.isFile()||!FILE.test(file.name))continue
              const f=path.join(day,file.name)
              if(!files.has(f)) add(f,initial)
            }
          }
          void drain()
        }
      }
    }catch{available=false}
    finally{scanning=false;void drain();send()}
  }
  function poll(){
    for(const [file,c] of files){
      if(!c.ignore && (!watch || timeline.rows.has(c.id) || !c.seen || Date.now()-c.lastCheck>=30000 || !c.lastCheck)){
        pending.add(file);c.lastCheck=Date.now()
      }
    }
    void drain();send()
  }
  const stopRemote=remote?watchRemote({home,showTitles,now,onChange:rows=>{
    if(closed)return
    for(const e of rows)timeline.apply(e.id,e,now(),e.initial)
    send()
  }}):()=>{}
  void scan(true)
  const timer=setInterval(poll,1500),refresh=setInterval(scan,30000)
  return ()=>{closed=true;stopRemote();clearInterval(timer);clearInterval(refresh);clearTimeout(debounce);watch?.close();pending.clear()}
}
module.exports={event,consume,Timeline,monitor}
