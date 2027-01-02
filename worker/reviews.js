// Independent additive owner-private review receipts; no action executor and
// no conversion from task state or Activity to review requests.
const utf8=new TextEncoder(),maxBatch=15;
class ReviewError extends Error{constructor(code,status,message){super(message);this.code=code;this.status=status}}
const fail=(c,s,m)=>{throw new ReviewError(c,s,m)};
const error=e=>e instanceof ReviewError?{error:e.code,status:e.status,message:e.message}:{error:'REVIEWS_UNAVAILABLE',status:503,message:'待确认服务暂不可用'};
const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'content-type':'application/json;charset=utf-8','cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}});
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const valid=(x,n=180)=>typeof x==='string'&&x.length<=n&&/^[A-Za-z0-9_.:-]+$/.test(x);
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
function only(x,keys){if(!obj(x)||Object.keys(x).some(k=>!keys.includes(k)))fail('INVALID_FIELD',422,'包含非授权字段')}
function release(env){return env.STARK_RELEASE_UI==='1'&&env.SCENE_STAGE_ENABLED!=='1'}
function auth(req,env){
 if(!release(env))fail('REVIEWS_NOT_ENABLED',503,'待确认功能尚未启用');
 const expected=env.REPORTS_OWNER_USER_ID,room=env.REPORTS_ROOM_KEY,id=req.headers.get('oai-authenticated-user-id');
 if(typeof expected!=='string'||!expected||!valid(room)||env.SCENE_OWNER_USER_ID!==expected)fail('REVIEWS_NOT_CONFIGURED',503,'私有审批范围未配置');
 if(!id||id.length>250)fail('UNAUTHENTICATED',401,'需要已认证的站点owner');
 if(id!==expected)fail('FORBIDDEN',403,'无权访问此审核范围');
 return {owner:id,room}
}
function browserOrigin(req){if(req.headers.get('origin')!==new URL(req.url).origin||req.headers.get('sec-fetch-site')==='cross-site')fail('FORBIDDEN_ORIGIN',403,'仅可在站内明确确认')}
function mcpOrigin(req){if(req.headers.get('origin')||['sec-fetch-site','sec-fetch-mode','sec-fetch-dest'].some(x=>req.headers.has(x)))fail('BROWSER_WRITE_FORBIDDEN',403,'审核请求仅由已核验的私有MCP根流程登记')}
async function readJSON(req){if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||''))fail('BAD_CONTENT_TYPE',415,'需要JSON');const r=req.body?.getReader();if(!r)fail('INVALID_JSON',400,'需要正文');let s='',total=0;const dec=new TextDecoder();
 try{for(;;){const q=await r.read();if(q.done)break;total+=q.value.byteLength;if(total>8192){await r.cancel();fail('BODY_TOO_LARGE',413,'请求过大')}s+=dec.decode(q.value,{stream:true})}return JSON.parse(s+dec.decode())}
 catch(e){if(e instanceof ReviewError)throw e;fail('INVALID_JSON',400,'JSON无效')}}
