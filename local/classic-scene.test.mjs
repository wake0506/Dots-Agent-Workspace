import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {loadScenePack,trustedViewer} from './scene-pack.mjs';
import {newConfig} from './config-store.mjs';
test('cleaned historical classic default scene is data-only, pinned and actually verified; neutral data remains optional',()=>{
 const root=fileURLToPath(new URL('../',import.meta.url)),dir=resolve(root,'assets/classic'),manifest=resolve(dir,'scene-manifest.json');
 assert.equal(createHash('sha256').update(readFileSync(manifest)).digest('hex'),'4232c3f954fa391a8e6a7db43733ce2e646ce90f900d9427147b44bc88e4f22c');
 const names=readdirSync(dir);assert.equal(names.length,13);assert.ok(names.every(x=>x==='scene-manifest.json'||/\.(?:glb|webp)$/.test(x)));
 const p=loadScenePack(manifest,dir);assert.equal(p.ready,true);assert.equal(p.registry.length,13);assert.equal(p.objects.size,13);assert.deepEqual(p.missing,[]);
 const m=JSON.parse(p.manifestText);assert.equal(m.viewer.sha256,trustedViewer.sha256);assert.ok(m.liteVariants.day||m.liteVariants);
 assert.equal(newConfig({bundledScene:'classic'}).sceneManifest,'assets/classic/scene-manifest.json');
 assert.equal(newConfig({bundledScene:true}).sceneManifest,'assets/demo/scene-manifest.json');
});
