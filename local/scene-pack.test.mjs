import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {loadScenePack} from './scene-pack.mjs';
test('optional independent scene pack descriptor checks, not a render fixture',()=>{
 const dir=mkdtempSync(join(tmpdir(),'scene-pack-'));
 try{
  assert.equal(loadScenePack('',dir).state,'not_configured');
  const manifest=join(dir,'scene.json');
  assert.equal(loadScenePack(manifest,dir).state,'manifest_missing');
  const make=(label,ext,mime)=>{
   const bytes=Buffer.from('independent synthetic test '+label),sha256=createHash('sha256').update(bytes).digest('hex'),filename=label+'.'+sha256.slice(0,16)+ext;
   writeFileSync(join(dir,filename),bytes);return {url:'/assets/'+filename,bytes:bytes.length,sha256,mime}
  };
  const m={interior:make('a','.glb','model/gltf-binary'),surround:make('b','.glb','model/gltf-binary'),window:make('c','.glb','model/gltf-binary'),viewer:make('d','.js','text/javascript;charset=utf-8'),lite:make('e','.webp','image/webp'),liteDay:make('f','.webp','image/webp'),weather:{day:{sky:make('g','.webp','image/webp')}},liteVariants:{}};
  writeFileSync(manifest,JSON.stringify(m));assert.equal(loadScenePack(manifest,dir).ready,true);
  writeFileSync(join(dir,m.interior.url.slice(8)),'wrong data');assert.equal(loadScenePack(manifest,dir).state,'assets_missing');
  m.interior.url='/assets/../test.glb';writeFileSync(manifest,JSON.stringify(m));assert.equal(loadScenePack(manifest,dir).state,'manifest_invalid');
 }finally{rmSync(dir,{recursive:true,force:true})}
});
