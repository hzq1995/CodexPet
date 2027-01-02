// SPDX-License-Identifier: MIT
'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const motion=require('./motion.js')
const long=require('./pastimes.js')
const roles=['dragon']
function pet(role,state=null){
  const previous=global.window
  const p={gen:0,animations:{moves:{actions:[]}},assetBase:'base',workState:state,
    dragState:{active:false},stopMove(){},playOnce(key){this.anim=key;this.gen++;motion.shown(this,key)}}
  global.window={location:{href:'file:///app/index.html'},petLongSets:{[role]:require('./'+role+'/pastimes.json')}}
  try{motion.setCharacter(p,role==='dragon'?'dragon':true,require('./'+role+'/actions.json'))}
  finally{global.window=previous}
  p.cpLong=long.create(p.cpLong.catalog,0)
  p.playOnce('breathe')
  return p
}
function advance(p,now,random=.5,walk=false){
  const a=long.plan(p,now,walk,()=>random)
  p.cpLongNext=a
  p.playOnce(a.name||'breathe')
  return a
}
for(const role of roles){
  const catalog=require('./'+role+'/pastimes.json')
  const {poses,stories}=catalog
  test(role+' keeps a pose while mode and tool progress change',()=>{
    const p=pet(role,'working')
    assert.equal(advance(p,0).name,poses.sit.in)
    assert.equal(advance(p,5000).name,poses.code.in)
    p.cpLong.storyAt=Infinity
    const used=new Set()
    for(let t=10000;t<125000;t+=10000){
      p.workState=t%30000?'result':'thinking'
      const a=advance(p,t,t===10000?.5:t%30000?.1:.8,true)
      assert.ok(poses.code.loop.includes(a.name))
      used.add(a.name)
    }
    assert.equal(used.size,2)
    assert.equal(advance(p,150000,.3,true).name,poses.code.out)
    assert.equal(advance(p,155000,.3,true).name,poses.sit.out)
    assert.equal(advance(p,160000,.3,true).kind,'walk')
  })
  test(role+' preloading never consumes a step; interruption drops the rest of the story',()=>{
    const p=pet(role)
    p.cpLong.storyAt=Infinity
    const before=structuredClone(p.cpLong)
    const a=motion.plan(p)
    assert.strictEqual(motion.plan(p),a)
    assert.deepEqual(p.cpLong,before)
    assert.equal(a.name,poses.sit.in)
    motion.idle(p)
    assert.equal(p.cpLong.pose,'sit')
    p.cpLong.storyAt=0
    p.cpLong.poseSince=0
    p.cpLong.target=null
    const q=advance(p,140000,0)
    assert.equal(q.name,poses.sit.out)
    assert.ok(p.cpLong.story)
    motion.idle(p)
    const cooldown=p.cpLong.storyAt
    assert.ok(p.cpLong.step>0)
    motion.plan(p)
    p.playOnce(p.cpGroups.clicks[0])
    assert.equal(p.cpLong.story,null)
    assert.equal(p.cpLong.storyAt,cooldown)
    assert.equal(motion.plan(p).name,poses.sit.in)
  })
  test(role+' repeats neither the invitation nor the interrupted story after confirmation',()=>{
    const p=pet(role)
    const key=motion.choose(p,'waiting')
    assert.equal(key,poses.letter.in)
    p.workState='waiting'
    p.playOnce(key)
    for(let t=0;t<900000;t+=10000)assert.ok(poses.letter.loop.includes(advance(p,t,.2,true).name))
    p.workState='working'
    long.change(p,p.workState,'waiting')
    assert.equal(p.cpShown,poses.letter.out)
    assert.equal(p.cpLong.pose,'front')
    assert.equal(advance(p,910000).name,poses.sit.in)
  })
  test(role+' can enter the waiting loop if the alert was deferred',()=>{
    const p=pet(role)
    advance(p,140000,0)
    assert.ok(p.cpLong.story)
    p.workState='waiting'
    assert.equal(advance(p,142000).name,poses.letter.in)
    assert.equal(p.cpLong.story,null)
    assert.ok(poses.letter.loop.includes(advance(p,148000).name))
  })
  test(role+' falls back to its base catalog if a sequence fails to decode',()=>{
    class PetSprite {}
    require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname,'player.js'),'utf8'),{
      PetSprite,window:{petMotion:motion},S:{},setTimeout,clearTimeout,console:{warn(){}}
    })
    const p=Object.assign(new PetSprite(),pet(role),{
      front:0,tiltTarget(){return {}},ac:new AbortController(),
      videoB:{pause(){},load(){},play(){return new Promise(()=>{})}}
    })
    p.cpLongNext=long.plan(p,0,false)
    p.switchTo(poses.sit.in,true)
    p.videoB.onerror()
    assert.equal(p.cpShown,'breathe')
    assert.equal(p.cpLong,null)
    assert.equal(p.cpLongNext,null)
    assert.notEqual(motion.plan(p).kind,'long')
  })
  test(role+' uses real idle duration for sleep and leaves the desk before dozing off',()=>{
    const p=pet(role)
    p.cpIdleSince=1000
    p.cpIdleSteps=2
    p.cpLong.storyAt=Infinity
    Object.assign(p.cpLong,{pose:'read',until:320000})
    assert.equal(advance(p,230000).name,poses.read.out)
    assert.equal(advance(p,235000).name,poses.sit.out)
    assert.equal(motion.plan(p,241001).kind,'nap')
    p.deckOpen=true
    assert.notEqual(motion.plan(p,241001).kind,'nap')
    p.deckOpen=false
    p.sleeping=true
    p.sleepPhase='start'
    p.sleepSet={loop:'sleep'}
    assert.equal(motion.plan(p,241001).name,'sleep')
  })
  test(role+' does not start a story too close to sleep or before the cooldown',()=>{
    const p=pet(role)
    p.cpIdleSince=1000
    Object.assign(p.cpLong,{pose:'read',until:300000,storyAt:90000})
    assert.equal(long.plan(p,80000,false,()=>0).next.story,null)
    assert.equal(long.plan(p,165000,false,()=>0).next.story,null)
    assert.ok(long.plan(p,130000,false,()=>0).next.story)
  })
  test(role+' lets urgent events replace a story during playback or decoding',()=>{
    for(const state of ['success','error','waiting','working']){
      const p=pet(role)
      const first=long.plan(p,140000,false,()=>0)
      assert.ok(first.next.story)
      p.cpLongNext=first
      p.workState=state
      long.change(p,state,null)
      if(state!=='working')p.playOnce(motion.choose(p,state))
      assert.equal(p.cpLongNext,null)
      assert.equal(p.cpLong.story,null)
      assert.equal(p.cpShown,state==='working'?'breathe':state==='waiting'?poses.letter.in:p.cpGroups[state].find(k=>k===p.cpShown))
    }
  })
  for(const [id,s] of Object.entries(stories)){
    test(role+' plays '+id+' through the hold and returns to its original pose',()=>{
      const working=s.pose==='code'
      const p=pet(role,working?'working':null)
      Object.assign(p.cpLong,{mode:working?'busy':'idle',pose:s.pose,until:240000})
      const expected=[...s.scene,s.hold,s.hold,s.out]
      for(let i=0;i<expected.length;i++){
        if(working)p.workState=i%2?'thinking':'result'
        const a=advance(p,130000+i*10125,0,true)
        assert.equal(a.name,expected[i])
        assert.equal(a.kind,'long')
      }
      assert.equal(p.cpLong.story,null)
      assert.equal(p.cpLong.pose,s.pose)
      assert.equal(p.cpLong.storyAt,1330000)
      assert.equal(p.cpLong.lastStory,id)
    })
  }
  test(role+' sequences have continuous registered poses, distinct clips and matching previews',()=>{
    const clips=require('./'+role+'/sequences.json')
    const used=new Set()
    const base=require('./'+role+'/verification.json')
    function route(from,keys,to){
      let pose=from
      for(const name of keys){
        used.add(name)
        assert.equal(clips[name].start,pose,name)
        pose=clips[name].end
      }
      assert.equal(pose,to)
    }
    for(const [pose,a] of Object.entries(poses)){
      const source=['letter','sit'].includes(pose)?'front':'sit'
      route(source,[a.in],pose)
      for(const k of a.loop)route(pose,[k],pose)
      route(pose,[a.out],source)
    }
    for(const s of Object.values(stories)){
      route(s.pose,[...s.scene,s.hold,s.hold,s.out],s.pose)
      const n=s.scene.reduce((sum,k)=>sum+clips[k].metrics.count,0)
      assert.ok(Math.abs(n/24-60)<1)
    }
    assert.equal(used.size,46)
    assert.deepEqual(used,new Set(Object.keys(clips)))
    for(const hash of ['source','output']){
      assert.equal(new Set([...Object.values(base),...Object.values(clips)].map(m=>m[hash])).size,120+used.size)
    }
    for(const [key,meta] of Object.entries(clips)){
      assert.ok(!base[key])
      assert.ok(meta.metrics.count===meta.edgeRepair.frames&&meta.metrics.count>=73)
      assert.ok(meta.metrics.bounds[2]>0&&meta.metrics.bounds[3]<719)
      assert.ok(meta.metrics.bounds[0]>338&&meta.metrics.bounds[1]<931)
      assert.ok(meta.metrics.area[0]>30000)
      if(role==='dragon')assert.equal(meta.metrics.green,0,key)
      assert.ok(meta.edgeRepair.maxAreaChange<.003)
      if(process.env.PET_HELPER){
        const file=fs.readFileSync(path.join(process.env.PET_HELPER,role,key+'.webm'))
        assert.equal(require('node:crypto').createHash('sha256').update(file).digest('hex'),meta.output)
      }
    }
    for(const key of [...Object.keys(poses),...Object.keys(stories)]){
      const preview=fs.readFileSync(path.join(__dirname,'previews',role,'long',key+'.webp'))
      assert.ok(preview.includes(Buffer.from('ANIM')))
    }
  })
}
