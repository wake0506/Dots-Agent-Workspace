import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomBytes} from 'node:crypto';
import {createInterface} from 'node:readline/promises';
import {stdin,stdout} from 'node:process';
import {validateConfig} from './provider.mjs';
const out=resolve(process.env.STARK_CONFIG||fileURLToPath(new URL('./config.json',import.meta.url)));
if(existsSync(out)){console.log('Configuration already exists. Edit the local configuration to change names or settings.');process.exit(0)}
const c=JSON.parse(readFileSync(new URL('./config.example.json',import.meta.url)));
const suppliedName=process.env.STARK_DISPLAY_NAME,suppliedWorkspace=process.env.STARK_WORKSPACE_NAME;
if(suppliedName!==undefined||suppliedWorkspace!==undefined){
 if(!suppliedName?.trim()||!suppliedWorkspace?.trim())throw Error('Both STARK_DISPLAY_NAME and STARK_WORKSPACE_NAME are required.');
 c.displayName=suppliedName.trim();c.workspaceName=suppliedWorkspace.trim();
}else {
 if(!stdin.isTTY)throw Error('Noninteractive setup requires STARK_DISPLAY_NAME and STARK_WORKSPACE_NAME.');
 const rl=createInterface({input:stdin,output:stdout});
 try{c.displayName=(await rl.question('Your display name: ')).trim();c.workspaceName=(await rl.question('Your workspace name: ')).trim()}finally{rl.close()}
}
if(existsSync(new URL('../assets/classic/scene-manifest.json',import.meta.url))){c.assetDirectory='assets/classic';c.sceneManifest='assets/classic/scene-manifest.json'}
const suppliedPort=process.env.STARK_PORT;
if(suppliedPort!==undefined){if(!/^\d{4,5}$/.test(suppliedPort)||Number(suppliedPort)<1024||Number(suppliedPort)>65535)throw Error('Invalid STARK_PORT');c.port=Number(suppliedPort)}
c.ownerId='local-'+randomBytes(12).toString('hex');
c.roomKey='workspace-'+randomBytes(12).toString('hex');
c.agentToken=randomBytes(32).toString('hex');
validateConfig(c);mkdirSync(dirname(out),{recursive:true,mode:0o700});
writeFileSync(out,JSON.stringify(c,null,2)+'\n',{mode:0o600,flag:'wx'});
console.log('Saved local configuration. Keep its agentToken private. Run npm start.');
