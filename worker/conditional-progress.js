// Opt-in owner-only conditional progress read. Older clients retain the exact
// original goal snapshot. V17 projects live execution in the same D1 read
// transaction so Activity goal state cannot masquerade as actual work.
const snapshotHeaders={'cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','vary':'X-STARK-SNAPSHOT-VALIDATOR, X-STARK-TASK-EXECUTION'};
const error=(code,status)=>new Response(JSON.stringify({error:code}),{status,headers:{...snapshotHeaders,'content-type':'application/json;charset=utf-8'}});
const roleKeys=['jarvis','captain','peter','banner','hawkeye','widow','reed'];
const hasActiveGoal=t=>['in_progress','upcoming','needs_attention'].includes(t.state);
async function readProjectedSnapshot(env,owner,room,now){
 const grouped=env.STARK_TASK_PROJECTS_ENABLED==='1';
 const B=env.DB,[taskRows,eventRows,syncRows,workRows]=await B.batch([
  grouped?B.prepare('SELECT t.id,t.title,t.state,t.summary,t.updated_at,t.link,p.project_id FROM tasks t LEFT JOIN task_project_assignments p ON p.task_id=t.id AND p.owner_id=? AND p.source_room_key=? ORDER BY t.updated_at DESC,t.id DESC').bind(owner,room):B.prepare('SELECT id,title,state,summary,updated_at,link FROM tasks ORDER BY updated_at DESC,id DESC'),
  B.prepare('SELECT id,task_id,occurred_at,kind,title,detail,link FROM events ORDER BY occurred_at DESC,id DESC LIMIT 400'),
  B.prepare("SELECT value FROM metadata WHERE key='synced_at'"),
  B.prepare("SELECT task_id,role_key,state,observed_at,valid_until FROM role_work WHERE owner_id=? AND source_room_key=? AND task_id IS NOT NULL AND state IN ('working','waiting','error') ORDER BY task_id,role_key,id").bind(owner,room)
 ]);
 const byTask=new Map();
 for(const w of workRows.results||[]){
  if(!roleKeys.includes(w.role_key))continue;
  let p=byTask.get(w.task_id);
  if(!p){p={roles:{},has_unverified:false};byTask.set(w.task_id,p);}
  const seen=Date.parse(w.observed_at),until=Date.parse(w.valid_until);
  if(!Number.isFinite(seen)||seen>now||w.state!=='error'&&!(seen<until&&now<until)){p.has_unverified=true;continue;}
  const actor=p.roles[w.role_key]??(p.roles[w.role_key]={working_until:null,waiting_until:null,error:false});
  if(w.state==='error'){actor.error=true;continue;}
  const key=w.state+'_until';
  if(!(Date.parse(actor[key])>=until))actor[key]=new Date(until).toISOString();
 }
 const tasks=(taskRows.results||[]).map(t=>{
  if(!hasActiveGoal(t))return {...t,execution:{status:'none',roles:{},has_unverified:false}};
  const p=byTask.get(t.id)??{roles:{},has_unverified:false},actors=Object.values(p.roles);
  const status=actors.some(r=>r.working_until)?'working':actors.some(r=>r.waiting_until)?'waiting':actors.some(r=>r.error)?'error':p.has_unverified?'unknown':'none';
  return {...t,execution:{status,...p}};
 });
 return {tasks,events:eventRows.results||[],synced_at:syncRows.results?.[0]?.value||null,task_execution_contract:1,...(grouped?{task_project_contract:1}:{})};
}
export async function conditionalProgressRoute(req,env,legacy){
 if(req.method!=='GET'||new URL(req.url).pathname!=='/api/snapshot'||req.headers.get('X-STARK-SNAPSHOT-VALIDATOR')!=='1')return null;
 const wantsExecution=req.headers.get('X-STARK-TASK-EXECUTION')==='1'&&['v17','v18','v19'].includes(env.STARK_SCENE_GENERATION)&&env.STARK_ROLE_WORK_ENABLED==='1'&&['SCENE_V11_STAGE','SCENE_V12_STAGE','SCENE_V13_STAGE','SCENE_V14_STAGE','SCENE_V15_STAGE','SCENE_V16_STAGE','SCENE_V17_STAGE'].every(k=>env[k]!=='1');
 if(env.STARK_PROGRESS_CONDITIONAL!=='1'&&!wantsExecution)return null;
 if(env.STARK_RELEASE_UI!=='1'||['SCENE_STAGE_ENABLED','SCENE_UPGRADE_STAGE','SCENE_V9_STAGE','SCENE_V10_STAGE'].some(k=>env[k]==='1'))return null;
 const owner=env.REPORTS_OWNER_USER_ID,room=env.REPORTS_ROOM_KEY,id=req.headers.get('oai-authenticated-user-id');
 if(typeof owner!=='string'||!owner||owner!==env.SCENE_OWNER_USER_ID||typeof room!=='string'||!room)return error('OWNER_SCOPE_NOT_CONFIGURED',503);
 if(!id)return error('UNAUTHENTICATED',401);
 if(id!==owner)return error('FORBIDDEN',403);
 const origin=req.headers.get('origin');
 if(req.headers.get('sec-fetch-site')==='cross-site'||origin&&origin!==new URL(req.url).origin)return error('FORBIDDEN_ORIGIN',403);
 let body;
 if(wantsExecution){
  if(!/^[A-Za-z0-9_-]{1,180}$/.test(room))return error('OWNER_SCOPE_NOT_CONFIGURED',503);
  try{body=new TextEncoder().encode(JSON.stringify(await readProjectedSnapshot(env,owner,room,Date.now())));}
  catch{return error('TASK_EXECUTION_UNAVAILABLE',503);}
 }else{
  const actual=await legacy.fetch(req,env);if(!actual.ok)return actual;body=await actual.arrayBuffer();
 }
 // Hash exact body bytes; expiry and same-timestamp evidence changes are
 // visible even when Activity's last-written timestamp does not change.
 const sum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',body)),x=>x.toString(16).padStart(2,'0')).join('');
 const tag='"stark-snap-'+sum+'"';
 const headers={...snapshotHeaders,etag:tag};
 if(req.headers.get('If-None-Match')===tag)return new Response(null,{status:304,headers});
 return new Response(body,{status:200,headers:{...headers,'content-type':'application/json;charset=utf-8'}});
}
