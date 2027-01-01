// SPDX-License-Identifier: MIT
// One deck per pet window. Keep it independent of the short-lived animation bubble.
;(()=>{
  'use strict'
  // threadRows already orders each group. Use the newest completion first
  // without changing the order of the expanded list.
  class ThreadRotation{
    constructor(){
      this.rows=[]
      this.id=null
      this.latest=null
    }
    sync(rows,held=false){
      this.rows=[...rows.filter(r=>r.end),...rows.filter(r=>!r.end)]
      const first=this.rows[0]
      const latest=first?.end?first.id+'@'+first.endedAt:null
      const selected=this.rows.find(r=>r.id===this.id)
      // Leave a new completion pending while the pointer is over the title.
      if(held&&selected)return selected
      const row=(!selected||(latest&&latest!==this.latest))?first:selected
      this.latest=latest
      this.id=row?.id??null
      return row
    }
    get index(){return this.rows.findIndex(r=>r.id===this.id)}
    next(){
      if(this.rows.length)this.id=this.rows[(this.index+1)%this.rows.length].id
    }
  }
  // Only real interaction restarts the timeout. Frequent Codex status pushes
  // refresh the UI without keeping an unattended list open.
  class FoldWhenIdle{
    constructor(eligible,fold,clock=globalThis){
      this.eligible=eligible
      this.fold=fold
      this.clock=clock
      this.id=null
    }
    cancel(){
      if(this.id!==null)this.clock.clearTimeout(this.id)
      this.id=null
    }
    sync(reset=false){
      if(reset||!this.eligible())this.cancel()
      if(this.id!==null||!this.eligible())return
      this.id=this.clock.setTimeout(()=>{
        this.id=null
        if(this.eligible())this.fold()
      },15000)
    }
  }
  if(typeof window==='undefined'){module.exports={ThreadRotation,FoldWhenIdle};return}
  const bridge=window.petBridge
  if(!bridge?.watchCodex)return
  const paths={
    more:'M5 12h.1m6.9 0h.1m6.9 0h.1',
    grip:'M9 5h.1M15 5h.1M9 12h.1M15 12h.1M9 19h.1M15 19h.1',
    back:'M15 5l-7 7 7 7',
    play:'M6 4l13 8-13 8z',
    adjust:'M3 7h5m4 0h9M3 17h10m4 0h4M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
    pause:'M8 5v14m8-14v14',
    power:'M12 3v9M6 6a9 9 0 1 0 12 0',
    up:'m5 10 7 7 7-7',
    close:'m6 6 12 12M18 6 6 18'
  }
  const icon=id=>{
    const node=document.createElementNS('http://www.w3.org/2000/svg','svg')
    node.setAttribute('viewBox','0 0 24 24');node.setAttribute('aria-hidden','true')
    const d=document.createElementNS(node.namespaceURI,'path')
    d.setAttribute('d',paths[id]);node.appendChild(d)
    return node
  }
  const make=(tag,name)=>{const el=document.createElement(tag);el.className=name;return el}
  let snapshot={rows:[],folded:false},pet,box,head,list,signature='',offsetKey=''
  let grip,more,tools,back,view='',page=''
  let current,fold,symbol,title,phase,position,pressed=null,timer=null
  const rotation=new ThreadRotation()
  const rotateMs=4000
  const autoFold=new FoldWhenIdle(()=>Boolean(
    box?.isConnected&&!box.hidden&&!view&&!snapshot.folded&&snapshot.rows.length>1&&
    !pet.dragState?.active&&!pet.scaleActive&&!box.matches(':hover')&&
    !box.querySelector(':focus-visible')
  ),()=>setFolded(true))
  function setFolded(value){
    if(snapshot.folded===value)return
    snapshot.folded=value
    bridge.foldCodex(value)
    draw()
  }
  function held(){return current.matches(':hover,:focus-visible')}
  function stopRotation(){
    clearTimeout(timer)
    timer=null
  }
  function paintCurrent(){
    const previous=rotation.id
    const lastCompletion=rotation.latest
    const locked=!current.hidden&&held()
    const r=rotation.sync(current.hidden?[]:snapshot.rows,locked)
    const total=rotation.rows.length
    if(previous!==rotation.id||lastCompletion!==rotation.latest||locked||total<2)stopRotation()
    if(!r)return
    if(timer===null&&!locked&&total>1){
      timer=setTimeout(()=>{
        timer=null
        if(!current.isConnected||current.hidden)return
        if(!held())rotation.next()
        paintCurrent()
      },rotateMs)
    }
    window.petStatus.render(current,symbol,r)
    title.textContent=r.title
    phase.textContent=r.label
    position.hidden=total<2
    position.textContent=(rotation.index+1)+'/'+total
    const caption=(r.remote?'SSH · ':'')+r.title+' · '+r.label
    current.title=caption+(r.inferred?' · 根据客户端活动推断本轮已结束':'')+' · 在 Codex 中打开'
    current.setAttribute('aria-label','在 Codex 中打开 '+caption)
  }
  const nodes=new Map()
  const clamp=(v,min,max)=>Math.max(min,Math.min(v,max))
  function place(){
    if(!pet?.pos||!box||box.hidden||!box.isConnected)return
    const bounds=pet.visibleClampRect()||{x:0,y:0,w:innerWidth,h:innerHeight}
    const x0=Math.max(0,bounds.x)+9,y0=Math.max(0,bounds.y)+9
    const x1=Math.min(innerWidth,bounds.x+bounds.w)-9,y1=Math.min(innerHeight,bounds.y+bounds.h)-9
    const offset=pet.winOffset,centre=offset.x+pet.halfW
    const top=offset.y+pet.size*.100-(pet.cpGroups?8:0),foot=offset.y+pet.height+12
    const avail=Math.max(110,x1-x0)
    const width=Math.min(294,avail)
    const above=top-y0,below=y1-foot
    const compact=box.classList.contains("folded")
    const ideal=view==='main'?146:view==='settings'?266:view?90:compact?37:49+36*Math.min(snapshot.rows.length,4)
    const flip=above<ideal&&below>above
    const space=flip?below:above
    const side=space<Math.min(ideal,84)
    const maxHeight=Math.min(4,Math.max(1,Math.floor(((side?y1-y0:space)-49)/36)))*36+4
    // Reserve the same space for every title so the bubble never moves on rotation.
    const w=compact?(current.hidden?'max-content':Math.min(280,avail)+'px'):width+'px'
    const toolHeight=Math.min(221,Math.max(65,(side?y1-y0:space)-49))
    const key=[w,maxHeight,avail,toolHeight].join(':')
    if(box.dataset.size!==key){
      box.style.width=w;box.style.maxWidth=avail+'px';tools.style.maxHeight=toolHeight+'px';list.style.maxHeight=maxHeight+'px';box.dataset.size=key
    }
    const b=box.getBoundingClientRect()
    let x=clamp(centre-b.width/2,x0,x1-b.width)
    let y=flip?foot:top-b.height
    if(side){
      const left=offset.x+pet.hitRect.x-b.width-8
      const right=offset.x+pet.hitRect.x+pet.hitRect.w+8
      x=clamp(left>=x0?left:right,x0,x1-b.width)
      y=offset.y+pet.halfH-b.height/2
    }
    y=clamp(y,y0,y1-b.height)
    x=Math.round(x);y=Math.round(y)
    const tail=Math.round(clamp(centre-x,18,b.width-18))
    const k=[x,y,flip,side,tail,b.width,b.height].join('|')
    if(k===offsetKey)return
    offsetKey=k
    box.classList.toggle('below',flip);box.classList.toggle('side',side)
    box.style.left=x+'px';box.style.top=y+'px'
    box.style.setProperty('--tail',tail+'px')
    pet.syncInputRegions()
  }
  function create(r){
    const li=make('div','cp-row')
    const link=make('button','cp-open'),close=make('button','cp-close')
    const badge=make('span','cp-ssh'),name=make('span','cp-name'),label=make('span','cp-status')
    const symbol=make('span','cp-symbol'),text=make('span','cp-phase-name')
    label.append(symbol,text)
    badge.textContent='SSH';link.append(badge,name,label);close.append(icon('close'))
    li.append(link,close)
    link.addEventListener('click',()=>bridge.codexOpen(r.id))
    close.addEventListener('click',()=>bridge.dismissCodex(r.id))
    close.title='从头顶移除这条记录'
    return {li,link,close,name,badge,symbol,text}
  }
  function open(next){
    view=next
    pet.deckOpen=!!view
    pet.cpEditing=!!view&&view!=='main'
    draw()
  }
  function scalePet(value){
    if(!pet||!Number.isInteger(value)||value===pet.cpScale)return
    pet.cpScale=value
    const size=Math.round(pet.cpBase*value/100)
    if(pet.size===size)return
    pet.stopThrow();pet.stopMove()
    const cx=pet.pos.x+pet.halfW,foot=pet.pos.y+pet.height
    pet.configureSize({...pet.pet,size})
    pet.el.style.setProperty('--pet-size',size+'px')
    pet.el.querySelector('.pet-stage').style.transform='translateY('+pet.bottomPad+'px)'
    pet.space=null;pet._lastFitKey=null
    if(pet.customPos)pet.customPos={rx:cx/VIEW.w,ry:(foot-pet.halfH)/VIEW.h}
    pet.position();place()
  }
  function sizeControl(parent){
    const row=make('div','cp-scale'),label=make('span',''),slider=make('input','')
    const reset=make('button','cp-reset')
    reset.textContent='恢复默认';slider.type='range';slider.min=50;slider.max=160;slider.step=5
    slider.value=snapshot.scale||100
    slider.setAttribute('aria-label','宠物大小')
    const report=()=>label.textContent='宠物大小  '+slider.value+'%'
    report()
    const finish=()=>{
      pet.scaleActive=false;pet.el.style.scale='';pet.el.style.transformOrigin=''
      pet.syncInputRegions()
    }
    slider.onpointerdown=()=>{pet.scaleActive=true;pet.syncInputRegions()}
    slider.oninput=()=>{
      report()
      pet.el.style.transformOrigin='50% 100%'
      pet.el.style.scale=String(Number(slider.value)/(pet.cpScale||100))
    }
    slider.onpointerup=slider.onpointercancel=slider.onblur=finish
    slider.onchange=()=>{
      const v=Number(slider.value)
      finish();scalePet(v);bridge.codexScale(v)
    }
    reset.onclick=()=>{slider.value=100;report();slider.onchange()}
    row.append(label,reset,slider);parent.append(row)
  }
  function control(key){
    if(key==='settings'||key==='confirm'){open(key);return}
    if(['titles','quiet','pause','roam','pika','dragon','whale'].includes(key)){bridge.codexControl(key);return}
    open('')
    if(key==='hide')pet.setPetDisplay('none')
    if(key==='about'||key==='quit')bridge.codexControl(key)
  }
  function paintTools(){
    const {titles,quiet,paused,roam}=snapshot
    const key=[view,titles,quiet,paused,roam,snapshot.pika,snapshot.dragon,snapshot.revision,snapshot.custom?.id,view==='settings'?snapshot.scale:0].join('|')
    if(key===page)return
    page=key;tools.replaceChildren();tools.scrollTop=0
    more.replaceChildren(icon(view?'close':'more'))
    more.title=view?'收起控制':'桌宠控制'
    more.setAttribute('aria-label',more.title)
    more.setAttribute('aria-expanded',String(!!view))
    if(!view)return
    const title={main:'桌宠控制',settings:'偏好设置',confirm:'退出桌宠？'}[view]
    back.replaceChildren(icon('back'),title)
    function button(parent,id,text,pic,fn){
      const b=make('button','cp-tool')
      if(pic)b.append(icon(pic))
      b.dataset.action=id;b.title=text;b.append(text)
      b.onclick=fn||(()=>control(id));parent.append(b)
      return b
    }
    const grid=make('div','cp-grid')
    tools.append(grid)
    if(view==='main'){
      const toggle=button(grid,'roam','闲逛')
      toggle.setAttribute('role','switch')
      toggle.setAttribute('aria-checked',String(!!roam))
      toggle.title=roam?'关闭闲逛，停在当前位置':'开启闲逛，偶尔走到屏幕上的其他地方'
      button(grid,'settings','设置','adjust')
      const foot=make('div','cp-foot');tools.append(foot)
      button(foot,'pause',paused?'恢复联动':'暂停联动',paused?'play':'pause')
      button(foot,'confirm','退出桌宠','power')
    }else if(view==='settings'){
      grid.className='cp-settings'
      const picker=make('div','cp-picker')
      picker.append('桌宠角色')
      const selected=snapshot.custom?.id||(snapshot.dragon?'dragon':snapshot.pika?'pika':'whale')
      for(const [value,label] of [['dragon','GPT龙娘'],['whale','鲸鱼娘'],['pika','Pika']]){
        const active=selected===value
        const b=button(picker,value,label,null,()=>{if(!active)control(value)})
        b.setAttribute('aria-pressed',String(active))
      }
      grid.append(picker)
      const packs=make('div','cp-grid cp-packs')
      button(packs,'open-packs','打开角色目录',null,()=>bridge.codexControl('open-packs'))
      button(packs,'refresh-packs','刷新角色包',null,()=>bridge.codexControl('refresh-packs'))
      for(const {id,name} of snapshot.packs||[]){
        const b=button(packs,id,name,null,()=>bridge.codexControl(id))
        b.setAttribute('aria-pressed',String(selected===id))
      }
      grid.append(packs);sizeControl(grid)
      for(const [id,label,value] of [['titles','显示对话标题',titles],['quiet','仅显示等你确认和已结束',quiet]]){
        const b=button(grid,id,label);b.setAttribute('role','switch')
        b.setAttribute('aria-checked',String(!!value))
      }
      button(grid,'hide','隐藏桌宠（从托盘恢复）')
      button(grid,'about','关于与开源许可')
    }else if(view==='confirm'){
      grid.className='cp-foot'
      button(grid,'cancel','取消',null,()=>open('main'))
      button(grid,'quit','确认退出','power')
    }
  }
  function draw(){
    if(!pet||!box)return
    const {rows,folded,paused,count}=snapshot
    box.hidden=false
    window.petMotion.setCharacter(pet,snapshot.custom||(snapshot.dragon?'dragon':snapshot.pika!==false),snapshot.dragon?window.dragonCatalog:window.pikaCatalog)
    window.petMotion.setRoaming(pet,snapshot.roam)
    if(!pet.scaleActive)scalePet(snapshot.scale||100)
    current.hidden=fold.hidden=!!view||!folded||!rows.length
    head.hidden=!!view||!current.hidden
    back.hidden=tools.hidden=!view
    const compact=folded||!rows.length
    box.classList.toggle('folded',!view&&compact)
    head.title=!rows.length?'桌宠控制':'收起对话'
    head.setAttribute('aria-expanded',String(!compact&&!view))
    list.hidden=!!view||compact
    const working=rows.filter(r=>!r.end).length
    const done=rows.filter(r=>r.state==='success').length
    const other=rows.length-working-done
    const sig=[working,done,other,paused,count,pet.sleeping].join('|')
    if(sig!==signature){
      signature=sig;head.replaceChildren()
      for(const [num,text,tone] of [[working,'进行中','active'],[done,'已结束','finished'],[other,'异常','issue']]){
        if(!num)continue
        const s=make('span','');s.dataset.tone=tone;s.textContent=num+' '+text
        head.append(s)
      }
      if(rows.length)head.append(icon('up'))
      else{
        const state=make('span','')
        state.textContent=paused?'已暂停':pet.sleeping?'休息中':count?count+' 进行中':'空闲'
        head.append(state)
      }
    }
    paintCurrent()
    paintTools()
    const ids=new Set(rows.map(r=>r.id))
    for(const [id,node] of nodes)if(!ids.has(id)){node.li.remove();nodes.delete(id)}
    rows.forEach((r,index)=>{
      if(!nodes.has(r.id))nodes.set(r.id,create(r))
      const {li,link,name,badge,symbol,text,close}=nodes.get(r.id)
      window.petStatus.render(li,symbol,r)
      if(text.textContent!==r.label)text.textContent=r.label
      badge.hidden=!r.remote
      close.hidden=!r.end
      if(name.textContent!==r.title){
        name.textContent=r.title
        close.setAttribute('aria-label','从头顶移除 '+r.title)
      }
      link.title=r.title+(r.inferred?' · 根据客户端活动推断本轮已结束':'')+' · 在 Codex 中打开'
      if(list.children[index]!==li)list.insertBefore(li,list.children[index]||null)
    })
    place();pet.syncInputBusy()
    autoFold.sync()
  }
  function mount(sprite){
    if(pet===sprite&&box?.isConnected)return
    autoFold.cancel()
    stopRotation();rotation.sync([]);pressed=null
    box?.remove()
    nodes.clear();signature='';offsetKey=''
    pet=sprite;pet.cpBase=pet.pet.size
    // IPC subscription can succeed even when the local server is inaccessible.
    // Record actual playback separately, only once and without any thread data.
    let confirmed=false
    for(const video of [pet.videoA,pet.videoB]){
      video.addEventListener('playing',()=>{
        if(confirmed||!video.videoWidth||!video.videoHeight)return
        confirmed=true
        const role=video.currentSrc.includes('/dragon/')?'GPT龙娘':video.currentSrc.includes('/pika/')?'Pika':'whale'
        console.log('[CodexPet] configuration loaded, video playing '+video.videoWidth+'x'+video.videoHeight+' role='+role)
      },{once:true})
    }
    box=make('div','cp-threads');box.hidden=true;box.setAttribute('aria-label','Codex 对话')
    head=make('button','cp-head');list=make('div','cp-list')
    current=make('button','cp-current')
    symbol=make('span','cp-symbol');title=make('span','cp-name')
    phase=make('span','cp-phase-name');position=make('span','cp-index')
    current.append(symbol,title,phase,position)
    current.onpointerenter=stopRotation
    current.onpointerleave=paintCurrent
    current.onfocus=current.onblur=paintCurrent
    current.onpointerdown=()=>{pressed=rotation.id}
    current.onpointercancel=()=>{pressed=null}
    current.onclick=e=>{
      // A row may expire or be removed from the panel between press and release.
      const id=rotation.id
      if(id&&(!e.detail||pressed===id))bridge.codexOpen(id)
      pressed=null
    }
    fold=make('button','cp-fold');fold.append(icon('up'))
    fold.title='展开对话';fold.setAttribute('aria-label',fold.title)
    fold.setAttribute('aria-expanded','false')
    view=page=''
    const bar=make('div','cp-bar')
    grip=make('button','cp-grip');grip.title='按住拖动桌宠';grip.setAttribute('aria-label',grip.title)
    grip.append(icon('grip'))
    more=make('button','cp-more')
    back=make('button','cp-back');back.title='返回'
    tools=make('div','cp-tools')
    bar.append(grip,head,current,fold,back,more)
    function goBack(){open(view==='main'?'':'main')}
    grip.addEventListener('pointerdown',e=>{if(e.button===0)pet.onPointerDown(e)})
    grip.addEventListener('pointermove',e=>{if(pet.dragState.active)pet.onPointerMove(e)})
    for(const type of ['pointerup','pointercancel','lostpointercapture']){
      grip.addEventListener(type,e=>{if(pet.dragState.active)pet.onPointerUp(e)})
    }
    back.onclick=goBack
    more.onclick=()=>open(view?'':'main')
    head.onclick=fold.onclick=()=>{
      if(!snapshot.rows.length){open('main');return}
      setFolded(!snapshot.folded)
    }
    box.addEventListener('keydown',e=>{if(e.key==='Escape'&&view)goBack()})
    box.addEventListener('pointerenter',()=>{window.petMotion.pauseWalk(pet);pet.setTip(false);pet.setInteractive(true)})
    for(const t of ['pointerdown','pointerup','click','dblclick','contextmenu','wheel']){
      box.addEventListener(t,e=>{e.stopPropagation();if(t==='contextmenu')e.preventDefault()})
    }
    const mounted=box
    const touched=()=>queueMicrotask(()=>{if(box===mounted)autoFold.sync(true)})
    for(const event of ['pointerenter','pointerleave','pointerdown','pointerup','pointercancel',
      'wheel','scroll','keydown','focusin','focusout','click']){
      box.addEventListener(event,touched,true)
    }
    // Dragging the character itself can move the list away from the pointer.
    pet.hit.addEventListener('pointerdown',touched)
    for(const event of ['pointerup','pointercancel','lostpointercapture']){
      pet.hit.addEventListener(event,touched)
    }
    box.append(bar,list,tools)
    pet.threadBox=box;document.getElementById('root').appendChild(box)
    draw()
  }
  window.codexDeck={mount,place,draw}
  bridge.watchCodex(data=>{snapshot=data;draw()})
  window.addEventListener('resize',place)
})()
