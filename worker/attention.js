import {resolveWorkspaceIdentity} from './workspace-adapter.js';
// Owner-only read projection. A recorded pending review is a decision request;
// needs_attention is only a factual task condition and cannot create a review.
const reviewColumns='id,sequence,source_kind,source_channel,source_message_id,source_request_id,task_id,title,decision,scope,requested_at,expires_at,verified_at,stored_at,requires_native_approval,request_hash,status,decided_at,decision_verified_at,decision_source,decision_source_id,receipt_id';
const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'content-type':'application/json;charset=utf-8','cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}});
const scopePrefix=async(owner,room)=>'stark-attention-v1:'+(await digest([owner,room]))+':';
async function digest(x){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(x)))),n=>n.toString(16).padStart(2,'0')).join('')}
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const taskId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x);
const validText=x=>typeof x==='string'&&x.trim().length>0&&x.length<=1000&&!/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(x)&&!/(?:-----BEGIN [A-Z ]*PRIVATE KEY-----|\bsk-(?:proj-)?[A-Za-z0-9_-]{19,}|\b(?:ghp|gho|github_pat)_[A-Za-z0-9_]{20,}|\bAuthorization\s*:\s*Bearer\s+[A-Za-z0-9_.-]{12,}|[?&](?:access_token|signature|sig|token)=|sandbox:\/)/i.test(x);
const fields=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const revision=t=>digest([t.task_id,t.title,t.summary,t.updated_at]);
async function body(req,maxBytes=8192){if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||''))return null; const reader=req.body?.getReader();if(!reader)return null;let n=0,txt='',dec=new TextDecoder();try{for(;;){const q=await reader.read();if(q.done)break;n+=q.value.length;if(n>maxBytes){await reader.cancel();return null}txt+=dec.decode(q.value,{stream:true})}return JSON.parse(txt+dec.decode())}catch{return null}}
function fail(code,status){throw Object.assign(new Error(code),{code,status})}
const result=e=>({error:e.code||'ATTENTION_UNAVAILABLE',status:e.status||503});
function auth(req,env){const {owner,sceneOwner,room,identity:id}=resolveWorkspaceIdentity(req,env);if(env.STARK_RELEASE_UI!=='1'||env.SCENE_STAGE_ENABLED==='1')fail('NOT_FOUND',404);if(typeof owner!=='string'||!owner||owner!==sceneOwner||typeof room!=='string'||room.length>180||!/^[A-Za-z0-9_.:-]+$/.test(room))fail('OWNER_SCOPE_NOT_CONFIGURED',503);if(!id||id.length>250)fail('UNAUTHENTICATED',401);if(owner!==id||req.headers.get('sec-fetch-site')==='cross-site'||req.headers.get('origin')&&req.headers.get('origin')!==new URL(req.url).origin)fail('FORBIDDEN',403);return {owner,room}}
const currentCondition=(B,id)=>B.prepare("SELECT id AS task_id,title,summary,updated_at FROM tasks WHERE id=? AND state='needs_attention'").bind(id);
// In v14 a condition is informational until explicitly acknowledged by the
// authenticated owner. Reading it never executes a task or resolves feedback.
const acknowledgementEnabled=env=>['v14','v15','v16','v17','v18','v19'].includes(env.STARK_SCENE_GENERATION)&&env.STARK_RELEASE_UI==='1'&&env.SCENE_STAGE_ENABLED!=='1'&&(env.STARK_SCENE_GENERATION==='v14'?env.SCENE_V14_STAGE!=='1':env.STARK_SCENE_GENERATION==='v15'?env.SCENE_V15_STAGE!=='1':env.STARK_SCENE_GENERATION==='v16'?env.SCENE_V16_STAGE!=='1':env.SCENE_V17_STAGE!=='1');
const bulkEnabled=env=>acknowledgementEnabled(env)&&['v15','v16','v17','v18','v19'].includes(env.STARK_SCENE_GENERATION);
const reviewReadPrefix=async(owner,room)=>'stark-review-seen-v1:'+(await digest([owner,room]))+':';
const reviewReadRevision=(id,requestHash)=>digest([id,requestHash]);
const ackPrefix=async(owner,room)=>'stark-attention-ack-v1:'+(await digest([owner,room]))+':';
function safeChatUrl(value){try{const u=new URL(value);if(u.protocol!=='https:'||u.hostname!=='chatgpt.com'||u.username||u.password||u.port||u.hash)return null;if(/^\/c\/[a-zA-Z0-9_-]{5,180}$/.test(u.pathname)&&!u.search)return u.href;if(u.pathname==='/dots'&&u.searchParams.get('id')&&[...u.searchParams.keys()].every(k=>['id','message_id'].includes(k)&&u.searchParams.getAll(k).length===1)&&[...u.searchParams.values()].every(v=>/^[A-Za-z0-9_.~:-]{1,350}$/.test(v)))return u.href;return null}catch{return null}}
async function acknowledge(req,env,s){
 if(!acknowledgementEnabled(env))fail('NOT_FOUND',404);
 if(req.headers.get('origin')!==new URL(req.url).origin)fail('FORBIDDEN_ORIGIN',403);
 const x=await body(req);if(!fields(x,['task_id','expected_updated_at','expected_revision'])||!taskId(x.task_id)||typeof x.expected_updated_at!=='string'||!hex(x.expected_revision))fail('INVALID_ACKNOWLEDGEMENT',422);
 const B=env.DB,at=new Date().toISOString(),key=(await ackPrefix(s.owner,s.room))+x.expected_revision;
 const prior=await B.prepare('SELECT value FROM metadata WHERE key=?').bind(key).first();
 if(prior){const a=JSON.parse(prior.value);if(a.task_id!==x.task_id||a.condition_updated_at!==x.expected_updated_at||a.revision!==x.expected_revision)fail('ACKNOWLEDGEMENT_CONFLICT',409);return {acknowledgement:a,duplicate:true}}
 const t=await currentCondition(B,x.task_id).first();
 if(!t||t.updated_at!==x.expected_updated_at||await revision(t)!==x.expected_revision)fail('STALE_CONDITION',409);
 const ack={task_id:t.task_id,condition_updated_at:t.updated_at,revision:x.expected_revision,acknowledged_at:at};
 const a=await B.batch([
   B.prepare("INSERT INTO metadata(key,value) SELECT ?,? FROM tasks t WHERE t.id=? AND t.state='needs_attention' AND t.title=? AND t.summary=? AND t.updated_at=? AND NOT EXISTS(SELECT 1 FROM review_requests r WHERE r.owner_id=? AND r.source_room_key=? AND r.task_id=t.id AND r.status='pending' AND (r.expires_at IS NULL OR r.expires_at>?)) ON CONFLICT(key) DO NOTHING").bind(key,JSON.stringify(ack),t.task_id,t.title,t.summary,t.updated_at,s.owner,s.room,at),
   B.prepare('SELECT value FROM metadata WHERE key=?').bind(key)
 ]);
 const stored=a[1]?.results?.[0];if(!stored)fail('STALE_CONDITION',409);
 const value=JSON.parse(stored.value);if(value.task_id!==t.task_id||value.revision!==x.expected_revision||value.condition_updated_at!==x.expected_updated_at)fail('ACKNOWLEDGEMENT_CONFLICT',409);
 return {acknowledgement:value,duplicate:!a[0]?.meta?.changes}
}


