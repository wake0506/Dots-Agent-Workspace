// Owner-private task-message read projection. Original confirmed event Chat
// stays intact; local explicit user requests and actual receipt replies are
// projected from their separate durable request ledger.
import {resolveWorkspaceIdentity,workspaceOwnerReady} from './workspace-adapter.js';
import {roleWorkActive} from './roles.js';
const roles=Object.freeze({jarvis:'Coordinator',captain:'Agent 1',peter:'Agent 2',banner:'Agent 3',hawkeye:'Agent 4',widow:'Agent 5',reed:'Agent 6'});
const enc=new TextEncoder();
const categoryIds=['project-1','project-2','project-3','project-4'];
const maxReadBody=512*1024;
const filters=['role','task','project','query','event','cursor','limit'];
const taskId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x);
const eventId=x=>typeof x==='string'&&/^ts_[a-f0-9]{64}$/.test(x);
const iso=x=>typeof x==='string'&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
const appliedSql="JOIN task_sync_outbox o ON o.owner_id=m.owner_id AND o.source_room_key=m.source_room_key AND o.event_id=m.event_id AND o.state='applied'";
const sourceSql="JOIN events e ON e.id=m.event_id AND e.task_id=m.task_id JOIN tasks t ON t.id=m.task_id";
const roundSql="LEFT JOIN workflow_packages p ON p.owner_id=m.owner_id AND p.source_room_key=m.source_room_key AND p.work_id=m.work_id LEFT JOIN workflow_rounds w ON w.owner_id=p.owner_id AND w.source_room_key=p.source_room_key AND w.id=p.round_id AND w.task_id=m.task_id";

