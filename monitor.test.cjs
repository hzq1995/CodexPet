// SPDX-License-Identifier: MIT
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {event,consume,Timeline,monitor}=require('./monitor.cjs')
const t=Date.now()
const log=(type,ts=t,role='event_msg',fields={})=>JSON.stringify({timestamp:new Date(ts).toISOString(),ordinal:9,type:role,payload:{type,...fields}})+'\n'
test('Desktop JSONL with ordinal and older rows without ordinal',()=>{
  assert.equal(event(log('task_started')).state,'thinking')
  assert.equal(event(log('task_complete').replace('"ordinal":9,','')).state,'success')
  assert.equal(event(log('turn_aborted')).state,'cancelled')
  assert.equal(event(log('task_failed')).state,'error')
  assert.equal(event(log('exec_approval_request')).state,'waiting')
  assert.equal(event(log('function_call',t,'response_item',{name:'request_user_input'})).state,'waiting')
  assert.equal(event(log('custom_tool_call_output',t,'response_item')).state,'result')
  assert.equal(event(log('function_call',t,'response_item',{name:'exec'})).state,'working')
  assert.equal(event(log('message',t,'response_item',{content:log('task_started')})),undefined)
})
test('partial writes and very long payloads',()=>{
  const cursor={line:Buffer.alloc(0)},got=[]
  const feed=b=>consume(cursor,b,x=>{if(x)got.push(x.state)})
  const b=Buffer.from(log('custom_tool_call',t,'response_item',{input:'X'.repeat(1024000)}))
  feed(b.subarray(0,46));feed(b.subarray(46,-1))
  assert.equal(cursor.line.length,8192)
  assert.deepEqual(got,[])
  feed(Buffer.from('\n'+log('task_complete')))
  assert.deepEqual(got,['working','success'])
})
test('parallel sessions, priority, expiration, stale history',()=>{
  const time=new Timeline(),push=(id,kind,n)=>time.apply(id,event(log(kind,t+n)),t+n)
  push('a','task_started',0);push('b','task_started',1);push('b','task_complete',2)
  assert.equal(time.snapshot(t+10).target.state,'success')
  assert.equal(time.snapshot(t+10).count,1)
  assert.equal(time.snapshot(t+9600).target.sessionId,'a')
  push('b','task_started',10000);push('a','request_user_input',10001);push('b','task_failed',10002)
  assert.equal(time.snapshot(t+10100).target.state,'waiting')
  push('a','turn_aborted',10003)
  assert.equal(time.snapshot(t+10100).target.state,'error')
  assert.equal(time.snapshot(t+20100).target.state,null)
  push('a','task_started',22000)
  assert.equal(time.snapshot(t+22001).count,1)
  assert.equal(time.snapshot(t+1300000).count,0)
  const fresh=new Timeline()
  fresh.apply('b',event(log('task_complete')),t,true)
  assert.equal(fresh.snapshot(t).target.state,null)
})
test('watch an open thread, detect a new one, ignore other tools and stop cleanly',async ()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'codexpet-'))
  const sessions=path.join(dir,'sessions','2026','01','03')
  fs.mkdirSync(sessions,{recursive:true})
  const file=i=>path.join(sessions,'rollout-2026-01-03T01-01-00-018f1234-0000-4000-a000-00000000000'+i+'.jsonl')
  const seed=(i,originator)=>fs.writeFileSync(file(i),log('init',t,'session_meta',{originator})+log('task_started'))
  seed(1,'Codex Desktop');seed(2,'other')
  let last
  const stop=monitor({home:dir,onChange:s=>{last=s}})
  const wait=async condition=>{
    for(let i=0;i<120;i++){if(condition())return;await new Promise(r=>setTimeout(r,50))}
    assert.fail('No expected update, last snapshot '+JSON.stringify(last))
  }
  try{
    await wait(()=>last?.count===1)
    seed(3,'Codex Desktop')
    await wait(()=>last?.count===2)
    fs.appendFileSync(file(1),log('task_complete',Date.now()))
    await wait(()=>last?.count===1 && last.target.state==='success')
    assert.ok(last.target.sessionId.endsWith('1'))
  }finally{stop();fs.rmSync(dir,{recursive:true,force:true})}
})

const {threadRows,titles,isOverlay}=require('./threads.cjs')
test('visible conversations remain stable under new events, dismiss only this completion',()=>{
  const a={id:'a',state:'working',since:1,at:1000}
  const b={id:'b',state:'thinking',since:2,at:1010}
  const c={id:'c',state:'success',end:true,at:950}
  const s={rows:[b,a,c]}
  const hidden=new Map()
  const order=quiet=>threadRows(s,hidden,quiet).map(r=>r.id)
  assert.deepEqual(order(),['a','b','c'])
  b.at=2000
  assert.deepEqual(order(),['a','b','c'])
  b.state='waiting'
  assert.deepEqual(order(true),['b','c'])
  hidden.set('c',950)
  assert.deepEqual(order(),['a','b'])
  c.at=2010
  assert.deepEqual(order(),['a','b','c'])
  c.end=false;c.since=120;c.state='working'
  assert.deepEqual(order(),['a','b','c'])
})
test('index titles update while a chat is running, with privacy opt-out',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'codex-pet-title-'))
  const file=path.join(dir,'session_index.jsonl'),read=titles(file)
  const update=title=>fs.appendFileSync(file,JSON.stringify({id:'t',thread_name:title})+'\n')
  try{
    assert.equal(read(true).size,0)
    update('临时名称');assert.equal(read(true).get('t'),'临时名称')
    update('  新对话\n标题 ');assert.equal(read(true).get('t'),'新对话 标题')
    assert.equal(read(false).size,0)
    assert.equal(read(true).get('t'),'新对话 标题')
  }finally{fs.rmSync(dir,{recursive:true,force:true})}
})
test('only the local sprite main frame can open a thread or receive titles',()=>{
  const u=require('node:url').pathToFileURL(path.join(__dirname,'runtime/electron-helper/index.html')).href
  const frame={url:u+'?scale=2'}
  const e={sender:{mainFrame:frame},senderFrame:frame}
  assert.equal(isOverlay(e),true)
  frame.url='https://example.org/index.html'
  assert.equal(isOverlay(e),false)
  e.senderFrame={url:u}
  assert.equal(isOverlay(e),false)
})
test('a just-finished turn remains visible even if 8 other sessions are active',()=>{
  const timeline=new Timeline()
  for(let i=1;i<10;i++)timeline.apply('t'+i,event(log('task_started')),t)
  timeline.apply('t8',event(log('task_complete',t+10)),t+10)
  const state=timeline.snapshot(t+11)
  assert.equal(state.count,8)
  assert.equal(state.rows.find(r=>r.id==='t8').label,'已结束')
  assert.equal(timeline.snapshot(t+31*60000).rows.length,0)
})

