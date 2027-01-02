import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import vm from 'node:vm';
import {createNeutralScene} from './create-neutral-scene.mjs';

class EventSurface {
  constructor(doc){this.ownerDocument=doc;this.events=new Map();this.style={};}
  addEventListener(k,f){if(!this.events.has(k))this.events.set(k,new Set());this.events.get(k).add(f)}
  removeEventListener(k,f){this.events.get(k)?.delete(f)}
  getBoundingClientRect(){return {left:0,top:0,width:this.clientWidth,height:this.clientHeight}}
  setPointerCapture(){}
  releasePointerCapture(){}
}
function controller(bundle,manifest,width,height){
  const ctx=vm.createContext({window:{},document:{currentScript:{},visibilityState:'visible'},console,performance,TextEncoder,TextDecoder,AbortController,AbortSignal,Blob,URL,atob,btoa,setTimeout,clearTimeout,requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{}});
  const end=bundle.lastIndexOf('})();');
  vm.runInContext(bundle.slice(0,end)+'globalThis.types={Box:qt,Vector:L,Group:Pt,Raycaster:zs,validate:js};'+bundle.slice(end),ctx);
  ctx.types.validate(manifest);
  const doc=new EventSurface(),win=new EventSurface(doc),canvas=new EventSurface(doc);
  doc.defaultView=win;doc.visibilityState='visible';doc.hidden=false;
  canvas.clientWidth=width;canvas.clientHeight=height;
  const host={clientWidth:width,clientHeight:height},T=ctx.types;
  const scene=new ctx.window.StarkSceneController({host,autoQuality:false,initialManifest:manifest});
  scene.manifest=manifest;scene.pixelRatioBudget=1;scene.interiorBounds=new T.Box(new T.Vector(-5,0,-4),new T.Vector(5,3.6,4));
  scene.renderer={domElement:canvas,shadowMap:{},capabilities:{maxTextureSize:8192},setSize(){},setPixelRatio(){}};
  scene.canvas=canvas;scene.scene=new T.Group();scene.windowGroup=new T.Group();scene.localInteriorLights=new T.Group();scene.raycaster=new T.Raycaster();
  scene.ready=true;scene.windowEnabled=true;scene.visible=true;scene.pageVisible=true;scene.interactionEnabled=true;scene.scheduleDraw=()=>{};
  return {scene,canvas};
}
const dist=(a,b)=>Math.hypot(...a.map((v,k)=>v-b[k]));
const pose=s=>({eye:s.camera.position.toArray(),target:s.controls.target.toArray(),radius:s.camera.position.distanceTo(s.controls.target)});
test('neutral demo uses actual public orbit controller for bounded pitch, yaw, zoom and reset (CPU; not GPU)',()=>{
  const dir=mkdtempSync(join(tmpdir(),'workspace-camera-'));
  try {
    const m=JSON.parse(readFileSync(createNeutralScene(dir),'utf8'));
    const viewer=readFileSync(join(dir,m.viewer.url.split('/').at(-1)),'utf8');
    for(const [width,height] of [[1280,800],[1920,1080],[768,1024]]){
      const {scene:s,canvas}=controller(viewer,m,width,height);
      assert.equal(s.setView('office'),true);const office=pose(s);
      assert(office.radius>=1.5&&office.radius<=6);
      assert.equal(s.setView('window'),true);
      const p=pose(s),c=s.controls,world=s._starkCollisionWorld();
      assert(dist(p.eye,m.cameras.window.position)<1e-6,'initial eye was moved by controls');
      assert(dist(p.target,m.cameras.window_orbit.target)<1e-6);
      assert.equal(s.camera.fov,55);assert.equal(c.enablePan,false);
      c.rotateUp(-.06);c.update();
      assert(pose(s).eye[1]<p.eye[1]-.10,'pitch down must move');
      c.rotateLeft(.12);c.update();
      assert(Math.abs(pose(s).eye[0]-p.eye[0])>.20,'yaw must move');
      assert(world.clear(pose(s).eye,world.radius(s.camera),s._starkCollisionOptions()));
      assert.equal(s.reset(),true);
      assert(dist(pose(s).eye,p.eye)<1e-6);
      const wheel=(d)=>{for(const handler of canvas.events.get('wheel')||[])handler({deltaY:d,deltaMode:0,clientX:width/2,clientY:height/2,preventDefault(){}})};
      assert(canvas.events.get('wheel')?.size,'bound wheel handler exists');
      wheel(-100);assert(pose(s).radius<p.radius-.08,'wheel zoom in');
      wheel(100);assert(Math.abs(pose(s).radius-p.radius)<1e-6,'wheel zoom reverse');
      const before=pose(s);for(let n=0;n<50;n++)wheel(-100);
      const close=pose(s);assert(close.radius<before.radius-.8);
      assert(world.clear(close.eye,world.radius(s.camera),s._starkCollisionOptions()),'glass remains solid');
      assert.equal(s.reset(),true);assert(dist(pose(s).eye,p.eye)<1e-6);
      assert.equal(s.setView('office'),true);assert(dist(pose(s).eye,office.eye)<1e-6);
      assert.equal(s._starkCollisionFault,undefined);
    }
  } finally {rmSync(dir,{recursive:true,force:true})}
});

