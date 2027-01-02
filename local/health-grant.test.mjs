import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {newConfig} from './config-store.mjs';
import {createOffice} from './server.mjs';
import {createHealthGrant,consumeHealthGrant} from './health-grant.mjs';
const packet=(name,args={})=>({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}});
const encode=x=>Buffer.from(JSON.stringify(x),'utf8');
const bodyResult=async r=>JSON.parse((await r.json()).result.content[0].text);
test('actual owner-scoped health grant binds one immutable request; health data remains outside other planes',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'daw-health-once-')),config=newConfig(),base='http://127.0.0.1:'+config.port;
 const office=createOffice(config,{dataDirectory:dir});let cookie='';
 const local=(url,opts={})=>office.fetchLocal(new Request(base+url,{...opts,headers:{host:'127.0.0.1:'+config.port,...opts.headers}}));
 const call=(token,bytes,headers={})=>local('/health-import',{method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json',...headers},body:bytes});
 const grant=bytes=>createHealthGrant({config,dataDirectory:dir,bytes});
 const browser=async url=>local(url,{headers:{cookie}});
 try{
  const claim=await local('/session/claim',{method:'POST',headers:{origin:base,'sec-fetch-site':'same-origin','content-type':'application/json'},body:JSON.stringify({nonce:office.session.issue()})});cookie=claim.headers.get('set-cookie').split(';')[0];
  const date='2026-01-01',stamp='2026-01-01T10:00:00.000Z';
  const args={batchId:'fixture-'+randomUUID(),sourceKind:'watch',sourceSystem:'fixture-device',sourceRevision:'v1',observedAt:stamp,dataThrough:stamp,syncStatus:'complete',dayPatches:[{date,fields:{steps:1729,watchStatus:'synced'},metricCoverage:{steps:'complete'},sourceRef:'fixture-steps'}],events:[]};
  const data=encode(packet('sync_health_archive_batch',args)),g=grant(data);
  const grantDir=join(dir,'.health-grants'),usedFile=join(grantDir,readdirSync(grantDir)[0]),staleBytes=readFileSync(usedFile);
  assert.equal((await call(config.agentToken,data)).status,403);
  assert.equal((await call(g.token,data,{origin:base,'sec-fetch-site':'same-origin'})).status,403);
  assert.equal((await call(g.token,encode(packet('sync_health_archive_batch',{...args,syncStatus:'partial'})))).status,403);
  assert.equal((await call(g.token,data,{cookie})).status,403);
  const first=await call(g.token,data);assert.equal(first.status,200);const committed=await bodyResult(first);assert.equal(committed.status,'committed');assert.equal(committed.duplicate,false);
  assert.equal((await call(g.token,data)).status,403);
  writeFileSync(usedFile,staleBytes,{mode:0o600});assert.equal((await call(g.token,data)).status,403);g.clear();
  const repeat=grant(data);assert.equal((await bodyResult(await call(repeat.token,data))).duplicate,true);
  assert.equal(office.db.prepare('SELECT count(*) n FROM health_archive_batches').get().n,1);
  assert.equal((await local('/api/health-archive/snapshot')).status,401);
  const actual=await(await browser('/api/health-archive/snapshot?start='+date+'&end='+date)).json();assert.equal(actual.days[0].steps,1729);assert.equal(actual.expectedSyncLocalTime,null);
  const revision=encode(packet('read_health_archive_revision')),r=grant(revision);assert.equal((await bodyResult(await call(r.token,revision))).revision,actual.revision);
  const snapshot=await(await browser('/api/snapshot')).json();assert.equal(snapshot.tasks.length,0);assert.ok(!JSON.stringify(snapshot).includes('1729'));
  const roles=await(await browser('/api/roles')).json();assert.equal(roles.roles.find(x=>x.role_key==='captain').health_record_count,0);
  const generic=await local('/mcp',{method:'POST',headers:{authorization:'Bearer '+config.agentToken,'content-type':'application/json'},body:revision});assert.equal((await generic.json()).result.isError,true);
  const stale=grant(revision);assert.equal(consumeHealthGrant({config,dataDirectory:dir,headers:new Headers({authorization:'Bearer '+stale.token,'content-type':'application/json'}),bytes:revision,clock:()=>Date.now()+301000}),null);stale.clear();
  const wrongOwner=grant(revision);assert.equal(consumeHealthGrant({config:{...config,ownerId:'foreign-fixture'},dataDirectory:dir,headers:new Headers({authorization:'Bearer '+wrongOwner.token,'content-type':'application/json'}),bytes:revision}),null);wrongOwner.clear();
  assert.throws(()=>grant(encode(packet('sync_task_events'))));
 }finally{office.db.close();rmSync(dir,{recursive:true,force:true})}
});
test('real source health CLI requires owner approval, sends exact one-use operation, returns no credential, leaves no grant file',async()=>{
 const {execFile}=await import('node:child_process'),{promisify}=await import('node:util'),{createServer}=await import('node:net'),{mkdirSync,writeFileSync,existsSync}=await import('node:fs'),{fileURLToPath}=await import('node:url');
 const run=promisify(execFile),dir=mkdtempSync(join(tmpdir(),'daw-health-cli-')),dataDirectory=join(dir,'data'),configPath=join(dir,'config.json'),c=newConfig();
 const sock=createServer();await new Promise(r=>sock.listen(0,'127.0.0.1',r));c.port=sock.address().port;await new Promise(r=>sock.close(r));
 writeFileSync(configPath,JSON.stringify(c),{mode:0o600});mkdirSync(dataDirectory,{mode:0o700});const office=createOffice(c,{dataDirectory});await new Promise(r=>office.server.listen(c.port,'127.0.0.1',r));
 const script=fileURLToPath(new URL('./health-client.mjs',import.meta.url)),env={...process.env,STARK_CONFIG:configPath},invoke=(args)=>run(process.execPath,[script,...args],{env,timeout:10000});
 try{
  await assert.rejects(invoke(['read_health_archive_revision','-']),e=>e.code===1);assert.equal(existsSync(join(dataDirectory,'.health-grants')),false);
  const r=await invoke(['read_health_archive_revision','-','--owner-approved']);assert.equal(JSON.parse(JSON.parse(r.stdout).content[0].text).revision,'ha:0');assert.ok(!r.stdout.includes(c.agentToken));
  assert.deepEqual(readdirSync(join(dataDirectory,'.health-grants')),[]);assert.equal(office.db.prepare('SELECT count(*) n FROM local_health_grant_uses').get().n,1);
 }finally{await new Promise(r=>{office.server.close(r);office.server.closeAllConnections()});office.db.close();rmSync(dir,{recursive:true,force:true})}
});
test('wrong loopback listener never receives the approved body, private marker, or bearer; only opaque non-sensitive proof request',async()=>{
 const {execFile}=await import('node:child_process'),{promisify}=await import('node:util'),{createServer}=await import('node:http'),{mkdirSync,writeFileSync}=await import('node:fs'),{fileURLToPath}=await import('node:url');
 const run=promisify(execFile),dir=mkdtempSync(join(tmpdir(),'daw-health-wrong-service-')),seen=[],listener=createServer(async(req,res)=>{const chunks=[];for await(const c of req)chunks.push(c);seen.push({url:req.url,auth:req.headers.authorization,body:Buffer.concat(chunks).toString('utf8')});res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify({proof:'0'.repeat(64)}))});
 await new Promise(r=>listener.listen(0,'127.0.0.1',r));const c=newConfig();c.port=listener.address().port;const configPath=join(dir,'config.json'),input=join(dir,'approved.json');
 writeFileSync(configPath,JSON.stringify(c),{mode:0o600});mkdirSync(join(dir,'data'),{mode:0o700});writeFileSync(input,JSON.stringify({batchId:'PRIVATE_SYNTHETIC_MARKER_NEVER_SENT'}),{mode:0o600});
 try{
  await assert.rejects(run(process.execPath,[fileURLToPath(new URL('./health-client.mjs',import.meta.url)),'sync_health_archive_batch',input,'--owner-approved'],{env:{...process.env,STARK_CONFIG:configPath},timeout:10000}),e=>e.code===1);
  assert.equal(seen.length,1);assert.equal(seen[0].url,'/health-import/verify');assert.equal(seen[0].auth,undefined);assert.ok(!seen[0].body.includes('PRIVATE_SYNTHETIC_MARKER_NEVER_SENT'));assert.deepEqual(Object.keys(JSON.parse(seen[0].body)).sort(),['grantId','nonce']);assert.deepEqual(readdirSync(join(dir,'data','.health-grants')),[])
 }finally{await new Promise(r=>{listener.close(r);listener.closeAllConnections()});rmSync(dir,{recursive:true,force:true})}
});