const {marker,inventory,sshHost}=require('./remote.cjs')
const motion=require('./motion.js')
const thread='0180ca22-aaaa-4bbb-9ccc-000000002221'
test('SSH markers are scoped to known emitters and exact event names',()=>{
  const msg=body=>marker(new Date(t).toISOString()+' info '+body)
  const start='[AppServerConnection] response_routed broadcastFallback=false conversationId='+thread+' errorCode=null hadPending=true method=turn/start requestId=x'
  assert.equal(msg(start).start,true)
  assert.equal(msg(start.replace('start','interrupt')).state,'cancelled')
  assert.equal(msg(start.replace('null','400')),undefined)
  assert.equal(msg(start.replace('turn/start','thread/attachment/list')),undefined)
  assert.equal(msg('unrelated '+start),undefined)
  assert.equal(msg('[host-app-server-manager] Reasoning summary item completed itemId=x summary=[] threadId='+thread+' turnId=x').id,thread)
  assert.equal(msg('[electron-message-handler] [desktop-notifications] received turn-complete conversationId='+thread+' turnId=x').state,'success')
  assert.equal(sshHost('remote-ssh-discovered:test'),true)
  assert.equal(sshHost('local'),false)
  assert.equal(sshHost('remote-ssh-discovered:x\n'),false)
})
test('SSH observation timeout is uncertain rather than a fake completion',()=>{
  const tl=new Timeline(),e={remote:true,at:t,state:'thinking',start:true,host:'remote-ssh-discovered:demo'}
  tl.apply(thread,e,t,true)
  assert.equal(tl.snapshot(t).count,1)
  assert.equal(tl.snapshot(t+239999).rows.length,1)
  const idle=tl.snapshot(t+240000)
  assert.deepEqual(idle.rows,[])
  assert.equal(idle.target.state,null)
  assert.equal(tl.rows.has(thread),true)
  assert.equal(tl.snapshot(t+250000).count,0)
  tl.apply(thread,{...e,start:false,at:t+260000,end:true,state:'success'},t+260000)
  assert.equal(tl.snapshot(t+261000).rows[0].end,true)
  tl.apply(thread,{...e,at:t+270000},t+270000)
  assert.equal(tl.snapshot(t+270000).count,1)
})
test('Desktop map extracts only SSH entries and respects the title preference',()=>{
  const folder=fs.mkdtempSync(path.join(os.tmpdir(),'pet-ssh-')),file=path.join(folder,'test.sqlite')
  const {DatabaseSync}=require('node:sqlite')
  const db=new DatabaseSync(file)
  try{
    db.exec('create table settings(scope text,key text,value text)')
    const put=db.prepare('insert into settings values(?,?,?)')
    put.run('global','thread-project-membership-host-ids',JSON.stringify({[thread]:'remote-ssh-discovered:lab',bad:'remote-ssh:x',[thread.slice(0,-1)+'5']:'local'}))
    put.run('electron-owner-atoms:fixture','thread-descriptions-v1',JSON.stringify({[thread]:'实验\n进度'}))
    assert.equal(inventory(file,false).names.size,0)
    const {hosts,names}=inventory(file,true)
    assert.equal(hosts.size,1);assert.equal(hosts.get(thread),'remote-ssh-discovered:lab')
    assert.equal(names.get(thread),'实验 进度')
  }finally{db.close();fs.rmSync(folder,{recursive:true,force:true})}
})
test('fast thinking / working / result changes share a single full rotation',()=>{
  const p={},pool=motion.groups([]).busy
  for(let round=0;round<10;round++){
    const played=pool.map((_,i)=>{
      const prev=p.anim
      p.anim=motion.choose(p,['working','thinking','result'][i%3],pool[i%3],()=>.47)
      assert.notEqual(p.anim,prev)
      return p.anim
    })
    assert.deepEqual(new Set(played),new Set(pool))
  }
})
test('the idle sequence covers the rest of the library without repeating a clip',()=>{
  const clips=Array.from({length:90},(_,i)=>'clip'+i)
  const groups=motion.groups(clips),p={}
  assert.equal(new Set(clips.map(()=>motion.draw(p,'idle',groups.idle))).size,90)
  assert.equal(groups.special.length,5)
  if(process.env.PET_WEBM){
    const names=fs.readdirSync(process.env.PET_WEBM).filter(n=>n.endsWith('.webm')).map(n=>n.slice(0,-5))
    assert.equal(names.length,115)
    assert.deepEqual(new Set(Object.values(motion.groups(names)).flat()),new Set(names))
  }
})

