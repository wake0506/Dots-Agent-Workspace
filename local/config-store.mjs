import {mkdirSync,readFileSync,writeFileSync,lstatSync,existsSync,renameSync,unlinkSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {randomBytes} from 'node:crypto';
import {validateConfig} from './provider.mjs';
export function readConfig(file) {
  const p=resolve(file),s=lstatSync(p);
  if(!s.isFile()||s.isSymbolicLink()||s.size>1024*1024)throw Error('CONFIG_FILE_INVALID');
  return validateConfig(JSON.parse(readFileSync(p,'utf8')));
}
export function newConfig({displayName='Local user',workspaceName='My workspace',needProfileSetup=true,bundledScene=false}={}){
  const c=JSON.parse(readFileSync(new URL('./config.example.json',import.meta.url)));
  Object.assign(c,{displayName,workspaceName,needProfileSetup,ownerId:'local-'+randomBytes(12).toString('hex'),roomKey:'workspace-'+randomBytes(12).toString('hex'),agentToken:randomBytes(32).toString('hex')});
   if(![false,true,'neutral'].includes(bundledScene))throw Error('BUNDLED_SCENE_INVALID');
   if(bundledScene){c.assetDirectory='assets/demo';c.sceneManifest='assets/demo/scene-manifest.json'}
 return validateConfig(c);
}
export function ensureConfig(path,defaults={}){
  const p=resolve(path);if(existsSync(p))return readConfig(p);
  mkdirSync(dirname(p),{recursive:true,mode:0o700});const c=newConfig(defaults);
  writeFileSync(p,JSON.stringify(c,null,2)+'\n',{mode:0o600,flag:'wx'});return c;
}
export function profileOf(c){return {displayName:c.displayName,workspaceName:c.workspaceName,needProfileSetup:c.needProfileSetup===true}}
export function saveProfile(path,c,value){
  if(!value||Object.keys(value).sort().join(',')!=='displayName,workspaceName')throw Error('PROFILE_INVALID');
  const names=Object.fromEntries(['displayName','workspaceName'].map(k=>{
    const v=value[k];if(typeof v!=='string'||!v.trim()||v.trim().length>100||/[\x00-\x1f\x7f]/.test(v))throw Error('PROFILE_INVALID');
    return [k,v.trim()]
  }));
  if(!path)throw Error('PROFILE_STORAGE_UNAVAILABLE');
  const p=resolve(path),latest=readConfig(p);
  if(latest.ownerId!==c.ownerId||latest.roomKey!==c.roomKey||latest.agentToken!==c.agentToken)throw Error('CONFIG_IDENTITY_CHANGED');
  const next=validateConfig({...latest,...names,needProfileSetup:false});
  const temp=join(dirname(p),'config-'+randomBytes(12).toString('hex')+'.tmp');
  try{writeFileSync(temp,JSON.stringify(next,null,2)+'\n',{mode:0o600,flag:'wx'});renameSync(temp,p)}
  catch(e){try{unlinkSync(temp)}catch{}throw e}
  Object.assign(c,names,{needProfileSetup:false});return profileOf(c)
}
