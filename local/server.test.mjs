import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';
import {createOffice} from './server.mjs';
test('clean portable workspace, real routes, token boundary and persisted progress',async()=>{
 const p=mkdtempSync(join(tmpdir(),'stark-open-'));
 const c=JSON.parse(readFileSync(new URL('./config.example.json',import.meta.url)));
 Object.assign(c,{displayName:'Local Tester',workspaceName:'Example workspace',ownerId:'local_test',roomKey:'workspace_test',agentToken:randomBytes(32).toString('hex')});
 c.sceneManifest="";
 c.roles.peter={name:'Worker A',job:'Developer'};
 const {fetchLocal,db,missing,sceneReady,sceneState}=createOffice(c,{dataDirectory:p,assetDirectory:join(p,'assets')});
 const request=(url,opts={})=>fetchLocal(new Request('http://127.0.0.1:4173'+url,{...opts,headers:{host:'127.0.0.1:4173',...opts.headers}}));
 const mcp=(method,params={},authorized=true,extra={})=>request('/mcp',{method:'POST',body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),headers:{'content-type':'application/json',...(authorized?{authorization:'Bearer '+c.agentToken}:{}),...extra}});
 try{
 assert.equal(missing.length,0);assert.equal(sceneReady,false);assert.equal(sceneState,"not_configured");
 const html=await (await request('/')).text();assert.ok(html.includes('installation.js'));assert.ok(!html.includes('>Private owner<'));
 const inst=await (await request('/installation.js')).text();assert.ok(inst.includes('Example workspace'));assert.ok(inst.includes('Worker A'));assert.ok(!inst.includes(c.agentToken));
 const empty=await (await request('/api/snapshot')).json();assert.deepEqual(empty.tasks,[]);
 const roles=await (await request('/api/roles')).json();assert.equal(roles.roles.length,7);assert.equal(roles.roles.find(r=>r.role_key==='peter').fixed_role,'Developer');
 assert.equal((await mcp('tools/list',{},false)).status,403);
 assert.equal((await mcp('tools/list',{},true,{origin:'https://evil.invalid'})).status,403);
 const tools=await (await mcp('tools/list')).json();assert.ok(tools.result.tools.some(t=>t.name==='sync_role_work'));
 const now=new Date().toISOString(),sync=await (await mcp('tools/call',{name:'sync_progress',arguments:{tasks:[{id:'task1',title:'User task',state:'upcoming',summary:'Example',updated_at:now}],events:[]}})).json();
 assert.equal(sync.result.isError,undefined);
 assert.equal((await (await request('/api/snapshot')).json()).tasks[0].id,'task1');
 assert.equal((await request('/api/sync',{method:'POST',body:'{}'})).status,403);
 assert.equal((await request('/api/local/status')).status,200);
 assert.equal((await request('/api/workflow/operations')).status,200);
 assert.equal((await request('/api/workspace/search',{method:'POST',body:JSON.stringify({query:'User task'}),headers:{'content-type':'application/json',origin:'http://127.0.0.1:4173'}})).status,200);
 assert.equal((await request('/assets/v18/client.js')).status,200);
 assert.equal((await request('/assets/v18/scene-manifest.json')).status,404);
 }finally{db.close()}
 const reopened=createOffice(c,{dataDirectory:p,assetDirectory:join(p,'assets')});assert.equal(reopened.db.prepare('SELECT COUNT(*) n FROM tasks').get().n,1);reopened.db.close();rmSync(p,{recursive:true,force:true});
});