test('Wandering stays in the current display work area at supported scales',()=>{
  let seed=12
  const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)
  for(const size of [193,212,386,618]){
    for(const area of [{x:0,y:0,width:1440,height:852},{x:-1480,y:204,width:1280,height:720}]){
      let x=area.x+area.width-15,y=area.y+area.height-20
      const visited=new Set()
      for(let k=0;k<250;k++){
        const to=motion.destination(area,x,y,size,random)
        assert.ok(to)
        assert.ok(to.x>=area.x+size*.19&&to.x<=area.x+area.width-size*.19)
        assert.ok(to.y>=area.y+size*9/32&&to.y<=area.y+area.height-size*9/32)
        x=to.x;y=to.y;visited.add([Math.floor(x/200),Math.floor(y/200)].join(','))
      }
      assert.ok(visited.size>=7)
    }
  }
})
test('Wandering is opt-in, pauses for interactions and can stop mid-walk',()=>{
  let stopped=0
  const p={dragState:{active:false},stopMove(){stopped++;p.cpWalking=false}}
  motion.setRoaming(p,false,100)
  assert.equal(motion.mayWalk(p,50000),false)
  motion.setRoaming(p,true,100,()=>.5)
  const due=p.cpNextWalk
  motion.setRoaming(p,true,4000)
  assert.equal(p.cpNextWalk,due)
  assert.equal(motion.mayWalk(p,due-1),false)
  for(const workState of ['thinking','working','result',null]){
    p.workState=workState
    assert.equal(motion.mayWalk(p,due),true)
  }
  for(const prop of ['sleeping','frozen','scaleActive','hoverBody','throwState','cpEditing']){
    p[prop]=true;assert.equal(motion.mayWalk(p,due),false);p[prop]=false
  }
  p.dragState.active=true;assert.equal(motion.mayWalk(p,due),false);p.dragState.active=false
  p.threadBox={matches:()=>true};assert.equal(motion.mayWalk(p,due),false)
  p.threadBox=null;p.workState='waiting'
  assert.equal(motion.mayWalk(p,due),false)
  p.cpWalking=true;motion.setRoaming(p,false);assert.equal(stopped,1)
  assert.equal(p.cpNextWalk,Infinity)
})


const status=require('./status.js')
test('SSH activity and local thinking have separate indicators and ending wins over SSH activity',()=>{
  assert.equal(status.kind({state:'thinking',remote:true}),'running')
  assert.equal(status.kind({state:'thinking'}),'thinking')
  assert.equal(status.kind({state:'waiting',remote:true}),'waiting')
  assert.equal(status.kind({state:'success',remote:true,end:true}),'success')
  assert.equal(status.kind({state:'cancelled',remote:true,end:true}),'cancelled')
})
test('the same state keeps its animation instance and a new status gets a fresh glyph',()=>{
  const row={dataset:{}},html=[],target={set innerHTML(v){html.push(v)}}
  for(const state of ['thinking','thinking','working','result','waiting','success','cancelled','error'])status.render(row,target,{state})
  assert.equal(html.length,7)
  assert.equal(new Set(html).size,7)
})

const {listenLocal}=require('./listener.cjs')
test('app loopback port is usable with Fetch even after a port collision',async()=>{
  const {createServer}=require('node:http')
  const busy=createServer(),serve=createServer((_req,res)=>res.end('pet-ready'))
  const close=s=>new Promise(resolve=>{s.closeAllConnections();s.close(resolve)})
  try{
    const port=await listenLocal(busy)
    let n=0
    const chosen=await listenLocal(serve,(min,max)=>{
      assert.equal(min,49152);assert.equal(max,65536)
      if(!n++)return port
      return require('node:crypto').randomInt(min,max)
    })
    assert.ok(n>=2);assert.notEqual(port,chosen)
    assert.equal(serve.address().address,'127.0.0.1')
    const res=await fetch('http://127.0.0.1:'+chosen+'/config',{signal:AbortSignal.timeout(3000)})
    assert.equal(await res.text(),'pet-ready')
    assert.equal(serve.listenerCount('error'),0)
  }finally{await close(serve);await close(busy)}
})
test('never bind the blocked port that caused the real startup failure',async()=>{
  const server={listen(){assert.fail('blocked port reached listen')}}
  await assert.rejects(listenLocal(server,()=>6666),RangeError)
})
test('reserved port retries are bounded and unrelated failures surface immediately',async()=>{
  const {EventEmitter}=require('node:events')
  for(const code of ['EACCES','EINVAL']){
    const server=new EventEmitter()
    let attempts=0
    server.listen=()=>{attempts++;server.emit('error',Object.assign(new Error(code),{code}))}
    await assert.rejects(listenLocal(server),{code})
    assert.equal(attempts,code==='EACCES'?24:1)
    assert.equal(server.listenerCount('listening'),0)
  }
})


test('dormant SSH rows disappear in both modes, then wake without a new turn',()=>{
  const tl=new Timeline(),hidden=new Map()
  const remote={remote:true,at:t,state:'thinking',start:true,host:'remote-ssh-discovered:test'}
  tl.apply('ssh',remote,t,true)
  tl.apply('approval',{state:'waiting',at:t},t)
  tl.apply('local',{state:'working',at:t},t)
  const quiet=tl.snapshot(t+240000)
  assert.equal(quiet.count,2)
  assert.equal(quiet.target.sessionId,'approval')
  assert.deepEqual(threadRows(quiet,hidden,true).map(r=>r.id),['approval'])
  assert.deepEqual(threadRows(quiet,hidden,false).map(r=>r.id),['approval','local'])
  tl.apply('ssh',remote,t+250000)
  assert.ok(!tl.snapshot(t+250000).rows.some(r=>r.id==='ssh'))
  tl.apply('ssh',{...remote,at:t+260000,start:false},t+260000)
  const resumed=tl.snapshot(t+260000)
  assert.equal(resumed.count,3)
  assert.equal(resumed.rows.find(r=>r.id==='ssh').since,t)
  assert.equal(resumed.rows.find(r=>r.id==='ssh').label,'进行中')
})
test('explicit remote approval is still displayed while other remote rows sleep',()=>{
  const tl=new Timeline()
  tl.apply('request',{at:t,state:'waiting',remote:true},t)
  const snap=tl.snapshot(t+300000)
  assert.equal(snap.target.state,'waiting')
  assert.equal(snap.rows[0].label,'等你确认')
  assert.equal(threadRows(snap,new Map(),true).length,1)
})

