// Owner-private, read-only search over the persisted workbench. No chat or health source.
import {resolveWorkspaceIdentity,workspaceOwnerReady} from './workspace-adapter.js';

const encoder=new TextEncoder();
const types=new Set(['task','event','work','round','report']);
const cap=50,maxBody=4096,missingTime=-8640000000000000;
const headers={'content-type':'application/json;charset=utf-8','cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'};
class SearchError extends Error{constructor(code,status){super(code);this.status=status;}}
const fail=(code,status=400)=>{throw new SearchError(code,status)};
const js=(body,status=200,extra={})=>new Response(JSON.stringify(body),{status,headers:{...headers,...extra}});
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const allowedKeys=new Set(['query','type','project_id','from','through','cursor','limit']);
const safeProject=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(x);
const safeCursorId=x=>typeof x==='string'&&x.length>0&&x.length<=512&&!/[\x00-\x1f\x7f]/.test(x);
const has=(o,k)=>Object.hasOwn(o,k);
const exactTypes=Object.freeze({
 task:"SELECT 'task' AS kind,t.id,t.id AS task_id,t.title,t.summary AS text,t.updated_at AS at,t.state,NULL AS role_key,NULL AS round_id,t.title AS project_title FROM tasks t",
 event:"SELECT 'event' AS kind,e.id,e.task_id,e.title,e.detail AS text,e.occurred_at AS at,e.kind AS state,NULL AS role_key,NULL AS round_id,t.title AS project_title FROM events e LEFT JOIN tasks t ON t.id=e.task_id",
 work:"SELECT 'work' AS kind,w.id,w.task_id,w.dynamic_role AS title,w.summary AS text,w.observed_at AS at,w.state,w.role_key,p.round_id,t.title AS project_title FROM role_work w LEFT JOIN workflow_packages p ON p.owner_id=w.owner_id AND p.source_room_key=w.source_room_key AND p.work_id=w.id LEFT JOIN tasks t ON t.id=w.task_id WHERE w.owner_id=(SELECT owner FROM params) AND w.source_room_key=(SELECT room FROM params)",
 round:"SELECT 'round' AS kind,r.id,r.task_id,r.title,r.summary AS text,r.observed_at AS at,r.state,r.owner_role_key AS role_key,r.id AS round_id,t.title AS project_title FROM workflow_rounds r LEFT JOIN tasks t ON t.id=r.task_id WHERE r.owner_id=(SELECT owner FROM params) AND r.source_room_key=(SELECT room FROM params)",
 report:"SELECT 'report' AS kind,r.id,r.task_id,r.title,r.summary AS text,r.delivered_at AS at,NULL AS state,r.role_key,NULL AS round_id,t.title AS project_title FROM reports r LEFT JOIN tasks t ON t.id=r.task_id WHERE r.owner_id=(SELECT owner FROM params) AND r.source_room_key=(SELECT room FROM params) AND r.source_kind='delivered_user_message'"
});
function gate(req,env,u){
 if(env.STARK_WORKSPACE_SEARCH!=='1'||env.STARK_RELEASE_UI!=='1'||env.SCENE_STAGE_ENABLED==='1')fail('NOT_FOUND',404);
 if(!workspaceOwnerReady(env))fail('WORKSPACE_NOT_CONFIGURED',503);
 const user=resolveWorkspaceIdentity(req,env);
 if(!user.identity)fail('UNAUTHENTICATED',401);
 if(user.identity!==user.owner)fail('FORBIDDEN',403);
 if(req.method!=='POST')throw new SearchError('METHOD_NOT_ALLOWED',405);
 if(req.headers.get('origin')!==u.origin||req.headers.get('sec-fetch-site')==='cross-site'||u.search)fail('FORBIDDEN_ORIGIN',403);
 return user;
}
async function body(req){
 const len=req.headers.get('content-length');
 if(len!==null&&(!/^\d+$/.test(len)||Number(len)>maxBody))fail('BODY_TOO_LARGE',413);
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||''))fail('UNSUPPORTED_MEDIA_TYPE',415);
 const reader=req.body?.getReader();if(!reader)fail('INVALID_REQUEST');
 let n=0,s='';const decoder=new TextDecoder('utf-8',{fatal:true});
 try{for(;;){const r=await reader.read();if(r.done)break;n+=r.value.byteLength;if(n>maxBody){reader.cancel().catch(()=>{});fail('BODY_TOO_LARGE',413)}s+=decoder.decode(r.value,{stream:true})}return JSON.parse(s+decoder.decode())}catch(e){if(e instanceof SearchError)throw e;fail('INVALID_REQUEST')}finally{reader.releaseLock()}
}
function chinaDay(x,end=false){
 if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x)||x<'1900-01-01')fail('INVALID_DATE');
 const utc=new Date(x+'T00:00:00.000Z');if(!Number.isFinite(+utc)||utc.toISOString().slice(0,10)!==x)fail('INVALID_DATE');
 return +utc-8*3600000+(end?86400000:0);
}
function parse(x){
 if(!object(x)||Object.keys(x).some(k=>!allowedKeys.has(k)))fail('INVALID_REQUEST');
 if(typeof x.query!=='string'||/[\x00-\x1f\x7f]/.test(x.query))fail('INVALID_QUERY');
 const query=x.query.trim();
 if(!query||Array.from(query).length>120)fail('INVALID_QUERY');
 if(has(x,'type')&&!types.has(x.type))fail('INVALID_TYPE');
 if(has(x,'project_id')&&!safeProject(x.project_id))fail('INVALID_PROJECT');
 const from=has(x,'from')?chinaDay(x.from):null,until=has(x,'through')?chinaDay(x.through,true):null;
 if(from!==null&&until!==null&&from>=until)fail('INVALID_DATE_RANGE');
 const limit=has(x,'limit')?x.limit:25;
 if(!Number.isSafeInteger(limit)||limit<1||limit>cap)fail('INVALID_LIMIT');
 return {query,type:x.type||null,project:x.project_id||null,from,until,limit,cursor:x.cursor};
}
async function fingerprint(z,owner,room){
 const s=encoder.encode(JSON.stringify([owner,room,z.query,z.type,z.project,z.from,z.until,z.limit]));
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',s)),b=>b.toString(16).padStart(2,'0')).join('');
}
function cursorEncode(hash,r){
 const v=encoder.encode(JSON.stringify([1,hash,r.at_ms,r.kind,r.id]));
 return btoa(String.fromCharCode(...v)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function cursorDecode(s,hash,z){
 if(s===undefined)return [null,null,null];
 if(typeof s!=='string'||s.length>3584||!/^[A-Za-z0-9_-]+$/.test(s))fail('INVALID_CURSOR');
 try{
  const v=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
  if(!Array.isArray(v)||v.length!==5||v[0]!==1||v[1]!==hash||!Number.isSafeInteger(v[2])||Math.abs(v[2])>8640000000000000||!types.has(v[3])||z.type&&z.type!==v[3]||!safeCursorId(v[4]))throw Error('invalid');
  return v.slice(2);
 }catch{fail('INVALID_CURSOR')}
}
function clip(value,cap){return Array.from(String(value??'')).slice(0,cap).join('');}
function excerpt(value,query){
 const str=String(value??''),length=360;
 if(str.length<=length)return {snippet:str,snippet_truncated:false};
 const ix=str.toLowerCase().indexOf(query.toLowerCase());
 let start=ix>=0?Math.max(0,ix-85):0;
 if(/[\uDC00-\uDFFF]/.test(str[start]||''))start--;
 let end=Math.min(str.length,start+length);
 if(/[\uD800-\uDBFF]/.test(str[end-1]||''))end--;
 return {snippet:(start?'…':'')+str.slice(start,end)+(end<str.length?'…':''),snippet_truncated:true};
}
function result(r,q){
 return {kind:r.kind,id:r.id,task_id:r.task_id||null,project_title:r.project_title?clip(r.project_title,240):null,title:clip(r.title,260),occurred_at:r.at_ms===missingTime?null:new Date(r.at_ms).toISOString(),state:r.state||null,role_key:r.role_key||null,round_id:r.round_id||null,...excerpt(r.text,q)};
}
function select(z){
 const sources=(z.type?[exactTypes[z.type]]:Object.values(exactTypes)).join(' UNION ALL ');
 // All filters use bound values. With full-history scope D1 reads persisted
 // ledger rows, not the 400-event client snapshot. Sort/truncate in SQLite.
 return `WITH params(owner,room,query,project,date_from,date_until,cursor_time,cursor_kind,cursor_id,page_limit) AS (VALUES(?,?,?,?,?,?,?,?,?,?)),
 records AS (${sources}),
 times AS (SELECT *,COALESCE(CAST(ROUND((julianday(at)-2440587.5)*86400000) AS INTEGER),${missingTime}) AS at_ms FROM records)
 SELECT * FROM times
 WHERE ((SELECT owner FROM params) IS NOT NULL AND (SELECT room FROM params) IS NOT NULL)
 AND (instr(lower(COALESCE(title,'')),lower((SELECT query FROM params)))>0 OR instr(lower(COALESCE(text,'')),lower((SELECT query FROM params)))>0 OR instr(lower(COALESCE(project_title,'')),lower((SELECT query FROM params)))>0)
 AND ((SELECT project FROM params) IS NULL OR task_id=(SELECT project FROM params))
 AND ((SELECT date_from FROM params) IS NULL OR at_ms>=(SELECT date_from FROM params)) AND ((SELECT date_until FROM params) IS NULL OR at_ms<(SELECT date_until FROM params))
 AND ((SELECT cursor_time FROM params) IS NULL OR at_ms<(SELECT cursor_time FROM params) OR (at_ms=(SELECT cursor_time FROM params) AND (kind COLLATE BINARY<(SELECT cursor_kind FROM params) OR (kind=(SELECT cursor_kind FROM params) AND id COLLATE BINARY<(SELECT cursor_id FROM params)))))
 ORDER BY at_ms DESC,kind COLLATE BINARY DESC,id COLLATE BINARY DESC LIMIT (SELECT page_limit FROM params)`;
}
export async function workspaceSearchRoute(req,env){
 const u=new URL(req.url);if(u.pathname!=='/api/workspace/search')return null;
 try{
  const {owner,room}=gate(req,env,u),z=parse(await body(req));
  const fp=await fingerprint(z,owner,room),[ms,kind,id]=cursorDecode(z.cursor,fp,z);
  const response=await env.DB.prepare(select(z)).bind(owner,room,z.query,z.project,z.from,z.until,ms,kind,id,z.limit+1).all();
  const rows=response?.results;if(!Array.isArray(rows))fail('SEARCH_UNAVAILABLE',503);
  const shown=rows.slice(0,z.limit);
  return js({results:shown.map(r=>result(r,z.query)),next_cursor:rows.length>z.limit?cursorEncode(fp,shown.at(-1)):null,scope:'workbench_history'});
 }catch(e){const x=e instanceof SearchError?e:new SearchError('SEARCH_UNAVAILABLE',503);return js({error:x.message},x.status,x.status===405?{allow:'POST'}:{})}
}
