// One explicitly approved local operation; an independent hashed grant binds
// the exact RPC bytes, installation, route and TTL. No long-lived health token.
import {createHash,createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
import http from 'node:http';
import {encodeToken,decodeToken} from './bridge-secret.mjs';
import {lstatSync,mkdirSync,readFileSync,writeFileSync,unlinkSync} from 'node:fs';
import {join} from 'node:path';
const digest=x=>createHash('sha256').update(x).digest('hex');
const names=new Set(['sync_health_archive_batch','read_health_archive_revision','sync_health_records','read_role_health']);
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const scope=c=>digest(c.ownerId+'\0'+c.roomKey+'\0health-import-v1');
const ttl=5*60_000,max=128*1024;
const safeDir=(dataDirectory,create)=>{const p=join(dataDirectory,'.health-grants');if(create)mkdirSync(p,{recursive:true,mode:0o700});const d=lstatSync(p);if(!d.isDirectory()||d.isSymbolicLink()||process.platform!=='win32'&&((d.mode&0o077)!==0||d.uid!==process.getuid()))throw Error('HEALTH_GRANT_DIRECTORY_INVALID');return p};
const parse=bytes=>{if(!Buffer.isBuffer(bytes)||bytes.length>max||!bytes.length)throw Error('HEALTH_REQUEST_INVALID');const q=JSON.parse(bytes.toString('utf8'));if(!q||Object.keys(q).sort().join(',')!=='id,jsonrpc,method,params'||q.jsonrpc!=='2.0'||q.id!==1||q.method!=='tools/call'||!q.params||Object.keys(q.params).sort().join(',')!=='arguments,name'||!names.has(q.params.name)||!q.params.arguments||typeof q.params.arguments!=='object'||Array.isArray(q.params.arguments))throw Error('HEALTH_REQUEST_INVALID');return q};
export function createHealthGrant({config,dataDirectory,bytes,clock=Date.now}){
 parse(bytes);const token=randomBytes(32).toString('hex'),grantId=digest(token),proofKey=randomBytes(32).toString('hex'),p=join(safeDir(dataDirectory,true),grantId+'.json'),issuedAt=clock();
 writeFileSync(p,JSON.stringify({version:1,scope:scope(config),port:config.port,bodySha256:digest(bytes),proofSecret:encodeToken(proofKey),issuedAt,expiresAt:issuedAt+ttl}),{flag:'wx',mode:0o600});
 return {token,grantId,proofKey,clear(){try{unlinkSync(p)}catch{}}}
}
export function consumeHealthGrant({config,dataDirectory,headers,bytes,claim=()=>true,clock=Date.now}){
 try{
  if(['origin','sec-fetch-site','sec-fetch-mode','sec-fetch-dest','cookie'].some(k=>headers.has(k))||!/^(?:application\/json)(?:\s*;\s*charset\s*=\s*utf-8)?$/i.test(headers.get('content-type')||''))return null;
  const auth=headers.get('authorization')||'';if(!auth.startsWith('Bearer ')||!hex(auth.slice(7)))return null;
  const q=parse(bytes),p=join(safeDir(dataDirectory,false),digest(auth.slice(7))+'.json'),st=lstatSync(p);
  if(!st.isFile()||st.isSymbolicLink()||st.size>1024||process.platform!=='win32'&&((st.mode&0o077)!==0||st.uid!==process.getuid()))return null;
  const r=JSON.parse(readFileSync(p,'utf8')),now=clock();
  if(!validRecord(r,config,now)||r.bodySha256!==digest(bytes))return null;
  // Synchronous file consume before any asynchronous DB action. A failed or
  // lost response is never retried automatically; exact stable batch ID only.
  if(claim(digest(auth.slice(7)),new Date(now).toISOString(),new Date(r.expiresAt).toISOString())!==true)return null;
  unlinkSync(p);return q
 }catch{return null}
}
const validRecord=(r,config,now)=>r&&Object.keys(r).sort().join(',')==='bodySha256,expiresAt,issuedAt,port,proofSecret,scope,version'&&r.version===1&&r.scope===scope(config)&&r.port===config.port&&hex(r.bodySha256)&&r.proofSecret&&typeof r.proofSecret==='object'&&Number.isSafeInteger(r.issuedAt)&&r.issuedAt<=now&&r.expiresAt===r.issuedAt+ttl&&r.expiresAt>now;
const proof=(key,grantId,nonce)=>createHmac('sha256',Buffer.from(key,'hex')).update('daw-health-proof-v1\0'+grantId+'\0'+nonce).digest('hex');
// Authenticate the service to the client before sending any health body.
// Only an opaque grant ID and a random nonce cross loopback on preflight;
// the proof key stays in the protected grant file and process memory.
export function proveHealthService({config,dataDirectory,headers,bytes,clock=Date.now}){
 try{
  if(['origin','sec-fetch-site','sec-fetch-mode','sec-fetch-dest','cookie','authorization'].some(k=>headers.has(k))||!Buffer.isBuffer(bytes)||bytes.length>512||!/^(?:application\/json)(?:\s*;\s*charset\s*=\s*utf-8)?$/i.test(headers.get('content-type')||''))return null;
  const q=JSON.parse(bytes.toString('utf8'));if(!q||Object.keys(q).sort().join(',')!=='grantId,nonce'||!hex(q.grantId)||!hex(q.nonce))return null;
  const p=join(safeDir(dataDirectory,false),q.grantId+'.json'),st=lstatSync(p);if(!st.isFile()||st.isSymbolicLink()||st.size>1024||process.platform!=='win32'&&((st.mode&0o077)!==0||st.uid!==process.getuid()))return null;
  const r=JSON.parse(readFileSync(p,'utf8'));if(!validRecord(r,config,clock()))return null;
  const key=decodeToken(r.proofSecret,p);if(!hex(key))return null;return {proof:proof(key,q.grantId,q.nonce)}
 }catch{return null}
}
export async function verifyHealthService({port,grant}){
 if(!Number.isInteger(port)||port<1024||port>65535||!hex(grant?.grantId)||!hex(grant?.proofKey))throw Error('HEALTH_SERVICE_UNVERIFIED');
 const nonce=randomBytes(32).toString('hex'),body=Buffer.from(JSON.stringify({grantId:grant.grantId,nonce}),'utf8'),expected=proof(grant.proofKey,grant.grantId,nonce);
 const actual=await new Promise((resolve,reject)=>{
  let done=false,timer;const finish=(e,v)=>{if(done)return;done=true;clearTimeout(timer);e?reject(Error('HEALTH_SERVICE_UNVERIFIED')):resolve(v)};
  const req=http.request({host:'127.0.0.1',port,path:'/health-import/verify',method:'POST',headers:{'content-type':'application/json','content-length':body.length},agent:false},res=>{
   if(res.statusCode!==200){res.resume();finish(true);return}let n=0,b=[];
   res.on('data',x=>{n+=x.length;if(n>512){finish(true);res.destroy();return}b.push(x)});res.once('error',()=>finish(true));res.once('aborted',()=>finish(true));res.once('end',()=>{try{const r=JSON.parse(Buffer.concat(b).toString('utf8'));if(!r||Object.keys(r).join(',')!=='proof'||!hex(r.proof))throw Error();finish(false,r.proof)}catch{finish(true)}})
  });req.once('error',()=>finish(true));timer=setTimeout(()=>{finish(true);req.destroy()},5000);req.end(body)
 });
 if(!timingSafeEqual(Buffer.from(actual,'hex'),Buffer.from(expected,'hex')))throw Error('HEALTH_SERVICE_UNVERIFIED');
 return true
}
export const healthToolNames=names;