const {reconcile}=require('./remote.cjs')
const sshTurn='0197534a-1234-4345-8787-000000000990'
const otherTurn='0197534a-1234-4345-8787-000000000991'
const sample=(ms,msg)=>marker(new Date(t+ms).toISOString()+' info '+msg)
const progress=(ms,turn=sshTurn)=>sample(ms,'[host-app-server-manager] Reasoning summary item completed itemId=example summary=[] threadId='+thread+' turnId='+turn)
const readAt=ms=>sample(ms,'[AppServerConnection] response_routed conversationId='+thread+' durationMs=6 errorCode=null method=thread/readState/update requestId=x')
const hintAt=(ms,turn=sshTurn)=>sample(ms,'[cumberbatch] cumberbatch_safety_decision sourceThreadId='+thread+' sourceTurnId='+turn+' suppressed=false')
const replay=(...events)=>events.reduce((prev,e)=>reconcile(prev,e),undefined)
test('paired SSH hints may arrive in either order after final activity',()=>{
  for(const hints of [[readAt(29304),hintAt(29661)],[hintAt(29500),readAt(32000)]]){
    const row=replay(progress(0),...hints)
    assert.equal(row.state,'success');assert.equal(row.end,true);assert.equal(row.inferred,true)
    const tl=new Timeline()
    tl.apply(thread,{...row,remote:true},t+33000)
    const snapshot=tl.snapshot(t+33000)
    assert.equal(snapshot.count,0);assert.equal(snapshot.target.state,null)
    assert.equal(snapshot.rows[0].label,'已结束')
    const more=reconcile(row,progress(40000))
    tl.apply(thread,{...more,remote:true},t+40000)
    assert.equal(tl.snapshot(t+40000).count,1)
  }
})
test('single read, stale suggestion, intervening work, wrong turn or new request cannot complete an SSH turn',()=>{
  const start=sample(123,'[AppServerConnection] response_routed conversationId='+thread+' errorCode=null method=turn/start extra=x')
  assert.equal(replay(readAt(10),hintAt(11)),undefined)
  for(const hints of [[readAt(20)],[hintAt(20)],[hintAt(20,otherTurn),readAt(30)],[readAt(25),hintAt(90200)],[readAt(20),progress(25),hintAt(30)],[hintAt(20),start,readAt(150)],[start,progress(140,otherTurn),readAt(150),hintAt(180)]]){
    assert.equal(replay(progress(0),...hints).end,false)
  }
})
test('explicit SSH cancellation wins and a delayed notification cannot finish the next turn',()=>{
  const stop=sample(20,'[AppServerConnection] response_routed conversationId='+thread+' errorCode=null method=turn/interrupt requestId=x')
  const done=sample(100,'[electron-message-handler] [desktop-notifications] received turn-complete conversationId='+thread+' turnId='+sshTurn)
  assert.equal(replay(progress(0),stop,readAt(30),hintAt(40)).state,'cancelled')
  assert.equal(replay(progress(0),readAt(30),hintAt(40),done).inferred,undefined)
  assert.equal(replay(progress(0),progress(50,otherTurn),done).end,false)
})


const {ThreadRotation}=require('./threads.js')
test('folded titles cycle from newest completion and survive busy updates',()=>{
  const r=new ThreadRotation()
  const rows=[{id:'a'},{id:'b',remote:true},{id:'d',end:true,endedAt:7},{id:'c',end:true,endedAt:4}]
  assert.equal(r.sync(rows).id,'d')
  for(const id of ['c','a','b','d']){
    r.next()
    for(let n=0;n<6;n++)assert.equal(r.sync(rows.map(row=>({...row,label:String(n)}))).id,id)
  }
  assert.equal(r.sync(rows.filter(row=>row.id!=='d')).id,'c')
  assert.equal(r.sync([]),undefined)
  assert.equal(r.sync(rows).id,'d')
})
test('a completion waits under the pointer and takes priority when released',()=>{
  const r=new ThreadRotation()
  const a={id:'a'},b={id:'b'},end={...b,end:true,endedAt:7}
  assert.equal(r.sync([a,b]).id,'a')
  assert.equal(r.sync([a,end],true).id,'a')
  assert.equal(r.sync([a,end],true).id,'a')
  assert.equal(r.sync([a,end]).id,'b')
  r.next()
  assert.equal(r.sync([a,end]).id,'a')
  assert.equal(r.sync([a,{...end,endedAt:8}]).id,'b')
  assert.equal(r.sync([a],true).id,'a')
  r.next()
  assert.equal(r.id,'a')
})
test('walk and run clips only play as part of an actual trip',()=>{
  const names=['开心小跑','侧身急躁跑','原地左转奔跑','螃蟹走路','原地漂浮踏步']
  const {travel,...stationary}=motion.groups([...names,'待机呼吸休闲'])
  assert.deepEqual(new Set(travel),new Set(names))
  assert.deepEqual(Object.values(stationary).flat().filter(n=>names.includes(n)),[])
  const a=motion.withWalks({moves:{default:{leadSec:2}}})
  assert.deepEqual(a.moves.actions.map(c=>c.name),travel)
  for(const {params} of a.moves.actions)assert.ok(params.leadSec+params.tailSec<9)
})
test('at an edge the next step goes inwards or stays in a stationary pose',()=>{
  const area={x:-1080,y:50,width:1080,height:600}
  for(const size of [193,212,386,618])for(const random of [()=>0,()=>.5,()=>.999]){
    for(const y of [10,100,640,670]){
      const l=motion.destination(area,-1075,y,size,random)
      const r=motion.destination(area,-5,y,size,random)
      assert.ok(l.x>-1055&&l.x<0)
      assert.ok(r.x<-25&&r.x>-1080)
      for(const p of [l,r])assert.ok(p.y>50&&p.y<650)
    }
  }
  assert.equal(motion.destination({x:0,y:0,width:40,height:500},20,45,212),null)
})
test('stalled movement is detected without interrupting a planned pause',()=>{
  const p={cpWalking:true,pos:{x:42,y:81}}
  for(const t of [0,1,2])assert.equal(motion.blocked(p,42,81,t),false)
  assert.equal(motion.blocked(p,46,81,2.2),false)
  assert.equal(motion.blocked(p,42.2,81,2.3),false)
  assert.equal(motion.blocked(p,49,81,2.6),false)
  assert.equal(motion.blocked(p,58,81,3),true)
})


