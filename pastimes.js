// SPDX-License-Identifier: MIT
// Each path starts and ends in a named pose. A preview only advances a copy.
// Commit the path and cooldowns when the decoder actually presents the clip.
;(()=>{
  'use strict'
  const minute=60_000
  const busy=state=>['thinking','working','result'].includes(state)
  const mode=state=>busy(state)?'busy':state==='waiting'?'waiting':'idle'
  function create(catalog,now=Date.now()){
    return {catalog,pose:'front',mode:'idle',target:null,story:null,step:0,
      poseSince:now,until:0,extended:false,storyAt:now+2*minute,lastStory:null,livelyAt:0,depart:null}
  }
  function clear(s){
    return {...s,pose:'front',target:null,story:null,step:0,until:0,extended:false,depart:null}
  }
  function shown(p,key,now=Date.now()){
    const s=p.cpLong
    if(!s)return
    const pending=p.cpLongNext
    p.cpLongNext=null
    if(pending?.name===key){
      p.cpLong=pending.next
      return
    }
    // A click, an alert, sleep, or a failed load can replace any part of a
    // sequence. Never replay its next scene after control returns to idle.
    p.cpLong=clear(s)
    if(key===s.catalog.poses.letter.in){
      Object.assign(p.cpLong,{pose:'letter',mode:'waiting',poseSince:now,until:Infinity})
    }
  }
  function change(p,state,previous){
    if(!p.cpLong||p.frozen||p.sleeping||p.dragState.active||p.playback)return
    const pending=p.cpLongNext?.next||p.cpLong
    // Urgent feedback is handled by onWorkTick. Only a transition between
    // idle and active work interrupts a story here, never individual tools.
    if(previous==='waiting'&&(!state||busy(state))&&
       (pending.pose==='letter'||p.pending?.anim===p.cpLong.catalog.poses.letter.in)){
      p.cpLongNext=null
      p.playOnce(p.cpLong.catalog.poses.letter.out)
    }else if(pending.story&&((busy(state)&&pending.mode==='idle')||
             ((!state||state==='cancelled')&&pending.mode==='busy'))){
      p.cpLong=clear(p.cpLong)
      p.cpLongNext=null
      p.playOnce('breathe')
    }
  }
  function plan(p,now,canWalk,random=Math.random){
    const next={...p.cpLong}, {poses,stories}=next.catalog
    const m=mode(p.workState)
    const pose=next.pose
    const clip=name=>({kind:'long',name,next})
    const exit=()=>{
      next.pose=pose==='sit'||pose==='letter'?'front':'sit'
      next.until=0
      return clip(poses[pose].out)
    }
    if(m!==next.mode){
      next.mode=m
      next.target=next.depart=null
      next.until=0
      // Don't head off on a walk just as a job starts.
      canWalk=false
      if(next.story){
        Object.assign(next,clear(next))
        if(m!=='waiting')return clip('breathe')
      }
    }
    if(m==='waiting'){
      if(pose!=='letter'){
        next.pose='letter'
        next.poseSince=now
        next.until=Infinity
        return clip(poses.letter.in)
      }
      return clip(poses.letter.loop[random()<.73?0:1])
    }
    if(pose==='letter')return exit()

    function scene(){
      const story=stories[next.story], i=next.step++
      if(i<story.scene.length)return clip(story.scene[i])
      if(i<story.scene.length+2)return clip(story.hold)
      next.step=0
      next.story=null
      next.until=pose==='front'?0:now+30_000
      return clip(story.out)
    }
    if(next.story)return scene()
    // Leave enough time to put a prop away and stand before the sleep intro.
    const age=m==='idle'&&p.cpIdleSince?now-p.cpIdleSince:0
    if(age>=4*minute-12_000&&!p.deckOpen&&!p.threadBox?.matches(':hover')){
      next.target=next.depart=null
      if(pose!=='front')return exit()
      return {kind:age>=4*minute?'nap':'breath',next}
    }
    const fromSeat=m==='idle'&&pose==='sit'
    const storyKey=Object.keys(stories).find(k=>stories[k].pose===(fromSeat?'front':pose))
    const ready=pose==='front'||now-next.poseSince>=minute
    if(!next.depart&&!next.target&&ready&&storyKey&&now>=next.storyAt&&
       (m==='busy'?pose==='code':pose!=='code'&&age<=150_000)){
      next.storyAt=now+minute
      if(next.lastStory!==storyKey&&random()<.25){
        next.storyAt=now+20*minute
        next.lastStory=next.story=storyKey
        next.step=0
        if(fromSeat)return exit()
        return scene()
      }
    }
    function settle(extended=false){
      const [min,max]=poses[pose].seconds
      next.extended=extended
      next.poseSince=now
      next.until=now+(min+random()*(max-min))*1000
      next.target=null
    }
    function loop(){
      const [a,b]=poses[pose].loop
      // A quiet default with occasional variation. No mechanical ABAB pattern.
      return clip(p.cpShown!==b&&random()<.38?b:a)
    }
    if(next.target===pose)settle()
    if(!next.depart&&!next.target&&pose!=='front'){
      if(now<next.until)return loop()
      const roll=random()
      if(canWalk)next.depart='walk'
      else if(roll>=.9&&now>=next.livelyAt){
        next.livelyAt=now+3*minute
        next.depart=m==='busy'?'work':'idle'
      }else if(roll>=.7&&roll<.9)next.depart='breath'
    }
    if(next.depart){
      if(pose!=='front')return exit()
      const kind=next.depart==='walk'&&!canWalk?'breath':next.depart
      next.depart=null
      return {kind,next}
    }
    if(!next.target){
      if(m==='busy'){
        const main={thinking:'write',working:'code',result:'read'}[p.workState]
        // A long-running tool may stay in one state for hours. Occasionally
        // review notes between two visits to the keyboard, or vice versa.
        next.target=pose===main&&(next.extended||random()<.45)
          ?(main==='read'?'write':'read'):main
      }
      else if(pose==='front'){
        const r=random()
        next.target=r<.55?'sit':r<.78?'read':'cuddle'
      }else if(pose==='sit')next.target=random()<.6?'cuddle':'read'
      else next.target='sit'
    }
    if(next.target===pose){
      settle(true)
      return loop()
    }
    // The relaxed sitting pose is the shared junction for all seated tasks.
    if(pose!=='front'&&pose!=='sit')return exit()
    next.pose=pose==='front'?'sit':next.target
    return clip(poses[next.pose].in)
  }
  const api={create,plan,shown,change}
  if(typeof module==='object'&&module.exports)module.exports=api
  else window.petPastimes=api
})()
