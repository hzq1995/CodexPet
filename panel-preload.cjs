// SPDX-License-Identifier: MIT
const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('pet',{
  action:(name,id)=>ipcRenderer.send('pet:action',name,id),
  listen:fn=>ipcRenderer.on('pet:panel',(_,state)=>fn(state))
})