const pikaCatalog=require('./pika/actions.json')
test('Pika has 120 distinct animations across all 12 states',()=>{
  const g=motion.pikaGroups(pikaCatalog)
  assert.equal(pikaCatalog.length,120)
  assert.equal(new Set(pikaCatalog.map(a=>a[1])).size,120)
  assert.equal(g.idle.length,40)
  assert.equal(g.thinking.length+g.working.length+g.result.length,37)
  assert.equal(g.waiting.length+g.success.length+g.error.length,22)
  assert.equal(g.clicks.length+g.impacts.length+g.drag.length,15)
  assert.deepEqual(g.travel,['walk','run','trip'])
  assert.deepEqual(g.sleep,['doze','sleep','wake'])
  for(const key of ['thinking','working','result','waiting','success','error']){
    const p={cpGroups:g}
    const chosen=g[key].map(()=>motion.choose(p,key,'whale'))
    assert.deepEqual(new Set(chosen),new Set(g[key]))
  }
})
test('switching Pika keeps active turn, preferences and original movements',()=>{
  const old=global.window
  global.window={location:{href:'file:///app/runtime/electron-helper/index.html'}}
  const whale={moves:{actions:[]},idle:['idle'],clicks:['click'],turn:['turn']}
  const p={animations:whale,assetBase:'http://localhost/thumb/main/',workState:'working',cpScale:55,cpRoam:true,
    stopMove(){this.stopped=true},resumeWorkStatusAnim(){return false},playOnce(k){this.anim=k},switchTo(k){this.anim=k}}
  try{
    motion.setCharacter(p,false,pikaCatalog)
    motion.setCharacter(p,true,pikaCatalog)
    assert.equal(p.assetBase,'file:///app/runtime/electron-helper/pika/')
    assert.equal(p.anim,'breathe')
    assert.equal(p.cpScale,55)
    assert.equal(p.cpRoam,true)
    assert.equal(p.workState,'working')
    assert.deepEqual(p.animations.moves.actions.map(a=>a.name),['walk','run','trip'])
    p.sleeping=true;p.sleepPhase='loop'
    motion.setCharacter(p,false,pikaCatalog)
    assert.equal(p.anim,'睡觉-循环')
    assert.equal(p.animations,whale)
    assert.equal(p.assetBase,'http://localhost/thumb/main/')
    motion.setCharacter(p,true,pikaCatalog)
    assert.equal(p.anim,'sleep')
    assert.deepEqual(p.sleepSet,{start:'doze',loop:'sleep',end:'wake'})
  }finally{clearTimeout(p.cpNap);if(old)global.window=old;else delete global.window}
})
test('trip moves on the running frames only, then recovers without drifting',()=>{
  const {leadSec,tailSec}=motion.pikaMove('trip').params
  assert.ok(leadSec>0 && leadSec<2)
  assert.ok(10.125-tailSec>3 && 10.125-tailSec<=5)
  const p={anim:'trip',cpPika:true,cpWalking:true}
  assert.ok(!motion.recovering(p))
  motion.touchDown(p)
  assert.equal(p.cpWalking,false)
  assert.ok(motion.recovering(p))
  motion.pauseWalk(p)
  assert.equal(p.anim,'trip')
  p.anim='fall'
  assert.ok(motion.recovering(p))
  p.cpPika=false
  assert.ok(!motion.recovering(p))
})
test('all automatic Pika pools exhaust their candidates before repeating',()=>{
  const g=motion.pikaGroups(pikaCatalog)
  for(const key of ['clicks','impacts','travel','idle']){
    const p={}
    const pool=key==='idle'?[...g.idle,'fall']:g[key]
    assert.equal(new Set(pool.map(()=>motion.draw(p,key,pool))).size,pool.length)
  }
  assert.ok(g.impacts.includes('fall'))
  assert.ok(g.idle.includes('kitten'))
  assert.ok(g.working.includes('robot'))
})
const dragonCatalog=require('./dragon/actions.json')
for(const [role,catalog] of [['pika',pikaCatalog],['dragon',dragonCatalog]]){
  const expected=120
  test(role+' verifies '+expected+' animation previews and HD manifests in 12 groups',()=>{
    const files=require('./'+role+'/verification.json')
    const g=motion.pikaGroups(catalog)
    assert.equal(Object.keys(g).length,12)
    assert.equal(catalog.length,expected)
    assert.deepEqual(new Set(Object.keys(files)),new Set(Object.values(g).flat()))
    for(const field of ['source','output'])assert.equal(new Set(Object.values(files).map(f=>f[field])).size,expected)
    for(const [key,meta] of Object.entries(files)){
      const path=require('node:path')
      const fs=require('node:fs')
      const preview=fs.readFileSync(path.join(__dirname,'previews',role,key+'.webp'))
      assert.equal(preview.toString('ascii',8,12),'WEBP')
      assert.ok(preview.includes(Buffer.from('ANIM')))
      assert.match(meta.output,/^[a-f0-9]{64}$/)
      if(process.env.PET_HELPER){
        const data=fs.readFileSync(path.join(process.env.PET_HELPER,role,key+'.webm'))
        assert.equal(require('node:crypto').createHash('sha256').update(data).digest('hex'),meta.output)
      }
      assert.deepEqual(meta.resolution,[704,832])
      assert.deepEqual(meta.webm,[1280,720])
      assert.ok(meta.metrics.matte.startsWith('edge4'))
      assert.equal(meta.metrics.count,243)
    }
    assert.deepEqual(g.sleep,['doze','sleep','wake'])
    assert.deepEqual(g.travel,role==='dragon'?['walk','run']:['walk','run','trip'])
    for(const key of ['thinking','working','result','waiting','success','error']){
      const p={cpGroups:g}
      const chosen=g[key].map(()=>motion.choose(p,key,'whale'))
      assert.deepEqual(new Set(chosen),new Set(g[key]))
    }
  })
}
test('Switching between two custom roles reloads even matching filenames and restores whale',()=>{
  const old=global.window
  global.window={location:{href:'file:///app/runtime/electron-helper/index.html'}}
  const whale={moves:{actions:[]},idle:['idle'],clicks:['click'],turn:['turn']}
  const p={animations:whale,assetBase:'http://localhost/thumb/main/',workState:'working',cpScale:91,cpRoam:true,
    stopMove(){this.stopped=true},resumeWorkStatusAnim(){return false},playOnce(k){this.anim=k},switchTo(k){this.anim=k}}
  try{
    motion.setCharacter(p,true,pikaCatalog)
    motion.setCharacter(p,'dragon',dragonCatalog)
    assert.equal(p.assetBase,'file:///app/runtime/electron-helper/dragon/')
    assert.deepEqual(p.cpGroups.clicks,motion.pikaGroups(dragonCatalog).clicks)
    assert.deepEqual(p.cpIdlePool,motion.pikaGroups(dragonCatalog).idle)
    assert.equal(p.cpRole,'dragon')
    assert.equal(p.workState,'working')
    assert.equal(p.cpScale,91)
    assert.equal(p.cpRoam,true)
    motion.setCharacter(p,false,pikaCatalog)
    assert.equal(p.animations,whale)
    assert.equal(p.assetBase,'http://localhost/thumb/main/')
    p.sleeping=true;p.sleepPhase='loop'
    motion.setCharacter(p,'dragon',dragonCatalog)
    assert.equal(p.anim,'sleep')
    assert.equal(p.cpRole,'dragon')
    motion.setCharacter(p,true,pikaCatalog)
    assert.equal(p.assetBase,'file:///app/runtime/electron-helper/pika/')
    assert.equal(p.anim,'sleep')
  }finally{clearTimeout(p.cpNap);if(old)global.window=old;else delete global.window}
})
test('unattended multi-thread list folds once after 15s, independent of status updates',()=>{
  const {FoldWhenIdle}=require('./threads.js')
  let now=0, next=0,deadline=0,work=null
  const clock={
    setTimeout(fn,ms){deadline=now+ms;work=fn;return ++next},
    clearTimeout(id){assert.equal(id,next);work=null}
  }
  let eligible=false,folded=0
  const fold=new FoldWhenIdle(()=>eligible,()=>{folded++;eligible=false},clock)
  fold.sync()
  assert.equal(work,null)
  eligible=true;fold.sync()
  assert.equal(deadline,15000)
  now=12000;fold.sync()
  assert.equal(deadline,15000)
  fold.sync(true)
  assert.equal(deadline,27000)
  eligible=false;fold.sync()
  assert.equal(work,null)
  eligible=true;now=30000;fold.sync()
  assert.equal(deadline,45000)
  eligible=false;now=deadline;work()
  assert.equal(folded,0)
  eligible=true;fold.sync()
  now=deadline;work()
  assert.equal(folded,1)
  assert.equal(fold.id,null)
})

