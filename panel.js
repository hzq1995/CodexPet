// SPDX-License-Identifier: MIT
const by=id=>document.getElementById(id)
const act=name=>window.pet.action(name)
for(const id of ['about','pause','titles','quiet','quit','close'])by(id).onclick=()=>act(id==='close'?'hide':id)
document.onkeydown=e=>{if(e.key==='Escape')act('hide')}
const buttons=new Map()
function draw(s){
  by('status').textContent=s.paused?'监听已暂停':s.available?'正在监听 Codex 会话':'等待 Codex 会话'
  by('status').classList.toggle('off',s.paused||!s.available)
  by('count').textContent=s.count?s.count+' 个任务进行中':'最近会话'
  by('pause').textContent=s.paused?'恢复联动':'暂停联动'
  for(const k of ['quiet','titles'])by(k).setAttribute('aria-checked',String(s.options[k]))
  const list=by('tasks'),scroll=list.scrollTop,focused=document.activeElement?.dataset.id
  const ids=new Set(s.rows.map(r=>r.id))
  for(const [id,el] of buttons)if(!ids.has(id)){el.remove();buttons.delete(id)}
  list.querySelector('.empty')?.remove()
  if(!s.rows.length){
    const bloc=document.createElement('div')
    bloc.className='empty'
    const heading=document.createElement('b')
    heading.textContent=s.paused?'桌宠休息中':'暂时没有任务'
    bloc.append(heading,s.paused?'恢复联动后会继续跟随 Codex 任务':'在 Codex 里发起任务后，这里会自动更新')
    list.append(bloc)
  }
  for(const [i,r] of s.rows.entries()){
    let btn=buttons.get(r.id)
    if(!btn){
      btn=document.createElement('button')
      btn.className='row';btn.dataset.id=r.id
      btn.innerHTML='<span class="icon"></span><div class="name"><span></span><small><span class="cp-phase-name"></span><span class="cp-time"></span></small></div><span class="chev">›</span>'
      btn.onclick=()=>window.pet.action('open',r.id)
      buttons.set(r.id,btn)
    }
    btn.title='在 Codex 中打开 '+r.title+(r.inferred?' · 根据客户端活动推断本轮已结束':'')
    window.petStatus.render(btn,btn.querySelector('.icon'),r)
    btn.querySelector('.name>span').textContent=(r.remote?'SSH · ':'')+r.title
    btn.querySelector('.cp-phase-name').textContent=r.label
    btn.querySelector('.cp-time').textContent='  ·  '+new Date(r.at).toTimeString().slice(0,8)
    if(list.children[i]!==btn)list.insertBefore(btn,list.children[i]||null)
    if(focused===r.id)btn.focus({preventScroll:true})
  }
  list.scrollTop=scroll
}
window.pet.listen(draw)

