// Read-only owner TVA graph over actual scoped task/request/receipt and
// legacy verified work evidence. Timeline chronology is not a merge. Never
// return opaque native execution/source refs, token/account/body data.
import {createHash} from 'node:crypto';
const validTask=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x);
const projects=['project-1','project-2','project-3','project-4'];
const time=x=>typeof x==='string'&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
const fail=(code,status=400)=>{throw Object.assign(Error(code),{code,status})};
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const short=x=>typeof x==='string'?Array.from(x).slice(0,72).join(''):'';
function cursorEncode(parts){return Buffer.from(JSON.stringify(parts)).toString('base64url')}
function cursorDecode(v,kind,project,task){
 if(typeof v!=='string'||v.length>500||!/^[A-Za-z0-9_-]+$/.test(v))fail('TVA_CURSOR_INVALID');
 let x;try{x=JSON.parse(Buffer.from(v,'base64url').toString('utf8'))}catch{fail('TVA_CURSOR_INVALID')}
 if(!Array.isArray(x)||x.length!==5||x[0]!==kind||x[1]!==project||x[2]!==task||!time(x[3])||typeof x[4]!=='string'||x[4].length>220)fail('TVA_CURSOR_INVALID');
 return x.slice(3)
}
export function createTvaGraph(db,{owner,room,projectLabels,roleLabels,workspaceId,now=Date.now}){
 const scope=[owner,room],gid=(kind,id)=>'g_'+hash([...scope,kind,id]);
 db.function('tva_graph_id',{deterministic:true},(kind,id)=>gid(kind,id));
 const exclusive=' AND NOT EXISTS(SELECT 1 FROM task_project_assignments other WHERE other.task_id=p.task_id AND (other.owner_id<>p.owner_id OR other.source_room_key<>p.source_room_key))';
 const scopeTask=(id,project)=>db.prepare('SELECT t.id taskId,t.title,t.state,t.updated_at updatedAt FROM tasks t JOIN task_project_assignments p ON p.task_id=t.id WHERE p.owner_id=? AND p.source_room_key=? AND p.project_id=? AND p.task_id=?'+exclusive).get(...scope,project,id);
 const terminalWork=(rid,wid)=>{
  const w=db.prepare("SELECT state FROM local_agent_request_works WHERE owner_id=? AND room_key=? AND request_id=? AND work_id=?").get(...scope,rid,wid);
  if(!w||!['completed','failed'].includes(w.state))return null;
  return db.prepare("SELECT receipt_id,payload_json FROM local_agent_request_receipts WHERE owner_id=? AND room_key=? AND request_id=? AND work_id=? AND state='applied' AND json_extract(payload_json,'$.phase')=? ORDER BY rowid DESC LIMIT 1").get(...scope,rid,wid,w.state)
 };
 function graph(query={},detailId=null){
  const allowed=['projectId','taskId','cursor','limit','taskCursor'];
  if(!query||typeof query!=='object'||Object.keys(query).some(k=>!allowed.includes(k))||!projects.includes(query.projectId)||query.taskId!==undefined&&!validTask(query.taskId)||query.limit!==undefined&&(!/^\d{1,3}$/.test(String(query.limit))||!Number.isInteger(Number(query.limit))||Number(query.limit)<1||Number(query.limit)>200))fail('TVA_FILTER_INVALID');
  const project=query.projectId,task=query.taskId??null,limit=Number(query.limit??100);
  // Entire projection below is synchronous against this single SQLite
  // connection. Cache only exact same-scope results within this request;
  // no cache survives a read, owner/project change, receipt or binding.
  const taskMemo=new Map(),workMemo=new Map(),terminalMemo=new Map();
  const memo=(cache,key,fn)=>{if(!cache.has(key))cache.set(key,fn());return cache.get(key)};
  const lookupTask=id=>memo(taskMemo,id,()=>scopeTask(id,project));
  const lookupTerminal=(rid,wid)=>memo(terminalMemo,rid+'\0'+wid,()=>terminalWork(rid,wid));
  const selected=task?lookupTask(task):null;if(task&&!selected)fail('TVA_TASK_NOT_FOUND',404);
  const counts=new Map(db.prepare('SELECT p.project_id,COUNT(*) n FROM task_project_assignments p JOIN tasks t ON t.id=p.task_id WHERE p.owner_id=? AND p.source_room_key=?'+exclusive+' GROUP BY p.project_id').all(...scope).map(x=>[x.project_id,x.n]));
  const groups=projects.map(id=>({id,label:projectLabels[id]||id,taskCount:counts.get(id)??0}));
  let tc='',tbind=[...scope,project];
  if(query.taskCursor!==undefined){const [ts,id]=cursorDecode(query.taskCursor,'tasks',project,null);tc=' AND (t.updated_at,t.id)<(?,?)';tbind.push(ts,id)}
  const taskRows=db.prepare('SELECT t.id AS taskId,t.title,t.state,t.updated_at AS updatedAt FROM tasks t JOIN task_project_assignments p ON p.task_id=t.id WHERE p.owner_id=? AND p.source_room_key=? AND p.project_id=?'+exclusive+tc+' ORDER BY t.updated_at DESC,t.id DESC LIMIT 51').all(...tbind);
  const tasks=taskRows.slice(0,50),lastTask=tasks.at(-1),taskNextCursor=taskRows.length>50&&time(lastTask.updatedAt)?cursorEncode(['tasks',project,null,lastTask.updatedAt,lastTask.taskId]):null;
  let where='1=1',params=[...scope,project,...(task?[task]:[])];
  if(query.cursor!==undefined){const [ts,id]=cursorDecode(query.cursor,'nodes',project,task);where='(observed_at,sort_id)<(?,?)';params.push(ts,id)}
  if(detailId){where='tva_graph_id(kind,raw_id)=?';params.push(detailId)}
  // Each branch uses the same selected-task owner/project scope. Old
  // request-projected event/work rows are not duplicated as legacy evidence.
  const sql=`WITH selected_tasks AS (
    SELECT p.owner_id,p.source_room_key AS room_key,t.id AS task_id,t.title,t.state,t.updated_at
    FROM task_project_assignments p JOIN tasks t ON t.id=p.task_id
    WHERE p.owner_id=? AND p.source_room_key=? AND p.project_id=? ${exclusive} ${task?'AND t.id=?':''}
   ), nodes(kind,raw_id,task_id,request_id,work_id,role_key,observed_at,status,label,confirmed,evidence,branch_status) AS (
    SELECT 'task',t.task_id,t.task_id,NULL,NULL,NULL,
      COALESCE((SELECT MIN(e.occurred_at) FROM events e WHERE e.task_id=t.task_id AND
       (NOT EXISTS(SELECT 1 FROM task_sync_outbox o WHERE o.event_id=e.id) OR EXISTS(SELECT 1 FROM task_sync_outbox o WHERE o.event_id=e.id AND o.owner_id=t.owner_id AND o.source_room_key=t.room_key AND o.state='applied'))),t.updated_at),t.state,t.title,1,'task_record',NULL FROM selected_tasks t
    UNION ALL SELECT 'request',r.request_id,r.task_id,r.request_id,NULL,r.role_key,r.created_at,r.state,r.title,1,'explicit_user_request',NULL FROM local_agent_requests r JOIN selected_tasks t ON t.task_id=r.task_id AND t.owner_id=r.owner_id AND t.room_key=r.room_key WHERE r.kind='task'
    UNION ALL SELECT 'intent',w.work_id,r.task_id,r.request_id,w.work_id,w.role_key,w.created_at,'intent',CASE w.purpose WHEN 'review' THEN '验收意图' WHEN 'aggregate' THEN '汇总意图' ELSE '派工意图' END,0,'durable_dispatch_intent',w.state
     FROM local_agent_request_works w JOIN local_agent_requests r USING(owner_id,room_key,request_id) JOIN selected_tasks t ON t.task_id=r.task_id AND t.owner_id=r.owner_id AND t.room_key=r.room_key
    UNION ALL SELECT CASE WHEN a.work_id IS NULL THEN 'aggregate' ELSE 'work_receipt' END,a.receipt_id,r.task_id,r.request_id,a.work_id,COALESCE(w.role_key,r.role_key),
     json_extract(a.payload_json,'$.observedAt'),COALESCE(json_extract(a.payload_json,'$.phase'),json_extract(a.payload_json,'$.result')),
     CASE WHEN a.work_id IS NULL THEN '实际汇总' ELSE CASE json_extract(a.payload_json,'$.phase') WHEN 'dispatched' THEN '确认派发' WHEN 'progress' THEN '进展回执' WHEN 'completed' THEN '工作完成' ELSE '工作失败' END END,
     1,'applied_local_receipt',w.state
     FROM local_agent_request_receipts a JOIN local_agent_requests r USING(owner_id,room_key,request_id)
      JOIN selected_tasks t ON t.task_id=r.task_id AND t.owner_id=r.owner_id AND t.room_key=r.room_key
      LEFT JOIN local_agent_request_works w ON w.owner_id=a.owner_id AND w.room_key=a.room_key AND w.request_id=a.request_id AND w.work_id=a.work_id
     WHERE a.state='applied'
    UNION ALL SELECT 'local_report',p.id,p.task_id,p.request_id,p.work_id,p.role_key,p.stored_at,'delivered',p.title,1,'actual_local_report',NULL FROM local_request_reports p JOIN selected_tasks t ON t.task_id=p.task_id AND t.owner_id=p.owner_id AND t.room_key=p.room_key
    UNION ALL SELECT 'local_review',q.id,p.task_id,p.request_id,p.work_id,p.role_key,q.requested_at,q.status,q.title,1,'actual_review_request',NULL FROM local_request_reviews q JOIN local_request_reports p ON p.owner_id=q.owner_id AND p.room_key=q.room_key AND p.id=q.report_id JOIN selected_tasks t ON t.task_id=p.task_id AND t.owner_id=p.owner_id AND t.room_key=p.room_key
    UNION ALL SELECT 'local_decision',q.receipt_id,p.task_id,p.request_id,p.work_id,NULL,q.decided_at,q.status,CASE q.status WHEN 'approved' THEN '用户确认' ELSE '用户退回' END,1,'owner_review_receipt',NULL FROM local_request_reviews q JOIN local_request_reports p ON p.owner_id=q.owner_id AND p.room_key=q.room_key AND p.id=q.report_id JOIN selected_tasks t ON t.task_id=p.task_id AND t.owner_id=p.owner_id AND t.room_key=p.room_key WHERE q.receipt_id IS NOT NULL AND q.decided_at IS NOT NULL
    UNION ALL SELECT 'legacy_event',e.id,t.task_id,NULL,NULL,NULL,e.occurred_at,e.kind,e.title,1,'recorded_task_event',NULL FROM events e JOIN selected_tasks t ON t.task_id=e.task_id
      WHERE NOT EXISTS(SELECT 1 FROM local_agent_requests r WHERE r.request_event_id=e.id)
        AND NOT EXISTS(SELECT 1 FROM local_agent_request_receipts a WHERE a.event_id=e.id)
        AND (NOT EXISTS(SELECT 1 FROM task_sync_outbox o WHERE o.event_id=e.id) OR EXISTS(SELECT 1 FROM task_sync_outbox o WHERE o.event_id=e.id AND o.owner_id=t.owner_id AND o.source_room_key=t.room_key AND o.state='applied'))
        AND NOT EXISTS(SELECT 1 FROM task_project_assignments other WHERE other.task_id=t.task_id AND (other.owner_id<>t.owner_id OR other.source_room_key<>t.room_key))
    UNION ALL SELECT 'legacy_work',w.id,t.task_id,NULL,w.id,w.role_key,w.started_at,w.state,w.dynamic_role,1,'recorded_role_work',w.state FROM role_work w JOIN selected_tasks t ON t.task_id=w.task_id AND t.owner_id=w.owner_id AND t.room_key=w.source_room_key WHERE w.id NOT LIKE 'request-work-%'
    UNION ALL SELECT 'legacy_work_update',w.id||':'||u.evidence_hash,t.task_id,NULL,w.id,w.role_key,u.observed_at,u.state,'工作观察',1,'recorded_role_observation',w.state FROM role_work_updates u JOIN role_work w ON w.owner_id=u.owner_id AND w.source_room_key=u.source_room_key AND w.id=u.work_id JOIN selected_tasks t ON t.task_id=w.task_id AND t.owner_id=w.owner_id AND t.room_key=w.source_room_key WHERE w.id NOT LIKE 'request-work-%'
    UNION ALL SELECT 'legacy_round',r.id||':'||e.revision_hash,t.task_id,NULL,NULL,r.owner_role_key,e.observed_at,e.state,r.title,1,'recorded_round_state',NULL FROM workflow_round_events e JOIN workflow_rounds r ON r.owner_id=e.owner_id AND r.source_room_key=e.source_room_key AND r.id=e.round_id JOIN selected_tasks t ON t.task_id=r.task_id AND t.owner_id=r.owner_id AND t.room_key=r.source_room_key
    UNION ALL SELECT 'legacy_qa',q.id,t.task_id,NULL,q.reviewer_work_id,reviewer.role_key,q.observed_at,q.result,CASE q.result WHEN 'pass' THEN '独立验收通过' ELSE '返回修改' END,1,'recorded_qa_evidence',reviewer.state FROM workflow_qa q JOIN workflow_packages p ON p.owner_id=q.owner_id AND p.source_room_key=q.source_room_key AND p.work_id=q.work_id JOIN workflow_rounds r ON r.owner_id=p.owner_id AND r.source_room_key=p.source_room_key AND r.id=p.round_id JOIN role_work w ON w.owner_id=p.owner_id AND w.source_room_key=p.source_room_key AND w.id=p.work_id JOIN role_work reviewer ON reviewer.owner_id=q.owner_id AND reviewer.source_room_key=q.source_room_key AND reviewer.id=q.reviewer_work_id AND reviewer.task_id=r.task_id JOIN selected_tasks t ON t.task_id=r.task_id AND t.owner_id=r.owner_id AND t.room_key=r.source_room_key
    UNION ALL SELECT 'legacy_artifact',a.id,t.task_id,NULL,NULL,r.owner_role_key,a.observed_at,a.kind,CASE a.kind WHEN 'final' THEN '最终交付记录' WHEN 'candidate' THEN '候选交付' ELSE '交付证据' END,1,'recorded_artifact',NULL FROM workflow_artifacts a JOIN workflow_rounds r ON r.owner_id=a.owner_id AND r.source_room_key=a.source_room_key AND r.id=a.round_id JOIN selected_tasks t ON t.task_id=r.task_id AND t.owner_id=r.owner_id AND t.room_key=r.source_room_key WHERE (
      (a.source_type='event' AND EXISTS(SELECT 1 FROM events e WHERE e.id=a.source_id AND e.task_id=t.task_id)) OR
      (a.source_type='report' AND EXISTS(SELECT 1 FROM reports p WHERE p.id=a.source_id AND p.owner_id=t.owner_id AND p.source_room_key=t.room_key AND p.task_id=t.task_id)))
   ), ordered AS (SELECT *,kind||':'||raw_id AS sort_id FROM nodes)
   SELECT * FROM ordered WHERE ${where} ORDER BY observed_at DESC,sort_id DESC LIMIT ?`;
  const raw=db.prepare(sql).all(...params,limit+1),page=raw.slice(0,limit),last=page.at(-1);
  const nodes=[],edges=new Map();
  function edge(fromKind,from,toKind,to,kind,confirmed,relationStatus=null){
   if(!from||!to)return;const a=gid(fromKind,from),b=gid(toKind,to);if(a===b)return;
   const id=gid('edge',[a,b,kind]);edges.set(id,{id,from:a,to:b,kind,confirmed,...(relationStatus?{relationStatus}:{})})
  }
  const prevReceipt=r=>db.prepare("SELECT receipt_id FROM local_agent_request_receipts WHERE owner_id=? AND room_key=? AND request_id=? AND work_id=? AND state='applied' AND rowid<(SELECT rowid FROM local_agent_request_receipts WHERE owner_id=? AND room_key=? AND request_id=? AND receipt_id=?) ORDER BY rowid DESC LIMIT 1").get(...scope,r.request_id,r.work_id,...scope,r.request_id,r.raw_id);
  const workAt=(rid,wid)=>memo(workMemo,rid+'\0'+wid,()=>db.prepare('SELECT * FROM local_agent_request_works WHERE owner_id=? AND room_key=? AND request_id=? AND work_id=?').get(...scope,rid,wid));
  const sameLegacyTask=(wid,taskId)=>!!db.prepare('SELECT 1 FROM role_work WHERE owner_id=? AND source_room_key=? AND id=? AND task_id=? AND id NOT LIKE \'request-work-%\'').get(...scope,wid,taskId);
  for(const r of page){
   if(!time(r.observed_at))continue;
   const workBranch=r.work_id?(r.kind.startsWith('legacy_')?gid('legacy_branch',r.work_id):gid('branch',r.work_id)):null,lane=['local_review','local_decision','legacy_qa'].includes(r.kind)?'review':workBranch?'branch':'main';
   let status=r.status,confirmed=r.confirmed===1;
   if(r.kind==='local_review'&&status==='pending'){
    const q=db.prepare('SELECT expires_at FROM local_request_reviews WHERE owner_id=? AND room_key=? AND id=?').get(...scope,r.raw_id);
    if(q?.expires_at&&Date.parse(q.expires_at)<=now())status='expired'
   }
   nodes.push({id:gid(r.kind,r.raw_id),kind:r.kind,lane,branchId:workBranch,taskId:r.task_id,taskTitle:lookupTask(r.task_id)?.title??'',requestId:r.request_id??null,roleKey:r.role_key??null,roleLabel:r.role_key?roleLabels[r.role_key]?.name??r.role_key:null,observedAt:r.observed_at,status,label:short(r.label),confirmed,evidence:r.evidence,branchStatus:r.branch_status??null});
   if(r.kind==='request')edge('task',r.task_id,'request',r.raw_id,'receipt',true);
   if(r.kind==='intent'){
    edge('request',r.request_id,'intent',r.raw_id,'branch',false,'intent');
    const w=workAt(r.request_id,r.work_id);
    if(w?.review_of_work_id){const p=lookupTerminal(r.request_id,w.review_of_work_id);if(p)edge('work_receipt',p.receipt_id,'intent',r.raw_id,'review',false,'intent')}
    if(w?.revises_work_id){const p=lookupTerminal(r.request_id,w.revises_work_id);if(p)edge('work_receipt',p.receipt_id,'intent',r.raw_id,'revision',false,'intent')}
   }
   if(r.kind==='work_receipt'||r.kind==='aggregate'){
    const saved=db.prepare('SELECT payload_json FROM local_agent_request_receipts WHERE owner_id=? AND room_key=? AND request_id=? AND receipt_id=? AND state=\'applied\'').get(...scope,r.request_id,r.raw_id);
    let p;try{p=JSON.parse(saved?.payload_json||'null')}catch{}
    if(!p)continue;
    if(r.kind==='work_receipt'){
     const previous=p.phase==='dispatched'?null:prevReceipt(r);
     edge(previous?'work_receipt':'intent',previous?.receipt_id??r.work_id,'work_receipt',r.raw_id,p.phase==='dispatched'?'dispatch':p.phase==='progress'?'progress':'receipt',true);
     const w=workAt(r.request_id,r.work_id);
     if(p.phase==='completed'&&w?.purpose==='review'&&w.review_of_work_id){
      const original=lookupTerminal(r.request_id,w.review_of_work_id);if(original)edge('work_receipt',original.receipt_id,'work_receipt',r.raw_id,'review',true,w.verdict)
     }
     if(p.phase==='dispatched'&&w?.revises_work_id){const original=lookupTerminal(r.request_id,w.revises_work_id);if(original)edge('work_receipt',original.receipt_id,'work_receipt',r.raw_id,'revision',true)}
    }else if(p.result==='completed'&&Array.isArray(p.acceptedWorkIds)){
     edge('request',r.request_id,'aggregate',r.raw_id,'receipt',true);
     for(const wid of p.acceptedWorkIds.slice(0,64)){
      const final=lookupTerminal(r.request_id,wid);
      if(final&&JSON.parse(final.payload_json).phase==='completed')edge('work_receipt',final.receipt_id,'aggregate',r.raw_id,'merge',true,'accepted')
     }
    }else edge('request',r.request_id,'aggregate',r.raw_id,'receipt',true)
   }
   if(r.kind==='local_report'){
    const p=db.prepare('SELECT evidence_receipt_id,previous_review_id FROM local_request_reports WHERE owner_id=? AND room_key=? AND id=?').get(...scope,r.raw_id);
    if(p){edge('work_receipt',p.evidence_receipt_id,r.kind,r.raw_id,'receipt',true);if(p.previous_review_id)edge('local_review',p.previous_review_id,r.kind,r.raw_id,'revision',true)}
   }
   if(r.kind==='local_review'){
    const q=db.prepare('SELECT report_id FROM local_request_reviews WHERE owner_id=? AND room_key=? AND id=?').get(...scope,r.raw_id);if(q)edge('local_report',q.report_id,r.kind,r.raw_id,'review',true)
   }
   if(r.kind==='local_decision'){
    const q=db.prepare('SELECT id FROM local_request_reviews WHERE owner_id=? AND room_key=? AND receipt_id=?').get(...scope,r.raw_id);if(q)edge('local_review',q.id,r.kind,r.raw_id,'review',true,status)
   }
   if(r.kind==='legacy_work'){
    edge('task',r.task_id,r.kind,r.raw_id,'branch',true);
    const p=db.prepare('SELECT rework_of_work_id FROM workflow_packages WHERE owner_id=? AND source_room_key=? AND work_id=?').get(...scope,r.work_id),d=db.prepare('SELECT depends_on_work_id,state FROM workflow_dependencies WHERE owner_id=? AND source_room_key=? AND work_id=?').get(...scope,r.work_id);
    if(p?.rework_of_work_id&&sameLegacyTask(p.rework_of_work_id,r.task_id))edge('legacy_work',p.rework_of_work_id,r.kind,r.raw_id,'revision',true);
    if(d?.depends_on_work_id&&sameLegacyTask(d.depends_on_work_id,r.task_id))edge('legacy_work',d.depends_on_work_id,r.kind,r.raw_id,'dependency',true,d.state)
   }
   if(r.kind==='legacy_work_update')edge('legacy_work',r.work_id,r.kind,r.raw_id,'progress',true);
   if(r.kind==='legacy_qa'){
    const q=db.prepare('SELECT work_id,reviewer_work_id,result FROM workflow_qa WHERE owner_id=? AND source_room_key=? AND id=?').get(...scope,r.raw_id);
    if(q){if(sameLegacyTask(q.work_id,r.task_id))edge('legacy_work',q.work_id,r.kind,r.raw_id,'review',true,q.result);if(sameLegacyTask(q.reviewer_work_id,r.task_id))edge('legacy_work',q.reviewer_work_id,r.kind,r.raw_id,'review',true,q.result)}
   }
  }
  if(detailId){
   const r=page[0],node=nodes[0];if(!r||!node)fail('TVA_NODE_NOT_FOUND',404);
   return {node,task:lookupTask(r.task_id),detail:nodeDetail(r)}
  }
  const nextCursor=raw.length>limit&&last&&time(last.observed_at)?cursorEncode(['nodes',project,task,last.observed_at,last.sort_id]):null;
  return {workspaceId,project:groups.find(p=>p.id===project),projects:groups,task:selected??null,tasks,taskNextCursor,
   nodes,edges:[...edges.values()],nextCursor,partial:!!nextCursor||!!taskNextCursor}
 }
 // Detail is owner-only, re-resolved in the exact project instead of trusting
 // a client-supplied raw work ID. Only recorded text is returned; no opaque
 // native refs or credentials, and no generated substitute for missing output.
 function nodeDetail(r){
  let summary=null,output=null,outputKind=null;const cap=65536;
  const parse=p=>{try{return JSON.parse(p||'null')}catch{return null}};
  const stored=(kind,id)=>db.prepare("SELECT payload_json FROM local_agent_request_receipts WHERE owner_id=? AND room_key=? AND request_id=? AND "+kind+"=? AND state='applied' ORDER BY rowid DESC LIMIT 1").get(...scope,r.request_id,id);
  if(r.kind==='task')summary=db.prepare('SELECT summary FROM tasks WHERE id=?').get(r.task_id)?.summary;
  else if(r.kind==='request')summary=db.prepare('SELECT message FROM local_agent_requests WHERE owner_id=? AND room_key=? AND request_id=?').get(...scope,r.request_id)?.message;
  else if(r.kind==='intent'||r.kind==='work_receipt'||r.kind==='aggregate'){
   if(r.kind==='intent')summary=db.prepare('SELECT summary FROM local_agent_request_works WHERE owner_id=? AND room_key=? AND request_id=? AND work_id=?').get(...scope,r.request_id,r.work_id)?.summary;
   const a=stored(r.kind==='intent'?'work_id':'receipt_id',r.kind==='intent'?r.work_id:r.raw_id),p=parse(a?.payload_json);
   if(p){if(r.kind!=='intent')summary=p.summary;output=r.kind==='aggregate'?p.reply:p.message;if(typeof output==='string')outputKind=r.kind==='aggregate'?'aggregate_reply':'work_receipt'}
  }else if(r.kind==='local_report'){
   const a=db.prepare('SELECT summary,body FROM local_request_reports WHERE owner_id=? AND room_key=? AND id=?').get(...scope,r.raw_id);summary=a?.summary;output=a?.body;if(typeof output==='string')outputKind='local_report'
  }else if(r.kind==='local_review'||r.kind==='local_decision'){
   const a=db.prepare('SELECT decision,scope,feedback FROM local_request_reviews WHERE owner_id=? AND room_key=? AND '+(r.kind==='local_review'?'id':'receipt_id')+'=?').get(...scope,r.raw_id);summary=r.kind==='local_review'?a?.decision:a?.feedback;
  }else if(r.kind==='legacy_event'){
   output=db.prepare('SELECT detail FROM events WHERE id=? AND task_id=?').get(r.raw_id,r.task_id)?.detail;if(typeof output==='string')outputKind='recorded_event'
  }else if(r.kind==='legacy_work'||r.kind==='legacy_work_update')summary=db.prepare('SELECT summary FROM role_work WHERE owner_id=? AND source_room_key=? AND id=? AND task_id=?').get(...scope,r.work_id,r.task_id)?.summary;
  else if(r.kind==='legacy_round')summary=db.prepare('SELECT r.summary FROM workflow_rounds r JOIN workflow_round_events a ON a.owner_id=r.owner_id AND a.source_room_key=r.source_room_key AND a.round_id=r.id WHERE r.owner_id=? AND r.source_room_key=? AND r.task_id=? AND r.id||\':\'||a.revision_hash=?').get(...scope,r.task_id,r.raw_id)?.summary;
  else if(r.kind==='legacy_qa')summary=db.prepare('SELECT summary FROM workflow_qa WHERE owner_id=? AND source_room_key=? AND id=?').get(...scope,r.raw_id)?.summary;
  else if(r.kind==='legacy_artifact'){
   const a=db.prepare('SELECT source_type,source_id FROM workflow_artifacts WHERE owner_id=? AND source_room_key=? AND id=?').get(...scope,r.raw_id);
   if(a?.source_type==='event'){output=db.prepare('SELECT detail FROM events WHERE id=? AND task_id=?').get(a.source_id,r.task_id)?.detail;if(typeof output==='string')outputKind='recorded_event'}
   if(a?.source_type==='report'){const p=db.prepare('SELECT summary,body FROM reports WHERE owner_id=? AND source_room_key=? AND task_id=? AND id=?').get(...scope,r.task_id,a.source_id);summary=p?.summary;output=p?.body;if(typeof output==='string')outputKind='recorded_report'}
  }
  const t=typeof summary==='string'?summary:null,o=typeof output==='string'?output:null;
  return {summary:t?.slice(0,cap)??null,output:o?.slice(0,cap)??null,outputKind,truncated:(t?.length??0)>cap||(o?.length??0)>cap}
 }
 function detail(query){
  if(!query||Object.keys(query).some(k=>!['projectId','id'].includes(k))||!projects.includes(query.projectId)||typeof query.id!=='string'||!/^g_[a-f0-9]{64}$/.test(query.id))fail('TVA_FILTER_INVALID');
  return graph({projectId:query.projectId},query.id)
 }
 return {graph,detail}
}
