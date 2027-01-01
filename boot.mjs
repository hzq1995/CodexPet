// SPDX-License-Identifier: MIT
import {createRequire} from 'node:module'
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'
const require=createRequire(import.meta.url)
const {app}=require('electron')
const root=path.join(process.env.LOCALAPPDATA||os.homedir(),'CodexPet')
const probe=process.env.DSH_PET_DPI_PROBE==='1'
for(const key of Object.keys(process.env)){
  if(key.startsWith('DSH_PET_'))delete process.env[key]
}
process.env.DSH_HOME=path.join(root,'data')
process.env.DSH_PET_GPU_SANDBOX='1'
// Let Windows scale the entire process, including the tray menu, in native DIPs.
process.env.DSH_PET_FORCE_DSF='0'
app.setName('Codex Pet')
const profile=path.join(root,probe?'dpi':'profile')
fs.mkdirSync(profile,{recursive:true})
app.setPath('userData',profile)
app.setPath('sessionData',profile)
if(probe){
  process.env.DSH_PET_DPI_PROBE='1'
  require('./runtime/electron-helper/main.js')
}else{
  await import('./lib/app.js')
}
