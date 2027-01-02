// Isolated synthetic database and receipt evidence. No real account, service,
// credential file, inference request or native execution is used in these tests.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {readdirSync,readFileSync} from 'node:fs';
import {createRolePreferences} from './role-preferences.mjs';
import {createBindingAuthority} from './binding-authority.mjs';
import {createAgentRequests} from './agent-requests.mjs';
import {roleKeys} from './provider.mjs';

const migrations=new URL('../drizzle/',import.meta.url);
const sql=readdirSync(migrations).filter(f=>f.endsWith('.sql')).sort()
  .map(f=>readFileSync(new URL(f,migrations),'utf8')).join('\n');
const actor='a'.repeat(64),other='b'.repeat(64);
const models=[{name:'fixture-A',efforts:[null,'high','ultra']},{name:'fixture-B',efforts:['low']}];
const roleKey=roleKeys[1];
const denied=(fn,code)=>assert.throws(fn,e=>e.code===code&&e.message===code&&[400,403,409].includes(e.status));
function fixture(t) {
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  db.exec('PRAGMA foreign_keys=ON; BEGIN IMMEDIATE');
  db.exec(sql);
  db.exec('COMMIT');
  const s={db,time:Date.parse('2026-01-01T00:00:00.000Z')};
  s.iso=(delta=0)=>new Date(s.time+delta).toISOString();
  s.options={owner:'test-owner',room:'test-room',clock:()=>s.time};
  s.authority=createBindingAuthority(db,s.options);
  s.create=(patch={})=>createRolePreferences(db,{...s.options,authority:s.authority,...patch});
  s.api=s.create();
  s.pair=(who=actor)=>{
    const {workspaceId,bindingEpoch}=s.authority.begin(who);
    s.authority.confirm(bindingEpoch,who,s.iso());
    s.slot={workspaceId,bindingEpoch,roleKey};
  };
  s.pair();
  s.report=(patch={})=>({...s.slot,sourceRef:randomUUID(),observedAt:s.iso(),confirmed:true,models,...patch});
  s.choice=(patch={})=>({...s.slot,expectedCapabilityHash:s.api.view(roleKey).capabilityHash,
    model:'fixture-A',effort:'high',...patch});
  s.select=(effort='high')=>{
    s.api.report(actor,s.report());
    return s.api.save(s.choice({effort}));
  };
  return s;
}

test('only current narrow actor can report; empty start, seven independent slots and owner scope',t=>{
  const s=fixture(t);
  for(const key of roleKeys) {
    const v=s.api.view(key);
    assert.deepEqual(v.models,[]);
    assert.equal(v.capabilityState,'unavailable');
    assert.equal(v.preference,null);
    assert.equal(v.capabilityHash,null);
    denied(()=>s.api.report(other,s.report({roleKey:key})),'ROLE_ACTOR_REQUIRED');
    const reported=s.api.report(actor,s.report({roleKey:key,models:[{name:'slot-'+key,efforts:['low']}]}));
    assert.equal(reported.identityVerified,false);
    const saved=s.api.save({...s.slot,roleKey:key,model:'slot-'+key,effort:'low',expectedCapabilityHash:reported.capabilityHash});
    assert.equal(saved.preference.status,'requested');
  }
  for(const key of roleKeys) assert.equal(s.api.view(key).preference.model,'slot-'+key);
  denied(()=>s.api.view('unknown-role'),'ROLE_INVALID');
  denied(()=>s.api.report({kind:'owner'},s.report()),'ROLE_ACTOR_REQUIRED');
  denied(()=>s.api.save({...s.choice(),owner:s.options.owner}),'ROLE_ARGUMENTS_INVALID');
  for(const patch of [{owner:'other'},{room:'other'}]) {
    const authority=createBindingAuthority(s.db,{...s.options,...patch});
    const api=s.create({...patch,authority});
    assert.equal(api.view(roleKey).preference,null);
    denied(()=>api.save(s.choice()),'ROLE_BINDING_STALE');
    denied(()=>api.report(actor,s.report()),'ROLE_BINDING_STALE');
    denied(()=>s.create(patch).view(roleKey),'ROLE_SCOPE_HOLD');
  }
});

