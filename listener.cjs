// SPDX-License-Identifier: MIT
'use strict'
const {randomInt}=require('node:crypto')

// OS-selected ports can include ports blocked by browser Fetch (e.g. 6666).
// Bind directly in the dynamic/private range, never probing or releasing a
// candidate before use. Only the loopback address is exposed.
async function listenLocal(server,choose=randomInt){
  let last
  for(let attempt=0;attempt<24;attempt++){
    const port=choose(49152,65536)
    if(!Number.isInteger(port)||port<49152||port>65535)throw new RangeError('Invalid local port')
    try{
      await new Promise((resolve,reject)=>{
        const cleanup=()=>{
          server.removeListener('error',fail)
          server.removeListener('listening',ready)
        }
        const fail=e=>{cleanup();reject(e)}
        const ready=()=>{cleanup();resolve()}
        server.once('error',fail)
        server.once('listening',ready)
        try{server.listen(port,'127.0.0.1')}catch(e){fail(e)}
      })
      return server.address().port
    }catch(e){
      if(!['EADDRINUSE','EACCES'].includes(e.code))throw e
      last=e
    }
  }
  throw last
}
module.exports={listenLocal}

