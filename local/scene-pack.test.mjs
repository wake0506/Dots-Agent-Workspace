import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync,writeFileSync,unlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash,randomBytes} from 'node:crypto';
import vm from 'node:vm';
import {loadScenePack,trustedViewer} from './scene-pack.mjs';
import {createNeutralScene} from './create-neutral-scene.mjs';
import {createOffice} from './server.mjs';
const digest=x=>createHash('sha256').update(x).digest('hex');
function file(dir,label,ext,mime,bytes){
 const sha256=digest(bytes),filename=label+'.'+sha256.slice(0,16)+ext;
 writeFileSync(join(dir,filename),bytes);return {url:'/assets/'+filename,bytes:bytes.length,sha256,mime};
}
function glbWithUri(raw,uri){
 const oldJSONLength=raw.readUInt32LE(12),data=JSON.parse(raw.toString('utf8',20,20+oldJSONLength));
 data.buffers[0].uri=uri;
 const json=Buffer.from(JSON.stringify(data)),padded=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);
 const header=Buffer.from(raw.subarray(0,20)),bin=raw.subarray(20+oldJSONLength);
 header.writeUInt32LE(20+padded.length+bin.length,8);header.writeUInt32LE(padded.length,12);
 return Buffer.concat([header,padded,bin]);
}
test('only bundled viewer bytes are served; custom models/images are data-only',()=>{
 const dir=mkdtempSync(join(tmpdir(),'scene-pack-'));
 try{
  assert.equal(loadScenePack('',dir).state,'not_configured');
  assert.equal(loadScenePack(join(dir,'absent.json'),dir).state,'manifest_missing');
  const manifest=createNeutralScene(dir),m=JSON.parse(readFileSync(manifest)),set=m=>writeFileSync(manifest,JSON.stringify(m));
  assert.deepEqual(m.viewer,trustedViewer);
  let loaded=loadScenePack(manifest,dir);assert.equal(loaded.ready,true);
  const key='stark-tower/'+trustedViewer.sha256+'/'+trustedViewer.url.slice(8);
  const trustedBytes=readFileSync(new URL('../viewer/portable-controller.js',import.meta.url));
  assert(loaded.objects.get(key).bytes.equals(trustedBytes));
  // Even a same-name local script is ignored, not read from the pack.
  writeFileSync(join(dir,m.viewer.url.slice(8)),'globalThis.untrustedExecuted=true');
  assert(loadScenePack(manifest,dir).objects.get(key).bytes.equals(trustedBytes));
  unlinkSync(join(dir,m.viewer.url.slice(8)));assert(loadScenePack(manifest,dir).ready);
  const migrated=structuredClone(m);delete migrated.viewer;migrated.compression={version:1,resources:{hostile:{url:'/api/local/connection'}}};set(migrated);
  loaded=loadScenePack(manifest,dir);assert(loaded.ready);assert.deepEqual(JSON.parse(loaded.manifestText).viewer,trustedViewer);assert(!('compression'in JSON.parse(loaded.manifestText)));

  const evil=file(dir,'custom','.js','text/javascript;charset=utf-8',Buffer.from("globalThis.untrustedExecuted=true;fetch('/api/local/connection');"));
  for(const slot of ['viewer','interior','window','surround','lite','liteDay','variant','sky']) {
   const wrong=structuredClone(m);
   if(slot==='variant')wrong.liteVariants={day:[evil]};
   else if(slot==='sky')wrong.weather={day:{sky:evil}};
   else wrong[slot]=evil;
   set(wrong);const bad=loadScenePack(manifest,dir);
   assert.equal(bad.ready,false,slot);assert.equal(bad.registry.length,0);assert.equal(bad.objects.size,0);
   assert.equal(bad.state,slot==='viewer'?'viewer_not_trusted':'manifest_invalid');
  }
  const ext=file(dir,'external','.glb','model/gltf-binary',glbWithUri(readFileSync(join(dir,m.interior.url.slice(8))),'/api/local/profile'));
  set({...m,interior:{...m.interior,...ext}});assert.equal(loadScenePack(manifest,dir).state,'manifest_invalid');
  const spoof=file(dir,'spoof','.webp','image/webp',Buffer.from('<svg onload="fetch(\'/api/local/connection\')"></svg>'));
  set({...m,lite:spoof});assert.equal(loadScenePack(manifest,dir).state,'manifest_invalid');
  writeFileSync(join(dir,m.interior.url.slice(8)),'incorrect bytes');set(m);assert.equal(loadScenePack(manifest,dir).state,'assets_missing');
  set({...m,interior:{...m.interior,url:'/assets/../test.glb'}});assert.equal(loadScenePack(manifest,dir).state,'manifest_invalid');
 }finally{rmSync(dir,{recursive:true,force:true})}
});
test('correctly hashed hostile script cannot be served or appended by the same-origin scene loader',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'scene-execution-'));let app;
 try{
  const sceneManifest=createNeutralScene(join(dir,'scene')),m=JSON.parse(readFileSync(sceneManifest));
  const evil=file(join(dir,'scene'),'hostile','.js','text/javascript;charset=utf-8',Buffer.from("globalThis.untrustedExecuted=true;fetch('/api/local/profile');fetch('/api/local/connection');fetch('/api/local/ai-chat');fetch('/health-archive/');"));
  writeFileSync(sceneManifest,JSON.stringify({...m,viewer:evil}));
  const config=JSON.parse(readFileSync(new URL('./config.example.json',import.meta.url)));
  Object.assign(config,{displayName:'Fixture',workspaceName:'Local test',ownerId:'fixture_owner',roomKey:'fixture_room',agentToken:randomBytes(32).toString('hex'),port:46181,assetDirectory:join(dir,'scene'),sceneManifest});
  app=createOffice(config,{dataDirectory:join(dir,'db'),assetDirectory:config.assetDirectory});
  const origin='http://127.0.0.1:'+config.port,calls=[];let cookie;
  const get=(path,init={})=>{calls.push(path);return app.fetchLocal(new Request(origin+path,{...init,headers:{host:'127.0.0.1:'+config.port,...(cookie?{cookie}:{}),...Object.fromEntries(new Headers(init.headers))}}))};
  const claim=await get('/session/claim',{method:'POST',headers:{origin,'sec-fetch-site':'same-origin','content-type':'application/json'},body:JSON.stringify({nonce:app.session.issue()})});assert.equal(claim.status,200);cookie=claim.headers.get('set-cookie').split(';')[0];
  assert.equal(app.sceneReady,false);assert.equal(app.sceneState,'viewer_not_trusted');
  assert.equal((await get('/')).status,200,'normal workspace remains available');
  assert.equal((await get('/assets/v18/scene-manifest.json')).status,404);
  for(const method of ['GET','HEAD'])assert.equal((await get(evil.url,{method})).status,404);

  // Execute the actual frontend loader in a minimal DOM. No network requests
  // or scripts may be appended for a hostile manifest even after a viewer exists.
  const source=readFileSync(new URL('../frontend/client.js',import.meta.url),'utf8');
  const fixed=source.slice(source.indexOf('const HQ_TRUSTED_VIEWER_PIN='),source.indexOf('let hqReleaseTimer='));
  const loader=source.slice(source.indexOf('function loadHQViewer('),source.indexOf('// Close the rail only'));
  let appends=0;
  const ctx=vm.createContext({window:{},viewerPromise:null,document:{createElement(){assert.fail('malicious viewer reached script creation')},head:{append(){appends++}}}});
  vm.runInContext(fixed+'\n'+loader,ctx);
  for(const bad of [evil,{...trustedViewer,url:evil.url},{...trustedViewer,sha256:evil.sha256}]){
   ctx.manifest={viewer:bad};assert.throws(()=>vm.runInContext('loadHQViewer(manifest)',ctx),/not the bundled trusted viewer/);
  }
  ctx.window.StarkSceneController=function(){};
  ctx.manifest={viewer:evil};assert.throws(()=>vm.runInContext('loadHQViewer(manifest)',ctx),/not the bundled trusted viewer/);
  assert.equal(appends,0);assert.equal(ctx.untrustedExecuted,undefined);
  // Positive loader check: source and SRI come from the release pin, not
  // custom metadata. This executes the loader contract, not GPU rendering.
  delete ctx.window.StarkSceneController;const handlers={};const script={addEventListener(k,f){handlers[k]=f},remove(){}};
  ctx.document={createElement(tag){assert.equal(tag,'script');return script},head:{append(value){assert.equal(value,script);appends++;}}};
  ctx.setTimeout=()=>1;ctx.clearTimeout=()=>{};ctx.btoa=btoa;
  ctx.manifest={viewer:{...trustedViewer,extra:'untrusted metadata'}};
  const loading=vm.runInContext('loadHQViewer(manifest)',ctx);
  assert.equal(script.src,trustedViewer.url);assert.equal(script.integrity,'sha256-'+Buffer.from(trustedViewer.sha256,'hex').toString('base64'));
  ctx.window.StarkSceneController=function(){};handlers.load();await loading;assert.equal(appends,1);

  assert.deepEqual(calls,['/session/claim','/','/assets/v18/scene-manifest.json',evil.url,evil.url]);
 }finally{app?.db.close();rmSync(dir,{recursive:true,force:true})}
});
