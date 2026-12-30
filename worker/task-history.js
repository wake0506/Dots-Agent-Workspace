// Owner-only read-only pagination of the original events table. No inferred
// stages, no synthetic live streams, no review/request conversion.
const enc=new TextEncoder(),dec=new TextDecoder();
class HistoryError extends Error{constructor(code,status){super(code);this.code=code;this.status=status}}
const fail=(c,s)=>{throw new HistoryError(c,s)};
const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'content-type':'application/json;charset=utf-8','cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}});
function auth(req,env){
 if(env.STARK_RELEASE_UI!=='1'||env.SCENE_STAGE_ENABLED==='1')fail('NOT_FOUND',404);
 const owner=env.REPORTS_OWNER_USER_ID,id=req.headers.get('oai-authenticated-user-id');
 if(!owner||owner!==env.SCENE_OWNER_USER_ID||!env.REPORTS_ROOM_KEY)fail('HISTORY_NOT_CONFIGURED',503);
 if(!id)fail('UNAUTHENTICATED',401);if(id!==owner)fail('FORBIDDEN',403);
}
function encodeCursor(row,task){return btoa(String.fromCharCode(...enc.encode(JSON.stringify([task,row.occurred_at,row.id])))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function decodeCursor(s,task){
 if(typeof s!=='string'||s.length>1024||!/^[A-Za-z0-9_-]+$/.test(s))fail('INVALID_CURSOR',400);
 try{const b=atob(s.replace(/-/g,'+').replace(/_/g,'/')),a=JSON.parse(dec.decode(Uint8Array.from(b,x=>x.charCodeAt(0))));
 if(!Array.isArray(a)||a.length!==3||a[0]!==task||a.slice(1).some(x=>typeof x!=='string'||!x||x.length>256||/[\x00-\x1f]/.test(x)))throw Error();return a.slice(1)}catch{fail('INVALID_CURSOR',400)}
}
export async function taskHistoryRoute(req,env){
 const u=new URL(req.url);if(u.pathname!=='/api/task-history')return null;
 try{
  auth(req,env);if(req.method!=='GET')return json({error:'METHOD_NOT_ALLOWED'},405);
  if([...new Set(u.searchParams.keys())].some(k=>!['task_id','limit','cursor'].includes(k)||u.searchParams.getAll(k).length!==1))fail('INVALID_FILTER',400);
  const task=u.searchParams.get('task_id'),limitText=u.searchParams.get('limit'),after=u.searchParams.get('cursor');
  const n=limitText===null?50:Number(limitText);if((limitText!==null&&!/^\d+$/.test(limitText))||!Number.isSafeInteger(n)||n<1||n>50)fail('INVALID_LIMIT',400);
  const B=env.DB;let where='1=1',values=[];
  if(task!==null){
   if(!/^[A-Za-z0-9_-]{1,80}$/.test(task))fail('INVALID_TASK',400);
   if(!(await B.prepare('SELECT id FROM tasks WHERE id=?').bind(task).first()))fail('NOT_FOUND',404);
   where+=' AND task_id=?';values.push(task);
  }
  const count=B.prepare('SELECT COUNT(*) AS total FROM events WHERE '+where).bind(...values);
  // julian day ordering handles existing UTC values both with/without fractional
  // seconds. If legacy timestamp is malformed, retain raw evidence last.
  const time='COALESCE(julianday(occurred_at),-1000000000)',bound='COALESCE(julianday(?),-1000000000)';
  if(after!==null){const [t,id]=decodeCursor(after,task);where+=' AND ('+time+'<'+bound+' OR ('+time+'='+bound+' AND id<?))';values.push(t,t,id)}
  const [p,c]=await B.batch([B.prepare('SELECT id,task_id,occurred_at,kind,title,detail,link FROM events WHERE '+where+' ORDER BY '+time+' DESC, id DESC LIMIT ?').bind(...values,n+1),count]);
  const rows=p.results||[],shown=rows.slice(0,n);
  return json({events:shown,next_cursor:rows.length>n?encodeCursor(shown.at(-1),task):null,total:Number(c.results?.[0]?.total??0)});
 }catch(e){const x=e instanceof HistoryError?e:{code:'HISTORY_UNAVAILABLE',status:503};return json({error:x.code},x.status)}
}
