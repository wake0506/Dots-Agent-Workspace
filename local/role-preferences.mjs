// Preference is an owner request only. The server gates view/save with the
// owner session and CSRF checks. Only report is a bridge operation. Core
// captures snapshot in the intent transaction and owns dispatch receipts.
// No account access, model calls, native setters or environment discovery.
import {createHash} from 'node:crypto';
import {roleKeys} from './provider.mjs';

// Protocol vocabulary from worker/roles.js. Only reported pairs are selectable.
const efforts=[null,'none','minimal','low','medium','high','xhigh','max','ultra'];
const slot=['workspaceId','bindingEpoch','roleKey'];
const where='owner_id=? AND room_key=? AND workspace_id=? AND binding_epoch=? AND role_key=?';
const ttlMs=3600000, skew=120000;
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const hash=x=>typeof x==='string' && /^[a-f0-9]{64}$/.test(x);
const uuid=x=>typeof x==='string' && /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(x);
const utc=x=>typeof x==='string' && /^\d{4}-/.test(x) && Number.isFinite(Date.parse(x)) && new Date(x).toISOString()===x;
const secret=/(?:^|[.:_-])(?:sk-|ghp_|gho_|github_pat_|bearer[._:-]|password[._:-]|client[_-]?secret[._:-]|api[_-]?key[._:-]|access[_-]?token[._:-])|^eyJ[\w-]+\.[\w-]+\./i;
const ref=x=>typeof x==='string' && /^[A-Za-z0-9][A-Za-z0-9_.:~-]{0,119}$/.test(x) && !secret.test(x);
const model=x=>ref(x) && x.length<=100 && !x.includes('~');
const matches=(catalog,x)=>catalog.some(m=>m.name===x.model && m.efforts.includes(x.effort));
function check(ok,code,status=400) {
  if(!ok) throw Object.assign(new Error(code),{code,status});
}
function schema(x,required,optional=[]) {
  check(x && typeof x==='object' && Object.getPrototypeOf(x)===Object.prototype &&
    required.every(k=>Object.hasOwn(x,k)) &&
    Object.keys(x).every(k=>required.includes(k)||optional.includes(k)),'ROLE_ARGUMENTS_INVALID');
}
function normalizeModels(list) {
  check(Array.isArray(list) && list.length>0 && list.length<=100,'ROLE_MODELS_INVALID');
  const names=new Set();
  const result=Array.from(list,m=>{
    schema(m,['name','efforts']);
    check(model(m.name) && !names.has(m.name),'ROLE_MODEL_INVALID');
    names.add(m.name);
    check(Array.isArray(m.efforts) && m.efforts.length>0 && m.efforts.length<=efforts.length &&
      new Set(m.efforts).size===m.efforts.length && Array.from(m.efforts).every(e=>efforts.includes(e)),
      'ROLE_EFFORTS_INVALID');
    return {name:m.name,efforts:efforts.filter(e=>m.efforts.includes(e))};
  });
  return result.sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0);
}

