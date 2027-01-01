import {resolveWorkspaceIdentity,readConfiguredTaskRoles,legacyRoleAssignments} from './workspace-adapter.js';
// Explicit logical-role assignments, never fabricated live agents. All private
// health data is isolated from legacy progress/report/history endpoints.
const fixedNames=Object.freeze({jarvis:null,captain:null,peter:null,banner:null,hawkeye:null,widow:null,reed:null});
const legacyRoles=legacyRoleAssignments;
const keys=Object.keys(fixedNames),states=['working','waiting','error','complete','cancelled'];
const executionSelections=['explicit','inherited','unknown'],executionEfforts=['none','minimal','low','medium','high','xhigh','max','ultra'];
function normalizeExecutionConfig(x,state){
 only(x,['source_kind','confirmed','model_name','model_selection','reasoning_effort','assigned_model_selection','assigned_model_name','assigned_reasoning_effort']);
 if(state!=='working'||x.source_kind!=='confirmed_dispatch'||x.confirmed!==true||!executionSelections.includes(x.model_selection))fail('UNVERIFIED_EXECUTION_CONFIG',422);
 const name=x.model_name??null,effort=x.reasoning_effort??null;
 // Only actual model identifiers, not provider URLs, raw configuration, secrets or prompts.
 if(name!==null&&(typeof name!=='string'||name.length>100||!/^[A-Za-z0-9][A-Za-z0-9_.:-]*$/.test(name)||sensitive.test(name)||/^(?:sk-|ghp_|gho_|github_pat_|bearer[._:-])/i.test(name)))fail('INVALID_EXECUTION_MODEL',422);
 if(effort!==null&&!executionEfforts.includes(effort))fail('INVALID_REASONING_EFFORT',422);
 const record={source_kind:'confirmed_dispatch',model_name:name,model_selection:x.model_selection,reasoning_effort:effort};
 if(['assigned_model_selection','assigned_model_name','assigned_reasoning_effort'].some(k=>own(x,k))){
  const selection=x.assigned_model_selection,model=x.assigned_model_name??null,assignedEffort=x.assigned_reasoning_effort??null;
  if(!executionSelections.includes(selection)||selection==='explicit'&&!model||selection!=='explicit'&&model!==null||model!==null&&(typeof model!=='string'||model.length>100||!/^[A-Za-z0-9][A-Za-z0-9_.:-]*$/.test(model)||sensitive.test(model)||/^(?:sk-|ghp_|gho_|github_pat_|bearer[._:-])/i.test(model))||assignedEffort!==null&&!executionEfforts.includes(assignedEffort))fail('INVALID_DISPATCH_PLAN',422);
  record.assignment={model_selection:selection,model_name:model,reasoning_effort:assignedEffort};
 }
 return record;
}
// Separately recorded root-selected model/effort at dispatch time. This is
// not evidence that the hosting platform returned the requested model.
function readDispatchPlan(value){
 if(!value)return null;try{const x=JSON.parse(value);if(!x||!executionSelections.includes(x.model_selection)||x.model_selection==='explicit'&&typeof x.model_name!=='string'||x.model_selection!=='explicit'&&x.model_name!=null||x.model_name!=null&&(x.model_name.length>100||!(/^[A-Za-z0-9][A-Za-z0-9_.:-]*$/.test(x.model_name))||sensitive.test(x.model_name))||x.reasoning_effort!=null&&!executionEfforts.includes(x.reasoning_effort))return null;return {model_selection:x.model_selection,model_name:x.model_name??null,reasoning_effort:x.reasoning_effort??null}}catch{return null}
}
function assignedPublic(value){const x=readDispatchPlan(value);return x?{assigned_config_verified:true,assigned_model_selection:x.model_selection,assigned_model_name:x.model_name,assigned_reasoning_effort:x.reasoning_effort}:{}}
const enc=new TextEncoder(),dec=new TextDecoder();
const own=(o,k)=>o!=null&&Object.hasOwn(o,k);
const plain=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
class RoleError extends Error{constructor(code,status){super(code);this.code=code;this.status=status}}
const fail=(c,s)=>{throw new RoleError(c,s)};
const err=e=>e instanceof RoleError?{error:e.code,status:e.status}:{error:'ROLE_SERVICE_UNAVAILABLE',status:503};
const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'content-type':'application/json;charset=utf-8','cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}});
export const roleWorkActive=env=>env.STARK_ROLE_WORK_ENABLED==='1'&&env.STARK_RELEASE_UI==='1'&&env.SCENE_STAGE_ENABLED!=='1'&&env.SCENE_UPGRADE_STAGE!=='1'&&env.SCENE_V9_STAGE!=='1'&&env.SCENE_V10_STAGE!=='1';
function scope(req,env){
 if(!roleWorkActive(env))fail('NOT_FOUND',404);
 const {owner,sceneOwner,room,identity:id}=resolveWorkspaceIdentity(req,env);
 if(typeof owner!=='string'||!owner||owner!==sceneOwner||!validId(room,180))fail('OWNER_SCOPE_NOT_CONFIGURED',503);
 if(!id)fail('UNAUTHENTICATED',401);if(id!==owner)fail('FORBIDDEN',403);
 return {owner,room};
}
function authorizeMcp(req,write){
 const origin=req.headers.get('origin');
 if(req.headers.get('sec-fetch-site')==='cross-site'||origin&&origin!==new URL(req.url).origin)fail('FORBIDDEN_ORIGIN',403);
 if(write&&(origin||['sec-fetch-site','sec-fetch-mode','sec-fetch-dest'].some(x=>req.headers.has(x))))fail('BROWSER_WRITE_FORBIDDEN',403);
}
const validId=(v,n=80)=>typeof v==='string'&&v.length<=n&&/^[A-Za-z0-9_-]+$/.test(v);
const sourceRef=v=>typeof v==='string'&&v.length<=250&&/^[A-Za-z0-9._~:-]+$/.test(v);
const roleKey=v=>typeof v==='string'&&own(fixedNames,v);
const terminal=v=>v==='complete'||v==='cancelled';
const sensitive=/(?:-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----|\bsk-(?:proj-)?[A-Za-z0-9_-]{19,}\b|\b(?:ghp|gho|github_pat)_[A-Za-z0-9_]{20,}\b|\bAuthorization\s*:\s*Bearer\s+[A-Za-z0-9_.-]{12,}|\b(?:api[_-]?key|client[_-]?secret|password)\s*[:=]\s*["']?[A-Za-z0-9_\-.]{16,}|[?&](?:X-Amz-Signature|X-Goog-Signature|access_token|signature|sig|token)=|sandbox:\/|\/home\/agent\/\.codex\/sessions\/)/i;
function str(v,n){if(typeof v!=='string'||!v.trim()||enc.encode(v).length>n||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(v)||sensitive.test(v))fail('INVALID_TEXT',422);return v;}
function only(o,list){if(!plain(o)||Object.keys(o).some(k=>!list.includes(k)))fail('INVALID_FIELDS',422)}
function utc(v){
 if(typeof v!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(v))fail('INVALID_TIME',422);
 const d=new Date(v);if(!Number.isFinite(+d)||d.toISOString()!==(v.length===20?v.slice(0,-1)+'.000Z':v))fail('INVALID_TIME',422);return d.toISOString();
}
const futureOk=(v,now)=>Date.parse(v)<=Date.parse(now)+120000;
const dateOnly=v=>{if(v==null)return null;if(typeof v!=='string'||!/^\d{4}-\d\d-\d\d$/.test(v))fail('INVALID_DATE',422);const d=new Date(v+'T00:00:00.000Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==v)fail('INVALID_DATE',422);return v};
async function hash(v){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(JSON.stringify(v)))),x=>x.toString(16).padStart(2,'0')).join('')}
function configRoles(env){
 try{return readConfiguredTaskRoles(env)}catch{fail('OWNER_SCOPE_NOT_CONFIGURED',503)}
}
function canonicalAssignments(env,stored,tasks){
 const rows=stored.results||[],byId=new Map(rows.map(r=>[r.task_id,r])),cfg=configRoles(env);
 const out=[];
 for(const t of tasks.results||[]){
  const prior=own(legacyRoles,t.id)?legacyRoles[t.id]:null,configured=own(cfg,t.id)&&roleKey(cfg[t.id])?cfg[t.id]:null,confirmed=byId.get(t.id);
  // Preserve prior role IDs; no inference from current task titles.
  if(prior||configured)out.push({task_id:t.id,role_key:prior||configured,dynamic_role:confirmed?.dynamic_role??null,assigned_at:confirmed?.assigned_at??null});
  else if(confirmed)out.push(confirmed);
 }
 return out;
}
// Original report module stays byte-identical; only genuinely assigned *new*
// tasks receive the server-persisted mapping. Current historical reports unchanged.
export async function roleReportEnv(req,env){
 if(!roleWorkActive(env))return env;
 const s=scope(req,env),cfg=configRoles(env),stored=await env.DB.prepare('SELECT task_id,role_key FROM role_task_assignments WHERE owner_id=? AND source_room_key=?').bind(s.owner,s.room).all();
 const extra=Object.fromEntries((stored.results||[]).filter(x=>!own(legacyRoles,x.task_id)&&roleKey(x.role_key)).map(x=>[x.task_id,x.role_key]));
 return {...env,REPORTS_TASK_ROLES_JSON:JSON.stringify({...extra,...cfg})};
}
function normalizeCompletionNotice(n,role,state,task){
 only(n,['confirmed_user_visible','title','summary','overall_project_complete']);
 if(state!=='complete'||n.confirmed_user_visible!==true||role==='jarvis'&&(n.overall_project_complete!==true||!task)||role!=='jarvis'&&n.overall_project_complete===true)fail('UNVERIFIED_COMPLETION_NOTICE',422);
 if(n.overall_project_complete!==undefined&&typeof n.overall_project_complete!=='boolean')fail('INVALID_COMPLETION_NOTICE',422);
 return {title:str(n.title,240),summary:str(n.summary,1000),overall_project_complete:role==='jarvis'};
}
async function normalizeWork(x,s,env,now){
 only(x,['source_kind','source_ref','source_room_key','work_id','role_key','task_id','assign_task','dynamic_role','summary','state','observed_at','valid_until','confirmed','execution_config','execution_config_unchanged','completion_notice']);
 if(x.source_kind!=='confirmed_root_work'||x.confirmed!==true||x.source_room_key!==s.room||!sourceRef(x.source_ref))fail('UNVERIFIED_WORK',422);
 if(!validId(x.work_id,120)||!roleKey(x.role_key)||!states.includes(x.state)||x.task_id!=null&&!validId(x.task_id)||x.assign_task!==undefined&&typeof x.assign_task!=='boolean')fail('INVALID_WORK',422);
 const observed=utc(x.observed_at);if(!futureOk(observed,now))fail('INVALID_TIME',422);
 const assigned=Boolean(x.assign_task),task=x.task_id??null;
 if(task!==null&&!(await env.DB.prepare('SELECT id FROM tasks WHERE id=?').bind(task).first()))fail('TASK_NOT_FOUND',422);
 if(assigned&&!task)fail('INVALID_TASK',422);
 const cfg=configRoles(env);
 if(assigned&&(own(legacyRoles,task)&&legacyRoles[task]!==x.role_key||own(cfg,task)&&cfg[task]!==x.role_key))fail('ROLE_ASSIGNMENT_CONFLICT',409);
 const dynamic=str(x.dynamic_role,240),summary=str(x.summary,2400);
 let valid=null;
 if(x.state==='working'||x.state==='waiting'){
  const max=x.state==='working'?2*3600000:24*3600000;
  valid=x.valid_until==null?new Date(Date.parse(observed)+(x.state==='working'?3600000:4*3600000)).toISOString():utc(x.valid_until);
  if(Date.parse(valid)<=Date.parse(observed)||Date.parse(valid)>Date.parse(observed)+max)fail('INVALID_VALID_UNTIL',422);
 }else if(x.valid_until!=null)fail('INVALID_VALID_UNTIL',422);
 const record={id:x.work_id,role:x.role_key,task,assigned,dynamic,summary,state:x.state,observed,valid,ref:x.source_ref};
 // Preserve historical canonical evidence hashes when legacy callers omit config.
 // An explicitly confirmed config belongs to this precise observation/version only.
 if(own(x,'execution_config'))record.config=normalizeExecutionConfig(x.execution_config,x.state);
 if(own(x,'execution_config_unchanged')){if(x.execution_config_unchanged!==true||x.state!=='working'||own(x,'execution_config'))fail('INVALID_CONFIG_CONTINUATION',422);record.config_unchanged=true}
 if(own(x,'completion_notice'))record.notice=normalizeCompletionNotice(x.completion_notice,x.role_key,x.state,task);
 return {...record,hash:await hash(record)};
}
async function syncWork(req,env,args,fromTaskEvent=false){
 const s=scope(req,env);authorizeMcp(req,true);only(args,['updates','roster_checkpoint']);
 const updates=args.updates??[];
 if(!Array.isArray(updates)||updates.length>30||(!updates.length&&!args.roster_checkpoint))fail('INVALID_BATCH',422);
 const now=new Date().toISOString(),r=await Promise.all(updates.map(x=>normalizeWork(x,s,env,now)));
 let checkpoint=null;
 if(args.roster_checkpoint!==undefined){
  const x=args.roster_checkpoint;only(x,['source_kind','source_room_key','source_ref','observed_at','confirmed_complete']);
  if(x.source_kind!=='confirmed_root_roster'||x.confirmed_complete!==true||x.source_room_key!==s.room||!sourceRef(x.source_ref))fail('UNVERIFIED_ROSTER',422);
  const at=utc(x.observed_at);if(!futureOk(at,now))fail('INVALID_TIME',422);checkpoint={at,ref:x.source_ref};
 }
 const B=env.DB,items=[];
 // One atomic D1 batch per current-work transition, including idempotent update
 // evidence. Earlier successful items are safe to replay if later ones conflict.
 for(const x of r){
  const scopeArgs=[s.owner,s.room,x.id],map=[s.owner,s.room,x.task];
  const [old,oldEvidence,oldMap]=await B.batch([
   B.prepare("SELECT w.role_key,w.task_id,w.state,w.observed_at,w.evidence_hash,c.model_name,c.model_selection,CASE WHEN m.value='ultra' THEN 'ultra' ELSE c.reasoning_effort END AS reasoning_effort,c.observed_at AS config_observed_at,p.value AS assigned_plan_json FROM role_work w LEFT JOIN role_execution_config c ON c.owner_id=w.owner_id AND c.source_room_key=w.source_room_key AND c.work_id=w.id AND c.evidence_hash=w.evidence_hash LEFT JOIN metadata m ON m.key='stark-role-effort-v1:'||json_array(w.owner_id,w.source_room_key,w.id,w.evidence_hash) LEFT JOIN metadata p ON p.key='stark-role-dispatch-plan-v1:'||json_array(w.owner_id,w.source_room_key,w.id,w.evidence_hash) WHERE w.owner_id=? AND w.source_room_key=? AND w.id=?").bind(...scopeArgs),
   B.prepare('SELECT 1 AS present FROM role_work_updates WHERE owner_id=? AND source_room_key=? AND work_id=? AND evidence_hash=?').bind(...scopeArgs,x.hash),
   B.prepare('SELECT role_key FROM role_task_assignments WHERE owner_id=? AND source_room_key=? AND task_id=?').bind(...map)
  ]);
  if(oldEvidence.results?.length){
   if(x.notice){const priorNotice=await B.prepare("SELECT id FROM role_notices WHERE owner_id=? AND source_room_key=? AND work_id=? AND kind='completion'").bind(...scopeArgs).first();items.push({id:x.id,status:'duplicate',notice_id:priorNotice?.id??null,notice_status:priorNotice?'duplicate':'skipped_no_prior'});}
   else items.push({id:x.id,status:'duplicate'});
   continue
  }
  if(!fromTaskEvent&&env.STARK_TASK_CHAT_ENABLED==='1'&&env.STARK_TASK_SYNC_ENABLED==='1'&&env.STARK_CHAT_BOUNDARY_REQUIRED!=='0'&&x.task&&x.role!=='jarvis')fail('USE_TASK_EVENT_FOR_ROLE_WORK',422);
  const prior=old.results?.[0],mapped=oldMap.results?.[0];
  if((x.assigned&&mapped&&mapped.role_key!==x.role)||prior&&(prior.role_key!==x.role||prior.task_id!==x.task||terminal(prior.state)||prior.observed_at>=x.observed)){
   items.push({id:x.id,status:'conflict'});continue;
  }
  if(x.config_unchanged&&(!prior||prior.state!=='working'||!prior.config_observed_at)){items.push({id:x.id,status:'conflict'});continue}
  const config=x.config??(x.config_unchanged?{model_name:prior.model_name,model_selection:prior.model_selection,reasoning_effort:prior.reasoning_effort,assignment:readDispatchPlan(prior.assigned_plan_json)}:null),configAt=x.config_unchanged?prior.config_observed_at:x.observed;
  let stmts=[];
  if(x.assigned){
   // Mapping creation is conditional on the same current record CAS; immutable
   // canonical task ownership cannot be stolen by another role or retry.
   stmts.push(B.prepare(`INSERT INTO role_task_assignments(owner_id,source_room_key,task_id,role_key,dynamic_role,assigned_at,source_ref)
    SELECT ?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM role_work WHERE owner_id=? AND source_room_key=? AND id=?)
      OR EXISTS(SELECT 1 FROM role_work WHERE owner_id=? AND source_room_key=? AND id=? AND role_key=? AND task_id IS ? AND state NOT IN ('complete','cancelled') AND observed_at<?)
    ON CONFLICT DO NOTHING`).bind(...map,x.role,x.dynamic,x.observed,x.ref,...scopeArgs,...scopeArgs,x.role,x.task,x.observed));
  }
  stmts.push(B.prepare(`INSERT INTO role_work(owner_id,source_room_key,id,task_id,role_key,dynamic_role,summary,state,started_at,observed_at,valid_until,closed_at,source_ref,evidence_hash)
   SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE ?=0 OR EXISTS(SELECT 1 FROM role_task_assignments WHERE owner_id=? AND source_room_key=? AND task_id=? AND role_key=?)
   ON CONFLICT(owner_id,source_room_key,id) DO UPDATE SET dynamic_role=excluded.dynamic_role,summary=excluded.summary,state=excluded.state,observed_at=excluded.observed_at,valid_until=excluded.valid_until,closed_at=excluded.closed_at,source_ref=excluded.source_ref,evidence_hash=excluded.evidence_hash
   WHERE role_work.role_key=excluded.role_key AND role_work.task_id IS excluded.task_id AND role_work.state NOT IN ('complete','cancelled') AND excluded.observed_at>role_work.observed_at AND (?=0 OR role_work.evidence_hash=?)`)
   .bind(...scopeArgs,x.task,x.role,x.dynamic,x.summary,x.state,x.observed,x.observed,x.valid,terminal(x.state)?x.observed:null,x.ref,x.hash,x.assigned?1:0,...map,x.role,x.config_unchanged?1:0,prior?.evidence_hash??null));
  const evidenceIndex=stmts.length;
  stmts.push(B.prepare(`INSERT INTO role_work_updates(owner_id,source_room_key,work_id,evidence_hash,observed_at,state,source_ref)
   SELECT ?,?,?,?,?,?,? FROM role_work WHERE owner_id=? AND source_room_key=? AND id=? AND evidence_hash=? ON CONFLICT DO NOTHING`).bind(...scopeArgs,x.hash,x.observed,x.state,x.ref,...scopeArgs,x.hash));
  if(config){
   // Conditional on the SAME work observation accepted by the CAS above.
   // Work, evidence and config commit or roll back together. A stale/racing
   // dispatch cannot attach a config to somebody else's or a newer work event.
   stmts.push(B.prepare(`INSERT INTO role_execution_config(owner_id,source_room_key,work_id,evidence_hash,model_name,model_selection,reasoning_effort,observed_at)
    SELECT ?,?,?,?,?,?,?,? FROM role_work w
    WHERE w.owner_id=? AND w.source_room_key=? AND w.id=? AND w.evidence_hash=? AND w.state='working'
      AND EXISTS(SELECT 1 FROM role_work_updates u WHERE u.owner_id=w.owner_id AND u.source_room_key=w.source_room_key AND u.work_id=w.id AND u.evidence_hash=w.evidence_hash)
    ON CONFLICT DO NOTHING`).bind(...scopeArgs,x.hash,config.model_name,config.model_selection,config.reasoning_effort==='ultra'?null:config.reasoning_effort,configAt,...scopeArgs,x.hash));
   // The historical config table's CHECK ends at max. Store a namespaced extension only for ultra; the exact-scope/evidence join preserves backwards compatibility without table migration.
   if(config.reasoning_effort==='ultra')stmts.push(B.prepare(`INSERT INTO metadata(key,value) SELECT 'stark-role-effort-v1:'||json_array(owner_id,source_room_key,work_id,evidence_hash),'ultra' FROM role_execution_config WHERE owner_id=? AND source_room_key=? AND work_id=? AND evidence_hash=? ON CONFLICT DO NOTHING`).bind(...scopeArgs,x.hash));
   if(config.assignment)stmts.push(B.prepare(`INSERT INTO metadata(key,value) SELECT 'stark-role-dispatch-plan-v1:'||json_array(owner_id,source_room_key,work_id,evidence_hash),? FROM role_execution_config WHERE owner_id=? AND source_room_key=? AND work_id=? AND evidence_hash=? ON CONFLICT DO NOTHING`).bind(JSON.stringify(config.assignment),...scopeArgs,x.hash));
  }
  let noticeIndex=-1,noticeId=null;
  // Never turn a terminal-only historical import into a live popup. The root
  // must explicitly attest a short user-visible summary on a real transition.
  if(x.notice&&prior&&!terminal(prior.state)){
   noticeId=await hash(['role_notice_completion',s.owner,s.room,x.id]);noticeIndex=stmts.length;
   stmts.push(B.prepare(`INSERT INTO role_notices(owner_id,source_room_key,id,role_key,kind,work_id,task_id,title,summary,occurred_at,created_at,evidence_hash)
    SELECT ?,?,?,?,'completion',?,?,?,?,?,?,? FROM role_work w
    WHERE w.owner_id=? AND w.source_room_key=? AND w.id=? AND w.evidence_hash=? AND w.state='complete'
     AND EXISTS(SELECT 1 FROM role_work_updates u WHERE u.owner_id=w.owner_id AND u.source_room_key=w.source_room_key AND u.work_id=w.id AND u.evidence_hash=w.evidence_hash)
    ON CONFLICT DO NOTHING`).bind(s.owner,s.room,noticeId,x.role,x.id,x.task,x.notice.title,x.notice.summary,x.observed,now,x.hash,...scopeArgs,x.hash));
  }
  stmts.push(B.prepare('SELECT 1 AS present FROM role_work_updates WHERE owner_id=? AND source_room_key=? AND work_id=? AND evidence_hash=?').bind(...scopeArgs,x.hash));
  const out=await B.batch(stmts),present=out.at(-1).results?.length,added=Number(out[evidenceIndex].meta?.changes||0)>0;
  const item={id:x.id,status:present?(added?'recorded':'duplicate'):'conflict'};
  if(x.notice){item.notice_status=!present?'conflict':noticeIndex<0?'skipped_no_prior':Number(out[noticeIndex].meta?.changes||0)>0?'recorded':'duplicate';item.notice_id=present&&noticeIndex>=0?noticeId:null}
  items.push(item);
 }
 if(checkpoint&&!items.some(i=>i.status==='conflict')){
  // A complete root roster checkpoint certifies this is an initialized logical
  // ledger, not that six persistent background agents exist or have heartbeats.
  await B.prepare(`INSERT INTO role_roster_checkpoint(owner_id,source_room_key,observed_at,source_ref) VALUES(?,?,?,?)
    ON CONFLICT(owner_id,source_room_key) DO UPDATE SET observed_at=excluded.observed_at,source_ref=excluded.source_ref WHERE excluded.observed_at>role_roster_checkpoint.observed_at`).bind(s.owner,s.room,checkpoint.at,checkpoint.ref).run();
 }
 return {recorded:items.filter(i=>i.status==='recorded').length,duplicates:items.filter(i=>i.status==='duplicate').length,conflicts:items.filter(i=>i.status==='conflict').length,items,roster_checkpoint:items.some(i=>i.status==='conflict')?null:checkpoint?.at??null};
}
async function readRoles(req,env,{semanticStatus=false,includeHealth=false}={}){
 const s=scope(req,env),now=new Date().toISOString(),B=env.DB,a=[s.owner,s.room];
 // One transactional D1 round trip: consistent assignment/work state.
 const [assigned,tasks,...work]=await B.batch([
  B.prepare('SELECT task_id,role_key,dynamic_role,assigned_at FROM role_task_assignments WHERE owner_id=? AND source_room_key=? ORDER BY task_id').bind(...a),
  B.prepare('SELECT id,title FROM tasks ORDER BY id'),
  B.prepare("SELECT w.id,w.task_id,w.role_key,w.dynamic_role,w.summary,w.state,w.observed_at,w.valid_until,c.model_name,c.model_selection,CASE WHEN m.value='ultra' THEN 'ultra' ELSE c.reasoning_effort END AS reasoning_effort,c.observed_at AS config_observed_at,p.value AS assigned_plan_json FROM role_work w LEFT JOIN role_execution_config c ON c.owner_id=w.owner_id AND c.source_room_key=w.source_room_key AND c.work_id=w.id AND c.evidence_hash=w.evidence_hash LEFT JOIN metadata m ON m.key='stark-role-effort-v1:'||json_array(w.owner_id,w.source_room_key,w.id,w.evidence_hash) LEFT JOIN metadata p ON p.key='stark-role-dispatch-plan-v1:'||json_array(w.owner_id,w.source_room_key,w.id,w.evidence_hash) WHERE w.owner_id=? AND w.source_room_key=? AND w.state NOT IN ('complete','cancelled') ORDER BY w.observed_at DESC,w.id DESC").bind(...a),
  // Accepted transition evidence is append-only. Its exact cumulative count
  // detects even a non-latest/backdated task update, not merely inserts or a
  // max timestamp. The primary key already indexes the scope/work prefix.
  B.prepare("SELECT w.role_key,COUNT(*) AS count,SUM(CASE WHEN w.state IN ('complete','cancelled') THEN 1 ELSE 0 END) AS closed_count,MAX(w.observed_at) AS last_at,SUM((SELECT COUNT(*) FROM role_work_updates u WHERE u.owner_id=w.owner_id AND u.source_room_key=w.source_room_key AND u.work_id=w.id)) AS history_revision FROM role_work w WHERE w.owner_id=? AND w.source_room_key=? GROUP BY w.role_key").bind(...a),
  includeHealth?B.prepare('SELECT COUNT(*) AS count,MAX(verified_at) AS last_at FROM role_health_records WHERE owner_id=? AND source_room_key=?').bind(...a):B.prepare('SELECT 0 AS count,NULL AS last_at'),
  B.prepare('SELECT observed_at FROM role_roster_checkpoint WHERE owner_id=? AND source_room_key=?').bind(...a),
  B.prepare("SELECT task_id,requested_at,title FROM review_requests WHERE owner_id=? AND source_room_key=? AND status='pending' AND (expires_at IS NULL OR expires_at>?) ORDER BY requested_at DESC").bind(...a,now)
 ]);
 const assignmentRows=canonicalAssignments(env,assigned,tasks);
 const [active,counts,health,checkpoint,pending]=work.map(x=>x.results||[]);
 const map=new Map(assignmentRows.map(x=>[x.task_id,x])),taskTitles=new Map((tasks.results||[]).map(x=>[x.id,x.title])),h=health[0]||{},certified=checkpoint[0]?.observed_at??null;
 const roles=keys.map(k=>{
  const open=active.filter(x=>x.role_key===k),count=counts.find(x=>x.role_key===k),review=pending.find(x=>map.get(x.task_id)?.role_key===k);
  const expired=open.filter(x=>x.valid_until&&x.valid_until<=now),stale=expired[0],error=open.find(x=>x.state==='error'),blocked=open.find(x=>x.state==='waiting'&&x.valid_until>now),working=open.find(x=>x.state==='working'&&x.valid_until>now);
  let effective='unknown',reason='unconfirmed_roster',label='状态待确认',chosen=null,asOf=certified;
  // An actually confirmed fault is red. An expired observation is not an error,
  // proof of active work, proof of idle, or proof of disconnection. A real pending
  // approval/wait must not disappear merely because another observation expired.
  if(error){effective='error';reason='confirmed_error';label='异常';chosen=error}
  else if(review){effective='waiting';reason='review_pending';label='待审批';chosen=open.find(x=>x.task_id===review.task_id)||null;asOf=review.requested_at}
  else if(blocked){effective='waiting';reason='confirmed_waiting';label='等待';chosen=blocked}
  else if(working){effective='working';reason='confirmed_working';label='正在工作';chosen=working}
  else if(stale){reason='stale_work';chosen=stale}
  else if(certified){effective='idle';reason='confirmed_idle';label='空闲';asOf=[certified,count?.last_at].filter(Boolean).sort().at(-1)||null}
  // HTTP's old four-value wire status is retained for immutable older UI clients;
  // new UI consumes effective_status/status_reason. The MCP read tool exposes the
  // true semantic status directly, so automation never interprets expiry as failure.
  const legacy=effective==='unknown'?'error':effective,status=semanticStatus?effective:legacy;
  // These entries describe individual verified live observations, not the
  // permanent role or available model catalog. A different fresh task may
  // continue even while a role's overall badge shows a blocking review/error.
  const current_executions=open.filter(x=>x.state==='working'&&x.valid_until>now).map(x=>({work_id:x.id,dynamic_role:x.dynamic_role,valid_until:x.valid_until,model_name:x.model_name??null,model_selection:x.model_selection??'unknown',reasoning_effort:x.reasoning_effort??null,observed_at:x.config_observed_at??null,source_kind:x.config_observed_at?'confirmed_dispatch':null,verified:!!x.config_observed_at,...(x.config_observed_at?assignedPublic(x.assigned_plan_json):{})}));
  // Report actual work records by their ledger role, not their task ownership.
  // For example, a contribution to a Jarvis-owned project remains Peter's own
  // work without moving the canonical task or creating a second task.
  const active_works=open.map(x=>{
   const effective=x.state==='error'?'error':x.valid_until&&x.valid_until>now?x.state:'unknown';
   return {work_id:x.id,task_id:x.task_id??null,task_title:taskTitles.get(x.task_id)??null,dynamic_role:x.dynamic_role,summary:x.summary,state:x.state,effective_status:effective,status_label:effective==='working'?'正在工作':effective==='waiting'?'等待':effective==='error'?'异常':'同步待确认',observed_at:x.observed_at,valid_until:x.valid_until??null};
  });
  return {role_key:k,active_works,current_executions,closed_work_count:Number(count?.closed_count||0),fixed_role:env.LOCAL_ROLE_SETTINGS?.[k]?.job||null,dynamic_role:chosen?.dynamic_role??(review?map.get(review.task_id)?.dynamic_role??review.title:null),status,legacy_status:legacy,effective_status:effective,status_reason:reason,status_label:semanticStatus&&effective==='unknown'?'同步待确认':label,status_as_of:chosen?.observed_at??asOf,status_valid_until:chosen?.valid_until??null,stale_work_count:expired.length,active_work_count:open.length,history_count:Number(count?.count||0),history_revision:Number(count?.history_revision||0),...(includeHealth?{health_record_count:k==='captain'?Number(h.count||0):0,health_revision:k==='captain'?Number(h.count||0):0}:{})}
 });
 return {role_status_contract:2,roles,assignments:assignmentRows,synced_at:[certified,h.last_at,...counts.map(x=>x.last_at)].filter(Boolean).sort().at(-1)||null};
}
const healthKinds=['diet','training','health','mixed'];
function nutrition(v){
 if(v==null)return null;
 only(v,['energy_kcal','protein_g','carbohydrate_g','fat_g','estimate_note']);
 const n={};for(const k of ['energy_kcal','protein_g','carbohydrate_g','fat_g']){
  if(!own(v,k))continue;const range=v[k];only(range,['min','max']);
  if(!Number.isFinite(range.min)||!Number.isFinite(range.max)||range.min<0||range.max<range.min||range.max>(k==='energy_kcal'?100000:10000))fail('INVALID_ESTIMATE',422);
  n[k]={min:range.min,max:range.max};
 }
 if(!Object.keys(n).length||!own(v,'estimate_note'))fail('INVALID_ESTIMATE',422);
 return {...n,estimate_note:str(v.estimate_note,500),estimated:true};
}
async function normalizeHealth(x,s,now){
 only(x,['source_kind','source_room_key','source_message_id','entry_key','record_kind','title','summary','recorded_at','occurred_on','verified_at','verified_from_user_message','nutrition_estimate']);
 if(x.source_kind!=='user_reported_health'||x.verified_from_user_message!==true||x.source_room_key!==s.room||!validId(x.source_message_id,180))fail('UNVERIFIED_HEALTH_SOURCE',422);
 const entry=x.entry_key??'whole';if(!validId(entry,64)||!healthKinds.includes(x.record_kind))fail('INVALID_HEALTH_RECORD',422);
 const recorded=utc(x.recorded_at),verified=utc(x.verified_at);
 if(verified<recorded||!futureOk(verified,now))fail('INVALID_TIME',422);
 const title=str(x.title,400),summary=str(x.summary,4800),on=dateOnly(x.occurred_on),estimate=nutrition(x.nutrition_estimate);
 const id=await hash([s.room,x.source_message_id,entry]);
 // A retry with a later verification timestamp is not a conflicting entry.
 const h=await hash([s.room,x.source_message_id,entry,x.record_kind,title,summary,recorded,on,estimate]);
 return {id,message:x.source_message_id,entry,kind:x.record_kind,title,summary,recorded,on,verified,estimate,h};
}
async function syncHealth(req,env,args){
 const s=scope(req,env);authorizeMcp(req,true);only(args,['records']);
 if(!Array.isArray(args.records)||!args.records.length||args.records.length>30)fail('INVALID_BATCH',422);
 const normalized=await Promise.all(args.records.map(x=>normalizeHealth(x,s,new Date().toISOString()))),records=new Map();
 for(const x of normalized){if(records.has(x.id)&&records.get(x.id).h!==x.h)fail('BATCH_CONFLICT',409);records.set(x.id,x)}
 const B=env.DB,list=[...records.values()],stmts=[];
 for(const x of list){
  stmts.push(B.prepare(`INSERT INTO role_health_records(owner_id,source_room_key,id,source_message_id,entry_key,record_kind,title,summary,recorded_at,occurred_on,verified_at,nutrition_estimate_json,content_hash)
   VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING`).bind(s.owner,s.room,x.id,x.message,x.entry,x.kind,x.title,x.summary,x.recorded,x.on,x.verified,x.estimate===null?null:JSON.stringify(x.estimate),x.h));
  stmts.push(B.prepare('SELECT content_hash FROM role_health_records WHERE owner_id=? AND source_room_key=? AND id=?').bind(s.owner,s.room,x.id))
 }
 const r=await B.batch(stmts),items=list.map((x,i)=>({id:x.id,status:r[i*2+1].results?.[0]?.content_hash!==x.h?'conflict':Number(r[i*2].meta?.changes||0)>0?'recorded':'duplicate'}));
 return {recorded:items.filter(i=>i.status==='recorded').length,duplicates:items.filter(i=>i.status==='duplicate').length,conflicts:items.filter(i=>i.status==='conflict').length,items};
}
function cursorEncode(tag,r,key){return btoa(String.fromCharCode(...enc.encode(JSON.stringify([tag,r[key],r.id])))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function cursorDecode(v,tag){
 if(typeof v!=='string'||v.length>768||!/^[A-Za-z0-9_-]+$/.test(v))fail('INVALID_CURSOR',400);
 try{const r=JSON.parse(dec.decode(Uint8Array.from(atob(v.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
  if(!Array.isArray(r)||r.length!==3||r[0]!==tag||!validId(r[2],120))throw Error();return [utc(r[1]),r[2]];
 }catch{fail('INVALID_CURSOR',400)}
}
async function historyPage(req,env,role,args={},health=false){
 const s=scope(req,env);if(!roleKey(role)||health&&role!=='captain')fail('NOT_FOUND',404);
 only(args,health?['limit','cursor']:['limit','cursor','status']);const status=health?'all':args.status??'all';if(!['all','closed'].includes(status))fail('INVALID_FILTER',400);const n=args.limit===undefined?30:Number(args.limit);
 if(!['number','string'].includes(typeof(args.limit??30))||typeof args.limit==='string'&&!/^\d+$/.test(args.limit)||!Number.isSafeInteger(n)||n<1||n>50)fail('INVALID_LIMIT',400);
 const table=health?'role_health_records':'role_work',date=health?'recorded_at':'observed_at',tag=health?'captain-health':'role-'+role+(status==='closed'?'-closed':''),B=env.DB;
 let where='owner_id=? AND source_room_key=?',vals=[s.owner,s.room];
 if(!health){where+=' AND role_key=?';vals.push(role);if(status==='closed')where+=" AND state IN ('complete','cancelled')"}
 const count=B.prepare('SELECT COUNT(*) AS total FROM '+table+' WHERE '+where).bind(...vals);
 if(args.cursor!==undefined){const [t,id]=cursorDecode(args.cursor,tag);where+=' AND ('+date+'<? OR ('+date+'=? AND id<?))';vals.push(t,t,id)}
 const cols=health?'id,record_kind,title,summary,recorded_at,occurred_on,verified_at,nutrition_estimate_json':'id,task_id,dynamic_role,summary,state,observed_at,closed_at';
 const [p,c]=await B.batch([B.prepare('SELECT '+cols+' FROM '+table+' WHERE '+where+' ORDER BY '+date+' DESC,id DESC LIMIT ?').bind(...vals,n+1),count]);
 const rows=p.results||[],shown=rows.slice(0,n),records=shown.map(x=>{if(!health)return x;const {nutrition_estimate_json,...safe}=x;return {...safe,source_kind:'user_reported_health',nutrition_estimate:nutrition_estimate_json?JSON.parse(nutrition_estimate_json):null}});
 return {records,next_cursor:rows.length>n?cursorEncode(tag,shown.at(-1),date):null,total:Number(c.results?.[0]?.total??0)};
}
function params(u){if([...new Set(u.searchParams.keys())].some(k=>u.searchParams.getAll(k).length!==1))fail('INVALID_FILTER',400);return Object.fromEntries(u.searchParams)}
const noticeSha=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
async function syncRoleReviewNotice(req,env,x){
 const s=scope(req,env);authorizeMcp(req,true);
 only(x,['review_id','role_key','work_id','source_room_key','source_ref','source_kind','confirmed_user_visible']);
 if(x.source_kind!=='confirmed_role_review'||x.confirmed_user_visible!==true||x.source_room_key!==s.room||!sourceRef(x.source_ref)||!noticeSha(x.review_id)||!roleKey(x.role_key)||x.work_id!=null&&!validId(x.work_id,120))fail('UNVERIFIED_REVIEW_NOTICE',422);
 const B=env.DB,now=new Date().toISOString(),work=x.work_id??null,id=await hash(['role_notice_approval',s.owner,s.room,x.review_id]),evidence=await hash([x.review_id,x.role_key,work,x.source_ref]);
 const [insert,select]=await B.batch([
  B.prepare(`INSERT INTO role_notices(owner_id,source_room_key,id,role_key,kind,work_id,task_id,review_id,title,summary,occurred_at,created_at,evidence_hash)
   SELECT ?,?,?,?,'approval',?,r.task_id,r.id,r.title,CASE WHEN length(r.decision)>300 THEN substr(r.decision,1,300)||'…' ELSE r.decision END,r.requested_at,?,?
   FROM review_requests r WHERE r.owner_id=? AND r.source_room_key=? AND r.id=? AND r.status='pending' AND (r.expires_at IS NULL OR r.expires_at>?)
    AND (? IS NULL OR EXISTS(SELECT 1 FROM role_work w WHERE w.owner_id=r.owner_id AND w.source_room_key=r.source_room_key AND w.id=? AND w.role_key=? AND w.task_id=r.task_id))
   ON CONFLICT DO NOTHING`).bind(s.owner,s.room,id,x.role_key,work,now,evidence,s.owner,s.room,x.review_id,now,work,work,x.role_key),
  B.prepare("SELECT id,role_key,work_id FROM role_notices WHERE owner_id=? AND source_room_key=? AND id=? AND kind='approval'").bind(s.owner,s.room,id)
 ]);
 const found=select.results?.[0];if(!found)fail('REVIEW_NOT_PENDING_OR_WORK_MISMATCH',409);
 if(found.role_key!==x.role_key||found.work_id!==work)fail('REVIEW_NOTICE_ISSUER_CONFLICT',409);
 return {notice_id:id,status:Number(insert.meta?.changes||0)>0?'recorded':'duplicate'};
}
function noticePublic(r,now){
 const reviewStatus=r.kind==='approval'?(r.review_state==='pending'&&r.review_expires_at&&r.review_expires_at<=now?'expired':r.review_state??null):null;
 return {notice_id:r.id,role_key:r.role_key,kind:r.kind,work_id:r.work_id,task_id:r.task_id,review_id:r.review_id,title:r.title,summary:r.summary,occurred_at:r.occurred_at,created_at:r.created_at,presented_at:r.presented_at,read_at:r.read_at,review_status:reviewStatus,requires_native_approval:r.kind==='approval'&&r.review_state!==null?!!r.review_native:null};
}
async function readRoleNotices(req,env,args={}){
 const s=scope(req,env);only(args,['status','limit','cursor']);const status=args.status??'unread',n=args.limit===undefined?30:Number(args.limit);
 if(!['unread','all'].includes(status))fail('INVALID_FILTER',400);
 if(!['number','string'].includes(typeof(args.limit??30))||typeof args.limit==='string'&&!/^\d+$/.test(args.limit)||!Number.isSafeInteger(n)||n<1||n>50)fail('INVALID_LIMIT',400);
 const now=new Date().toISOString(),B=env.DB,tag='role-notices-'+status;
 const from=' FROM role_notices n LEFT JOIN review_requests r ON r.id=n.review_id AND r.owner_id=n.owner_id AND r.source_room_key=n.source_room_key';
 const base=' WHERE n.owner_id=? AND n.source_room_key=?',unread=" AND n.read_at IS NULL AND (n.kind='completion' OR (r.status='pending' AND (r.expires_at IS NULL OR r.expires_at>?)))";
 let where=base+(status==='unread'?unread:''),vals=[s.owner,s.room,...(status==='unread'?[now]:[])];
 const total=B.prepare('SELECT COUNT(*) AS total'+from+where).bind(...vals);
 if(args.cursor!==undefined){const [t,id]=cursorDecode(args.cursor,tag);where+=' AND (n.occurred_at<? OR (n.occurred_at=? AND n.id<?))';vals.push(t,t,id)}
 const cols='n.id,n.role_key,n.kind,n.work_id,n.task_id,n.review_id,n.title,n.summary,n.occurred_at,n.created_at,n.presented_at,n.read_at,r.status AS review_state,r.expires_at AS review_expires_at,r.requires_native_approval AS review_native';
 const [page,count,unreadCounts]=await B.batch([
  B.prepare('SELECT '+cols+from+where+' ORDER BY n.occurred_at DESC,n.id DESC LIMIT ?').bind(...vals,n+1),total,
  B.prepare('SELECT COUNT(*) AS unread_count,SUM(CASE WHEN n.presented_at IS NULL THEN 1 ELSE 0 END) AS unpresented_count'+from+base+unread).bind(s.owner,s.room,now)
 ]);
 if([page,count,unreadCounts].some(x=>!Array.isArray(x?.results)||x.success===false))fail('NOTICES_UNAVAILABLE',503);
 const rows=page.results||[],shown=rows.slice(0,n),c=unreadCounts.results?.[0]||{};
 return {notices:shown.map(r=>noticePublic(r,now)),next_cursor:rows.length>n?cursorEncode(tag,shown.at(-1),'occurred_at'):null,total:Number(count.results?.[0]?.total||0),unread_count:Number(c.unread_count||0),unpresented_count:Number(c.unpresented_count||0)};
}
// Some same-origin adapters represent an omitted POST body as an empty stream.
// Accept precisely zero bytes, never arbitrary request contents. Bound reads
// to avoid consuming an unexpected payload just to record a local receipt.
async function requireEmptyNoticeBody(req){
 const length=req.headers.get('content-length');
 if(length!==null&&(!/^\d+$/.test(length)||Number(length)!==0))fail('INVALID_FIELDS',422);
 if(req.body===null)return;
 const reader=req.body.getReader();
 try{
  for(let i=0;i<4;i++){
   const part=await reader.read();if(part.done)return;
   if(part.value?.byteLength){reader.cancel().catch(()=>{});fail('INVALID_FIELDS',422)}
  }
  reader.cancel().catch(()=>{});fail('INVALID_FIELDS',422);
 }finally{reader.releaseLock()}
}
// One idempotent cutoff receipt per user click: no N requests and no new
// notifications swallowed by a network retry. Approval decisions never change.
async function readAllNotices(req,env,s,u){
 if(!['v14','v15','v16','v17','v18','v19'].includes(env.STARK_SCENE_GENERATION)||(env.STARK_SCENE_GENERATION==='v14'?env.SCENE_V14_STAGE==='1':env.STARK_SCENE_GENERATION==='v15'?env.SCENE_V15_STAGE==='1':env.STARK_SCENE_GENERATION==='v16'?env.SCENE_V16_STAGE==='1':env.SCENE_V17_STAGE==='1'))fail('NOT_FOUND',404);
 const now=new Date().toISOString();
 if(req.headers.get('origin')!==u.origin||u.search)fail('FORBIDDEN_ORIGIN',403);
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||'')||Number(req.headers.get('content-length')||0)>512)fail('INVALID_FIELDS',422);
 const reader=req.body?.getReader();if(!reader)fail('INVALID_FIELDS',422);let len=0,raw='',d=new TextDecoder(),x;
 try{for(;;){const r=await reader.read();if(r.done)break;len+=r.value.byteLength;if(len>512){await reader.cancel();fail('INVALID_FIELDS',422)}raw+=d.decode(r.value,{stream:true})}x=JSON.parse(raw+d.decode())}catch{fail('INVALID_FIELDS',422)}
 only(x,['request_id']);if(!validId(x.request_id,80))fail('INVALID_FIELDS',422);
 const B=env.DB,key='stark-notice-readall-v1:'+(await hash([s.owner,s.room]))+':'+x.request_id;
 const marker=JSON.stringify({request_id:x.request_id,read_at:now,nonce:crypto.randomUUID()});
 const rs=await B.batch([
  B.prepare('INSERT INTO metadata(key,value) VALUES(?,?) ON CONFLICT DO NOTHING').bind(key,marker),
  B.prepare("UPDATE role_notices SET presented_at=COALESCE(presented_at,?),read_at=? WHERE owner_id=? AND source_room_key=? AND read_at IS NULL AND created_at<=? AND (kind='completion' OR EXISTS(SELECT 1 FROM review_requests r WHERE r.owner_id=role_notices.owner_id AND r.source_room_key=role_notices.source_room_key AND r.id=role_notices.review_id AND r.status='pending' AND (r.expires_at IS NULL OR r.expires_at>?))) AND EXISTS(SELECT 1 FROM metadata WHERE key=? AND value=?)").bind(now,now,s.owner,s.room,now,now,key,marker),
  B.prepare('SELECT value FROM metadata WHERE key=?').bind(key)
 ]);
 const receipt=JSON.parse(rs[2]?.results?.[0]?.value||'null');if(!receipt||receipt.request_id!==x.request_id)fail('NOTICES_UNAVAILABLE',503);
 return {request_id:x.request_id,read_at:receipt.read_at,updated:Number(rs[1].meta?.changes||0),duplicate:!rs[0].meta?.changes}
}

async function roleNoticeRoute(req,env,u){
 try{
  const s=scope(req,env);
  if(req.headers.get('sec-fetch-site')==='cross-site'||req.headers.get('origin')&&req.headers.get('origin')!==u.origin)fail('FORBIDDEN_ORIGIN',403);
  if(u.pathname==='/api/role-notices'&&req.method==='GET')return json(await readRoleNotices(req,env,params(u)));
  if(u.pathname==='/api/role-notices/read-all'&&req.method==='POST')return json(await readAllNotices(req,env,s,u));
  const m=u.pathname.match(/^\/api\/role-notices\/([a-f0-9]{64})\/(presented|read)$/);
  if(!m||req.method!=='POST')fail('NOT_FOUND',404);
  if(req.headers.get('origin')!==u.origin)fail('FORBIDDEN_ORIGIN',403);
  if(u.search)fail('INVALID_FIELDS',422);await requireEmptyNoticeBody(req);
  const B=env.DB,now=new Date().toISOString(),a=[s.owner,s.room,m[1]];
  const [_,selected]=await B.batch([
   B.prepare('UPDATE role_notices SET presented_at=COALESCE(presented_at,?),read_at='+ (m[2]==='read'?'COALESCE(read_at,?)':'read_at')+' WHERE owner_id=? AND source_room_key=? AND id=?').bind(now,...(m[2]==='read'?[now]:[]),...a),
   B.prepare('SELECT id,presented_at,read_at FROM role_notices WHERE owner_id=? AND source_room_key=? AND id=?').bind(...a)
  ]);
  const r=selected.results?.[0];if(!r)fail('NOT_FOUND',404);
  return json({notice_id:r.id,presented_at:r.presented_at,read_at:r.read_at});
 }catch(e){const x=err(e);return json({error:x.error},x.status)}
}
export async function roleRoute(req,env){
 const u=new URL(req.url);
 if(u.pathname==='/api/role-notices'||u.pathname.startsWith('/api/role-notices/'))return roleNoticeRoute(req,env,u);
 if(u.pathname!=='/api/roles'&&!u.pathname.startsWith('/api/roles/'))return null;
 try{
  scope(req,env);if(req.method!=='GET')fail('METHOD_NOT_ALLOWED',405);
  if(u.pathname==='/api/roles'){only(params(u),[]);return json(await readRoles(req,env,{includeHealth:true}))}
  const m=u.pathname.match(/^\/api\/roles\/([a-z]+)\/(history|health)$/);if(!m)fail('NOT_FOUND',404);
  return json(await historyPage(req,env,m[1],params(u),m[2]==='health'));
 }catch(e){const x=err(e);return json({error:x.error},x.status)}
}
const string={type:'string'},page={limit:{type:'integer',minimum:1,maximum:50},cursor:string},object=(properties,required=[])=>({type:'object',additionalProperties:false,properties,required}),range=object({min:{type:'number',minimum:0},max:{type:'number',minimum:0}},['min','max']);
const executionConfigSchema=object({source_kind:{const:'confirmed_dispatch'},confirmed:{const:true},model_name:{type:['string','null'],maxLength:100,description:'Actual confirmed model identifier only; omit or null if not exposed. Never use the available model catalog or requested model as proof.'},model_selection:{enum:executionSelections},reasoning_effort:{enum:[...executionEfforts,null],description:'Actual configured reasoning effort, only when directly confirmed; null when not exposed.'},assigned_model_selection:{enum:executionSelections,description:'Actual root dispatch allocation (requested/inherited/unknown), separate from platform-returned execution observation.'},assigned_model_name:{type:['string','null'],maxLength:100,description:'Explicitly selected model identifier in the real dispatch, not proof of actual returned model; null if inherited/unknown.'},assigned_reasoning_effort:{enum:[...executionEfforts,null],description:'Explicit root-selected reasoning strength at actual dispatch, not proof platform returned it.'}},['source_kind','confirmed','model_selection']);
const completionNoticeSchema=object({confirmed_user_visible:{const:true},title:{type:'string',maxLength:240},summary:{type:'string',maxLength:1000},overall_project_complete:{type:'boolean',description:'Required true for a Jarvis comprehensive project completion, never ordinary Jarvis subwork.'}},['confirmed_user_visible','title','summary']);
const workSchema=object({completion_notice:completionNoticeSchema,execution_config:executionConfigSchema,execution_config_unchanged:{const:true,description:'Root explicitly verifies same current dispatch remains running unchanged; do not use for a new run, unknown config, or changed settings.'},source_kind:{const:'confirmed_root_work'},source_ref:string,source_room_key:string,work_id:string,role_key:{enum:keys},task_id:{type:['string','null']},assign_task:{type:'boolean'},dynamic_role:string,summary:string,state:{enum:states},observed_at:string,valid_until:{type:['string','null']},confirmed:{const:true}},['source_kind','source_ref','source_room_key','work_id','role_key','dynamic_role','summary','state','observed_at','confirmed']);
const checkpointSchema=object({source_kind:{const:'confirmed_root_roster'},source_room_key:string,source_ref:string,observed_at:string,confirmed_complete:{const:true}},['source_kind','source_room_key','source_ref','observed_at','confirmed_complete']);
const healthSchema=object({source_kind:{const:'user_reported_health'},source_room_key:string,source_message_id:string,entry_key:string,record_kind:{enum:healthKinds},title:string,summary:string,recorded_at:string,occurred_on:{type:['string','null']},verified_at:string,verified_from_user_message:{const:true},nutrition_estimate:object({energy_kcal:range,protein_g:range,carbohydrate_g:range,fat_g:range,estimate_note:string},['estimate_note'])},['source_kind','source_room_key','source_message_id','record_kind','title','summary','recorded_at','verified_at','verified_from_user_message']);
export const roleTools=[
 {name:'read_roles',description:'Owner-private permanent logical roles, verified task assignments and observed workload status, actual nonterminal work contributions independent of canonical task ownership, and per-current-work confirmed execution model/effort when available; unknown/stale evidence is distinct from a confirmed error or offline condition (not permanent agent runtime).',inputSchema:object({})},
 {name:'sync_role_work',description:'Owner-private. For task-linked delegated work use sync_task_events when Chat is active; retries of accepted ledger rows remain idempotent. Root records only actual confirmed role assignments or observed state updates. Stable work ID per job; never use old Activity status alone as live evidence. Closed records cannot reopen. Roster checkpoint explicitly confirms initialized, complete logical assignment coverage. Optional execution_config is for a current working observation only and must come from a confirmed dispatch/configuration; do not guess actual model or effort, and explicitly omit unavailable values. A newer observation without verified config defaults to clearing it; confirmed execution_config_unchanged=true preserves prior verified dispatch on the same still-working work ID only, retaining its original config observation time. New run/config must provide actual configuration or explicit unknown. Optional completion_notice must be an actually confirmed concise user-facing summary on a real nonterminal-to-complete transition; never backfill old history or quote internal agent messages. Jarvis only overall project completion. Never include health details here.',inputSchema:object({updates:{type:'array',maxItems:30,items:workSchema},roster_checkpoint:checkpointSchema})},
 {name:'sync_role_review_notice',description:'Owner-private. Associate an actual already recorded, currently pending explicit review with its verified issuing logical role. Never convert waiting, expired work, conditions or unsubmitted internal questions into approvals. Optional work_id must belong to that role and review task. No external send or decision.',inputSchema:object({review_id:{type:'string',pattern:'^[0-9a-f]{64}$'},role_key:{enum:keys},work_id:{type:['string','null']},source_room_key:string,source_ref:string,source_kind:{const:'confirmed_role_review'},confirmed_user_visible:{const:true}},['review_id','role_key','source_room_key','source_ref','source_kind','confirmed_user_visible'])},
 {name:'read_role_notices',description:'Read actual owner-private role notices, not Chat message deliveries. Unread default excludes resolved/expired approvals. all retains saved notices without inventing history.',inputSchema:object({status:{enum:['unread','all']},...page})},
 {name:'read_role_history',description:'Owner-private role work history, distinct from original activity and health logs. status closed optionally returns only completed/cancelled work; default all remains unchanged.',inputSchema:object({role_key:{enum:keys},status:{enum:['all','closed']},...page},['role_key'])},
 {name:'sync_health_records',description:'Owner-private Steve-only append of actual user-reported diet/exercise/health records with verified source message ID. Do not backfill unrelated history or include private URLs. Mark nutrition estimates explicitly. No global activity write.',inputSchema:object({records:{type:'array',minItems:1,maxItems:30,items:healthSchema}},['records'])},
 {name:'read_role_health',description:'Owner-private Steve-only user-reported health records; no other role/global history exposes these records.',inputSchema:object(page)}
];
export async function invokeRoleTool(req,env,name,args={},fromTaskEvent=false){
 if(!roleTools.some(t=>t.name===name))return null;
 try{
  scope(req,env);authorizeMcp(req,false);let v;
  if(name==='sync_role_work')v=await syncWork(req,env,args,fromTaskEvent);
  else if(name==='sync_health_records')v=await syncHealth(req,env,args);
  else if(name==='sync_role_review_notice')v=await syncRoleReviewNotice(req,env,args);
  else if(name==='read_role_notices')v=await readRoleNotices(req,env,args);
  else if(name==='read_roles'){only(args,[]);v=await readRoles(req,env,{semanticStatus:true})}
  else if(name==='read_role_health')v=await historyPage(req,env,'captain',args,true);
  else{only(args,['role_key','limit','cursor','status']);const {role_key,...rest}=args;v=await historyPage(req,env,role_key,rest)}
  return {content:[{type:'text',text:JSON.stringify(v)}],...(v.conflicts?{isError:true}:{})}
 }catch(e){return {content:[{type:'text',text:JSON.stringify(err(e))}],isError:true}}
}
