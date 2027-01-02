import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash,randomBytes,webcrypto} from 'node:crypto';
import vm from 'node:vm';
import {createNeutralScene} from './create-neutral-scene.mjs';
import {createOffice} from './server.mjs';
test('original neutral sample, own hashes, exact GLB range, portable collision and roof schema (no GPU claim)',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'workspace-neutral-'));
 let app;
 try{
  const sceneManifest=createNeutralScene(join(dir,'scene')),manifest=JSON.parse(readFileSync(sceneManifest,'utf8'));
  const c=JSON.parse(readFileSync(new URL('./config.example.json',import.meta.url)));
  Object.assign(c,{displayName:'Fixture',workspaceName:'Fixture workspace',ownerId:'test_owner',roomKey:'test_room',agentToken:randomBytes(32).toString('hex'),compressedTransfer:true,sceneManifest,assetDirectory:join(dir,'scene')});
  app=createOffice(c,{dataDirectory:join(dir,'db'),assetDirectory:c.assetDirectory});
  assert.equal(app.sceneReady,true);assert.equal(app.db.prepare('SELECT COUNT(*) n FROM tasks').get().n,0);
  const root='http://127.0.0.1:'+c.port;
  let zipReads=0,rawReads=0,failZip=false;
  let cookie='';
  const fetcher=(url,opts={})=>{
   if(url.startsWith('/assets/local-gzip/')){zipReads++;if(failZip)return Promise.resolve(new Response('synthetic failure',{status:503}));}
   if(url.endsWith('.glb'))rawReads++;
   return app.fetchLocal(new Request(root+url,{...opts,headers:{host:'127.0.0.1:'+c.port,...(cookie?{cookie}:{}),...Object.fromEntries(new Headers(opts.headers))}}));
  }
  const claim=await fetcher('/session/claim',{method:'POST',headers:{origin:root,'sec-fetch-site':'same-origin','content-type':'application/json'},body:JSON.stringify({nonce:app.session.issue()})});assert.equal(claim.status,200);cookie=claim.headers.get('set-cookie').split(';')[0];;
  const served=await (await fetcher('/assets/v18/scene-manifest.json')).json();
  assert.equal(served.compression.version,1);assert.ok(served.compression.resources[manifest.interior.sha256]);
  for(const s of new Map(['interior','surround','window','viewer','lite','liteDay'].map(k=>[manifest[k].url,manifest[k]])).values()){
   const res=await fetcher(s.url);assert.equal(res.status,200);
   const bytes=Buffer.from(await res.arrayBuffer());assert.equal(bytes.length,s.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),s.sha256);
  }
  const first=await fetcher(manifest.interior.url,{headers:{range:'bytes=0-63'}});assert.equal(first.status,206);assert.equal((await first.arrayBuffer()).byteLength,64);
  assert.equal(first.headers.get('etag'),'"'+manifest.interior.sha256+'"');
  const viewer=await (await fetcher(manifest.viewer.url)).text(),box=vm.createContext({window:{},console,TextEncoder,TextDecoder,AbortController,performance,ArrayBuffer,Uint8Array,Uint32Array,DataView,crypto:webcrypto,setTimeout,clearTimeout,atob,btoa,Blob,Response,ReadableStream,DecompressionStream});
  const i=viewer.lastIndexOf('})();');assert.ok(i>0);
  vm.runInContext(viewer.slice(0,i)+'globalThis.__test={validate:js,load:ph,collision:starkCameraCollisionCore};'+viewer.slice(i),box,{timeout:5000});
  const T=box.__test;assert.equal(T.validate(manifest),manifest);
  for(const asset of ['interior','surround','window']){
   const r=await T.load({manifest:served,asset,fetcher});assert.equal(r.hashVerified,true);assert.equal(r.sha256,manifest[asset].sha256);
  }
  assert.ok(zipReads>=3,'verified compression path was used for all three generated models');
  failZip=true;const rawBefore=rawReads;
  const recovered=await T.load({manifest:served,asset:'interior',fetcher});
  assert.equal(recovered.sha256,manifest.interior.sha256);assert.ok(rawReads>rawBefore,'gzip failure falls back to exact raw Range');
  const collision=T.collision(manifest.cameraCollision);
  assert.equal(collision.clear([0,2,0],.2,{}),true);assert.equal(collision.clear([5,2,0],.2,{}),false);
  const moved=collision.move([4,2,0],[6,2,0],.2,{},true);assert.ok(moved[0]<4.9,'wall movement stopped before mesh');
  assert.equal(manifest.roof.interiorSHA256,manifest.interior.sha256);assert.equal(Object.keys(manifest.roleFocus).length,6);
  assert.equal(Object.keys(manifest.ambientNodes).length,7);assert.equal(Object.keys(manifest.lite.anchors).length,7);assert.ok(Object.values(manifest.lite.anchors).every(a=>a.x>=0&&a.x<=1&&a.y>=0&&a.y<=1));assert.equal((await (await fetcher('/api/local/status')).json()).sceneReady,true);
 }finally{app?.db.close();rmSync(dir,{recursive:true,force:true})}
});
