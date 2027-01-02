// Scene packs provide data only. The executable viewer is part of this release,
// never selected or read from a custom asset directory.
import {existsSync,readFileSync,statSync,lstatSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';

const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
export const trustedViewer=Object.freeze({
 url:'/assets/hq-viewer.fbb1da300c630d30.js',
 sha256:'fbb1da300c630d3007573ff15594d6205443c332fe33b46d5471a70db12e872c',
 bytes:835875,mime:'text/javascript;charset=utf-8'
});
const mimeByKind={glb:'model/gltf-binary',webp:'image/webp'};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function viewerMatches(s){return !!s&&s.url===trustedViewer.url&&s.sha256===trustedViewer.sha256&&s.bytes===trustedViewer.bytes&&s.mime===trustedViewer.mime}
function dataDescriptor(s,kind){
 const match=typeof s?.url==='string'&&s.url.match(/^\/assets\/([A-Za-z0-9_-]+\.([a-f0-9]{12,64})\.(glb|webp))$/);
 if(!match||match[3]!==kind||typeof s.sha256!=='string'||!/^[a-f0-9]{64}$/.test(s.sha256)||!s.sha256.startsWith(match[2])||
    !Number.isSafeInteger(s.bytes)||s.bytes<=0||s.bytes>128*1024*1024||s.mime!==mimeByKind[kind])throw Error('Invalid data-only resource descriptor');
 return {filename:match[1],path:s.url,sha256:s.sha256,bytes:s.bytes,mime:s.mime};
}
function verifyData(bytes,s,kind){
 if(kind==='webp'){
  if(bytes.length<16||bytes.toString('ascii',0,4)!=='RIFF'||bytes.readUInt32LE(4)+8!==bytes.length||bytes.toString('ascii',8,12)!=='WEBP')throw Error('Not a WebP image');
  return;
 }
 // The viewer independently verifies the GLB before parsing it. Also reject
 // external image/buffer references at registration, before it can be served.
 if(bytes.length<28||bytes.readUInt32LE(0)!==0x46546c67||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length)throw Error('Not GLB 2');
 const n=bytes.readUInt32LE(12),offset=20+n;
 if(bytes.readUInt32LE(16)!==0x4e4f534a||n<2||n%4||offset+8>bytes.length)throw Error('Bad GLB JSON');
 const gltf=JSON.parse(bytes.toString('utf8',20,offset)),bin=bytes.readUInt32LE(offset);
 if(bytes.readUInt32LE(offset+4)!==0x004e4942||offset+8+bin!==bytes.length||
    gltf.asset?.version!=='2.0'||!Array.isArray(gltf.buffers)||gltf.buffers.length!==1||
    own(gltf.buffers[0],'uri')||!Number.isSafeInteger(gltf.buffers[0].byteLength)||gltf.buffers[0].byteLength>bin||gltf.buffers[0].byteLength<0)throw Error('External or invalid GLB buffer');
 // Future extension or decoder additions must not turn a data pack into a
 // URL-fetch capability. Self-contained models need no uri anywhere.
 const pending=[gltf];while(pending.length){const item=pending.pop();if(item&&typeof item==='object'){if(own(item,'uri'))throw Error('External GLB URI');for(const value of Object.values(item))if(value&&typeof value==='object')pending.push(value);}}
 if(!Array.isArray(gltf.extensionsUsed??[])||(gltf.extensionsUsed??[]).some(name=>['KHR_draco_mesh_compression','KHR_texture_basisu','EXT_meshopt_compression'].includes(name)))throw Error('Unsupported external decoder');
 const images=gltf.images??[],views=gltf.bufferViews??[];
 if(!Array.isArray(images)||!Array.isArray(views)||!Number.isSafeInteger(s.embeddedImages)||images.length!==s.embeddedImages||
    views.some(v=>v.buffer!==0||!Number.isSafeInteger(v.byteLength)||v.byteLength<0||!Number.isSafeInteger(v.byteOffset??0)||(v.byteOffset??0)<0||(v.byteOffset??0)+v.byteLength>bin)||
    images.some(i=>own(i,'uri')||!Number.isSafeInteger(i.bufferView)||!views[i.bufferView]||!['image/png','image/jpeg','image/webp'].includes(i.mimeType)))throw Error('External or invalid GLB image');
}
export function loadScenePack(manifestPath,assetDirectory){
 const empty={ready:false,state:'not_configured',registry:[],objects:new Map(),missing:[],manifestText:null};
 if(!manifestPath)return empty;
 if(!existsSync(manifestPath))return {...empty,state:'manifest_missing'};
 try{
  if(statSync(manifestPath).size>2*1024*1024)throw Error('Manifest too large');
  const m=JSON.parse(readFileSync(manifestPath,'utf8'));
  if(!m||typeof m!=='object'||m.contractVersion!==3||m.units!=='meters'||m.up!=='Y')throw Error('Invalid scene manifest');
  if(own(m,'viewer')&&!viewerMatches(m.viewer))return {...empty,state:'viewer_not_trusted'};
  // Migrate data-compatible manifests which omit viewer; do not trust any script
  // copied beside models. Never use a submitted transport/segment manifest.
  m.viewer=trustedViewer;delete m.compression;
  const variants=Object.values(m.liteVariants||{});
  if(!variants.every(Array.isArray))throw Error('Invalid image variants');
  const slots=['interior','surround','window'].map(k=>[m[k],'glb']).concat(['lite','liteDay'].map(k=>[m[k],'webp']),m.weather?.day?.sky?[[m.weather.day.sky,'webp']]:[],variants.flat().map(s=>[s,'webp']));
  if(slots.length>99||slots.some(([s])=>!s||typeof s!=='object'))throw Error('Incomplete scene manifest');
  const registry=[],seen=new Map(),objects=new Map(),missing=[];
  let bytesTotal=0;
  for(const [s,kind] of slots){
   const a=dataDescriptor(s,kind);
   if(seen.has(a.path)){
    const prior=seen.get(a.path);if(JSON.stringify(prior.a)!==JSON.stringify(a)||prior.images!==s.embeddedImages)throw Error('Conflicting resource descriptors');
    continue;
   }
   bytesTotal+=a.bytes;if(bytesTotal+trustedViewer.bytes>512*1024*1024)throw Error('Scene pack too large');
   seen.set(a.path,{a,images:s.embeddedImages});registry.push(a);
   const file=resolve(assetDirectory,a.filename);
   if(!existsSync(file)||lstatSync(file).isSymbolicLink()||!statSync(file).isFile()||statSync(file).size!==a.bytes){missing.push(a.filename);continue}
   const bytes=readFileSync(file);
   if(sha(bytes)!==a.sha256){missing.push(a.filename);continue}
   verifyData(bytes,s,kind);objects.set('stark-tower/'+a.sha256+'/'+a.filename,{bytes,sha:a.sha256});
  }
  const installed=readFileSync(new URL('../viewer/portable-controller.js',import.meta.url));
  if(installed.length!==trustedViewer.bytes||sha(installed)!==trustedViewer.sha256)return {...empty,state:'bundled_viewer_integrity_failed'};
  const v={filename:trustedViewer.url.slice('/assets/'.length),path:trustedViewer.url,sha256:trustedViewer.sha256,bytes:trustedViewer.bytes,mime:trustedViewer.mime};
  registry.push(v);objects.set('stark-tower/'+v.sha256+'/'+v.filename,{bytes:installed,sha:v.sha256});
  return {ready:missing.length===0,state:missing.length?'assets_missing':'verified_files',registry,objects,missing,manifestText:JSON.stringify(m)};
 }catch{return {...empty,state:'manifest_invalid'}}
}
