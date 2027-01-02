import {resolveWorkspaceIdentity,readConfiguredTaskRoles,legacyRoleAssignments} from './workspace-adapter.js';
// Owner-private evidence projection. No scheduler or native approval executor,
// no history reconstruction from titles. Existing data remains the source of truth.
const enc=new TextEncoder(),dec=new TextDecoder();
const roleKeys=['jarvis','captain','peter','banner','hawkeye','widow','reed'];
const closed=s=>['closed','cancelled'].includes(s),terminal=s=>['complete','cancelled'].includes(s);
const plain=x=>x!=null&&typeof x==='object'&&!Array.isArray(x);
class WorkflowError extends Error { constructor(code,status){super(code);this.code=code;this.status=status} }
const fail=(c,s=422)=>{throw new WorkflowError(c,s)};
const error=e=>e instanceof WorkflowError?{error:e.code,status:e.status}:{error:'WORKFLOW_UNAVAILABLE',status:503};
const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'content-type':'application/json;charset=utf-8','cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}});
export const workflowActive=env=>env.STARK_RELEASE_UI==='1'&&env.STARK_ROLE_WORK_ENABLED==='1'&&['v14','v15','v16','v17','v18','v19'].includes(env.STARK_SCENE_GENERATION)&&['SCENE_STAGE_ENABLED','SCENE_UPGRADE_STAGE','SCENE_V9_STAGE','SCENE_V10_STAGE','SCENE_V11_STAGE','SCENE_V12_STAGE','SCENE_V13_STAGE','SCENE_V14_STAGE'].every(k=>env[k]!=='1')&&(env.STARK_SCENE_GENERATION!=='v15'||env.SCENE_V15_STAGE!=='1')&&(env.STARK_SCENE_GENERATION!=='v16'||env.SCENE_V16_STAGE!=='1')&&(env.STARK_SCENE_GENERATION!=='v17'||env.SCENE_V17_STAGE!=='1');
const id=(x,n=120)=>typeof x==='string'&&x.length>0&&x.length<=n&&/^[A-Za-z0-9_-]+$/.test(x);
const ref=x=>typeof x==='string'&&x.length>0&&x.length<=250&&/^[A-Za-z0-9._~:-]+$/.test(x);
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const sensitive=/(?:-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----|\bsk-(?:proj-)?[A-Za-z0-9_-]{19,}\b|\b(?:ghp|gho|github_pat)_[A-Za-z0-9_]{20,}\b|\bAuthorization\s*:\s*Bearer\s+[A-Za-z0-9_.-]{12,}|\b(?:api[_-]?key|client[_-]?secret|password)\s*[:=]\s*["']?[A-Za-z0-9_.-]{16,}|[?&](?:X-Amz-Signature|X-Goog-Signature|access_token|signature|sig|token)=|sandbox:\/|\/home\/agent\/\.codex\/sessions\/)/i;
function str(v,n){if(typeof v!=='string'||!v.trim()||enc.encode(v).length>n||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(v)||sensitive.test(v))fail('INVALID_TEXT');return v}
function only(x,keys){if(!plain(x)||Object.keys(x).some(k=>!keys.includes(k)))fail('INVALID_FIELDS')}
function utc(v){if(typeof v!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(v))fail('INVALID_TIME');const d=new Date(v);if(!Number.isFinite(+d)||d.toISOString()!==(v.length===20?v.slice(0,-1)+'.000Z':v))fail('INVALID_TIME');return d.toISOString()}
const before=(a,b)=>Date.parse(a)<Date.parse(b),atOrAfter=(a,b)=>Number.isFinite(Date.parse(a))&&Number.isFinite(Date.parse(b))&&!before(a,b);
async function hash(v){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(JSON.stringify(v)))),x=>x.toString(16).padStart(2,'0')).join('')}
function scope(req,env){
 if(!workflowActive(env))fail('NOT_FOUND',404);
 const {owner,sceneOwner,room,identity}=resolveWorkspaceIdentity(req,env);
 if(typeof owner!=='string'||!owner||owner!==sceneOwner||!id(room,180))fail('OWNER_SCOPE_NOT_CONFIGURED',503);
 if(!identity)fail('UNAUTHENTICATED',401);if(identity!==owner)fail('FORBIDDEN',403);
 const origin=req.headers.get('origin');if(req.headers.get('sec-fetch-site')==='cross-site'||origin&&origin!==new URL(req.url).origin)fail('FORBIDDEN_ORIGIN',403);
 return {owner,room};
}
function writeScope(req,env,x,fields){
 const s=scope(req,env);
 if(req.headers.has('origin')||['sec-fetch-site','sec-fetch-mode','sec-fetch-dest'].some(k=>req.headers.has(k)))fail('BROWSER_WRITE_FORBIDDEN',403);
 only(x,[...fields,'confirmed','source_kind','source_room_key','source_ref','observed_at']);
 if(x.confirmed!==true||x.source_kind!=='confirmed_root_workflow'||x.source_room_key!==s.room||!ref(x.source_ref))fail('UNVERIFIED_WORKFLOW');
 const observed=utc(x.observed_at);if(Date.parse(observed)>Date.now()+120000)fail('INVALID_TIME');
 return {...s,observed,ref:x.source_ref};
}
const query=(B,q,...a)=>B.prepare(q).bind(...a),scopeArgs=s=>[s.owner,s.room];
const scoped='owner_id=? AND source_room_key=?';
const all=async(B,q,...a)=>(await query(B,q,...a).all()).results||[];
const first=(B,q,...a)=>query(B,q,...a).first();
const task=(B,k)=>first(B,'SELECT id,title,state,summary,updated_at FROM tasks WHERE id=?',k);
const round=(B,s,k)=>first(B,'SELECT * FROM workflow_rounds WHERE '+scoped+' AND id=?',...scopeArgs(s),k);
const work=(B,s,k)=>first(B,'SELECT id,task_id,role_key,dynamic_role,state,started_at,observed_at,valid_until,closed_at FROM role_work WHERE '+scoped+' AND id=?',...scopeArgs(s),k);
const pkg=(B,s,k)=>first(B,'SELECT * FROM workflow_packages WHERE '+scoped+' AND work_id=?',...scopeArgs(s),k);
const ev=(B,k)=>first(B,'SELECT id,task_id,kind,title,detail,occurred_at FROM events WHERE id=?',k);
const report=(B,s,k)=>first(B,'SELECT id,task_id,role_key,assignment_state,title,summary,delivered_at,attachments_json FROM reports WHERE '+scoped+' AND id=?',...scopeArgs(s),k);
const qaRows=(B,s,k)=>all(B,'SELECT * FROM workflow_qa WHERE '+scoped+' AND work_id=? ORDER BY observed_at,id',...scopeArgs(s),k);
function outcome(row,key,h,changes){if(!row||row[key]!==h)fail('EVIDENCE_CONFLICT',409);return {status:changes?'recorded':'duplicate'}}
function validateWorkTime(s,w){if(!w||!atOrAfter(s.observed,w.started_at))fail('WORK_NOT_VERIFIED')}
async function recordedRoundEvent(B,s,k,h){return first(B,'SELECT revision_hash FROM workflow_round_events WHERE '+scoped+' AND round_id=? AND revision_hash=?',...scopeArgs(s),k,h)}
// One evaluator for the read-only checklist and the actual delivery CAS.
// Returned work is accepted only through a completed qualifying descendant.
export function evaluateRoundEvidence({packages,finalArtifacts,known=true}){
 const byId=new Map(packages.map(p=>[p.work_id,p])),accepted=new Set(),pending=[];
 for(const p of packages)if(p.state==='complete'&&(p.qa_result==='pass'||(!p.qa_required&&!p.qa_result))){accepted.add(p.work_id);pending.push(p)}
 for(let i=0;i<pending.length;i++){
  const parent=byId.get(pending[i].rework_of_work_id);
  if(parent?.qa_result==='return'&&!accepted.has(parent.work_id)){accepted.add(parent.work_id);pending.push(parent)}
 }
 const cancelled=packages.filter(p=>!p.qa_required&&p.state==='cancelled'&&!p.qa_result).map(p=>p.work_id);
 const exempt=new Set(cancelled);
 const missingTerminal=packages.filter(p=>!terminal(p.state)).map(p=>p.work_id);
 const missingQA=packages.filter(p=>!exempt.has(p.work_id)&&!accepted.has(p.work_id)).map(p=>p.work_id);
 const checks=[
  {key:'terminal',state:known?packages.length&&!missingTerminal.length?'pass':'blocked':'unknown',missing_count:known?missingTerminal.length:null,missing_work_ids:known?missingTerminal.slice(0,12):[]},
  {key:'qa',state:known?packages.length&&!missingQA.length?'pass':'blocked':'unknown',missing_count:known?missingQA.length:null,missing_work_ids:known?missingQA.slice(0,12):[]},
  {key:'report',state:finalArtifacts.length?'pass':'blocked',missing_count:null,missing_work_ids:[]}
 ];
 return {known,ready:known?checks.every(x=>x.state==='pass'):null,package_count:known?packages.length:null,
  optional_cancelled_count:known?cancelled.length:null,accepted_work_ids:accepted,checks};
}
const latestQAResult="(SELECT q.result FROM workflow_qa q WHERE q.owner_id=p.owner_id AND q.source_room_key=p.source_room_key AND q.work_id=p.work_id ORDER BY q.observed_at DESC,q.id DESC LIMIT 1)";
const gatePackagesSql="SELECT p.round_id,p.work_id,p.qa_required,p.rework_of_work_id,w.state,"+latestQAResult+" qa_result FROM workflow_packages p JOIN role_work w ON w.owner_id=p.owner_id AND w.source_room_key=p.source_room_key AND w.id=p.work_id";
const gateReportJoin="workflow_artifacts a JOIN reports f ON f.owner_id=a.owner_id AND f.source_room_key=a.source_room_key AND f.id=a.source_id";
const gateReportClause="a.kind='final' AND a.source_type='report' AND f.assignment_state='assigned'";
async function eligibleDelivery(B,s,r){
 const [pRows,fRows,qRows]=await B.batch([
  query(B,gatePackagesSql+" WHERE p.owner_id=? AND p.source_room_key=? AND p.round_id=?",...scopeArgs(s),r.id),
  query(B,"SELECT a.id FROM "+gateReportJoin+" WHERE a.owner_id=? AND a.source_room_key=? AND a.round_id=? AND "+gateReportClause+" AND f.task_id=?",...scopeArgs(s),r.id,r.task_id),
  query(B,'SELECT COUNT(*) n FROM workflow_qa q JOIN workflow_packages p ON p.owner_id=q.owner_id AND p.source_room_key=q.source_room_key AND p.work_id=q.work_id WHERE p.owner_id=? AND p.source_room_key=? AND p.round_id=?',...scopeArgs(s),r.id)
 ]);
 const ps=pRows.results||[],f=fRows.results||[],qCount=qRows.results?.[0];
 return evaluateRoundEvidence({packages:ps,finalArtifacts:f}).ready?{packages:ps.length,qa:Number(qCount?.n??0)}:null;
}
async function recordRound(req,env,x){
 const s=writeScope(req,env,x,['round_id','task_id','title','summary','owner_role_key','action','expected_state','state']),B=env.DB;
 if(!id(x.round_id)||!id(x.task_id,80)||!['open','advance'].includes(x.action)||!(await task(B,x.task_id)))fail('INVALID_ROUND');
 const title=str(x.title,320),summary=str(x.summary,2400),owner=x.owner_role_key??null;
 if(owner!==null&&!roleKeys.includes(owner))fail('INVALID_ROLE');
 const key=[...scopeArgs(s),x.round_id], state=x.action==='open'?'active':x.state;
 if(x.action==='open'&&(x.expected_state!==undefined||x.state!==undefined&&x.state!=='active'))fail('INVALID_TRANSITION');
 const h=await hash([x.action,x.round_id,x.task_id,title,summary,owner,x.expected_state??null,state,s.observed,s.ref]);
 if(await recordedRoundEvent(B,s,x.round_id,h))return {round_id:x.round_id,status:'duplicate'};
 if(x.action==='open'){
  const a=await B.batch([
   query(B,"INSERT INTO workflow_rounds(owner_id,source_room_key,id,task_id,title,summary,owner_role_key,state,opened_at,observed_at,source_ref,revision_hash) VALUES(?,?,?,?,?,?,?,'active',?,?,?,?) ON CONFLICT DO NOTHING",...key,x.task_id,title,summary,owner,s.observed,s.observed,s.ref,h),
   query(B,"INSERT INTO workflow_round_events(owner_id,source_room_key,round_id,revision_hash,state,observed_at,source_ref) SELECT owner_id,source_room_key,id,revision_hash,state,observed_at,source_ref FROM workflow_rounds WHERE "+scoped+" AND id=? AND revision_hash=? ON CONFLICT DO NOTHING",...key,h),
   query(B,'SELECT revision_hash FROM workflow_round_events WHERE '+scoped+' AND round_id=? AND revision_hash=?',...key,h)
  ]);
  return {round_id:x.round_id,...outcome(a[2].results?.[0],'revision_hash',h,Number(a[1].meta?.changes))};
 }
 const r=await round(B,s,x.round_id),allowed={active:['qa','cancelled'],qa:['active','delivered','cancelled'],delivered:['closed'],closed:[],cancelled:[]};
 if(!r||r.task_id!==x.task_id||r.title!==title||r.owner_role_key!==owner||x.expected_state!==r.state||!allowed[r.state]?.includes(state)||!before(r.observed_at,s.observed))fail('INVALID_TRANSITION',409);
 const checkFinal=state==='delivered'||state==='closed',snapshot=checkFinal?await eligibleDelivery(B,s,r):null;
 if(checkFinal&&!snapshot)fail('DELIVERY_EVIDENCE_REQUIRED',409);
 // Role terminal states are immutable. Guard package and QA append counts in
 // the same transaction as the phase CAS, preventing concurrent late work or
 // return evidence from bypassing verified delivery eligibility.
 const guard=checkFinal?' AND (SELECT COUNT(*) FROM workflow_packages WHERE '+scoped+' AND round_id=?)=? AND (SELECT COUNT(*) FROM workflow_qa q JOIN workflow_packages p ON p.owner_id=q.owner_id AND p.source_room_key=q.source_room_key AND p.work_id=q.work_id WHERE p.owner_id=? AND p.source_room_key=? AND p.round_id=?)=?':'';
 const results=await B.batch([
  query(B,'UPDATE workflow_rounds SET state=?,summary=?,observed_at=?,closed_at=?,source_ref=?,revision_hash=? WHERE '+scoped+' AND id=? AND revision_hash=?'+guard,state,summary,s.observed,closed(state)?s.observed:null,s.ref,h,...key,r.revision_hash,...(checkFinal?[...key,snapshot.packages,...key,snapshot.qa]:[])),
  query(B,'INSERT INTO workflow_round_events(owner_id,source_room_key,round_id,revision_hash,state,observed_at,source_ref) SELECT owner_id,source_room_key,id,revision_hash,state,observed_at,source_ref FROM workflow_rounds WHERE '+scoped+' AND id=? AND revision_hash=? ON CONFLICT DO NOTHING',...key,h),
  query(B,'SELECT revision_hash FROM workflow_round_events WHERE '+scoped+' AND round_id=? AND revision_hash=?',...key,h)
 ]);
 return {round_id:x.round_id,...outcome(results[2].results?.[0],'revision_hash',h,Number(results[1].meta?.changes))};
}
async function recordPackage(req,env,x){
 const s=writeScope(req,env,x,['round_id','work_id','qa_required','rework_of_work_id','dependency']),B=env.DB;
 if(!id(x.round_id)||!id(x.work_id)||x.qa_required!==undefined&&typeof x.qa_required!=='boolean'||x.rework_of_work_id!=null&&!id(x.rework_of_work_id))fail('INVALID_PACKAGE');
 const [r,w,prev]=await Promise.all([round(B,s,x.round_id),work(B,s,x.work_id),pkg(B,s,x.work_id)]);
 if(!r||!w||w.task_id!==r.task_id||!atOrAfter(w.started_at,r.opened_at))fail('PACKAGE_SCOPE_MISMATCH');
 validateWorkTime(s,w);
 const required=x.qa_required===undefined?Boolean(prev?.qa_required):x.qa_required,rework=x.rework_of_work_id===undefined?prev?.rework_of_work_id??null:x.rework_of_work_id;
 const key=[...scopeArgs(s),x.work_id],linkHash=await hash([x.round_id,x.work_id,required,rework]);
 if(prev&&prev.link_hash!==linkHash)fail('PACKAGE_LINK_CONFLICT',409);
 // A closed/delivered round can replay only prior identical linkage; it cannot pick up new work or mutate dependencies.
 if(!prev&&(closed(r.state)||r.state==='delivered'))fail('ROUND_ALREADY_FINAL',409);
 if(!prev&&rework){
  const q=await pkg(B,s,rework),last=(await qaRows(B,s,rework)).at(-1);
  if(!q||q.round_id!==r.id||rework===x.work_id||last?.result!=='return'||!atOrAfter(w.started_at,last.observed_at)||!required)fail('REWORK_EVIDENCE_REQUIRED');
 }
 let dependency=null,depHash=null,depPrev=null;
 if(x.dependency!==undefined){
  const d=x.dependency;only(d,['work_id','summary','state']);if(!['waiting','resolved'].includes(d.state)||d.work_id!=null&&!id(d.work_id)||d.work_id===x.work_id)fail('INVALID_DEPENDENCY');
  const dep=d.work_id??null;const dependencyWork=dep&&await work(B,s,dep);
  if(dep&&!dependencyWork)fail('DEPENDENCY_NOT_FOUND');
  if(d.state==='waiting'&&w.state!=='waiting')fail('WAITING_NOT_VERIFIED');
  if(d.state==='waiting'&&dependencyWork&&terminal(dependencyWork.state))fail('DEPENDENCY_ALREADY_TERMINAL');
  dependency={work_id:dep,summary:str(d.summary,1200),state:d.state};depHash=await hash([x.work_id,dependency,s.observed,s.ref]);
  depPrev=await first(B,'SELECT * FROM workflow_dependencies WHERE '+scoped+' AND work_id=?',...key);
  if(depPrev?.evidence_hash===depHash)return {work_id:x.work_id,status:'duplicate',dependency_status:'duplicate'};
  if(closed(r.state)||r.state==='delivered'||depPrev&&!before(depPrev.observed_at,s.observed))fail('DEPENDENCY_CONFLICT',409);
  // Preserve explicitly observed waiting reasons even for non-agent dependencies;
  // resolved entries never masquerade as active blockers.
  if(dep&&d.state==='waiting'){
   const links=await all(B,"SELECT work_id,depends_on_work_id FROM workflow_dependencies WHERE "+scoped+" AND state='waiting'",...scopeArgs(s));
   const graph=new Map(links.map(q=>[q.work_id,q.depends_on_work_id]));graph.set(x.work_id,dep);
   let next=dep,seen=new Set([x.work_id]);while(next){if(seen.has(next))fail('DEPENDENCY_CYCLE',409);seen.add(next);next=graph.get(next)}
  }
 }
 const stmts=[query(B,'INSERT INTO workflow_packages(owner_id,source_room_key,work_id,round_id,qa_required,rework_of_work_id,linked_at,source_ref,link_hash) SELECT ?,?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM workflow_rounds WHERE '+scoped+" AND id=? AND state IN ('active','qa')) ON CONFLICT DO NOTHING",...key,r.id,required?1:0,rework,s.observed,s.ref,linkHash,...scopeArgs(s),r.id)];
 if(dependency)stmts.push(query(B,'INSERT INTO workflow_dependencies(owner_id,source_room_key,work_id,depends_on_work_id,summary,state,observed_at,source_ref,evidence_hash) SELECT ?,?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM workflow_packages p JOIN workflow_rounds r ON r.owner_id=p.owner_id AND r.source_room_key=p.source_room_key AND r.id=p.round_id WHERE p.owner_id=? AND p.source_room_key=? AND p.work_id=? AND p.link_hash=? AND r.state IN (\'active\',\'qa\')) ON CONFLICT(owner_id,source_room_key,work_id) DO UPDATE SET depends_on_work_id=excluded.depends_on_work_id,summary=excluded.summary,state=excluded.state,observed_at=excluded.observed_at,source_ref=excluded.source_ref,evidence_hash=excluded.evidence_hash WHERE workflow_dependencies.observed_at<excluded.observed_at',...key,dependency.work_id,dependency.summary,dependency.state,s.observed,s.ref,depHash,...key,linkHash));
 stmts.push(query(B,'SELECT link_hash FROM workflow_packages WHERE '+scoped+' AND work_id=?',...key));
 if(dependency)stmts.push(query(B,'SELECT evidence_hash FROM workflow_dependencies WHERE '+scoped+' AND work_id=?',...key));
 const rs=await B.batch(stmts),out=outcome(rs[dependency?2:1].results?.[0],'link_hash',linkHash,Number(rs[0].meta?.changes));
 if(dependency)out.dependency_status=outcome(rs[3].results?.[0],'evidence_hash',depHash,Number(rs[1].meta?.changes)).status;
 return {work_id:x.work_id,...out};
}
async function recordQa(req,env,x){
 const s=writeScope(req,env,x,['qa_id','work_id','reviewer_work_id','evidence_event_id','result','summary']),B=env.DB;
 if(!id(x.qa_id)||!id(x.work_id)||!id(x.reviewer_work_id)||!id(x.evidence_event_id,180)||!['pass','return'].includes(x.result))fail('INVALID_QA');
 const text=str(x.summary,1600),[p,w,reviewer,event,reviewPackage]=await Promise.all([pkg(B,s,x.work_id),work(B,s,x.work_id),work(B,s,x.reviewer_work_id),ev(B,x.evidence_event_id),pkg(B,s,x.reviewer_work_id)]);
 if(!p||!w||!reviewer||!reviewPackage||p.round_id!==reviewPackage.round_id||w.role_key===reviewer.role_key||w.task_id!==reviewer.task_id||!event||!['update','completed','failed','delivery'].includes(event.kind)||event.task_id!==w.task_id||!atOrAfter(event.occurred_at,w.started_at)||!atOrAfter(event.occurred_at,reviewer.started_at)||!atOrAfter(s.observed,event.occurred_at))fail('INDEPENDENT_QA_EVIDENCE_REQUIRED');
 const r=await round(B,s,p.round_id),key=[...scopeArgs(s),x.qa_id],h=await hash([x.qa_id,x.work_id,x.reviewer_work_id,x.evidence_event_id,x.result,text,s.observed,s.ref]);
 const old=await first(B,'SELECT evidence_hash FROM workflow_qa WHERE '+scoped+' AND id=?',...key);
 if(old)return {qa_id:x.qa_id,...outcome(old,'evidence_hash',h,0)};
 if(!r||closed(r.state)||r.state==='delivered'||!atOrAfter(reviewer.started_at,r.opened_at))fail('ROUND_ALREADY_FINAL',409);
 const result=await B.batch([
  query(B,"INSERT INTO workflow_qa(owner_id,source_room_key,id,work_id,reviewer_work_id,evidence_event_id,result,summary,observed_at,source_ref,evidence_hash) SELECT ?,?,?,?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM workflow_rounds WHERE "+scoped+" AND id=? AND state IN ('active','qa')) AND NOT EXISTS(SELECT 1 FROM workflow_qa WHERE "+scoped+" AND work_id=? AND observed_at>=?) ON CONFLICT DO NOTHING",...key,x.work_id,x.reviewer_work_id,x.evidence_event_id,x.result,text,s.observed,s.ref,h,...scopeArgs(s),r.id,...scopeArgs(s),x.work_id,s.observed),
  query(B,'SELECT evidence_hash FROM workflow_qa WHERE '+scoped+' AND id=?',...key)
 ]);
 return {qa_id:x.qa_id,...outcome(result[1].results?.[0],'evidence_hash',h,Number(result[0].meta?.changes))};
}
async function recordArtifact(req,env,x){
 const s=writeScope(req,env,x,['artifact_id','round_id','kind','source_type','source_id']),B=env.DB;
 if(!id(x.artifact_id)||!id(x.round_id)||!['candidate','evidence','final'].includes(x.kind)||!['event','report'].includes(x.source_type)||!id(x.source_id,180)||x.kind==='final'&&x.source_type!=='report'||x.source_type==='report'&&!sha(x.source_id))fail('INVALID_ARTIFACT');
 const [r,source]=await Promise.all([round(B,s,x.round_id),x.source_type==='report'?report(B,s,x.source_id):ev(B,x.source_id)]);
 if(!r||!source||source.task_id!==r.task_id||x.source_type==='report'&&source.assignment_state!=='assigned'||!atOrAfter(source.delivered_at??source.occurred_at,r.opened_at)||!atOrAfter(s.observed,source.delivered_at??source.occurred_at))fail('ARTIFACT_EVIDENCE_REQUIRED');
 const key=[...scopeArgs(s),x.artifact_id],h=await hash([x.artifact_id,x.round_id,x.kind,x.source_type,x.source_id,s.observed,s.ref]);
 const old=await first(B,'SELECT evidence_hash FROM workflow_artifacts WHERE '+scoped+' AND id=?',...key);
 if(old)return {artifact_id:x.artifact_id,...outcome(old,'evidence_hash',h,0)};
 const result=await B.batch([
  query(B,"INSERT INTO workflow_artifacts(owner_id,source_room_key,id,round_id,kind,source_type,source_id,observed_at,source_ref,evidence_hash) SELECT ?,?,?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM workflow_rounds WHERE "+scoped+" AND id=? AND state IN ('active','qa')) ON CONFLICT DO NOTHING",...key,x.round_id,x.kind,x.source_type,x.source_id,s.observed,s.ref,h,...scopeArgs(s),r.id),
  query(B,'SELECT evidence_hash FROM workflow_artifacts WHERE '+scoped+' AND id=?',...key)
 ]);
 return {artifact_id:x.artifact_id,...outcome(result[1].results?.[0],'evidence_hash',h,Number(result[0].meta?.changes))};
}
async function recordExecution(req,env,x){
 const s=writeScope(req,env,x,['review_id','receipt_id','evidence_event_id','state','summary']),B=env.DB;
 if(!sha(x.review_id)||!sha(x.receipt_id)||!id(x.evidence_event_id,180)||!['running','succeeded','error'].includes(x.state))fail('INVALID_EXECUTION');
 const text=str(x.summary,1600),key=[...scopeArgs(s),x.review_id],h=await hash([x.review_id,x.receipt_id,x.evidence_event_id,x.state,text,s.observed,s.ref]);
 const [review,event,old,last]=await Promise.all([
  first(B,'SELECT id,task_id,status,decided_at,receipt_id FROM review_requests WHERE '+scoped+' AND id=?',...key),ev(B,x.evidence_event_id),
  first(B,'SELECT evidence_hash FROM workflow_review_execution WHERE '+scoped+' AND review_id=? AND evidence_event_id=?',...key,x.evidence_event_id),
  first(B,'SELECT state,observed_at,evidence_hash FROM workflow_review_execution WHERE '+scoped+' AND review_id=? ORDER BY observed_at DESC LIMIT 1',...key)
 ]);
 if(old)return {review_id:x.review_id,...outcome(old,'evidence_hash',h,0)};
 const kinds={running:['start','update'],succeeded:['completed','delivery'],error:['failed']};
 if(!review||review.status!=='approved'||review.receipt_id!==x.receipt_id||!event||event.task_id!==review.task_id||!atOrAfter(event.occurred_at,review.decided_at)||!atOrAfter(s.observed,event.occurred_at)||!kinds[x.state].includes(event.kind))fail('EXECUTION_EVIDENCE_REQUIRED');
 // A receipt is only a decision. Only a verified event AFTER that decision can
 // establish that execution started, succeeded, or failed. Retries are explicit.
 const allowed={awaiting_execution:['running'],running:['succeeded','error'],error:['running'],succeeded:[]},prior=last?.state??'awaiting_execution';
 if(!allowed[prior]?.includes(x.state)||last&&!before(last.observed_at,s.observed))fail('INVALID_EXECUTION_TRANSITION',409);
 const results=await B.batch([
  query(B,'INSERT INTO workflow_review_execution(owner_id,source_room_key,review_id,receipt_id,evidence_event_id,state,summary,observed_at,source_ref,evidence_hash) SELECT ?,?,?,?,?,?,?,?,?,? WHERE COALESCE((SELECT evidence_hash FROM workflow_review_execution WHERE '+scoped+' AND review_id=? ORDER BY observed_at DESC LIMIT 1),\'\')=? ON CONFLICT DO NOTHING',...key,x.receipt_id,x.evidence_event_id,x.state,text,s.observed,s.ref,h,...key,last?.evidence_hash??''),
  query(B,'SELECT evidence_hash FROM workflow_review_execution WHERE '+scoped+' AND review_id=? AND evidence_event_id=?',...key,x.evidence_event_id)
 ]);
 return {review_id:x.review_id,...outcome(results[1].results?.[0],'evidence_hash',h,Number(results[0].meta?.changes))};
}

