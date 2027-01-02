import {test} from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,writeFileSync,readFileSync,mkdirSync,existsSync,readdirSync} from 'node:fs';
import {join,dirname} from 'node:path';import {tmpdir} from 'node:os';import {randomUUID,createHash} from 'node:crypto';import {DatabaseSync} from 'node:sqlite';
import {createOffice} from './server.mjs';import {newConfig,readConfig,ensureConfig} from './config-store.mjs';import {createSessionAuthority} from './session.mjs';import {acquireWorkspaceLease} from './workspace-lease.mjs';import {importV12} from './migrate.mjs';
import net from 'node:net';
import {decodeToken} from './bridge-secret.mjs';
const port=async()=>await new Promise(resolve=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>resolve(p))})});
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
test('local session, profile, real bridge and AI request persistence: no provider/account required',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'daw-v2-test-')),configPath=join(dir,'config.json'),dataDirectory=join(dir,'data');
 let app,providerCalls=0,resolveSend;let account={state:'authorized',planUsageEnabled:true,profileId:'profile-a',canConnect:true};
 const connector={status:async()=>({...account}),sendText:async(v)=>{providerCalls++;const r=await new Promise(r=>resolveSend=r);return {provider:'siwc',...r,requestId:v.clientRequestId}}};
 const c=ensureConfig(configPath);c.port=await port();writeFileSync(configPath,JSON.stringify(c));
 try{
  app=createOffice(c,{configPath,dataDirectory,connector});const base='http://127.0.0.1:'+c.port;
  let cookie='';const req=(p,o={})=>app.fetchLocal(new Request(base+p,{...o,headers:{host:'127.0.0.1:'+c.port,...(cookie?{cookie}:{}),...o.headers}}));
  const mutation=(p,v,h={})=>req(p,{method:'POST',headers:{origin:base,'sec-fetch-site':'same-origin','content-type':'application/json',...h},body:JSON.stringify(v)});
  const agent=async(name,args={},authorized=true)=>req('/mcp',{method:'POST',body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}}),headers:{'content-type':'application/json',...(authorized?{authorization:'Bearer '+c.agentToken}:{})}});
  assert.equal((await req('/api/snapshot')).status,401);
  assert.equal((await req('/installation.js')).status,401);
  assert.equal((await req('/assets/v18/client.js')).status,401);
  assert.equal((await req('/session-entry')).status,200);
  const nonce=app.session.issue();
  assert.equal((await mutation('/session/claim',{nonce},{origin:'https://invalid.example'})).status,403);
  const claimed=await mutation('/session/claim',{nonce});assert.equal(claimed.status,200);
  assert.match(claimed.headers.get('set-cookie'),/HttpOnly; SameSite=Strict; Path=\//);
  cookie=claimed.headers.get('set-cookie').split(';')[0];assert.equal((await mutation('/session/claim',{nonce})).status,403);
  assert.equal((await req('/api/snapshot')).status,200);
  const csp=(await req('/')).headers.get('content-security-policy');assert.ok(csp.includes("script-src 'self';"));assert.ok(!csp.includes("script-src 'self' 'unsafe-inline'"));
  const profile=await (await req('/api/local/profile')).json();assert.equal(profile.needProfileSetup,true);
  assert.equal((await mutation('/api/local/profile',{displayName:'Edited',workspaceName:'Workspace'},{origin:'https://invalid.example'})).status,403);
  assert.equal((await req('/api/local/profile',{method:'POST',body:'{}',headers:{'content-type':'application/json'}})).status,403);
  const edited=await (await mutation('/api/local/profile',{displayName:'Edited',workspaceName:' Workspace '})).json();
  assert.deepEqual(edited,{displayName:'Edited',workspaceName:'Workspace',needProfileSetup:false});
  const saved=readConfig(configPath);assert.equal(saved.ownerId,c.ownerId);assert.equal(saved.agentToken,c.agentToken);assert.equal(saved.roomKey,c.roomKey);
  assert.equal((await mutation('/api/local/profile',{displayName:'X',workspaceName:'Y',ownerId:'evil'})).status,400);
  const connect=await (await mutation('/api/local/connection/action',{action:'dot.pair'})).json();assert.equal(connect.dot.state,'challenge_pending');assert.equal(connect.dot.canWake,false);
  const challenge=JSON.parse(connect.pairingInstruction.match(/arguments (\{[^}]+\})/)[1]).challenge;
  const bridgeCredential=()=>{const p=join(dataDirectory,'bridge-access.json');return decodeToken(JSON.parse(readFileSync(p,'utf8')),p);};
  const token=bridgeCredential();assert.match(token,/^[0-9a-f]{64}$/);assert.notEqual(token,c.agentToken);
  const bridge=(name,args={},credential=token,extra={})=>req('/bridge',{method:'POST',body:JSON.stringify({jsonrpc:'2.0',id:2,method:'tools/call',params:{name,arguments:args}}),headers:{authorization:'Bearer '+credential,'content-type':'application/json',...extra}});
  assert.equal((await bridge('confirm_local_bridge',{challenge},c.agentToken)).status,403);
  assert.equal((await bridge('confirm_local_bridge',{challenge},token,{origin:base})).status,403);
  assert.equal((await (await agent('confirm_local_bridge',{challenge})).json()).result.isError,true);
  const proof=await (await bridge('confirm_local_bridge',{challenge})).json();assert.equal(proof.result.isError,false);assert.equal(JSON.parse(proof.result.content[0].text).identityVerified,false);
  assert.equal((await (await req('/api/local/connection')).json()).dot.state,'paired');
  assert.equal((await (await bridge('confirm_local_bridge',{challenge})).json()).result.isError,true);
  for(const tool of ['sync_health_archive_batch','read_progress','read_task_sync','retry_task_events','sync_reports','review_request','account.connect','shell','sync_task_events']){
    const denied=await (await bridge(tool)).json();assert.equal(denied.result.isError,true);assert.equal(JSON.parse(denied.result.content[0].text).error,'BRIDGE_SCOPE_DENIED')
  }
  assert.equal((await req('/mcp',{method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/list',params:{}})})).status,403);
  const event={task_id:'bridge-task',source_ref:'bridge-fixture-confirmed',confirmed:true,observed_at:new Date(Date.now()-1000).toISOString(),phase:'created',title:'Bridge task',summary:'Verified synthetic fixture',task:{title:'Bridge task',state:'upcoming',summary:'Verified synthetic fixture'},project_id:'project-1'};
  const eventReply=await (await bridge('bridge_sync_task_events',{events:[event]})).json();assert.equal(JSON.parse(eventReply.result.content[0].text).recorded,1);
  const replay=await (await bridge('bridge_sync_task_events',{events:[event]})).json();assert.equal(JSON.parse(replay.result.content[0].text).duplicate,1);
  assert.equal((await (await req('/api/snapshot')).json()).tasks.filter(t=>t.id==='bridge-task').length,1);
  await mutation('/api/local/connection/action',{action:'dot.unpair'});assert.equal((await bridge('read_bridge_status')).status,403);assert.equal(bridgeCredential(),null);
  assert.equal(providerCalls,0);
  let view=await (await req('/api/local/ai-chat')).json();assert.equal(view.allowed,false);
  assert.equal((await mutation('/api/local/connection/action',{action:'account.ackPlanUsage',profileId:'different'})).status,403);
  const ack=await (await mutation('/api/local/connection/action',{action:'account.ackPlanUsage',profileId:'profile-a'})).json();assert.equal(ack.account.planUsageIntroNeeded,false);
  view=await (await req('/api/local/ai-chat')).json();assert.equal(view.allowed,true);assert.deepEqual(view.messages,[]);
  let packet={requestId:randomUUID(),profileId:view.profileId,text:'Only this user-confirmed synthetic text'};
  const first=mutation('/api/local/ai-chat',packet);
  while(!resolveSend)await new Promise(r=>setTimeout(r,1));
  assert.equal(providerCalls,1);assert.equal((await (await req('/api/local/ai-chat')).json()).messages[0].status,'pending');
  assert.equal((await mutation('/api/local/ai-chat',{...packet,text:'Different'})).status,409);
  assert.equal((await mutation('/api/local/ai-chat',packet)).status,200);assert.equal(providerCalls,1);
  resolveSend({state:'completed',text:'Exact final fixture',submission:'attempted',model:'verified-model'});await first;
  view=await (await req('/api/local/ai-chat')).json();assert.equal(view.messages[0].assistantText,'Exact final fixture');assert.equal(view.messages[0].status,'completed');
  account.profileId='profile-b';view=await (await req('/api/local/ai-chat')).json();assert.equal(view.allowed,false);assert.deepEqual(view.messages,[]);
  await mutation('/api/local/connection/action',{action:'account.ackPlanUsage',profileId:'profile-b'});
  assert.equal((await mutation('/api/local/ai-chat',packet)).status,403);assert.equal(providerCalls,1);
  const unknown={requestId:randomUUID(),profileId:'profile-b',text:'Unknown synthetic receipt'};
  dbPending(app.db,unknown);app.db.close();app=createOffice(c,{configPath,dataDirectory,connector});
  const reClaim=await mutation('/session/claim',{nonce:app.session.issue()});cookie=reClaim.headers.get('set-cookie').split(';')[0];
  view=await (await req('/api/local/ai-chat')).json();assert.equal(view.messages[0].status,'unknown');assert.equal((await mutation('/api/local/ai-chat',unknown)).status,200);assert.equal(providerCalls,1);
  account.state='needs_login';view=await (await req('/api/local/ai-chat')).json();assert.deepEqual(view,{allowed:false,profileId:null,messages:[]});
 }finally{app?.db.close();rmSync(dir,{recursive:true,force:true})}
});
function dbPending(db,v){db.prepare("INSERT INTO local_ai_requests(request_id,profile_id,user_text,status,created_at) VALUES(?,?,?,'pending',?)").run(v.requestId,v.profileId,v.text,new Date().toISOString())}
test('expired challenge/session and exact one-time replay',()=>{
 let time=0;const a=createSessionAuthority({now:()=>time,claimLifetime:10,sessionLifetime:10});
 const n=a.issue();time=10;assert.equal(a.claim(n),null);const n2=a.issue();const c=a.claim(n2);assert.ok(c);assert.equal(a.claim(n2),null);
 const headers=new Headers({cookie:c.split(';')[0]});assert.equal(a.authorized(headers),true);time=20;assert.equal(a.authorized(headers),false)
});
test('stopped v1.2 import preserves old config, database and exact historical fields; target cannot be overwritten',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'daw-v2-migration-'));try{
 const src=join(dir,'old','local'),srcConfig=join(src,'config.json'),dbPath=join(src,'data','office.sqlite');mkdirSync(dirname(dbPath),{recursive:true});const c=newConfig({displayName:'Old local',workspaceName:'Old W',needProfileSetup:false});c.port=await port();writeFileSync(srcConfig,JSON.stringify(c));
 // Use actual public schema revision 1.2, not the new schema.
 const old=new DatabaseSync(dbPath);old.exec('CREATE TABLE local_migrations(name TEXT PRIMARY KEY)');
 for(const name of readdirSync(new URL('../drizzle',import.meta.url)).filter(x=>x.endsWith('.sql')&&x<'0012').sort()){old.exec(readFileSync(new URL('../drizzle/'+name,import.meta.url),'utf8'));old.prepare('INSERT INTO local_migrations VALUES(?)').run(name)}
 old.prepare('INSERT INTO tasks(id,title,state,summary,updated_at) VALUES(?,?,?,?,?)').run('legacy-task','Old task','complete','Old result','2026-01-01T00:00:00.000Z');old.prepare('INSERT INTO events(id,task_id,occurred_at,kind,title,detail) VALUES(?,?,?,?,?,?)').run('legacy-event','legacy-task','2026-01-01T00:00:00.000Z','completed','Historical event','Historical detail');old.prepare('INSERT INTO task_project_assignments(owner_id,source_room_key,task_id,project_id) VALUES(?,?,?,?)').run(c.ownerId,c.roomKey,'legacy-task','project-3');old.exec('CREATE TABLE migration_fixture(id TEXT PRIMARY KEY, note TEXT, bytes BLOB)');old.prepare('INSERT INTO migration_fixture VALUES(?,?,?)').run('old-stable','旧记录',Buffer.from([0,1,2]));old.close();
 const cfgHash=hash(srcConfig),dbHash=hash(dbPath),targetDirectory=join(dir,'new');
 const blocker=net.createServer();await new Promise(r=>blocker.listen(c.port,'127.0.0.1',r));try{await assert.rejects(importV12({sourceConfig:srcConfig,targetDirectory}),/IMPORT_STOP_OLD_WORKSPACE/);assert.equal(existsSync(targetDirectory),false)}finally{await new Promise(r=>blocker.close(r))}
 const result=await importV12({sourceConfig:srcConfig,targetDirectory});assert.equal(result.ok,true);
 const saved=readConfig(join(targetDirectory,'config.json'));assert.equal(saved.ownerId,c.ownerId);assert.equal(saved.agentToken,c.agentToken);
 assert.equal(saved.roomKey,c.roomKey);assert.deepEqual(saved.projects,c.projects);assert.equal(hash(srcConfig),cfgHash);assert.equal(hash(dbPath),dbHash);
 const upgraded=createOffice(saved,{configPath:join(targetDirectory,'config.json'),dataDirectory:join(targetDirectory,'data')});
 try{const row=upgraded.db.prepare('SELECT * FROM migration_fixture').get();assert.equal(row.id,'old-stable');assert.equal(row.note,'旧记录');assert.deepEqual([...row.bytes],[0,1,2]);assert.equal(upgraded.db.prepare("SELECT count(*) n FROM sqlite_schema WHERE name='local_ai_requests'").get().n,1);assert.equal(upgraded.db.prepare("SELECT title FROM tasks WHERE id='legacy-task'").get().title,'Old task');assert.equal(upgraded.db.prepare("SELECT detail FROM events WHERE id='legacy-event'").get().detail,'Historical detail');assert.equal(upgraded.db.prepare("SELECT project_id FROM task_project_assignments WHERE task_id='legacy-task'").get().project_id,'project-3');}finally{upgraded.db.close()}
 const repeat=createOffice(saved,{configPath:join(targetDirectory,'config.json'),dataDirectory:join(targetDirectory,'data')});try{assert.equal(repeat.db.prepare('SELECT count(*) n FROM tasks').get().n,1);assert.equal(repeat.db.prepare('SELECT count(*) n FROM events').get().n,1);assert.equal(repeat.db.prepare("SELECT count(*) n FROM local_migrations WHERE name='0012_local_ai_chat.sql'").get().n,1)}finally{repeat.db.close()}
 await assert.rejects(importV12({sourceConfig:srcConfig,targetDirectory}),/IMPORT_TARGET_EXISTS/);
 const release=acquireWorkspaceLease(join(targetDirectory,'config.json'));assert.throws(()=>acquireWorkspaceLease(join(targetDirectory,'config.json')),/WORKSPACE_ALREADY_OPEN/);release();const again=acquireWorkspaceLease(join(targetDirectory,'config.json'));again();
 }finally{rmSync(dir,{recursive:true,force:true})}
});