async function acknowledgeBucket(req,env,s){
 if(!bulkEnabled(env))fail('NOT_FOUND',404);
 const at=new Date().toISOString();
 if(req.headers.get('origin')!==new URL(req.url).origin)fail('FORBIDDEN_ORIGIN',403);
 const x=await body(req,65536);
 if(!fields(x,['bucket','items'])||!['conditions','reviews'].includes(x.bucket)||!Array.isArray(x.items)||x.items.length<1||x.items.length>40)fail('INVALID_ACKNOWLEDGEMENT_BATCH',422);
 const conditions=x.bucket==='conditions',idKey=conditions?'task_id':'review_id',seen=new Set();
 for(const i of x.items){
  if(conditions?(!fields(i,['task_id','expected_updated_at','expected_revision'])||!taskId(i.task_id)||typeof i.expected_updated_at!=='string'||i.expected_updated_at.length>120||!hex(i.expected_revision)):(!fields(i,['review_id','expected_request_hash'])||!hex(i.review_id)||!hex(i.expected_request_hash)))fail('INVALID_ACKNOWLEDGEMENT_BATCH',422);
  if(seen.has(i[idKey]))fail('INVALID_ACKNOWLEDGEMENT_BATCH',422);seen.add(i[idKey]);
 }
 const B=env.DB,keys=conditions?await ackPrefix(s.owner,s.room):await reviewReadPrefix(s.owner,s.room),pre=new Map();
 // Digest validation stays in JS, and every insert rechecks the same exact raw
 // task/approval state atomically. Only supplied snapshot IDs may be read.
 if(conditions){const ids=x.items.map(i=>i.task_id),r=await B.prepare("SELECT id AS task_id,title,summary,updated_at FROM tasks WHERE state='needs_attention' AND id IN ("+ids.map(()=>'?').join(',')+")").bind(...ids).all();if(!Array.isArray(r.results)||r.success===false)fail('ATTENTION_UNAVAILABLE',503);for(const t of r.results)pre.set(t.task_id,{...t,revision:await revision(t)})}
 const statements=[],tracks=[];
 for(const i of x.items){
  const rev=conditions?i.expected_revision:await reviewReadRevision(i.review_id,i.expected_request_hash),key=keys+rev;
  const receipt=conditions?{task_id:i.task_id,condition_updated_at:i.expected_updated_at,revision:rev,acknowledged_at:at}:{review_id:i.review_id,request_hash:i.expected_request_hash,revision:rev,acknowledged_at:at};
  let insertIndex=null;
  if(conditions){
   const t=pre.get(i.task_id);
   if(t&&t.updated_at===i.expected_updated_at&&t.revision===rev){insertIndex=statements.length;statements.push(B.prepare("INSERT INTO metadata(key,value) SELECT ?,? FROM tasks t WHERE t.id=? AND t.state='needs_attention' AND t.title=? AND t.summary=? AND t.updated_at=? AND NOT EXISTS(SELECT 1 FROM review_requests r WHERE r.owner_id=? AND r.source_room_key=? AND r.task_id=t.id AND r.status='pending' AND (r.expires_at IS NULL OR r.expires_at>?)) ON CONFLICT(key) DO NOTHING").bind(key,JSON.stringify(receipt),t.task_id,t.title,t.summary,t.updated_at,s.owner,s.room,at));}
  }else{
   insertIndex=statements.length;
   statements.push(B.prepare("INSERT INTO metadata(key,value) SELECT ?,? FROM review_requests r WHERE r.id=? AND r.owner_id=? AND r.source_room_key=? AND r.request_hash=? AND r.status='pending' AND (r.expires_at IS NULL OR r.expires_at>?) ON CONFLICT(key) DO NOTHING").bind(key,JSON.stringify(receipt),i.review_id,s.owner,s.room,i.expected_request_hash,at));
  }
  const readIndex=statements.length;statements.push(B.prepare('SELECT value FROM metadata WHERE key=?').bind(key));tracks.push({i,receipt,insertIndex,readIndex});
 }
 const a=await B.batch(statements);if(a.length!==statements.length||a.some(v=>v?.success===false))fail('ATTENTION_UNAVAILABLE',503);
 const items=tracks.map(({i,receipt,insertIndex,readIndex})=>{
  const row=a[readIndex]?.results?.[0];
  if(!row)return {[idKey]:i[idKey],status:'stale',revision:receipt.revision};
  const actual=JSON.parse(row.value);
  if(actual[idKey]!==receipt[idKey]||actual.revision!==receipt.revision||(conditions?actual.condition_updated_at!==receipt.condition_updated_at:actual.request_hash!==receipt.request_hash)||typeof actual.acknowledged_at!=='string')fail('ACKNOWLEDGEMENT_CONFLICT',409);
  return {[idKey]:i[idKey],status:insertIndex!==null&&a[insertIndex]?.meta?.changes?'recorded':'duplicate',revision:receipt.revision,acknowledgement:actual};
 });
 return {bucket:x.bucket,items};
}

