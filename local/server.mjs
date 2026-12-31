import http from 'node:http';
import {readFileSync,existsSync,mkdirSync,readdirSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {validateConfig,trustedRequest,verifyAgent,publicInstallation} from './provider.mjs';
import legacy from '../worker/legacy.js';
import {reportRoute,reportTools,invokeReportTool} from '../worker/reports.js';
import {reviewRoute,reviewTools,invokeReviewTool} from '../worker/reviews.js';
import {taskHistoryRoute} from '../worker/task-history.js';
import {attentionRoute,attentionTools,invokeAttentionTool} from '../worker/attention.js';
import {workspaceSearchRoute} from '../worker/workspace-search.js';
import {workflowRoute,workflowTools,invokeWorkflowTool} from '../worker/workflow.js';
import {conditionalProgressRoute} from '../worker/conditional-progress.js';
import {roleRoute,roleTools,invokeRoleTool,roleReportEnv} from '../worker/roles.js';
import {sceneRoute} from '../worker/private-assets.js';
import {loadScenePack} from './scene-pack.mjs';
import {prepareCompression} from './scene-compression.mjs';
import {taskSyncActive,taskSyncToolsFor,invokeTaskSyncTool} from '../worker/task-sync.js';
import {taskChatRoute} from '../worker/task-chat.js';
import {handleHealthArchiveRead,healthArchiveTools,invokeHealthArchiveTool} from '../worker/health-archive-store.js';
import {workspaceOwnerReady,resolveWorkspaceIdentity} from '../worker/workspace-adapter.js';
import {externalPeerActive,externalPeerTools,invokeExternalPeerTool,externalPeerRoute} from '../worker/external-peer.js';
const healthMcpNames=new Set(healthArchiveTools.map(t=>t.name));
const healthPrincipal=(req,env)=>({...resolveWorkspaceIdentity(req,env),ownerReady:workspaceOwnerReady(env)});
const healthFiles={
 'index.html':'text/html;charset=utf-8','app.js':'text/javascript;charset=utf-8','data.js':'text/javascript;charset=utf-8',
 'daily-calendar.js':'text/javascript;charset=utf-8','overview.js':'text/javascript;charset=utf-8','detail.js':'text/javascript;charset=utf-8',
 'shell.css':'text/css;charset=utf-8','styles.css':'text/css;charset=utf-8','assets/grain.png':'image/png','assets/optics.svg':'image/svg+xml'
};

const root=fileURLToPath(new URL('../',import.meta.url)),json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'content-type':'application/json;charset=utf-8','cache-control':'no-store'}});
export function createOffice(config,{dataDirectory=resolve(root,'local/data'),assetDirectory=resolve(root,config.assetDirectory||'assets')}={}){
 const c=validateConfig(config);
 mkdirSync(dataDirectory,{recursive:true,mode:0o700});
 const db=new DatabaseSync(join(dataDirectory,'office.sqlite'));
 db.exec('PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS local_migrations(name TEXT PRIMARY KEY)');
 for(const name of readdirSync(join(root,'drizzle')).filter(n=>n.endsWith('.sql')).sort()){
  if(db.prepare('SELECT name FROM local_migrations WHERE name=?').get(name))continue;
  db.exec('BEGIN IMMEDIATE');try{db.exec(readFileSync(join(root,'drizzle',name),'utf8'));db.prepare('INSERT INTO local_migrations VALUES(?)').run(name);db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}
 }
 const DB={prepare(s){const f=(a=[])=>{const p=db.prepare(s),run=()=>/^\s*(SELECT|PRAGMA|WITH)/i.test(s)?{results:p.all(...a),success:true,meta:{changes:0}}:{results:[],success:true,meta:{changes:p.run(...a).changes}};return {bind:(...a)=>f(a),all:async()=>run(),run:async()=>run(),first:async()=>p.get(...a)||null,execute:run}};return f()},async batch(q){db.exec('BEGIN IMMEDIATE');try{const r=q.map(x=>x.execute());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}};
 const scenePack=loadScenePack(config.sceneManifest?resolve(root,config.sceneManifest):null,assetDirectory);
 const {registry,objects,missing}=scenePack;
 const compression=scenePack.ready&&c.compressedTransfer===true?prepareCompression(scenePack):null;
 const manifestText=compression?.manifestText||scenePack.manifestText;
 const BUCKET={async head(k){const v=objects.get(k);return v?{size:v.bytes.length,customMetadata:{sha256:v.sha}}:null},async get(k,opts){const v=objects.get(k);if(!v)return null;const r=opts?.range,b=r?v.bytes.subarray(r.offset,r.offset+r.length):v.bytes;return {body:new Blob([b]).stream()}}};
 const env={DB,BUCKET,SCENE_OWNER_USER_ID:c.ownerId,REPORTS_OWNER_USER_ID:c.ownerId,REPORTS_ROOM_KEY:c.roomKey,STARK_RELEASE_UI:'1',SCENE_STAGE_ENABLED:'0',STARK_SCENE_GENERATION:'v19',STARK_TASK_SYNC_ENABLED:'1',STARK_TASK_CHAT_ENABLED:'1',STARK_TASK_PROJECTS_ENABLED:'1',STARK_EXTERNAL_PEER_ENABLED:c.externalPeerEnabled?'1':'0',STARK_ROLE_WORK_ENABLED:'1',STARK_PROGRESS_CONDITIONAL:'1',STARK_WORKSPACE_SEARCH:'1',STARK_WORKFLOW_OPERATIONS:'1',STARK_WORKFLOW_CHAT_URL:c.chatUrl||'',LOCAL_ROLE_SETTINGS:c.roles};
 const staticFiles={'/assets/v18/client.js':{text:readFileSync(join(root,'frontend/client.js'),'utf8'),mime:'text/javascript;charset=utf-8'},...(scenePack.ready?{'/assets/v18/scene-manifest.json':{text:manifestText,mime:'application/json;charset=utf-8'}}:{})};
 const html=readFileSync(join(root,'frontend/index.html'),'utf8');
 const csp="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' blob:; img-src 'self' data: blob:; font-src 'self' data:; worker-src 'self' blob:; frame-ancestors 'none'";
 const installJS='window.STARK_INSTALLATION='+JSON.stringify(publicInstallation(c,scenePack.ready)).replaceAll('<','\\u003c')+';document.getElementById("installAvatar").textContent=Array.from(STARK_INSTALLATION.displayName).slice(0,2).join("");document.getElementById("installName").textContent=STARK_INSTALLATION.displayName;document.getElementById("installWorkspace").textContent=STARK_INSTALLATION.workspaceName;if(!STARK_INSTALLATION.sceneReady){const b=document.getElementById("hqBtn");b.title="Scene assets not installed — see README";document.addEventListener("DOMContentLoaded",()=>{const p=document.createElement("div");p.textContent="Scene assets not installed. Workbench data remains available.";p.style.cssText="padding:8px;color:#666;font-size:12px";document.getElementById("railScroll").append(p)})}';
 async function fetchLocal(req){
  const u=new URL(req.url),p=u.pathname,host=req.headers.get('host');
  if(host!=='127.0.0.1:'+c.port&&host!=='localhost:'+c.port)return json({error:'INVALID_HOST'},403);
  if(req.headers.get('sec-fetch-site')==='cross-site'||req.headers.get('origin')&&req.headers.get('origin')!==u.origin)return json({error:'FORBIDDEN_ORIGIN'},403);
  if((p==='/mcp'||p==='/api/sync')&&(!verifyAgent(req.headers,c.agentToken)||req.headers.has('origin')||req.headers.has('sec-fetch-site')))return json({error:'AGENT_TOKEN_REQUIRED'},403);
  req=trustedRequest(req,c);
  if(p==='/'&&req.method==='GET')return new Response(html,{headers:{'content-type':'text/html;charset=utf-8','content-security-policy':csp,'cache-control':'no-store','x-content-type-options':'nosniff'}});
  if(p==='/installation.js'&&req.method==='GET')return new Response(installJS,{headers:{'content-type':'text/javascript;charset=utf-8','cache-control':'no-store'}});
  if(p==='/api/local/status'&&req.method==='GET')return json({sceneReady:scenePack.ready,sceneState:scenePack.state,missingAssets:missing,provider:'local-loopback',workspaceConfigured:true});
  if(p.startsWith('/assets/local-gzip/')){
   if(!['GET','HEAD'].includes(req.method))return json({error:'METHOD_NOT_ALLOWED'},405);
   const x=compression?.files.get(p);if(!x||u.search)return json({error:'NOT_FOUND'},404);
   return new Response(req.method==='HEAD'?null:x.bytes,{headers:{'content-type':'application/gzip','content-length':String(x.bytes.length),'cache-control':'no-store',etag:'"'+x.sha+'"','x-content-type-options':'nosniff'}});
  }
  if(p==='/health-archive'||p.startsWith('/health-archive/')){
   if(!['GET','HEAD'].includes(req.method))return json({error:'METHOD_NOT_ALLOWED'},405);
   if(p==='/health-archive')return new Response(null,{status:308,headers:{location:'/health-archive/'}});
   const name=p.slice('/health-archive/'.length)||'index.html';
   if(!Object.hasOwn(healthFiles,name))return json({error:'NOT_FOUND'},404);
   return new Response(req.method==='HEAD'?null:readFileSync(join(root,'frontend/health-archive',name)),{headers:{'content-type':healthFiles[name],'content-security-policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; font-src 'self'; frame-ancestors 'self'; object-src 'none'",'cache-control':'no-store','x-content-type-options':'nosniff'}});
  }
  const health=await handleHealthArchiveRead(req,env,healthPrincipal);if(health)return health;
  if(p==='/api/external-peer'){const result=await externalPeerRoute(req,env,'','');if(result)return result;}
  // Preserve the explicit verified project declaration for newly created
  // tasks. Legacy synchronization is limited to existing tasks.
  if(p==='/api/sync'&&req.method==='POST')return json({error:'USE_TASK_EVENT_WITH_PROJECT'},403);
  if(p==='/mcp'&&req.method==='POST'){
   let q;try{q=await req.clone().json()}catch{return json({error:'INVALID_JSON'},400)}
   if(q.method==='tools/list'){
    const r=await legacy.fetch(req,env),v=await r.json();v.result.tools.push(...reportTools,...reviewTools,...attentionTools,...roleTools,...workflowTools,...(taskSyncActive(env)?taskSyncToolsFor(env):[]),...healthArchiveTools,...(externalPeerActive(env)?externalPeerTools:[]));return json(v)
   }
   if(q.method==='tools/call'){
    const n=q.params?.name,args=q.params?.arguments||{},reportEnv=n==='sync_reports'?await roleReportEnv(req,env):env;
    if(n==='sync_progress'&&Array.isArray(args.tasks)){
       if(args.tasks.length>100||args.tasks.some(t=>!db.prepare('SELECT id FROM tasks WHERE id=?').get(t.id)))return json({jsonrpc:'2.0',id:q.id??null,result:{content:[{type:'text',text:JSON.stringify({error:'USE_TASK_EVENT_WITH_PROJECT'})}],isError:true}});
    }
    if(healthMcpNames.has(n)){
       const out=await invokeHealthArchiveTool(req,env,n,args,healthPrincipal);
       return json({jsonrpc:'2.0',id:q.id??null,result:out});
    }
    const out=await invokeExternalPeerTool(req,env,n,args)||await invokeTaskSyncTool(req,env,n,args)||await invokeReportTool(req,reportEnv,n,args)||await invokeReviewTool(req,env,n,args)||await invokeAttentionTool(req,env,n,args)||await invokeWorkflowTool(req,env,n,args)||await invokeRoleTool(req,env,n,args);
    if(out!==null)return json({jsonrpc:'2.0',id:q.id??null,result:out});
   }
   if(q.method==='notifications/initialized')return new Response(null,{status:202});
   return legacy.fetch(req,env);
  }
  for(const route of [reportRoute,reviewRoute,taskChatRoute,workflowRoute,workspaceSearchRoute,attentionRoute]){const result=await route(req,env);if(result)return result}
  const conditional=await conditionalProgressRoute(req,env,legacy);if(conditional)return conditional;
  for(const route of [taskHistoryRoute,roleRoute]){const result=await route(req,env);if(result)return result}
  const scene=await sceneRoute(req,env,scenePack.ready?registry:[],staticFiles);if(scene)return scene;
  return legacy.fetch(req,env);
 }
 const server=http.createServer(async(req,res)=>{try{
  const chunks=[];let size=0;for await(const x of req){size+=x.length;if(size>2100000){res.writeHead(413);res.end();return}chunks.push(x)}
  const url='http://'+req.headers.host+req.url;
  const r=await fetchLocal(new Request(url,{method:req.method,headers:req.headers,body:['GET','HEAD'].includes(req.method)?undefined:Buffer.concat(chunks)}));
  res.writeHead(r.status,Object.fromEntries(r.headers));if(req.method!=='HEAD'&&r.body)for await(const x of r.body)res.write(x);res.end();
 }catch(e){if(!res.headersSent)res.writeHead(500);res.end('Local service error');console.error(e.message)}});
 return {server,db,missing,sceneReady:scenePack.ready,sceneState:scenePack.state,fetchLocal};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const path=resolve(process.env.STARK_CONFIG||join(root,'local/config.json'));
 if(!existsSync(path)){console.error('Run npm run setup first.');process.exit(1)}
 const c=validateConfig(JSON.parse(readFileSync(path,'utf8'))),app=createOffice(c,{dataDirectory:join(dirname(path),'data')});
 app.server.listen(c.port,'127.0.0.1',()=>{console.log('Agent Workspace: http://127.0.0.1:'+c.port);console.log('Scene readiness:',app.sceneReady?'all configured files verified':app.sceneState)});
}