// 1.7.1 pacing. Model a completed paint only when playOnce commits a choice.
function pacePet(role){
  const catalog=role==='pika'?pikaCatalog:dragonCatalog
  const p={
    cpRole:role,cpPika:role==='pika',cpDragon:role==='dragon',gen:0,
    cpBags:{},cpRecent:[],cpGroups:role==='whale'?null:motion.pikaGroups(catalog),
    dragState:{active:false},animations:{moves:{actions:[]}},
    stopMove(){},playOnce(n){motion.shown(this,n);this.anim=n;this.gen++}
  }
  if(p.cpPika)p.cpIdlePool=[...p.cpGroups.idle,'fall']
  if(!p.cpGroups)p.cpIdlePool=['待机呼吸休闲','荡秋千','拆礼物','伸懒腰']
  return p
}
for(const role of ['dragon','pika','whale']){
  test(role+' returns to quiet motion after a gesture and retains the full idle catalog',()=>{
    const p=pacePet(role),visited=new Set(),rest=motion.breath(p)
    let calm=0
    for(let i=0;i<180;i++){
      const prev=p.cpShown
      motion.idle(p)
      if(!prev||!motion.isQuiet(p,prev))assert.ok(motion.isLanding(p,p.anim))
      if(motion.isQuiet(p,p.anim))calm++
      visited.add(p.anim)
    }
    if(role==='dragon')assert.equal(calm,135)
    else assert.ok(calm>110&&calm<135)
    for(const n of p.cpIdlePool)assert.ok(visited.has(n),n)
    if(role==='dragon')assert.ok(visited.has('fall'))
  })
}
for(const role of ['dragon','pika']){
  test(role+' previews without advancing the rotation and checks state again at handoff',()=>{
    const p=pacePet(role)
    p.workState='thinking'
    p.playOnce('breathe')
    const first=motion.plan(p)
    assert.strictEqual(motion.plan(p),first)
    assert.equal(first.kind,role==='dragon'?'breath':'work')
    assert.deepEqual(p.cpBags,{})
    assert.deepEqual(p.cpRecent,role==='dragon'?['breathe']:[])
    p.workState='working'
    motion.idle(p)
    if(role==='dragon'){
      assert.equal(p.anim,first.name)
      motion.idle(p)
    }
    assert.ok(p.cpGroups.working.includes(p.anim))
    assert.equal(p.cpBags.thinking,undefined)
    for(let i=0;i<20;i++){
      const preview=motion.plan(p)
      assert.ok(motion.isLanding(p,preview.name))
      motion.idle(p)
      assert.ok(motion.isLanding(p,p.cpShown))
      if(role==='dragon'){
        assert.equal(motion.plan(p).kind,'breath')
        motion.idle(p)
        assert.equal(p.cpQuietRun,2)
      }
      const next=motion.plan(p)
      motion.idle(p)
      assert.equal(p.anim,next.name)
      assert.ok(p.cpGroups.working.includes(p.anim))
    }
    p.workState='success'
    p.playOnce(p.cpGroups.success[0])
    motion.idle(p)
    assert.ok(motion.isLanding(p,p.anim))
    p.cpRoam=true;p.cpNextWalk=0;p.animations.moves.actions=[{name:'walk'}]
    assert.notEqual(motion.plan(p).name,'walk')
    p.workState=null
    if(role==='dragon'){
      for(let i=0;i<2;i++){
        assert.equal(motion.plan(p).kind,'breath')
        const prev=p.cpShown
        motion.idle(p)
        assert.notEqual(p.cpShown,prev)
      }
    }
    assert.equal(motion.plan(p).name,'walk')
    p.hoverBody=true
    assert.notEqual(motion.plan(p).name,'walk')
    p.cpIdleSince=Date.now()-241000;p.cpIdleSteps=20;p.cpSleep=p.cpGroups.sleep
    assert.equal(motion.plan(p).name,'doze')
    p.sleeping=true;p.sleepPhase='start';p.sleepSet={loop:'sleep'}
    assert.equal(motion.plan(p).name,'sleep')
  })
}
test('dragon rests use distinct, low-motion clips while covering the expressive idle set',()=>{
  const p=pacePet('dragon')
  const rests=['breathe','look','hair','tail','earwind','tailcurl','foldwing','sleevetidy','slowblink','hornlock']
  p.playOnce('breathe')
  p.cpBags.landing=['look','breathe','tail','hair']
  motion.idle(p)
  assert.equal(p.anim,'look')
  motion.idle(p)
  assert.equal(p.anim,'tail')
  p.cpBags={}
  p.playOnce('drum')
  for(let i=0;i<24;i++){
    p.workState=i%2?'working':null
    const seen=new Set()
    const count=p.workState?2:3
    for(let j=0;j<count;j++){
      const n=motion.plan(p).name
      assert.ok(rests.includes(n))
      assert.equal(p.cpQuietRun,j)
      motion.idle(p)
      seen.add(p.cpShown)
    }
    assert.equal(seen.size,count)
    motion.idle(p)
    assert.equal(p.cpQuietRun,0)
  }
  p.cpRoam=true;p.cpNextWalk=0;p.animations.moves.actions=[{name:'walk'}]
  p.playOnce('walk')
  motion.idle(p);motion.idle(p)
  assert.equal(motion.plan(p).kind,'work')
})

