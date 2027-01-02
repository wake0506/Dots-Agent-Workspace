// Local synthetic DB only. Real request, binding and work APIs, simulated
// executor text and projection acknowledgments. No real agent or provider.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createHash,randomUUID} from 'node:crypto';
import {readFileSync,readdirSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createLocalRequestReviews} from './request-reviews.mjs';
import {createAgentRequests} from './agent-requests.mjs';
import {createBindingAuthority} from './binding-authority.mjs';

const migrations=new URL('../drizzle/',import.meta.url);
const sql=readdirSync(migrations).filter(n=>n.endsWith('.sql')).sort()
  .map(n=>readFileSync(new URL(n,migrations),'utf8')).join('\n');
const actor='a'.repeat(64), stranger='b'.repeat(64);
const owner={kind:'owner',owner:'test-owner',room:'test-room'};
const decide=(q,decision='approve')=>({id:q.id,decision,expected_request_hash:q.request_hash,expected_revision:q.revision});
const sha=x=>createHash('sha256').update(x).digest('hex');
function throws(fn,code) {
  assert.throws(fn,e=>e.code===code && [400,403,404,409].includes(e.status));
}
async function fixture(t,disk=false) {
  const dir=disk?mkdtempSync(join(tmpdir(),'daw-review-test-')):null;
  const file=dir?join(dir,'synthetic.sqlite'):':memory:';
  const s={time:Date.parse('2026-01-01T00:00:00.000Z')};
  const options={owner:owner.owner,room:owner.room,clock:()=>s.time};
  const iso=()=>new Date(s.time).toISOString();
  s.service=overrides=>createLocalRequestReviews(s.db,{...options,
    lookupRequest:s.core.lookupRequest,lookupWork:s.core.lookupWork,
    authorizeClaim:s.core.authorizeClaim,...overrides});
  s.open=()=>{
    const fresh=!s.db;
    s.db?.close();
    s.db=new DatabaseSync(file);
    s.db.exec('PRAGMA foreign_keys=ON; BEGIN IMMEDIATE');
    s.db.exec(fresh?sql:readFileSync(new URL('0015_local_request_reviews.sql',migrations),'utf8'));
    s.db.exec('COMMIT');
    s.authority=createBindingAuthority(s.db,options);
    if(fresh) s.authority.confirm(s.authority.begin(actor).bindingEpoch,actor,iso());
    s.core=createAgentRequests(s.db,{...options,authority:s.authority});
    s.api=s.service();
  };
  t.after(()=>{s.db?.close();if(dir)rmSync(dir,{recursive:true,force:true});});
  s.open();
  const {workspaceId,bindingEpoch,conversationId,roleKey}=s.core.context('jarvis');
  const requestId=randomUUID();
  s.claim={workspaceId,bindingEpoch,requestId,claimId:randomUUID()};
  s.core.enqueue({workspaceId,bindingEpoch,conversationId,requestId,roleKey,kind:'task',
    text:'合成任务',projectId:'project-1'});
  s.core.claim(actor,s.claim);
  s.execute=async({revisesWorkId,role='banner',body='第一版\n交付 🧪'}={})=>{
    const workId=randomUUID(),executionRef=randomUUID();
    const intent={...s.claim,workId,roleKey:role,purpose:'execute',executorKind:'local-agent',
      executorAlias:'synthetic-agent',intentRef:randomUUID(),summary:'测试派发',
      ...(revisesWorkId?{revisesWorkId}:{})};
    s.core.intent(actor,intent);
    const emit=async(phase,message)=>{
      const receiptId=randomUUID();
      s.time+=100;
      const receipt={...s.claim,workId,phase,receiptId,executionRef,message,
        observedAt:iso(),confirmed:true,sourceRef:randomUUID(),summary:'合成回执'};
      const out=await s.core.workReceipt(actor,receipt,async event=>({items:[{
        id:'ts_'+sha(receiptId),status:'recorded',chat_receipt:{role_key:event.work.role_key,
        direction:event.chat_message.kind,body_sha256:sha(message)}}]}));
      assert.equal(out.receiptState,'applied');
      return receiptId;
    };
    const dispatch=await emit('dispatched','测试派发');
    const receiptId=await emit('completed',body);
    return {dispatch,report:{...s.claim,workId,receiptId,revision:1,title:'报告',summary:'测试摘要',body}};
  };
  Object.assign(s,await s.execute());
  s.review=(p,extra={})=>({...s.claim,reportId:p.id,revision:p.revision,expectedContentHash:p.content_hash,
    title:'确认测试结果',decision:'是否接受本次交付？',scope:'仅限此版本',...extra});
  s.start=()=>{
    const p=s.api.submitReport(actor,s.report).report;
    const q=s.api.requestReview(actor,s.review(p)).request;
    return {p,q};
  };
  return s;
}

