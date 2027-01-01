import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {createOffice} from './server.mjs';
import {newConfig} from './config-store.mjs';
import {decodeToken,encodeToken} from './bridge-secret.mjs';
import {localRpc} from './native-rpc.mjs';
const exec=promisify(execFile);
const freePort=()=>new Promise(resolve=>{const p=net.createServer();p.listen(0,'127.0.0.1',()=>{const port=p.address().port;p.close(()=>resolve(port))})});
const close=s=>new Promise(resolve=>{s.close(resolve);s.closeAllConnections()});
const client=fileURLToPath(new URL('./bridge-client.mjs',import.meta.url)), ownerClient=fileURLToPath(new URL('./agent-client.mjs',import.meta.url));
test('actual HTTP scoped bridge: deny fetch/browser shape, accept native CLI, one-time pairing, separation, revocation',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'daw-real-rpc-'));let office;
 try{
  const config=newConfig(),port=await freePort(),file=path.join(dir,'config.json'),dataDirectory=path.join(dir,'data'),bridgeFile=path.join(dataDirectory,'bridge-access.json');config.port=port;
  fs.writeFileSync(file,JSON.stringify(config),{mode:0o600});
  office=createOffice(config,{configPath:file,dataDirectory});
  const seen=[];office.server.prependListener('request',q=>{if(q.url==='/bridge')seen.push(Object.keys(q.headers))});
  await new Promise((r,j)=>{office.server.once('error',j);office.server.listen(port,'127.0.0.1',r)});
  const base='http://127.0.0.1:'+port,jsonHeaders={'content-type':'application/json',origin:base,'sec-fetch-site':'same-origin'};
  const claim=await fetch(base+'/session/claim',{method:'POST',headers:jsonHeaders,body:JSON.stringify({nonce:office.session.issue()})});assert.equal(claim.status,200);
  const cookie=claim.headers.get('set-cookie').split(';')[0];
  const action=async action=>await fetch(base+'/api/local/connection/action',{method:'POST',headers:{...jsonHeaders,cookie},body:JSON.stringify({action})});
  const paired=await(await action('dot.pair')).json();assert.equal(paired.dot.state,'challenge_pending');
  const challenge=JSON.parse(paired.pairingInstruction.match(/arguments (\{[^}]+\})/)[1]).challenge;
  const argsFile=path.join(dir,'challenge.json');fs.writeFileSync(argsFile,JSON.stringify({challenge}),{mode:0o600});
  const token=decodeToken(JSON.parse(fs.readFileSync(bridgeFile,'utf8')),bridgeFile);assert.ok(token);assert.notEqual(token,config.agentToken);
  const packet={jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'confirm_local_bridge',arguments:{challenge}}};
  const f=await fetch(base+'/bridge',{method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify(packet)});
  assert.equal(f.status,403);assert.ok(seen.at(-1).includes('sec-fetch-mode'));
  for(const browserHeaders of [{origin:base},{'sec-fetch-site':'same-origin'},{'sec-fetch-mode':'cors'},{'sec-fetch-dest':'empty'}]){
   const resp=await new Promise(resolve=>{const q=http.request({host:'127.0.0.1',port,path:'/bridge',method:'POST',headers:{...browserHeaders,authorization:'Bearer '+token,'content-type':'application/json'}},r=>{r.resume();resolve(r.statusCode)});q.end(JSON.stringify(packet))});assert.equal(resp,403);
  }
  const deniedOwner=await localRpc({port,route:'/bridge',token:config.agentToken,packet});assert.equal(deniedOwner.status,403);
  const deniedBridge=await localRpc({port,route:'/mcp',token,packet});assert.equal(deniedBridge.status,403);
  const env={...process.env,STARK_CONFIG:file,DAW_BRIDGE_CONFIG:bridgeFile};
  const before=await exec(process.execPath,[client,'list'],{env,timeout:10_000});assert.ok(JSON.parse(before.stdout).tools.some(t=>t.name==='confirm_local_bridge'));assert.ok(!seen.at(-1).some(x=>x==='origin'||x.startsWith('sec-fetch-')));
  const confirmed=await exec(process.execPath,[client,'call','confirm_local_bridge',argsFile],{env,timeout:10_000});
  const reply=JSON.parse(confirmed.stdout);assert.equal(reply.isError,false);assert.equal(JSON.parse(reply.content[0].text).identityVerified,false);
  assert.ok(!seen.at(-1).some(x=>x==='origin'||x.startsWith('sec-fetch-')));
  const repeat=await localRpc({port,route:'/bridge',token,packet});assert.equal(repeat.value.result.isError,true);
  const status=await localRpc({port,route:'/bridge',token,packet:{jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'read_bridge_status',arguments:{}}}});assert.equal(status.value.result.isError,false);
  const deniedScope=await localRpc({port,route:'/bridge',token,packet:{jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'sync_health_archive_batch',arguments:{}}}});assert.equal(deniedScope.value.result.isError,true);
  const owner=await exec(process.execPath,[ownerClient,'list'],{env,timeout:10_000});assert.ok(JSON.parse(owner.stdout).tools.some(t=>t.name==='sync_task_events'));
  assert.equal((await action('dot.unpair')).status,200);const revoked=await localRpc({port,route:'/bridge',token,packet});assert.equal(revoked.status,403);
 } finally {if(office){await close(office.server);office.db.close()}fs.rmSync(dir,{recursive:true,force:true})}
});
test('native RPC route, limits, failures and no redirects',async()=>{
 const token='a'.repeat(64),packet={jsonrpc:'2.0',id:1,method:'tools/list',params:{}};
 for(const patch of [{port:0},{port:65536},{port:1.5},{route:'/api/local/ai-chat'},{route:'https://invalid.example'},{token:'invalid'},{timeoutMs:0},{packet:{text:'x'.repeat(2_100_000)}}]){
  assert.throws(()=>localRpc({port:23456,route:'/bridge',token,packet,...patch}),/LOCAL_RPC_/);
 }
 let redirects=0;
 const server=http.createServer((q,r)=>{if(q.url==='/bridge'){r.writeHead(302,{location:'/other','content-type':'application/json'});r.end('{"redirect":true}')}else if(q.url==='/mcp'){r.writeHead(200);r.write(Buffer.alloc(2_100_001,0x61));r.end()}else{redirects++;r.end('bad')}});
 const port=await freePort();await new Promise(r=>server.listen(port,'127.0.0.1',r));
 try{
  const redir=await localRpc({port,route:'/bridge',token,packet});assert.equal(redir.status,302);assert.equal(redirects,0);
  await assert.rejects(localRpc({port,route:'/mcp',token,packet}),/LOCAL_RPC_RESPONSE_SIZE/);
 }finally{await close(server)}
 const noReply=http.createServer(()=>{});const p2=await freePort();await new Promise(r=>noReply.listen(p2,'127.0.0.1',r));
 try{await assert.rejects(localRpc({port:p2,route:'/bridge',token,packet,timeoutMs:50}),/LOCAL_RPC_TIMEOUT/)}finally{await close(noReply)}
});

