// SPDX-License-Identifier: MIT
// Playback policy only. Whale assets use the upstream catalog. Pika and GPT Dragon use separate asset directories.
;(()=>{
  'use strict'
  const pastimes=typeof module==='object'&&module.exports?require('./pastimes.js'):window.petPastimes
  const busy=['工作状态-思考冒泡','工作状态-忙碌点按','工作状态-清点归档','写代码','轻快记录','原地敲击桌面互动','吃Token',
    '深度思考碎碎念','碎碎念-对屏碎碎念','碎碎念-擦桌碎碎念','原地专心玩魔方','下五子棋','三球抛接','原地重力下蹲压缩',
    '鲸鱼吐泡泡特效','用鲸鱼尾巴拍打地面','照镜子','原地蹲下玩玩具汽车','拆礼物','穿针乞巧','写福字','扑克魔术',
    '余额-数金皱眉','余额-钱袋如常','余额-金袋叮当','余额-钱袋满溢']
  // Keep locomotion out of both stationary bags. Only the moving part of
  // each clip drives the window (the last clip ends with a fall and recovery).
  const steps=[
    ['开心小跑',.35,.35],['侧身急躁跑',0,0],['螃蟹走路',1.3,2.1],
    ['原地漂浮踏步',.35,.5],['原地左转奔跑',1.5,5.3]
  ]
  const travel=steps.map(([name])=>name)
  function withWalks(animations){
    const actions=steps.map(([name,leadSec,tailSec])=>({name,params:{leadSec,tailSec}}))
    return {...animations,moves:{...animations.moves,actions}}
  }
  const waiting=['工作状态-原地踱步张望','待机呼吸休闲','碎碎念-发呆碎碎念','摇扇纳凉','期待开饭','打瞌睡被惊醒','哈欠连天']
  const success=['工作状态-雀跃庆祝','点击回应-开心跃动','点击回应-元气挥手','点击回应-挠痒咯咯笑','女仆屈膝礼仪',
    '凭空生花','优雅女仆舞','放烟花','可爱宅舞','收红包','蝴蝶蜜蜂环绕头顶开花']
  const error=['工作状态-垂头叹气冒汗','被吓一跳','点击回应-害羞惊讶','点击回应-傲娇生气','玩游戏气急败坏','余额-袋空如洗','余额-分文不剩']
  const special=['被鼠标拖拽悬空反馈','碰撞回应-眩晕扶额','睡觉-开始','睡觉-循环','睡觉-起来']
  const exclude=new Set([...special,...travel,...busy,...error,...waiting.slice(0,1),...success.slice(0,1)])
  const routine=state=>['working','thinking','result'].includes(state)
  const groups=all=>({busy,waiting,success,error,special,travel,idle:all.filter(n=>!exclude.has(n))})
  function pikaGroups(catalog){
    const g={}
    for(const [category,id] of catalog)(g[category]??=[]).push(id)
    return g
  }
  // [first travelling frame, first stationary frame). The fall and
  // recovery stay in the same movie. No window motion during the get-up.
  const travelFrames={walk:[18,207],run:[16,194],trip:[18,98]}
  const dragonFrames={walk:[24,165],run:[15,220]}
  function pikaMove(name,dragon=false){
    const [start,stop]=(dragon?dragonFrames:travelFrames)[name]
    return {name,params:{leadSec:start/24,tailSec:(243-stop)/24}}
  }
  function recovering(p){
    return (p.cpPika||p.cpDragon)&&(p.anim==='fall'||(p.anim==='trip'&&p.cpLanded))
  }
  function touchDown(p){
    if(p.cpPika&&p.anim==='trip'){
      p.cpWalking=false
      p.cpLanded=true
      p.cpBlockedAt=null
    }
  }
  function setCharacter(p,selection,catalog){
    const dragon=selection==='dragon'
    const pika=selection===true
    const pack=selection?.groups?selection:null
    const role=pack?pack.id+'@'+pack.revision:dragon?'dragon':pika?'pika':'whale'
    if(p.cpRole===role)return
    const first=p.cpRole===undefined
    if(first)p.cpOriginal={animations:p.animations,assetBase:p.assetBase}
    else {
      p.stopMove()
      // An old role can still be loading a movie with this same basename.
      if(p.pending){p.gen++;p.pending=null}
    }
    const wasAsleep=p.sleeping&&p.sleepPhase!=='end'
    clearTimeout(p.cpNap)
    p.cpRole=role;p.cpPika=pika;p.cpDragon=dragon;p.cpLanded=false;p.cpRecent=[];p.cpBags={};p.cpIdlePool=null
    p.cpPlan=null;p.cpShown=null;p.cpQuietRun=0;p.cpLastWalk=false
    const sequences=!pack&&(pika||dragon)&&window.petLongSets?.[role]
    p.cpLong=sequences?pastimes.create(sequences):null
    p.cpLongNext=null
    p.cpExtras=0;p.cpIdleSince=0;p.cpIdleSteps=0
    p.sleeping=false;p.sleepSet=null;p.sleepPhase=null
    const {animations,assetBase}=p.cpOriginal
    p.cpPack=pack
    // Built-in catalogs keep the 1.9 catalogs in their original order. A new
    // character selection starts fresh without losing old clips on refill.
    p.cpNewMoves=(pika||dragon)?new Set(catalog.slice(dragon?90:93).map(row=>row[1])):null
    const g=pack?.groups||((dragon||pika)?pikaGroups(catalog):null)
    p.cpGroups=g
    if(g){
      p.assetBase=pack?.base||new URL('./'+role+'/',window.location.href).href
      const actions=g.travel.map(n=>pack?{name:n,params:{leadSec:0,tailSec:0}}:pikaMove(n,dragon))
      // The stationary stumble can happen without any actual desktop move.
      p.cpIdlePool=dragon||pack?[...g.idle]:[...g.idle,'fall']
      p.animations={...animations,idle:g.idle,turn:[],clicks:g.clicks,drag:g.drag,impacts:g.impacts,
        moves:{...animations.moves,actions}}
    }else{
      p.animations=animations
      p.assetBase=assetBase
    }
    p.facing='left'
    p.cpSleep=g?g.sleep:special.slice(2)
    if(first){p.anim=breath(p);return}
    if(wasAsleep){
      const [start,loop,end]=p.cpSleep
      p.sleeping=true;p.sleepPhase='loop';p.sleepSet={start,loop,end}
      p.switchTo(loop,false)
      p.cpNap=setTimeout(()=>wake(p),47000)
    }else if(!p.resumeWorkStatusAnim())p.playOnce(breath(p))
  }
  function draw(p,key,pool,preferred,random=Math.random){
    const bags=p.cpBags??={}
    const fresh=p.cpNewMoves?.size&&!bags[key]
    let bag=bags[key]
    if(!bag?.length){
      bag=bags[key]=[...pool]
      for(let i=bag.length-1;i>0;i--){
        const j=Math.floor(random()*(i+1))
        ;[bag[i],bag[j]]=[bag[j],bag[i]]
      }
    }
    if(fresh&&!preferred)preferred=bag.find(n=>p.cpNewMoves.has(n))
    const recent=p.cpRecent||[]
    const ok=n=>n!==p.anim&&!recent.includes(n)
    let i=preferred&&ok(preferred)?bag.indexOf(preferred):-1
    if(i<0)i=bag.findIndex(ok)
    if(i<0&&key==='landing'){
      let oldest=Infinity
      for(let j=0;j<bag.length;j++){
        const when=recent.lastIndexOf(bag[j])
        if(bag[j]!==p.anim&&when<oldest){oldest=when;i=j}
      }
    }
    if(i<0)i=bag.findIndex(n=>n!==p.anim)
    const next=bag.splice(Math.max(i,0),1)[0]
    p.cpRecent=[...recent,next].slice(-6)
    return next
  }
  function choose(p,state,slot,random){
    if(p.cpLong&&state==='waiting'){
      p.cpIdleSince=0;p.cpIdleSteps=0
      return p.cpLong.catalog.poses.letter.in
    }
    if(p.cpGroups){
      const pool=p.cpGroups[state]||p.cpGroups.working
      p.cpIdleSince=0;p.cpIdleSteps=0
      return draw(p,state,pool,null,random)
    }
    const key=routine(state)?'busy':state
    const pool={busy,waiting,success,error}[key]||busy
    const preferred=Array.isArray(slot)?slot[0]:slot
    const n=draw(p,key,pool,preferred,random)
    p.cpIdleSince=0
    p.cpIdleSteps=0
    if(n==='深度思考碎碎念')p.facing='left'
    return n
  }
  function wake(p){
    if(!p.sleeping||p.sleepPhase==='end')return
    clearTimeout(p.cpNap)
    p.setSleep({sleeping:false})
  }
  // Use real elapsed time but start walks only at clip boundaries.
  function setRoaming(p,value,now=Date.now(),random=Math.random){
    if(p.cpRoam===!!value)return
    p.cpRoam=!!value
    if(!p.cpRoam)pauseWalk(p)
    p.cpNextWalk=p.cpRoam?now+20000+random()*40000:Infinity
  }
  function park(p){
    if(!p.cpWalking)return
    p.cpWalking=false
    p.cpBlockedAt=null
    p.customPos={rx:(p.pos.x+p.halfW)/VIEW.w,ry:(p.pos.y+p.halfH)/VIEW.h}
    // A drag, click or work event can supply its own next animation in this
    // same call stack. Only replace a walk that's still playing afterwards.
    const gen=p.gen
    queueMicrotask(()=>{
      if(p.gen!==gen||p.cpWalking||!(p.cpGroups?.travel||travel).includes(p.anim)||p.ac.signal.aborted||p.sleeping||p.frozen)return
      p.playOnce(settle(p))
    })
  }
  function pauseWalk(p){
    if(!p.cpWalking)return
    p.stopMove()
    p.cpNextWalk=Date.now()+20000+Math.random()*40000
  }
  function blocked(p,x,y,seconds){
    // sendBounds writes the actual clamped position. Check against the
    // sampled path, so an intentional lead-in or recovery isn't a stall.
    if(!p.cpWalking||Math.hypot(p.pos.x-x,p.pos.y-y)<3){
      p.cpBlockedAt=null
      return false
    }
    p.cpBlockedAt??=seconds
    return seconds-p.cpBlockedAt>=.35
  }
  function destination(area,cx,cy,size,random=Math.random,stride=1){
    if(!area||!(area.width>0&&area.height>0))return null
    const paddingX=Math.min(area.width*.43,Math.max(size*.21+14,82))
    const paddingY=Math.min(area.height*.41,size*9/32+14)
    const left=area.x+paddingX,right=area.x+area.width-paddingX
    const top=area.y+paddingY,bottom=area.y+area.height-paddingY
    const dist=Math.min((size*.58+55)*stride,(right-left)*.28)
    const l=cx-left,r=right-cx
    const direction=l<dist?1:r<dist?-1:random()<l/(l+r)?-1:1
    const step=dist*(.70+random()*.95)
    const x=Math.max(left,Math.min(right,cx+direction*step))
    const dy=(random()*2-1)*step*.65
    const y=Math.max(top,Math.min(bottom,(cy+dy>bottom||cy+dy<top)?cy-dy:cy+dy))
    return Math.abs(x-cx)<20?null:{x,y}
  }
  function mayWalk(p,now){
    return !!p.cpRoam&&now>=p.cpNextWalk&&!p.sleeping&&!p.frozen&&!p.dragState.active&&
      !p.scaleActive&&!p.throwState&&!p.hoverBody&&!p.hit?.matches(':hover')&&
      !p.threadBox?.matches(':hover')&&!p.cpEditing&&(!p.workState||routine(p.workState))
  }
  function walk(p,now,n){
    if(!mayWalk(p,now))return false
    const cx=p.pos.x+p.halfW,cy=p.pos.y+p.halfH
    const area=S.resolveRect(WORK_AREAS,cx,cy)
    const goal=destination(area,cx,cy,p.size,Math.random,p.cpGroups&&n==='run'?1.65:1)
    if(!goal)return false
    const target=S.clampPointToRegion(AREAS,goal.x,goal.y)
    if(Math.abs(target.x-cx)<20)return false
    if(!p.moveToCenterWithAnimation(target.x/VIEW.w,target.y/VIEW.h,n))return false
    p.cpLanded=false
    p.cpWalking=true
    p.cpNextWalk=now+20000+Math.random()*40000
    return true
  }

  // Predict on a copy of the shuffle bags. A click, role change or new
  // work state can displace the preview without losing a clip in the rotation.
  function breath(p){
    return p.cpPack?p.cpGroups.idle[0]:p.cpGroups?'breathe':'待机呼吸休闲'
  }
  const landings={
    // The hop, sleeve gesture and peek use large movements, so they stay
    // in the active idle rotation along with the other expressive clips.
    dragon:['breathe','look','hair','tail','earwind','tailcurl','foldwing','sleevetidy','slowblink','hornlock'],
    pika:['breathe','tiptoe','pendulum','hoodstrings','pockets','warmhands','hem','clipcheck']
  }
  function landingPool(p){
    const pool=landings[p.cpRole]
    return !p.cpPack&&pool?.every(name=>p.cpGroups?.idle.includes(name))?pool:null
  }
  function isLanding(p,name){
    return landingPool(p)?.includes(name)??(name===breath(p))
  }
  function settle(p){
    const pool=landingPool(p)
    return pool?draw(p,'landing',pool):breath(p)
  }
  function softPool(p){
    if(p.cpPack)return p.cpGroups.idle
    if(p.cpDragon)return landings.dragon
    if(p.cpPika)return ['look','hair','sway','star','yawn']
    return ['碎碎念-发呆碎碎念','摇扇纳凉','悠闲哼歌','哈欠连天']
  }
  function isQuiet(p,key){
    return isLanding(p,key)||softPool(p).includes(key)
  }
  // Count visible clips only. Predictions and superseded loads don't consume a rest.
  function shown(p,name){
    pastimes.shown(p,name)
    const quiet=p.cpDragon&&isQuiet(p,name)
    // The initial breathing clip is started directly, outside the shuffle.
    if(quiet&&p.cpRecent?.at(-1)!==name)p.cpRecent=[...(p.cpRecent||[]),name].slice(-6)
    p.cpQuietRun=quiet?(p.cpQuietRun||0)+1:0
    if(p.cpDragon&&!quiet)p.cpLastWalk=p.cpGroups.travel.includes(name)
    p.cpShown=name
  }
  function active(p){
    return p.workState && !['success','error','cancelled'].includes(p.workState) ? p.workState : null
  }
  function shouldNap(p,now){
    return !active(p)&&p.cpIdleSince>0&&now-p.cpIdleSince>=240000&&p.cpIdleSteps>=14&&
      !p.deckOpen&&!p.threadBox?.matches(':hover')
  }
  function plan(p,now=Date.now()){
    const state=active(p)
    const rest=breath(p)
    const prev=p.cpShown
    let kind,long,signature
    if(p.sleeping && p.sleepPhase==='start')kind='loop'
    else if(p.cpLong){
      const roam=!!(mayWalk(p,now)&&p.animations.moves.actions.length)
      signature=[p.gen,p.cpRole,'sequence',state,roam,!!p.deckOpen,!!p.threadBox?.matches(':hover')].join('/')
      if(p.cpPlan?.token===signature)return p.cpPlan
      long=pastimes.plan(p,now,roam)
      kind=long.kind
    }
    else if(shouldNap(p,now))kind='nap'
    else if(!prev||!isQuiet(p,prev))kind='breath'
    // A long rest can outlast a roaming deadline. Never let consecutive
    // walks displace all the work or other idle actions.
    else if(p.cpDragon && p.cpQuietRun<(state?2:3))kind='breath'
    else if(!p.cpLastWalk&&mayWalk(p,now)&&p.animations.moves.actions.length)kind='walk'
    else if(state)kind='work'
    else if(!p.cpDragon && isLanding(p,prev) && (p.cpExtras||0)%3!==2)kind='soft'
    else kind='idle'
    // A work update should not invalidate a predecoded idle bridge.
    const token=signature||[p.gen,p.cpRole,kind,kind==='work'?state:''].join('/')
    if(p.cpPlan?.token===token)return p.cpPlan
    const draft={
      anim:prev,cpRecent:p.cpRecent,cpGroups:p.cpGroups,
      cpRole:p.cpRole,cpPack:p.cpPack,cpNewMoves:p.cpNewMoves,
      cpBags:Object.fromEntries(Object.entries(p.cpBags||{}).map(([key,v])=>[key,[...v]]))
    }
    let name
    if(kind==='long')name=long.name
    else if(kind==='loop')name=p.sleepSet.loop
    else if(kind==='nap')name=p.cpSleep[0]
    else if(kind==='breath')name=prev?settle(draft):rest
    else if(kind==='walk')name=draw(draft,'walk',p.animations.moves.actions.map(a=>a.name))
    else if(kind==='work'){
      const slot=p.cpGroups?null:p.animations.events?.workStatus?.[S.WORK_STATUS_INDEX[state]]
      name=choose(draft,state,slot)
    }else if(kind==='soft')name=draw(draft,'soft',softPool(p))
    else{
      const pool=p.cpIdlePool??=p.cpGroups?.idle||groups(window.petCatalog).idle
      const lively=pool.filter(n=>!isQuiet(p,n))
      name=!long && p.cpDragon && (p.cpExtras||0)%8===7?'fall':draw(draft,'idle',lively.length?lively:pool)
    }
    return p.cpPlan={token,kind,name,draft,next:long?.next}
  }
  function idle(p){
    if(p.frozen||p.sleeping||p.dragState.active)return
    p.stopMove()
    const now=Date.now()
    const {kind,name,draft,next}=plan(p,now)
    p.cpPlan=null
    if(active(p)){
      p.cpIdleSince=0;p.cpIdleSteps=0
    }else{
      p.cpIdleSince ||= now
      p.cpIdleSteps=(p.cpIdleSteps||0)+1
    }
    if(kind==='nap'){
      p.cpIdleSince=0;p.cpIdleSteps=0
      p.setSleep({sleeping:true,start:p.cpSleep[0],loop:p.cpSleep[1],end:p.cpSleep[2]})
      p.cpNap=setTimeout(()=>wake(p),47000)
      return
    }
    if(next)p.cpLongNext={name,next}
    if(kind==='walk'&&!walk(p,now,name)){
      // No viable destination after a display change. Keep the bag intact.
      p.cpNextWalk=now+20000
      p.playOnce(settle(p))
      return
    }
    p.cpRecent=draft.cpRecent;p.cpBags=draft.cpBags
    if(kind==='walk')return
    if(kind==='idle')p.cpExtras=(p.cpExtras||0)+1
    if(name==='是啊，吃什么'||name==='深度思考碎碎念')p.facing='left'
    p.playOnce(name)
  }

  const api={plan,shown,breath,isLanding,settle,isQuiet,pikaMove,recovering,touchDown,pikaGroups,setCharacter,groups,draw,choose,routine,idle,wake,setRoaming,park,pauseWalk,destination,mayWalk,withWalks,blocked}
  if(typeof window==='object')window.petMotion=api
  else module.exports=api
})()