test('public viewer reports no WebGL2 honestly and UI defaults to optional lightweight mode',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'workspace-gpu-fallback-'));
 try {
   const manifest=JSON.parse(readFileSync(createNeutralScene(dir),'utf8'));
   const src=readFileSync(join(dir,manifest.viewer.url.split('/').at(-1)),'utf8');
   let contextCalls=0,assets=0;const status=[];
   const box=vm.createContext({
     window:{},document:{createElement(k){assert.equal(k,'canvas');return {setAttribute(){},getContext(type){assert.equal(type,'webgl2');contextCalls++;return null;}};}},
     console,performance,TextEncoder,TextDecoder,AbortController,AbortSignal,Blob,URL,atob,btoa,setTimeout,clearTimeout
   });
   vm.runInContext(src,box);
   const scene=new box.window.StarkSceneController({host:{prepend(){assert.fail('unavailable canvas must not be displayed');}},initialManifest:manifest,onStatus:s=>status.push(s),assetLoader:()=>{assets++;throw Error('unexpected load');}});
   assert.equal(await scene.init(),false);
   assert.equal(contextCalls,1);assert.equal(assets,0);
   assert.equal(status.at(-1).kind,'unavailable');

   // Execute the actual mode preference and recovery functions from the public frontend.
   const ui=readFileSync(new URL('../frontend/client.js',import.meta.url),'utf8');
   const preference=ui.match(/function savedView\(\)\{[^\n]+\}/)?.[0];
   assert.ok(preference);
   const sandbox={modeKey:'fixture',allowedModes:['office','top','window','lite'],localStorage:{getItem:()=>null}};
   assert.equal(vm.runInNewContext(preference+';savedView()',sandbox),'lite');
   sandbox.localStorage.getItem=()=> 'window';
   assert.equal(vm.runInNewContext(preference+';savedView()',sandbox),'window');
   const start=ui.indexOf('function fallbackHQNetwork(');
   const report=ui.slice(start,ui.indexOf('window.starkHQInitialSnapshotSettled',start));
   let selection;const state={hqGeneration:5,hqMode:'window',hqSceneActive:()=>true,hqRecoveryMode:null,hqRecoveryReason:null,root:{dataset:{}},liteShown:false,selectHQView:(mode,options)=>{selection={mode,options}},showSceneStatus:()=>{}};
   vm.runInNewContext(report+";fallbackHQNetwork(5,'unavailable')",state);
   assert.equal(state.hqRecoveryReason,'unavailable');assert.equal(state.hqRecoveryMode,'window');assert.equal(selection.mode,'lite');assert.equal(selection.options.fallback,true);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
