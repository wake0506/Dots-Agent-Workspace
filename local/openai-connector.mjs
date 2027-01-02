// Independently authored SIWC adapter for a local, single-owner installation.
// Public protocol: https://developers.openai.com/siwc/token-sharing-open-source/sign-in
// No original ChatGPT/Codex credential stores, session scraping, or native Dot RPC.
import { randomBytes, randomUUID, createHash, createPublicKey, verify, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import {usesPackagedWindowsDpapi,nativeDpapi} from './native-dpapi.mjs';
import { mkdir, lstat, open, rename, unlink } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { constants } from 'node:fs';

const ISS='https://auth.openai.com', API='https://api.openai.com/v1';
const AUTH=ISS+'/api/accounts/authorize', TOKEN=ISS+'/api/accounts/oauth/token';
const JWKS=ISS+'/.well-known/jwks.json', REVOKE=ISS+'/api/accounts/oauth/revoke';
const SCOPES='openid profile email offline_access resource.invoke chatgpt.tokens.use.direct';
const APP='Dots Agent Workspace', LIMIT=512*1024;
const fresh=()=>randomBytes(32).toString('base64url');
const short=(s)=>typeof s==='string' && s.length>0 && s.length<=8192;
const now=()=>Date.now();
const choice=(id)=>typeof id==='string' && /^[a-zA-Z0-9_-]{1,120}$/.test(id) && id!=='dynamic_agent_client';
const eq=(a,b)=>typeof a==='string'&&typeof b==='string'&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const granted=(r)=>Boolean(r?.accessToken && r.scopes?.includes('resource.invoke') && r.scopes?.includes('chatgpt.tokens.use.direct'));
const err=(code)=>Object.assign(new Error(code),{safeCode:code});
const failure=(e)=>e?.safeCode||'connection_failed';
const mask=(s)=>typeof s==='string'&&s.includes('@') ? s.replace(/^(.{1})[^@]*@/, '$1•••@').slice(0,120) : 'ChatGPT account';
const tokenFields={'access_token':'accessToken','refresh_token':'refreshToken','id_token':'idToken'};
const oidcJson=(s)=>{try{return JSON.parse(s)}catch{throw err('invalid_provider_response')}};
function safeChild(bin,args,input,max=LIMIT){
 return new Promise((res,rej)=>{
  const p=spawn(bin,args,{stdio:[input===undefined?'ignore':'pipe','pipe','ignore'],windowsHide:true,shell:false});
  const parts=[];let bytes=0;
  const timer=setTimeout(()=>{p.kill();rej(err('local_operation_timeout'))},15000);timer.unref();
  p.on('error',()=>{clearTimeout(timer);rej(err('local_operation_failed'))});
  p.stdout.on('data',d=>{bytes+=d.length;if(bytes>max){p.kill();rej(err('local_operation_failed'))}else parts.push(d)});
  p.on('close',code=>{clearTimeout(timer);code===0?res(Buffer.concat(parts)):rej(err('local_operation_failed'))});
  if(p.stdin){p.stdin.on('error',()=>{});p.stdin.end(input)}
 });
}
// No token is passed in a command argument or placed in an environment variable.
// Windows DPAPI is scoped to the current user; POSIX records have private modes.
async function dpapi(input,encrypt){
 if(usesPackagedWindowsDpapi()){const bytes=Buffer.from(input);try{return nativeDpapi(bytes,encrypt)}catch{throw err('unsafe_credential_storage')}finally{bytes.fill(0)}}
 const action=encrypt?'Protect':'Unprotect';
 const script=`$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Security; $x=[Convert]::FromBase64String([Console]::In.ReadToEnd()); $y=[Security.Cryptography.ProtectedData]::${action}($x,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser); [Console]::Write([Convert]::ToBase64String($y))`;
 const root=process.env.SystemRoot||'C:\\Windows';
 const result=await safeChild(join(root,'System32','WindowsPowerShell','v1.0','powershell.exe'),['-NoProfile','-NonInteractive','-Command',script],Buffer.from(input).toString('base64'));
 return Buffer.from(result.toString('ascii'),'base64');
}
async function openDefault(url){
 // Only this module constructs the URL; this is not a general command/URL API.
 if(new URL(url).origin!==ISS)throw err('invalid_auth_url');
 const bin=process.platform==='win32'?join(process.env.SystemRoot||'C:\\Windows','System32','rundll32.exe'):process.platform==='darwin'?'/usr/bin/open':'xdg-open';
 const args=process.platform==='win32'?['url.dll,FileProtocolHandler',url]:[url];
 await new Promise((ok,bad)=>{const p=spawn(bin,args,{stdio:'ignore',windowsHide:true,detached:true,shell:false});p.once('spawn',()=>{p.unref();ok()});p.once('error',()=>bad(err('open_browser_failed')))});
}
async function checkPrivate(path,dir){
 const s=await lstat(path);
 if(s.isSymbolicLink()||(dir?!s.isDirectory():!s.isFile()))throw err('unsafe_credential_storage');
 if(process.platform!=='win32' && ((s.mode&0o077)!==0 || s.uid!==process.getuid()))throw err('unsafe_credential_storage');
 return s;
}
function validateRecord(r){
 if(!r || r.version!==1 || !/^urn:uuid:[0-9a-f-]{36}$/.test(r.hostId)||!Array.isArray(r.profiles)||r.profiles.length>50)throw err('unsafe_credential_storage');
 const ids=new Set(),clients=new Set();for(const p of r.profiles){if(!choice(p.clientId)||clients.has(p.clientId)||!choice(p.id)||ids.has(p.id)||typeof p.subject!=='string'||p.issuer!==ISS||!Array.isArray(p.scopes)||!p.scopes.every(s=>typeof s==='string')||!Number.isFinite(p.expiresAt))throw err('unsafe_credential_storage');for(const k of Object.values(tokenFields))if(p[k]!==undefined&&(typeof p[k]!=='string'||p[k].length>32768||!p[k]))throw err('unsafe_credential_storage');ids.add(p.id);clients.add(p.clientId)}
 if(r.active!==null&&!ids.has(r.active))throw err('unsafe_credential_storage');
 return r;
}
function createStore(dataDir){
 const dir=join(resolve(dataDir),'.siwc-auth'),path=join(dir,process.platform==='win32'?'profiles.dpapi':'profiles.json'),lock=join(dir,'write.lock');
 async function prepare(){await mkdir(dir,{recursive:true,mode:0o700});await checkPrivate(dir,true)}
 async function load(){
  await prepare();let f;try{await checkPrivate(path,false);f=await open(path,constants.O_RDONLY|(constants.O_NOFOLLOW||0)); const s=await f.stat();if(!s.isFile()||s.size>LIMIT||(process.platform!=='win32'&&((s.mode&0o077)!==0||s.uid!==process.getuid())))throw err('unsafe_credential_storage');let b=await f.readFile();if(process.platform==='win32')b=await dpapi(b,false);return validateRecord(oidcJson(b.toString('utf8')))}catch(e){if(e.code==='ENOENT')return null;throw err('unsafe_credential_storage')}finally{await f?.close()}
 }
 async function save(record){
  await prepare();validateRecord(record);let b=Buffer.from(JSON.stringify(record));if(process.platform==='win32')b=await dpapi(b,true);if(b.length>LIMIT)throw err('credential_storage_limit');
  const tmp=join(dir,'tmp-'+randomUUID());let f;
  try{f=await open(tmp,'wx',0o600);await f.writeFile(b);await f.sync();await f.close();f=undefined;await rename(tmp,path)}catch(e){throw err('credential_storage_failed')}finally{await f?.close();await unlink(tmp).catch(()=>{})}
 }
 async function acquire(){
  await prepare();let f;
  try{f=await open(lock,'wx',0o600);await f.writeFile(String(process.pid));await f.close()}catch(e){await f?.close();throw err('credential_store_busy')}
  return async()=>{await unlink(lock).catch(()=>{})};
 }
 return {load,save,acquire};
}

// All outbound URLs are known from the public protocol; test injection replaces only fetch transport.
async function request(fetchImpl,url,opts={},timeoutMs=20000){
 try{return await fetchImpl(url,{...opts,redirect:'error',signal:AbortSignal.timeout(timeoutMs)})}catch{throw err('network_unavailable')}
}
async function jsonResponse(res,max=LIMIT){
 const reader=res.body?.getReader();if(!reader)throw err('invalid_provider_response');let chunks=[],size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>max)throw err('invalid_provider_response');chunks.push(value)}}finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
 return oidcJson(Buffer.concat(chunks).toString('utf8'));
}
async function discovery(fetchImpl){
 const r=await request(fetchImpl,ISS+'/.well-known/openid-configuration');if(!r.ok)throw err('network_unavailable');const d=await jsonResponse(r);
 if(d.issuer!==ISS||d.authorization_endpoint!==AUTH||d.token_endpoint!==TOKEN||d.jwks_uri!==JWKS||d.revocation_endpoint!==REVOKE||!d.id_token_signing_alg_values_supported?.includes('RS256')||!d.code_challenge_methods_supported?.includes('S256'))throw err('unexpected_provider_metadata');
 return d;
}
async function checkId(fetchImpl,jwt,client,nonce,subject){
 if(typeof jwt!=='string'||jwt.length>32768)throw err('invalid_identity');
 try{
  const parts=jwt.split('.');if(parts.length!==3||parts.some(x=>!/^[A-Za-z0-9_-]+$/.test(x)))throw err('invalid_identity');
  const h=JSON.parse(Buffer.from(parts[0],'base64url')),p=JSON.parse(Buffer.from(parts[1],'base64url'));
  if(h.alg!=='RS256'||!short(h.kid)||h.crit||p.iss!==ISS||!short(p.sub)||!((Array.isArray(p.aud)?p.aud.includes(client):p.aud===client))||(Array.isArray(p.aud)&&p.aud.length>1&&p.azp!==client)||(p.azp!==undefined&&p.azp!==client)||!Number.isFinite(p.exp)||p.exp*1000<=now()||(p.nbf!==undefined&&(!Number.isFinite(p.nbf)||p.nbf*1000>now()+30000))||(p.iat!==undefined&&(!Number.isFinite(p.iat)||p.iat*1000>now()+30000))||(nonce!==null&&!eq(p.nonce,nonce))||(subject!==null&&p.sub!==subject))throw err('invalid_identity');
  const r=await request(fetchImpl,JWKS);if(!r.ok)throw err('network_unavailable');const jwks=await jsonResponse(r);
  const keys=jwks.keys?.filter(k=>k.kid===h.kid&&k.kty==='RSA'&&(!k.alg||k.alg==='RS256')&&(!k.use||k.use==='sig'))||[];
  if(keys.length!==1||!verify('RSA-SHA256',Buffer.from(parts[0]+'.'+parts[1]),createPublicKey({key:keys[0],format:'jwk'}),Buffer.from(parts[2],'base64url')))throw err('invalid_identity');
  return {issuer:p.iss,subject:p.sub,label:p.email_verified===true?mask(p.email):'ChatGPT account'};
 }catch(e){throw err(e.safeCode==='network_unavailable'?'network_unavailable':'invalid_identity')}
}
async function form(fetchImpl,url,fields){
 const r=await request(fetchImpl,url,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(fields)});
 if(url===REVOKE&&r.ok)return {};
 const j=await jsonResponse(r);
 if(!r.ok){const e=j?.error;
  if(['invalid_grant','invalid_refresh_token','token_expired','refresh_token_expired','refresh_token_invalidated','refresh_token_reused'].includes(e))throw err('reauthorization_required');
  if(e==='invalid_client')throw err('invalid_client');
  if(r.status===403)throw err('ineligible');if(r.status===429)throw err('usage_limit');if(r.status>=500)throw err('network_unavailable');throw err('auth_failed');
 }
 return j;
}
function withToken(profile,t,identity){
 if(!t||typeof t.token_type!=='string'||t.token_type.toLowerCase()!=='bearer'||typeof t.access_token!=='string'||!t.access_token||t.access_token.length>32768||!Number.isSafeInteger(t.expires_in)||t.expires_in<=0||t.expires_in>24*3600||typeof t.scope!=='string'||t.scope.length>2048)throw err('invalid_token_response');
 const scopes=t.scope.split(/\s+/).filter(Boolean);const p={...profile,...identity,scopes,expiresAt:now()+t.expires_in*1000};
 // Stop rather than retain a potentially spent refresh token. A new login may have no renewable scope.
 if(scopes.includes('offline_access')&&(!t.refresh_token||typeof t.refresh_token!=='string'||t.refresh_token.length>32768))throw err('invalid_token_response');
 for(const [k,v] of Object.entries(tokenFields)){if(t[k]!==undefined&&t[k]!==null){if(typeof t[k]!=='string'||t[k].length>32768)throw err('invalid_token_response');p[v]=t[k]}}
 if(!scopes.includes('offline_access'))delete p.refreshToken;
 // Do not retain an old ID token or send it as a query hint; this adapter can reauthorize with account selector.
 delete p.idToken;
 return p;
}
const blankRecord=()=>({version:1,hostId:'urn:uuid:'+randomUUID(),active:null,profiles:[]});
const stripSession=p=>{p.expiresAt=0;p.scopes=[];for(const k of Object.values(tokenFields))delete p[k]};
function staticReply(res,status,msg){res.writeHead(status,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'"});res.end(msg)}

// Caller must enforce local UI session + CSRF on state-changing routes.
// Returns view data, never credentials, authorization URL, exception text, or provider payload.
export function createOpenAIConnector({dataDir,openBrowser=openDefault,fetchImpl=globalThis.fetch,timeoutMs=180000}={}){
 if(typeof dataDir!=='string'||!dataDir)throw Error('Connector requires its private data directory');
 const store=createStore(dataDir);let record=null,pending=null,busy=false,lastError=null,checkedAt=null,verifiedProfile=null;
 const current=()=>record?.profiles.find(x=>x.id===record.active)||null;
 function view(){const p=current();const expired=!!p?.accessToken&&p.expiresAt<=now();let state='not_configured';
  if(pending)state='connecting';else if(p?.accessToken&&!expired)state=granted(p)?'authorized':'plan_disabled';else if(p)state='needs_login';else if(lastError)state=lastError==='ineligible'?'ineligible':'error';
  if(lastError==='ineligible'&&p?.id===record?.active)state='ineligible';
  return {provider:'siwc',state,label:p?`${p.label||'ChatGPT account'} · ${p.id.slice(0,6)}`:'',profileId:p?.id||null,planUsageEnabled:!expired&&granted(p),canConnect:!busy&&!pending,checkedAt,executionVerified:!expired&&verifiedProfile!==null&&p?.id===verifiedProfile,errCode:lastError,canWakeNativeDot:false};
 }
 async function read(){record=await store.load()}
 async function status(){if(!busy&&!pending)try{await read()}catch(e){record=null;lastError=failure(e)}return view()}
 function touch(){checkedAt=new Date().toISOString()}
 async function withWrite(fn){if(busy||pending)return {...view(),errCode:'connection_busy'};busy=true;let unlock;try{unlock=await store.acquire();await read();lastError=null;await fn();touch()}catch(e){lastError=failure(e);touch()}finally{await unlock?.();busy=false}return view()}
 async function closeAttempt(a){if(pending!==a)return;clearTimeout(a.timer);a.server.close();await a.unlock();pending=null;busy=false}
 async function connect({profileId,newProfile=false}={}){
  if(busy||pending)return {...view(),errCode:'connection_busy'};busy=true;let unlock,a;
  try{
   unlock=await store.acquire();await read();if(!record){record=blankRecord();await store.save(record)}
   lastError=null;verifiedProfile=null;await discovery(fetchImpl);
   if(newProfile&&profileId)throw err('invalid_profile');const profile=newProfile?null:(profileId?record.profiles.find(p=>p.id===profileId):current());if(profileId&&!profile)throw err('invalid_profile');
   if(!profile&&record.profiles.length>=50)throw err('profile_limit');
   a={profile,nonce:fresh(),state:fresh(),verifier:fresh(),unlock,accepted:false,server:null,timer:null};
   a.server=createServer(async(req,res)=>{
    let url;try{url=new URL(req.url||'/',a.redirect)}catch{staticReply(res,400,'Invalid callback.');return}const q=url.searchParams;
    if(req.method!=='GET'||req.headers.host!==new URL(a.redirect).host||url.origin!==new URL(a.redirect).origin||url.pathname!=='/auth/callback'){staticReply(res,404,'Not found.');return}
    if(a.accepted||pending!==a||q.getAll('state').length!==1||!eq(q.get('state'),a.state)){staticReply(res,400,'Authorization state did not match.');return}
    a.accepted=true;try{
     if(q.getAll('iss').length>1||q.getAll('error').length>1||(q.has('iss')&&q.get('iss')!==ISS))throw err('invalid_identity');
     if(q.has('error'))throw err(q.get('error')==='access_denied'?'consent_declined':'auth_failed');
     const code=q.get('code'),issued=q.get('client_id')||a.profile?.clientId;
     if(q.getAll('code').length!==1||q.getAll('client_id').length>1||!short(code)||!choice(issued)||(a.profile&&issued!==a.profile.clientId))throw err('invalid_authorization_callback');
     const t=await form(fetchImpl,TOKEN,{grant_type:'authorization_code',client_id:issued,code,code_verifier:a.verifier,redirect_uri:a.redirect,resource:API});
     const identity=await checkId(fetchImpl,t.id_token,issued,a.nonce,a.profile?.subject||null);
     if(pending!==a)throw err('authorization_cancelled');
     // A new workspace may share email/subject with an existing one. Client IDs are authoritative registration keys.
     if(record.profiles.some(p=>p.clientId===issued&&p.id!==a.profile?.id))throw err('registration_already_exists');
     const next=withToken({id:a.profile?.id||randomUUID(),clientId:issued},t,identity);
     const newRecord={...record,active:next.id,profiles:[...record.profiles.filter(x=>x.id!==next.id),next]};
     await store.save(newRecord);record=newRecord;touch();lastError=null;
     staticReply(res,200,'Authorization completed. Return to Dots Agent Workspace.');
    }catch(e){lastError=failure(e);touch();staticReply(res,400,'Authorization did not complete. Return to Dots Agent Workspace.')}finally{await closeAttempt(a)}
   });
   a.server.requestTimeout=10000;a.server.headersTimeout=5000;a.server.maxHeadersCount=32;
   // No other NIC may receive the callback. Choose one temporary port for this attempt.
   await new Promise((ok,bad)=>{a.server.once('error',bad);a.server.listen(0,'127.0.0.1',ok)});
   a.redirect='http://127.0.0.1:'+a.server.address().port+'/auth/callback';pending=a;
   a.timer=setTimeout(()=>{if(!a.accepted){lastError='authorization_timeout';touch();void closeAttempt(a)}},timeoutMs);a.timer.unref();
   const query=new URLSearchParams({client_id:a.profile?.clientId||'dynamic_agent_client',ext_agent_host_id:record.hostId,response_type:'code',redirect_uri:a.redirect,scope:SCOPES,resource:API,state:a.state,nonce:a.nonce,code_challenge_method:'S256',code_challenge:createHash('sha256').update(a.verifier).digest('base64url')});
   if(!a.profile)query.set('agent_name_hint',APP);
   await openBrowser(AUTH+'?'+query);touch();return view();
  }catch(e){lastError=failure(e);touch();if(pending===a&&a)await closeAttempt(a);else{a?.server?.close();await unlock?.();busy=false}return view()}
 }
 async function renew(p){
  if(!p?.accessToken||p.expiresAt>now()+30000)return;
  if(!p.refreshToken){stripSession(p);await store.save(record);verifiedProfile=null;throw err('reauthorization_required')}
  try{await discovery(fetchImpl);const t=await form(fetchImpl,TOKEN,{grant_type:'refresh_token',client_id:p.clientId,refresh_token:p.refreshToken,resource:API});
   const id=t.id_token?await checkId(fetchImpl,t.id_token,p.clientId,null,p.subject):{issuer:p.issuer,subject:p.subject,label:p.label};
   const next=withToken({...p},t,id);record={...record,profiles:record.profiles.map(x=>x.id===p.id?next:x)};await store.save(record);
  }catch(e){if(e.safeCode==='reauthorization_required'||e.safeCode==='invalid_identity'){stripSession(p);await store.save(record);verifiedProfile=null}throw e}
 }
 async function refresh(){return withWrite(async()=>{await renew(current())})}
 async function disconnect(){
  if(pending){if(pending.accepted)return {...view(),errCode:'connection_busy'};await closeAttempt(pending)}
  return withWrite(async()=>{const p=current();if(!p)return;let revokeError=false;
   // Stop local requests regardless of remote status. Only revoke this app registration's renewable grant.
   if(p.refreshToken){for(let n=0;n<2;n++){try{await discovery(fetchImpl);await form(fetchImpl,REVOKE,{token:p.refreshToken,token_type_hint:'refresh_token',client_id:p.clientId});revokeError=false;break}catch{revokeError=true;if(n===0)await new Promise(r=>setTimeout(r,150))}}}
   stripSession(p);verifiedProfile=null;await store.save(record);if(revokeError)lastError='remote_revocation_unconfirmed';
  });
 }
 async function listProfiles(){await status();return (record?.profiles||[]).map(p=>({profileId:p.id,label:`${p.label||'ChatGPT account'} · ${p.id.slice(0,6)}`,active:record.active===p.id,canResume:!!p.accessToken}))}
 async function selectProfile(profileId){return withWrite(async()=>{if(!record?.profiles.some(p=>p.id===profileId))throw err('invalid_profile');record.active=profileId;verifiedProfile=null;await store.save(record)})}
 // Server owns the durable unique request claim and must never replay a claimed/unknown
 // request after restart. This second guard protects duplicate requests within this process.
 const attempted=new Set();
 async function sendText({text,clientRequestId,userApproved=false,profileId,model}={}){
  const validId=choice(clientRequestId);const result={provider:'siwc',state:'error',submission:'not_started',requestId:validId?clientRequestId:null};
  const deny=(errCode,state='error')=>({...result,errCode,state});
  if(userApproved!==true)return deny('explicit_test_consent_required');
  if(!validId||typeof text!=='string'||!text.trim()||text.length>8000||Buffer.byteLength(text)>16000||model!==undefined&&(!short(model)||model.length>120))return deny('invalid_text_request');
  if(attempted.has(clientRequestId))return deny('duplicate_request','hold');
  if(busy||pending)return deny('connection_busy','hold');
  busy=true;let unlock;
  try{
   unlock=await store.acquire();await read();lastError=null;verifiedProfile=null;
   const before=current();if(profileId!==undefined&&before?.id!==profileId)throw err('stale_profile');
   await renew(before);const p=current();if(!p||p.expiresAt<=now()||!granted(p))throw err('plan_usage_not_authorized');
   if(attempted.size>=10000)throw err('request_guard_full');
   const headers={Authorization:'Bearer '+p.accessToken};
   const m=await request(fetchImpl,API+'/models',{headers});if(!m.ok)throw err(m.status===403?'ineligible':m.status===429?'usage_limit':m.status===401?'reauthorization_required':'model_discovery_failed');
   const catalog=await jsonResponse(m);const available=catalog.models?.filter(x=>x.visibility==='list'&&short(x.slug)&&x.slug.length<=120)||[];
   const picked=model===undefined?available[0]?.slug:available.find(x=>x.slug===model)?.slug;if(!picked)throw err('no_available_model');
   result.requestedModel=picked;result.model=picked;attempted.add(clientRequestId);
   // Once attempted, a missing/uncertain response is never silently retried.
   result.submission='unknown';
   const r=await request(fetchImpl,API+'/responses',{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({model:picked,input:[{role:'user',content:text}],store:false,stream:true})},120000);
   const providerId=r.headers.get('x-request-id');if(choice(providerId))result.providerRequestId=providerId;
   if(!r.ok){const x=await jsonResponse(r).catch(()=>null);if(r.status<500)result.submission='attempted';throw err(r.status===429?'usage_limit':r.status===403?'ineligible':r.status===401?'reauthorization_required':x?.error?.code==='subscription_sharing_unsupported_capability'?'unsupported_capability':'inference_failed')}
   const reader=r.body?.getReader();if(!reader)throw err('inference_incomplete');
   let buf='',bytes=0,completed=false,responseText='',lines=[];const td=new TextDecoder();
   function event(){
    if(!lines.length)return;const data=lines.join('\n');lines=[];if(data==='[DONE]')return;const v=oidcJson(data);
    if(v.type==='response.output_text.delta'&&typeof v.delta==='string')responseText+=v.delta;
    if(v.type==='response.completed'){
     if(v.response?.status!==undefined&&v.response.status!=='completed')throw err('inference_incomplete');
     completed=true;result.submission='attempted';if(choice(v.response?.id))result.responseId=v.response.id;if(short(v.response?.model)&&v.response.model.length<=120)result.model=v.response.model;
    }
    if(['response.failed','response.incomplete','error'].includes(v.type)){result.submission='attempted';throw err(v.response?.error?.code==='subscription_sharing_usage_limit_exceeded'?'usage_limit':'inference_failed')}
   }
   function consume(line){if(line==='')event();else if(line.startsWith('data:'))lines.push(line.slice(5).replace(/^ /,''))}
   try{while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>LIMIT)throw err('inference_failed');buf+=td.decode(value,{stream:true});let i;while((i=buf.indexOf('\n'))!==-1){const line=buf.slice(0,i).replace(/\r$/,'');buf=buf.slice(i+1);consume(line)}}buf+=td.decode();if(buf)consume(buf.replace(/\r$/,''));event()}finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
   if(!completed||!responseText.trim())throw err('inference_incomplete');verifiedProfile=p.id;result.state='completed';result.text=responseText;touch();
   return result;
  }catch(e){lastError=failure(e);touch();return deny(lastError,result.submission==='unknown'||lastError==='connection_busy'||lastError==='credential_store_busy'?'hold':'error')}
  finally{await unlock?.();busy=false}
 }
 async function testInference({userApproved=false}={}){
  // Narrow explicit probe; no automatic call, even when sign-in succeeds.
  const r=await sendText({text:'Reply with the word READY.',clientRequestId:randomUUID(),userApproved});
  if(r.errCode)lastError=r.errCode;return view();
 }
 async function close(){if(pending&&!pending.accepted)await closeAttempt(pending)}
 return {status,connect,disconnect,refresh,listProfiles,selectProfile,sendText,testInference,close};
}