test('owner and scoped task native CLIs authenticate loopback service before any token or body',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'daw-wrong-rpc-')),seen=[];const server=http.createServer(async(q,r)=>{const b=[];for await(const x of q)b.push(x);seen.push({url:q.url,authorization:q.headers.authorization,body:Buffer.concat(b).toString('utf8')});r.writeHead(200,{'content-type':'application/json'});r.end(JSON.stringify({proof:'0'.repeat(64)}))});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const c=newConfig(),configPath=path.join(dir,'config.json'),data=path.join(dir,'data'),bridgeFile=path.join(data,'bridge-access.json'),args=path.join(dir,'request.json');c.port=server.address().port;
 fs.mkdirSync(data,{mode:0o700});fs.writeFileSync(configPath,JSON.stringify(c),{mode:0o600});fs.writeFileSync(bridgeFile,JSON.stringify({schema:'daw.bridge-access.v2',port:c.port,...encodeToken('b'.repeat(64))}),{mode:0o600});fs.writeFileSync(args,JSON.stringify({text:'SYNTHETIC_TASK_NEVER_SENT'}),{mode:0o600});
 const env={...process.env,STARK_CONFIG:configPath,DAW_BRIDGE_CONFIG:bridgeFile};
 try{for(const [script,tool,route] of [[ownerClient,'sync_task_events','/mcp'],[client,'bridge_sync_task_events','/bridge']]){await assert.rejects(exec(process.execPath,[script,'call',tool,args],{env,timeout:10000}),e=>e.code===1);const r=seen.at(-1);assert.equal(r.url,'/local-rpc/verify');assert.equal(r.authorization,undefined);assert.ok(!r.body.includes('SYNTHETIC_TASK_NEVER_SENT'));assert.deepEqual(Object.keys(JSON.parse(r.body)).sort(),['nonce','route']);assert.equal(JSON.parse(r.body).route,route)}assert.equal(seen.length,2)}finally{await close(server);fs.rmSync(dir,{recursive:true,force:true})}
});