test('only exact reported combinations, including an explicitly available default effort',t=>{
  const s=fixture(t);
  s.api.report(actor,s.report());
  for(const bad of [{model:'fixture-B',effort:null},{effort:'low'},{model:'unreported'},{model:'fixture-B',effort:'ultra'}]) {
    denied(()=>s.api.save(s.choice(bad)),'ROLE_OPTION_UNAVAILABLE');
  }
  for(const bad of [{model:null,effort:null},{effort:'default'},{effort:'invented'},{effort:undefined}]) {
    denied(()=>s.api.save(s.choice(bad)),'ROLE_CHOICE_INVALID');
  }
  const saved=s.api.save(s.choice({effort:null}));
  assert.equal(saved.preference.model,'fixture-A');
  assert.equal(saved.preference.effort,null);
  assert.equal(saved.preference.status,'requested');
  assert.deepEqual(s.create().view(roleKey).preference,saved.preference);
  const row=s.db.prepare('SELECT model,effort FROM local_role_preferences').get();
  assert.equal(row.model,'fixture-A');
  assert.equal(row.effort,null);
  assert.deepEqual(s.db.prepare('PRAGMA foreign_key_check').all(),[]);
});

test('bounded schema rejects unconfirmed, duplicate, extra and secret-shaped fields',t=>{
  const s=fixture(t);
  for(const patch of [{confirmed:false},{observedAt:'yesterday'},{sourceRef:'Bearer_test'},{sourceRef:'https://invalid.example'}])
    denied(()=>s.api.report(actor,s.report(patch)),'ROLE_REPORT_INVALID');
  for(const bad of [[],Array.from({length:101},(_,i)=>({name:'fixture-'+i,efforts:['low']}))])
    denied(()=>s.api.report(actor,s.report({models:bad})),'ROLE_MODELS_INVALID');
  for(const name of ['A'.repeat(101),'sk-synthetic','https://invalid.example','two words','secret\nfield','api_key:fake']) {
    denied(()=>s.api.report(actor,s.report({models:[{name,efforts:['high']}]})),'ROLE_MODEL_INVALID');
  }
  denied(()=>s.api.report(actor,s.report({models:[models[0],models[0]]})),'ROLE_MODEL_INVALID');
  for(const efforts of [[],[null,null],['high','high'],['xx'],[true]]) {
    denied(()=>s.api.report(actor,s.report({models:[{name:'synthetic',efforts}]})),'ROLE_EFFORTS_INVALID');
  }
  denied(()=>s.api.report(actor,s.report({nativeSetter:true})),'ROLE_ARGUMENTS_INVALID');
  denied(()=>s.api.report(actor,s.report({models:[{...models[0],privateData:'untrusted'}]})),'ROLE_ARGUMENTS_INVALID');
  assert.equal(s.api.view(roleKey).capabilityState,'unavailable');
});

test('duplicate reports never extend expiry or roll back a newer catalog; deterministic conflicts',t=>{
  const s=fixture(t);
  const x=s.report(), first=s.api.report(actor,x);
  s.time+=100;
  const replay=s.api.report(actor,{...x,models:[models[1],{...models[0],efforts:['ultra','high',null]}]});
  assert.equal(replay.duplicate,true);
  assert.equal(replay.expiresAt,first.expiresAt);
  assert.equal(replay.capabilityHash,first.capabilityHash);
  denied(()=>s.api.report(actor,{...x,models:[models[1]]}),'ROLE_REPORT_CONFLICT');
  denied(()=>s.api.report(actor,{...x,observedAt:s.iso()}),'ROLE_REPORT_CONFLICT');
  denied(()=>s.api.report(actor,s.report({observedAt:x.observedAt})),'ROLE_REPORT_OUT_OF_ORDER');
  const next=s.api.report(actor,s.report({models:[models[1]]}));
  assert.equal(s.api.report(actor,x).current,false);
  assert.equal(s.api.view(roleKey).capabilityHash,next.capabilityHash);
  denied(()=>s.api.report(actor,s.report({observedAt:s.iso(-10)})),'ROLE_REPORT_OUT_OF_ORDER');
});

test('owner retries, old capability hash, concurrent choice and removed option are explicit',t=>{
  const s=fixture(t);
  s.api.report(actor,s.report());
  const original=s.choice({expectedPreferenceHash:null});
  const one=s.api.save(original);
  const repeat=s.api.save(original);
  assert.equal(repeat.duplicate,true);
  assert.deepEqual(repeat.preference,one.preference);
  denied(()=>s.api.save({...original,effort:'ultra'}),'ROLE_PREFERENCE_CHANGED');
  s.time+=1;
  const next=s.api.report(actor,s.report({models:[models[1]]}));
  denied(()=>s.api.save(original),'ROLE_CAPABILITY_CHANGED');
  const unsupported=s.api.view(roleKey);
  assert.equal(unsupported.preference.model,original.model);
  assert.equal(unsupported.preference.status,'unsupported');
  assert.equal(unsupported.capabilityHash,next.capabilityHash);
  const two=s.api.save(s.choice({model:'fixture-B',effort:'low',expectedPreferenceHash:one.preference.preferenceHash}));
  assert.equal(two.preference.revision,2);
  assert.equal(two.preference.status,'requested');
  assert.notEqual(two.preference.preferenceHash,one.preference.preferenceHash);
});