export function createRolePreferences(db,{owner,room,authority,bindingStatus=()=>authority.snapshot(),clock=Date.now}) {
  check([owner,room].every(v=>typeof v==='string' && /^[A-Za-z0-9_-]{1,100}$/.test(v)) &&
    [clock,authority?.snapshot,authority?.authorized,bindingStatus].every(f=>typeof f==='function'),'ROLE_CONFIG_INVALID');
  const iso=ms=>new Date(ms).toISOString();
  const scope=x=>[owner,room,x.workspaceId,x.bindingEpoch,x.roleKey];
  const live=db.prepare('SELECT workspace_id,binding_epoch,state,token_sha256 FROM local_bridge_binding WHERE owner_id=? AND room_key=?');
  const latest=db.prepare('SELECT * FROM local_role_capabilities WHERE '+where+' ORDER BY observed_at DESC LIMIT 1');
  const reportBySource=db.prepare('SELECT * FROM local_role_capabilities WHERE '+where+' AND source_hash=?');
  const current=db.prepare('SELECT * FROM local_role_preferences WHERE '+where+' ORDER BY revision DESC LIMIT 1');

  function atomic(fn) {
    // Core may already own the transaction. No partial writes on exceptions.
    db.exec('SAVEPOINT role_selection');
    try {
      const out=fn();
      db.exec('RELEASE role_selection');
      return out;
    } catch(e) {
      db.exec('ROLLBACK TO role_selection; RELEASE role_selection');
      throw e;
    }
  }
  function binding(roleKey) {
    check(roleKeys.includes(roleKey),'ROLE_INVALID');
    const a=authority.snapshot(), b=live.get(owner,room);
    check(typeof a?.workspaceId==='string' && /^ws_[a-f0-9]{48}$/.test(a.workspaceId) &&
      uuid(a.bindingEpoch) && b?.workspace_id===a.workspaceId && b.binding_epoch===a.bindingEpoch,
      'ROLE_SCOPE_HOLD',409);
    const ctx={workspaceId:a.workspaceId,bindingEpoch:a.bindingEpoch,roleKey};
    if(b.state!=='paired'||a.bindingState!=='paired'||!hash(b.token_sha256)) return {ctx,paired:false};
    const current=bindingStatus();
    const paired=current?.bindingState==='paired' &&
      (current.workspaceId===undefined || current.workspaceId===ctx.workspaceId) &&
      (current.bindingEpoch===undefined || current.bindingEpoch===ctx.bindingEpoch);
    return {ctx,paired,actor:b.token_sha256};
  }
  function requireCurrent(x) {
    const b=binding(x.roleKey);
    check(b.paired && x.workspaceId===b.ctx.workspaceId && x.bindingEpoch===b.ctx.bindingEpoch,
      'ROLE_BINDING_STALE',409);
    return b;
  }
  const catalogHash=(key,source,observed,expires,models)=>sha(['role-cap-v1',...key,source,observed,expires,models]);
  const preferenceHash=(key,n,cap,name,effort,at)=>sha(['role-choice-v1',...key,n,cap,name,effort,at]);
  function catalog(key,row) {
    if(!row) return null;
    const models=normalizeModels(JSON.parse(row.models_json));
    check(utc(row.observed_at) && utc(row.expires_at) && hash(row.source_hash) &&
      row.capability_hash===catalogHash(key,row.source_hash,row.observed_at,row.expires_at,models),
      'ROLE_CATALOG_HOLD',409);
    return {models,observedAt:row.observed_at,expiresAt:row.expires_at,capabilityHash:row.capability_hash};
  }
  function choice(key,row) {
    if(!row) return null;
    check(utc(row.requested_at) && (model(row.model)&&efforts.includes(row.effort)) &&
      row.preference_hash===preferenceHash(key,row.revision,row.capability_hash,row.model,row.effort,row.requested_at),
      'ROLE_PREFERENCE_HOLD',409);
    return {revision:row.revision,preferenceHash:row.preference_hash,updatedAt:row.requested_at,
      model:row.model,effort:row.effort};
  }
  function read({ctx,paired},now) {
    const key=scope(ctx);
    const cap=paired?catalog(key,latest.get(...key)):null;
    const pref=paired?choice(key,current.get(...key)):null;
    const fresh=cap && Date.parse(cap.observedAt)<=now+skew && Date.parse(cap.expiresAt)>now;
    const capabilityState=!cap?'unavailable':fresh?'reported':'stale';
    const preference=pref?{...pref,status:!fresh?'stale':matches(cap.models,pref)?'requested':'unsupported'}:null;
    return {...ctx,capabilityState,sourceKind:cap?'root_reported':null,identityVerified:false,
      capabilityHash:fresh?cap.capabilityHash:null,observedAt:cap?.observedAt??null,expiresAt:cap?.expiresAt??null,
      models:fresh?cap.models:[],preference};
  }
  function view(roleKey) {
    return read(binding(roleKey),clock());
  }
  // Scope-only snapshot. Do not give the root a general preference reader.
  function snapshot(roleKey) {
    const {models,...value}=view(roleKey);
    if(value.preference) Object.freeze(value.preference);
    return Object.freeze(value);
  }

  function report(actor,x) {
    schema(x,[...slot,'sourceRef','observedAt','confirmed','models']);
    check(x.confirmed===true && ref(x.sourceRef) && utc(x.observedAt),'ROLE_REPORT_INVALID');
    const models=normalizeModels(x.models);
    return atomic(()=>{
      const b=requireCurrent(x);
      check(hash(actor) && actor===b.actor && authority.authorized(x.bindingEpoch,actor)===true,
        'ROLE_ACTOR_REQUIRED',403);
      const now=clock(), observed=Date.parse(x.observedAt);
      check(observed<=now+skew && observed+ttlMs>now,'ROLE_REPORT_EXPIRED',409);
      const key=scope(x), source=sha(['role-source',x.sourceRef]);
      const prior=reportBySource.get(...key,source);
      const expiresAt=prior?.expires_at??iso(observed+ttlMs);
      const capabilityHash=catalogHash(key,source,x.observedAt,expiresAt,models);
      const last=latest.get(...key);
      if(prior) {
        check(catalog(key,prior).capabilityHash===capabilityHash,'ROLE_REPORT_CONFLICT',409);
        check(Date.parse(expiresAt)>now,'ROLE_REPORT_EXPIRED',409);
      } else {
        check(!last||x.observedAt>last.observed_at,'ROLE_REPORT_OUT_OF_ORDER',409);
        db.prepare('INSERT INTO local_role_capabilities(owner_id,room_key,workspace_id,binding_epoch,role_key,source_hash,observed_at,expires_at,models_json,capability_hash) VALUES(?,?,?,?,?,?,?,?,?,?)')
          .run(...key,source,x.observedAt,expiresAt,JSON.stringify(models),capabilityHash);
      }
      return {...b.ctx,sourceKind:'root_reported',identityVerified:false,duplicate:!!prior,
        current:!prior||last.capability_hash===capabilityHash,capabilityHash,observedAt:x.observedAt,expiresAt};
    });
  }
  function save(x) {
    schema(x,[...slot,'model','effort','expectedCapabilityHash'],['expectedPreferenceHash']);
    check(hash(x.expectedCapabilityHash) && model(x.model) && efforts.includes(x.effort) &&
      (x.expectedPreferenceHash===null||x.expectedPreferenceHash===undefined||hash(x.expectedPreferenceHash)),
      'ROLE_CHOICE_INVALID');
    return atomic(()=>{
      const b=requireCurrent(x);
      const now=clock(), v=read(b,now);
      check(v.capabilityState==='reported','ROLE_REPORT_UNAVAILABLE',409);
      check(v.capabilityHash===x.expectedCapabilityHash,'ROLE_CAPABILITY_CHANGED',409);
      check(matches(v.models,x),'ROLE_OPTION_UNAVAILABLE',409);
      if(v.preference?.model===x.model && v.preference.effort===x.effort)
        return {...v,duplicate:true};
      if(Object.hasOwn(x,'expectedPreferenceHash'))
        check((v.preference?.preferenceHash??null)===x.expectedPreferenceHash,'ROLE_PREFERENCE_CHANGED',409);
      const key=scope(x), n=(v.preference?.revision??0)+1, at=iso(now);
      const digest=preferenceHash(key,n,v.capabilityHash,x.model,x.effort,at);
      db.prepare('INSERT INTO local_role_preferences(owner_id,room_key,workspace_id,binding_epoch,role_key,revision,capability_hash,model,effort,requested_at,preference_hash) VALUES(?,?,?,?,?,?,?,?,?,?,?)')
        .run(...key,n,v.capabilityHash,x.model,x.effort,at,digest);
      return {...read(b,now),duplicate:false};
    });
  }
  return {view,save,report,snapshot};
}
