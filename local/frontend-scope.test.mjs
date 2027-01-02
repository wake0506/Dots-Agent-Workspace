import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const frontend=new URL('../frontend/',import.meta.url);
const html=readFileSync(new URL('index.html',frontend),'utf8');
const client=readFileSync(new URL('client.js',frontend),'utf8');
test('generic owner-only health archive restored without personal source defaults',()=>{
 assert.equal(existsSync(fileURLToPath(new URL('health-archive/',frontend))),true);
 const nav=html.match(/<nav class="nav"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
 assert.ok(nav);
 assert.deepEqual([...nav.matchAll(/<button id="([^"]+)"/g)].map(m=>m[1]),['taskChatBtn','hqBtn','overviewBtn','tvaBtn','deliveryBtn','healthBtn']);
 assert.match(html,/<span>健康档案<\/span>/);
 assert.match(client,/frame.src='\/health-archive\/index\.html\?embed=1&data=host'/);
 assert.match(client,/if\(showChat\)mountTaskChat\(\)/);
 const archive=readFileSync(new URL('health-archive/app.js',frontend),'utf8');
 const overview=readFileSync(new URL('health-archive/overview.js',frontend),'utf8');
 // Clean public owner defaults are verified structurally, not by
 // accidentally distributing any private names or path deny-list values.
 assert.doesNotMatch(archive,/(?:[A-Z]:[\\]|\/Users\/|\/home\/)[^\n"']{3,}/);
 assert.doesNotMatch(overview,/(?:[A-Z]:[\\]|\/Users\/|\/home\/)[^\n"']{3,}/);
 assert.match(overview,/健康总览/);
 assert.match(archive,/mode:'host'/);
 assert.match(archive,/const TASKS=\[\]/);
 assert.ok(client.includes("url.hash='#health'"));
});
test('ordinary work search, public account controls and headquarters structure remain',()=>{
 const kinds=client.match(/const workspaceSearchKinds=Object\.freeze\(\{([^}]+)\}\)/)?.[1];
 assert.ok(kinds);
 assert.deepEqual([...kinds.matchAll(/\b([a-z]+):/g)].map(m=>m[1]),['task','event','work','round','report']);
 for(const id of ['hqView','workspaceContent','taskChatBtn','dawConnectionOpen','dawConnectionDialog','dawPlanIntroDialog','dawAIChatDialog'])assert.ok(html.includes('id="'+id+'"'),id);
 assert.ok(client.includes("sidebarButton.id='hqSidebarButton'"));
 assert.ok(client.includes('window.openHQRole='));
 assert.ok(client.includes("if(!link())choose('chat');"));
 assert.ok(client.includes("if(['hq','delivery','waiting'].includes(alias))"));
 assert.ok(client.includes('window.openStarkTaskChat='));
});
