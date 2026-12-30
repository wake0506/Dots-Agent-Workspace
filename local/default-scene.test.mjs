import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash,randomBytes,webcrypto} from 'node:crypto';
import vm from 'node:vm';
import {createOffice} from './server.mjs';
test('bundled default scene: exact asset bytes, actual viewer validator and three GLB loaders',async()=>{
 const c=JSON.parse(readFileSync(new URL('./config.example.json',import.meta.url)));
 Object.assign(c,{displayName:'Fixture',workspaceName:'Fixture workspace',ownerId:'test_owner',roomKey:'test_room',agentToken:randomBytes(32).toString('hex')});
 const dir=mkdtempSync(join(tmpdir(),'stark-full-'));
 const app=createOffice(c,{dataDirectory:dir});
 try{
  assert.equal(app.sceneReady,true);assert.deepEqual(app.missing,[]);
  assert.equal(app.db.prepare('SELECT COUNT(*) n FROM tasks').get().n,0);
  const root='http://127.0.0.1:'+c.port,fetcher=url=>app.fetchLocal(new Request(root+url,{headers:{host:'127.0.0.1:'+c.port}}));
  const meta=await fetcher('/api/local/status');assert.equal((await meta.json()).sceneReady,true);
  const manifest=await (await fetcher('/assets/v18/scene-manifest.json')).json();
  const specs=['interior','surround','window','viewer','lite','liteDay'].map(k=>manifest[k]).concat(manifest.weather.day.sky,...Object.values(manifest.liteVariants).flat());
  assert.equal(specs.length,13);
  for(const s of specs){const res=await fetcher(s.url);assert.equal(res.status,200);const data=Buffer.from(await res.arrayBuffer());assert.equal(data.byteLength,s.bytes);assert.equal(createHash('sha256').update(data).digest('hex'),s.sha256)}
  const viewer=await (await fetcher(manifest.viewer.url)).text();
  const box=vm.createContext({window:{},console,TextEncoder,TextDecoder,AbortController,performance,ArrayBuffer,Uint8Array,Uint32Array,DataView,crypto:webcrypto,setTimeout,clearTimeout});
  const i=viewer.lastIndexOf('})();');assert.ok(i>0);
  vm.runInContext(viewer.slice(0,i)+'globalThis.__test={validate:js,load:ph};'+viewer.slice(i),box,{timeout:5000});
  const T=box.__test;assert.equal(T.validate(manifest),manifest);
  for(const asset of ['interior','surround','window']){
   const r=await T.load({manifest,asset,fetcher});assert.equal(r.hashVerified,true);assert.equal(r.sha256,manifest[asset].sha256);assert.equal(r.embeddedImages,manifest[asset].embeddedImages);assert.equal(r.bytes.byteLength,manifest[asset].bytes)
  }
  const over=structuredClone(manifest);over.window.embeddedImages++;assert.throws(()=>T.validate(over));
  assert.ok((await (await fetcher('/installation.js')).text()).includes('"sceneReady":true'));
  console.log(JSON.stringify({verifiedResources:specs.length,verifiedBytes:specs.reduce((n,x)=>n+x.bytes,0),actualGLBLoaders:3,images:['interior','surround','window'].reduce((n,x)=>n+manifest[x].embeddedImages,0),emptyTaskLedger:true,physicalGPU:false}));
 }finally{app.db.close();rmSync(dir,{recursive:true,force:true})}
});
