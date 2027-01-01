// SPDX-License-Identifier: MIT
'use strict'
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const slots=['idle','thinking','working','result','waiting','success','error','clicks','drag','impacts','sleep','travel']
function readPack(dir){
  const stat=fs.lstatSync(dir)
  if(!stat.isDirectory()||stat.isSymbolicLink())throw Error('目录无效')
  const file=path.join(dir,'pet.json')
  const info=fs.lstatSync(file)
  if(!info.isFile()||info.size>65536)throw Error('pet.json 无效或超过 64 KiB')
  const {name,actions}=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''))
  if(typeof name!=='string'||!name.trim()||name.length>32||/[\x00-\x1f]/.test(name))throw Error('角色名称无效')
  if(!Array.isArray(actions?.idle)||!actions.idle.length)throw Error('缺少 idle')
  const groups={}
  for(const [slot,clips] of Object.entries(actions)){
    if(!slots.includes(slot)||!Array.isArray(clips)||!clips.length||clips.length>128||
        (slot==='sleep'&&clips.length!==3))throw Error('动作组无效 '+slot)
    groups[slot]=clips.map(clip=>{
      if(typeof clip!=='string'||!/^[-_\p{L}\p{N} ]{1,96}\.webm$/u.test(clip)||
          /^(con|prn|aux|nul|com\d|lpt\d) *\./i.test(clip))throw Error('只支持包内 WebM 文件')
      const target=path.join(dir,clip)
      const meta=fs.lstatSync(target)
      if(!meta.isFile()||meta.size<4)throw Error('文件无效 '+clip)
      const fd=fs.openSync(target,'r')
      try{
        const head=Buffer.alloc(4)
        fs.readSync(fd,head)
        if(head.readUInt32BE()!==0x1a45dfa3)throw Error('视频头无效 '+clip)
      }finally{fs.closeSync(fd)}
      return clip.slice(0,-5)
    })
  }
  const rest=groups.idle[0]
  for(const slot of slots)groups[slot]??=slot==='travel'?[]:slot==='sleep'?[rest,rest,rest]:[rest]
  return {id:'pack:'+path.basename(dir),name:name.trim(),base:pathToFileURL(dir+path.sep).href,groups}
}
function scan(root){
  const packs=[],errors=[]
  try{
    fs.mkdirSync(root,{recursive:true})
    for(const entry of fs.readdirSync(root,{withFileTypes:true})){
      if(!entry.isDirectory()||entry.isSymbolicLink()||entry.name.startsWith('.'))continue
      try{packs.push(readPack(path.join(root,entry.name)))}
      catch(e){errors.push(entry.name+' · '+e.message)}
    }
  }catch(e){errors.push(e.message)}
  return {packs,errors}
}
module.exports={readPack,scan}