test('built-in HD handoff retains the last picture while the next compositor frame is late',()=>{
  class PetSprite {}
  let paint,submitted
  require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname,'player.js'),'utf8'),{
    PetSprite,
    requestAnimationFrame(fn){paint=fn;return 1},
    cancelAnimationFrame(){paint=null}
  })
  const p=new PetSprite(),stage={style:{isolation:''}}
  function video(){
    return {style:{},parentElement:stage,requestVideoFrameCallback(fn){submitted=fn;return 1},
      cancelVideoFrameCallback(){submitted=null}}
  }
  const a=p.videoA=video(),b=p.videoB=video()
  for(const [old,next] of [[a,b],[b,a]]){
    p.bridgeFrames(old,next)
    assert.equal(stage.style.isolation,'isolate')
    assert.equal(b.style.mixBlendMode,'plus-lighter')
    for(const ms of [0,16,50,95]){
      paint(ms)
      assert.ok(+old.style.opacity>.99)
    }
    submitted();paint(110);paint(164)
    assert.ok(Math.abs(+old.style.opacity-.5)<.001)
    assert.equal(+old.style.opacity + +next.style.opacity,1)
    paint(230)
    assert.equal(p.cpBlend,null)
    assert.equal(stage.style.isolation,'')
    assert.equal(b.style.mixBlendMode,'')
    assert.equal(old.style.opacity,'')
    assert.equal(next.style.opacity,'')
  }
  p.bridgeFrames(a,b)
  p.cpBlend()
  assert.equal(paint,null)
  assert.equal(submitted,null)
})