const secret=/(?:-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----|\bsk-(?:proj-)?[A-Za-z0-9_-]{19,}\b|\b(?:ghp|gho|github_pat)_[A-Za-z0-9_]{20,}\b|\bAuthorization\s*:\s*Bearer\s+[A-Za-z0-9_.-]{12,}|[?&](?:X-Amz-Signature|access_token|signature|sig|token)=|sandbox:\/)/i;
function str(s,name,max){if(typeof s!=='string'||!s.trim()||utf8.encode(s).length>max||/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(s)||secret.test(s))fail('INVALID_FIELD',422,name+'无效、超长或含不可同步内容');return s}
function utc(s,label){if(typeof s!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(s))fail('INVALID_TIME',422,label+'必须为真实UTC时间');const a=new Date(s);if(!Number.isFinite(+a)||a.toISOString()!==(s.length===20?s.slice(0,-1)+'.000Z':s))fail('INVALID_TIME',422,label+'无效');return a.toISOString()}
async function digest(x){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',utf8.encode(JSON.stringify(x)))),b=>b.toString(16).padStart(2,'0')).join('')}
const COLUMNS='id,sequence,source_kind,source_channel,source_message_id,source_request_id,task_id,title,decision,scope,requested_at,expires_at,verified_at,stored_at,requires_native_approval,request_hash,status,decided_at,decision_verified_at,decision_source,decision_source_id,receipt_id';
function publicRow(r){if(!r)return null;const expired=r.status==='pending'&&r.expires_at!==null&&Date.parse(r.expires_at)<=Date.now(),status=expired?'expired':r.status;return {...r,status,requires_native_approval:!!r.requires_native_approval,can_decide:status==='pending'&&!r.requires_native_approval}}
const sourceFields=['source_kind','source_channel','source_room_key','source_message_id','source_request_id','task_id','title','decision','scope','requested_at','expires_at','verified_at','requires_native_approval','delivery_confirmed','explicit_decision'];
async function normalize(x,s,now){
 only(x,sourceFields);
 if(x.source_kind!=='explicit_user_review_request'||x.source_channel!=='chatgpt'||x.source_room_key!==s.room||x.delivery_confirmed!==true||x.explicit_decision!==true)fail('UNVERIFIED_REVIEW_REQUEST',422,'只登记已成功送达且明确需要owner作审核决定的请求');
 if(!valid(x.source_message_id)||!valid(x.source_request_id,200)||!valid(x.task_id,80))fail('INVALID_REFERENCE',422,'必须有真实来源请求、消息及关联任务ID');
 if(typeof x.requires_native_approval!=='boolean')fail('INVALID_DECISION_TYPE',422,'必须明确是否需要原平台审批');
 const title=str(x.title,'标题',512),decision=str(x.decision,'具体决定',1800),scope=str(x.scope,'授权范围',2500),requested=utc(x.requested_at,'实际请求时间'),verified=utc(x.verified_at,'核验时间');
 if(verified<requested||Date.parse(verified)>Date.parse(now)+120000)fail('INVALID_TIME',422,'核验时间无效');
 const expires=x.expires_at==null?null:utc(x.expires_at,'明确截止时间');if(expires!==null&&expires<=requested)fail('INVALID_TIME',422,'截止时间必须晚于已送达请求');
 const key=[s.room,'chatgpt',x.source_request_id];
 const canon=[...key,x.source_message_id,x.task_id,title,decision,scope,requested,expires,x.requires_native_approval];
 return {id:await digest(key),requestHash:await digest(canon),messageId:x.source_message_id,requestId:x.source_request_id,taskId:x.task_id,title,decision,scope,requested,expires,verified,native:x.requires_native_approval?1:0};
}
async function syncReviewRequests(req,env,args){
 const s=auth(req,env);mcpOrigin(req);only(args,['requests']);
 if(!Array.isArray(args.requests)||!args.requests.length||args.requests.length>maxBatch)fail('INVALID_BATCH',422,'每批仅1–15个审核请求');
 const now=new Date().toISOString(),records=await Promise.all(args.requests.map(r=>normalize(r,s,now))),byId=new Map();
 for(const r of records){const prev=byId.get(r.id);if(prev&&prev.requestHash!==r.requestHash)fail('BATCH_CONFLICT',409,'同一请求ID内容冲突');if(!prev)byId.set(r.id,r)}
 const DB=env.DB,tasks=[...new Set([...byId.values()].map(x=>x.taskId))];const found=new Set((await DB.prepare('SELECT id FROM tasks WHERE id IN ('+tasks.map(()=>'?').join(',')+')').bind(...tasks).all()).results?.map(x=>x.id)||[]);
 if(tasks.some(x=>!found.has(x)))fail('TASK_NOT_FOUND',422,'审核请求必须关联实际已有任务');
 const ordered=[...byId.values()],q=[];
 for(const r of ordered){
  q.push(DB.prepare(`INSERT INTO review_requests(id,owner_id,source_room_key,source_kind,source_channel,source_message_id,source_request_id,task_id,title,decision,scope,requested_at,expires_at,verified_at,stored_at,requires_native_approval,request_hash)
   VALUES(?,?,?,'explicit_user_review_request','chatgpt',?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING`).bind(r.id,s.owner,s.room,r.messageId,r.requestId,r.taskId,r.title,r.decision,r.scope,r.requested,r.expires,r.verified,now,r.native,r.requestHash));
  q.push(DB.prepare('SELECT id,status,request_hash,receipt_id,sequence,expires_at,requires_native_approval FROM review_requests WHERE id=? AND owner_id=? AND source_room_key=?').bind(r.id,s.owner,s.room));
 }
 const rr=await DB.batch(q),items=ordered.map((r,i)=>{const x=rr[i*2+1].results?.[0];if(!x||x.request_hash!==r.requestHash)return {id:r.id,status:'conflict',error:'REVIEW_REQUEST_CONFLICT'};return {id:r.id,status:Number(rr[i*2].meta?.changes||0)>0?'inserted':'duplicate',request_status:publicRow(x).status,receipt_id:x.receipt_id,request_hash:x.request_hash,sequence:x.sequence}});
 return {inserted:items.filter(x=>x.status==='inserted').length,duplicates:items.filter(x=>x.status==='duplicate').length,conflicts:items.filter(x=>x.status==='conflict').length,items}
}
function cursor(r){return btoa(JSON.stringify([r.requested_at,r.sequence])).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function decode(s){if(typeof s!=='string'||s.length>160||!/^[A-Za-z0-9_-]+$/.test(s))fail('INVALID_CURSOR',400,'游标无效');try{const a=JSON.parse(atob(s.replace(/-/g,'+').replace(/_/g,'/')));if(!Array.isArray(a)||a.length!==2||!Number.isSafeInteger(a[1])||a[1]<1)throw Error();return [utc(a[0],'游标'),a[1]]}catch{fail('INVALID_CURSOR',400,'游标无效')}}
async function list(req,env,args={}){
 const s=auth(req,env);only(args,['status','task_id','limit','cursor']);
 const status=args.status??'pending';if(!['pending','all','approved','rejected','cancelled','expired'].includes(status))fail('INVALID_FILTER',400,'审核状态无效');
 let where='owner_id=? AND source_room_key=?',a=[s.owner,s.room];
 if(status==='pending'){where+=" AND status='pending' AND (expires_at IS NULL OR expires_at>?)";a.push(new Date().toISOString())}
 else if(status==='expired'){where+=" AND status='pending' AND expires_at IS NOT NULL AND expires_at<=?";a.push(new Date().toISOString())}
 else if(status!=='all'){where+=' AND status=?';a.push(status)}
 if(args.task_id!==undefined){if(!valid(args.task_id,80))fail('INVALID_FILTER',400,'任务ID无效');where+=' AND task_id=?';a.push(args.task_id)}
 if(args.cursor!==undefined){const [t,seq]=decode(args.cursor);where+=' AND (requested_at<? OR (requested_at=? AND sequence<?))';a.push(t,t,seq)}
 let max=args.limit===undefined?30:Number(args.limit);if((args.limit!==undefined&&!['number','string'].includes(typeof args.limit))||!Number.isSafeInteger(max)||max<1||max>50||(typeof args.limit==='string'&&!/^\d+$/.test(args.limit)))fail('INVALID_LIMIT',400,'每页1–50项');
 const q=await env.DB.prepare('SELECT '+COLUMNS+' FROM review_requests WHERE '+where+' ORDER BY requested_at DESC, sequence DESC LIMIT ?').bind(...a,max+1).all(),rows=q.results||[],shown=rows.slice(0,max);
 return {requests:shown.map(publicRow),next_cursor:rows.length>max?cursor(shown.at(-1)):null}
}
async function row(req,env,id){const s=auth(req,env);if(!sha(id))fail('INVALID_REVIEW_ID',400,'审核请求ID无效');const r=await env.DB.prepare('SELECT '+COLUMNS+' FROM review_requests WHERE id=? AND owner_id=? AND source_room_key=?').bind(id,s.owner,s.room).first();if(!r)fail('NOT_FOUND',404,'没有该审核请求');return {request:publicRow(r)}}
async function resolve(req,env,id,x,source='site_owner'){
 const s=auth(req,env);if(!sha(id))fail('INVALID_REVIEW_ID',400,'审核请求ID无效');
 const native=source==='verified_native_resolution';
 const withdraw=source==='explicit_withdrawal';
 const statuses={approve:'approved',reject:'rejected',withdraw:'cancelled'};
 if(!Object.hasOwn(statuses,x.decision)||((x.decision==='withdraw')!==withdraw)||!sha(x.expected_request_hash))fail('INVALID_DECISION',422,'必须明确选择当前具体请求的确认决定');
 const status=statuses[x.decision],B=env.DB,now=new Date().toISOString();
 let decided=now,verified=now,sourceId=null;
 if(source!=='site_owner'){if(!valid(x.decision_source_id,200)||x.confirmation_verified!==true)fail('UNVERIFIED_DECISION',422,'必须提供已核验原平台明确决定或撤回凭据');decided=utc(x.decided_at,'决定时间');verified=utc(x.verified_at,'核验时间');if(verified<decided||Date.parse(verified)>Date.parse(now)+120000)fail('INVALID_TIME',422,'决定时间无效');sourceId=x.decision_source_id}
 const receipt=await digest([id,status,source,sourceId]);
 // Transaction and immutable expected hash bind decision to the exact scope.
 // For site/chat decisions require low-risk local review; never substitute for native approval.
 let extra=withdraw?'':native?' AND requires_native_approval=1':' AND requires_native_approval=0';
 const r=await B.batch([
  B.prepare('UPDATE review_requests SET status=?,decided_at=?,decision_verified_at=?,decision_source=?,decision_source_id=?,receipt_id=? WHERE id=? AND owner_id=? AND source_room_key=? AND status=\'pending\' AND request_hash=? AND requested_at<=? AND (expires_at IS NULL OR expires_at>?)'+extra).bind(status,decided,verified,source,sourceId,receipt,id,s.owner,s.room,x.expected_request_hash,decided,decided),
  B.prepare('SELECT '+COLUMNS+' FROM review_requests WHERE id=? AND owner_id=? AND source_room_key=?').bind(id,s.owner,s.room)
 ]);
 const current=r[1].results?.[0];
 if(!current)fail('NOT_FOUND',404,'没有该审核请求');
 if(current.request_hash!==x.expected_request_hash)fail('STALE_REQUEST',409,'审核请求范围有变化，请重新查看');
 if(!withdraw&&source==='site_owner'&&current.requires_native_approval)fail('NATIVE_APPROVAL_REQUIRED',409,'必须在原平台完成授权，本页面不代替原生审批');
 if(!withdraw&&source!=='site_owner'&&!!current.requires_native_approval!==native)fail('DECISION_SOURCE_MISMATCH',409,'决定来源与具体请求不匹配');
 if(current.status==='pending'&&current.expires_at&&current.expires_at<=decided)fail('REVIEW_EXPIRED',409,'该审核请求已超过明确截止时间');
 if(current.status!==status)fail('DECISION_CONFLICT',409,'审核已处理、已撤回或时间无效；不会覆盖历史');
 return {request:publicRow(current),receipt_id:current.receipt_id,decided_at:current.decided_at,status:current.status,duplicate:Number(r[0].meta?.changes||0)===0}
}
async function recordResolution(req,env,a){
 auth(req,env);mcpOrigin(req);only(a,['id','decision','expected_request_hash','decision_source','decision_source_id','decided_at','verified_at','confirmation_verified']);
 if(!['verified_chat_decision','verified_native_resolution','explicit_withdrawal'].includes(a.decision_source))fail('UNVERIFIED_DECISION',422,'仅已核验原始决定');
 return resolve(req,env,a.id,a,a.decision_source)
}
export async function reviewRoute(req,env){
 const u=new URL(req.url);if(u.pathname!=='/api/review-requests'&&!u.pathname.startsWith('/api/review-requests/'))return null;
 try{
  auth(req,env);
  if(u.pathname==='/api/review-requests'&&req.method==='GET'){if([...new Set(u.searchParams.keys())].some(k=>u.searchParams.getAll(k).length!==1))fail('INVALID_FILTER',400,'重复筛选');return json(await list(req,env,Object.fromEntries(u.searchParams)))}
  const q=/^\/api\/review-requests\/([a-f0-9]{64})(\/decision)?$/.exec(u.pathname);
  if(q&&!q[2]&&req.method==='GET')return json(await row(req,env,q[1]));
  if(q&&q[2]&&req.method==='POST'){browserOrigin(req);const x=await readJSON(req);only(x,['decision','expected_request_hash']);return json(await resolve(req,env,q[1],x))}
  return json({error:'NOT_FOUND',message:'审核操作不存在'},404)
 }catch(e){const v=error(e);return json({error:v.error,message:v.message},v.status)}
}
const strSchema={type:'string'};
const requestSchema={type:'object',additionalProperties:false,properties:{source_kind:{const:'explicit_user_review_request'},source_channel:{const:'chatgpt'},source_room_key:strSchema,source_message_id:strSchema,source_request_id:strSchema,task_id:strSchema,title:strSchema,decision:strSchema,scope:strSchema,requested_at:strSchema,expires_at:{type:['string','null']},verified_at:strSchema,requires_native_approval:{type:'boolean'},delivery_confirmed:{const:true},explicit_decision:{const:true}},required:sourceFields.filter(x=>x!=='expires_at')};
export const reviewTools=[
 {name:'sync_review_requests',description:'Only register an actual successful, explicit user-visible review request with real message/request IDs, decision, scope, associated task, timestamps and verified delivery. Do not convert ordinary needs_attention, login, missing data, reading or Activity into approval. Native approvals stay native.',inputSchema:{type:'object',additionalProperties:false,properties:{requests:{type:'array',minItems:1,maxItems:15,items:requestSchema}},required:['requests']}},
 {name:'read_review_requests',description:'Read exact owner-private pending reviews and their immutable decision receipts, separately from ordinary progress. No execution.',inputSchema:{type:'object',additionalProperties:false,properties:{status:{enum:['pending','all','approved','rejected','cancelled','expired']},task_id:strSchema,limit:{type:'integer',minimum:1,maximum:50},cursor:strSchema}}},
 {name:'record_review_resolution',description:'Root records an already verified explicit owner decision in the original conversation/native approval or explicitly delivered withdrawal. This does NOT perform or authorize native/high-risk actions.',inputSchema:{type:'object',additionalProperties:false,properties:{id:strSchema,decision:{enum:['approve','reject','withdraw']},expected_request_hash:strSchema,decision_source:{enum:['verified_chat_decision','verified_native_resolution','explicit_withdrawal']},decision_source_id:strSchema,decided_at:strSchema,verified_at:strSchema,confirmation_verified:{const:true}},required:['id','decision','expected_request_hash','decision_source','decision_source_id','decided_at','verified_at','confirmation_verified']}}
];
export async function invokeReviewTool(req,env,name,args={}){
 if(!['sync_review_requests','read_review_requests','record_review_resolution'].includes(name))return null;
 try{const v=name==='sync_review_requests'?await syncReviewRequests(req,env,args):name==='record_review_resolution'?await recordResolution(req,env,args):await list(req,env,args);return {content:[{type:'text',text:JSON.stringify(v)}],...(v.conflicts>0?{isError:true}:{})}}
 catch(e){return {content:[{type:'text',text:JSON.stringify(error(e))}],isError:true}}
}
