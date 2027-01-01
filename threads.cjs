// SPDX-License-Identifier: MIT
'use strict'
const fs=require('node:fs')
const path=require('node:path')
const {fileURLToPath}=require('node:url')

// The log updates a row on almost every token or tool call. Order running
// rows by turn start, so that unrelated activity never swaps two click targets.
function threadRows(snapshot,hidden,quiet){
  return snapshot.rows.filter(r=>(!r.end || hidden.get(r.id)!==r.at) &&
    (!quiet||r.end||r.state==='waiting')).sort((l,r)=>
      Number(!!l.end)-Number(!!r.end) || (l.end ? r.at-l.at : l.since-r.since) || l.id.localeCompare(r.id))
}
function titles(file){
  let signature='',map=new Map()
  return function read(enabled){
    if(!enabled){signature='';map.clear();return map}
    let fd
    try{
      const {size,mtimeMs}=fs.statSync(file),stamp=size+':'+mtimeMs
      if(stamp===signature)return map
      fd=fs.openSync(file,'r')
      const buf=Buffer.alloc(Math.min(size,8*1024*1024))
      const n=fs.readSync(fd,buf,0,buf.length,size-buf.length)
      const fresh=new Map()
      for(const line of buf.toString('utf8',0,n).split('\n')){
        if(!line)continue
        try{
          const {thread_name,id}=JSON.parse(line)
          if(typeof id!=='string'||typeof thread_name!=='string')continue
          const name=thread_name.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,240)
          if(name)fresh.set(id,name)
        }catch{}
      }
      map=fresh;signature=stamp
    }catch{}finally{if(fd!==undefined)fs.closeSync(fd)}
    return map
  }
}
function isOverlay(ev){
  try{
    if(ev.senderFrame!==ev.sender.mainFrame)return false
    const u=new URL(ev.senderFrame.url)
    return u.protocol==='file:'&&path.normalize(fileURLToPath(u)).toLowerCase()===
      path.join(__dirname,'runtime','electron-helper','index.html').toLowerCase()
  }catch{return false}
}
function connect({ipcMain,app,options,save,model,packView=()=>({})}){
  const subscribers=new Set(),hidden=new Map()
  let last=''
  const send=(force=false)=>{
    if(!subscribers.size)return
    const {rows,paused}=model()
    for(const [id,at] of hidden)if(at<Date.now()-1800000)hidden.delete(id)
    const list=paused?[]:threadRows({rows},hidden,options.quiet)
    const data={...packView(),paused,pika:options.pika,dragon:!!options.dragon,roam:options.roam,scale:options.scale,titles:options.titles,quiet:options.quiet,
      count:rows.filter(r=>!r.end).length,folded:options.folded,
      rows:list.map(r=>({id:r.id,remote:!!r.remote,inferred:!!r.inferred,label:r.label,
        title:r.title,state:r.state,end:r.end,endedAt:r.end?r.at:0}))}
    const next=JSON.stringify(data)
    if(!force&&next===last)return
    if(force)console.info('[CodexPet] overlay ready, rows='+data.rows.length+' collapsed='+data.folded)
    last=next
    for(const wc of subscribers)if(!wc.isDestroyed())wc.send('codex:threads',data)
  }
  ipcMain.on('codex:listen',e=>{
    if(!isOverlay(e))return
    const wc=e.sender
    if(!subscribers.has(wc)){
      subscribers.add(wc)
      wc.once('destroyed',()=>subscribers.delete(wc))
      wc.once('did-start-navigation',()=>subscribers.delete(wc))
    }
    send(true)
  })
  ipcMain.on('codex:fold',(e,value)=>{
    if(!isOverlay(e)||typeof value!=='boolean')return
    options.folded=value;save();send(true)
  })
  send.dismiss=(id,at)=>{
    const r=model().rows.find(r=>r.end&&r.id===id&&(!at||r.at===at))
    if(r){hidden.set(id,r.at);send()}
  }
  ipcMain.on('codex:dismiss',(e,id)=>{if(isOverlay(e))send.dismiss(id)})
  ipcMain.on('codex:scale',(e,value)=>{
    if(!isOverlay(e)||!Number.isInteger(value)||value<50||value>160)return
    options.scale=value;save();send()
  })
  app.on('before-quit',()=>subscribers.clear())
  return send
}
module.exports={threadRows,titles,connect,isOverlay}
