// SPDX-License-Identifier: MIT
'use strict'
const {app,shell,ipcMain,screen,dialog} = require('electron')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {monitor}=require('./monitor.cjs')
const root=path.join(process.env.LOCALAPPDATA||os.homedir(),'CodexPet')
const home=process.env.CODEX_HOME||path.join(os.homedir(),'.codex')
const settings=path.join(root,'options.json')
let options={titles:true,quiet:false,folded:false,scale:100,roam:false,pika:true,dragon:!fs.existsSync(settings)}
try{const conf=JSON.parse(fs.readFileSync(settings));for(const key of Object.keys(options))if(key==='scale'){if(Number.isInteger(conf.scale)&&conf.scale>=50&&conf.scale<=160)options.scale=conf.scale}else if(typeof conf[key]==='boolean')options[key]=conf[key]}catch{}
const packRoot=path.join(root,'pets')
let library=require('./packs.cjs').scan(packRoot)
let revision=0
try{
  const saved=JSON.parse(fs.readFileSync(settings)).pack
  options.pack=library.packs.find(p=>p.id===saved)?.id||''
}catch{options.pack=''}
function packView(){
  const selected=library.packs.find(p=>p.id===options.pack)
  return {packs:library.packs.map(({id,name})=>({id,name})),revision,
    custom:selected?{...selected,revision}:null}
}
const empty={available:false,rows:[],count:0,target:{state:null,sessionId:null,task:null}}
let current=empty,tray=null,publish=null,stop=null,paused=false,last='',names=new Map()
const threads=require('./threads.cjs')
const loadTitles=threads.titles(path.join(home,'session_index.jsonl'))
let updateHeads=()=>{}
function save(){
  try{fs.writeFileSync(settings,JSON.stringify(options))}catch{}
}
function readTitles(){names=loadTitles(options.titles&&!paused)}
function model(){
  return {rows:current.rows.map(r=>({...r,title:label(r)})),paused}
}
function label(r){
  return (options.titles&&(names.get(r.id)||r.description))||('会话 '+new Date(r.since).toTimeString().slice(0,5)+' · '+r.id.slice(-4))
}
function emit(){
  readTitles()
  const {count,available,target}=current
  const view={...target}
  if(view.state && options.quiet && !['success','error','waiting'].includes(view.state))view.task='__SILENT__'
  const key=JSON.stringify(view)
  if(publish && key!==last){
    publish(view); last=key
    console.info('[CodexPet] '+(view.state||'idle')+' active='+count+' ssh='+current.rows.filter(r=>r.remote).length)
  }
  if(tray && !tray.isDestroyed())tray.setToolTip('Codex Pet · '+(paused?'已暂停':!available?'等待本地会话':count?count+' 个任务进行中':'空闲'))
  updateHeads()
}
function run(){
  if(!stop && !paused)stop=monitor({home,remote:true,showTitles:()=>options.titles&&!paused,onChange:s=>{current=s;emit()}})
}
function toggle(){
  paused=!paused
  if(paused){stop?.();stop=null;current=empty;names.clear();emit()}
  else {emit();run()}
}
async function focus(id){
  if(!/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)||!current.rows.some(r=>r.id===id))return
  const row=current.rows.find(r=>r.id===id)
  const url='codex://threads/'+id+(row.remote?'?hostId='+encodeURIComponent(row.host):'')
  try {
    await shell.openExternal(url)
    if(row.end)updateHeads.dismiss(id,row.at)
  }
  catch{dialog.showErrorBox('Codex Pet','无法打开会话，请检查本机的 Codex 桌面客户端。')}
}
function about(){
  dialog.showMessageBox({type:'info',title:'关于 Codex Pet',message:'Codex Pet  2.1.0',detail:
    '独立的社区桌宠，与 OpenAI、DeepSeek 无官方关联。\n\n基于 PC2005-cloud/dsh-pet v0.4.15 修改，代码遵循 MIT 许可。支持在 GPT龙娘、Pika 和鲸鱼娘之间切换。增加了本地与 SSH 会话联动、头顶气泡、自动动作轮换、宠物缩放和单文件启动器。\n\n鲸鱼娘「大肥鱼」原型「溟月」出自 @上善无形，女仆鲸鱼娘由 @ZipZipPipe 设计。素材沿用上游版本，遵循 CC BY-NC-SA 4.0，限非商业使用。\n\nhttps://github.com/PC2005-cloud/dsh-pet',
    buttons:['知道了','上游仓库','素材许可','完整声明'],defaultId:0,cancelId:0}).then(({response})=>{
      if(response===1)shell.openExternal('https://github.com/PC2005-cloud/dsh-pet')
      if(response===2)shell.openExternal('https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans')
      if(response===3)shell.openPath(path.join(__dirname,'NOTICE.txt'))
    })
}
function attach(write){
  publish=write
  updateHeads=threads.connect({ipcMain,app,options,save,model,packView})
  // A generated title may arrive seconds after the first task event.
  const sync=setInterval(()=>{
    if(paused||!options.titles||!current.rows.length)return
    const before=names;readTitles()
    if(before!==names)updateHeads()
  },3000)
  app.once('before-quit',()=>clearInterval(sync))
  app.on('before-quit',()=>{stop?.();stop=null})
  ipcMain.on('codex:controls',(ev,key)=>{
    if(!threads.isOverlay(ev))return
    if(key==='pause')toggle()
    if(key==='about')about()
    if(key==='quit')app.quit()
    if(key==='open-packs'){void shell.openPath(packRoot);return}
    if(key==='refresh-packs'){
      library=require('./packs.cjs').scan(packRoot)
      revision++
      if(!library.packs.some(p=>p.id===options.pack))options.pack=''
      save();emit()
      if(library.errors.length)void dialog.showMessageBox({type:'warning',message:'部分角色包无法加载',detail:library.errors.slice(0,6).join('\n')})
      return
    }
    if(library.packs.some(p=>p.id===key)){
      options.pack=key;save();emit();return
    }
    if(['pika','dragon','whale'].includes(key)){
      const previous=options.dragon?'dragon':options.pika?'pika':'whale'
      if(options.pack||previous!==key){
        options.pack=''
        options.dragon=key==='dragon'
        if(!options.dragon)options.pika=key==='pika'
        save();emit()
      }
      return
    }
    if(key==='titles'||key==='quiet'||key==='roam'){
      options[key]=!options[key];save();emit()
    }
  })
  ipcMain.on('codex:open',(ev,id)=>{
    if(!threads.isOverlay(ev)||typeof id!=='string')return
    void focus(id)
  })
  app.whenReady().then(run)
}
module.exports={attach,about,bindTray:t=>{tray=t;console.info('[CodexPet] native tray scale='+screen.getPrimaryDisplay().scaleFactor+' forced='+app.commandLine.hasSwitch('force-device-scale-factor'));emit()}}
