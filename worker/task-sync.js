// Owner-confirmed task boundary ingress. No inferred runtime, arbitrary hook,
// external Activity access, or approval. Durable outbox handles interrupted
// writes across existing role ledger and canonical project/event timeline.
import {workspaceOwnerReady,resolveWorkspaceIdentity} from './workspace-adapter.js';
import {roleWorkActive,invokeRoleTool} from './roles.js';
import {taskChatEnabled,taskChatBodyHash} from './task-chat.js';
const tsEncoder=new TextEncoder();
const chatPartMax=16*1024,chatPartsMax=16,chatBodyMax=256*1024,chatBatchMax=512*1024;
const phaseKinds={created:'start',assigned:'start',progress:'update',waiting:'waiting',completed:'completed',failed:'failed',cancelled:'update'};
const phaseWork={assigned:'working',progress:'working',waiting:'waiting',completed:'complete',failed:'error',cancelled:'cancelled'};
const roleNames=['jarvis','captain','peter','banner','hawkeye','widow','reed'];
const taskStates=['in_progress','complete','needs_attention','upcoming','failed','cancelled'];
const property=(o,k)=>Object.hasOwn(o,k);
const record=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const validId=(v,n=80)=>typeof v==='string'&&v.length<=n&&/^[a-zA-Z0-9_-]+$/.test(v);
const safeText=(v,n)=>typeof v==='string'&&v.trim()&&tsEncoder.encode(v).length<=n&&!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(v)&&!/(?:-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----|sk-[A-Za-z0-9_-]{8,}|(?:ghp|gho|github_pat)_[A-Za-z0-9_]+|Bearer\s+[A-Za-z0-9._-]+|password\s*[:=]|api[_ -]?key\s*[:=]|client[_-]?secret\s*[:=]|[?&](?:X-Amz-Signature|X-Goog-Signature|access_token|signature|sig|token)=|sandbox:\/|\/home\/agent\/\.codex\/sessions\/)/i.test(v);
const only=(x,keys)=>record(x)&&Object.keys(x).every(k=>keys.includes(k));
const sorted=x=>Array.isArray(x)?x.map(sorted):record(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])):x;
const digest=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',tsEncoder.encode(JSON.stringify(sorted(x)))))).map(b=>b.toString(16).padStart(2,'0')).join('');
class SyncError extends Error{constructor(code){super(code);this.code=code}}
const requireSync=(ok,code)=>{if(!ok)throw new SyncError(code)};
export const taskSyncActive=env=>env.STARK_TASK_SYNC_ENABLED==='1'&&roleWorkActive(env)&&workspaceOwnerReady(env);
function scope(req,env,write){
 requireSync(taskSyncActive(env),'NOT_CONFIGURED');
 const s=resolveWorkspaceIdentity(req,env);
 requireSync(s.identity&&s.identity===s.owner,'FORBIDDEN');
 requireSync(req.headers.get('sec-fetch-site')!=='cross-site'&&(!req.headers.get('origin')||req.headers.get('origin')===new URL(req.url).origin),'FORBIDDEN_ORIGIN');
 if(write)requireSync(!['origin','sec-fetch-site','sec-fetch-mode','sec-fetch-dest'].some(k=>req.headers.has(k)),'BROWSER_WRITE_FORBIDDEN');
 return {owner:s.owner,room:s.room};
}
// Explicitly public-to-this-owner task excerpts, never transcript ingestion.
function verifyChat(x){
 const m=x.chat_message;
 requireSync(only(m,['kind','body_parts','confirmed_user_visible','work_ref'])&&m.confirmed_user_visible===true,'UNVERIFIED_CHAT_MESSAGE');
 if(property(m,'work_ref')){
  const w=m.work_ref;
  requireSync(m.kind==='report'&&!x.work&&!x.task&&only(w,['role_key','work_id'])&&roleNames.includes(w.role_key)&&w.role_key!=='jarvis'&&validId(w.work_id,120),'INVALID_CHAT_WORK_REFERENCE');
 }
 requireSync(
  m.kind==='dispatch'&&x.work&&x.work.role_key!=='jarvis'&&['assigned','progress'].includes(x.phase)||
  m.kind==='report'&&(x.work??m.work_ref)&&(x.work??m.work_ref).role_key!=='jarvis'&&['progress','waiting','completed','failed','cancelled'].includes(x.phase)||
  m.kind==='coordination'&&(!x.work||x.work.role_key==='jarvis'),'INVALID_CHAT_DIRECTION');
 requireSync(Array.isArray(m.body_parts)&&m.body_parts.length>=1&&m.body_parts.length<=chatPartsMax,'INVALID_CHAT_PARTS');
 for(const part of m.body_parts){
  // Unicode-mode surrogate regex excludes valid paired supplementary glyphs.
  requireSync(typeof part==='string'&&part.length>0&&!/[\uD800-\uDFFF]/u.test(part),'INVALID_CHAT_PART');
  requireSync(tsEncoder.encode(part).length<=chatPartMax,'CHAT_PART_TOO_LARGE');
 }
 const body=m.body_parts.join('');
 requireSync(tsEncoder.encode(body).length<=chatBodyMax,'CHAT_MESSAGE_TOO_LARGE');
 // Validate the complete body, so a disallowed value split between parts
 // cannot evade the same redaction guard as the other task text fields.
 requireSync(safeText(body,chatBodyMax),'INVALID_CHAT_TEXT');
}
function normalize(x){
 requireSync(only(x,['source_ref','observed_at','confirmed','task_id','phase','title','summary','task','work','chat_message','work_state_only','project_id','project_assign_current'])&&x.confirmed===true,'UNVERIFIED_EVENT');
 requireSync(validId(x.task_id)&&typeof x.source_ref==='string'&&/^[A-Za-z0-9._~:-]{1,250}$/.test(x.source_ref)&&property(phaseKinds,x.phase),'INVALID_EVENT_ID');
 requireSync(typeof x.observed_at==='string'&&Number.isFinite(Date.parse(x.observed_at))&&Date.parse(x.observed_at)<=Date.now()+120000&&new Date(x.observed_at).toISOString()===x.observed_at,'INVALID_TIME');
 requireSync(safeText(x.title,180)&&safeText(x.summary,1800),'INVALID_EVENT_TEXT');
 if(x.task!==undefined)requireSync(only(x.task,['title','state','summary'])&&safeText(x.task.title,180)&&taskStates.includes(x.task.state)&&safeText(x.task.summary,1800),'INVALID_TASK');
 if(x.work!==undefined){
  const w=x.work;
  requireSync(only(w,['work_id','role_key','dynamic_role','assign_task','valid_until','execution_config','execution_config_unchanged','completion_notice'])&&validId(w.work_id,120)&&roleNames.includes(w.role_key)&&safeText(w.dynamic_role,240)&&property(phaseWork,x.phase)&&(w.assign_task===undefined||typeof w.assign_task==='boolean'),'INVALID_WORK');
 }
 if(x.work){
  const w=x.work;
  if(w.valid_until!==undefined)requireSync(typeof w.valid_until==='string'&&Number.isFinite(Date.parse(w.valid_until))&&new Date(w.valid_until).toISOString()===w.valid_until&&['assigned','progress','waiting'].includes(x.phase)&&Date.parse(w.valid_until)>Date.parse(x.observed_at)&&Date.parse(w.valid_until)<=Date.parse(x.observed_at)+(x.phase==='waiting'?86400000:7200000),'INVALID_VALID_UNTIL');
  if(w.execution_config_unchanged!==undefined)requireSync(w.execution_config_unchanged===true&&['assigned','progress'].includes(x.phase)&&w.execution_config===undefined,'INVALID_CONFIG_CONTINUATION');
  if(w.execution_config!==undefined){
   const c=w.execution_config,selection=['explicit','inherited','unknown'],effort=['none','minimal','low','medium','high','xhigh','max','ultra',null];
   const model=v=>v===null||typeof v==='string'&&safeText(v,100)&&/^[A-Za-z0-9][A-Za-z0-9_.:-]*$/.test(v);
   requireSync(['assigned','progress'].includes(x.phase)&&only(c,['source_kind','confirmed','model_name','model_selection','reasoning_effort','assigned_model_selection','assigned_model_name','assigned_reasoning_effort'])&&c.source_kind==='confirmed_dispatch'&&c.confirmed===true&&selection.includes(c.model_selection)&&model(c.model_name??null)&&effort.includes(c.reasoning_effort??null),'INVALID_EXECUTION_CONFIG');
   requireSync(c.model_selection==='explicit'?!!c.model_name:c.model_name==null,'INVALID_EXECUTION_CONFIG');
   if(['assigned_model_selection','assigned_model_name','assigned_reasoning_effort'].some(k=>property(c,k)))requireSync(selection.includes(c.assigned_model_selection)&&model(c.assigned_model_name??null)&&effort.includes(c.assigned_reasoning_effort??null)&&(c.assigned_model_selection==='explicit'?!!c.assigned_model_name:c.assigned_model_name==null),'INVALID_DISPATCH_PLAN');
  }
  if(w.completion_notice!==undefined){const n=w.completion_notice;requireSync(x.phase==='completed'&&only(n,['confirmed_user_visible','title','summary','overall_project_complete'])&&n.confirmed_user_visible===true&&safeText(n.title,240)&&safeText(n.summary,1000)&&(w.role_key==='jarvis'?n.overall_project_complete===true:n.overall_project_complete===undefined||n.overall_project_complete===false),'UNVERIFIED_COMPLETION_NOTICE')}
 }
 requireSync(x.phase!=='created'||x.task!==undefined,'TASK_REQUIRED');
 if(property(x,'project_assign_current'))requireSync(x.project_assign_current===true&&x.project_id&&x.phase==='progress'&&!x.work&&!x.task,'INVALID_CURRENT_PROJECT_ASSIGNMENT');
 if(property(x,'project_id'))requireSync(['project-1','project-2','project-3','project-4'].includes(x.project_id),'INVALID_PROJECT_ID');
 if(property(x,'work_state_only'))requireSync(['observed_state','lease_renewal'].includes(x.work_state_only)&&x.work&&x.work.role_key!=='jarvis'&&!x.chat_message&&!x.work.assign_task&&!x.work.execution_config&&!x.work.completion_notice&&x.phase!=='assigned'&&(x.work_state_only!=='lease_renewal'||['progress','waiting'].includes(x.phase)),'INVALID_WORK_STATE_ONLY');
 if(property(x,'chat_message'))verifyChat(x);
 return x;
}
const chatRefCondition='EXISTS(SELECT 1 FROM role_work WHERE owner_id=? AND source_room_key=? AND id=? AND role_key=? AND task_id=?)';
const chatRefKeys=(s,x)=>[s.owner,s.room,x.chat_message.work_ref.work_id,x.chat_message.work_ref.role_key,x.task_id];
const verifiedChatRef=async(B,s,x)=>!!(await B.prepare('SELECT 1 AS present WHERE '+chatRefCondition).bind(...chatRefKeys(s,x)).first());
function safeStoredError(result){
 try{const b=JSON.parse(result.content[0].text);return typeof b.error==='string'&&/^[A-Z_]{1,80}$/.test(b.error)?b.error:b.conflicts?'ROLE_CONFLICT':'ROLE_WRITE_FAILED'}catch{return 'ROLE_WRITE_FAILED'}
}
const reply=v=>({content:[{type:'text',text:JSON.stringify(v)}]});
const taskEventId=async(s,x)=>'ts_'+await digest([s.owner,s.room,x.source_ref,x.task_id,x.work?.work_id??x.chat_message?.work_ref?.work_id??null,x.phase,x.observed_at]);
// This check is ingress-only: exact already-accepted legacy outbox rows still drain unchanged.
async function projectPreflight(B,s,events){
 const declarations=new Map();
 for(const x of events){
  const id=await taskEventId(s,x),queued=await B.prepare('SELECT payload_hash FROM task_sync_outbox WHERE owner_id=? AND source_room_key=? AND event_id=?').bind(s.owner,s.room,id).first();
  if(queued){requireSync(queued.payload_hash===await digest(x),'EVENT_PAYLOAD_CONFLICT');if(x.project_id)declarations.set(x.task_id,x.project_id);continue}
  const prior=await B.prepare('SELECT t.id,t.state,p.project_id FROM tasks t LEFT JOIN task_project_assignments p ON p.task_id=t.id AND p.owner_id=? AND p.source_room_key=? WHERE t.id=?').bind(s.owner,s.room,x.task_id).first();
  const known=declarations.get(x.task_id)??prior?.project_id;
  if(known){requireSync(x.project_id===undefined||x.project_id===known,'PROJECT_ASSIGNMENT_CONFLICT');continue}
  if(prior){
   if(x.project_assign_current){requireSync(['in_progress','upcoming','needs_attention'].includes(prior.state),'HISTORICAL_PROJECT_ASSIGNMENT_FORBIDDEN');declarations.set(x.task_id,x.project_id);}
   else requireSync(x.project_id===undefined,'HISTORICAL_PROJECT_ASSIGNMENT_FORBIDDEN');continue
  }
  requireSync(!x.project_assign_current,'PROJECT_REQUIRES_EXISTING_TASK');
  if(x.task){requireSync(!!x.project_id,'PROJECT_ID_REQUIRED');declarations.set(x.task_id,x.project_id)}
  else requireSync(x.project_id===undefined,'PROJECT_REQUIRES_NEW_TASK');
 }
}
async function requireRoleBody(B,s,x){
 if(!x.work||x.work.role_key==='jarvis'||x.chat_message)return;
 const id=await taskEventId(s,x),prior=await B.prepare('SELECT payload_hash FROM task_sync_outbox WHERE owner_id=? AND source_room_key=? AND event_id=?').bind(s.owner,s.room,id).first();
 if(prior){requireSync(prior.payload_hash===await digest(x),'EVENT_PAYLOAD_CONFLICT');return}
 const w=x.work;
 if(x.work_state_only){
  const current=await B.prepare('SELECT state FROM role_work WHERE owner_id=? AND source_room_key=? AND id=? AND role_key=? AND task_id=?').bind(s.owner,s.room,w.work_id,w.role_key,x.task_id).first();
  requireSync(!!current&&(x.work_state_only!=='lease_renewal'||current.state===phaseWork[x.phase]),'INVALID_WORK_STATE_ONLY');return;
 }
 requireSync(false,x.phase==='assigned'?'CHAT_DISPATCH_REQUIRED':'CHAT_BODY_OR_OBSERVATION_REQUIRED');
}
async function withChatReceipt(B,s,x,item){
 if(!x.chat_message||!['recorded','duplicate'].includes(item.status))return item;
 const id=item.id,body=x.chat_message.body_parts.join(''),role=x.work?.role_key??x.chat_message.work_ref?.role_key??'jarvis',work=x.work?.work_id??x.chat_message.work_ref?.work_id??null;
 const row=await B.prepare(`SELECT m.role_key,m.work_id,m.task_id,m.observed_at,m.direction,m.body_text FROM task_chat_messages m
  JOIN task_sync_outbox o ON o.owner_id=m.owner_id AND o.source_room_key=m.source_room_key AND o.event_id=m.event_id AND o.state='applied'
  JOIN events e ON e.id=m.event_id AND e.task_id=m.task_id JOIN tasks t ON t.id=m.task_id
  WHERE m.owner_id=? AND m.source_room_key=? AND m.event_id=? AND m.visibility='owner_task_chat'`).bind(s.owner,s.room,id).first();
 if(!row||row.role_key!==role||row.work_id!==work||row.task_id!==x.task_id||row.direction!==x.chat_message.kind||row.observed_at!==x.observed_at||row.body_text!==body)
  return {id,status:'conflict',error:'CHAT_READBACK_MISMATCH'};
 return {...item,chat_receipt:{role_key:role,direction:row.direction,observed_at:row.observed_at,body_sha256:await taskChatBodyHash(row.body_text)}};
}
async function queue(B,s,x){
 const id=await taskEventId(s,x);
 const hash=await digest(x),args=[s.owner,s.room,id];
 await B.prepare("INSERT INTO task_sync_outbox(owner_id,source_room_key,event_id,payload_hash,payload_json,observed_at,state,updated_at) VALUES(?,?,?,?,?,?,'pending',?) ON CONFLICT DO NOTHING").bind(...args,hash,JSON.stringify(x),x.observed_at,new Date().toISOString()).run();
 const row=await B.prepare('SELECT * FROM task_sync_outbox WHERE owner_id=? AND source_room_key=? AND event_id=?').bind(...args).first();
 if(!row||row.payload_hash!==hash)return {id,status:'conflict',error:'EVENT_PAYLOAD_CONFLICT'};
 return row;
}
async function processRow(req,env,s,row){
 const B=env.DB,args=[s.owner,s.room,row.event_id],id=row.event_id;
 if(row.state==='applied')return {id,status:'duplicate'};
 if(row.state==='conflict')return {id,status:'conflict',error:row.last_error};
 const now=()=>new Date().toISOString();
 const error=async(code,permanent=false)=>{
  await B.prepare("UPDATE task_sync_outbox SET state=CASE WHEN ?=1 THEN 'conflict' ELSE state END,last_error=?,updated_at=? WHERE owner_id=? AND source_room_key=? AND event_id=? AND state NOT IN ('applied','conflict')").bind(permanent?1:0,code,now(),...args).run();
  return {id,status:permanent?'conflict':'pending',error:code};
 };
 try{
  let x;
  try{x=normalize(JSON.parse(row.payload_json))}catch{return await error('STORED_PAYLOAD_INVALID',true)}
  if(x.chat_message&&!taskChatEnabled(env))return {id,status:'pending',error:'TASK_CHAT_DISABLED'};
  if(x.chat_message?.work_ref&&!await verifiedChatRef(B,s,x))return await error('INVALID_CHAT_WORK_REFERENCE',true);
  await B.prepare('UPDATE task_sync_outbox SET attempts=attempts+1,updated_at=? WHERE owner_id=? AND source_room_key=? AND event_id=?').bind(now(),...args).run();
  const prior=await B.prepare('SELECT id,title,state,summary,updated_at FROM tasks WHERE id=?').bind(x.task_id).first();
  if(prior&&x.task&&prior.updated_at===x.observed_at&&(prior.title!==x.task.title||prior.state!==x.task.state||prior.summary!==x.task.summary))return await error('TASK_TIMESTAMP_CONFLICT',true);
  if(!prior){
   if(!x.task)return await error('TASK_NOT_FOUND');
   // Initial confirmed task declaration is recorded only if absent. A role
   // write failure cannot fabricate an activity event or update an existing task.
   const create=B.prepare('INSERT INTO tasks(id,title,state,summary,updated_at,link) VALUES(?,?,?,?,?,NULL) ON CONFLICT DO NOTHING').bind(x.task_id,x.task.title,x.task.state,x.task.summary,x.observed_at);
   if(x.project_id)await B.batch([
    create,
    B.prepare('INSERT INTO task_project_assignments(owner_id,source_room_key,task_id,project_id) SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM tasks WHERE id=? AND updated_at=? AND title=? AND state=? AND summary=?) ON CONFLICT DO NOTHING').bind(s.owner,s.room,x.task_id,x.project_id,x.task_id,x.observed_at,x.task.title,x.task.state,x.task.summary)
   ]);else await create.run();
  }
  if(x.project_id){
   if(x.project_assign_current)await B.prepare("INSERT INTO task_project_assignments(owner_id,source_room_key,task_id,project_id) SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM tasks WHERE id=? AND state IN ('in_progress','upcoming','needs_attention')) ON CONFLICT DO NOTHING").bind(s.owner,s.room,x.task_id,x.project_id,x.task_id).run();
   const p=await B.prepare('SELECT project_id FROM task_project_assignments WHERE owner_id=? AND source_room_key=? AND task_id=?').bind(s.owner,s.room,x.task_id).first();
   if(p?.project_id!==x.project_id)return await error('PROJECT_ASSIGNMENT_CONFLICT',true);
  }
  if(row.state==='pending'&&x.work){
   const w={...x.work,source_kind:'confirmed_root_work',source_ref:x.source_ref,source_room_key:s.room,task_id:x.task_id,summary:x.summary,state:phaseWork[x.phase],observed_at:x.observed_at,confirmed:true};
   const r=await invokeRoleTool(req,env,'sync_role_work',{updates:[w]},true);
   let verified=null;try{verified=JSON.parse(r?.content?.[0]?.text)}catch{}
   if(!r||r.isError||verified?.conflicts!==0||verified?.items?.length!==1||!['recorded','duplicate'].includes(verified.items[0]?.status)){const code=safeStoredError(r);return await error(code,code==='ROLE_CONFLICT'||code==='ROLE_ASSIGNMENT_CONFLICT')}
  }
  await B.prepare("UPDATE task_sync_outbox SET state='role_applied',last_error=NULL,updated_at=? WHERE owner_id=? AND source_room_key=? AND event_id=? AND state='pending'").bind(now(),...args).run();
  // Final timeline + explicit parent task state + outbox completion atomically.
  const ops=[];
  if(x.task)ops.push(B.prepare('UPDATE tasks SET title=?,state=?,summary=?,updated_at=? WHERE id=? AND updated_at<?').bind(x.task.title,x.task.state,x.task.summary,x.observed_at,x.task_id,x.observed_at));
  // Association-only reports are new communication events, not another
  // completion, failure or reopening of an already recorded work lifecycle.
  const eventArgs=[id,x.task_id,x.observed_at,x.chat_message?.work_ref?'update':phaseKinds[x.phase],x.title,x.summary];
  if(x.task)ops.push(B.prepare('INSERT INTO events(id,task_id,occurred_at,kind,title,detail,link) SELECT ?,?,?,?,?,?,NULL WHERE NOT EXISTS(SELECT 1 FROM tasks WHERE id=? AND updated_at=? AND (title<>? OR state<>? OR summary<>?)) ON CONFLICT DO NOTHING').bind(...eventArgs,x.task_id,x.observed_at,x.task.title,x.task.state,x.task.summary));
  else if(x.chat_message?.work_ref)ops.push(B.prepare('INSERT INTO events(id,task_id,occurred_at,kind,title,detail,link) SELECT ?,?,?,?,?,?,NULL WHERE '+chatRefCondition+' ON CONFLICT DO NOTHING').bind(...eventArgs,...chatRefKeys(s,x)));
  else ops.push(B.prepare('INSERT INTO events(id,task_id,occurred_at,kind,title,detail,link) VALUES(?,?,?,?,?,?,NULL) ON CONFLICT DO NOTHING').bind(...eventArgs));
  if(x.chat_message){
   const body=x.chat_message.body_parts.join(''),bodyHash=await taskChatBodyHash(body);
   const direction=x.chat_message.kind,association=x.work??x.chat_message.work_ref,role=direction==='coordination'?'jarvis':association.role_key;
   // A concurrent retry of an already applied event writes nothing. A
   // conflicting pre-existing chat row is not ignored: its unique constraint
   // aborts the whole final batch, retaining exact outbox evidence for repair.
   ops.push(B.prepare(`INSERT INTO task_chat_messages(owner_id,source_room_key,event_id,role_key,task_id,work_id,direction,observed_at,body_text,body_sha256,visibility)
    SELECT ?,?,?,?,?,?,?,?,?,?,'owner_task_chat'
    WHERE EXISTS(SELECT 1 FROM task_sync_outbox WHERE owner_id=? AND source_room_key=? AND event_id=? AND state='role_applied' AND payload_hash=?)
     AND EXISTS(SELECT 1 FROM events WHERE id=? AND task_id=? AND occurred_at=? AND kind=? AND title=? AND detail=?)${x.chat_message.work_ref?' AND '+chatRefCondition:''}`)
    .bind(...args,role,x.task_id,association?.work_id??null,direction,x.observed_at,body,bodyHash,...args,row.payload_hash,...eventArgs,...(x.chat_message.work_ref?chatRefKeys(s,x):[])));
   ops.push(B.prepare("INSERT INTO metadata(key,value) SELECT 'synced_at',? WHERE EXISTS(SELECT 1 FROM task_sync_outbox WHERE owner_id=? AND source_room_key=? AND event_id=? AND state='role_applied' AND payload_hash=?) AND EXISTS(SELECT 1 FROM task_chat_messages WHERE owner_id=? AND source_room_key=? AND event_id=? AND body_sha256=?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(now(),...args,row.payload_hash,...args,bodyHash));
   ops.push(B.prepare(`UPDATE task_sync_outbox SET state='applied',last_error=NULL,updated_at=?
    WHERE owner_id=? AND source_room_key=? AND event_id=? AND state='role_applied' AND payload_hash=?
    AND EXISTS(SELECT 1 FROM task_chat_messages WHERE owner_id=? AND source_room_key=? AND event_id=? AND body_sha256=?)`)
    .bind(now(),...args,row.payload_hash,...args,bodyHash));
  }else{
   ops.push(B.prepare("INSERT INTO metadata(key,value) VALUES('synced_at',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(now()));
   ops.push(B.prepare("UPDATE task_sync_outbox SET state='applied',last_error=NULL,updated_at=? WHERE owner_id=? AND source_room_key=? AND event_id=? AND state='role_applied' AND EXISTS(SELECT 1 FROM events WHERE id=?)").bind(now(),...args,id));
  }
  const result=await B.batch(ops);
  const done=await B.prepare('SELECT state FROM task_sync_outbox WHERE owner_id=? AND source_room_key=? AND event_id=?').bind(...args).first();
  if(done?.state!=='applied')return await error('TASK_TIMESTAMP_CONFLICT',true);
  return {id,status:Number(result.at(-1)?.meta?.changes||0)>0?'recorded':'duplicate'};
 }catch{return await error('WRITE_RETRY_REQUIRED')}
}
const obj=(properties,required=[])=>({type:'object',properties,required,additionalProperties:false});
const string={type:'string'};
const legacyEventSchema=obj({source_ref:string,observed_at:string,confirmed:{const:true},task_id:string,phase:{enum:Object.keys(phaseKinds)},title:string,summary:string,task:obj({title:string,state:{enum:taskStates},summary:string},['title','state','summary']),work:obj({work_id:string,role_key:{enum:roleNames},dynamic_role:string,assign_task:{type:'boolean'},valid_until:string,execution_config:{type:'object'},execution_config_unchanged:{const:true},completion_notice:{type:'object'}},['work_id','role_key','dynamic_role'])},['source_ref','observed_at','confirmed','task_id','phase','title','summary']);
const chatSchema=obj({
 kind:{enum:['dispatch','report','coordination'],description:'Explicitly viewable task excerpt from an actual sent instruction, received reply, or own JARVIS coordination. Never silent transcript or private reasoning.'},
 body_parts:{type:'array',minItems:1,maxItems:16,items:{type:'string',minLength:1,maxLength:16384},description:'Original UTF-8 text chunks, up to 16 KiB each / 256 KiB total per message and 512 KiB per batch. Joined unchanged without separators.'},
 confirmed_user_visible:{const:true},
 work_ref:{...obj({role_key:{enum:roleNames.filter(r=>r!=='jarvis')},work_id:string},['role_key','work_id']),description:'For independently received report only: verified existing same owner/room/task/role work, including closed work. Mutually exclusive with work and task state updates. Does not change role state.'}
},['kind','body_parts','confirmed_user_visible']);
const chatEventSchema={...legacyEventSchema,properties:{...legacyEventSchema.properties,project_id:{enum:['project-1','project-2','project-3','project-4'],description:'Explicit stable project: Project 1, Project 2, Project 3, Project 4. Never infer old membership or change an existing category.'},project_assign_current:{const:true,description:'Explicit root category declaration for a current active task only, as a genuine progress event without work/task state changes. No historical backfill.'},work_state_only:{enum:['observed_state','lease_renewal'],description:'Only for a verified state change or lease renewal of existing work without any actual communication. Never label a sent or received message as state-only.'},chat_message:chatSchema}};
export const taskSyncTools=[
 {name:'sync_task_events',description:'Root-confirmed task boundary events only. One batch updates existing task timeline and actual role work. No automatic agent discovery, native Activity or approval. Each event has stable source_ref and actual observed_at; reuse exact event on retry. Parent task state only if separately confirmed; individual role completion never implies parent completion.',inputSchema:obj({events:{type:'array',minItems:1,maxItems:20,items:legacyEventSchema}},['events'])},
 {name:'retry_task_events',description:'Retry durable confirmed pending task event steps only, in observation order. No new agent state inference. Conflicts require root investigation.',inputSchema:obj({limit:{type:'integer',minimum:1,maximum:20}})},
 {name:'read_task_sync',description:'Read private outbox counts and recent pending/conflicting IDs with safe error codes. This is not a task or agent lifecycle discovery interface.',inputSchema:obj({limit:{type:'integer',minimum:1,maximum:20}})}
];
export function taskSyncToolsFor(env){
 // Keep the optional descriptor stable on the compatible Worker before
 // activation, so the connected MCP client can refresh without writes.
 return taskSyncTools.map(t=>t.name!=='sync_task_events'?t:{...t,
  description:t.description+' New tasks require project_id when project categories are enabled. For actual delegated work, include the real sent dispatch or received report in chat_message with the same event. Without a message, only verified non-communication updates of existing work may use work_state_only. Success for a message includes chat_receipt. Use the exact original timestamp and payload on retry. Writes with chat_message are unavailable until the private Chat feature is enabled. Exclude secrets, private reasoning, system text, health and internal logs.',
  inputSchema:obj({events:{type:'array',minItems:1,maxItems:20,items:chatEventSchema}},['events'])
 });
}
export async function invokeTaskSyncTool(req,env,name,args={}){
 if(!taskSyncTools.some(t=>t.name===name))return null;
 try{
  const s=scope(req,env,name!=='read_task_sync'),B=env.DB,keys=[s.owner,s.room];
  if(name==='sync_task_events'){
   requireSync(only(args,['events'])&&Array.isArray(args.events)&&args.events.length>0&&args.events.length<=20,'INVALID_BATCH');
   const events=args.events.map(normalize).sort((a,b)=>a.observed_at.localeCompare(b.observed_at)),items=[];
   const messages=events.filter(x=>x.chat_message);
   if(messages.length){
    requireSync(taskChatEnabled(env),'TASK_CHAT_DISABLED');
    requireSync(messages.reduce((size,x)=>size+tsEncoder.encode(x.chat_message.body_parts.join('')).length,0)<=chatBatchMax,'CHAT_BATCH_TOO_LARGE');
    // Check the complete batch before queuing any body. An unverified work
    // reference has no authority to associate a message with another role.
    for(const x of messages)if(x.chat_message.work_ref)requireSync(await verifiedChatRef(B,s,x),'INVALID_CHAT_WORK_REFERENCE');
   }
   if(env.STARK_TASK_PROJECTS_ENABLED==='1'||events.some(x=>x.project_id))await projectPreflight(B,s,events);
   if(taskChatEnabled(env)&&env.STARK_CHAT_BOUNDARY_REQUIRED!=='0')for(const x of events)await requireRoleBody(B,s,x);
   for(const x of events){const row=await queue(B,s,x);items.push(await withChatReceipt(B,s,x,row.status?row:await processRow(req,env,s,row)))}
   return {...reply({items,recorded:items.filter(i=>i.status==='recorded').length,duplicate:items.filter(i=>i.status==='duplicate').length,pending:items.filter(i=>i.status==='pending').length,conflicts:items.filter(i=>i.status==='conflict').length}),...(items.some(i=>['pending','conflict'].includes(i.status))?{isError:true}:{})};
  }
  requireSync(only(args,['limit'])&&(args.limit===undefined||Number.isInteger(args.limit)&&args.limit>=1&&args.limit<=20),'INVALID_LIMIT');
  const limit=args.limit??20;
  if(name==='retry_task_events'){
   // During a feature rollback keep the exact pending chat payloads; the
   // remaining legacy events must still drain normally.
   const compatible=(taskChatEnabled(env)?'':" AND json_type(payload_json,'$.chat_message') IS NULL")+(env.LOCAL_AGENT_REQUESTS_ENABLED==='1'?" AND json_extract(payload_json,'$.source_ref') NOT LIKE 'local-request-receipt:%'":"");
   const q=await B.prepare("SELECT * FROM task_sync_outbox WHERE owner_id=? AND source_room_key=? AND state IN ('pending','role_applied')"+compatible+" ORDER BY observed_at,event_id LIMIT ?").bind(...keys,limit).all(),items=[];
   for(const row of q.results||[]){const item=await processRow(req,env,s,row);items.push(['recorded','duplicate'].includes(item.status)?await withChatReceipt(B,s,JSON.parse(row.payload_json),item):item)}
   return {...reply({items}),...(items.some(i=>['pending','conflict'].includes(i.status))?{isError:true}:{})};
  }
  const count=await B.prepare('SELECT state,COUNT(*) AS count FROM task_sync_outbox WHERE owner_id=? AND source_room_key=? GROUP BY state').bind(...keys).all();
  const q=await B.prepare("SELECT event_id,state,observed_at,attempts,last_error,updated_at FROM task_sync_outbox WHERE owner_id=? AND source_room_key=? AND state<>'applied' ORDER BY observed_at,event_id LIMIT ?").bind(...keys,limit).all();
  return reply({counts:Object.fromEntries((count.results||[]).map(x=>[x.state,x.count])),issues:q.results||[]});
 }catch(e){return {...reply({error:e instanceof SyncError?e.code:'TASK_SYNC_UNAVAILABLE'}),isError:true}}
}
