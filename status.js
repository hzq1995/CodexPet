// SPDX-License-Identifier: MIT
;(()=>{
  'use strict'
  const icons={
    running:'<circle cx="10" cy="10" r="7" opacity=".2"/><path d="M3 10a7 7 0 0 1 11-5.74"/>',
    thinking:'<circle cx="3" cy="10" r="2"/><circle cx="10" cy="10" r="2"/><circle cx="17" cy="10" r="2"/>',
    working:'<path d="M4 6v8"/><path d="M10 3v14"/><path d="M16 5v10"/>',
    result:'<path d="M3 5h14"/><path d="M3 10h11"/><path d="M3 15h7"/>',
    waiting:'<circle cx="10" cy="10" r="7.8"/><path d="M10 5v5l3 2"/>',
    success:'<circle cx="10" cy="10" r="7.8"/><path d="m6.3 10 2.6 2.6 4.9-5.2"/>',
    error:'<path d="m10 2 8.4 15H1.6Z"/><path d="M10 7v4m0 3h.01"/>',
    cancelled:'<circle cx="10" cy="10" r="7.8"/><path d="M7.8 7v6m4.4-6v6"/>'
  }
  const kind=r=>r.remote&&!r.end&&r.state!=='waiting'?'running':
    Object.hasOwn(icons,r.state)?r.state:'running'
  function render(row,target,r){
    const state=kind(r)
    if(row.dataset.phase===state)return
    row.dataset.phase=state
    // Only the icon constants above enter markup. All conversation data stays plain text.
    target.innerHTML='<svg class="cp-glyph" viewBox="0 0 20 20" aria-hidden="true">'+icons[state]+'</svg>'
  }
  const api={kind,render}
  if(typeof window==='object')window.petStatus=api
  else module.exports=api
})()

