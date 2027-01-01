import {encodeToken,decodeToken,assertPrivateBridgeDirectory} from './bridge-secret.mjs';
import {bridgeFingerprint} from './binding-authority.mjs';
import {rpcProof} from './rpc-service-proof.mjs';
import {randomBytes,timingSafeEqual,randomUUID} from 'node:crypto';
import {readFileSync,existsSync,writeFileSync,renameSync,unlinkSync,lstatSync} from 'node:fs';
import {join} from 'node:path';
const tokenFormat=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const equal=(a,b)=>tokenFormat(a)&&tokenFormat(b)&&timingSafeEqual(Buffer.from(a,'hex'),Buffer.from(b,'hex'));
// Revocable independent local bridge. Protected credential-file bytes and
// authoritative SQLite pairing epoch must both agree before restored access.
export function createLocalBridge({now=()=>Date.now(),ttlMs=120_000,dataDirectory=null,scope=null,port=null,authority}={}){
 if(!authority)throw Error('BRIDGE_BINDING_REQUIRED');
 let pending=null,verifiedHere=false,token=null,epoch=authority.snapshot().bindingEpoch,verifiedAt=null,localHold=false,cachedToken=null,cachedEncoding=null,persistedAt=0;
 const file=dataDirectory&&scope?join(dataDirectory,'bridge-access.json'):null;
 if(!file)throw Error('BRIDGE_CREDENTIAL_FILE_REQUIRED');
 if(existsSync(file))try{
  const st=lstatSync(file);if(!st.isFile()||st.isSymbolicLink()||st.size>4096)throw Error();
  const old=JSON.parse(readFileSync(file,'utf8'));
  if(old.schema==='daw.bridge-access.v2'&&old.scope===scope&&old.port===port&&old.bindingEpoch===epoch&&old.revoked!==true){
   const candidate=decodeToken(old,file);
   if(candidate&&authority.authorized(epoch,bridgeFingerprint(candidate))&&Number.isFinite(old.verifiedAt)&&old.verifiedAt>=0&&old.verifiedAt<=now()){
    token=candidate;verifiedAt=old.verifiedAt;cachedToken=token;cachedEncoding=old.encryption==='windows-dpapi'?{encryption:old.encryption,protectedToken:old.protectedToken}:{encryption:old.encryption,token:old.token}
   }
  }
 }catch{}
 function persist(revoked=false){
  const p=file+'.'+randomBytes(12).toString('hex')+'.tmp';
  try{
   assertPrivateBridgeDirectory(file);const fresh=!cachedEncoding||cachedToken!==token;
   if(fresh){cachedEncoding=encodeToken(token);cachedToken=token}
   const record={schema:'daw.bridge-access.v2',scope,port,bindingEpoch:epoch,...cachedEncoding,verifiedAt,revoked};
   const text=JSON.stringify(record);writeFileSync(p,text,{mode:0o600,flag:'wx'});renameSync(p,file);
   const st=lstatSync(file);if(!st.isFile()||st.isSymbolicLink()||readFileSync(file,'utf8')!==text)throw Error();
   if(fresh&&token&&!equal(decodeToken(record,file),token))throw Error();
   persistedAt=now()
  }catch{try{unlinkSync(p)}catch{};throw Error('BRIDGE_CREDENTIAL_HOLD')}
 }
 function revoke(){
  pending=null;token=null;verifiedAt=null;verifiedHere=false;localHold=true;cachedEncoding=null;cachedToken=null;
  let dbOK=false,fileOK=false;
  try{epoch=authority.revoke().bindingEpoch;dbOK=true}catch{epoch=randomUUID()}
  try{persist(true);fileOK=true}catch{}
  if(dbOK&&fileOK){localHold=false;return}
  // The remaining durable store, when available, prevents restart from
  // accepting the old token. If neither can be persisted, tell the owner
  // revocation is not durable and deny all access in this running process.
  throw Error(dbOK||fileOK?'BRIDGE_REVOCATION_CLEANUP_HOLD':'BRIDGE_REVOCATION_UNCONFIRMED')
 }
 function expire(){
  if(pending&&now()>=pending.deadline)try{revoke()}catch{}
 }
 function authorized(headers){
  expire();const raw=headers.get('authorization')||'';if(!raw.startsWith('Bearer ')||localHold||!equal(token,raw.slice(7)))return false;
  return authority.authorized(epoch,bridgeFingerprint(token),!!pending)
 }
 function status(){
  expire();const a=authority.snapshot();
  const auth=!!token&&!localHold&&authority.authorized(epoch,bridgeFingerprint(token));
  const state=localHold?'disconnected':pending?'challenge_pending':!auth?(a.bindingState==='revoked'?'disconnected':'unpaired'):!verifiedHere||now()-verifiedAt>24*3600_000?'stale':'paired';
  return {state,canPair:true,lastVerifiedAt:auth&&verifiedAt!==null?new Date(verifiedAt).toISOString():null,canWake:false,identityVerified:false,provider:'local-mcp',scope:'confirmed_task_events_and_explicit_requests',workspaceId:a.workspaceId,bindingEpoch:a.bindingEpoch,bindingState:localHold?'hold':!auth&&!pending&&a.bindingState==='paired'?'hold':a.bindingState}
 }
 function pair(){
  // First invalidate the old durable binding. A newly paired agent never
  // inherits old queued request text; the owner must approve reauthorization.
  localHold=true;pending=null;token=null;verifiedAt=null;verifiedHere=false;cachedEncoding=null;cachedToken=null;
  const candidate=randomBytes(32).toString('hex');
  try{
   epoch=authority.begin(bridgeFingerprint(candidate)).bindingEpoch;
   token=candidate;pending={challenge:randomBytes(24).toString('hex'),deadline:now()+ttlMs};persist(false);localHold=false;
   return {state:status(),instruction:instruction()}
  }catch(e){try{revoke()}catch{};throw Error('BRIDGE_PAIR_PERSIST_HOLD')}
 }
 function instruction(){
  status();return pending?'For your own authorized local Agent: use the separately scoped local bridge client (npm run bridge -- list/call or Windows agent.ps1 -Bridge), then call confirm_local_bridge with arguments '+JSON.stringify({challenge:pending.challenge})+'. Never send either persistent credential in chat. Expires in 2 minutes. Consent covers explicitly submitted or reauthorized local requests, confirmed task events, and their actual local report/review requests and own decision receipts. It grants no owner decision, native identity, private conversation discovery, or remote wake.':null
 }
 function confirm(value){
  expire();
  if(localHold||!pending||!token||typeof value!=='string'||!/^[0-9a-f]{48}$/.test(value)||!timingSafeEqual(Buffer.from(value,'hex'),Buffer.from(pending.challenge,'hex'))||!authority.authorized(epoch,bridgeFingerprint(token),true))return false;
  pending=null;verifiedAt=now();
  try{persist(false);authority.confirm(epoch,bridgeFingerprint(token),new Date(verifiedAt).toISOString());verifiedHere=true;return true}
  catch{try{revoke()}catch{};return false}
 }
 function canSubmit(){expire();return !localHold&&!!token&&verifiedAt!==null&&!pending&&authority.authorized(epoch,bridgeFingerprint(token))}
 function observed(){
  if(!canSubmit())return false;
  const first=!verifiedHere;verifiedHere=true;verifiedAt=now();
  if(first||verifiedAt-persistedAt>60_000)try{persist(false);if(!authority.proof(epoch,bridgeFingerprint(token),new Date(verifiedAt).toISOString()))throw Error()}catch{verifiedHere=false;localHold=true;return false}
  return true
 }
 function claimantId(){return canSubmit()?bridgeFingerprint(token):null}
 function proveService(nonce){expire();if(!token||localHold||!authority.authorized(epoch,bridgeFingerprint(token),!!pending))return null;return rpcProof(token,port,'/bridge',nonce)}
 function unpair(){revoke();return status()}
 return {authorized,status,pair,instruction,confirm,canSubmit,observed,unpair,claimantId,proveService};
}
export const bridgeTool={name:'confirm_local_bridge',description:'Confirm a short-lived user-issued challenge using the independently scoped local bridge credential. No native provider or remote-wake claim.',inputSchema:{type:'object',properties:{challenge:{type:'string'}},required:['challenge'],additionalProperties:false}};
