// Optional local scene-provider interface. No default layouts or asset IDs.
// A manifest is explicitly selected by its owner; the associated viewer is
// executable JavaScript and must be trusted, independently acquired software.
import {existsSync,readFileSync,statSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
const types={'.glb':'model/gltf-binary','.webp':'image/webp','.js':'text/javascript'};
export function loadScenePack(manifestPath,assetDirectory){
 const empty={ready:false,state:'not_configured',registry:[],objects:new Map(),missing:[],manifestText:null};
 if(!manifestPath)return empty;
 if(!existsSync(manifestPath))return {...empty,state:'manifest_missing'};
 try{
  if(statSync(manifestPath).size>2*1024*1024)throw Error('Manifest too large');
  const manifestText=readFileSync(manifestPath,'utf8'),m=JSON.parse(manifestText);
  const variants=Object.values(m.liteVariants||{});
  if(!variants.every(Array.isArray))throw Error('Invalid image variants');
  const specs=['interior','surround','window','viewer','lite','liteDay'].map(k=>m[k]).concat(m.weather?.day?.sky?[m.weather.day.sky]:[], ...variants);
  if(!m||specs.length>100||specs.some(s=>!s||typeof s!=='object'))throw Error('Incomplete scene manifest');
  const registry=[],seen=new Map(),objects=new Map(),missing=[];
  let bytesTotal=0;
  for(const s of specs){
   const match=typeof s.url==='string'&&s.url.match(/^\/assets\/([A-Za-z0-9_-]+\.[a-f0-9]{12,64}(\.(?:glb|webp|js)))$/);
   if(!match||typeof s.sha256!=='string'||!/^[a-f0-9]{64}$/.test(s.sha256)||!match[1].includes(s.sha256.slice(0,12))||
      !Number.isSafeInteger(s.bytes)||s.bytes<=0||s.bytes>128*1024*1024||typeof s.mime!=='string'||
      s.mime.split(';')[0]!==types[match[2]])throw Error('Invalid resource descriptor');
   const a={filename:match[1],path:s.url,sha256:s.sha256,bytes:s.bytes,mime:s.mime};
   if(seen.has(a.path)){if(JSON.stringify(seen.get(a.path))!==JSON.stringify(a))throw Error('Conflicting resource descriptors');continue}
   bytesTotal+=a.bytes;if(bytesTotal>512*1024*1024)throw Error('Scene pack too large');
   seen.set(a.path,a);registry.push(a);
   const file=resolve(assetDirectory,a.filename);
   if(!existsSync(file)||statSync(file).size!==a.bytes){missing.push(a.filename);continue}
   const bytes=readFileSync(file);
   if(createHash('sha256').update(bytes).digest('hex')!==a.sha256){missing.push(a.filename);continue}
   objects.set('stark-tower/'+a.sha256+'/'+a.filename,{bytes,sha:a.sha256});
  }
  if(m.viewer.mime.split(';')[0]!=='text/javascript')throw Error('Invalid viewer');
  return {ready:missing.length===0,state:missing.length?'assets_missing':'verified_files',registry,objects,missing,manifestText};
 }catch{return {...empty,state:'manifest_invalid'}}
}