async function submit(req,env,s){
 if(req.headers.get('origin')!==new URL(req.url).origin)fail('FORBIDDEN_ORIGIN',403);
 const x=await body(req);if(!fields(x,['task_id','expected_updated_at','expected_revision','message'])||!taskId(x.task_id)||typeof x.expected_updated_at!=='string'||!hex(x.expected_revision)||!validText(x.message))fail('INVALID_RESPONSE',422);
 const B=env.DB,at=new Date().toISOString(),t=await currentCondition(B,x.task_id).first();
 if(!t||t.updated_at!==x.expected_updated_at||await revision(t)!==x.expected_revision)fail('STALE_CONDITION',409);
 const action_id=x.expected_revision,key=(await scopePrefix(s.owner,s.room))+action_id;
 const response={action_id,task_id:t.task_id,condition_updated_at:t.updated_at,revision:action_id,message:x.message.trim(),status:'pending',submitted_at:at,handled_at:null,resolution_summary:null,evidence_event_id:null};
 const a=await B.batch([
  B.prepare("INSERT INTO metadata(key,value) SELECT ?,? FROM tasks t WHERE t.id=? AND t.state='needs_attention' AND t.title=? AND t.summary=? AND t.updated_at=? AND NOT EXISTS(SELECT 1 FROM review_requests r WHERE r.owner_id=? AND r.source_room_key=? AND r.task_id=t.id AND r.status='pending' AND (r.expires_at IS NULL OR r.expires_at>?)) ON CONFLICT(key) DO NOTHING").bind(key,JSON.stringify(response),t.task_id,t.title,t.summary,t.updated_at,s.owner,s.room,at),
  B.prepare('SELECT value FROM metadata WHERE key=?').bind(key)
 ]);const v=a[1]?.results?.[0];if(!v)fail('STALE_CONDITION',409);const stored=JSON.parse(v.value);if(stored.message!==response.message)fail('RESPONSE_ALREADY_RECORDED',409);return {response:stored,duplicate:!a[0]?.meta?.changes};
}
async function pending(req,env,s,args){
 const status=args.status??'pending',limit=args.limit??30,cursor=args.cursor??'';if(Object.keys(args).some(k=>!['status','limit','cursor'].includes(k))||!['pending','all'].includes(status)||!Number.isInteger(limit)||limit<1||limit>50||cursor&&!hex(cursor))fail('INVALID_FILTER',400);
 const B=env.DB,prefix=await scopePrefix(s.owner,s.room),rows=[];let after=prefix+cursor;
 // Scope by exact lexicographic prefix range on the metadata PRIMARY KEY.
 // D1 does not need LIKE, CASE, nor JSON SQL evaluation of unrelated legacy
 // metadata values. Parse only actual immutable owner-room action records.
 for(let page=0;page<4;page++){
  const result=await B.prepare('SELECT key,value FROM metadata WHERE key>? AND key<? ORDER BY key LIMIT ?').bind(after,prefix+'g',100).all();
  if(!Array.isArray(result?.results)||result.success===false)fail('ATTENTION_UNAVAILABLE',503);
  for(const entry of result.results){const id=entry.key.slice(prefix.length);if(!entry.key.startsWith(prefix)||!hex(id))fail('ATTENTION_UNAVAILABLE',503);const value=JSON.parse(entry.value);if(value.action_id!==id||!['pending','handled'].includes(value.status))fail('ATTENTION_UNAVAILABLE',503);if(status==='all'||value.status==='pending'){if(rows.length===limit)return {responses:rows,next_cursor:after.slice(prefix.length)};rows.push(value)}after=entry.key}
  if(result.results.length<100)return {responses:rows,next_cursor:null};
 }
 return {responses:rows,next_cursor:after.slice(prefix.length)};
}
async function resolveAction(req,env,s,x){
 if(!fields(x,['action_id','evidence_event_id','resolution_summary','confirmation_verified'])||!hex(x.action_id)||!taskId(x.evidence_event_id)||!validText(x.resolution_summary)||x.confirmation_verified!==true)fail('INVALID_RESOLUTION',422);
 const B=env.DB,key=(await scopePrefix(s.owner,s.room))+x.action_id,v=await B.prepare('SELECT value FROM metadata WHERE key=?').bind(key).first();if(!v)fail('NOT_FOUND',404);const old=JSON.parse(v.value);
 if(old.status==='handled'){if(old.evidence_event_id!==x.evidence_event_id||old.resolution_summary!==x.resolution_summary.trim())fail('RESOLUTION_CONFLICT',409);return {response:old,duplicate:true}}
 const now=new Date().toISOString(),next={...old,status:'handled',handled_at:now,resolution_summary:x.resolution_summary.trim(),evidence_event_id:x.evidence_event_id};
 const a=await B.batch([B.prepare("UPDATE metadata SET value=? WHERE key=? AND value=? AND EXISTS(SELECT 1 FROM events WHERE id=? AND task_id=? AND occurred_at>=? AND occurred_at<=? AND kind IN ('update','completed','delivery','waiting','failed'))").bind(JSON.stringify(next),key,v.value,x.evidence_event_id,old.task_id,old.submitted_at,now),B.prepare('SELECT value FROM metadata WHERE key=?').bind(key)]);const latest=JSON.parse(a[1].results[0].value);if(latest.status!=='handled'||latest.evidence_event_id!==x.evidence_event_id||latest.resolution_summary!==next.resolution_summary)fail('UNVERIFIED_OR_CONFLICTING_RESOLUTION',409);return {response:latest,duplicate:!a[0]?.meta?.changes};
}
export const attentionTools=[{name:'read_attention_actions',description:'Owner-private durable site-submitted feedback for ordinary conditions, not approvals. Root uses actual task evidence before handling.',inputSchema:{type:'object',additionalProperties:false,properties:{status:{enum:['pending','all']},limit:{type:'integer',minimum:1,maximum:50},cursor:{type:'string'}}}},{name:'record_attention_action_resolution',description:'Record handling of owner site feedback only after real task event was synchronized, with matching task/event and after-submission observed timestamp. This never changes native or task status, and never replaces approval.',inputSchema:{type:'object',additionalProperties:false,required:['action_id','evidence_event_id','resolution_summary','confirmation_verified'],properties:{action_id:{type:'string'},evidence_event_id:{type:'string'},resolution_summary:{type:'string',maxLength:1000},confirmation_verified:{const:true}}}}];
export async function invokeAttentionTool(req,env,name,args){if(!attentionTools.some(t=>t.name===name))return null;try{const s=auth(req,env);if(req.headers.get('origin')||['sec-fetch-site','sec-fetch-mode','sec-fetch-dest'].some(x=>req.headers.has(x)))fail('BROWSER_MCP_FORBIDDEN',403);const v=name==='read_attention_actions'?await pending(req,env,s,args):await resolveAction(req,env,s,args);return {content:[{type:'text',text:JSON.stringify(v)}]}}catch(e){return {content:[{type:'text',text:JSON.stringify(result(e))}],isError:true}}}
async function readMetadata(B,keys){
 const found=[];for(let i=0;i<keys.length;i+=80){const batch=keys.slice(i,i+80),r=await B.prepare('SELECT key,value FROM metadata WHERE key IN ('+batch.map(()=>'?').join(',')+')').bind(...batch).all();if(!Array.isArray(r.results)||r.success===false)fail('ATTENTION_UNAVAILABLE',503);found.push(...r.results)}
 return new Map(found.map(r=>[r.key,JSON.parse(r.value)]));
}
async function readProjection(env,s,extended){
 const {owner,room}=s,at=new Date().toISOString(),B=env.DB;
 // Read the underlying real approvals and conditions in the same DB
 // snapshot. A receipt is distinct from state; a changed revision reappears.
 const [reviewRows,taskRows,meta]=await B.batch([
  B.prepare('SELECT '+reviewColumns+" FROM review_requests WHERE owner_id=? AND source_room_key=? AND status='pending' AND (expires_at IS NULL OR expires_at>?) ORDER BY requested_at DESC,sequence DESC").bind(owner,room,at),
  B.prepare("SELECT id AS task_id,title,summary,updated_at"+(acknowledgementEnabled(env)?",link":"")+" FROM tasks WHERE state='needs_attention' ORDER BY updated_at DESC,id"),
  B.prepare("SELECT value FROM metadata WHERE key='synced_at'")
 ]);
 if([reviewRows,taskRows,meta].some(x=>!Array.isArray(x?.results)||x.success===false))fail('ATTENTION_UNAVAILABLE',503);
 let reviews=reviewRows.results.map(r=>({...r,requires_native_approval:!!r.requires_native_approval,can_decide:!r.requires_native_approval}));
 const reviewed=new Set(reviews.map(r=>r.task_id));let conditions=taskRows.results.filter(t=>!reviewed.has(t.task_id)).map(t=>({...t,source:'task_needs_attention'}));
 if(extended||bulkEnabled(env)){
  const prefix=await scopePrefix(owner,room),revs=await Promise.all(conditions.map(revision)),keys=revs.map(v=>prefix+v),m=await readMetadata(B,keys);
  conditions=conditions.map((t,i)=>({...t,revision:revs[i],response:m.get(keys[i])??null,can_respond:!m.has(keys[i])}));
 }
 let acknowledged_conditions=[];
 if(acknowledgementEnabled(env)){
  const prefix=await ackPrefix(owner,room),revs=await Promise.all(conditions.map(x=>x.revision??revision(x))),keys=revs.map(v=>prefix+v),matched=await readMetadata(B,keys);
  conditions=conditions.map((t,i)=>{
   const {link,...rest}=t;let a=matched.get(keys[i]);if(a&&(a.task_id!==t.task_id||a.condition_updated_at!==t.updated_at||a.revision!==revs[i]))fail('ATTENTION_UNAVAILABLE',503);
   // Actual legacy owner-written responses demonstrate prior reading of
   // this exact current revision. No invented ack, no task-status change,
   // no removal from the separate real feedback processing queue.
   const response=t.response;
   if(!a&&bulkEnabled(env)&&response&&response.task_id===t.task_id&&response.condition_updated_at===t.updated_at&&response.revision===revs[i]&&response.action_id===revs[i]&&['pending','handled'].includes(response.status)&&typeof response.submitted_at==='string'&&Number.isFinite(Date.parse(response.submitted_at)))a={task_id:t.task_id,condition_updated_at:t.updated_at,revision:revs[i],acknowledged_at:response.submitted_at,source:'owner_feedback_receipt'};
   return {...rest,revision:revs[i],acknowledgement:a??null,can_acknowledge:!a,can_respond:false,chat_url:safeChatUrl(link)||safeChatUrl(env.STARK_WORKFLOW_CHAT_URL),acknowledged_at:a?.acknowledged_at??null}
  });
  acknowledged_conditions=conditions.filter(t=>t.acknowledgement);conditions=conditions.filter(t=>!t.acknowledgement);
 }
 if(bulkEnabled(env)){
  const prefix=await reviewReadPrefix(owner,room),revs=await Promise.all(reviews.map(r=>reviewReadRevision(r.id,r.request_hash))),keys=revs.map(v=>prefix+v),m=await readMetadata(B,keys);
  reviews=reviews.map((r,i)=>{const a=m.get(keys[i]);if(a&&(a.review_id!==r.id||a.request_hash!==r.request_hash||a.revision!==revs[i]||typeof a.acknowledged_at!=='string'))fail('ATTENTION_UNAVAILABLE',503);return {...r,read_receipt:a??null,read_at:a?.acknowledged_at??null,can_mark_read:!a}});
 }
 const unread=reviews.filter(r=>!r.read_at).length,counts={reviews:reviews.length,conditions:conditions.length,total:reviews.length+conditions.length};
 if(bulkEnabled(env))Object.assign(counts,{pending_decisions:reviews.length,unread_reviews:unread,read_reviews:reviews.length-unread,unread_total:unread+conditions.length});
 return {reviews,conditions,...(acknowledgementEnabled(env)?{acknowledged_conditions}:{}),counts,synced_at:meta.results[0]?.value??null};
}
async function optionallyProject(env,s,value){
 if(!bulkEnabled(env))return value;
 // The response contains only actual committed receipts and a fresh
 // authoritative read. On read failure keep receipt, force client re-read,
 // never claim a counter was updated without verified projection.
 try{return {...value,snapshot:await readProjection(env,s,true)}}catch{return {...value,snapshot:null,projection_error:'ATTENTION_UNAVAILABLE'}}
}
export async function attentionRoute(req,env){
 const u=new URL(req.url),path=u.pathname;
 if(['/api/attention/conditions/acknowledge','/api/attention/conditions/response','/api/attention/read-all'].includes(path)){
  try{
   const s=auth(req,env);if(path==='/api/attention/conditions/response'&&acknowledgementEnabled(env))fail('CONDITION_ACKNOWLEDGEMENT_ONLY',409);
   if(req.method!=='POST')fail('METHOD_NOT_ALLOWED',405);if(u.search)fail('INVALID_FILTER',400);
   const data=path==='/api/attention/read-all'?await acknowledgeBucket(req,env,s):path==='/api/attention/conditions/acknowledge'?await acknowledge(req,env,s):await submit(req,env,s);
   return json(await optionallyProject(env,s,data));
  }catch(e){const v=result(e);return json(v,v.status)}
 }
 if(path!=='/api/attention')return null;
 try{
  const s=auth(req,env);if(req.method!=='GET')fail('METHOD_NOT_ALLOWED',405);
  const extended=u.search==='?responses=1';if(u.search&&!extended)fail('INVALID_FILTER',400);
  const data=await readProjection(env,s,extended),at=new Date().toISOString();
  if(extended){const tag='"stark-attention-'+await digest(data)+'"',headers={'content-type':'application/json;charset=utf-8','cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer',etag:tag};return req.headers.get('if-none-match')===tag?new Response(null,{status:304,headers}):new Response(JSON.stringify({...data,read_at:at}),{headers})}
  return json({...data,read_at:at});
 }catch(e){const v=result(e);return json({error:v.error},v.status)}
}
