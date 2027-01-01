// Public local request protocol. This module never calls any native agent,
// model or third-party executor. The paired, authorized local root performs
// real dispatch; single-use intents and durable observed receipts track it.
import {createHash} from 'node:crypto';
import {roleKeys} from './provider.mjs';
const roles=new Set(roleKeys),projects=new Set(['project-1','project-2','project-3','project-4']);
const uuid=x=>typeof x==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(x);
const fingerprint=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const keys=(x,required,optional=[])=>plain(x)&&required.every(k=>Object.hasOwn(x,k))&&Object.keys(x).every(k=>required.includes(k)||optional.includes(k));
const sha=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const time=x=>typeof x==='string'&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
const sourceRef=x=>typeof x==='string'&&/^[A-Za-z0-9._~:-]{1,120}$/.test(x)&&!unsafe.test(x);
const validTask=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x);
const unsafe=/(?:-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----|\bsk-[A-Za-z0-9_-]{8,}|\b(?:ghp|gho|github_pat)_[A-Za-z0-9_]+|\bBearer\s+[A-Za-z0-9._-]+|\bpassword\s*[:=]|\bapi[_ -]?key\s*[:=]|\bclient[_-]?secret\s*[:=]|[?&](?:X-Amz-Signature|X-Goog-Signature|access_token|signature|sig|token)=|sandbox:\/|\/home\/agent\/\.codex\/sessions\/)/i;
const safe=(x,max)=>typeof x==='string'&&x.trim()&&Buffer.byteLength(x,'utf8')<=max&&!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(x)&&!/[\uD800-\uDFFF]/u.test(x)&&!unsafe.test(x);
const active=new Set(['claimed','dispatch_intent','dispatched','working']),terminal=new Set(['completed','failed','converted']),workTerminal=new Set(['completed','failed']);
const kinds=new Set(['dot-root','dot-child','codex-thread','local-agent']);
const purposes=new Set(['execute','review','aggregate']);
const effortValues=new Set(['none','minimal','low','medium','high','xhigh','max','ultra',null]),modelSelections=new Set(['explicit','inherited','unknown']);
const actualModel=x=>x===null||typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,99}$/.test(x)&&!unsafe.test(x);
const fail=(code,status=400)=>{throw Object.assign(Error(code),{code,status})};
const compact=(s,max)=>{let out='';for(const ch of s){if(Buffer.byteLength(out+ch,'utf8')>max)break;out+=ch}return out};
const titleOf=x=>compact(x.trim().split(/\r?\n/).find(s=>s.trim())?.trim()||'Local request',140);
const schema=(properties,required)=>({type:'object',properties,required,additionalProperties:false});
const string={type:'string'},id={type:'string',pattern:'^[a-f0-9-]{36}$'},contextProps={workspaceId:string,bindingEpoch:id},contextKeys=['workspaceId','bindingEpoch'],claimProps={...contextProps,requestId:id,claimId:id},claimKeys=[...contextKeys,'requestId','claimId'];
const cursorProps={...contextProps,limit:{type:'integer',minimum:1,maximum:20},cursor:string};
export const localRequestTools=[
 {name:'bridge_list_agent_requests',description:'Only queued explicit requests authorized for this current pairing epoch. No wake or previous-epoch plaintext.',inputSchema:schema(cursorProps,contextKeys)},
 {name:'bridge_list_agent_holds',description:'Own current-epoch active and held claims for reconciliation, separate from queued pagination. Never permission to repeat an action.',inputSchema:schema(cursorProps,contextKeys)},
 {name:'bridge_claim_agent_request',description:'Atomic own claim. Newly claimed is only reservation, never dispatch permission. Exact replay cannot grant execution.',inputSchema:schema(claimProps,claimKeys)},
 {name:'bridge_renew_agent_request',description:'Renew an actual active claim before expiry. Never revive a held, revoked or restarted claim.',inputSchema:schema(claimProps,claimKeys)},
 {name:'bridge_read_agent_context',description:'Only prior completed turns in the same authorized claimed conversation or explicitly selected same task, bounded. No other chat, project, account or history.',inputSchema:schema({...claimProps,conversationId:string,limit:{type:'integer',minimum:1,maximum:12}},[...claimKeys,'conversationId'])},
 {name:'bridge_create_dispatch_intent',description:'Persist actual intended dispatch before any external execution. Only newly inserted intent permits one actual authorized local action; replay/expiry never dispatches again.',inputSchema:schema({...claimProps,workId:id,roleKey:{enum:roleKeys},purpose:{enum:[...purposes]},executorKind:{enum:[...kinds]},executorAlias:string,intentRef:string,summary:string,reviewOfWorkId:id,revisesWorkId:id},[...claimKeys,'workId','roleKey','purpose','executorKind','executorAlias','intentRef','summary'])},
 {name:'bridge_record_work_receipt',description:'Record actual observed work dispatch/progress/terminal evidence for that immutable intent and execution ref. Does not execute anything or complete the parent task.',inputSchema:schema({...claimProps,workId:id,receiptId:id,phase:{enum:['dispatched','progress','completed','failed']},sourceRef:string,observedAt:string,confirmed:{const:true},summary:string,message:string,executionRef:string,verdict:{enum:['pass','revise','fail']},executionConfig:{type:'object',description:'Only actual confirmed dispatch model/effort evidence, not desired preference.'}},[...claimKeys,'workId','receiptId','phase','sourceRef','observedAt','confirmed','summary'])},
 {name:'bridge_complete_agent_request',description:'Record root actual aggregate reply only after child intent/work receipts reconcile. Explicit actual task state separate from individual work. No automatic provider calls.',inputSchema:schema({...claimProps,receiptId:id,sourceRef:string,observedAt:string,confirmed:{const:true},result:{enum:['completed','failed']},reply:string,summary:string,acceptedWorkIds:{type:'array',items:id,maxItems:64},taskState:{enum:['complete','failed','in_progress']}},[...claimKeys,'receiptId','sourceRef','observedAt','confirmed','result','reply','summary'])},
 {name:'bridge_recover_agent_receipt',description:'Reconcile an already stored receipt projection by exact ID; never repeat its external action. Applied receipt returns existing proof.',inputSchema:schema({...claimProps,receiptId:id},[...claimKeys,'receiptId'])}
];
export function createAgentRequests(db,{owner,room,authority,bindingStatus=()=>authority.snapshot(),reviewGate=()=>({allowed:true}),preferenceLookup=()=>null,clock=Date.now,leaseMs=15*60_000}){
 if(!authority)throw Error('AGENT_BINDING_REQUIRED');
 const scope=[owner,room],busy=new Map(),iso=()=>new Date(clock()).toISOString();
 const snap=()=>{const a=authority.snapshot(),b=bindingStatus();return {...a,bindingState:b.bindingState??a.bindingState}};
 const one=id=>db.prepare('SELECT * FROM local_agent_requests WHERE owner_id=? AND room_key=? AND request_id=?').get(...scope,id);
 const work=(rid,wid)=>db.prepare('SELECT * FROM local_agent_request_works WHERE owner_id=? AND room_key=? AND request_id=? AND work_id=?').get(...scope,rid,wid);
 const works=rid=>db.prepare('SELECT * FROM local_agent_request_works WHERE owner_id=? AND room_key=? AND request_id=? ORDER BY created_at,work_id').all(...scope,rid);
 const receipt=(rid,id)=>db.prepare('SELECT * FROM local_agent_request_receipts WHERE owner_id=? AND room_key=? AND request_id=? AND receipt_id=?').get(...scope,rid,id);
 function tx(f){db.exec('BEGIN IMMEDIATE');try{const v=f();db.exec('COMMIT');return v}catch(e){db.exec('ROLLBACK');throw e}}
 const cv=(a,role)=>'cv_'+sha([a.workspaceId,a.bindingEpoch,role]).slice(0,48);
 function context(role){
  if(!roles.has(role))fail('ROLE_INVALID');
  const a=snap(),conversationId=cv(a,role);
  const prior=db.prepare('SELECT next_turn FROM local_agent_conversations WHERE owner_id=? AND room_key=? AND conversation_id=?').get(...scope,conversationId);
  return {workspaceId:a.workspaceId,bindingEpoch:a.bindingEpoch,bindingState:a.bindingState,roleKey:role,conversationId,nextTurn:prior?.next_turn??1}
 }
 function allocate(a,role){
  const conversationId=cv(a,role);
  db.prepare('INSERT OR IGNORE INTO local_agent_conversations(owner_id,room_key,workspace_id,binding_epoch,role_key,conversation_id) VALUES(?,?,?,?,?,?)').run(...scope,a.workspaceId,a.bindingEpoch,role,conversationId);
  const row=db.prepare('SELECT next_turn FROM local_agent_conversations WHERE owner_id=? AND room_key=? AND conversation_id=?').get(...scope,conversationId);
  db.prepare('UPDATE local_agent_conversations SET next_turn=next_turn+1 WHERE owner_id=? AND room_key=? AND conversation_id=?').run(...scope,conversationId);
  return {conversationId,turn:row.next_turn}
 }
 function current(x,paired=false){
  const a=snap();if(x.workspaceId!==a.workspaceId||x.bindingEpoch!==a.bindingEpoch)fail('BINDING_STALE',409);if(paired&&a.bindingState!=='paired')fail('BINDING_NOT_PAIRED',409);return a
 }
 function actorContext(actor,x){
  if(!fingerprint(actor))fail('REQUEST_BRIDGE_REQUIRED',403);
  const a=current(x,true);if(!authority.authorized(a.bindingEpoch,actor))fail('REQUEST_BRIDGE_REQUIRED',403);return a
 }
 function holdActive(reason,condition='',args=[]){
  const now=iso();
  db.prepare("UPDATE local_agent_requests SET state='hold',last_error=?,updated_at=? WHERE owner_id=? AND room_key=? AND state IN ('claimed','dispatch_intent','dispatched','working')"+condition).run(reason,now,...scope,...args);
  db.prepare("UPDATE local_agent_request_works SET state='hold',last_error=?,updated_at=? WHERE owner_id=? AND room_key=? AND state IN ('intent','dispatched','working') AND EXISTS(SELECT 1 FROM local_agent_requests r WHERE r.owner_id=local_agent_request_works.owner_id AND r.room_key=local_agent_request_works.room_key AND r.request_id=local_agent_request_works.request_id AND r.state='hold')").run(reason,now,...scope)
 }
 // Restart is never dispatch authorization. Persist unknown/hold before
 // offering any reconstructed claim. Explicit unclaimed same-epoch queue is safe.
 holdActive('REQUEST_RESTARTED');
 // A pending projection can already have put the request HOLD. Distinct
 // receipt error remains in the receipt ledger; restart barrier must also
 // cover these rows even if their previously granted lease has not expired.
 db.prepare("UPDATE local_agent_requests SET last_error='REQUEST_RESTARTED',updated_at=? WHERE owner_id=? AND room_key=? AND state='hold' AND claim_id IS NOT NULL").run(iso(),...scope);
 function expire(){
  const a=snap(),now=iso();
  db.prepare("UPDATE local_agent_requests SET state='awaiting_binding',last_error='BINDING_REAUTHORIZATION_REQUIRED',updated_at=? WHERE owner_id=? AND room_key=? AND state='queued' AND (binding_epoch<>? OR ?<>'paired')").run(now,...scope,a.bindingEpoch,a.bindingState);
  holdActive('CLAIM_EXPIRED',' AND lease_until<=?',[now]);
  holdActive('BRIDGE_CHANGED',' AND binding_epoch<>?',[a.bindingEpoch]);
 }
 function detached(){
  db.prepare("UPDATE local_agent_requests SET state='awaiting_binding',last_error='BINDING_REAUTHORIZATION_REQUIRED',updated_at=? WHERE owner_id=? AND room_key=? AND state='queued'").run(iso(),...scope);
  holdActive('BRIDGE_CHANGED')
 }
 function preference(role){
  const view=preferenceLookup(role);const p=view?.preference;
  if(!p||typeof p.model!=='string'||!actualModel(p.model)||!effortValues.has(p.effort)||!['requested','unsupported','stale'].includes(p.status))return null;
  return {roleKey:role,model:p.model,effort:p.effort,status:p.status,preferenceHash:typeof p.preferenceHash==='string'?p.preferenceHash:null,capabilityHash:view.capabilityHash??null,capabilityState:view.capabilityState??'unavailable',observedAt:view.observedAt??null,updatedAt:p.updatedAt??null}
 }
 function readStored(v){try{return v?JSON.parse(v):null}catch{return null}}
 function outcome(p,c){
  if(!p)return 'none';
  if(p.status!=='requested'||p.capabilityState!=='reported')return 'unsupported';
  if(!c||!c.model_name)return 'unconfirmed';
  if(c.model_name!==p.model||p.effort!==null&&c.reasoning_effort!==null&&c.reasoning_effort!==p.effort)return 'different';
  return p.effort!==null&&c.reasoning_effort===p.effort?'matched':'unconfirmed'
 }
 function actualConfig(c){
  if(!keys(c,['source_kind','confirmed','model_selection','model_name','reasoning_effort'],['assigned_model_selection','assigned_model_name','assigned_reasoning_effort'])||c.source_kind!=='confirmed_dispatch'||c.confirmed!==true||!modelSelections.has(c.model_selection)||!actualModel(c.model_name)||!effortValues.has(c.reasoning_effort)||(c.model_selection==='explicit'?!c.model_name:c.model_name!==null))fail('EXECUTION_CONFIG_INVALID');
  const out={source_kind:c.source_kind,confirmed:true,model_selection:c.model_selection,model_name:c.model_name,reasoning_effort:c.reasoning_effort};
  if(['assigned_model_selection','assigned_model_name','assigned_reasoning_effort'].some(k=>Object.hasOwn(c,k))){
   if(!Object.hasOwn(c,'assigned_model_selection')||!Object.hasOwn(c,'assigned_model_name')||!Object.hasOwn(c,'assigned_reasoning_effort')||!modelSelections.has(c.assigned_model_selection)||!actualModel(c.assigned_model_name)||!effortValues.has(c.assigned_reasoning_effort)||(c.assigned_model_selection==='explicit'?!c.assigned_model_name:c.assigned_model_name!==null))fail('EXECUTION_CONFIG_INVALID');
   Object.assign(out,{assigned_model_selection:c.assigned_model_selection,assigned_model_name:c.assigned_model_name,assigned_reasoning_effort:c.assigned_reasoning_effort})
  }
  return out
 }
 function publicRow(r){
  const count=db.prepare('SELECT count(*) n FROM local_agent_request_works WHERE owner_id=? AND room_key=? AND request_id=?').get(...scope,r.request_id).n;
  return {requestId:r.request_id,workspaceId:r.workspace_id,bindingEpoch:r.binding_epoch,conversationId:r.conversation_id,turn:r.turn,kind:r.kind,taskId:r.task_id??null,roleKey:r.role_key,projectId:r.project_id??null,title:r.title,text:r.message,state:r.state,createdAt:r.created_at,updatedAt:r.updated_at,executorKind:r.executor_kind??null,executorAlias:r.executor_alias??null,executorObservedAt:r.executor_observed_at??null,reply:r.reply??null,repliedAt:r.replied_at??null,errorCode:r.last_error??null,workCount:count,sourceRequestId:r.source_request_id??null,requestedPreference:readStored(r.requested_preference_json),confirmedExecutionConfig:readStored(r.execution_config_json),preferenceStatus:r.preference_status}
 }
 function safeWork(w){return {workId:w.work_id,roleKey:w.role_key,purpose:w.purpose,reviewOfWorkId:w.review_of_work_id??null,revisesWorkId:w.revises_work_id??null,executorKind:w.executor_kind,executorAlias:w.executor_alias,executionRef:w.execution_ref??null,state:w.state,verdict:w.verdict??null,observedAt:w.observed_at??null,summary:w.summary,errorCode:w.last_error??null,requestedPreference:readStored(w.requested_preference_json),confirmedExecutionConfig:readStored(w.execution_config_json),preferenceStatus:w.preference_status}}
 function agentRow(r,actor){return {...publicRow(r),currentRolePreference:preference(r.role_key),...(r.claimant_sha256===actor?{claimId:r.claim_id,leaseUntil:r.lease_until,receiptPending:r.pending_receipt_id,works:works(r.request_id).map(safeWork)}:{}),identityVerified:false,canWake:false}}
 function normalizeRequest(x){
  if(!keys(x,['requestId','workspaceId','bindingEpoch','conversationId','kind','roleKey','text'],['projectId','taskId','sourceRequestId'])||!uuid(x.requestId)||!roles.has(x.roleKey)||!['chat','task'].includes(x.kind)||!safe(x.text,16384)||typeof x.workspaceId!=='string'||!uuid(x.bindingEpoch)||typeof x.conversationId!=='string')fail('REQUEST_INVALID');
  if(x.kind==='chat'&&(Object.hasOwn(x,'projectId')||Object.hasOwn(x,'taskId')||Object.hasOwn(x,'sourceRequestId')))fail('CHAT_TASK_FIELDS_FORBIDDEN');
  if(x.kind==='task'&&(!projects.has(x.projectId)||x.taskId!==undefined&&!validTask(x.taskId)||x.sourceRequestId!==undefined&&!uuid(x.sourceRequestId)||x.taskId!==undefined&&x.sourceRequestId!==undefined))fail('TASK_REQUEST_INVALID');
  return {requestId:x.requestId,workspaceId:x.workspaceId,bindingEpoch:x.bindingEpoch,conversationId:x.conversationId,kind:x.kind,roleKey:x.roleKey,text:x.text,...(x.projectId?{projectId:x.projectId}:{}),...(x.taskId?{taskId:x.taskId}:{}),...(x.sourceRequestId?{sourceRequestId:x.sourceRequestId}:{})}
 }
 function enqueue(x){
  x=normalizeRequest(x);const h=sha(x);
  return tx(()=>{
   expire();const prior=one(x.requestId);if(prior){if(prior.payload_sha256!==h)fail('REQUEST_ID_CONFLICT',409);return {duplicate:true,request:publicRow(prior)}}
   const a=current(x);if(x.conversationId!==cv(a,x.roleKey))fail('CONVERSATION_INVALID',409);
   const open=db.prepare("SELECT count(*) n FROM local_agent_requests WHERE owner_id=? AND room_key=? AND state IN ('awaiting_binding','queued','claimed','dispatch_intent','dispatched','working')").get(...scope).n;
   if(open>=200)fail('REQUEST_QUEUE_FULL',409);
   let source=null;
   if(x.sourceRequestId){
    source=one(x.sourceRequestId);
    if(!source||source.kind!=='chat'||source.role_key!==x.roleKey||source.binding_epoch!==a.bindingEpoch||!['awaiting_binding','queued','completed','failed'].includes(source.state))fail('CHAT_PROMOTION_DENIED',409);
    if(db.prepare('SELECT request_id FROM local_agent_requests WHERE owner_id=? AND room_key=? AND source_request_id=?').get(...scope,x.sourceRequestId))fail('CHAT_ALREADY_PROMOTED',409);
   }
   const now=iso(),eventId='ts_'+sha([...scope,x.requestId,'user-request']),title=titleOf(x.text),summary=compact(x.text.trim(),1800);
   let taskId=null;
   if(x.kind==='task'){
    taskId=x.taskId??'rq_'+sha([...scope,x.requestId]).slice(0,48);
    const task=db.prepare('SELECT t.*,p.project_id FROM tasks t LEFT JOIN task_project_assignments p ON p.task_id=t.id AND p.owner_id=? AND p.source_room_key=? WHERE t.id=?').get(...scope,taskId);
    if(x.taskId){
     if(!task||task.project_id!==x.projectId||!['upcoming','in_progress','needs_attention'].includes(task.state))fail('TASK_CONTINUATION_DENIED',409);
     if(db.prepare("SELECT 1 FROM local_agent_requests WHERE owner_id=? AND room_key=? AND task_id=? AND state NOT IN ('completed','failed','converted')").get(...scope,taskId))fail('TASK_REQUEST_ALREADY_ACTIVE',409);
    }else{
     if(task)fail('REQUEST_TASK_CONFLICT',409);
     db.prepare('INSERT INTO tasks(id,title,state,summary,updated_at,link) VALUES(?,?,?,?,?,NULL)').run(taskId,title,'upcoming',summary,now);
     db.prepare('INSERT INTO task_project_assignments(owner_id,source_room_key,task_id,project_id) VALUES(?,?,?,?)').run(...scope,taskId,x.projectId)
    }
    db.prepare('INSERT INTO events(id,task_id,occurred_at,kind,title,detail,link) VALUES(?,?,?,?,?,?,NULL)').run(eventId,taskId,now,x.taskId?'update':'start',title,'Explicit local user task request recorded; not dispatched.');
    db.prepare("INSERT INTO metadata(key,value) VALUES('synced_at',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(now)
   }
   const cvt=allocate(a,x.roleKey),state=a.bindingState==='paired'?'queued':'awaiting_binding';
   db.prepare('INSERT INTO local_agent_requests(owner_id,room_key,workspace_id,binding_epoch,conversation_id,turn,request_id,payload_sha256,kind,task_id,source_request_id,role_key,project_id,title,message,request_event_id,created_at,updated_at,state,last_error) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(...scope,a.workspaceId,a.bindingEpoch,cvt.conversationId,cvt.turn,x.requestId,h,x.kind,taskId,x.sourceRequestId??null,x.roleKey,x.projectId??null,title,x.text,eventId,now,now,state,state==='awaiting_binding'?'BINDING_REAUTHORIZATION_REQUIRED':null);
   if(source&&['awaiting_binding','queued'].includes(source.state))db.prepare("UPDATE local_agent_requests SET state='converted',updated_at=?,last_error=NULL WHERE owner_id=? AND room_key=? AND request_id=?").run(now,...scope,source.request_id);
   return {duplicate:false,request:publicRow(one(x.requestId))}
  })
 }
 function get(id){if(!uuid(id))fail('REQUEST_INVALID');expire();const r=one(id);if(!r)fail('REQUEST_NOT_FOUND',404);return publicRow(r)}
 function reauthorize(x){
  if(!keys(x,[...contextKeys,'requestId'])||!uuid(x.requestId))fail('REQUEST_INVALID');
  return tx(()=>{expire();const a=current(x,true),r=one(x.requestId);if(!r)fail('REQUEST_NOT_FOUND',404);
   if(r.state==='queued'&&r.binding_epoch===a.bindingEpoch&&!r.claim_id)return {request:publicRow(r)};
   if(!['awaiting_binding','queued'].includes(r.state)||r.claim_id)fail('REQUEST_REAUTHORIZE_DENIED',409);
   const cvt=allocate(a,r.role_key);
   db.prepare("UPDATE local_agent_requests SET binding_epoch=?,conversation_id=?,turn=?,state='queued',updated_at=?,last_error=NULL WHERE owner_id=? AND room_key=? AND request_id=? AND claim_id IS NULL").run(a.bindingEpoch,cvt.conversationId,cvt.turn,iso(),...scope,r.request_id);
   return {request:publicRow(one(r.request_id))}
  })
 }
 function page(actor,x,held=false){
  if(!keys(x,contextKeys,['limit','cursor'])||x.limit!==undefined&&(!Number.isInteger(x.limit)||x.limit<1||x.limit>20))fail('REQUEST_LIMIT_INVALID');
  const a=actorContext(actor,x);expire();
  const limit=x.limit??20,mode=held?'holds':'queue',args=[...scope,a.bindingEpoch],condition=held?"claimant_sha256=? AND state IN ('claimed','dispatch_intent','dispatched','working','hold')":"state='queued'";
  if(held)args.push(actor);
  let after='';
  if(x.cursor!==undefined){
   if(typeof x.cursor!=='string'||x.cursor.length>300||!/^[A-Za-z0-9_-]+$/.test(x.cursor))fail('CURSOR_INVALID');
   let v;try{v=JSON.parse(Buffer.from(x.cursor,'base64url').toString('utf8'))}catch{fail('CURSOR_INVALID')}
   if(!Array.isArray(v)||v.length!==4||v[0]!==mode||v[1]!==a.bindingEpoch||!time(v[2])||!uuid(v[3]))fail('CURSOR_INVALID');
   after=' AND (created_at>? OR (created_at=? AND request_id>?))';args.push(v[2],v[2],v[3])
  }
  const rows=db.prepare("SELECT * FROM local_agent_requests WHERE owner_id=? AND room_key=? AND binding_epoch=? AND "+condition+after+" ORDER BY created_at,request_id LIMIT ?").all(...args,limit+1),selected=rows.slice(0,limit),last=selected.at(-1);
  return {requests:selected.map(r=>agentRow(r,actor)),nextCursor:rows.length>limit?Buffer.from(JSON.stringify([mode,a.bindingEpoch,last.created_at,last.request_id])).toString('base64url'):null,workspaceId:a.workspaceId,bindingEpoch:a.bindingEpoch,canWake:false,identityVerified:false}
 }
 function list(actor,x){return page(actor,x,false)}
 function holds(actor,x){return page(actor,x,true)}
 function claimArgs(x){if(!keys(x,claimKeys)||!uuid(x.requestId)||!uuid(x.claimId))fail('CLAIM_INVALID')}
 function own(r,actor,x){
  if(!r)fail('REQUEST_NOT_FOUND',404);
  if(r.binding_epoch!==x.bindingEpoch||r.workspace_id!==x.workspaceId||r.claimant_sha256!==actor||r.claim_id!==x.claimId)fail('CLAIM_NOT_OWNED',409)
 }
 function claim(actor,x){
  claimArgs(x);const a=actorContext(actor,x);
  return tx(()=>{expire();const r=one(x.requestId);if(!r||r.binding_epoch!==a.bindingEpoch)fail('REQUEST_NOT_FOUND',404);
   if(r.claimant_sha256===actor&&r.claim_id===x.claimId)return {duplicate:true,dispatchAuthorized:false,request:agentRow(r,actor)};
   if(r.state!=='queued')fail('REQUEST_NOT_QUEUED',409);
   if(db.prepare('SELECT 1 FROM local_agent_requests WHERE owner_id=? AND room_key=? AND claim_id=?').get(...scope,x.claimId))fail('CLAIM_ID_CONFLICT',409);
   const changed=db.prepare("UPDATE local_agent_requests SET state='claimed',claim_id=?,claimant_sha256=?,lease_until=?,updated_at=? WHERE owner_id=? AND room_key=? AND request_id=? AND binding_epoch=? AND state='queued'").run(x.claimId,actor,new Date(clock()+leaseMs).toISOString(),iso(),...scope,x.requestId,a.bindingEpoch);
   if(changed.changes!==1)fail('REQUEST_NOT_QUEUED',409);
   return {duplicate:false,dispatchAuthorized:false,request:agentRow(one(x.requestId),actor)}
  })
 }
 function renew(actor,x){
  claimArgs(x);actorContext(actor,x);
  return tx(()=>{expire();const r=one(x.requestId);own(r,actor,x);if(!active.has(r.state)||r.pending_receipt_id||r.lease_until<=iso())fail('REQUEST_HELD',409);
   db.prepare('UPDATE local_agent_requests SET lease_until=?,updated_at=? WHERE owner_id=? AND room_key=? AND request_id=? AND claim_id=?').run(new Date(clock()+leaseMs).toISOString(),iso(),...scope,x.requestId,x.claimId);
   return {request:agentRow(one(x.requestId),actor)}
  })
 }
 function readContext(actor,x){
  if(!keys(x,[...claimKeys,'conversationId'],['limit'])||!uuid(x.requestId)||!uuid(x.claimId)||x.limit!==undefined&&(!Number.isInteger(x.limit)||x.limit<1||x.limit>12))fail('CONTEXT_INVALID');
  actorContext(actor,x);expire();const r=one(x.requestId);own(r,actor,x);
  if(r.conversation_id!==x.conversationId||!active.has(r.state))fail('CONTEXT_NOT_AUTHORIZED',409);
  const where=r.kind==='chat'?"kind='chat' AND conversation_id=? AND turn<?":"kind='task' AND task_id=? AND created_at<=? AND request_id<>?";
  const params=r.kind==='chat'?[r.conversation_id,r.turn]:[r.task_id,r.created_at,r.request_id];
  const rows=db.prepare("SELECT request_id,turn,message,reply,replied_at FROM local_agent_requests WHERE owner_id=? AND room_key=? AND binding_epoch=? AND role_key=? AND state='completed' AND reply IS NOT NULL AND "+where+" ORDER BY created_at DESC,request_id DESC LIMIT ?").all(...scope,r.binding_epoch,r.role_key,...params,x.limit??8);
  return {conversationId:r.conversation_id,kind:r.kind,roleKey:r.role_key,turn:r.turn,previous:rows.reverse().map(x=>({requestId:x.request_id,turn:x.turn,text:x.message,reply:x.reply,repliedAt:x.replied_at})),identityVerified:false}
 }
 function validateIntent(x){
  if(!keys(x,[...claimKeys,'workId','roleKey','purpose','executorKind','executorAlias','intentRef','summary'],['reviewOfWorkId','revisesWorkId'])||!uuid(x.requestId)||!uuid(x.claimId)||!uuid(x.workId)||!roles.has(x.roleKey)||!purposes.has(x.purpose)||!kinds.has(x.executorKind)||!sourceRef(x.executorAlias)||!sourceRef(x.intentRef)||!safe(x.summary,1800)||x.reviewOfWorkId!==undefined&&!uuid(x.reviewOfWorkId)||x.revisesWorkId!==undefined&&!uuid(x.revisesWorkId))fail('DISPATCH_INTENT_INVALID');
  if(x.roleKey==='jarvis'&&x.executorKind==='dot-child'||x.roleKey!=='jarvis'&&x.executorKind==='dot-root')fail('EXECUTOR_ROLE_MISMATCH');
  if(x.purpose==='review'?!x.reviewOfWorkId||x.revisesWorkId!==undefined:x.reviewOfWorkId!==undefined)fail('REVIEW_WORK_REFERENCE_INVALID');
  return {workspaceId:x.workspaceId,bindingEpoch:x.bindingEpoch,requestId:x.requestId,claimId:x.claimId,workId:x.workId,roleKey:x.roleKey,purpose:x.purpose,executorKind:x.executorKind,executorAlias:x.executorAlias,intentRef:x.intentRef,summary:x.summary,...(x.reviewOfWorkId?{reviewOfWorkId:x.reviewOfWorkId}:{}),...(x.revisesWorkId?{revisesWorkId:x.revisesWorkId}:{})}
 }
 function intent(actor,x){
  x=validateIntent(x);actorContext(actor,x);const h=sha(x);
  return tx(()=>{expire();const r=one(x.requestId);own(r,actor,x);const prior=work(x.requestId,x.workId);
   if(prior){if(prior.intent_sha256!==h)fail('DISPATCH_INTENT_CONFLICT',409);return {duplicate:true,dispatchAuthorized:false,work:safeWork(prior),request:agentRow(r,actor)}}
   if(!active.has(r.state)||r.pending_receipt_id||r.lease_until<=iso())fail('REQUEST_HELD',409);
   const history=works(r.request_id);
   if(history.length>=64)fail('WORK_LIMIT',409);
   if(r.kind==='chat'&&(history.length||x.roleKey!==r.role_key||x.purpose!=='execute'||x.reviewOfWorkId||x.revisesWorkId))fail('CHAT_ONE_EXECUTOR_ONLY',409);
   if(db.prepare('SELECT 1 FROM local_agent_request_works WHERE owner_id=? AND room_key=? AND (work_id=? OR intent_ref=?)').get(...scope,x.workId,x.intentRef)||db.prepare('SELECT 1 FROM local_agent_request_receipts WHERE owner_id=? AND room_key=? AND source_ref=?').get(...scope,x.intentRef))fail('DISPATCH_INTENT_CONFLICT',409);
   if(x.reviewOfWorkId){const target=work(r.request_id,x.reviewOfWorkId);if(!target||target.state!=='completed'||target.purpose!=='execute'||target.executor_alias===x.executorAlias)fail('INDEPENDENT_REVIEW_REQUIRED',409)}
   if(x.revisesWorkId){const target=work(r.request_id,x.revisesWorkId);if(!target||!workTerminal.has(target.state)||target.purpose!=='execute')fail('REVISION_TARGET_INVALID',409)}
   const now=iso(),pref=preference(x.roleKey),prefJson=pref?JSON.stringify(pref):null,prefStatus=!pref?'none':pref.status==='requested'&&pref.capabilityState==='reported'?'pending':'unsupported';
   db.prepare("INSERT INTO local_agent_request_works(owner_id,room_key,workspace_id,binding_epoch,request_id,work_id,intent_sha256,intent_ref,role_key,purpose,review_of_work_id,revises_work_id,executor_kind,executor_alias,summary,requested_preference_json,preference_status,state,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'intent',?,?)").run(...scope,r.workspace_id,r.binding_epoch,r.request_id,x.workId,h,x.intentRef,x.roleKey,x.purpose,x.reviewOfWorkId??null,x.revisesWorkId??null,x.executorKind,x.executorAlias,x.summary,prefJson,prefStatus,now,now);
   db.prepare("UPDATE local_agent_requests SET state=CASE WHEN state='claimed' THEN 'dispatch_intent' ELSE state END,updated_at=? WHERE owner_id=? AND room_key=? AND request_id=?").run(now,...scope,r.request_id);
   return {duplicate:false,dispatchAuthorized:true,work:safeWork(work(r.request_id,x.workId)),request:agentRow(one(r.request_id),actor)}
  })
 }
 function validateWorkReceipt(x){
  if(!keys(x,[...claimKeys,'workId','receiptId','phase','sourceRef','observedAt','confirmed','summary'],['message','executionRef','verdict','executionConfig'])||!uuid(x.requestId)||!uuid(x.claimId)||!uuid(x.workId)||!uuid(x.receiptId)||!['dispatched','progress','completed','failed'].includes(x.phase)||!sourceRef(x.sourceRef)||!time(x.observedAt)||Date.parse(x.observedAt)>clock()+120000||x.confirmed!==true||!safe(x.summary,1800)||x.message!==undefined&&!safe(x.message,16384)||x.executionRef!==undefined&&!sourceRef(x.executionRef)||x.verdict!==undefined&&!['pass','revise','fail'].includes(x.verdict))fail('WORK_RECEIPT_INVALID');
  if(['dispatched','completed','failed'].includes(x.phase)&&x.message===undefined)fail('RECEIPT_MESSAGE_REQUIRED');
  return {type:'work',workspaceId:x.workspaceId,bindingEpoch:x.bindingEpoch,requestId:x.requestId,claimId:x.claimId,workId:x.workId,receiptId:x.receiptId,phase:x.phase,sourceRef:x.sourceRef,observedAt:x.observedAt,confirmed:true,summary:x.summary,...(x.message!==undefined?{message:x.message}:{}),...(x.executionRef?{executionRef:x.executionRef}:{}),...(x.verdict?{verdict:x.verdict}:{}),...(x.executionConfig!==undefined?{executionConfig:actualConfig(x.executionConfig)}:{})}
 }
 function validateAggregate(x){
  if(!keys(x,[...claimKeys,'receiptId','sourceRef','observedAt','confirmed','result','reply','summary'],['acceptedWorkIds','taskState'])||!uuid(x.requestId)||!uuid(x.claimId)||!uuid(x.receiptId)||!sourceRef(x.sourceRef)||!time(x.observedAt)||Date.parse(x.observedAt)>clock()+120000||x.confirmed!==true||!['completed','failed'].includes(x.result)||!safe(x.reply,16384)||!safe(x.summary,1800)||x.acceptedWorkIds!==undefined&&(!Array.isArray(x.acceptedWorkIds)||x.acceptedWorkIds.length>64||x.acceptedWorkIds.some(y=>!uuid(y))||new Set(x.acceptedWorkIds).size!==x.acceptedWorkIds.length)||x.taskState!==undefined&&!['complete','failed','in_progress'].includes(x.taskState))fail('AGGREGATE_RECEIPT_INVALID');
  return {type:'aggregate',workspaceId:x.workspaceId,bindingEpoch:x.bindingEpoch,requestId:x.requestId,claimId:x.claimId,receiptId:x.receiptId,sourceRef:x.sourceRef,observedAt:x.observedAt,confirmed:true,result:x.result,reply:x.reply,summary:x.summary,...(x.acceptedWorkIds?{acceptedWorkIds:x.acceptedWorkIds}:{}),...(x.taskState?{taskState:x.taskState}:{})}
 }
 function checkWork(r,w,x){
  if(!w||w.binding_epoch!==r.binding_epoch||Date.parse(x.observedAt)<Date.parse(w.created_at)||w.observed_at&&x.observedAt<w.observed_at)fail('WORK_RECEIPT_SCOPE_INVALID',409);
  if(x.phase==='dispatched'){
   if(!['intent','hold'].includes(w.state)||w.execution_ref||!x.executionRef||x.verdict!==undefined)fail('DISPATCH_RECEIPT_INVALID',409);
   if(db.prepare('SELECT 1 FROM local_agent_execution_refs WHERE owner_id=? AND room_key=? AND (execution_ref=? OR work_id=?)').get(...scope,x.executionRef,w.work_id))fail('EXECUTION_REFERENCE_CONFLICT',409);
   if(w.review_of_work_id&&work(r.request_id,w.review_of_work_id)?.execution_ref===x.executionRef)fail('INDEPENDENT_REVIEW_REQUIRED',409);
   // Late real dispatch evidence may be recorded for a held prior intent,
   // but it cannot create a fresh lease or allow another execution.
   return
  }
  if(x.phase==='failed'&&!w.execution_ref){if(!['intent','hold'].includes(w.state)||x.executionRef!==undefined||x.verdict!==undefined||x.executionConfig!==undefined)fail('WORK_FAILURE_INVALID',409);return}
  if(!w.execution_ref||x.executionRef!==w.execution_ref||!['dispatched','working','hold'].includes(w.state)||x.phase==='progress'&&(!active.has(r.state)||w.state==='hold'))fail('WORK_RECEIPT_TRANSITION_INVALID',409);
  if(w.purpose==='review'&&x.phase==='completed'){if(!x.verdict)fail('REVIEW_VERDICT_REQUIRED',409)}
  else if(x.verdict!==undefined)fail('REVIEW_VERDICT_INVALID',409)
 }
 function checkAggregate(r,x){
  if(terminal.has(r.state)||Date.parse(x.observedAt)<Date.parse(r.created_at))fail('AGGREGATE_TRANSITION_INVALID',409);
  if(r.kind==='chat'&&x.taskState!==undefined||r.kind==='task'&&!x.taskState||x.result==='failed'&&x.taskState==='complete'||x.result==='completed'&&x.taskState==='failed')fail('AGGREGATE_TASK_STATE_INVALID');
  const history=works(r.request_id);
  if(history.some(w=>!workTerminal.has(w.state)))fail('WORK_RECONCILIATION_REQUIRED',409);
  if(history.some(w=>w.observed_at&&w.observed_at>x.observedAt))fail('RECEIPT_OBSERVATION_ORDER',409);
  if(x.result==='completed'){
   const accepted=x.acceptedWorkIds??[],selected=accepted.map(id=>history.find(w=>w.work_id===id));
   if(!accepted.length||selected.some(w=>!w||w.state!=='completed')||!selected.some(w=>w.purpose==='execute'))fail('ACTUAL_AGGREGATION_EVIDENCE_REQUIRED',409);
   const reviews=history.filter(w=>w.purpose==='review');
   if(reviews.length){
    // A selected completed execution with review history needs a genuine
    // independent passing review for that exact accepted work, not its pre-revision predecessor.
    for(const w of selected.filter(w=>w.purpose==='execute')){
     const latest=reviews.filter(v=>v.review_of_work_id===w.work_id).sort((a,b)=>String(b.observed_at).localeCompare(String(a.observed_at)))[0];
     if(!latest||latest.state!=='completed'||latest.verdict!=='pass'||!accepted.includes(latest.work_id))fail('INDEPENDENT_REVIEW_NOT_ACCEPTED',409);
    }
   }
   if(r.kind==='task'){
    const decision=reviewGate({workspaceId:x.workspaceId,bindingEpoch:x.bindingEpoch,requestId:x.requestId,claimId:x.claimId,acceptedWorkIds:accepted});
    if(decision?.allowed!==true)fail('LOCAL_REVIEW_REQUIRED',409)
   }
  }
 }
 function projected(r,w,x){
  if(r.kind==='chat')return null;
  const prior=db.prepare('SELECT title,updated_at FROM tasks WHERE id=?').get(r.task_id);if(!prior)fail('REQUEST_TASK_MISSING',409);
  const at=new Date(Math.max(clock(),Date.parse(prior.updated_at)+1)).toISOString();
  if(x.type==='aggregate'){
   const phase=x.result==='failed'?'failed':x.taskState==='complete'?'completed':'progress';
   return {source_ref:'local-request-receipt:'+x.receiptId,observed_at:at,confirmed:true,task_id:r.task_id,project_id:r.project_id,phase,title:r.title,summary:x.summary,task:{title:prior.title,state:x.taskState,summary:x.summary}}
  }
  const phase=x.phase==='dispatched'?'assigned':x.phase;
  const event={source_ref:'local-request-receipt:'+x.receiptId,observed_at:at,confirmed:true,task_id:r.task_id,project_id:r.project_id,phase,title:r.title,summary:x.summary};
  // Work completion is never task completion. An actual dispatched/progress
  // receipt can update the last canonical observed parent state only.
  if(['dispatched','progress'].includes(x.phase))event.task={title:prior.title,state:'in_progress',summary:x.summary};
  if(x.phase==='dispatched'||w.execution_ref){
   const item={work_id:'request-work-'+w.work_id,role_key:w.role_key,dynamic_role:r.title};
   if(x.phase==='dispatched'&&w.role_key===r.role_key){const assigned=db.prepare('SELECT role_key FROM role_task_assignments WHERE owner_id=? AND source_room_key=? AND task_id=?').get(...scope,r.task_id);if(!assigned||assigned.role_key===w.role_key)item.assign_task=true}
   if(['dispatched','progress'].includes(x.phase)){item.valid_until=new Date(Date.parse(at)+leaseMs).toISOString();if(x.executionConfig)item.execution_config=x.executionConfig}
   event.work=item;
   if(w.role_key!=='jarvis'){
    if(x.message!==undefined)event.chat_message={kind:x.phase==='dispatched'?'dispatch':'report',body_parts:[x.message],confirmed_user_visible:true};else event.work_state_only='observed_state'
   }
  }
  return event
 }
 function startReceipt(actor,x){
  actorContext(actor,x);const h=sha(x);
  return tx(()=>{expire();const r=one(x.requestId);own(r,actor,x);const prior=receipt(x.requestId,x.receiptId);
   if(prior){if(prior.payload_sha256!==h)fail('RECEIPT_ID_CONFLICT',409);return {prior,x,duplicate:true}}
   if(db.prepare('SELECT 1 FROM local_agent_request_receipts WHERE owner_id=? AND room_key=? AND (receipt_id=? OR source_ref=?)').get(...scope,x.receiptId,x.sourceRef)||db.prepare('SELECT 1 FROM local_agent_request_works WHERE owner_id=? AND room_key=? AND intent_ref=?').get(...scope,x.sourceRef))fail('RECEIPT_ID_CONFLICT',409);
   if(r.pending_receipt_id)fail('RECEIPT_PENDING_RECONCILE',409);
   const w=x.type==='work'?work(r.request_id,x.workId):null;
   if(x.type==='work'){if(terminal.has(r.state))fail('WORK_RECEIPT_TRANSITION_INVALID',409);checkWork(r,w,x)}else checkAggregate(r,x);
   const event=projected(r,w,x);
   if(x.type==='work'&&x.phase==='dispatched')db.prepare('INSERT INTO local_agent_execution_refs(owner_id,room_key,execution_ref,request_id,work_id,receipt_id) VALUES(?,?,?,?,?,?)').run(...scope,x.executionRef,x.requestId,x.workId,x.receiptId);
   db.prepare("INSERT INTO local_agent_request_receipts(owner_id,room_key,request_id,receipt_id,work_id,source_ref,payload_sha256,payload_json,projected_event_json,state) VALUES(?,?,?,?,?,?,?,?,?,'pending')").run(...scope,x.requestId,x.receiptId,x.workId??null,x.sourceRef,h,JSON.stringify(x),event?JSON.stringify(event):null);
   db.prepare('UPDATE local_agent_requests SET pending_receipt_id=?,updated_at=? WHERE owner_id=? AND room_key=? AND request_id=?').run(x.receiptId,iso(),...scope,x.requestId);
   return {prior:receipt(x.requestId,x.receiptId),x,duplicate:false}
  })
 }
 function report(r,stored,actor,duplicate){
  return {duplicate,receiptId:stored.receipt_id,receiptState:stored.state,eventId:stored.event_id??null,request:agentRow(r,actor),errorCode:stored.error_code??null}
 }
 async function applyStored(actor,prior,x,project){
  if(prior.state!=='pending')return report(one(x.requestId),prior,actor,true);
  const event=prior.projected_event_json?JSON.parse(prior.projected_event_json):null;
  let result,item,ok=!event;
  if(event)try{result=await project(event);item=result?.items?.[0];ok=result?.items?.length===1&&['recorded','duplicate'].includes(item?.status)&&/^ts_[a-f0-9]{64}$/.test(item.id)&&(!event.chat_message||item.chat_receipt?.role_key===event.work?.role_key&&item.chat_receipt?.direction===event.chat_message.kind&&item.chat_receipt?.body_sha256===sha(x.message))}catch{}
  return tx(()=>{
   const stored=receipt(x.requestId,x.receiptId),r=one(x.requestId);
   if(stored.state!=='pending')return report(r,stored,actor,true);
   if(r.claimant_sha256!==actor||r.pending_receipt_id!==x.receiptId||r.binding_epoch!==x.bindingEpoch)fail('RECEIPT_SCOPE_HOLD',409);
   if(!ok){
    const permanent=item?.status==='conflict',code=permanent?'RECEIPT_PROJECTION_CONFLICT':'RECEIPT_PROJECTION_PENDING';
    db.prepare('UPDATE local_agent_request_receipts SET state=?,error_code=? WHERE owner_id=? AND room_key=? AND request_id=? AND receipt_id=?').run(permanent?'hold':'pending',code,...scope,x.requestId,x.receiptId);
    db.prepare("UPDATE local_agent_requests SET state='hold',last_error=?,updated_at=? WHERE owner_id=? AND room_key=? AND request_id=?").run(code,iso(),...scope,x.requestId);
    return report(one(x.requestId),receipt(x.requestId,x.receiptId),actor,false)
   }
   const now=iso(),a=snap(),heldReason=a.bindingEpoch!==r.binding_epoch||a.bindingState!=='paired'?'BRIDGE_CHANGED':['BRIDGE_CHANGED','REQUEST_RESTARTED'].includes(r.last_error)?r.last_error:(!r.lease_until||r.lease_until<=now)?'CLAIM_EXPIRED':null;
   db.prepare("UPDATE local_agent_request_receipts SET state='applied',event_id=?,applied_at=?,error_code=NULL WHERE owner_id=? AND room_key=? AND request_id=? AND receipt_id=?").run(item?.id??null,now,...scope,x.requestId,x.receiptId);
   if(x.type==='work'){
    const w=work(r.request_id,x.workId),next=x.phase==='progress'?'working':x.phase,closed=workTerminal.has(next);
    db.prepare('UPDATE local_agent_request_works SET state=?,execution_ref=COALESCE(?,execution_ref),observed_at=?,summary=?,verdict=?,last_error=?,updated_at=? WHERE owner_id=? AND room_key=? AND request_id=? AND work_id=?').run(!closed&&heldReason?'hold':next,x.executionRef??null,x.observedAt,x.summary,x.verdict??null,!closed?heldReason:null,now,...scope,x.requestId,x.workId);
    // Only an actual dispatch receipt supplies displayed executor evidence.
    // Child completion never marks its parent request complete.
    const pref=readStored(w.requested_preference_json),config=x.executionConfig??readStored(w.execution_config_json),prefStatus=outcome(pref,config);
    if(x.phase==='dispatched'||x.executionConfig!==undefined)db.prepare('UPDATE local_agent_request_works SET execution_config_json=?,preference_status=? WHERE owner_id=? AND room_key=? AND request_id=? AND work_id=?').run(config?JSON.stringify(config):null,prefStatus,...scope,x.requestId,x.workId);
    if((x.phase==='dispatched'||x.executionConfig!==undefined)&&(!r.executor_kind||w.role_key===r.role_key))db.prepare('UPDATE local_agent_requests SET executor_kind=?,executor_alias=?,executor_observed_at=?,requested_preference_json=?,execution_config_json=?,preference_status=? WHERE owner_id=? AND room_key=? AND request_id=?').run(w.executor_kind,w.executor_alias,x.observedAt,pref?JSON.stringify(pref):null,config?JSON.stringify(config):null,prefStatus,...scope,x.requestId);
    db.prepare('UPDATE local_agent_requests SET state=?,pending_receipt_id=NULL,lease_until=?,last_error=?,updated_at=? WHERE owner_id=? AND room_key=? AND request_id=?').run(heldReason?'hold':x.phase==='dispatched'?'dispatched':'working',heldReason?r.lease_until:new Date(clock()+leaseMs).toISOString(),heldReason,now,...scope,x.requestId)
   }else{
    const replyEvent='ts_'+sha([...scope,x.requestId,x.receiptId,'root-aggregate-reply']);
    db.prepare('UPDATE local_agent_requests SET state=?,reply=?,reply_event_id=?,reply_in_task_chat=0,replied_at=?,pending_receipt_id=NULL,lease_until=NULL,last_error=NULL,updated_at=? WHERE owner_id=? AND room_key=? AND request_id=?').run(x.result,x.reply,replyEvent,event?.observed_at??now,now,...scope,x.requestId)
   }
   return report(one(x.requestId),receipt(x.requestId,x.receiptId),actor,false)
  })
 }
 async function process(actor,prior,x,duplicate,project){
  if(prior.state!=='pending')return report(one(x.requestId),prior,actor,true);
  const k=x.requestId+':'+x.receiptId;if(busy.has(k))return busy.get(k);
  const p=applyStored(actor,prior,x,project).then(v=>({...v,duplicate:duplicate||v.duplicate}));busy.set(k,p);
  try{return await p}finally{if(busy.get(k)===p)busy.delete(k)}
 }
 async function workReceipt(actor,x,project){const a=startReceipt(actor,validateWorkReceipt(x));return process(actor,a.prior,a.x,a.duplicate,project)}
 async function complete(actor,x,project){const a=startReceipt(actor,validateAggregate(x));return process(actor,a.prior,a.x,a.duplicate,project)}
 async function recover(actor,x,project){
  if(!keys(x,[...claimKeys,'receiptId'])||!uuid(x.requestId)||!uuid(x.claimId)||!uuid(x.receiptId))fail('RECEIPT_INVALID');
  actorContext(actor,x);expire();const r=one(x.requestId);own(r,actor,x);const prior=receipt(x.requestId,x.receiptId);if(!prior)fail('RECEIPT_NOT_FOUND',404);
  const saved=JSON.parse(prior.payload_json);return process(actor,prior,saved,true,project)
 }
 function bindings(actor){
  expire();const a=snap(),found=db.prepare("SELECT r.role_key,w.role_key AS actual_role,w.executor_kind,w.executor_alias,w.observed_at,w.binding_epoch,r.claimant_sha256 FROM local_agent_request_works w JOIN local_agent_requests r ON r.owner_id=w.owner_id AND r.room_key=w.room_key AND r.request_id=w.request_id WHERE w.owner_id=? AND w.room_key=? AND w.execution_ref IS NOT NULL ORDER BY w.observed_at DESC,w.work_id DESC").all(...scope);
  const seen=new Map();for(const r of found)if(!seen.has(r.actual_role))seen.set(r.actual_role,{roleKey:r.actual_role,executorKind:r.executor_kind,executorAlias:r.executor_alias,observedAt:r.observed_at,currentPairing:r.binding_epoch===a.bindingEpoch&&!!actor&&actor===r.claimant_sha256,identityVerified:false});
  return {bindings:[...seen.values()],workspaceId:a.workspaceId,bindingEpoch:a.bindingEpoch,identityVerified:false,canWake:false}
 }
 function lookupRequest(id){const r=one(id);return r?{...publicRow(r),owner,room,claimId:r.claim_id,claimantSha256:r.claimant_sha256,leaseUntil:r.lease_until}:null}
 function lookupWork(rid,wid,receiptId){
  const r=one(rid),w=work(rid,wid),p=receipt(rid,receiptId);
  if(!r||!w||!p||p.work_id!==wid||p.state!=='applied'||!w.execution_ref)return null;
  const payload=JSON.parse(p.payload_json);
  return {...safeWork(w),owner,room,workspaceId:r.workspace_id,bindingEpoch:r.binding_epoch,requestId:rid,taskId:r.task_id,claimId:r.claim_id,receiptId,receiptState:p.state,phase:payload.phase,payloadHash:p.payload_sha256,requiresNativeApproval:false}
 }
 function authorizeClaim(actor,x){try{actorContext(actor,x);expire();const r=one(x.requestId);own(r,actor,x);return true}catch{return false}}
 return {context,enqueue,get,reauthorize,list,holds,claim,renew,readContext,intent,workReceipt,complete,recover,bindings,detached,expire,lookupRequest,lookupWork,authorizeClaim}
}
