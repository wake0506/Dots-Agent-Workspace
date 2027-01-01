// Authoritative local pairing epoch survives credential-file write failures.
// Both this DB record and exact protected credential file must agree before
// any restored bridge token can be admitted. No platform-native identity claim.
import {createHash,randomUUID,timingSafeEqual} from 'node:crypto';
const hash=x=>createHash('sha256').update(x).digest('hex');
const valid=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const same=(a,b)=>valid(a)&&valid(b)&&timingSafeEqual(Buffer.from(a,'hex'),Buffer.from(b,'hex'));
export const bridgeFingerprint=token=>hash('local-bridge-pairing-v3\0'+token);
export function createBindingAuthority(db,{owner,room,clock=Date.now}){
 const scope=[owner,room],workspaceId='ws_'+hash(owner+'\0'+room).slice(0,48),iso=()=>new Date(clock()).toISOString();
 const row=()=>db.prepare('SELECT * FROM local_bridge_binding WHERE owner_id=? AND room_key=?').get(...scope);
 db.prepare("INSERT OR IGNORE INTO local_bridge_binding(owner_id,room_key,workspace_id,binding_epoch,state,updated_at) VALUES(?,?,?,?,'unpaired',?)").run(...scope,workspaceId,randomUUID(),iso());
 if(row()?.workspace_id!==workspaceId)throw Error('BRIDGE_BINDING_SCOPE_HOLD');
 // A challenge not confirmed in the prior process cannot be restored.
 if(row().state==='challenge_pending')db.prepare("UPDATE local_bridge_binding SET state='hold',token_sha256=NULL,verified_at=NULL,updated_at=? WHERE owner_id=? AND room_key=?").run(iso(),...scope);
 function snapshot(){const r=row();return {workspaceId:r.workspace_id,bindingEpoch:r.binding_epoch,bindingState:r.state,verifiedAt:r.verified_at??null}}
 function begin(tokenHash){
  if(!valid(tokenHash))throw Error('BRIDGE_BINDING_INVALID');const epoch=randomUUID();
  db.prepare("UPDATE local_bridge_binding SET binding_epoch=?,state='challenge_pending',token_sha256=?,verified_at=NULL,updated_at=? WHERE owner_id=? AND room_key=?").run(epoch,tokenHash,iso(),...scope);
  if(!authorized(epoch,tokenHash,true))throw Error('BRIDGE_BINDING_PERSIST_HOLD');
  return snapshot()
 }
 function authorized(epoch,tokenHash,pending=false){
  const r=row();return r.binding_epoch===epoch&&same(r.token_sha256,tokenHash)&&(pending?r.state==='challenge_pending':r.state==='paired')
 }
 function confirm(epoch,tokenHash,stamp){
  if(!authorized(epoch,tokenHash,true))throw Error('BRIDGE_BINDING_INVALID');
  const r=db.prepare("UPDATE local_bridge_binding SET state='paired',verified_at=?,updated_at=? WHERE owner_id=? AND room_key=? AND binding_epoch=? AND state='challenge_pending' AND token_sha256=?").run(stamp,iso(),...scope,epoch,tokenHash);
  if(r.changes!==1||!authorized(epoch,tokenHash))throw Error('BRIDGE_BINDING_PERSIST_HOLD');
  return snapshot()
 }
 function revoke(){
  const epoch=randomUUID();
  db.prepare("UPDATE local_bridge_binding SET binding_epoch=?,state='revoked',token_sha256=NULL,verified_at=NULL,updated_at=? WHERE owner_id=? AND room_key=?").run(epoch,iso(),...scope);
  const r=row();if(r.binding_epoch!==epoch||r.state!=='revoked'||r.token_sha256!==null)throw Error('BRIDGE_REVOCATION_PERSIST_HOLD');
  return snapshot()
 }
 function proof(epoch,tokenHash,stamp){
  if(!authorized(epoch,tokenHash))return false;
  db.prepare("UPDATE local_bridge_binding SET verified_at=?,updated_at=? WHERE owner_id=? AND room_key=? AND binding_epoch=? AND token_sha256=? AND state='paired'").run(stamp,iso(),...scope,epoch,tokenHash);
  const r=row();return authorized(epoch,tokenHash)&&r.verified_at===stamp
 }
 return {snapshot,begin,confirm,revoke,authorized,proof}
}