const view=(value,status=200,extra={})=>new Response(JSON.stringify(value),{status,headers:{
 'content-type':'application/json;charset=utf-8','cache-control':'private, no-store',
 'x-content-type-options':'nosniff','referrer-policy':'no-referrer',
 'cross-origin-resource-policy':'same-origin',...extra
}});
class ChatError extends Error{
 constructor(code,status=400){super(code);this.status=status;}
}
const fail=(code,status)=>{throw new ChatError(code,status)};
export const taskChatEnabled=env=>env.STARK_TASK_CHAT_ENABLED==='1';
export const taskChatBodyHash=async body=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(body))),b=>b.toString(16).padStart(2,'0')).join('');
function ownerScope(req,env,u){
 if(!taskChatEnabled(env)||!roleWorkActive(env)||env.STARK_TASK_SYNC_ENABLED!=='1')fail('NOT_FOUND',404);
 if(!workspaceOwnerReady(env))fail('TASK_CHAT_NOT_CONFIGURED',503);
 const s=resolveWorkspaceIdentity(req,env);
 if(!s.identity)fail('UNAUTHENTICATED',401);
 if(s.identity!==s.owner)fail('FORBIDDEN',403);
 const origin=req.headers.get('origin'),site=req.headers.get('sec-fetch-site');
 if(origin!==null&&origin!==u.origin||site!==null&&!['same-origin','none'].includes(site))fail('FORBIDDEN_ORIGIN',403);
 if(req.method!=='GET')fail('METHOD_NOT_ALLOWED',405);
 return s;
}
function parse(u,env){
 if([...u.searchParams.keys()].some(k=>!filters.includes(k)||u.searchParams.getAll(k).length!==1))fail('INVALID_FILTER');
 const arg=k=>u.searchParams.get(k),z={role:arg('role'),task:arg('task'),project:arg('project'),query:arg('query'),event:arg('event'),cursor:arg('cursor')};
 if(z.role!==null&&!Object.hasOwn(roles,z.role))fail('INVALID_ROLE');
 if(z.task!==null&&!taskId(z.task)||z.project!==null&&!taskId(z.project))fail('INVALID_TASK');
 // In the existing workflow contract a project's canonical key is its
 // project.task_id; there is intentionally no title/role-derived mapping.
 if(z.project!==null&&(env.STARK_TASK_PROJECTS_ENABLED!=='1'||!categoryIds.includes(z.project))){if(z.task!==null&&z.task!==z.project)fail('CONFLICTING_TASK_FILTER');z.task=z.task??z.project;z.project=null;}
 if(z.query!==null){
  if(/[\x00-\x1f\x7f]/.test(z.query)||Array.from(z.query).length>120||!z.query.trim())fail('INVALID_QUERY');
  z.query=z.query.trim();
 }
 if(z.event!==null&&(!eventId(z.event)||z.cursor!==null))fail('INVALID_EVENT');
 const limit=arg('limit');
 z.limit=limit===null?15:Number(limit);
 if(limit!==null&&!/^\d{1,2}$/.test(limit)||!Number.isSafeInteger(z.limit)||z.limit<1||z.limit>50)fail('INVALID_LIMIT');
 if(z.role===null&&z.task===null&&z.query===null&&z.event===null)fail('SCOPE_REQUIRED');
 return z;
}
function encodeCursor(fp,r){
 return btoa(JSON.stringify([1,fp,r.observed_at,r.event_id])).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function decodeCursor(s,fp){
 if(s.length>320||!/^[A-Za-z0-9_-]+$/.test(s))fail('INVALID_CURSOR');
 try{
  const v=JSON.parse(atob(s.replace(/-/g,'+').replace(/_/g,'/')));
  if(!Array.isArray(v)||v.length!==4||v[0]!==1||v[1]!==fp||!iso(v[2])||!eventId(v[3]))throw Error('invalid cursor');
  return v.slice(2);
 }catch{fail('INVALID_CURSOR')}
}
function rows(result){
 if(!Array.isArray(result?.results))fail('TASK_CHAT_UNAVAILABLE',503);
 return result.results;
}
function parseStored(v){try{return v?JSON.parse(v):null}catch{return null}}
function entry(r,withBody=true){
 const out={event_id:r.event_id,role_key:r.role_key,task_id:r.task_id,project_id:r.project_id,
  task_title:r.task_title,event_title:r.event_title,work_id:r.work_id??null,direction:r.direction,observed_at:r.observed_at};
 if(r.request_id)Object.assign(out,{request_id:r.request_id,request_state:r.request_state,executor_kind:r.executor_kind??null,executor_alias:r.executor_alias??null,request_error:r.request_error??null,request_kind:r.request_kind,conversation_id:r.conversation_id,request_turn:r.request_turn,binding_epoch:r.binding_epoch,request_workspace_id:r.request_workspace_id,request_promoted:!!r.request_promoted,requested_preference:parseStored(r.requested_preference_json),confirmed_execution_config:parseStored(r.execution_config_json),preference_status:r.preference_status??'none'});
 return withBody?{...out,round_id:r.round_id??null,round_title:r.round_title??null,body_text:r.body_text}:out;
}
// Preserve the verified 1.x task-chat projection. The optional local request
// ledger does not pretend to be an already-applied native task-sync event.
// All branches are explicitly owner/room scoped before combining.
function projection(env,s){
 const local=env.LOCAL_AGENT_REQUESTS_ENABLED==='1',project=env.STARK_TASK_PROJECTS_ENABLED==='1'?'(SELECT p.project_id FROM task_project_assignments p WHERE p.owner_id=m.owner_id AND p.source_room_key=m.source_room_key AND p.task_id=m.task_id)':'m.task_id';
 const meta=local?'r.request_id,r.state AS request_state,r.executor_kind,r.executor_alias,r.last_error AS request_error,r.kind AS request_kind,r.conversation_id,r.turn AS request_turn,r.binding_epoch,r.workspace_id AS request_workspace_id,0 AS request_promoted,r.requested_preference_json,r.execution_config_json,r.preference_status':'NULL AS request_id,NULL AS request_state,NULL AS executor_kind,NULL AS executor_alias,NULL AS request_error,NULL AS request_kind,NULL AS conversation_id,NULL AS request_turn,NULL AS binding_epoch,NULL AS request_workspace_id,0 AS request_promoted,NULL AS requested_preference_json,NULL AS execution_config_json,NULL AS preference_status';
 const receiptJoin=local?'LEFT JOIN local_agent_requests r ON r.owner_id=m.owner_id AND r.room_key=m.source_room_key AND r.reply_event_id=m.event_id AND r.reply_in_task_chat=1':'';
 const legacy=`SELECT m.event_id,m.role_key,m.task_id,m.work_id,m.direction,m.observed_at,t.title AS task_title,e.title AS event_title,${project} AS project_id,w.id AS round_id,w.title AS round_title,m.body_text,${meta}
   FROM task_chat_messages m ${appliedSql} ${sourceSql} ${roundSql} ${receiptJoin}
   WHERE m.owner_id=? AND m.source_room_key=? AND m.visibility='owner_task_chat'`;
 const binds=[s.owner,s.room];
 if(!local)return {sql:legacy,binds};
 const request=`SELECT r.request_event_id,r.role_key,r.task_id,NULL,'coordination',r.created_at,t.title,'Local user request',r.project_id,NULL,NULL,r.message,r.request_id,r.state,r.executor_kind,r.executor_alias,r.last_error,r.kind,r.conversation_id,r.turn,r.binding_epoch,r.workspace_id,EXISTS(SELECT 1 FROM local_agent_requests promoted WHERE promoted.owner_id=r.owner_id AND promoted.room_key=r.room_key AND promoted.source_request_id=r.request_id),r.requested_preference_json,r.execution_config_json,r.preference_status
   FROM local_agent_requests r LEFT JOIN tasks t ON t.id=r.task_id
   WHERE r.owner_id=? AND r.room_key=? AND (r.kind='chat' OR EXISTS(SELECT 1 FROM events e WHERE e.id=r.request_event_id AND e.task_id=r.task_id))`;
 const reply=`SELECT r.reply_event_id,r.role_key,r.task_id,NULL,'report',r.replied_at,t.title,'Actual local agent reply',r.project_id,NULL,NULL,r.reply,r.request_id,r.state,r.executor_kind,r.executor_alias,r.last_error,r.kind,r.conversation_id,r.turn,r.binding_epoch,r.workspace_id,EXISTS(SELECT 1 FROM local_agent_requests promoted WHERE promoted.owner_id=r.owner_id AND promoted.room_key=r.room_key AND promoted.source_request_id=r.request_id),r.requested_preference_json,r.execution_config_json,r.preference_status
   FROM local_agent_requests r LEFT JOIN tasks t ON t.id=r.task_id
   WHERE r.owner_id=? AND r.room_key=? AND r.reply_in_task_chat=0 AND r.reply_event_id IS NOT NULL AND r.reply IS NOT NULL AND r.replied_at IS NOT NULL AND r.state IN ('completed','failed')`;
 return {sql:legacy+' UNION ALL '+request+' UNION ALL '+reply,binds:[...binds,s.owner,s.room,s.owner,s.room]};
}
async function contacts(B,s,u,env){
 if(u.search)fail('INVALID_FILTER');
 const p=projection(env,s),names=Object.keys(roles);
 const sql=`WITH messages AS (${p.sql}),ranked AS (
  SELECT *,ROW_NUMBER() OVER (PARTITION BY role_key ORDER BY observed_at DESC,event_id DESC) AS ordinal FROM messages
 ) SELECT *,substr(body_text,1,180) AS preview,length(body_text)>180 AS preview_truncated FROM ranked WHERE ordinal=1`;
 const data=rows(await B.prepare(sql).bind(...p.binds).all());
 const latest=new Map(data.map(r=>[r.role_key,{...entry(r,false),preview:r.preview,preview_truncated:!!r.preview_truncated}]));
 return view({contacts:names.map(role_key=>({role_key,name:env.LOCAL_ROLE_SETTINGS?.[role_key]?.name||roles[role_key],latest:latest.get(role_key)??null}))});
}
async function messages(B,s,u,env){
 const z=parse(u,env),p=projection(env,s),bind=[],where=[];
 if(z.role!==null){where.push('m.role_key=?');bind.push(z.role)}
 if(z.task!==null){where.push('m.task_id=?');bind.push(z.task)}
 if(z.project!==null){if(env.STARK_TASK_PROJECTS_ENABLED!=='1')fail('INVALID_PROJECT');where.push('m.project_id=?');bind.push(z.project)}
 if(z.query!==null){where.push("(instr(lower(m.body_text),lower(?))>0 OR instr(lower(m.task_title),lower(?))>0 OR instr(lower(m.event_title),lower(?))>0 OR instr(lower(COALESCE(m.round_title,'')),lower(?))>0)");bind.push(z.query,z.query,z.query,z.query);}
 const baseWhere=where.slice(),baseBind=bind.slice(),predicate=w=>w.length?w.join(' AND '):'1=1';
 if(z.event!==null){where.push('m.event_id=?');bind.push(z.event)}
 const fp=z.cursor!==null||z.event===null?await taskChatBodyHash(JSON.stringify(z.project!==null?[s.owner,s.room,z.role,z.task,z.project,z.query]:[s.owner,s.room,z.role,z.task,z.query])):null;
 if(z.cursor!==null){where.push('(m.observed_at,m.event_id)<(?,?)');bind.push(...decodeCursor(z.cursor,fp))}
 const sql=`WITH messages AS (${p.sql}),selected AS (
  SELECT * FROM messages m WHERE ${predicate(where)} ORDER BY m.observed_at DESC,m.event_id DESC LIMIT ?
 ), sized AS (
  SELECT *,COUNT(*) OVER () AS selected_n,
   LEAD(observed_at) OVER (ORDER BY observed_at DESC,event_id DESC) AS preceding_observed_at,
   SUM(length(CAST(body_text AS BLOB))) OVER (ORDER BY observed_at DESC,event_id DESC ROWS UNBOUNDED PRECEDING) AS bytes_through
  FROM selected
 ) SELECT * FROM sized WHERE bytes_through<=? ORDER BY observed_at DESC,event_id DESC LIMIT ?`;
 const found=rows(await B.prepare(sql).bind(...p.binds,...bind,z.limit+1,maxReadBody,z.limit).all());
 const more=found.length>0&&Number(found[0].selected_n)>found.length;
 if(z.event!==null&&!found.length)fail('NOT_FOUND',404);
 let preceding=found.at(-1)?.preceding_observed_at??null;
 if(z.event!==null){
  const anchor=found[0];
  const predecessor=await B.prepare(`WITH messages AS (${p.sql}) SELECT m.observed_at FROM messages m
   WHERE ${predicate(baseWhere)} AND (m.observed_at,m.event_id)<(?,?) ORDER BY m.observed_at DESC,m.event_id DESC LIMIT 1`).bind(...p.binds,...baseBind,anchor.observed_at,anchor.event_id).first();
  preceding=predecessor?.observed_at??null;
 }
 return view({messages:found.map(r=>entry(r)),next_cursor:more?encodeCursor(fp,found.at(-1)):null,preceding_observed_at:preceding});
}
export async function taskChatRoute(req,env){
 const u=new URL(req.url);
 if(u.pathname!=='/api/task-chat'&&!u.pathname.startsWith('/api/task-chat/'))return null;
 try{
  const s=ownerScope(req,env,u);
  if(u.pathname==='/api/task-chat/contacts')return await contacts(env.DB,s,u,env);
  if(u.pathname==='/api/task-chat/messages')return await messages(env.DB,s,u,env);
  fail('NOT_FOUND',404);
 }catch(e){
  const x=e instanceof ChatError?e:new ChatError('TASK_CHAT_UNAVAILABLE',503);
  return view({error:x.message},x.status,x.status===405?{allow:'GET'}:{});
 }
}
