// SPDX-License-Identifier: MIT
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const test=require('node:test'),assert=require('node:assert/strict')
const {readPack,scan}=require('./packs.cjs')
const motion=require('./motion.js')
function fixture(t){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'pets-'))
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  const dir=path.join(root,'小猫 #1')
  fs.mkdirSync(dir)
  const write=actions=>fs.writeFileSync(path.join(dir,'pet.json'),JSON.stringify({name:'<Kitten>',actions}))
  const add=file=>fs.writeFileSync(path.join(dir,file),Buffer.from('1a45dfa3','hex'))
  add('rest.webm')
  write({idle:['rest.webm']})
  return {root,dir,add,write}
}
test('minimal manifest has safe file URLs and complete fallbacks',t=>{
  const {dir}=fixture(t)
  const pack=readPack(dir)
  assert.ok(pack.base.endsWith('%20%231/'))
  assert.equal(pack.groups.sleep.join(','),'rest,rest,rest')
  assert.deepEqual(pack.groups.travel,[])
  assert.equal(pack.groups.clicks[0],'rest')
  assert.equal(pack.groups.drag[0],'rest')
  assert.equal(pack.groups.waiting[0],'rest')
})
test('a broken sibling cannot hide a valid pack and removal is detected',t=>{
  const {root,dir}=fixture(t)
  fs.mkdirSync(path.join(root,'bad'))
  assert.equal(scan(root).packs.length,1)
  assert.equal(scan(root).errors.length,1)
  fs.unlinkSync(path.join(dir,'rest.webm'))
  assert.equal(scan(root).packs.length,0)
})
test('refuse malformed manifests and paths outside the pack',t=>{
  const {dir,write,add}=fixture(t)
  for(const clip of ['../file.webm','file:///x.webm','..\\x.webm','NUL.webm','x.mp4','https://example.org/a.webm','rest.webm:alt','missing.webm']){
    write({idle:[clip]})
    assert.throws(()=>readPack(dir))
  }
  for(const bad of [{},{idle:[]},{idle:['rest.webm'],sleep:['rest.webm']},{idle:['rest.webm'],script:['rest.webm']}]){
    write(bad);assert.throws(()=>readPack(dir))
  }
  add('broken.webm')
  fs.writeFileSync(path.join(dir,'broken.webm'),'plain text')
  write({idle:['broken.webm']})
  assert.throws(()=>readPack(dir))
})
test('custom packs cycle, switch, refresh and restore built-in state',t=>{
  const {dir,write,add}=fixture(t)
  const p={animations:{moves:{actions:[]}},assetBase:'original',stopMove(){},resumeWorkStatusAnim(){return false},playOnce(k){this.anim=k}}
  motion.setCharacter(p,{...readPack(dir),revision:1})
  for(let i=0;i<6;i++){
    p.cpExtras=i;p.cpShown='rest';p.cpPlan=null
    assert.equal(motion.plan(p).name,'rest')
  }
  add('run.webm');add('work.webm')
  write({idle:['rest.webm'],working:['work.webm'],travel:['run.webm']})
  motion.setCharacter(p,{...readPack(dir),revision:2})
  assert.equal(motion.choose(p,'working'),'work')
  assert.equal(p.animations.moves.actions[0].name,'run')
  motion.setCharacter(p,false)
  assert.equal(p.assetBase,'original')
  assert.equal(motion.breath(p),'待机呼吸休闲')
})
test('both READMEs link all original previews and include the window recording',()=>{
  for(const file of ['README.md','README.en.md']){
    const text=fs.readFileSync(path.join(__dirname,file),'utf8')
    const links=new Set(text.match(/previews\/[^)]+?\.webp/g))
    assert.equal(links.size,298)
    for(const name of links)assert.ok(fs.existsSync(path.join(__dirname,name)),name)
    assert.ok(text.includes('docs/desktop.webp'))
  }
})