// Projection data. Limits are explicit. Queries stay bounded and read only
// task, work, and delivered-report ledgers, never private Steve health.
const limitArg=(v,d=25,max=50)=>{if(v==null)return d;if(!/^\d+$/.test(String(v))||!Number.isSafeInteger(Number(v))||Number(v)<1||Number(v)>max)fail('INVALID_LIMIT',400);return Number(v)};
function parseParams(u,allowed){if([...u.searchParams.keys()].some(k=>!allowed.includes(k)||u.searchParams.getAll(k).length!==1))fail('INVALID_FILTER',400);return Object.fromEntries(u.searchParams)}
function encodeCursor(tag,r){return btoa(String.fromCharCode(...enc.encode(JSON.stringify([tag,r.delivered_at,r.sequence])))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function decodeCursor(v,tag){
 if(typeof v!=='string'||v.length>512||!/^[A-Za-z0-9_-]+$/.test(v))fail('INVALID_CURSOR',400);
 try{const a=JSON.parse(dec.decode(Uint8Array.from(atob(v.replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0))));if(!Array.isArray(a)||a.length!==3||a[0]!==tag||!Number.isSafeInteger(a[2])||a[2]<1)throw Error();return [utc(a[1]),a[2]]}catch{fail('INVALID_CURSOR',400)}
}
async function ownerAssignments(B,s,env){
 const stored=await all(B,'SELECT task_id,role_key FROM role_task_assignments WHERE '+scoped,...scopeArgs(s));
 const configEnv=await roleReportEnvProxy(env,s,stored);
 // The same frozen canonical mapping as the existing report contract. This
 // imports rather than infers roles from task titles or contributors.
 const m=new Map(stored.filter(x=>roleKeys.includes(x.role_key)).map(x=>[x.task_id,x.role_key]));
 for(const [k,v] of Object.entries(configEnv))if(roleKeys.includes(v))m.set(k,v);
 for(const [k,v] of Object.entries(legacyOwnerRoles))m.set(k,v);
 return m;
}
const legacyOwnerRoles=legacyRoleAssignments;
async function roleReportEnvProxy(env){try{return readConfiguredTaskRoles(env)}catch{fail('OWNER_SCOPE_NOT_CONFIGURED',503)}}
const approvalsSql="SELECT r.id AS review_id,r.task_id,r.title,r.status,r.decided_at,r.expires_at,r.requested_at,e.state AS execution_state,e.observed_at AS execution_at,e.summary AS execution_summary FROM review_requests r LEFT JOIN workflow_review_execution e ON e.owner_id=r.owner_id AND e.source_room_key=r.source_room_key AND e.review_id=r.id AND e.evidence_hash=(SELECT e2.evidence_hash FROM workflow_review_execution e2 WHERE e2.owner_id=r.owner_id AND e2.source_room_key=r.source_room_key AND e2.review_id=r.id ORDER BY e2.observed_at DESC LIMIT 1) WHERE r.owner_id=? AND r.source_room_key=?";
async function approvals(B,s,taskId=null){
 const rows=await all(B,approvalsSql+(taskId?' AND r.task_id=?':'')+' ORDER BY r.requested_at DESC,r.sequence DESC LIMIT 201',...scopeArgs(s),...(taskId?[taskId]:[]));
 return rows.slice(0,200).map(r=>{const decision_status=r.status==='pending'&&r.expires_at&&Date.parse(r.expires_at)<=Date.now()?'expired':r.status;return {review_id:r.review_id,task_id:r.task_id,title:r.title,decision_status,execution_status:decision_status==='approved'?r.execution_state??'awaiting_execution':'not_applicable',decided_at:r.decided_at,requested_at:r.requested_at,execution_at:r.execution_at??null,summary:r.execution_summary??null}})
}
function attachmentList(raw){
 try { const a=JSON.parse(raw);return Array.isArray(a)?a.slice(0,20).filter(x=>plain(x)&&typeof x.name==='string').map(x=>({name:x.name,mime:x.mime??null,size_bytes:x.size_bytes??null,verified_url:null})):[] }catch{return []}
}
function reportChatLink(r,env){try{const u=new URL(env.STARK_WORKFLOW_CHAT_URL);if(u.protocol!=='https:'||u.hostname!=='chatgpt.com'||u.pathname!=='/dots'||u.username||u.password||u.port||u.hash||!u.searchParams.get('id')||[...u.searchParams.keys()].some(k=>!['id','message_id'].includes(k)||u.searchParams.getAll(k).length!==1)||!/^[A-Za-z0-9_.~:-]{1,350}$/.test(u.searchParams.get('id'))||!id(r.source_message_id,180))return null;u.searchParams.set('message_id',r.source_message_id);return u.href}catch{return null}}
const reportDelivery=(r,env)=>({report_id:r.id,task_id:r.task_id??null,title:r.title,summary:r.summary,delivered_at:r.delivered_at,role_key:r.role_key,attachments:attachmentList(r.attachments_json),state:'delivered',detail_url:'/api/reports/'+r.id,source_chat_url:reportChatLink(r,env),assignment_state:r.assignment_state});
const reportColumns='id,sequence,source_message_id,task_id,role_key,assignment_state,title,summary,delivered_at,attachments_json';
async function deliveries(B,s,env,{taskId=null,limit=25,cursor=null}={}){
 const tag='workflow-deliveries:'+String(taskId??''),args=scopeArgs(s),w=[scoped];
 if(taskId){w.push('task_id=?');args.push(taskId)}
 if(cursor){const [at,seq]=decodeCursor(cursor,tag);w.push('(delivered_at<? OR (delivered_at=? AND sequence<?))');args.push(at,at,seq)}
 const rows=await all(B,'SELECT '+reportColumns+' FROM reports WHERE '+w.join(' AND ')+' ORDER BY delivered_at DESC,sequence DESC LIMIT ?',...args,limit+1),shown=rows.slice(0,limit);
 return {deliveries:shown.map(r=>reportDelivery(r,env)),next_cursor:rows.length>limit?encodeCursor(tag,shown.at(-1)):null};
}
const workColumns='w.id,w.task_id,w.role_key,w.dynamic_role,w.summary,w.state,w.started_at,w.observed_at,w.valid_until,w.closed_at,p.round_id,p.qa_required,p.rework_of_work_id';
const workSql='SELECT '+workColumns+' FROM role_work w LEFT JOIN workflow_packages p ON p.owner_id=w.owner_id AND p.source_room_key=w.source_room_key AND p.work_id=w.id WHERE w.owner_id=? AND w.source_room_key=?';
async function projectWorks(B,s,taskId){
 // One true row per work, not per refresh. Latest verified config can be
 // historical for a closed job; the source observation stays visible.
 const [rows,configs,qas,deps]=await Promise.all([
  all(B,workSql+' AND w.task_id=? ORDER BY w.observed_at DESC,w.id DESC LIMIT 1001',...scopeArgs(s),taskId),
  all(B,"SELECT c.work_id,c.model_name,c.model_selection,CASE WHEN m.value='ultra' THEN 'ultra' ELSE c.reasoning_effort END reasoning_effort,c.observed_at,u.observed_at update_at,p.value AS assigned_plan_json FROM role_execution_config c JOIN role_work_updates u ON u.owner_id=c.owner_id AND u.source_room_key=c.source_room_key AND u.work_id=c.work_id AND u.evidence_hash=c.evidence_hash JOIN role_work w ON w.owner_id=c.owner_id AND w.source_room_key=c.source_room_key AND w.id=c.work_id LEFT JOIN metadata m ON m.key='stark-role-effort-v1:'||json_array(c.owner_id,c.source_room_key,c.work_id,c.evidence_hash) LEFT JOIN metadata p ON p.key='stark-role-dispatch-plan-v1:'||json_array(c.owner_id,c.source_room_key,c.work_id,c.evidence_hash) WHERE c.owner_id=? AND c.source_room_key=? AND w.task_id=? AND (w.state IN ('complete','cancelled') OR w.evidence_hash=c.evidence_hash) ORDER BY u.observed_at DESC LIMIT 6000",...scopeArgs(s),taskId),
  all(B,'SELECT q.work_id,q.result,q.reviewer_work_id,r.role_key reviewer_role_key,q.observed_at,q.summary,q.evidence_event_id FROM workflow_qa q JOIN role_work w ON w.owner_id=q.owner_id AND w.source_room_key=q.source_room_key AND w.id=q.work_id JOIN role_work r ON r.owner_id=q.owner_id AND r.source_room_key=q.source_room_key AND r.id=q.reviewer_work_id WHERE q.owner_id=? AND q.source_room_key=? AND w.task_id=? ORDER BY q.observed_at,q.id LIMIT 6000',...scopeArgs(s),taskId),
  all(B,'SELECT d.work_id,d.depends_on_work_id,d.summary,d.state,d.observed_at,p.state parent_state,p.valid_until parent_valid_until FROM workflow_dependencies d JOIN role_work w ON w.owner_id=d.owner_id AND w.source_room_key=d.source_room_key AND w.id=d.work_id LEFT JOIN role_work p ON p.owner_id=d.owner_id AND p.source_room_key=d.source_room_key AND p.id=d.depends_on_work_id WHERE d.owner_id=? AND d.source_room_key=? AND w.task_id=?',...scopeArgs(s),taskId)
 ]);
 const c=new Map(),q=new Map(),d=new Map(deps.map(x=>[x.work_id,x]));for(const x of configs)if(!c.has(x.work_id))c.set(x.work_id,x);for(const x of qas){if(!q.has(x.work_id))q.set(x.work_id,[]);const {work_id,...a}=x;q.get(x.work_id).push(a)}
 const now=Date.now(),effective=(state,valid)=>['working','waiting'].includes(state)&&!(Date.parse(valid)>now)?'unknown':state;
 return {works:rows.slice(0,1000).map(w=>{
  const cfg=c.get(w.id),dep=d.get(w.id),state=effective(w.state,w.valid_until);
  let plan=null;try{const x=JSON.parse(cfg?.assigned_plan_json||'null');if(x&&['explicit','inherited','unknown'].includes(x.model_selection)&&(!(x.model_name!=null)||typeof x.model_name==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,99}$/.test(x.model_name)&&!sensitive.test(x.model_name))&&(x.reasoning_effort==null||['none','minimal','low','medium','high','xhigh','max','ultra'].includes(x.reasoning_effort)))plan=x}catch{}
  return {work_id:w.id,task_id:w.task_id,round_id:w.round_id??null,role_key:w.role_key,title:w.dynamic_role,summary:w.summary,state,ledger_state:w.state,started_at:w.started_at,observed_at:w.observed_at,closed_at:w.closed_at,valid_until:w.valid_until,
   model_name:cfg?.model_name??null,model_selection:cfg?.model_selection??'unknown',reasoning_effort:cfg?.reasoning_effort??null,execution_config_observed_at:cfg?.observed_at??null,execution_config_verified:Boolean(cfg),configuration_scope:cfg?(terminal(w.state)?'last_verified':'current'):'unknown',...(plan?{assigned_config_verified:true,assigned_model_selection:plan.model_selection,assigned_model_name:plan.model_name??null,assigned_reasoning_effort:plan.reasoning_effort??null}:{}),
   qa_required:w.qa_required===1,rework_of_work_id:w.rework_of_work_id??null,qa:q.get(w.id)??[],dependency:dep?{work_id:dep.depends_on_work_id,summary:dep.summary,state:dep.state,observed_at:dep.observed_at,dependency_work_state:effective(dep.parent_state,dep.parent_valid_until),is_current:dep.state==='waiting'&&state==='waiting'&&!terminal(dep.parent_state)}:null}
 }),truncated:rows.length>1000||configs.length>=6000||qas.length>=6000};
}
async function artifacts(B,s,env,taskId=null){
 const rows=await all(B,'SELECT a.id AS artifact_id,a.round_id,a.kind,a.source_type,a.source_id,a.observed_at,r.id AS report_id,r.source_message_id,p.task_id AS project_task_id,r.task_id,r.role_key,r.assignment_state,r.title,r.summary,r.delivered_at,r.attachments_json,e.title AS event_title,e.detail AS event_detail,e.task_id AS event_task_id,e.occurred_at AS event_at FROM workflow_artifacts a JOIN workflow_rounds p ON p.owner_id=a.owner_id AND p.source_room_key=a.source_room_key AND p.id=a.round_id LEFT JOIN reports r ON a.source_type=\'report\' AND r.owner_id=a.owner_id AND r.source_room_key=a.source_room_key AND r.id=a.source_id LEFT JOIN events e ON a.source_type=\'event\' AND e.id=a.source_id WHERE a.owner_id=? AND a.source_room_key=?'+(taskId?' AND p.task_id=?':'')+' ORDER BY a.observed_at DESC,a.id DESC LIMIT 1000',...scopeArgs(s),...(taskId?[taskId]:[]));
 return rows.flatMap(x=>{
  if(x.source_type==='report'&&x.task_id===x.project_task_id&&x.assignment_state==='assigned'){return [{...reportDelivery({...x,id:x.report_id},env),artifact_id:x.artifact_id,round_id:x.round_id,kind:x.kind,source_type:x.source_type,state:x.kind==='final'?'delivered':x.kind}]}
  if(x.source_type==='event'&&x.event_task_id===x.project_task_id){return [{artifact_id:x.artifact_id,round_id:x.round_id,kind:x.kind,source_type:x.source_type,source_event_id:x.source_id,report_id:null,task_id:x.project_task_id,title:x.event_title,summary:x.event_detail,delivered_at:x.event_at,role_key:null,attachments:[],state:x.kind,detail_url:null}]}
  return [];
 })
}
async function projectIndex(B,s,env){
 const [ts,ownerMap,rc,pc,dc]=await Promise.all([
  all(B,'SELECT id,title,state,updated_at FROM tasks ORDER BY COALESCE(julianday(updated_at),-1) DESC,id DESC LIMIT 201'),
  ownerAssignments(B,s,env),
  all(B,"SELECT task_id,SUM(CASE WHEN state IN ('closed','cancelled') THEN 0 ELSE 1 END) AS active_rounds,SUM(CASE WHEN state IN ('closed','cancelled') THEN 1 ELSE 0 END) AS history_rounds FROM workflow_rounds WHERE "+scoped+' GROUP BY task_id',...scopeArgs(s)),
  all(B,"SELECT task_id,COUNT(DISTINCT role_key) AS participants_count FROM role_work WHERE "+scoped+" AND task_id IS NOT NULL AND (state='error' OR (state IN ('working','waiting') AND valid_until>?)) GROUP BY task_id",...scopeArgs(s),new Date().toISOString()),
  all(B,'SELECT task_id,COUNT(*) AS delivery_count FROM reports WHERE '+scoped+" AND assignment_state='assigned' GROUP BY task_id",...scopeArgs(s))
 ]);
 const m=rows=>new Map(rows.map(x=>[x.task_id,x])),r=m(rc),p=m(pc),d=m(dc);
 return {projects:ts.slice(0,200).map(x=>({task_id:x.id,title:x.title,state:x.state,updated_at:x.updated_at,owner_role_key:ownerMap.get(x.id)??null,active_rounds:Number(r.get(x.id)?.active_rounds??0),history_rounds:Number(r.get(x.id)?.history_rounds??0),participants_count:Number(p.get(x.id)?.participants_count??0),delivery_count:Number(d.get(x.id)?.delivery_count??0)})),truncated:ts.length>200};
}
async function detail(B,s,env,k){
 if(!id(k,80))fail('INVALID_TASK',400);
 const t=await task(B,k);if(!t)fail('NOT_FOUND',404);
 const [owners,rounds,wp,ds,art,ap,evCount]=await Promise.all([
  ownerAssignments(B,s,env),
  all(B,'SELECT id,task_id,title,summary,owner_role_key,state,opened_at,observed_at,closed_at FROM workflow_rounds WHERE '+scoped+' AND task_id=? ORDER BY opened_at DESC,id DESC LIMIT 201',...scopeArgs(s),k),
  projectWorks(B,s,k),
  deliveries(B,s,env,{taskId:k,limit:50}),
  artifacts(B,s,env,k),
  approvals(B,s,k),
  first(B,'SELECT COUNT(*) total FROM events WHERE task_id=?',k)
 ]);
 const byRound=new Map();for(const w of wp.works)if(w.round_id){if(!byRound.has(w.round_id))byRound.set(w.round_id,[]);byRound.get(w.round_id).push(w)}
 const artByRound=new Map();for(const a of art){if(!artByRound.has(a.round_id))artByRound.set(a.round_id,[]);artByRound.get(a.round_id).push(a)}
 const grouped=rounds.slice(0,200).map(({id,...r})=>{
  const packages=byRound.get(id)??[],deliveries=artByRound.get(id)??[];
  return {...r,round_id:id,packages,deliveries,participant_roles:[...new Set(packages.map(w=>w.role_key))]};
 });
 const unassigned_works=wp.works.filter(w=>!w.round_id),participants_count=new Set(wp.works.filter(w=>['working','waiting','error'].includes(w.state)).map(w=>w.role_key)).size;
 const project={task_id:t.id,title:t.title,state:t.state,updated_at:t.updated_at,owner_role_key:owners.get(k)??null,active_rounds:rounds.filter(r=>!closed(r.state)).length,history_rounds:rounds.filter(r=>closed(r.state)).length,participants_count,delivery_count:ds.deliveries.length};
 const relatedReportIds=new Set(art.filter(a=>a.report_id).map(a=>a.report_id));
 return {project,rounds:grouped,unassigned_works,deliveries:ds.deliveries,delivery_next_cursor:ds.next_cursor,approvals:ap,legacy_history:{event_count:Number(evCount?.total??0),unassigned_work_count:unassigned_works.length,unassigned_delivery_count:ds.deliveries.filter(a=>!relatedReportIds.has(a.report_id)).length,task_history_url:'/api/task-history?task_id='+encodeURIComponent(k)},truncated:wp.truncated||rounds.length>200||Boolean(ds.next_cursor)};
}
function stats(rows,qa,allRows=rows){
 const complete=rows.filter(r=>r.state==='complete'),durations=complete.map(r=>{const start=Date.parse(r.first_working_at),end=Date.parse(r.closed_at);return Number.isFinite(start)&&Number.isFinite(end)&&end>start?end-start:null}).filter(x=>x!==null).sort((a,b)=>a-b);
 const byId=new Map(allRows.map(r=>[r.id,r])),represented=new Set(rows.map(r=>r.id)),reviewByWork=new Map();
 // Explicit rework links are one logical package, not independent chances to
 // inflate first-pass rate. Missing/truncated ancestors are not guessed.
 for(const q of qa){let row=byId.get(q.work_id),seen=new Set();while(row?.rework_of_work_id){if(seen.has(row.id)){row=null;break}seen.add(row.id);row=byId.get(row.rework_of_work_id)}if(!row||!represented.has(row.id))continue;if(!reviewByWork.has(row.id))reviewByWork.set(row.id,[]);reviewByWork.get(row.id).push(q)}
 const reviewed=[...reviewByWork.values()],n=durations.length;
 return {work_count:rows.length,completed_count:complete.length,duration_samples:n,average_duration_ms:n?Math.round(durations.reduce((a,b)=>a+b,0)/n):null,median_duration_ms:n?(n%2?durations[(n-1)/2]:Math.round((durations[n/2-1]+durations[n/2])/2)):null,first_pass_samples:reviewed.length,first_pass_rate:reviewed.length?reviewed.filter(a=>a[0].result==='pass').length/reviewed.length:null,rework_count:reviewed.length?reviewed.reduce((n,a)=>n+a.filter(q=>q.result==='return').length,0):null,rework_samples:reviewed.length};
}
async function metrics(B,s){
 const [works,qa,config]=await Promise.all([
  all(B,"SELECT w.id,w.role_key,w.state,w.closed_at,p.rework_of_work_id,(SELECT MIN(u.observed_at) FROM role_work_updates u WHERE u.owner_id=w.owner_id AND u.source_room_key=w.source_room_key AND u.work_id=w.id AND u.state='working') first_working_at FROM role_work w LEFT JOIN workflow_packages p ON p.owner_id=w.owner_id AND p.source_room_key=w.source_room_key AND p.work_id=w.id WHERE w.owner_id=? AND w.source_room_key=? ORDER BY w.observed_at DESC,w.id DESC LIMIT 5001",...scopeArgs(s)),
  all(B,'SELECT q.work_id,q.result,q.observed_at FROM workflow_qa q WHERE '+scoped+' ORDER BY q.observed_at,q.id LIMIT 20001',...scopeArgs(s)),
  all(B,"SELECT DISTINCT c.work_id,c.model_name,c.model_selection,CASE WHEN m.value='ultra' THEN 'ultra' ELSE c.reasoning_effort END reasoning_effort FROM role_execution_config c LEFT JOIN metadata m ON m.key='stark-role-effort-v1:'||json_array(c.owner_id,c.source_room_key,c.work_id,c.evidence_hash) WHERE c.owner_id=? AND c.source_room_key=? LIMIT 20001",...scopeArgs(s))
 ]);
 const sample=works.slice(0,5000),ids=new Set(sample.map(x=>x.id)),agg=stats(sample,qa.slice(0,20000)),groups=new Map();
 for(const x of config.slice(0,20000)){if(!ids.has(x.work_id))continue;const y={model_name:x.model_name??null,model_selection:x.model_selection??'unknown',reasoning_effort:x.reasoning_effort??null},k=JSON.stringify(y),old=groups.get(k);groups.set(k,{...y,count:(old?.count??0)+1})}
 return {...agg,works_observed:agg.work_count,completed_works:agg.completed_count,by_role:roleKeys.map(k=>({role_key:k,...stats(sample.filter(w=>w.role_key===k),qa.slice(0,20000),sample)})),execution_configs:[...groups.values()],truncated:works.length>5000||qa.length>20000||config.length>20000,definition:{duration:'first verified working observation to confirmed completion; wall time, includes waits, not CPU time',first_pass:'first explicitly recorded independent QA outcome per original logical package; explicit rework links do not inflate denominator',rework:'explicit independent QA returns; no inferred attempts',execution_configs:'distinct verified dispatch configurations per work; repeated refresh not counted; unknown stays null'}};
}
/* Owner-only operational views. Cursors are bound to the view/filter and
   continue the exact record sequence scanned, even when some old accepted
   replacement work is omitted. No inferred work or approval writes. */
const opsPackageCap=160;
const opsWorkColumns="w.id,w.task_id,w.role_key,w.dynamic_role,w.state,w.observed_at,w.valid_until,p.round_id,p.qa_required,p.rework_of_work_id,r.state round_state,r.title round_title,t.title project_title,q.result qa_result,q.observed_at qa_observed_at,d.depends_on_work_id,d.summary dependency_summary,d.state dependency_state,d.observed_at dependency_observed_at,parent.state parent_state,parent.role_key parent_role_key,parent.valid_until parent_valid_until";
const opsWorkFrom=" FROM role_work w LEFT JOIN tasks t ON t.id=w.task_id LEFT JOIN workflow_packages p ON p.owner_id=w.owner_id AND p.source_room_key=w.source_room_key AND p.work_id=w.id LEFT JOIN workflow_rounds r ON r.owner_id=p.owner_id AND r.source_room_key=p.source_room_key AND r.id=p.round_id LEFT JOIN workflow_qa q ON q.owner_id=p.owner_id AND q.source_room_key=p.source_room_key AND q.id=(SELECT q2.id FROM workflow_qa q2 WHERE q2.owner_id=p.owner_id AND q2.source_room_key=p.source_room_key AND q2.work_id=p.work_id ORDER BY q2.observed_at DESC,q2.id DESC LIMIT 1) LEFT JOIN workflow_dependencies d ON d.owner_id=p.owner_id AND d.source_room_key=p.source_room_key AND d.work_id=p.work_id LEFT JOIN role_work parent ON parent.owner_id=d.owner_id AND parent.source_room_key=d.source_room_key AND parent.id=d.depends_on_work_id";
const opsPackPrefix="SELECT * FROM (SELECT g.*,row_number() OVER (PARTITION BY g.round_id ORDER BY g.work_id) AS row_number FROM ("+gatePackagesSql+" WHERE p.owner_id=? AND p.source_room_key=? AND p.round_id IN (";
const opsPackSuffix=")) g) WHERE row_number<=?";
function opsCursor(v,tag){
 if(typeof v!=='string'||v.length>760||!/^[A-Za-z0-9_-]+$/.test(v))fail('INVALID_CURSOR',400);
 try{
  const a=JSON.parse(dec.decode(Uint8Array.from(atob(v.replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0))));
  if(!Array.isArray(a)||a.length!==3||a[0]!==tag||!id(a[2]))throw Error();
  return [utc(a[1]),a[2]];
 }catch{fail('INVALID_CURSOR',400)}
}
function nextOpsCursor(tag,r){
 return btoa(String.fromCharCode(...enc.encode(JSON.stringify([tag,r.observed_at,r.id])))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function opsPage(s,p){
 const view=p.view??'works';
 if(!['works','rounds'].includes(view)||p.task_id!==undefined&&!id(p.task_id,80))fail('INVALID_FILTER',400);
 const limit=limitArg(p.limit,view==='works'?18:8,view==='works'?40:16);
 const tag='workflow-operations:'+view+':'+(p.task_id??'');
 const args=scopeArgs(s),table=view==='works'?'w':'r';
 let projection=view==='works'
  ?"SELECT "+opsWorkColumns+opsWorkFrom+" WHERE w.owner_id=? AND w.source_room_key=? AND (w.state IN ('working','waiting','error') OR (r.state IN ('active','qa') AND (q.result='return' OR (p.qa_required=1 AND w.state='complete' AND q.result IS NULL))))"
  :"SELECT r.id,r.task_id,r.title,r.owner_role_key,r.state,r.observed_at,r.opened_at,t.title project_title,(SELECT a.source_id FROM "+gateReportJoin+" WHERE a.owner_id=r.owner_id AND a.source_room_key=r.source_room_key AND a.round_id=r.id AND "+gateReportClause+" AND f.task_id=r.task_id ORDER BY a.observed_at DESC,a.id DESC LIMIT 1) final_report_id FROM workflow_rounds r LEFT JOIN tasks t ON t.id=r.task_id WHERE r.owner_id=? AND r.source_room_key=? AND r.state IN ('active','qa')";
 if(p.task_id){projection+=' AND '+table+'.task_id=?';args.push(p.task_id)}
 if(p.cursor){const [at,key]=opsCursor(p.cursor,tag);projection+=' AND ('+table+'.observed_at<? OR ('+table+'.observed_at=? AND '+table+'.id<?))';args.push(at,at,key)}
 projection+=' ORDER BY '+table+'.observed_at DESC,'+table+'.id DESC LIMIT ?';args.push(limit+1);
 return {view,limit,tag,projection,args};
}
function groupOpsEvidence(rows){
 const groups=new Map();
 for(const r of rows){if(!groups.has(r.round_id))groups.set(r.round_id,[]);groups.get(r.round_id).push(r)}
 return groups;
}
function classifyOperationalWork(w,gates,now){
 const fresh=state=>['working','waiting'].includes(state);
 if(fresh(w.state)&&(!(Date.parse(w.valid_until)>now)||['closed','cancelled','delivered'].includes(w.round_state)))return {bucket:'unknown',reason:'work_stale'};
 if(w.state==='working')return {bucket:'running',reason:'work_confirmed'};
 if(w.state==='error')return {bucket:'attention',reason:'work_error'};
 if(w.state==='waiting'){
  if(w.dependency_state!=='waiting')return {bucket:'unknown',reason:'wait_unverified'};
  if(w.depends_on_work_id&&terminal(w.parent_state))return {bucket:'unknown',reason:'dependency_terminal'};
  if(w.depends_on_work_id&&(!w.parent_state||fresh(w.parent_state)&&!(Date.parse(w.parent_valid_until)>now)))return {bucket:'unknown',reason:'dependency_stale'};
  return {bucket:'waiting',reason:w.depends_on_work_id?'dependency_verified':'external_wait_verified'};
 }
 if(w.qa_result==='return'){
  const e=gates.get(w.round_id)||[];
  if(e.length>opsPackageCap||!e.some(p=>p.work_id===w.id))return {bucket:'unknown',reason:'qa_evidence_partial'};
  if(evaluateRoundEvidence({packages:e,finalArtifacts:[]}).accepted_work_ids.has(w.id))return null;
  return {bucket:'rework',reason:'qa_returned'};
 }
 if(w.state==='complete'&&w.qa_required===1&&!w.qa_result)return {bucket:'review',reason:'qa_missing'};
 return null;
}
async function operations(B,s,p){
 const page=opsPage(s,p),{view,projection,args,limit,tag}=page;
 const now=Date.now();
 // Read the selected page and its evidence in one D1 batch snapshot; no
 // whole-project scan plus no per-work request. Window cap is per round.
 const byRound=view==='rounds'?'SELECT id FROM page':'SELECT DISTINCT round_id FROM page WHERE qa_result=\'return\' AND round_id IS NOT NULL';
 const [base,evidence]=await B.batch([
  query(B,projection,...args),
  query(B,'WITH page AS ('+projection+') '+opsPackPrefix+byRound+opsPackSuffix,...args,...scopeArgs(s),opsPackageCap+1)
 ]);
 const rows=base.results||[],groups=groupOpsEvidence(evidence.results||[]),shown=rows.slice(0,limit);
 const items=view==='rounds'?shown.map(r=>{
  const packs=groups.get(r.id)||[],partial=packs.length>opsPackageCap;
  const {accepted_work_ids,...gate}=evaluateRoundEvidence({packages:packs,finalArtifacts:r.final_report_id?[r.final_report_id]:[],known:!partial});
  return {round_id:r.id,task_id:r.task_id,project_title:r.project_title,title:r.title,owner_role_key:r.owner_role_key,
   state:r.state,opened_at:r.opened_at,observed_at:r.observed_at,checklist:gate,final_report_id:r.final_report_id??null};
 }):shown.flatMap(w=>{
  const status=classifyOperationalWork(w,groups,now);if(!status)return [];
  return [{work_id:w.id,task_id:w.task_id,project_title:w.project_title,round_id:w.round_id,round_title:w.round_title,role_key:w.role_key,
   title:w.dynamic_role,ledger_state:w.state,observed_at:w.observed_at,valid_until:w.valid_until,...status,
   dependency:w.dependency_state?{work_id:w.depends_on_work_id,role_key:w.parent_role_key,observed_at:w.dependency_observed_at,summary:w.dependency_summary,ledger_state:w.parent_state}:null,
   qa:w.qa_result?{result:w.qa_result,observed_at:w.qa_observed_at}:null,rework_of_work_id:w.rework_of_work_id}];
 });
 return {view,checked_at:new Date(now).toISOString(),items,scanned_count:shown.length,
  next_cursor:rows.length>limit?nextOpsCursor(tag,shown.at(-1)):null,evidence_truncated:[...groups.values()].some(g=>g.length>opsPackageCap)};
}
export async function workflowRoute(req,env){
 const u=new URL(req.url);if(u.pathname!=='/api/workflow'&&!u.pathname.startsWith('/api/workflow/'))return null;
 try{
  const s=scope(req,env);if(req.method!=='GET')fail('METHOD_NOT_ALLOWED',405);const B=env.DB;
  if(u.pathname==='/api/workflow'){
   parseParams(u,[]);const [p,a,m]=await Promise.all([projectIndex(B,s,env),approvals(B,s),metrics(B,s)]);return json({...p,approvals:a,metrics:m});
  }
  // List/receipt detail needed by ordinary navigation; historical metrics
  // remain opt-in through the dedicated existing endpoint.
  if(u.pathname==='/api/workflow/summary'){parseParams(u,[]);const [p,a]=await Promise.all([projectIndex(B,s,env),approvals(B,s)]);return json({...p,approvals:a})}
  if(u.pathname==='/api/workflow/project'){const p=parseParams(u,['task_id']);return json(await detail(B,s,env,p.task_id))}
  if(u.pathname==='/api/workflow/deliveries'){const p=parseParams(u,['task_id','limit','cursor']);if(p.task_id!==undefined&&(!id(p.task_id,80)||!await task(B,p.task_id)))fail('INVALID_TASK',400);const [d,a]=await Promise.all([deliveries(B,s,env,{taskId:p.task_id??null,limit:limitArg(p.limit),cursor:p.cursor??null}),artifacts(B,s,env,p.task_id??null)]);return json({...d,artifacts:a})}
  if(u.pathname==='/api/workflow/operations'){
   if(env.STARK_WORKFLOW_OPERATIONS!=='1')fail('NOT_FOUND',404);const p=parseParams(u,['view','task_id','limit','cursor']);
   return json(await operations(B,s,p));
  }
  if(u.pathname==='/api/workflow/metrics'){parseParams(u,[]);return json(await metrics(B,s))}
  fail('NOT_FOUND',404);
 }catch(e){const x=error(e);return json({error:x.error},x.status)}
}
const st={type:'string'},common={confirmed:{const:true},source_kind:{const:'confirmed_root_workflow'},source_room_key:st,source_ref:st,observed_at:st};
const schema=(properties,required)=>({type:'object',additionalProperties:false,properties:{...common,...properties},required:[...Object.keys(common),...required]});
export const workflowTools=[
 {name:'record_workflow_round',description:'Owner-private root records actual user-authorized round or verified lifecycle advancement. No inferred past rounds; no task execution. Delivery requires actual final report, terminal work and explicit independent QA acceptance or accepted rework.',inputSchema:schema({round_id:st,task_id:st,title:st,summary:st,owner_role_key:{enum:[...roleKeys,null]},action:{enum:['open','advance']},expected_state:{enum:['active','qa','delivered']},state:{enum:['active','qa','delivered','closed','cancelled']}},['round_id','task_id','title','summary','action'])},
 {name:'record_workflow_package',description:'Root links an existing verified role work ID to an actual round. Optional verified wait dependency or explicit rework of a returned package. No agent creation or fabricated state.',inputSchema:schema({round_id:st,work_id:st,qa_required:{type:'boolean'},rework_of_work_id:{type:['string','null']},dependency:{type:'object',additionalProperties:false,properties:{work_id:{type:['string','null']},summary:st,state:{enum:['waiting','resolved']}},required:['summary','state']}},['round_id','work_id'])},
 {name:'record_workflow_qa',description:'Root records actual independent explicit acceptance or return, requiring separate existing reviewer work and real same-task post-start evidence event. Never infer QA from task completion.',inputSchema:schema({qa_id:st,work_id:st,reviewer_work_id:st,evidence_event_id:st,result:{enum:['pass','return']},summary:st},['qa_id','work_id','reviewer_work_id','evidence_event_id','result','summary'])},
 {name:'record_workflow_artifact',description:'Root links a genuinely recorded task event or assigned delivered report to a round as candidate, evidence or final delivery. Final requires actual scoped assigned report, not mock data, no new attachment download URLs.',inputSchema:schema({artifact_id:st,round_id:st,kind:{enum:['candidate','evidence','final']},source_type:{enum:['event','report']},source_id:st},['artifact_id','round_id','kind','source_type','source_id'])},
 {name:'record_workflow_review_execution',description:'Record actually evidenced execution AFTER exact approved review receipt; does not execute or grant permissions. Running first, then real completed/delivery or failed event; explicit retry from error.',inputSchema:schema({review_id:st,receipt_id:st,evidence_event_id:st,state:{enum:['running','succeeded','error']},summary:st},['review_id','receipt_id','evidence_event_id','state','summary'])},
 {name:'read_workflow',description:'Read owner-private true collaboration project index, lifecycle, delivery and measured efficiency; no health, no fabricated history.',inputSchema:{type:'object',additionalProperties:false,properties:{task_id:st,view:{enum:['overview','project','deliveries','metrics']},limit:{type:'integer',minimum:1,maximum:50},cursor:st}}}
];
const handlers={record_workflow_round:recordRound,record_workflow_package:recordPackage,record_workflow_qa:recordQa,record_workflow_artifact:recordArtifact,record_workflow_review_execution:recordExecution};
export async function invokeWorkflowTool(req,env,name,args={}){
 if(!workflowTools.some(t=>t.name===name))return null;
 try{
  let v;
  if(handlers[name])v=await handlers[name](req,env,args);
  else{
   const s=scope(req,env),B=env.DB;only(args,['view','task_id','limit','cursor']);const view=args.view??'overview';
   if(view==='project'){only(args,['view','task_id']);v=await detail(B,s,env,args.task_id)}
   else if(view==='deliveries'){if(args.task_id!==undefined&&(!id(args.task_id,80)||!await task(B,args.task_id)))fail('INVALID_TASK',400);const [d,a]=await Promise.all([deliveries(B,s,env,{taskId:args.task_id??null,limit:limitArg(args.limit),cursor:args.cursor??null}),artifacts(B,s,env,args.task_id??null)]);v={...d,artifacts:a}}
   else if(view==='metrics'){only(args,['view']);v=await metrics(B,s)}
   else if(view==='overview'){only(args,['view']);const [p,a,m]=await Promise.all([projectIndex(B,s,env),approvals(B,s),metrics(B,s)]);v={...p,approvals:a,metrics:m}}
   else fail('INVALID_FILTER',400);
  }
  return {content:[{type:'text',text:JSON.stringify(v)}]};
 }catch(e){return {content:[{type:'text',text:JSON.stringify(error(e))}],isError:true}}
}
