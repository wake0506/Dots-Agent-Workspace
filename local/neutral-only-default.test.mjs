// Candidate gate: source, default configuration, deterministic neutral generator and packaged assets only.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync,mkdtempSync,rmSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {createNeutralScene} from './create-neutral-scene.mjs';
import {loadScenePack,trustedViewer} from './scene-pack.mjs';
import {newConfig} from './config-store.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const pins=Object.freeze({
  "assets/demo/hq-viewer.fbb1da300c630d30.js": "fbb1da300c630d3007573ff15594d6205443c332fe33b46d5471a70db12e872c",
  "assets/demo/interior.90c41c8fbab15c70.glb": "90c41c8fbab15c7020e7ef8de34e14d4a36d11b3d47d7bf2164e4974c3376df6",
  "assets/demo/neutral-lite.9cbf5d8ecb91bc28.webp": "9cbf5d8ecb91bc2892c5547b84b2da3ea125f792b1113c50045beea6fb19dcb5",
  "assets/demo/scene-manifest.json": "87e14ca5dabe4765736592d84ec2b9067aa176d700698432283cb6fb89948d12",
  "assets/demo/surround.d3a4f16176bdea50.glb": "d3a4f16176bdea50ea47c21b33435c9c87c56925f187e906afbb44887a43d568",
  "assets/demo/window.7f6712f940b2088e.glb": "7f6712f940b2088e878af34a331db3ac45cde7bfa280f1140ad3ea52133d6449"
});
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const verify=dir=>{assert.deepEqual(readdirSync(dir).sort(),Object.keys(pins).map(x=>x.split('/').at(-1)).sort());for(const [path,sha] of Object.entries(pins))assert.equal(hash(join(dir,path.split('/').at(-1))),sha,path);};
test('only neutral assets are reachable by the default setup and validated pack',()=>{
 const dir=join(root,'assets/demo');assert.deepEqual(readdirSync(join(root,'assets')),['demo']);assert.equal(existsSync(join(root,'assets/classic')),false);verify(dir);
 const p=loadScenePack(join(dir,'scene-manifest.json'),dir);assert.equal(p.ready,true);assert.equal(p.registry.length,5);assert.equal(p.objects.size,5);assert.deepEqual(p.missing,[]);
 const manifest=JSON.parse(p.manifestText);assert.equal(manifest.scope,'neutral-original-example');assert.equal(manifest.viewer.sha256,trustedViewer.sha256);assert.deepEqual([manifest.interior.embeddedImages,manifest.window.embeddedImages,manifest.surround.embeddedImages],[0,0,0]);assert.equal(manifest.lite.sha256,manifest.liteDay.sha256);assert.equal(Object.keys(manifest.lite.anchors).length,7);
 for(const flag of [true,'neutral']){const c=newConfig({bundledScene:flag});assert.equal(c.assetDirectory,'assets/demo');assert.equal(c.sceneManifest,'assets/demo/scene-manifest.json');}
 assert.equal(newConfig().sceneManifest,'');assert.throws(()=>newConfig({bundledScene:'classic'}),/BUNDLED_SCENE_INVALID/);
 const d=mkdtempSync(join(tmpdir(),'daw-neutral-bundled-'));
 try {createNeutralScene(join(d,'scene'));verify(join(d,'scene'));const config=join(d,'config.json');const run=spawnSync(process.execPath,[join(root,'local/setup.mjs')],{cwd:root,env:{...process.env,STARK_CONFIG:config,STARK_DISPLAY_NAME:'QA local user',STARK_WORKSPACE_NAME:'QA workspace'},encoding:'utf8',windowsHide:true,timeout:20000});assert.equal(run.status,0,run.error?.message);const c=JSON.parse(readFileSync(config,'utf8'));assert.equal(c.assetDirectory,'assets/demo');assert.equal(c.sceneManifest,'assets/demo/scene-manifest.json');}
 finally {rmSync(d,{recursive:true,force:true});}
 const pack=readFileSync(join(root,'desktop/pack-win.py'),'utf8');assert.ok(pack.includes('NEUTRAL_ONLY_ASSET_SCOPE_HOLD'));assert.ok(pack.includes('NEUTRAL_ONLY_UNTRACKED_ASSET_HOLD'));assert.ok(pack.includes('NEUTRAL_SCENE_HOLD'));for(const [name,digest] of Object.entries(pins))assert.ok(pack.includes(name)&&pack.includes(digest));
 for(const rel of ['local/setup.mjs','desktop/main.cjs','desktop/prepare-workspace.ps1','desktop/pack-win.py'])assert.equal(readFileSync(join(root,rel),'utf8').includes('assets/classic'),false,rel);
});

test('Open Source 1.0 keeps the original edition state separate',()=>{
 const read=rel=>readFileSync(join(root,rel),'utf8');
 const pkg=JSON.parse(read('package.json'));
 assert.equal(pkg.version,'1.0.0');assert.equal(pkg.productName,'Dots Agent Workspace Open Source');
 assert.equal(newConfig().port,4174);
 assert.equal(read('desktop/main.cjs').includes("'DotsAgentWorkspaceOpenSource'"),true);
 assert.equal(read('desktop/main.cjs').includes("'DotsAgentWorkspace'"),false);
 assert.equal(read('desktop/main.cjs').includes("'org.dotsagentworkspace.opensource'"),true);
 for(const file of ['desktop/agent.ps1','desktop/health.ps1'])assert.ok(read(file).includes('DotsAgentWorkspaceOpenSource\\workspace\\config.json'));
 const prep=read('desktop/prepare-workspace.ps1');assert.ok(prep.includes("'DotsAgentWorkspaceOpenSource'")&&prep.includes("'4174'")&&prep.includes("'1.0.0'"));
 const pack=read('desktop/pack-win.py');assert.ok(pack.includes('Dots-Agent-Workspace-Open-Source-1.0-Windows-x64')&&pack.includes('open-source-v1.0.0'));
});
