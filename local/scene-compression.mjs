/* Optional lossless local transport, generated from verified installation assets only. */
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const size=2*1024*1024;
export function prepareCompression(scene){
 const manifest=JSON.parse(scene.manifestText),resources={},files=new Map();
 for(const a of scene.registry.filter(x=>x.mime==='model/gltf-binary')){
  const raw=scene.objects.get('stark-tower/'+a.sha256+'/'+a.filename)?.bytes;if(!raw)continue;
  const pending=[],entries=[];let compressed=0;
  for(let offset=0;offset<raw.length;offset+=size){
   const bytes=raw.subarray(offset,offset+size),gz=gzipSync(bytes,{level:6});
   const gzipSHA256=sha(gz),url='/assets/local-gzip/'+a.sha256+'/'+offset+'.'+gzipSHA256+'.gz';
   entries.push({offset,plainBytes:bytes.length,plainSHA256:sha(bytes),gzipBytes:gz.length,gzipSHA256,url});
   pending.push([url,{bytes:gz,sha:gzipSHA256}]);compressed+=gz.length;
  }
  // Avoid serving compression when it does not reduce the transfer.
  if(compressed>=raw.length)continue;
  resources[a.sha256]={bytes:raw.length,segments:entries};for(const [u,v] of pending)files.set(u,v);
 }
 manifest.compression={version:1,resources};return {manifestText:JSON.stringify(manifest),files};
}