test('one hour observation TTL, future skew and explicit fresh re-report',t=>{
  const s=fixture(t);
  denied(()=>s.api.report(actor,s.report({observedAt:s.iso(120001)})),'ROLE_REPORT_EXPIRED');
  denied(()=>s.api.report(actor,s.report({observedAt:s.iso(-3600000)})),'ROLE_REPORT_EXPIRED');
  const saved=s.select(), choice=s.choice();
  s.time+=3599999;
  assert.equal(s.api.view(roleKey).capabilityState,'reported');
  s.time+=1;
  const stale=s.api.view(roleKey);
  assert.equal(stale.capabilityState,'stale');
  assert.equal(stale.capabilityHash,null);
  assert.deepEqual(stale.models,[]);
  assert.equal(stale.preference.status,'stale');
  assert.equal(stale.preference.preferenceHash,saved.preference.preferenceHash);
  denied(()=>s.api.save(choice),'ROLE_REPORT_UNAVAILABLE');
  s.api.report(actor,s.report());
  assert.equal(s.api.view(roleKey).preference.status,'requested');
  denied(()=>s.api.save(choice),'ROLE_CAPABILITY_CHANGED');
});

test('binding hold, revocation and new epoch hide all previous preferences and catalogs',t=>{
  const s=fixture(t);
  s.select();
  const prior=s.choice(), priorReport=s.report();
  const hold=s.create({bindingStatus:()=>({bindingState:'hold'})});
  assert.equal(hold.snapshot(roleKey).preference,null);
  denied(()=>hold.report(actor,s.report()),'ROLE_BINDING_STALE');
  const unavailable=()=>{
    const v=s.api.view(roleKey);
    assert.equal(v.capabilityState,'unavailable');
    assert.equal(v.preference,null);
    assert.equal(v.capabilityHash,null);
    assert.deepEqual(v.models,[]);
    assert.doesNotMatch(JSON.stringify(v),/fixture-A|fixture-B/);
    denied(()=>s.api.save(prior),'ROLE_BINDING_STALE');
    denied(()=>s.api.report(actor,priorReport),'ROLE_BINDING_STALE');
  };
  s.authority.revoke();
  unavailable();
  s.pair(other);
  unavailable();
  denied(()=>s.api.report(actor,s.report()),'ROLE_ACTOR_REQUIRED');
  s.api.report(other,s.report());
  assert.equal(s.api.view(roleKey).preference,null);
  assert.notEqual(s.api.view(roleKey).capabilityHash,prior.expectedCapabilityHash);
  denied(()=>s.api.save({...prior,...s.slot}),'ROLE_CAPABILITY_CHANGED');
});

test('snapshot is read only, isolated, stable and contains no raw identity, source or catalog',t=>{
  const s=fixture(t);
  const event=s.report(), ack=s.api.report(actor,event);
  const saved=s.api.save(s.choice());
  s.db.exec('PRAGMA query_only=ON; BEGIN');
  const before=s.api.snapshot(roleKey);
  const view=s.api.view(roleKey);
  assert.equal(before.preference.preferenceHash,saved.preference.preferenceHash);
  assert.equal(before.models,undefined);
  assert.equal(before.identityVerified,false);
  assert.throws(()=>{before.preference.model='altered'},TypeError);
  assert.deepEqual(s.api.snapshot(roleKey),before);
  s.db.exec('ROLLBACK; PRAGMA query_only=OFF');
  for(const sensitive of [event.sourceRef,actor,s.options.owner,s.options.room]) {
    assert.ok(!JSON.stringify([view,before,ack,saved]).includes(sensitive));
  }
  s.api.save(s.choice({effort:'ultra'}));
  assert.equal(before.preference.effort,'high');
  assert.equal(s.api.snapshot(roleKey).preference.effort,'ultra');
  assert.equal(s.api.snapshot(roleKeys[2]).preference,null);
});

