// Synthetic local protocol fixtures, NOT actual native Dot identities,
// provider accounts or real external work.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import {randomUUID,createHash} from 'node:crypto';
import {createOffice} from './server.mjs';
import {newConfig} from './config-store.mjs';
import {decodeToken} from './bridge-secret.mjs';
import {localRpc} from './native-rpc.mjs';
import {createAgentRequests} from './agent-requests.mjs';
import {createBindingAuthority,bridgeFingerprint} from './binding-authority.mjs';
const freePort=()=>new Promise(r=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>r(p))})});
const close=s=>new Promise(r=>{s.close(r);s.closeAllConnections()});
const evidence=()=>({receiptId:randomUUID(),sourceRef:'fixture-'+randomUUID(),observedAt:new Date().toISOString(),confirmed:true});
test('real HTTP ordinary conversation, binding reauthorization, task promotion/continuation, multi-work intent/aggregate and replay isolation',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'daw-request-v2-')),configPath=path.join(dir,'config.json'),dataDirectory=path.join(dir,'data');const c=newConfig();c.port=await freePort();fs.writeFileSync(configPath,JSON.stringify(c),{mode:0o600});
 let office,cookie,token,epoch;
 const base='http://127.0.0.1:'+c.port;
 const f=(route,o={})=>fetch(base+route,{...o,headers:{connection:'close',...o.headers}});
 const auth=()=>({cookie}),mutation=()=>({cookie,origin:base,'sec-fetch-site':'same-origin','content-type':'application/json'});
 const post=(route,v)=>f(route,{method:'POST',headers:mutation(),body:JSON.stringify(v)}),get=async route=>(await f(route,{headers:auth()})).json();
 const mcp=async(route,credential,method,params={})=>{
  const r=await localRpc({port:c.port,route,token:credential,packet:{jsonrpc:'2.0',id:1,method,params}}),v=r.value;
  return {http:r.status,error:!!v.result?.isError,value:v.result?.content?JSON.parse(v.result.content[0].text):v.result??v}
 };
 const bridge=(name,args={})=>mcp('/bridge',token,'tools/call',{name,arguments:args}),owner=(name,args={})=>mcp('/mcp',c.agentToken,'tools/call',{name,arguments:args});
 const start=async()=>{office=createOffice(c,{configPath,dataDirectory});await new Promise(r=>office.server.listen(c.port,'127.0.0.1',r));const s=await f('/session/claim',{method:'POST',headers:{origin:base,'sec-fetch-site':'same-origin','content-type':'application/json'},body:JSON.stringify({nonce:office.session.issue()})});assert.equal(s.status,200);cookie=s.headers.get('set-cookie').split(';')[0]};
 const stop=async()=>{office.session.clear();await close(office.server);office.db.close();office=null};
 const ctx=role=>get('/api/local/agent-context?roleKey='+role);
 const scope=a=>({workspaceId:a.workspaceId,bindingEpoch:a.bindingEpoch});
 const pair=async()=>{
  const p=await(await post('/api/local/connection/action',{action:'dot.pair'})).json();assert.equal(p.dot.state,'challenge_pending');epoch=scope(p.dot);const record=path.join(dataDirectory,'bridge-access.json');token=decodeToken(JSON.parse(fs.readFileSync(record,'utf8')),record);
  const before=await mcp('/bridge',token,'tools/list');assert.ok(!before.value.tools.some(x=>x.name==='bridge_list_agent_requests'));
  const challenge=JSON.parse(p.pairingInstruction.match(/arguments (\{[^}]+\})/)[1]).challenge;
  const r=await bridge('confirm_local_bridge',{challenge});assert.equal(r.error,false);assert.equal(r.value.identityVerified,false);
  const after=await mcp('/bridge',token,'tools/list');assert.ok(after.value.tools.some(x=>x.name==='bridge_create_dispatch_intent'));assert.ok(!after.value.tools.some(x=>x.name==='read_progress'));
 };
 const send=async(roleKey,kind,text,extra={})=>{
  const a=await ctx(roleKey),packet={requestId:randomUUID(),...scope(a),conversationId:a.conversationId,kind,roleKey,text,...extra};const res=await post('/api/local/agent-requests',packet);assert.equal(res.status,201);return {packet,request:(await res.json()).request}
 };
 const own=async r=>{const a={...epoch,requestId:r.requestId,claimId:randomUUID()};const q=await bridge('bridge_claim_agent_request',a);assert.equal(q.error,false);assert.equal(q.value.dispatchAuthorized,false);return a};
 const intent=async(a,roleKey,purpose='execute',extra={})=>{
  const packet={...a,workId:randomUUID(),roleKey,purpose,executorKind:roleKey==='jarvis'?'dot-root':'dot-child',executorAlias:'fixture-'+randomUUID(),intentRef:'intent-'+randomUUID(),summary:'Synthetic intended work',...extra};
  const v=await bridge('bridge_create_dispatch_intent',packet);assert.equal(v.error,false,JSON.stringify(v.value));assert.equal(v.value.dispatchAuthorized,true);
  const dup=await bridge('bridge_create_dispatch_intent',packet);assert.equal(dup.value.dispatchAuthorized,false);return packet
 };
 const workReceipt=async(a,w,phase,extra={})=>{
  const p={...a,workId:w.workId,...evidence(),phase,summary:'Synthetic '+phase,message:'Visible protocol fixture '+phase,...extra};
  const v=await bridge('bridge_record_work_receipt',p);assert.equal(v.error,false,JSON.stringify(v.value));assert.equal(v.value.receiptState,'applied');return {packet:p,result:v.value}
 };
 const execute=async(a,w,reply='Work fixture completed',verdict)=>{
  const executionRef='exec-'+randomUUID();await workReceipt(a,w,'dispatched',{executionRef});const q=await workReceipt(a,w,'completed',{executionRef,message:reply,...(verdict?{verdict}:{})});return q
 };
 const aggregate=async(a,acceptedWorkIds,kind,reply='Actual synthetic aggregate reply',taskState='complete')=>{
  const p={...a,...evidence(),result:'completed',reply,summary:'Synthetic aggregate receipt',acceptedWorkIds,...(kind==='task'?{taskState}:{})};const v=await bridge('bridge_complete_agent_request',p);assert.equal(v.error,false,JSON.stringify(v.value));return {packet:p,result:v.value}
 };
 try{
  await start();const initial=await ctx('peter');assert.equal(initial.bindingState,'unpaired');assert.equal(initial.nextTurn,1);
  const unbound=await send('peter','chat','Explicit ordinary chat fixture');assert.equal(unbound.request.state,'awaiting_binding');assert.equal(unbound.request.taskId,null);assert.equal((await get('/api/snapshot')).tasks.length,0);
  assert.equal((await post('/api/local/agent-requests',{...unbound.packet,requestId:randomUUID(),projectId:'project-1'})).status,400);
  assert.equal((await f('/api/local/agent-requests',{method:'POST',headers:{...mutation(),origin:'https://invalid.example'},body:JSON.stringify(unbound.packet)})).status,403);
  await pair();assert.notEqual(epoch.bindingEpoch,initial.bindingEpoch);
  assert.equal((await bridge('bridge_list_agent_requests',epoch)).value.requests.length,0);
  assert.equal((await bridge('bridge_claim_agent_request',{...epoch,requestId:unbound.request.requestId,claimId:randomUUID()})).error,true);
  const reauth=await(await post('/api/local/agent-requests/reauthorize',{...epoch,requestId:unbound.request.requestId})).json();assert.equal(reauth.request.state,'queued');assert.equal(reauth.request.text,unbound.request.text);assert.notEqual(reauth.request.conversationId,unbound.request.conversationId);
  const a=await own(reauth.request),c2=await bridge('bridge_claim_agent_request',a);assert.equal(c2.value.duplicate,true);assert.equal(c2.value.dispatchAuthorized,false);
  const w=await intent(a,'peter');assert.equal((await bridge('bridge_create_dispatch_intent',{...w,summary:'different'})).error,true);
  await execute(a,w);const complete=await aggregate(a,[w.workId],'chat','Actual ordinary fixture reply');
  assert.equal(complete.result.request.state,'completed');
  assert.equal((await bridge('bridge_complete_agent_request',complete.packet)).value.duplicate,true);
  assert.equal((await bridge('bridge_recover_agent_receipt',{...a,receiptId:complete.packet.receiptId})).value.duplicate,true);
  assert.equal((await get('/api/snapshot')).tasks.length,0);
  const oldChat=await get('/api/task-chat/messages?role=peter');assert.equal(oldChat.messages.filter(x=>x.body_text===complete.packet.reply).length,1);assert.equal(oldChat.messages.find(x=>x.body_text===complete.packet.reply).task_id,null);
  const next=await send('peter','chat','Second ordinary turn');assert.equal(next.request.conversationId,reauth.request.conversationId);assert.equal(next.request.turn,reauth.request.turn+1);
  const b=await own(next.request),memory=await bridge('bridge_read_agent_context',{...b,conversationId:next.request.conversationId});assert.equal(memory.error,false);assert.equal(memory.value.previous[0].reply,complete.packet.reply);
  assert.equal((await bridge('bridge_read_agent_context',{...b,conversationId:(await ctx('banner')).conversationId})).error,true);
  const bwork=await intent(b,'peter');await execute(b,bwork);await aggregate(b,[bwork.workId],'chat');
  // Explicit promotion creates exactly one real task, ordinary history stays intact.
  const task=await send('peter','task','Promoted actual task fixture',{projectId:'project-2',sourceRequestId:unbound.request.requestId});
  assert.ok(task.request.taskId.startsWith('rq_'));assert.equal((await get('/api/snapshot')).tasks.length,1);
  const dupe=await post('/api/local/agent-requests',task.packet);assert.equal(dupe.status,200);assert.equal((await dupe.json()).duplicate,true);
  const changed=await post('/api/local/agent-requests',{...task.packet,text:'different'});assert.equal(changed.status,409);
  const promoted=await get('/api/task-chat/messages?role=peter');assert.equal(promoted.messages.find(m=>m.request_id===unbound.request.requestId&&m.direction==='coordination').request_promoted,true);
  const t1={...epoch,requestId:task.request.requestId,claimId:randomUUID()},t2={...t1,claimId:randomUUID()};
  const race=await Promise.all([bridge('bridge_claim_agent_request',t1),bridge('bridge_claim_agent_request',t2)]);assert.equal(race.filter(x=>!x.error).length,1);const t=race[0].error?t2:t1;
  const d1=await intent(t,'peter'),d2=await intent(t,'banner');await execute(t,d1);await execute(t,d2);
  assert.equal((await get('/api/snapshot')).tasks[0].state,'in_progress');
  const rv1=await intent(t,'widow','review',{reviewOfWorkId:d1.workId});
  const rv2=await intent(t,'reed','review',{reviewOfWorkId:d2.workId});
  assert.equal((await bridge('bridge_complete_agent_request',{...t,...evidence(),result:'completed',reply:'Premature fixture',summary:'Premature',acceptedWorkIds:[d1.workId,d2.workId],taskState:'complete'})).value.error,'WORK_RECONCILIATION_REQUIRED');
  await execute(t,rv1,'Independent fixture pass','pass');await execute(t,rv2,'Second fixture pass','pass');
  const finished=await aggregate(t,[d1.workId,d2.workId,rv1.workId,rv2.workId],'task','Actual synthetic task aggregation');
  assert.equal(finished.result.request.state,'completed');assert.equal((await get('/api/snapshot')).tasks[0].state,'complete');
  assert.equal(office.db.prepare('SELECT count(*) n FROM role_work WHERE task_id=?').get(task.request.taskId).n,4);
  const graph=await get('/api/local/tva?projectId=project-2');assert.equal(graph.project.taskCount,1);assert.ok(graph.nodes.every(n=>n.taskId===task.request.taskId));assert.equal(graph.edges.filter(e=>e.kind==='merge'&&e.confirmed).length,4);
  const aggregateNode=graph.nodes.find(n=>n.kind==='aggregate');const detail=await get('/api/local/tva/node?projectId=project-2&id='+aggregateNode.id);assert.equal(detail.detail.output,'Actual synthetic task aggregation');assert.equal(detail.detail.outputKind,'aggregate_reply');assert.ok(!JSON.stringify(graph).includes('executionRef'));assert.equal((await f('/api/local/tva/node?projectId=project-3&id='+aggregateNode.id,{headers:auth()})).status,404);
  assert.equal((await get('/api/local/tva?projectId=project-1')).nodes.length,0);
  assert.equal((await owner('sync_progress',{tasks:[{id:task.request.taskId,title:'Spoof',state:'complete'}],events:[]})).value.error,'REQUEST_OWNED_TASK_REQUIRES_RECEIPT');
  const forged={source_ref:'local-request-receipt:fake',observed_at:new Date().toISOString(),confirmed:true,task_id:task.request.taskId,phase:'completed',title:'Spoof',summary:'Spoof'};
  assert.equal((await bridge('bridge_sync_task_events',{events:[forged]})).value.error,'REQUEST_OWNED_TASK_REQUIRES_RECEIPT');
  // Continue an actually existing, nonterminal task in its stable project.
  const actual={source_ref:'ordinary-existing-task',observed_at:new Date().toISOString(),confirmed:true,task_id:'existing-task',phase:'created',title:'Existing fixture',summary:'Existing task fixture',task:{title:'Existing fixture',state:'upcoming',summary:'Existing task fixture'},project_id:'project-3'};
  assert.equal((await owner('sync_task_events',{events:[actual]})).value.recorded,1);
  const continuation=await send('jarvis','task','Explicit continuation',{projectId:'project-3',taskId:'existing-task'});assert.equal(continuation.request.taskId,'existing-task');
  const ca=await own(continuation.request),cw=await intent(ca,'jarvis');await execute(ca,cw);await aggregate(ca,[cw.workId],'task','Continuation result','in_progress');
  assert.equal((await get('/api/snapshot')).tasks.find(x=>x.id==='existing-task').state,'in_progress');
  // New epoch must not expose old queued or claimed plaintext. Restart holds intent.
  const q=await send('reed','chat','Old queued fixture'),held=await send('banner','chat','Old claimed fixture'),ha=await own(held.request);await intent(ha,'banner');
  await stop();await start();
  assert.equal((await get('/api/local/agent-requests?requestId='+held.request.requestId)).request.state,'hold');
  assert.equal((await bridge('bridge_list_agent_holds',epoch)).value.requests.some(r=>r.requestId===held.request.requestId),true);
  const oldToken=token,oldEpoch=epoch;
  await pair();assert.notEqual(epoch.bindingEpoch,oldEpoch.bindingEpoch);assert.equal((await mcp('/bridge',oldToken,'tools/list')).http,403);
  assert.equal((await bridge('bridge_list_agent_requests',epoch)).value.requests.some(r=>r.requestId===q.request.requestId),false);
  assert.equal((await bridge('bridge_list_agent_holds',epoch)).value.requests.some(r=>r.requestId===held.request.requestId),false);
  assert.equal((await post('/api/local/agent-requests/reauthorize',{...epoch,requestId:held.request.requestId})).status,409);
  assert.equal((await post('/api/local/agent-requests/reauthorize',{...epoch,requestId:q.request.requestId})).status,200);
  assert.equal((await bridge('bridge_list_agent_requests',epoch)).value.requests.some(r=>r.requestId===q.request.requestId),true);
  assert.equal((await bridge('bridge_claim_agent_request',{...epoch,requestId:held.request.requestId,claimId:randomUUID()})).error,true);
  // Credential-file revoke failure + exact stale-byte rollback cannot revive epoch.
  const file=path.join(dataDirectory,'bridge-access.json'),stale=fs.readFileSync(file),revokedToken=token;fs.renameSync(file,file+'.fixture');fs.mkdirSync(file);
  const revoke=await post('/api/local/connection/action',{action:'dot.unpair'});assert.equal(revoke.status,503);
  fs.rmdirSync(file);fs.writeFileSync(file,stale,{mode:0o600});
  await stop();await start();assert.equal((await mcp('/bridge',revokedToken,'tools/list')).http,403);
 }finally{if(office)await stop();fs.rmSync(dir,{recursive:true,force:true})}
});
const digest=x=>createHash('sha256').update(x).digest('hex');
test('actual dispatch intent, durable receipt fault, concurrent replay, restart and timeout preserve hold; no external action repeated',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'daw-receipt-v2-'));let office;
 try{
  const c=newConfig();office=createOffice(c,{dataDirectory:dir});let now=Date.now();
  const auth=createBindingAuthority(office.db,{owner:c.ownerId,room:c.roomKey,clock:()=>now}),actor=bridgeFingerprint('f'.repeat(64));
  const started=auth.begin(actor);auth.confirm(started.bindingEpoch,actor,new Date(now).toISOString());
  const scope={workspaceId:started.workspaceId,bindingEpoch:started.bindingEpoch};let service=createAgentRequests(office.db,{owner:c.ownerId,room:c.roomKey,authority:auth,clock:()=>now,leaseMs:1000});
  const cv=service.context('peter'),q={...scope,requestId:randomUUID(),conversationId:cv.conversationId,kind:'task',roleKey:'peter',projectId:'project-1',text:'Intent fault fixture'};service.enqueue(q);
  const a={...scope,requestId:q.requestId,claimId:randomUUID()};assert.equal(service.claim(actor,a).dispatchAuthorized,false);
  const w={...a,workId:randomUUID(),roleKey:'peter',purpose:'execute',executorKind:'dot-child',executorAlias:'fixture-child',intentRef:'intent-'+randomUUID(),summary:'Fixture actual intended action'};
  assert.equal(service.intent(actor,w).dispatchAuthorized,true);assert.equal(service.intent(actor,w).dispatchAuthorized,false);
  const packet={...a,workId:w.workId,receiptId:randomUUID(),phase:'dispatched',sourceRef:'fixture-'+randomUUID(),observedAt:new Date(now).toISOString(),confirmed:true,summary:'Fixture dispatch',message:'Fixture dispatch visible',executionRef:'exec-fixture'};
  let calls=0,release;
  const project=async()=>{calls++;await new Promise(r=>release=r);return {items:[{id:'ts_'+digest('fixture-event'),status:'recorded',chat_receipt:{role_key:'peter',direction:'dispatch',body_sha256:digest(packet.message)}}]}};
  const first=service.workReceipt(actor,packet,project),duplicate=service.workReceipt(actor,packet,project);assert.equal(calls,1);now+=1500;service.expire();release();await first;await duplicate;
  assert.equal(service.get(q.requestId).state,'hold');assert.equal(service.intent(actor,w).dispatchAuthorized,false);
  const recovered=await service.recover(actor,{...a,receiptId:packet.receiptId},async()=>{throw Error('must not project applied receipt')});assert.equal(recovered.receiptState,'applied');assert.equal(calls,1);
  const cv2=service.context('banner'),q2={...scope,requestId:randomUUID(),conversationId:cv2.conversationId,kind:'task',roleKey:'banner',projectId:'project-1',text:'Second fault fixture'};service.enqueue(q2);
  const a2={...scope,requestId:q2.requestId,claimId:randomUUID()};service.claim(actor,a2);
  const w2={...a2,workId:randomUUID(),roleKey:'banner',purpose:'execute',executorKind:'dot-child',executorAlias:'fixture-banner',intentRef:'intent-'+randomUUID(),summary:'Fixture actual intent'};service.intent(actor,w2);
  const p2={...a2,workId:w2.workId,receiptId:randomUUID(),phase:'dispatched',sourceRef:'fixture-'+randomUUID(),observedAt:new Date(now).toISOString(),confirmed:true,summary:'Fixture dispatch',message:'Fixture dispatch visible',executionRef:'exec-banner'};
  assert.equal((await service.workReceipt(actor,p2,async()=>{throw Error('projection fault')})).receiptState,'pending');
  service=createAgentRequests(office.db,{owner:c.ownerId,room:c.roomKey,authority:auth,clock:()=>now,leaseMs:1000});
  // Restart while the original lease is STILL future must not resurrect it.
  const recovered2=await service.recover(actor,{...a2,receiptId:p2.receiptId},async()=>({items:[{id:'ts_'+digest('reconciled'),status:'duplicate',chat_receipt:{role_key:'banner',direction:'dispatch',body_sha256:digest(p2.message)}}]}));
  assert.equal(recovered2.receiptState,'applied');assert.equal(service.get(q2.requestId).state,'hold');assert.equal(service.intent(actor,w2).dispatchAuthorized,false);assert.throws(()=>service.renew(actor,a2),/REQUEST_HELD/);
 }finally{office?.db.close();fs.rmSync(dir,{recursive:true,force:true})}
});
