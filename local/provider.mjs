// Local provider boundary. The caller must possess a local token; browser
// identity is assigned exclusively by the local HTTP gateway. No ChatGPT
// credentials, official external Dot API, or automatic agent access is assumed.
import {timingSafeEqual} from 'node:crypto';
export const roleKeys=['jarvis','captain','peter','banner','hawkeye','widow','reed'];
export function verifyAgent(headers,token){
 const a=Buffer.from(headers.get('authorization')||''),b=Buffer.from('Bearer '+token);
 return a.length===b.length&&timingSafeEqual(a,b);
}
export function trustedRequest(req,config){
 const headers=new Headers(req.headers);
 for(const k of [...headers.keys()])if(k.startsWith('oai-authenticated-'))headers.delete(k);
 headers.set('oai-authenticated-user-id',config.ownerId);
 headers.delete('authorization');
 return new Request(req,{headers});
}
export function validateConfig(c){
 for(const k of ['displayName','workspaceName'])if(typeof c[k]!=='string'||!c[k].trim()||c[k].length>100)throw Error('Invalid '+k);
 for(const k of ['ownerId','roomKey'])if(typeof c[k]!=='string'||!/^[A-Za-z0-9_-]{1,100}$/.test(c[k]))throw Error('Run npm run setup first');
 if(!/^[a-f0-9]{64}$/.test(c.agentToken||''))throw Error('Invalid agent token');
 if(!Number.isInteger(c.port)||c.port<1024||c.port>65535)throw Error('Invalid port');
 if(!c.roles||!roleKeys.every(k=>typeof c.roles[k]?.name==='string'&&c.roles[k].name.trim()&&c.roles[k].name.length<=100&&typeof c.roles[k].job==='string'&&c.roles[k].job.length<=100))throw Error('Invalid role configuration');
 if(c.projects===undefined)c.projects=Object.fromEntries(Array.from({length:4},(_,i)=>['project-'+(i+1),'Project '+(i+1)]));
 if(!c.projects||!Array.from({length:4},(_,i)=>c.projects['project-'+(i+1)]).every(x=>typeof x==='string'&&x.trim()&&x.length<=100))throw Error('Invalid project labels');
 if(c.compressedTransfer!==undefined&&typeof c.compressedTransfer!=='boolean')throw Error('Invalid compressed transport setting');
 if(c.externalPeerEnabled!==undefined&&typeof c.externalPeerEnabled!=='boolean')throw Error('Invalid external peer setting');
 return c;
}
export function publicInstallation(c,sceneReady){
 return {displayName:c.displayName,workspaceName:c.workspaceName,roles:Object.fromEntries(roleKeys.map(k=>[k,{name:c.roles[k].name,job:c.roles[k].job}])),projects:c.projects,sceneReady};
}
