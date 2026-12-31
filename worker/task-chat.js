// Owner-private, read-only task-message projection. The browser has no
// write path. Actual message writes are atomic with confirmed task events.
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
const scopeSql="m.owner_id=? AND m.source_room_key=? AND m.visibility='owner_task_chat'";
const appliedSql="JOIN task_sync_outbox o ON o.owner_id=m.owner_id AND o.source_room_key=m.source_room_key AND o.event_id=m.event_id AND o.state='applied'";
const sourceSql="JOIN events e ON e.id=m.event_id AND e.task_id=m.task_id JOIN tasks t ON t.id=m.task_id";
const roundSql="LEFT JOIN workflow_packages p ON p.owner_id=m.owner_id AND p.source_room_key=m.source_room_key AND p.work_id=m.work_id LEFT JOIN workflow_rounds w ON w.owner_id=p.owner_id AND w.source_room_key=p.source_room_key AND w.id=p.round_id AND w.task_id=m.task_id";
const columns='m.event_id,m.role_key,m.task_id,m.work_id,m.direction,m.observed_at,t.title AS task_title,e.title AS event_title';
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
function entry(r,withBody=true){
 const out={event_id:r.event_id,role_key:r.role_key,task_id:r.task_id,project_id:Object.hasOwn(r,'project_id')?r.project_id:r.task_id,
  task_title:r.task_title,event_title:r.event_title,work_id:r.work_id??null,direction:r.direction,observed_at:r.observed_at};
 return withBody?{...out,round_id:r.round_id??null,round_title:r.round_title??null,body_text:r.body_text}:out;
}
async function contacts(B,s,u,env){
 if(u.search)fail('INVALID_FILTER');
 const names=Object.keys(roles),placeholders=names.map(()=>'(?)').join(',');
 const projectColumn=env.STARK_TASK_PROJECTS_ENABLED==='1'?'(SELECT p.project_id FROM task_project_assignments p WHERE p.owner_id=m.owner_id AND p.source_room_key=m.source_room_key AND p.task_id=m.task_id) AS project_id,':'';
 const sql=`WITH contacts(role_key) AS (VALUES ${placeholders})
  SELECT ${columns},${projectColumn}substr(m.body_text,1,180) AS preview,
   length(m.body_text)>180 AS preview_truncated
  FROM contacts k JOIN task_chat_messages m ON m.owner_id=? AND m.source_room_key=? AND m.role_key=k.role_key
   AND m.event_id=(SELECT x.event_id FROM task_chat_messages x
    JOIN task_sync_outbox z ON z.owner_id=x.owner_id AND z.source_room_key=x.source_room_key
      AND z.event_id=x.event_id AND z.state='applied'
    JOIN events x_e ON x_e.id=x.event_id AND x_e.task_id=x.task_id JOIN tasks x_t ON x_t.id=x.task_id
    WHERE x.owner_id=? AND x.source_room_key=? AND x.role_key=k.role_key
      AND x.visibility='owner_task_chat'
    ORDER BY x.observed_at DESC,x.event_id DESC LIMIT 1)
  ${appliedSql} ${sourceSql} WHERE m.visibility='owner_task_chat'`;
 const data=rows(await B.prepare(sql).bind(...names,s.owner,s.room,s.owner,s.room).all());
 const latest=new Map(data.map(r=>[r.role_key,{...entry(r,false),preview:r.preview,preview_truncated:!!r.preview_truncated}]));
 return view({contacts:names.map(role_key=>({role_key,name:env.LOCAL_ROLE_SETTINGS?.[role_key]?.name||roles[role_key],latest:latest.get(role_key)??null}))});
}
async function messages(B,s,u,env){
 const z=parse(u,env),bind=[s.owner,s.room],where=[scopeSql];
 if(z.role!==null){where.push('m.role_key=?');bind.push(z.role)}
 if(z.task!==null){where.push('m.task_id=?');bind.push(z.task)}
 if(z.project!==null){
  if(env.STARK_TASK_PROJECTS_ENABLED!=='1')fail('INVALID_PROJECT');
  where.push('EXISTS(SELECT 1 FROM task_project_assignments p WHERE p.owner_id=m.owner_id AND p.source_room_key=m.source_room_key AND p.task_id=m.task_id AND p.project_id=?)');bind.push(z.project);
 }
 const projectColumn=env.STARK_TASK_PROJECTS_ENABLED==='1'?'(SELECT p.project_id FROM task_project_assignments p WHERE p.owner_id=m.owner_id AND p.source_room_key=m.source_room_key AND p.task_id=m.task_id) AS project_id,':'';
 if(z.query!==null){
  where.push("(instr(lower(m.body_text),lower(?))>0 OR instr(lower(t.title),lower(?))>0 OR instr(lower(e.title),lower(?))>0 OR instr(lower(COALESCE(w.title,'')),lower(?))>0)");
  bind.push(z.query,z.query,z.query,z.query);
 }
 // Preserve the base scope for deep-link predecessor lookup. Event lookup
 // and keyset pagination cannot change the underlying conversation filters.
 const baseWhere=where.slice(),baseBind=bind.slice();
 if(z.event!==null){where.push('m.event_id=?');bind.push(z.event)}
 const fp=z.cursor!==null||z.event===null?await taskChatBodyHash(JSON.stringify(z.project!==null?[s.owner,s.room,z.role,z.task,z.project,z.query]:[s.owner,s.room,z.role,z.task,z.query])):null;
 if(z.cursor!==null){where.push('(m.observed_at,m.event_id)<(?,?)');bind.push(...decodeCursor(z.cursor,fp))}
 // Never truncate a body. Limit batches by complete message bytes as well
 // as count, preserving keyset order and allowing another page if bounded.
 const sql=`WITH selected AS (
  SELECT ${columns},${projectColumn}w.id AS round_id,w.title AS round_title,m.body_text
  FROM task_chat_messages m ${appliedSql} ${sourceSql} ${roundSql}
  WHERE ${where.join(' AND ')} ORDER BY m.observed_at DESC,m.event_id DESC LIMIT ?
 ), sized AS (
  SELECT *,COUNT(*) OVER () AS selected_n,
   LEAD(observed_at) OVER (ORDER BY observed_at DESC,event_id DESC) AS preceding_observed_at,
   SUM(length(CAST(body_text AS BLOB))) OVER (ORDER BY observed_at DESC,event_id DESC ROWS UNBOUNDED PRECEDING) AS bytes_through
  FROM selected
 ) SELECT * FROM sized WHERE bytes_through<=? ORDER BY observed_at DESC,event_id DESC LIMIT ?`;
 const found=rows(await B.prepare(sql).bind(...bind,z.limit+1,maxReadBody,z.limit).all());
 const more=found.length>0&&Number(found[0].selected_n)>found.length;
 if(z.event!==null&&!found.length)fail('NOT_FOUND',404);
 // selected contains limit+1 rows, so its immediate older neighbor is
 // available even when a row is withheld by the count or complete-body cap.
 // It is returned only as a timestamp, never an extra message. For a
 // canonical event deep link use the same base filters, ignoring event ID.
 let preceding=found.at(-1)?.preceding_observed_at??null;
 if(z.event!==null){
  const anchor=found[0];
  const predecessor=await B.prepare(`SELECT m.observed_at FROM task_chat_messages m ${appliedSql} ${sourceSql} ${roundSql}
   WHERE ${baseWhere.join(' AND ')} AND (m.observed_at,m.event_id)<(?,?) ORDER BY m.observed_at DESC,m.event_id DESC LIMIT 1`)
   .bind(...baseBind,anchor.observed_at,anchor.event_id).first();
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
