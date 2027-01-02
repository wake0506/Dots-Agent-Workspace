// Restored independently from approved report contract after cloud workspace loss.
// Deploy only after owner approval; no live bindings or secrets anywhere here.
const utf8=new TextEncoder();
const roles=new Set(['jarvis','banner','peter','hawkeye','widow','reed','captain']);
export const FIXED_ROLES=Object.freeze({});
class ReportError extends Error{constructor(code,status,message){super(message);this.code=code;this.status=status}}
const fail=(c,s,m)=>{throw new ReportError(c,s,m)};
const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'content-type':'application/json;charset=utf-8','cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}});
const error=e=>e instanceof ReportError?{error:e.code,status:e.status,message:e.message}:{error:'REPORTS_UNAVAILABLE',status:503,message:'报告服务暂不可用'};
const obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const validId=(x,n=180)=>typeof x==='string'&&x.length<=n&&/^[A-Za-z0-9_-]+$/.test(x);
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
function only(o,keys){if(!obj(o)||Object.keys(o).some(k=>!keys.includes(k)))fail('INVALID_FIELD',422,'包含未授权字段')}
function auth(req,env){
 const id=req.headers.get('oai-authenticated-user-id'),own=env.REPORTS_OWNER_USER_ID,room=env.REPORTS_ROOM_KEY;
 if(typeof own!=='string'||!own||!validId(room))fail('REPORTS_NOT_CONFIGURED',503,'报告范围未配置');
 if(!id||id.length>250)fail('UNAUTHENTICATED',401,'需要已认证的私有站点访问');
 if(id!==own)fail('FORBIDDEN',403,'无权访问此报告范围');
 return {owner:id,room};
}
function ackOrigin(req){if(req.headers.get('origin')!==new URL(req.url).origin||req.headers.get('sec-fetch-site')==='cross-site')fail('FORBIDDEN_ORIGIN',403,'只允许同源确认操作')}
async function readJSON(req){
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||''))fail('BAD_CONTENT_TYPE',415,'需要JSON');
 if(Number(req.headers.get('content-length')||0)>670000)fail('BODY_TOO_LARGE',413,'请求过大');
 const r=req.body?.getReader();if(!r)fail('INVALID_JSON',400,'缺少正文');
 const dec=new TextDecoder();let byte=0,t='';
 try{for(;;){const x=await r.read();if(x.done)break;byte+=x.value.byteLength;if(byte>670000){await r.cancel();fail('BODY_TOO_LARGE',413,'请求过大')}t+=dec.decode(x.value,{stream:true})}t+=dec.decode();return JSON.parse(t)}catch(e){if(e instanceof ReportError)throw e;fail('INVALID_JSON',400,'JSON无效')}
}
const sensitive=/(?:-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----|\bsk-(?:proj-)?[A-Za-z0-9_-]{19,}\b|\b(?:ghp|gho|github_pat)_[A-Za-z0-9_]{20,}\b|\bAuthorization\s*:\s*Bearer\s+[A-Za-z0-9_.-]{12,}|\b(?:api[_-]?key|client[_-]?secret|password)\s*[:=]\s*["']?[A-Za-z0-9_\-.]{16,}|[?&](?:X-Amz-Signature|X-Goog-Signature|access_token|signature|sig|token)=|sandbox:\/|\/home\/agent\/\.codex\/sessions\/)/i;
function string(v,name,limit){if(typeof v!=='string'||!v.trim()||utf8.encode(v).length>limit||/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(v))fail('INVALID_FIELD',422,name+'文本长度或格式无效');if(sensitive.test(v))fail('SENSITIVE_FIELD',422,name+'含不可同步的凭证或私有下载地址');return v}
function utc(v,name){if(typeof v!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(v))fail('INVALID_TIME',422,name+'必须为实际UTC时间');const d=new Date(v);if(!Number.isFinite(+d)||d.toISOString()!==(v.length===20?v.slice(0,-1)+'.000Z':v))fail('INVALID_TIME',422,name+'无效');return d.toISOString()}
function attachments(v){
 if(v===undefined)return [];
 if(!Array.isArray(v)||v.length>20)fail('INVALID_ATTACHMENTS',422,'附件元数据无效');
 return v.map(a=>{only(a,['name','mime','size_bytes','verified_url']);const name=string(a.name,'附件名称',360),mime=a.mime??null,size=a.size_bytes??null;
 if(mime!==null&&(typeof mime!=='string'||mime.length>100||!/^[-+.\w]+\/[-+.\w]+$/.test(mime)))fail('INVALID_ATTACHMENTS',422,'附件类型无效');
 if(size!==null&&(!Number.isSafeInteger(size)||size<0||size>512*1024*1024))fail('INVALID_ATTACHMENTS',422,'附件大小无效');
 if(a.verified_url!==undefined&&a.verified_url!==null)fail('INVALID_ATTACHMENT_URL',422,'不存下载URL；仅保留原聊天附件名称');
 return {name,mime,size_bytes:size,verified_url:null}
 })}
async function hash(x){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',utf8.encode(JSON.stringify(x)))),b=>b.toString(16).padStart(2,'0')).join('')}
function assignment(env,t){if(!t)return {role:'jarvis',state:'unassigned'};const fixed=FIXED_ROLES[t];let extra;
 if(env.REPORTS_TASK_ROLES_JSON){try{const x=JSON.parse(env.REPORTS_TASK_ROLES_JSON);if(!obj(x))throw Error();extra=Object.hasOwn(x,t)?x[t]:undefined}catch{fail('REPORTS_NOT_CONFIGURED',503,'角色映射无效')}}
 if(extra!==undefined&&(!roles.has(extra)||(fixed&&fixed!==extra)))return {role:'jarvis',state:'unassigned'};
 const role=fixed||extra;return {role:role||'jarvis',state:role?'assigned':'unassigned'};
}
const fields=['source_kind','source_channel','source_room_key','source_message_id','section_key','task_id','title','summary','body','delivered_at','verified_at','attachments','delivery_confirmed'];
async function normalize(x,scope,now){
 only(x,fields);if(x.source_kind!=='delivered_user_message'||x.source_channel!=='chatgpt'||x.source_room_key!==scope.room||x.delivery_confirmed!==true)fail('UNVERIFIED_DELIVERY',422,'仅根核验成功送达的私聊汇报');
 if(!validId(x.source_message_id))fail('INVALID_MESSAGE_ID',422,'消息稳定ID无效');
 const section=x.section_key??'whole';if(!validId(section,64))fail('INVALID_SECTION',422,'分段ID无效');
 if(x.task_id!=null&&!validId(x.task_id,80))fail('INVALID_TASK',422,'任务ID无效');
 const delivered=utc(x.delivered_at,'送达时间'),verified=utc(x.verified_at,'核验时间');if(verified<delivered||Date.parse(verified)>Date.parse(now)+120000)fail('INVALID_TIME',422,'核验时间无效');
 const title=string(x.title,'标题',512),summary=string(x.summary,'摘要',1800),body=string(x.body,'正文',32768),files=attachments(x.attachments);
 const key=[scope.room,'chatgpt',x.source_message_id,section];
 return {id:await hash(key),message:x.source_message_id,section,mode:section==='whole'?'whole':'sectioned',task:x.task_id??null,title,summary,body,delivered,verified,files,hash:await hash([...key,x.task_id??null,title,summary,body,delivered,files])};
}
async function syncReports(req,env,args){
 const scope=auth(req,env);only(args,['reports']);
 if(!Array.isArray(args.reports)||!args.reports.length||args.reports.length>15)fail('INVALID_BATCH',422,'每批1–15报告分段');
 const now=new Date().toISOString(),records=await Promise.all(args.reports.map(x=>normalize(x,scope,now)));
 const byId=new Map(),sources=new Map();
 for(const x of records){const a=byId.get(x.id),b=sources.get(x.message);if((a&&a.hash!==x.hash)||(b&&(b.mode!==x.mode||b.delivered!==x.delivered)))fail('BATCH_CONFLICT',409,'同一消息内容/分段/时间冲突');if(!a)byId.set(x.id,x);if(!b)sources.set(x.message,x)}
 const B=env.DB,wanted=[...new Set([...byId.values()].map(x=>x.task).filter(Boolean))],found=new Set();
 if(wanted.length){const q=await B.prepare('SELECT id FROM tasks WHERE id IN ('+wanted.map(()=>'?').join(',')+')').bind(...wanted).all();for(const t of q.results||[])found.add(t.id)}
 const stmts=[],ordered=[...byId.values()];
 for(const x of ordered){
  const t=found.has(x.task)?x.task:null,{role,state}=assignment(env,t);
  stmts.push(B.prepare('INSERT INTO report_sources(owner_id,source_room_key,source_channel,source_message_id,source_mode,delivered_at) VALUES(?,?,?,?,?,?) ON CONFLICT DO NOTHING').bind(scope.owner,scope.room,'chatgpt',x.message,x.mode,x.delivered));
  stmts.push(B.prepare(`INSERT INTO reports(id,owner_id,source_room_key,source_kind,source_channel,source_message_id,section_key,task_id,role_key,assignment_state,title,summary,body,delivered_at,verified_at,stored_at,content_hash,attachments_json)
   SELECT ?,?,?,'delivered_user_message','chatgpt',?,?,?,?,?,?,?,?,?,?,?,?,?
   FROM report_sources WHERE owner_id=? AND source_room_key=? AND source_channel='chatgpt' AND source_message_id=? AND source_mode=? AND delivered_at=? ON CONFLICT DO NOTHING`).bind(x.id,scope.owner,scope.room,x.message,x.section,t,role,state,x.title,x.summary,x.body,x.delivered,x.verified,now,x.hash,JSON.stringify(x.files),scope.owner,scope.room,x.message,x.mode,x.delivered));
  stmts.push(B.prepare('SELECT id,content_hash,sequence,task_id,role_key,assignment_state FROM reports WHERE id=? AND owner_id=? AND source_room_key=?').bind(x.id,scope.owner,scope.room))
 }
 const results=await B.batch(stmts),items=ordered.map((x,i)=>{const r=results[i*3+2].results?.[0];if(!r||r.content_hash!==x.hash)return {id:x.id,status:'conflict',error:'MESSAGE_CONFLICT'};return {id:r.id,status:Number(results[i*3+1].meta?.changes||0)>0?'inserted':'duplicate',sequence:r.sequence,task_id:r.task_id,role_key:r.role_key,assignment_state:r.assignment_state}});
 return {accepted:items.filter(x=>x.status!=='conflict').length,inserted:items.filter(x=>x.status==='inserted').length,duplicates:items.filter(x=>x.status==='duplicate').length,conflicts:items.filter(x=>x.status==='conflict').length,items}
}
const columns='id,sequence,source_kind,source_channel,source_message_id,section_key,task_id,role_key,assignment_state,title,summary,body,delivered_at,verified_at,stored_at,attachments_json,viewed_at',short=columns.replace(',body,',',');
function external(row,full){if(!row)return null;const {attachments_json,...r}=row;let a;try{a=attachments(JSON.parse(attachments_json))}catch{a=[]}return full?{...r,attachments:a}:{...r,attachments_count:a.length}}
function keyCursor(r){return btoa(JSON.stringify([r.delivered_at,r.sequence])).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function fromCursor(s){if(typeof s!=='string'||s.length>160||!/^[A-Za-z0-9_-]+$/.test(s))fail('INVALID_CURSOR',400,'分页游标无效');try{const a=JSON.parse(atob(s.replace(/-/g,'+').replace(/_/g,'/')));if(!Array.isArray(a)||a.length!==2||!Number.isSafeInteger(a[1])||a[1]<1)throw Error();return [utc(a[0],'游标'),a[1]]}catch{fail('INVALID_CURSOR',400,'分页游标无效')}}
function intArg(v,min,max,code){if(!['number','string'].includes(typeof v)||(typeof v==='string'&&!/^\d+$/.test(v))||!Number.isSafeInteger(Number(v))||Number(v)<min||Number(v)>max)fail(code,400,'数值参数无效');return Number(v)}
async function readReports(req,env,args={}){
 const scope=auth(req,env);only(args,['role_key','task_id','assignment_state','limit','cursor','after_sequence','ids']);
 let where='owner_id=? AND source_room_key=?',values=[scope.owner,scope.room],B=env.DB;
 const meta=B.prepare('SELECT MAX(sequence) AS last_sequence,MAX(stored_at) AS synced_at FROM reports WHERE owner_id=? AND source_room_key=?').bind(scope.owner,scope.room);
 if(args.ids!==undefined){
  if(Object.keys(args).length!==1||typeof args.ids!=='string')fail('INVALID_FILTER',400,'按ID不得与其他筛选混合');
  const ids=args.ids.split(',');if(!ids.length||ids.length>50||ids.some(x=>!hex(x))||new Set(ids).size!==ids.length)fail('INVALID_REPORT_IDS',400,'ID列表须为1–50个不同小写SHA256');
  const [p,m]=await B.batch([B.prepare('SELECT '+short+' FROM reports WHERE '+where+' AND id IN ('+ids.map(()=>'?').join(',')+') ORDER BY delivered_at DESC,sequence DESC').bind(...values,...ids),meta]);
  return {reports:(p.results||[]).map(x=>external(x,false)),next_cursor:null,next_after:null,has_more:false,synced_at:m.results?.[0]?.synced_at??null,last_sequence:m.results?.[0]?.last_sequence??0};
 }
 if(args.role_key!==undefined){if(!roles.has(args.role_key))fail('INVALID_ROLE',400,'角色无效');where+=' AND role_key=?';values.push(args.role_key)}
 if(args.task_id!==undefined){if(args.task_id==='unassigned')where+=" AND assignment_state='unassigned'";else{if(!validId(args.task_id,80))fail('INVALID_TASK',400,'任务无效');where+=' AND task_id=?';values.push(args.task_id)}}
 if(args.assignment_state!==undefined){if(!['assigned','unassigned'].includes(args.assignment_state))fail('INVALID_FILTER',400,'归属无效');where+=' AND assignment_state=?';values.push(args.assignment_state)}
 const limit=args.limit===undefined?30:intArg(args.limit,1,50,'INVALID_LIMIT'),incr=args.after_sequence!==undefined;let after=0;
 if(incr){if(args.cursor!==undefined)fail('INVALID_FILTER',400,'增量和历史分页不能混合');after=intArg(args.after_sequence,0,Number.MAX_SAFE_INTEGER,'INVALID_SEQUENCE');where+=' AND sequence>?';values.push(after)}
 else if(args.cursor!==undefined){const [t,seq]=fromCursor(args.cursor);where+=' AND (delivered_at<? OR (delivered_at=? AND sequence<?))';values.push(t,t,seq)}
 const [p,m]=await B.batch([B.prepare('SELECT '+short+' FROM reports WHERE '+where+' ORDER BY '+(incr?'sequence ASC':'delivered_at DESC, sequence DESC')+' LIMIT ?').bind(...values,limit+1),meta]);
 const rows=p.results||[],shown=rows.slice(0,limit),more=rows.length>limit,hi=m.results?.[0]?.last_sequence??0;
 return {reports:shown.map(x=>external(x,false)),next_cursor:!incr&&more?keyCursor(shown.at(-1)):null,next_after:incr?(more?shown.at(-1).sequence:Math.max(after,hi)):null,has_more:more,synced_at:m.results?.[0]?.synced_at??null,last_sequence:hi}
}
async function detail(req,env,id){const s=auth(req,env);if(!hex(id))fail('INVALID_REPORT_ID',400,'报告ID无效');const r=await env.DB.prepare('SELECT '+columns+' FROM reports WHERE id=? AND owner_id=? AND source_room_key=?').bind(id,s.owner,s.room).first();if(!r)fail('NOT_FOUND',404,'无此报告');return {report:external(r,true)}}
async function ack(req,env,args){const s=auth(req,env);ackOrigin(req);only(args,['ids']);if(!Array.isArray(args.ids)||!args.ids.length||args.ids.length>80||args.ids.some(x=>!hex(x)))fail('INVALID_REPORT_IDS',422,'报告ID无效');const ids=[...new Set(args.ids)];const r=await env.DB.prepare('UPDATE reports SET viewed_at=COALESCE(viewed_at,?) WHERE owner_id=? AND source_room_key=? AND viewed_at IS NULL AND id IN ('+ids.map(()=>'?').join(',')+')').bind(new Date().toISOString(),s.owner,s.room,...ids).run();return {updated:Number(r.meta?.changes||0)}}
export async function reportRoute(req,env){
 const u=new URL(req.url);if(u.pathname!=='/api/reports'&&!u.pathname.startsWith('/api/reports/'))return null;
 try{
  if(u.pathname==='/api/reports'&&req.method==='GET'){if([...new Set(u.searchParams.keys())].some(k=>u.searchParams.getAll(k).length!==1))fail('INVALID_FILTER',400,'不允许重复筛选');return json(await readReports(req,env,Object.fromEntries(u.searchParams)))}
  if(u.pathname==='/api/reports/ack'&&req.method==='POST'){auth(req,env);ackOrigin(req);return json(await ack(req,env,await readJSON(req)))}
  if(/^\/api\/reports\/[a-f0-9]{64}$/.test(u.pathname)&&req.method==='GET')return json(await detail(req,env,u.pathname.split('/').at(-1)));
  return json({error:'NOT_FOUND',message:'报告操作不存在'},404)
 }catch(e){const a=error(e);return json({error:a.error,message:a.message},a.status)}
}
const st={type:'string'}, attachment={type:'object',additionalProperties:false,properties:{name:st,mime:{type:['string','null']},size_bytes:{type:['integer','null']},verified_url:{type:'null'}},required:['name']};
const reportSchema={type:'object',additionalProperties:false,properties:{source_kind:{const:'delivered_user_message'},source_channel:{const:'chatgpt'},source_room_key:st,source_message_id:st,section_key:st,task_id:{type:['string','null']},title:st,summary:st,body:st,delivered_at:st,verified_at:st,attachments:{type:'array',items:attachment},delivery_confirmed:{const:true}},required:['source_kind','source_channel','source_room_key','source_message_id','title','summary','body','delivered_at','verified_at','delivery_confirmed']};
export const reportTools=[
 {name:'sync_reports',description:'Owner-private. Root records only actually delivered, verified user-visible ChatGPT task reports. Never sync internal agent chatter, Activity, secrets or download URLs. Never resend chat to retry synchronization.',inputSchema:{type:'object',additionalProperties:false,properties:{reports:{type:'array',minItems:1,maxItems:15,items:reportSchema}},required:['reports']}},
 {name:'read_reports',description:'Read owner-private delivered report summaries; separate from Activity. Filter by role/task or stable pagination. IDs refresh cannot mix filters.',inputSchema:{type:'object',additionalProperties:false,properties:{role_key:{enum:[...roles]},task_id:st,assignment_state:{enum:['assigned','unassigned']},limit:{type:'integer',minimum:1,maximum:50},cursor:st,after_sequence:{type:'integer',minimum:0},ids:st}}}
];
export async function invokeReportTool(req,env,name,args={}){
 if(name!=='sync_reports'&&name!=='read_reports')return null;
 try{
  const origin=req.headers.get('origin');if(req.headers.get('sec-fetch-site')==='cross-site'||origin&&origin!==new URL(req.url).origin)fail('FORBIDDEN_ORIGIN',403,'禁止跨站同步');
  if(name==='sync_reports'&&(origin||['sec-fetch-site','sec-fetch-mode','sec-fetch-dest'].some(x=>req.headers.has(x))))fail('BROWSER_WRITE_FORBIDDEN',403,'仅已认证的私有MCP工具可同步');
  const v=name==='sync_reports'?await syncReports(req,env,args):await readReports(req,env,args);
  return {content:[{type:'text',text:JSON.stringify(v)}],...(v.conflicts>0?{isError:true}:{})}
 }catch(e){return {content:[{type:'text',text:JSON.stringify(error(e))}],isError:true}}
}