test('all dragon clips have verified edge corrections and closely preserved opaque areas',()=>{
  let before=0,after=0
  for(const {edgeRepair:edge} of Object.values(require('./dragon/verification.json'))){
    assert.equal(edge.frames,243)
    assert.ok(edge.maxAreaChange<.003)
    before+=edge.before[0];after+=edge.after[0]
  }
  assert.ok(after<.01*before)
})




for(const [role,catalog] of [['dragon',dragonCatalog],['pika',pikaCatalog]]){
  const firstNew=role==='dragon'?90:93
  test(role+' rotates every resting clip between gestures',()=>{
    const p=pacePet(role)
    const landing=p.cpGroups.idle.filter(k=>motion.isLanding(p,k))
    const newKeys=catalog.slice(firstNew).map(r=>r[1])
    assert.equal(landing.length,role==='dragon'?10:8)
    assert.equal(newKeys.filter(k=>landing.includes(k)).length,landing.length-4)
    let previous=''
    for(let round=0;round<8;round++){
      const actual=new Set()
      for(let i=0;i<landing.length;i++){
        p.playOnce('type')
        p.workState='thinking'
        const look=motion.plan(p)
        p.workState='result'
        assert.strictEqual(motion.plan(p),look)
        motion.idle(p)
        assert.equal(p.anim,look.name)
        assert.notEqual(p.anim,previous)
        previous=p.anim
        actual.add(p.anim)
      }
      assert.deepEqual(actual,new Set(landing))
    }
  })

  test(role+' starts each added category with a new clip and preserves the full shuffle',()=>{
    const old=global.window
    global.window={location:{href:'file:///app/runtime/electron-helper/index.html'}}
    try{
      const p={animations:{moves:{actions:[]}},assetBase:'original'}
      motion.setCharacter(p,role==='dragon'?'dragon':true,catalog)
      const fresh=new Set(catalog.slice(firstNew).map(row=>row[1]))
      for(const key of ['idle','thinking','working','result','waiting','error','success','clicks']){
        const pool=p.cpGroups[key].filter(k=>key!=='idle'||!motion.isQuiet(p,k))
        const chosen=pool.map(()=>motion.draw(p,key,pool))
        assert.ok(fresh.has(chosen[0]),key)
        assert.deepEqual(new Set(chosen),new Set(pool))
      }
    }finally{global.window=old}
  })

  test(role+' only shortens measured holds during ordinary stationary actions',()=>{
    const files=require('./'+role+'/verification.json')
    for(const [name,clip] of Object.entries(files)){
      const n=clip.handoffFrame
      if(n===undefined)continue
      assert.ok(Number.isInteger(n)&&n>=171&&n<=230)
      assert.ok(!['sleep','doze','wake','walk','run','trip','fall','lift'].includes(name))
    }
  })
}

test('white dragon cyan spill is reduced without clipping the silhouette',()=>{
  const updated=Object.entries(require('./dragon/verification.json')).filter(([,v])=>v.mintRepair)
  assert.equal(updated.length,17)
  for(const [key,{mintRepair:m,output}] of updated){
    assert.notEqual(output,m.input,key)
    assert.equal(m.frames,243,key)
    assert.ok(m.maxAreaChange<.0002,key)
    assert.ok(m.after[0]<.05*m.before[0] && m.after[1]<.06*m.before[1],key)
  }
})

if(process.env.PET_HELPER)test('tray restores the active companion without toggling a visible pet or opening a panel',async t=>{
  const helper=process.env.PET_HELPER
  const root=path.resolve(helper,'../..')
  for(const name of ['panel.html','panel.js','panel-preload.cjs'])assert.ok(!fs.existsSync(path.join(root,name)))
  const companion=require.resolve(path.join(root,'companion.cjs'))
  const trayModule=require.resolve(path.join(helper,'main/tray.js'))
  const {EventEmitter}=require('node:events')
  const app=new EventEmitter()
  let icon,menu
  const pet={id:'main',name:'蓝毛小女仆',display:'none'}
  const writes=[]
  const hostRequest=async(method,url,body)=>{
    if(method==='GET'&&url==='/pet/config')return {body:JSON.stringify({main:{pets:[pet]}})}
    assert.equal(method,'POST')
    assert.equal(url,'/pet/pet-display')
    const change=JSON.parse(body)
    writes.push(change)
    pet.display=change.display
  }
  // Only stub the native shell. Exercise the actual packaged tray implementation.
  require.cache[companion]={exports:{bindTray:tray=>{icon=tray},about(){}}}
  t.after(()=>{delete require.cache[companion];delete require.cache[trayModule]})
  const tray=require(trayModule).createTray({
    app,helperDir:helper,petRoute:'/pet',platform:{},hostRequest,
    Tray:class extends EventEmitter{setContextMenu(m){menu=m}},
    Menu:{buildFromTemplate:items=>items},
    nativeImage:{createFromPath:()=>({isEmpty:()=>false,resize(){return this}})}
  })
  await tray.start()
  assert.equal(menu[0].label,'显示宠物')
  assert.equal(menu[0].checked,false)
  assert.ok(!menu.some(i=>/女仆|任务面板/.test(i.label)))
  icon.emit('click')
  icon.emit('click')
  await new Promise(setImmediate)
  await tray.refresh()
  assert.equal(menu[0].checked,true)
  app.emit('second-instance')
  await new Promise(setImmediate)
  assert.deepEqual(writes,[{id:'main',display:'desktop'}])
  await menu[0].click()
  assert.equal(pet.display,'none')
  app.emit('second-instance')
  await new Promise(setImmediate)
  assert.equal(pet.display,'desktop')
  pet.display='web'
  icon.emit('click')
  await new Promise(setImmediate)
  assert.equal(pet.display,'both')
})
