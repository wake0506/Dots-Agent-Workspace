import http from 'node:http';
import {readFileSync,existsSync,mkdirSync,readdirSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {createSessionAuthority,entryHtml,entryJs} from './session.mjs';
import {readConfig,profileOf,saveProfile} from './config-store.mjs';
import {acquireWorkspaceLease} from './workspace-lease.mjs';
import {createLocalBridge,bridgeTool} from './local-bridge.mjs';
import {createOpenAIConnector} from './openai-connector.mjs';
import {createAiChat} from './ai-chat.mjs';
import {createBindingAuthority} from './binding-authority.mjs';
import {createAgentRequests,localRequestTools} from './agent-requests.mjs';
import {createLocalRequestReviews} from './request-reviews.mjs';
import {createRolePreferences} from './role-preferences.mjs';
import {createTvaGraph} from './tva-graph.mjs';
import {consumeHealthGrant,proveHealthService,healthToolNames} from './health-grant.mjs';
import {localRpcChallenge} from './rpc-service-proof.mjs';
import {handleHealthArchiveRead,healthArchiveTools,invokeHealthArchiveTool} from '../worker/health-archive-store.js';
import {workspaceOwnerReady,resolveWorkspaceIdentity} from '../worker/workspace-adapter.js';
import {localReviewTools,localEvidenceQuery} from './request-review-transport.mjs';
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
import {externalPeerActive,externalPeerTools,invokeExternalPeerTool,externalPeerRoute} from '../worker/external-peer.js';
const healthPrincipal=(req,env)=>({...resolveWorkspaceIdentity(req,env),ownerReady:workspaceOwnerReady(env)});
const healthFiles={'index.html':'text/html;charset=utf-8','app.js':'text/javascript;charset=utf-8','data.js':'text/javascript;charset=utf-8','daily-calendar.js':'text/javascript;charset=utf-8','overview.js':'text/javascript;charset=utf-8','detail.js':'text/javascript;charset=utf-8','shell.css':'text/css;charset=utf-8','styles.css':'text/css;charset=utf-8','assets/grain.png':'image/png','assets/optics.svg':'image/svg+xml'};
const root=fileURLToPath(new URL('../',import.meta.url)),json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'content-type':'application/json;charset=utf-8','cache-control':'no-store'}});
export function createOffice(config,{dataDirectory=resolve(root,'local/data'),assetDirectory=resolve(root,config.assetDirectory||'assets'),configPath=null,connector=null,session=createSessionAuthority(),localBridge=null}={}){
 const c=validateConfig(config);
 mkdirSync(dataDirectory,{recursive:true,mode:0o700});
 const db=new DatabaseSync(join(dataDirectory,'office.sqlite'));
 db.exec('PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS local_migrations(name TEXT PRIMARY KEY)');
 for(const name of readdirSync(join(root,'drizzle')).filter(n=>n.endsWith('.sql')).sort()){
  if(db.prepare('SELECT name FROM local_migrations WHERE name=?').get(name))continue;
  db.exec('BEGIN IMMEDIATE');try{db.exec(readFileSync(join(root,'drizzle',name),'utf8'));db.prepare('INSERT INTO local_migrations VALUES(?)').run(name);db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}
 }
 const authority=createBindingAuthority(db,{owner:c.ownerId,room:c.roomKey});
 if(!localBridge)localBridge=createLocalBridge({dataDirectory,scope:createHash('sha256').update(c.ownerId+'\0'+c.roomKey+'\0explicit-agent-requests-v3').digest('hex'),port:c.port,authority});
 const aiChat=createAiChat(db,connector);
 const rolePreferences=createRolePreferences(db,{owner:c.ownerId,room:c.roomKey,authority,bindingStatus:()=>localBridge.status()});
 const tva=createTvaGraph(db,{owner:c.ownerId,room:c.roomKey,projectLabels:c.projects,roleLabels:c.roles,workspaceId:authority.snapshot().workspaceId});
 const preferenceTools=[{name:'bridge_report_role_capabilities',description:'Report only model/effort choices actually observed as supported by this authorized local root. Does not change any native actor or claim online state.',inputSchema:{type:'object',additionalProperties:false,required:['workspaceId','bindingEpoch','roleKey','sourceRef','observedAt','confirmed','models'],properties:{workspaceId:{type:'string'},bindingEpoch:{type:'string'},roleKey:{type:'string'},sourceRef:{type:'string'},observedAt:{type:'string'},confirmed:{const:true},models:{type:'array',items:{type:'object',additionalProperties:false,required:['name','efforts'],properties:{name:{type:'string'},efforts:{type:'array',items:{enum:[null,'none','minimal','low','medium','high','xhigh','max','ultra']}}}}}}}}];
 let localReviews;
 const agentRequests=createAgentRequests(db,{owner:c.ownerId,room:c.roomKey,authority,bindingStatus:()=>localBridge.status(),preferenceLookup:role=>rolePreferences.snapshot(role),
  // Only a real requested owner review creates a gate. A nonreviewed
  // successful actual terminal receipt may reconcile an expired claim.
  reviewGate:x=>{
   const required=db.prepare('SELECT 1 FROM local_request_reviews q JOIN local_request_reports p ON p.owner_id=q.owner_id AND p.room_key=q.room_key AND p.id=q.report_id WHERE p.owner_id=? AND p.room_key=? AND p.request_id=? LIMIT 1').get(c.ownerId,c.roomKey,x.requestId);
   return required?localReviews.canAggregate(x):{allowed:true}
  }});
 localReviews=createLocalRequestReviews(db,{owner:c.ownerId,room:c.roomKey,lookupRequest:agentRequests.lookupRequest,lookupWork:agentRequests.lookupWork,authorizeClaim:agentRequests.authorizeClaim});
 const requestTask=id=>typeof id==='string'&&(/^rq_[a-f0-9]{48}$/.test(id)||!!db.prepare('SELECT 1 FROM local_agent_requests WHERE task_id=?').get(id));
 const requestEvent=id=>typeof id==='string'&&(!!db.prepare('SELECT 1 FROM local_agent_requests WHERE request_event_id=? OR reply_event_id=?').get(id,id)||!!db.prepare('SELECT 1 FROM local_agent_request_receipts WHERE event_id=?').get(id));
 const requestWork=id=>typeof id==='string'&&/^request-work-[a-f0-9-]{36}$/.test(id);
 function forbiddenRequestMutation(name,args){
  if(name==='sync_task_events')return Array.isArray(args?.events)&&args.events.some(e=>requestTask(e?.task_id)||requestWork(e?.work?.work_id)||requestWork(e?.chat_message?.work_ref?.work_id)||typeof e?.source_ref==='string'&&e.source_ref.startsWith('local-request-receipt:'));
  if(name==='sync_role_work')return Array.isArray(args?.updates)&&args.updates.some(e=>requestTask(e?.task_id)||requestWork(e?.work_id)||typeof e?.source_ref==='string'&&e.source_ref.startsWith('local-request-receipt:'));
  if(name==='sync_progress')return (Array.isArray(args?.tasks)&&args.tasks.some(t=>requestTask(t?.id)))||(Array.isArray(args?.events)&&args.events.some(e=>requestTask(e?.task_id)||requestEvent(e?.id)));
  return false
 }
 const DB={prepare(s){const f=(a=[])=>{const p=db.prepare(s),run=()=>/^\s*(SELECT|PRAGMA|WITH)/i.test(s)?{results:p.all(...a),success:true,meta:{changes:0}}:{results:[],success:true,meta:{changes:p.run(...a).changes}};return {bind:(...a)=>f(a),all:async()=>run(),run:async()=>run(),first:async()=>p.get(...a)||null,execute:run}};return f()},async batch(q){db.exec('BEGIN IMMEDIATE');try{const r=q.map(x=>x.execute());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}};
 const scenePack=loadScenePack(config.sceneManifest?resolve(root,config.sceneManifest):null,assetDirectory);
 const {registry,objects,missing}=scenePack;
 const compression=scenePack.ready&&c.compressedTransfer===true?prepareCompression(scenePack):null;
 const manifestText=compression?.manifestText||scenePack.manifestText;
 const BUCKET={async head(k){const v=objects.get(k);return v?{size:v.bytes.length,customMetadata:{sha256:v.sha}}:null},async get(k,opts){const v=objects.get(k);if(!v)return null;const r=opts?.range,b=r?v.bytes.subarray(r.offset,r.offset+r.length):v.bytes;return {body:new Blob([b]).stream()}}};
 const env={DB,BUCKET,SCENE_OWNER_USER_ID:c.ownerId,REPORTS_OWNER_USER_ID:c.ownerId,REPORTS_ROOM_KEY:c.roomKey,STARK_RELEASE_UI:'1',SCENE_STAGE_ENABLED:'0',STARK_SCENE_GENERATION:'v19',STARK_TASK_SYNC_ENABLED:'1',STARK_TASK_CHAT_ENABLED:'1',STARK_TASK_PROJECTS_ENABLED:'1',STARK_EXTERNAL_PEER_ENABLED:c.externalPeerEnabled?'1':'0',STARK_ROLE_WORK_ENABLED:'1',STARK_PROGRESS_CONDITIONAL:'1',STARK_WORKSPACE_SEARCH:'1',STARK_WORKFLOW_OPERATIONS:'1',STARK_WORKFLOW_CHAT_URL:c.chatUrl||'',LOCAL_ROLE_SETTINGS:c.roles,LOCAL_AGENT_REQUESTS_ENABLED:'1'};
 const staticFiles={'/assets/v18/client.js':{text:readFileSync(join(root,'frontend/client.js'),'utf8'),mime:'text/javascript;charset=utf-8'},...(scenePack.ready?{'/assets/v18/scene-manifest.json':{text:manifestText,mime:'application/json;charset=utf-8'}}:{})};
 const html=readFileSync(join(root,'frontend/index.html'),'utf8');
 const csp="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' blob:; img-src 'self' data: blob:; font-src 'self' data:; worker-src 'self' blob:; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'";
 const installJS=()=> 'window.STARK_INSTALLATION='+JSON.stringify(publicInstallation(c,scenePack.ready)).replaceAll('<','\\u003c')+';document.getElementById("installAvatar").textContent=Array.from(STARK_INSTALLATION.displayName).slice(0,2).join("");document.getElementById("installName").textContent=STARK_INSTALLATION.displayName;document.getElementById("installWorkspace").textContent=STARK_INSTALLATION.workspaceName;if(!STARK_INSTALLATION.sceneReady){const b=document.getElementById("hqBtn");b.title="Scene assets not installed — see README"}';
 async function fetchLocal(req){
  const u=new URL(req.url),p=u.pathname,host=req.headers.get('host');
  if(host!=='127.0.0.1:'+c.port&&host!=='localhost:'+c.port)return json({error:'INVALID_HOST'},403);
  if(req.headers.get('sec-fetch-site')==='cross-site'||req.headers.get('origin')&&req.headers.get('origin')!==u.origin)return json({error:'FORBIDDEN_ORIGIN'},403);
  if(p==='/local-rpc/verify'){
   if(req.method!=='POST'||u.search)return json({error:'LOCAL_RPC_SERVICE_UNVERIFIED'},403);
   const proof=localRpcChallenge({headers:req.headers,bytes:Buffer.from(await req.clone().arrayBuffer()),port:c.port,ownerToken:c.agentToken,bridgeProof:n=>localBridge.proveService?.(n)});return proof?json(proof):json({error:'LOCAL_RPC_SERVICE_UNVERIFIED'},403)
  }
  if(p==='/health-import/verify'){
   if(req.method!=='POST'||u.search)return json({error:'HEALTH_SERVICE_UNVERIFIED'},403);
   const proof=proveHealthService({config:c,dataDirectory,headers:req.headers,bytes:Buffer.from(await req.clone().arrayBuffer())});return proof?json(proof):json({error:'HEALTH_SERVICE_UNVERIFIED'},403)
  }
  if(p==='/health-import'){
   if(req.method!=='POST'||u.search)return json({error:'HEALTH_OPERATION_DENIED'},403);
   const bytes=Buffer.from(await req.clone().arrayBuffer()),q=consumeHealthGrant({config:c,dataDirectory,headers:req.headers,bytes,claim:(hash,used,expires)=>db.prepare('INSERT OR IGNORE INTO local_health_grant_uses(owner_id,room_key,grant_sha256,used_at,expires_at) VALUES(?,?,?,?,?)').run(c.ownerId,c.roomKey,hash,used,expires).changes===1});
   if(!q)return json({error:'HEALTH_GRANT_REQUIRED'},403);
   const trusted=trustedRequest(req,c),name=q.params.name,a=q.params.arguments;
   const out=healthArchiveTools.some(t=>t.name===name)?await invokeHealthArchiveTool(trusted,env,name,a,healthPrincipal):await invokeRoleTool(trusted,env,name,a);
   return out?json({jsonrpc:'2.0',id:q.id,result:out}):json({error:'HEALTH_OPERATION_DENIED'},403)
  }
  if(p==='/bridge'){
   if(req.method!=='POST'||u.search||['origin','sec-fetch-site','sec-fetch-mode','sec-fetch-dest'].some(k=>req.headers.has(k))||
      !localBridge.authorized(req.headers))return json({error:'BRIDGE_TOKEN_REQUIRED'},403);
   let q;try{q=await req.clone().json()}catch{return json({error:'INVALID_JSON'},400)}
   if(!q||q.jsonrpc!=='2.0')return json({error:'INVALID_RPC'},400);
   const wrap=result=>json({jsonrpc:'2.0',id:q.id??null,result});
   const simple=(value,ok)=>wrap({content:[{type:'text',text:JSON.stringify(value)}],isError:!ok});
   const eventTool=taskSyncToolsFor(env).find(t=>t.name==='sync_task_events');
   if(q.method==='tools/list')return wrap({tools:[bridgeTool,{name:'read_bridge_status',description:'Read only this local bridge verification status.',inputSchema:{type:'object',additionalProperties:false}},...(localBridge.canSubmit()&&eventTool?[{...eventTool,name:'bridge_sync_task_events',description:'Submit only real, confirmed workspace task events; no remote execution, approvals, separate health records or account calls.'},...localRequestTools,...localReviewTools,...preferenceTools]:[])]});
   if(q.method!=='tools/call')return simple({error:'BRIDGE_METHOD_DENIED'},false);
   const a=q.params?.arguments||{},name=q.params?.name;
   if(name==='confirm_local_bridge'){
    const ok=Object.keys(a).join(',')==='challenge'&&localBridge.confirm(a.challenge);
    return simple({paired:ok,provider:'local-mcp',identityVerified:false,canWake:false,scope:'confirmed_task_events_and_explicit_requests'},ok);
   }
   if(name==='read_bridge_status'&&!Object.keys(a).length){
    if(localBridge.canSubmit())localBridge.observed();
    return simple(localBridge.status(),true)
   }
   if(localRequestTools.some(t=>t.name===name)&&localBridge.canSubmit()){
    if(!localBridge.observed())return simple({error:'BRIDGE_RECEIPT_HOLD'},false);
    const actor=localBridge.claimantId?.();
    try{
     if(name==='bridge_list_agent_requests')return simple(agentRequests.list(actor,a),true);
     if(name==='bridge_list_agent_holds')return simple(agentRequests.holds(actor,a),true);
     if(name==='bridge_claim_agent_request')return simple(agentRequests.claim(actor,a),true);
     if(name==='bridge_renew_agent_request')return simple(agentRequests.renew(actor,a),true);
     if(name==='bridge_read_agent_context')return simple(agentRequests.readContext(actor,a),true);
     if(name==='bridge_create_dispatch_intent')return simple(agentRequests.intent(actor,a),true);
     if(['bridge_record_work_receipt','bridge_complete_agent_request','bridge_recover_agent_receipt'].includes(name)){
      const project=async event=>{const r=await invokeTaskSyncTool(trustedRequest(req,c),env,'sync_task_events',{events:[event]});try{return JSON.parse(r.content[0].text)}catch{return null}};
      const fn=name==='bridge_record_work_receipt'?'workReceipt':name==='bridge_complete_agent_request'?'complete':'recover';
      const result=await agentRequests[fn](actor,a,project);
      return simple(result,result.receiptState==='applied');
     }
    }catch(e){return simple({error:typeof e?.code==='string'&&/^[A-Z_]{1,80}$/.test(e.code)?e.code:'AGENT_REQUEST_UNAVAILABLE'},false)}
   }
   if(name==='bridge_report_role_capabilities'&&localBridge.canSubmit()){
    if(!localBridge.observed())return simple({error:'BRIDGE_RECEIPT_HOLD'},false);
    try{return simple(rolePreferences.report(localBridge.claimantId?.(),a),true)}catch(e){return simple({error:typeof e?.code==='string'&&/^[A-Z_]{1,80}$/.test(e.code)?e.code:'ROLE_CAPABILITY_UNAVAILABLE'},false)}
   }
   if(localReviewTools.some(t=>t.name===name)&&localBridge.canSubmit()){
    if(!localBridge.observed())return simple({error:'BRIDGE_RECEIPT_HOLD'},false);
    const actor=localBridge.claimantId?.();
    try{
     const operation=name==='bridge_submit_local_report'?'submitReport':name==='bridge_request_local_review'?'requestReview':'readDecision';
     return simple(localReviews[operation](actor,a),true)
    }catch(e){return simple({error:typeof e?.code==='string'&&/^[A-Z_]{1,80}$/.test(e.code)?e.code:'LOCAL_REVIEW_UNAVAILABLE'},false)}
   }
   if(name==='bridge_sync_task_events'&&localBridge.canSubmit()&&eventTool){
    if(!localBridge.observed())return simple({error:'BRIDGE_RECEIPT_HOLD'},false);
    if(forbiddenRequestMutation('sync_task_events',a))return simple({error:'REQUEST_OWNED_TASK_REQUIRES_RECEIPT'},false);
    const out=await invokeTaskSyncTool(trustedRequest(req,c),env,'sync_task_events',a);
    return wrap(out)
   }
   return simple({error:'BRIDGE_SCOPE_DENIED'},false);
  }
  const agentPath=p==='/mcp'||p==='/api/sync';
  if(agentPath&&(!verifyAgent(req.headers,c.agentToken)||req.headers.has('origin')||req.headers.has('sec-fetch-site')))return json({error:'AGENT_TOKEN_REQUIRED'},403);
  const sameOriginMutation=req.headers.get('origin')===u.origin&&req.headers.get('sec-fetch-site')==='same-origin';
  const jsonContent=(req.headers.get('content-type')||'').split(';')[0].trim()==='application/json';
  const entryHeaders={'cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','content-security-policy':"default-src 'none'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"};
  if(!agentPath){
   if(p==='/session-entry'&&req.method==='GET'&&!u.search)return new Response(entryHtml,{headers:{...entryHeaders,'content-type':'text/html;charset=utf-8'}});
   if(p==='/session-entry.js'&&req.method==='GET'&&!u.search)return new Response(entryJs,{headers:{...entryHeaders,'content-type':'text/javascript;charset=utf-8'}});
   if(p==='/session/claim'&&req.method==='POST'&&!u.search){
    if(!sameOriginMutation||!jsonContent)return json({error:'FORBIDDEN_ORIGIN'},403);
    let value;try{value=await req.json()}catch{return json({error:'INVALID_JSON'},400)}
    const cookie=value&&Object.keys(value).length===1?session.claim(value.nonce):null;
    return cookie?new Response(JSON.stringify({ok:true}),{headers:{'content-type':'application/json','cache-control':'no-store','set-cookie':cookie}}):json({error:'SESSION_CLAIM_REQUIRED'},403);
   }
   if(!session.authorized(req.headers)){
    if(p==='/'&&req.method==='GET')return new Response(entryHtml,{status:401,headers:{...entryHeaders,'content-type':'text/html;charset=utf-8'}});
    return json({error:'LOCAL_SESSION_REQUIRED'},401);
   }
   if(!['GET','HEAD'].includes(req.method)){
    if(!sameOriginMutation)return json({error:'FORBIDDEN_ORIGIN'},403);
    const emptyNotice=req.method==='POST'&&/^\/api\/role-notices\/[A-Za-z0-9_.:-]+\/(?:read|presented)$/.test(p)&&!req.headers.has('content-type')&&!(await req.clone().text()).length;
    if(!jsonContent&&!emptyNotice)return json({error:'JSON_REQUIRED'},415);
   }
  }
  req=trustedRequest(req,c);
  if(p==='/api/local/profile'){
   if(req.method==='GET')return json(profileOf(c));
   if(req.method==='POST'){let value;try{value=await req.json();return json(saveProfile(configPath,c,value))}catch{return json({error:'PROFILE_UPDATE_REJECTED'},400)}}
   return json({error:'METHOD_NOT_ALLOWED'},405);
  }
  if(['/api/local/agent-context','/api/local/agent-requests','/api/local/agent-requests/bindings','/api/local/agent-requests/reauthorize'].includes(p)){
   try{
    if(p==='/api/local/agent-context'){if(req.method!=='GET'||[...u.searchParams.keys()].join(',')!=='roleKey'||u.searchParams.getAll('roleKey').length!==1)return json({error:'INVALID_FILTER'},400);return json(agentRequests.context(u.searchParams.get('roleKey')))}
    if(p.endsWith('/bindings')){if(req.method!=='GET'||u.search)return json({error:'INVALID_FILTER'},400);return json(agentRequests.bindings(localBridge.claimantId?.()))}
    if(p.endsWith('/reauthorize')){if(req.method!=='POST'||u.search)return json({error:'METHOD_NOT_ALLOWED'},405);let value;try{value=await req.json()}catch{return json({error:'INVALID_JSON'},400)}return json(agentRequests.reauthorize(value))}
    if(req.method==='GET'){
     if([...u.searchParams.keys()].join(',')!=='requestId'||u.searchParams.getAll('requestId').length!==1)return json({error:'INVALID_FILTER'},400);
     return json({request:agentRequests.get(u.searchParams.get('requestId'))})
    }
    if(req.method!=='POST'||u.search)return json({error:'METHOD_NOT_ALLOWED'},405);
    let value;try{value=await req.json()}catch{return json({error:'INVALID_JSON'},400)}
    const out=agentRequests.enqueue(value);return json(out,out.duplicate?200:201)
   }catch(e){return json({error:typeof e?.code==='string'&&/^[A-Z_]{1,80}$/.test(e.code)?e.code:'AGENT_REQUEST_UNAVAILABLE'},[400,403,404,409].includes(e?.status)?e.status:503)}
  }
  if(/^\/api\/local\/request-(?:reports|reviews)(?:\/|$)/.test(p)){
   const principal={kind:'owner',owner:c.ownerId,room:c.roomKey};
   const m=p.match(/^\/api\/local\/request-(reports|reviews)(?:\/([a-f0-9]{64})(\/decision)?)?$/);
   if(!m)return json({error:'NOT_FOUND'},404);
   const kind=m[1]==='reports'?'report':'review',id=m[2];
   try{
    if(req.method==='GET'&&!m[3]){
     if(id){if(u.search)return json({error:'INVALID_FILTER'},400);return json(localReviews.read(principal,{kind,id}))}
     return json(localReviews.list(principal,localEvidenceQuery(u,kind)))
    }
    if(req.method==='POST'&&kind==='review'&&id&&m[3]&&!u.search){
     let value;try{value=await req.json()}catch{return json({error:'INVALID_JSON'},400)}
     if(!value||typeof value!=='object'||Array.isArray(value)||Object.hasOwn(value,'id'))return json({error:'INVALID_DECISION'},400);
     return json(localReviews.decideReview(principal,{...value,id}))
    }
    return json({error:'METHOD_NOT_ALLOWED'},405);
   }catch(e){return json({error:typeof e?.code==='string'&&/^[A-Z_]{1,80}$/.test(e.code)?e.code:'LOCAL_REVIEW_UNAVAILABLE'},[400,403,404,409].includes(e?.status)?e.status:503)}
  }
  if(p==='/api/local/role-preferences'){
   try{
    if(req.method==='GET'){if([...u.searchParams.keys()].join(',')!=='roleKey')return json({error:'INVALID_FILTER'},400);return json(rolePreferences.view(u.searchParams.get('roleKey')))}
    if(req.method==='POST'&&!u.search){let value;try{value=await req.json()}catch{return json({error:'INVALID_JSON'},400)}return json(rolePreferences.save(value))}
    return json({error:'METHOD_NOT_ALLOWED'},405)
   }catch(e){return json({error:typeof e?.code==='string'&&/^[A-Z_]{1,80}$/.test(e.code)?e.code:'ROLE_PREFERENCE_UNAVAILABLE'},[400,403,404,409].includes(e?.status)?e.status:503)}
  }
  if(p==='/api/local/tva'||p==='/api/local/tva/node'){
   try{
    if(req.method!=='GET')return json({error:'METHOD_NOT_ALLOWED'},405);
    const keys=[...u.searchParams.keys()];if(new Set(keys).size!==keys.length)return json({error:'INVALID_FILTER'},400);
    agentRequests.expire();
    return json(p.endsWith('/node')?tva.detail(Object.fromEntries(u.searchParams)):tva.graph(Object.fromEntries(u.searchParams)))
   }catch(e){return json({error:typeof e?.code==='string'&&/^[A-Z_]{1,80}$/.test(e.code)?e.code:'TVA_UNAVAILABLE'},[400,403,404,409].includes(e?.status)?e.status:503)}
  }
  if(p==='/api/local/ai-chat'){
   if(req.method==='GET')return json(await aiChat.view());
   if(req.method==='POST'){let value;try{value=await req.json()}catch{return json({error:'INVALID_JSON'},400)}const out=await aiChat.send(value);return json(out.value,out.http)}
   return json({error:'METHOD_NOT_ALLOWED'},405);
  }
  if(p==='/api/local/connection'||p==='/api/local/connection/action'){
   const states=new Set(['not_configured','connecting','authorized','plan_disabled','needs_login','ineligible','error','unsupported']);
   const profileId=a=>typeof a?.profileId==='string'&&/^[A-Za-z0-9_.-]{1,120}$/.test(a.profileId)?a.profileId:null;
   const needsIntro=a=>a?.state==='authorized'&&a.planUsageEnabled===true&&profileId(a)!==null&&!db.prepare('SELECT 1 FROM local_plan_usage_intro WHERE profile_id=?').get(profileId(a));
   const accountView=a=>({state:states.has(a?.state)?a.state:'unsupported',canConnect:a?.canConnect===true,checkedAt:typeof a?.checkedAt==='string'?a.checkedAt:null,planUsageEnabled:a?.planUsageEnabled===true,executionVerified:a?.executionVerified===true,label:typeof a?.label==='string'&&a.label.length<=160?a.label:'',profileId:profileId(a),planUsageIntroNeeded:needsIntro(a),errCode:typeof a?.errCode==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(a.errCode)?a.errCode:null});
   let a;try{a=connector?await connector.status():{state:'unsupported',canConnect:false}}catch{a={state:'error',canConnect:false}}
   if(p.endsWith('/action')){
    if(req.method!=='POST')return json({error:'METHOD_NOT_ALLOWED'},405);
    let value;try{value=await req.json()}catch{return json({error:'INVALID_JSON'},400)}
    if(!value||(!['action','action,profileId'].includes(Object.keys(value).sort().join(','))))return json({error:'ACTION_INVALID'},400);
    if(value.action!=='account.ackPlanUsage'&&Object.keys(value).length!==1)return json({error:'ACTION_INVALID'},400);
    const action=value.action;
    try{
     if(action==='account.ackPlanUsage'){
      if(a?.state!=='authorized'||a.planUsageEnabled!==true||!profileId(a)||value.profileId!==profileId(a))return json({error:'ACCOUNT_AUTH_REQUIRED'},403);
      db.prepare('INSERT OR IGNORE INTO local_plan_usage_intro(profile_id,ack_at) VALUES(?,?)').run(profileId(a),new Date().toISOString());
     }else if(action==='dot.pair'){agentRequests.detached();localBridge.pair()}
     else if(action==='dot.unpair'){agentRequests.detached();localBridge.unpair()}
     else if(action==='dot.refresh'){}
     else if(action==='account.connect'&&connector)a=await connector.connect();
     else if(action==='account.disconnect'&&connector)a=await connector.disconnect();
     else if(action==='account.refresh'&&connector)a=await connector.refresh();
     else return json({error:'UNSUPPORTED_CONNECTION_ACTION'},400);
    }catch(e){if(action.startsWith('dot.'))return json({error:typeof e?.message==='string'&&/^BRIDGE_[A-Z_]{1,80}$/.test(e.message)?e.message:'BRIDGE_ACTION_HOLD'},503);a={state:'error',canConnect:false}}
   }else if(req.method!=='GET')return json({error:'METHOD_NOT_ALLOWED'},405);
   const pairingInstruction=localBridge.instruction();
   return json({account:accountView(a),dot:localBridge.status(),...(pairingInstruction?{pairingInstruction}:{})});
  }
  const v2Asset=p.match(/^\/assets\/local\/(v2-(?:connection|desktop|profile|ai-chat)\.(?:js|css))$/);
  if(v2Asset&&['GET','HEAD'].includes(req.method)){
   const file=join(root,'frontend',v2Asset[1]);if(!existsSync(file))return json({error:'NOT_FOUND'},404);
   return new Response(req.method==='HEAD'?null:readFileSync(file),{headers:{'content-type':file.endsWith('.js')?'text/javascript;charset=utf-8':'text/css;charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
  }
  if(p==='/'&&req.method==='GET')return new Response(html,{headers:{'content-type':'text/html;charset=utf-8','content-security-policy':csp,'cache-control':'no-store','x-content-type-options':'nosniff'}});
  if(p==='/installation.js'&&req.method==='GET')return new Response(installJS(),{headers:{'content-type':'text/javascript;charset=utf-8','cache-control':'no-store'}});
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
    const r=await legacy.fetch(req,env),v=await r.json();v.result.tools.push(...reportTools,...reviewTools,...attentionTools,...roleTools.filter(t=>!healthToolNames.has(t.name)),...workflowTools,...(taskSyncActive(env)?taskSyncToolsFor(env):[]),...(externalPeerActive(env)?externalPeerTools:[]));return json(v)
   }
   if(q.method==='tools/call'){
    const n=q.params?.name,args=q.params?.arguments||{};
    if(healthToolNames.has(n))return json({jsonrpc:'2.0',id:q.id??null,result:{content:[{type:'text',text:JSON.stringify({error:'HEALTH_GRANT_REQUIRED'})}],isError:true}});
    if(forbiddenRequestMutation(n,args))return json({jsonrpc:'2.0',id:q.id??null,result:{content:[{type:'text',text:JSON.stringify({error:'REQUEST_OWNED_TASK_REQUIRES_RECEIPT'})}],isError:true}});
    const reportEnv=n==='sync_reports'?await roleReportEnv(req,env):env;
    if(n==='sync_progress'&&Array.isArray(args.tasks)){
       if(args.tasks.length>100||args.tasks.some(t=>!db.prepare('SELECT id FROM tasks WHERE id=?').get(t.id)))return json({jsonrpc:'2.0',id:q.id??null,result:{content:[{type:'text',text:JSON.stringify({error:'USE_TASK_EVENT_WITH_PROJECT'})}],isError:true}});
    }
    const out=await invokeExternalPeerTool(req,env,n,args)||await invokeTaskSyncTool(req,env,n,args)||await invokeReportTool(req,reportEnv,n,args)||await invokeReviewTool(req,env,n,args)||await invokeAttentionTool(req,env,n,args)||await invokeWorkflowTool(req,env,n,args)||await invokeRoleTool(req,env,n,args);
    if(out!==null)return json({jsonrpc:'2.0',id:q.id??null,result:out});
   }
   if(q.method==='notifications/initialized')return new Response(null,{status:202});
   return legacy.fetch(req,env);
  }
  if(p==='/api/task-chat'||p.startsWith('/api/task-chat/'))agentRequests.expire();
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
 }catch(e){if(!res.headersSent)res.writeHead(500);res.end('Local service error');console.error('LOCAL_REQUEST_FAILED')}});
 return {server,db,missing,sceneReady:scenePack.ready,sceneState:scenePack.state,fetchLocal,session,config:c,connector};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const path=resolve(process.env.STARK_CONFIG||join(root,'local/config.json'));
 if(!existsSync(path)){console.error('Run npm run setup first.');process.exit(1)}
 const c=readConfig(path),release=acquireWorkspaceLease(path);let app;
 const connector=createOpenAIConnector({dataDir:join(dirname(path),'data')});
 try{app=createOffice(c,{dataDirectory:join(dirname(path),'data'),configPath:path,connector})}catch(e){release();throw e}
 app.server.once('error',()=>{app.db.close();release();console.error('LOCAL_SERVICE_BIND_FAILED');process.exitCode=1});
 app.server.listen(c.port,'127.0.0.1',()=>{console.log('Open this one-time local link (expires in 10 minutes; do not share):');console.log('http://127.0.0.1:'+c.port+'/session-entry#'+app.session.issue());console.log('Scene readiness:',app.sceneReady?'all configured files verified':app.sceneState)});
 const stop=()=>{app.session.clear();void connector.close();app.server.close(()=>{app.db.close();release();process.exit(0)});app.server.closeIdleConnections()};
 process.once('SIGINT',stop);process.once('SIGTERM',stop);
}