test('no hidden inference or task writes and no trusted values from a caller-supplied principal',t=>{
  const s=fixture(t);
  const initial=globalThis.fetch;
  let calls=0;
  globalThis.fetch=()=>{calls++;throw Error('unexpected network')};
  try {
    s.select();
    for(let n=0;n<5;n++) { s.api.view(roleKey); s.api.snapshot(roleKey); }
    denied(()=>s.api.save({...s.choice(),kind:'owner'}),'ROLE_ARGUMENTS_INVALID');
    denied(()=>s.api.report(actor,s.report({identityVerified:true})),'ROLE_ARGUMENTS_INVALID');
  } finally { globalThis.fetch=initial; }
  assert.equal(calls,0);
  for(const table of ['local_ai_requests','local_agent_requests','local_agent_request_works',
    'local_agent_request_receipts','role_work','tasks','task_chat_messages']) {
    assert.equal(s.db.prepare('SELECT COUNT(*) AS n FROM '+table).get().n,0);
  }
});

test('catalog and selection integrity mismatches are held without silently choosing another model',t=>{
  const s=fixture(t);
  s.select();
  s.db.exec('SAVEPOINT alter_catalog');
  s.db.prepare('UPDATE local_role_capabilities SET models_json=?').run(JSON.stringify([models[1]]));
  denied(()=>s.api.snapshot(roleKey),'ROLE_CATALOG_HOLD');
  s.db.exec('ROLLBACK TO alter_catalog; RELEASE alter_catalog');
  s.db.prepare('UPDATE local_role_preferences SET effort=?').run('low');
  denied(()=>s.api.view(roleKey),'ROLE_PREFERENCE_HOLD');
});

// Simulated agent dispatch evidence, actual current core intent and receipt
// functions. Chat uses the same intent path without a task projection.
for(const [label,selected,actual,expected] of [
  ['exact match','high',['fixture-A','high'],'matched'],
  ['other reported effort','high',['fixture-A','ultra'],'different'],
  ['other actual model','high',['other-actual','high'],'different'],
  ['missing evidence','high',null,'unconfirmed'],
  ['unknown actual effort','high',['fixture-A',null],'unconfirmed'],
  ['provider default requested',null,['fixture-A','high'],'unconfirmed']
]) test('core freezes requested selection independently of dispatch evidence — '+label,async t=>{
  const s=fixture(t);
  const requested=s.select(selected);
  const core=createAgentRequests(s.db,{...s.options,authority:s.authority,preferenceLookup:s.api.snapshot});
  const {workspaceId,bindingEpoch,conversationId}=core.context(roleKey);
  const requestId=randomUUID(), workId=randomUUID(), claimId=randomUUID();
  core.enqueue({requestId,workspaceId,bindingEpoch,conversationId,roleKey,kind:'chat',text:'Synthetic test'});
  const key={workspaceId,bindingEpoch,requestId,claimId};
  core.claim(actor,key);
  const packet={...key,workId,roleKey,purpose:'execute',executorKind:'local-agent',
    executorAlias:'synthetic',intentRef:randomUUID(),summary:'Synthetic intent'};
  const intent=core.intent(actor,packet);
  assert.equal(intent.work.preferenceStatus,'pending');
  assert.equal(intent.work.confirmedExecutionConfig,null);
  assert.equal(intent.work.requestedPreference.preferenceHash,requested.preference.preferenceHash);
  s.api.save(s.choice({model:'fixture-B',effort:'low'}));
  const replay=core.intent(actor,packet);
  assert.equal(replay.dispatchAuthorized,false);
  assert.deepEqual(replay.work.requestedPreference,intent.work.requestedPreference);
  const executionConfig=actual?{source_kind:'confirmed_dispatch',confirmed:true,
    model_selection:'explicit',model_name:actual[0],reasoning_effort:actual[1]}:null;
  const receipt={...key,workId,receiptId:randomUUID(),phase:'dispatched',executionRef:randomUUID(),
    sourceRef:randomUUID(),observedAt:s.iso(),confirmed:true,summary:'Synthetic dispatch',
    message:'Synthetic dispatch',...(actual?{executionConfig}:{})};
  const out=await core.workReceipt(actor,receipt,()=>assert.fail('no task projection for chat'));
  assert.equal(out.receiptState,'applied');
  const w=out.request.works[0];
  assert.equal(w.preferenceStatus,expected);
  assert.equal(w.requestedPreference.model,'fixture-A');
  assert.equal(w.requestedPreference.effort,selected);
  assert.deepEqual(w.confirmedExecutionConfig,executionConfig);
  assert.equal(s.api.view(roleKey).preference.model,'fixture-B');
});