test('actual core callbacks, rejected artifact, corrected work, approval and disk restart',async t=>{
  const s=await fixture(t,true), {p,q}=s.start();
  assert.equal(p.body,s.report.body);
  assert.equal(p.source_kind,'local_agent_receipt');
  assert.equal(q.source_kind,'local_agent_review');
  assert.equal(q.source_message_id,null);
  assert.equal(q.can_decide,true);
  const reject={...decide(q,'reject'),feedback:'修正第二行'};
  const no=s.api.decideReview(owner,reject);
  assert.equal(no.status,'rejected');
  assert.equal(s.api.readDecision(actor,{...s.claim,reviewId:q.id}).feedback,reject.feedback);
  const child=await s.execute({revisesWorkId:p.work_id,body:'第二版，已修订 ✅'});
  const revision={...child.report,revision:2,previousReviewId:q.id};
  const p2=s.api.submitReport(actor,revision).report;
  assert.equal(p2.lineage_id,p.id);
  assert.equal(p2.previous_review_id,q.id);
  const q2=s.api.requestReview(actor,s.review(p2)).request;
  throws(()=>s.api.decideReview(owner,{...decide(q2),expected_request_hash:q.request_hash}),'STALE_REQUEST');
  const yes=s.api.decideReview(owner,decide(q2));
  assert.notEqual(yes.receipt_id,no.receipt_id);
  s.open();
  assert.equal(s.api.decideReview(owner,reject).receipt_id,no.receipt_id);
  assert.deepEqual(s.api.read(owner,{kind:'review',id:q2.id}).request,yes.request);
  assert.deepEqual(s.api.read(owner,{kind:'report',id:p.id}).report,p);
  assert.equal(s.api.list(owner,{kind:'review',status:'rejected'}).requests[0].id,q.id);
  throws(()=>s.api.readDecision(actor,{...s.claim,reviewId:q2.id}),'CLAIM_INACTIVE');
  assert.deepEqual(s.db.prepare('PRAGMA foreign_key_check').all(),[]);
  assert.equal(s.db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
  for(const table of ['reports','review_requests']) {
    assert.equal(s.db.prepare('SELECT count(*) AS n FROM '+table).get().n,0);
  }
});

test('exact retries versus changed body, scope, decision, feedback or revision',async t=>{
  const s=await fixture(t), a=s.api, {p,q}=s.start();
  assert.equal(a.submitReport(actor,{...s.report}).duplicate,true);
  throws(()=>a.submitReport(actor,{...s.report,body:'changed'}),'REPORT_CONFLICT');
  assert.equal(a.requestReview(actor,s.review(p)).duplicate,true);
  throws(()=>a.requestReview(actor,s.review(p,{scope:'expanded'})),'REVIEW_CONFLICT');
  throws(()=>a.requestReview(actor,s.review(p,{expectedContentHash:'5'.repeat(64)})),'STALE_REPORT');
  throws(()=>a.decideReview(owner,{...decide(q),expected_revision:2}),'STALE_REQUEST');
  const result=a.decideReview(owner,decide(q));
  const again=a.decideReview(owner,decide(q));
  assert.equal(again.duplicate,true);
  assert.equal(again.receipt_id,result.receipt_id);
  throws(()=>a.decideReview(owner,decide(q,'reject')),'DECISION_CONFLICT');
  throws(()=>a.decideReview(owner,{...decide(q),feedback:'different'}),'DECISION_CONFLICT');
  assert.equal(a.list(owner,{kind:'report'}).reports.length,1);
  assert.equal(a.list(owner,{kind:'review'}).requests.length,1);
});

test('revision must reference exact rejected review and actual revision work, cannot skip or fork',async t=>{
  const s=await fixture(t), {p,q}=s.start();
  const next=async(revisesWorkId)=>{
    const {report}=await s.execute({revisesWorkId,body:'revision'});
    return {...report,revision:2,previousReviewId:q.id};
  };
  const child=await next(p.work_id);
  throws(()=>s.api.submitReport(actor,child),'INVALID_REVISION');
  s.api.decideReview(owner,decide(q,'reject'));
  const unrelated=await next();
  throws(()=>s.api.submitReport(actor,unrelated),'REVISION_WORK_MISMATCH');
  throws(()=>s.api.submitReport(actor,{...child,revision:3}),'INVALID_REVISION');
  const p2=s.api.submitReport(actor,child).report;
  const fork=await next(p.work_id);
  throws(()=>s.api.submitReport(actor,fork),'REVISION_CONFLICT');
  const q2=s.api.requestReview(actor,s.review(p2)).request;
  s.api.decideReview(owner,decide(q2));
  const late=await next(p2.work_id);
  throws(()=>s.api.submitReport(actor,{...late,revision:3,previousReviewId:q2.id}),'INVALID_REVISION');
});

test('owner-only history/decisions, independent workspace and actor scope',async t=>{
  const s=await fixture(t), a=s.api,{q}=s.start();
  for (const who of [actor,{},null,{...owner,room:'other'},{...owner,owner:'other'}]) {
    throws(()=>a.list(who,{kind:'report'}),'OWNER_REQUIRED');
    throws(()=>a.read(who,{kind:'review',id:q.id}),'OWNER_REQUIRED');
    throws(()=>a.decideReview(who,decide(q)),'OWNER_REQUIRED');
  }
  const read=(who,patch={})=>a.readDecision(who,{...s.claim,...patch,reviewId:q.id});
  throws(()=>read(stranger),'CLAIM_DENIED');
  throws(()=>read(actor,{bindingEpoch:1}),'CLAIM_REQUIRED');
  throws(()=>read(actor,{workspaceId:'ws_'+'5'.repeat(48)}),'CLAIM_DENIED');
  for(const k of ['requestId','claimId','bindingEpoch']) throws(()=>read(actor,{[k]:randomUUID()}),'CLAIM_DENIED');
  for (const swap of [{room:'other-room'},{owner:'other-owner'}]) {
    const b=s.service(swap), other={...owner,...swap};
    assert.deepEqual(b.list(other,{kind:'review'}).requests,[]);
    throws(()=>b.decideReview(other,decide(q)),'NOT_FOUND');
    throws(()=>b.submitReport(actor,s.report),'CLAIM_DENIED');
  }
  const response=read(actor);
  assert.equal(response.status,'pending');
  assert.equal(response.receipt_id,null);
  assert.doesNotMatch(JSON.stringify([response,a.list(owner,{kind:'report'}),q]),/claimant|claim_id|payload_hash|binding_epoch/);
});

test('missing, pending, dispatch-only, cross-work and altered evidence rejected',async t=>{
  const s=await fixture(t), {report}=s;
  const submit=patch=>s.api.submitReport(actor,{...report,...patch});
  throws(()=>submit({receiptId:s.dispatch}),'WORK_EVIDENCE_REQUIRED');
  throws(()=>submit({receiptId:randomUUID()}),'WORK_EVIDENCE_REQUIRED');
  throws(()=>submit({workId:randomUUID()}),'WORK_EVIDENCE_REQUIRED');
  throws(()=>submit({body:'fabricated'}),'REPORT_BODY_MISMATCH');
  throws(()=>s.service({authorizeClaim:async()=>true}).submitReport(actor,report),'CLAIM_DENIED');
  throws(()=>s.service({lookupRequest:()=>null}).submitReport(actor,report),'CLAIM_DENIED');
  throws(()=>s.service({lookupWork:()=>null}).submitReport(actor,report),'WORK_EVIDENCE_REQUIRED');
  const other=await s.execute();
  throws(()=>submit({receiptId:other.report.receiptId}),'WORK_EVIDENCE_REQUIRED');
  s.db.prepare("UPDATE local_agent_request_receipts SET state='pending' WHERE receipt_id=?").run(report.receiptId);
  throws(()=>submit({}),'WORK_EVIDENCE_REQUIRED');
  s.db.prepare("UPDATE local_agent_request_receipts SET state='applied',payload_sha256=? WHERE receipt_id=?")
    .run('8'.repeat(64),report.receiptId);
  throws(()=>submit({}),'WORK_EVIDENCE_REQUIRED');
  assert.equal(s.api.list(owner,{kind:'report'}).reports.length,0);
});

test('expired, revoked and replaced pairings cannot read scoped decisions or approve',async t=>{
  const s=await fixture(t), {q}=s.start();
  const check=code=>{
    assert.equal(s.api.read(owner,{kind:'review',id:q.id}).request.can_decide,false);
    throws(()=>s.api.decideReview(owner,decide(q)),code);
    throws(()=>s.api.readDecision(actor,{...s.claim,reviewId:q.id}),code);
    throws(()=>s.api.submitReport(actor,s.report),code);
  };
  s.time+=900000;
  check('CLAIM_INACTIVE');
  s.authority.revoke();
  check('CLAIM_DENIED');
  const epoch=s.authority.begin(stranger).bindingEpoch;
  s.authority.confirm(epoch,stranger,new Date(s.time).toISOString());
  check('CLAIM_DENIED');
  throws(()=>s.api.readDecision(stranger,{...s.claim,bindingEpoch:epoch,reviewId:q.id}),'CLAIM_DENIED');
  assert.equal(s.api.read(owner,{kind:'review',id:q.id}).request.receipt_id,null);
});

test('native authority, spoofed sources, extra fields and secret-shaped input denied',async t=>{
  const s=await fixture(t);
  const native=s.service({lookupWork:(...args)=>({...s.core.lookupWork(...args),requiresNativeApproval:true})});
  throws(()=>native.submitReport(actor,s.report),'NATIVE_APPROVAL_REQUIRED');
  throws(()=>s.api.submitReport(actor,{...s.report,source_message_id:'invented'}),'INVALID_ARGUMENTS');
  throws(()=>s.api.submitReport(actor,{...s.report,body:'Bearer synthetic-placeholder'}),'INVALID_REPORT');
  const {p,q}=s.start();
  throws(()=>s.api.requestReview(actor,s.review(p,{requires_native_approval:false})),'INVALID_ARGUMENTS');
  throws(()=>s.api.decideReview(owner,{...decide(q),decision_source:'verified_native_resolution'}),'INVALID_ARGUMENTS');
  throws(()=>native.decideReview(owner,decide(q)),'NATIVE_APPROVAL_REQUIRED');
  s.db.prepare("UPDATE local_request_reviews SET scope='changed' WHERE id=?").run(q.id);
  throws(()=>s.api.decideReview(owner,decide(q)),'STALE_REQUEST');
});

test('expiry boundary and read-only status filtering',async t=>{
  const s=await fixture(t);
  const p=s.api.submitReport(actor,s.report).report;
  const expiresAt=new Date(s.time+30_000).toISOString();
  const q=s.api.requestReview(actor,s.review(p,{expiresAt})).request;
  s.time+=30_000;
  const changes=()=>s.db.prepare('SELECT total_changes() AS n').get().n;
  const before=changes();
  assert.equal(s.api.list(owner,{kind:'review',status:'expired'}).requests[0].id,q.id);
  assert.equal(s.api.read(owner,{kind:'review',id:q.id}).request.status,'expired');
  assert.equal(changes(),before);
  assert.equal(s.api.readDecision(actor,{...s.claim,reviewId:q.id}).status,'expired');
  throws(()=>s.api.decideReview(owner,decide(q)),'REVIEW_EXPIRED');
});

test('independent stable feed cursors and summary projections',async t=>{
  const s=await fixture(t), {p}=s.start();
  const job=await s.execute({role:'reed'});
  const p2=s.api.submitReport(actor,job.report).report;
  s.api.requestReview(actor,s.review(p2));
  const page=s.api.list(owner,{kind:'report',limit:1});
  assert.equal(page.reports[0].id,p2.id);
  assert.equal(page.reports[0].body,undefined);
  assert.equal(s.api.list(owner,{kind:'report',cursor:page.next_cursor}).reports[0].id,p.id);
  assert.equal(s.api.list(owner,{kind:'report',after_sequence:p.sequence}).reports[0].id,p2.id);
  assert.equal(s.api.list(owner,{kind:'review',role_key:'reed'}).requests.length,1);
  assert.equal(s.api.list(owner,{kind:'review',task_id:'absent'}).requests.length,0);
  throws(()=>s.api.list(owner,{kind:'report',limit:51}),'INVALID_FILTER');
  throws(()=>s.api.list(owner,{kind:'report',cursor:1,after_sequence:1}),'INVALID_FILTER');
});

test('public request callback shape and minimal work fields are checked against the actual receipt',async t=>{
  const s=await fixture(t);
  const lookupRequest=id=>{
    const {requestId,taskId,kind,workspaceId,bindingEpoch,state}=s.core.lookupRequest(id);
    return {requestId,taskId,kind,workspaceId,bindingEpoch,state};
  };
  const lookupWork=(requestId,workId)=>{
    const {roleKey,state,executionRef}=s.core.lookupWork(requestId,workId,s.report.receiptId);
    return {workId,roleKey,state,executionRef};
  };
  const authorizeClaim=(who,key)=>{
    assert.equal(who,actor);
    assert.deepEqual(key,s.claim);
    return lookupRequest(key.requestId);
  };
  const a=s.service({lookupRequest,lookupWork,authorizeClaim});
  const p=a.submitReport(actor,s.report).report;
  const q=a.requestReview(actor,s.review(p)).request;
  const yes=a.decideReview(owner,decide(q));
  assert.equal(a.readDecision(actor,{...s.claim,reviewId:q.id}).receipt_id,yes.receipt_id);
  const wrong=s.service({authorizeClaim:()=>({...lookupRequest(s.claim.requestId),bindingEpoch:randomUUID()})});
  throws(()=>wrong.submitReport(actor,s.report),'CLAIM_DENIED');
  s.db.prepare("UPDATE local_request_reviews SET feedback='changed' WHERE id=?").run(q.id);
  throws(()=>a.readDecision(actor,{...s.claim,reviewId:q.id}),'DECISION_CONFLICT');
});

test('internal revisions before and between owner submissions retain the owner lineage',async t=>{
  const s=await fixture(t);
  const first=await s.execute({revisesWorkId:s.report.workId});
  const p=s.api.submitReport(actor,first.report).report;
  const q=s.api.requestReview(actor,s.review(p)).request;
  s.api.decideReview(owner,decide(q,'reject'));
  const draft=await s.execute({revisesWorkId:p.work_id});
  const final=await s.execute({revisesWorkId:draft.report.workId});
  throws(()=>s.api.submitReport(actor,final.report),'REVISION_REQUIRED');
  const p2=s.api.submitReport(actor,{...final.report,revision:2,previousReviewId:q.id}).report;
  assert.equal(p2.lineage_id,p.lineage_id);
});

const aggregate=(s,ids=[s.report.workId])=>({...s.claim,acceptedWorkIds:ids});
function blocked(fn,code) {
  assert.throws(fn,e=>e.status===409 && e.code===code && e.message===code);
}
test('aggregation checks all latest local decisions inside the caller transaction with no writes',async t=>{
  const s=await fixture(t);
  const gate=s.service({authorizeClaim:()=>assert.fail('no mutating authorization callback')});
  const a=aggregate(s);
  const ok={allowed:true};
  assert.deepEqual(gate.canAggregate(a),ok);
  const {p,q}=s.start();
  const second=await s.execute({role:'reed'});
  const p2=s.api.submitReport(actor,second.report).report;
  blocked(()=>gate.canAggregate(a),'LOCAL_REVIEW_REQUIRED');
  s.api.decideReview(owner,decide(q));
  assert.deepEqual(gate.canAggregate(a),ok); // standalone report without review
  const q2=s.api.requestReview(actor,s.review(p2)).request;
  const both=aggregate(s,[p.work_id,p2.work_id]);
  blocked(()=>gate.canAggregate(both),'LOCAL_REVIEW_REQUIRED');
  s.api.decideReview(owner,decide(q2));
  s.db.exec('PRAGMA query_only=ON; BEGIN');
  try {
    blocked(()=>gate.canAggregate(a),'LOCAL_REVIEW_WORK_NOT_ACCEPTED');
    blocked(()=>gate.canAggregate(aggregate(s,[p2.work_id])),'LOCAL_REVIEW_WORK_NOT_ACCEPTED');
    assert.deepEqual(gate.canAggregate(both),ok);
  } finally { s.db.exec('ROLLBACK; PRAGMA query_only=OFF'); }
});

test('rejected, unreviewed and pending successors block until approval for the exact accepted work',async t=>{
  const s=await fixture(t), {p,q}=s.start();
  s.api.decideReview(owner,decide(q,'reject'));
  blocked(()=>s.api.canAggregate(aggregate(s)),'LOCAL_REVIEW_REQUIRED');
  const job=await s.execute({revisesWorkId:p.work_id,body:'修订后重新审核'});
  const p2=s.api.submitReport(actor,{...job.report,revision:2,previousReviewId:q.id}).report;
  const args=aggregate(s,[p2.work_id]);
  blocked(()=>s.api.canAggregate(args),'LOCAL_REVIEW_REQUIRED');
  const q2=s.api.requestReview(actor,s.review(p2)).request;
  blocked(()=>s.api.canAggregate(args),'LOCAL_REVIEW_REQUIRED');
  s.api.decideReview(owner,decide(q2));
  blocked(()=>s.api.canAggregate(aggregate(s)),'LOCAL_REVIEW_WORK_NOT_ACCEPTED');
  assert.deepEqual(s.api.canAggregate(args),{allowed:true});
  s.db.prepare('UPDATE local_request_reviews SET receipt_id=? WHERE id=?').run('f'.repeat(64),q.id);
  blocked(()=>s.api.canAggregate(args),'LOCAL_REVIEW_EVIDENCE_HOLD');
});

test('expired review is not authority and an expired claim cannot aggregate even with approval',async t=>{
  const s=await fixture(t);
  const p=s.api.submitReport(actor,s.report).report;
  const q=s.api.requestReview(actor,s.review(p,{expiresAt:new Date(s.time+500).toISOString()})).request;
  s.time+=500;
  blocked(()=>s.api.canAggregate(aggregate(s)),'LOCAL_REVIEW_REQUIRED');
  const job=await s.execute({revisesWorkId:p.work_id});
  const revision=s.api.submitReport(actor,{...job.report,revision:2,previousReviewId:q.id}).report;
  const follow=s.api.requestReview(actor,s.review(revision)).request;
  s.api.decideReview(owner,decide(follow));
  const args=aggregate(s,[revision.work_id]);
  assert.deepEqual(s.api.canAggregate(args),{allowed:true});
  s.time+=900000;
  blocked(()=>s.api.canAggregate(args),'LOCAL_REVIEW_SCOPE_HOLD');
});

test('wrong workspace, claim, epoch, re-pairing or process restart do not restore aggregate rights',async t=>{
  const s=await fixture(t,true), {q}=s.start();
  s.api.decideReview(owner,decide(q));
  const args=aggregate(s);
  assert.deepEqual(s.api.canAggregate(args),{allowed:true});
  for(const patch of [{workspaceId:'ws_'+'9'.repeat(48)},{requestId:randomUUID()},
    {bindingEpoch:randomUUID()},{claimId:randomUUID()},{actor},{acceptedWorkIds:[s.report.workId,s.report.workId]}]) {
    blocked(()=>s.api.canAggregate({...args,...patch}),'LOCAL_REVIEW_SCOPE_HOLD');
  }
  for (const scope of [{owner:'other'},{room:'other'}]) {
    blocked(()=>s.service(scope).canAggregate(args),'LOCAL_REVIEW_SCOPE_HOLD');
  }
  s.open();
  blocked(()=>s.api.canAggregate(args),'LOCAL_REVIEW_SCOPE_HOLD');
  assert.equal(s.api.read(owner,{kind:'review',id:q.id}).request.status,'approved');
  const active=await fixture(t);
  const decision=active.start().q;
  active.api.decideReview(owner,decide(decision));
  active.authority.revoke();
  const epoch=active.authority.begin(actor).bindingEpoch;
  active.authority.confirm(epoch,actor,new Date(active.time).toISOString());
  blocked(()=>active.api.canAggregate(aggregate(active)),'LOCAL_REVIEW_SCOPE_HOLD');
  blocked(()=>active.api.canAggregate({...aggregate(active),bindingEpoch:epoch}),'LOCAL_REVIEW_SCOPE_HOLD');
});

test('aggregate rechecks exact report, work payload, review and decision hashes on every call',async t=>{
  const s=await fixture(t), {p,q}=s.start();
  s.api.decideReview(owner,decide(q));
  const run=()=>s.api.canAggregate(aggregate(s));
  for(const [table,column,id,value] of [
    ['local_request_reports','body',p.id,'changed'],
    ['local_request_reports','content_hash',p.id,'0'.repeat(64)],
    ['local_request_reports','lineage_id',p.id,'1'.repeat(64)],
    ['local_request_reports','evidence_hash',p.id,'2'.repeat(64)],
    ['local_request_reviews','request_hash',q.id,'3'.repeat(64)],
    ['local_request_reviews','receipt_id',q.id,'4'.repeat(64)],
    ['local_request_reviews','scope',q.id,'changed'],
    ['local_agent_request_receipts','payload_sha256',s.report.receiptId,'5'.repeat(64)],
    ['local_agent_request_works','execution_ref',p.work_id,'other']
  ]) {
    const key=table==='local_agent_request_receipts'?'receipt_id':table==='local_agent_request_works'?'work_id':'id';
    s.db.exec('SAVEPOINT tamper');
    try {
      assert.equal(s.db.prepare('UPDATE '+table+' SET '+column+'=? WHERE '+key+'=?').run(value,id).changes,1);
      blocked(run,'LOCAL_REVIEW_EVIDENCE_HOLD');
    } finally { s.db.exec('ROLLBACK TO tamper; RELEASE tamper'); }
    assert.deepEqual(run(),{allowed:true});
  }
});

test('review total_count respects filters before pagination, including empty pages',async t=>{
  const s=await fixture(t), {q}=s.start();
  const list=x=>s.api.list(owner,{kind:'review',...x});
  for(const role of ['reed','banner','peter']) {
    const job=await s.execute({role});
    const p=s.api.submitReport(actor,job.report).report;
    s.api.requestReview(actor,s.review(p,role==='peter'?{expiresAt:new Date(s.time+100).toISOString()}:{}));
  }
  s.time+=100;
  const filter={status:'pending',limit:1};
  const a=list(filter), b=list({...filter,cursor:a.next_cursor}), c=list({...filter,cursor:b.next_cursor});
  for(const page of [a,b,c]) {
    assert.equal(page.total_count,3);
    assert.equal(page.requests.length,1);
  }
  assert.equal(c.next_cursor,null);
  assert.equal(c.requests[0].id,q.id);
  assert.deepEqual(list({...filter,cursor:q.sequence}),{requests:[],next_cursor:null,total_count:3});
  assert.equal(list({status:'expired'}).total_count,1);
  assert.equal(list({role_key:'banner',limit:1}).total_count,2);
  assert.equal(list({role_key:'reed',status:'pending'}).total_count,1);
  assert.equal(list({task_id:q.task_id,request_id:s.claim.requestId}).total_count,4);
  assert.equal(list({task_id:'wrong'}).total_count,0);
  assert.equal(list({request_id:randomUUID()}).total_count,0);
  const other={...owner,room:'other'};
  assert.equal(s.service({room:other.room}).list(other,{kind:'review'}).total_count,0);
  s.api.decideReview(owner,decide(q));
  assert.equal(list(filter).total_count,2);
  assert.equal(list({status:'approved'}).total_count,1);
  assert.equal(list({status:'all'}).total_count,4);
});
