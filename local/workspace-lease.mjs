import {openSync,writeFileSync,closeSync,unlinkSync,readFileSync,lstatSync,mkdirSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {randomBytes} from 'node:crypto';
export function acquireWorkspaceLease(configPath){
 const dir=dirname(resolve(configPath));mkdirSync(dir,{recursive:true,mode:0o700});
 const path=join(dir,'.daw-workspace.lock');const nonce=randomBytes(24).toString('hex');
 let fd;
 try{fd=openSync(path,'wx',0o600);}catch(e){if(e?.code==='EEXIST')throw Error('WORKSPACE_ALREADY_OPEN_OR_STALE_LOCK');throw e;}
 const rec=JSON.stringify({schema:'daw.lease.v1',pid:process.pid,nonce});
 try{writeFileSync(fd,rec);}catch(e){closeSync(fd);try{unlinkSync(path)}catch{}throw e}
 let released=false;return function release(){
  if(released)return;released=true;closeSync(fd);
  const s=lstatSync(path);if(!s.isFile()||s.isSymbolicLink()||readFileSync(path,'utf8')!==rec)throw Error('WORKSPACE_LEASE_CHANGED');
  unlinkSync(path);
 }
}
