// Synchronous node:sqlite service. Only the server constructs the principal:
// {kind:'owner',owner,room} after authenticating the local UI session, or the
// current bridge's claimant SHA-256 string. Never forward a body as principal.
// Supply lookupRequest, lookupWork and authorizeClaim directly from
// createAgentRequests. Local decisions record acceptance of the exact artifact
// only. No operation grants native authority, renews a lease or dispatches work.
import {createHash} from 'node:crypto';
import {roleKeys} from './provider.mjs';

function requireThat(ok, code, status=400) {
  if (!ok) throw Object.assign(new Error(code), {code,status});
}
const sha = fields => createHash('sha256').update(JSON.stringify(fields)).digest('hex');
const uuid = x => typeof x==='string' && /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(x);
const hash = x => typeof x==='string' && /^[a-f0-9]{64}$/.test(x);
const ref = x => typeof x==='string' && /^[a-zA-Z0-9_.:~-]{1,128}$/.test(x);
const positive = n => Number.isSafeInteger(n) && n>0;
const utc = x => typeof x==='string' && Number.isFinite(Date.parse(x)) && new Date(x).toISOString()===x;
const secret = /-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----|\b(?:sk-|ghp_|gho_|github_pat_)[\w-]{8,}|\bbearer\s+\S+|\b(?:password|api[_ -]?key|client[_-]?secret)\s*[:=]|[?&](?:X-Amz-Signature|X-Goog-Signature|access_token|signature|sig|token)=|sandbox:\//i;
const text = (x,max) => typeof x==='string' && x.trim() && Buffer.byteLength(x)<=max &&
  !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\uD800-\uDFFF]/u.test(x) && !secret.test(x);
function fields(x, required, optional=[]) {
  requireThat(x && Object.getPrototypeOf(x)===Object.prototype &&
    required.every(k=>Object.hasOwn(x,k)) &&
    Object.keys(x).every(k=>required.includes(k)||optional.includes(k)), 'INVALID_ARGUMENTS');
}
const claimFields=['workspaceId','requestId','claimId','bindingEpoch'];
const reportColumns='request_id,task_id,work_id,role_key,evidence_receipt_id,lineage_id,revision,previous_review_id,content_hash';
const feed = {
  report:'local_request_reports',
  review:'local_request_reviews'
};

export function createLocalRequestReviews(db,{owner,room,clock=Date.now,lookupRequest,lookupWork,authorizeClaim}) {
  requireThat(ref(owner)&&ref(room)&&[clock,lookupRequest,lookupWork,authorizeClaim].every(f=>typeof f==='function'),'INVALID_REVIEW_CONFIG');
  const scope=[owner,room];
  const now=()=>new Date(clock()).toISOString();
  function transaction(f) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result=f();
      db.exec('COMMIT');
      return result;
    } catch(e) {
      db.exec('ROLLBACK');
      throw e;
    }
  }
  function ownerOnly(principal) {
    requireThat(principal?.kind==='owner' && principal.owner===owner && principal.room===room,'OWNER_REQUIRED',403);
  }
  // lookupRequest/lookupWork expose public projections. Independently bind
  // their IDs to the scoped live lease and exact applied 0013 work receipt.
  // Owner reads skip authorizeClaim because core may expire leases on call.
  function claim(actor,x,checkAuthority=true) {
    requireThat(hash(actor)&&uuid(x.requestId)&&uuid(x.claimId)&&typeof x.workspaceId==='string' &&
      /^ws_[a-f0-9]{48}$/.test(x.workspaceId) && uuid(x.bindingEpoch),'CLAIM_REQUIRED',403);
    const key={workspaceId:x.workspaceId,requestId:x.requestId,claimId:x.claimId,bindingEpoch:x.bindingEpoch};
    const live=db.prepare(`SELECT r.task_id,r.state,r.lease_until,r.pending_receipt_id
      FROM local_agent_requests r JOIN local_bridge_binding b
      ON b.owner_id=r.owner_id AND b.room_key=r.room_key AND b.workspace_id=r.workspace_id
        AND b.binding_epoch=r.binding_epoch AND b.token_sha256=r.claimant_sha256
      WHERE r.owner_id=? AND r.room_key=? AND r.request_id=? AND r.claim_id=?
        AND r.workspace_id=? AND r.binding_epoch=? AND r.claimant_sha256=?
        AND r.kind='task' AND b.state='paired'`)
      .get(...scope,x.requestId,x.claimId,x.workspaceId,x.bindingEpoch,actor);
    requireThat(live,'CLAIM_DENIED',403);
    requireThat(['dispatched','working','awaiting_review'].includes(live.state) &&
      !live.pending_receipt_id && utc(live.lease_until) && Date.parse(live.lease_until)>clock(),'CLAIM_INACTIVE',409);
    const matches=r=>r?.kind==='task' && r.requestId===key.requestId && r.taskId===live.task_id &&
      r.workspaceId===key.workspaceId && r.bindingEpoch===key.bindingEpoch && r.state===live.state &&
      (!Object.hasOwn(r,'claimId') || r.claimId===key.claimId) &&
      (!Object.hasOwn(r,'claimantSha256') || r.claimantSha256===actor) &&
      (!Object.hasOwn(r,'owner') || r.owner===owner) && (!Object.hasOwn(r,'room') || r.room===room);
    const request=lookupRequest(key.requestId);
    requireThat(matches(request),'CLAIM_DENIED',403);
    if(checkAuthority) {
      const authorized=authorizeClaim(actor,key);
      // Both public-row and strict boolean callback forms require the exact
      // DB identity, task, lease and live binding verified above.
      requireThat(authorized===true || matches(authorized),'CLAIM_DENIED',403);
      requireThat(matches(lookupRequest(key.requestId)) && Date.parse(live.lease_until)>clock(),'CLAIM_INACTIVE',409);
    }
    return {...key,taskId:live.task_id};
  }
  function evidence(r,workId,receiptId) {
    const w=lookupWork(r.requestId,workId,receiptId);
    const receipt=db.prepare(`SELECT a.payload_json,a.payload_sha256,a.source_ref,
      w.role_key,w.execution_ref,w.revises_work_id,w.purpose FROM local_agent_request_receipts a
      JOIN local_agent_request_works w USING(owner_id,room_key,request_id,work_id)
      WHERE a.owner_id=? AND a.room_key=? AND a.request_id=? AND a.work_id=? AND a.receipt_id=?
        AND w.workspace_id=? AND w.binding_epoch=? AND w.state='completed'
        AND a.state='applied' AND a.applied_at IS NOT NULL AND a.event_id IS NOT NULL`)
      .get(...scope,r.requestId,workId,receiptId,r.workspaceId,r.bindingEpoch);
    const raw=receipt && JSON.parse(receipt.payload_json);
    requireThat(w && receipt && raw?.type==='work' && raw.phase==='completed' &&
      raw.confirmed===true && raw.workspaceId===r.workspaceId && raw.bindingEpoch===r.bindingEpoch &&
      raw.requestId===r.requestId && raw.claimId===r.claimId && raw.workId===workId &&
      raw.receiptId===receiptId && raw.sourceRef===receipt.source_ref &&
      w.workId===workId && w.state==='completed' && roleKeys.includes(w.roleKey) &&
      w.roleKey===receipt.role_key && w.executionRef && raw.executionRef===w.executionRef &&
      w.executionRef===receipt.execution_ref && sha(raw)===receipt.payload_sha256,
      'WORK_EVIDENCE_REQUIRED',409);
    if(Object.hasOwn(w,'receiptId')) {
      requireThat(w.owner===owner && w.room===room && w.workspaceId===r.workspaceId &&
        w.bindingEpoch===r.bindingEpoch && w.requestId===r.requestId && w.taskId===r.taskId &&
        w.claimId===r.claimId && w.receiptId===receiptId && w.receiptState==='applied' &&
        w.phase==='completed' && w.payloadHash===receipt.payload_sha256,'WORK_EVIDENCE_REQUIRED',409);
    }
    requireThat(!w.requiresNativeApproval && !raw.requiresNativeApproval,'NATIVE_APPROVAL_REQUIRED',409);
    return {roleKey:w.roleKey,payloadHash:receipt.payload_sha256,body:raw.message,
      revisesWorkId:receipt.revises_work_id,purpose:receipt.purpose};
  }
  function get(kind,id) {
    requireThat(typeof kind==='string'&&Object.hasOwn(feed,kind)&&hash(id),'INVALID_REFERENCE');
    return db.prepare('SELECT * FROM '+feed[kind]+' WHERE owner_id=? AND room_key=? AND id=?').get(...scope,id);
  }
  function find(kind,id) {
    const v=get(kind,id);
    requireThat(v,'NOT_FOUND',404);
    return v;
  }
  function bound(actor,x,p,checkAuthority=true) {
    requireThat(p.claimant_sha256===actor && p.request_id===x.requestId && p.workspace_id===x.workspaceId &&
      p.claim_id===x.claimId && p.binding_epoch===x.bindingEpoch,'CLAIM_DENIED',403);
    const r=claim(actor,x,checkAuthority);
    const w=evidence(r,p.work_id,p.evidence_receipt_id);
    requireThat(p.task_id===r.taskId && p.role_key===w.roleKey && p.evidence_hash===w.payloadHash &&
      p.body===w.body && p.content_hash===sha([p.id,p.task_id,p.claim_id,p.binding_epoch,p.work_id,
        p.role_key,p.evidence_hash,p.revision,p.previous_review_id,p.title,p.summary,p.body]),'EVIDENCE_CHANGED',409);
    return w;
  }
  const binding=p=>({workspaceId:p.workspace_id,requestId:p.request_id,claimId:p.claim_id,bindingEpoch:p.binding_epoch});
  function reportView(p,full=true) {
    const out={id:p.id,sequence:p.sequence,source_kind:p.source_kind,source_channel:'local',
      source_message_id:null,section_key:'whole',assignment_state:'assigned',title:p.title,
      summary:p.summary,stored_at:p.stored_at,verified_at:p.stored_at,delivered_at:p.stored_at,
      viewed_at:null,attachments_count:0};
    for(const k of reportColumns.split(',')) out[k]=p[k];
    return full ? {...out,body:p.body,attachments:[]} : out;
  }
  function checkReview(q,p) {
    requireThat(q.report_id===p.id && q.id===sha(['local_agent_review',...scope,p.id]) &&
      q.request_hash===sha([q.id,p.content_hash,p.revision,q.title,q.decision,q.scope,q.expires_at]),'STALE_REQUEST',409);
    if(q.status!=='pending') {
      requireThat(q.receipt_id===sha(['local_owner_decision',...scope,q.id,q.request_hash,
        p.revision,q.status,q.feedback]),'DECISION_CONFLICT',409);
    }
  }
  function status(q,at=now()) {
    return q.status==='pending' && q.expires_at && q.expires_at<=at ? 'expired' : q.status;
  }
  function reviewView(q,p,at=now()) {
    checkReview(q,p);
    const state=status(q,at);
    let canDecide=state==='pending';
    if(canDecide) {
      try { bound(p.claimant_sha256,binding(p),p,false); }
      catch { canDecide=false; }
    }
    return {id:q.id,sequence:q.sequence,source_kind:q.source_kind,source_channel:'local',
      source_message_id:null,source_request_id:p.request_id,task_id:p.task_id,role_key:p.role_key,
      work_id:p.work_id,report_id:p.id,content_hash:p.content_hash,revision:p.revision,
      lineage_id:p.lineage_id,previous_review_id:p.previous_review_id,title:q.title,
      decision:q.decision,scope:q.scope,requested_at:q.requested_at,expires_at:q.expires_at,
      verified_at:q.requested_at,stored_at:q.requested_at,requires_native_approval:false,
      request_hash:q.request_hash,status:state,can_decide:canDecide,decided_at:q.decided_at,
      decision_verified_at:q.decided_at,decision_source:q.receipt_id?'site_owner':null,
      decision_source_id:null,receipt_id:q.receipt_id,feedback:q.feedback};
  }
  function reportedAncestor(r,w) {
    // Internal QA may have revised work before the first owner report.
    // Follow the real work chain to its nearest already-reported ancestor.
    let ancestor=null, wid=w.revisesWorkId;
    const seen=new Set();
    while(wid) {
      requireThat(!seen.has(wid),'REVISION_WORK_MISMATCH',409);
      seen.add(wid);
      ancestor=db.prepare('SELECT id FROM local_request_reports WHERE owner_id=? AND room_key=? AND request_id=? AND work_id=?')
        .get(...scope,r.requestId,wid);
      if(ancestor) break;
      const priorWork=db.prepare('SELECT revises_work_id FROM local_agent_request_works WHERE owner_id=? AND room_key=? AND request_id=? AND work_id=? AND workspace_id=? AND binding_epoch=?')
        .get(...scope,r.requestId,wid,r.workspaceId,r.bindingEpoch);
      requireThat(priorWork,'REVISION_WORK_MISMATCH',409);
      wid=priorWork.revises_work_id;
    }
    return ancestor;
  }
  function submitReport(actor,x) {
    fields(x,[...claimFields,'workId','receiptId','revision','title','summary','body'],['previousReviewId']);
    const previous=x.previousReviewId??null;
    requireThat(uuid(x.workId)&&uuid(x.receiptId)&&positive(x.revision)&&
      (x.revision===1?previous===null:hash(previous))&&text(x.title,512)&&
      text(x.summary,1800)&&text(x.body,32768),'INVALID_REPORT');
    return transaction(()=>{
      const r=claim(actor,x), w=evidence(r,x.workId,x.receiptId);
      const id=sha(['local_agent_receipt',...scope,r.requestId,x.receiptId]);
      const contentHash=sha([id,r.taskId,x.claimId,x.bindingEpoch,x.workId,w.roleKey,
        w.payloadHash,x.revision,previous,x.title,x.summary,x.body]);
      const prior=get('report',id);
      if(prior) {
        bound(actor,x,prior);
        requireThat(prior.content_hash===contentHash,'REPORT_CONFLICT',409);
        return {duplicate:true,report:reportView(prior)};
      }
      let lineage=id;
      const existing=db.prepare('SELECT lineage_id FROM local_request_reports WHERE owner_id=? AND room_key=? AND request_id=? AND work_id=? LIMIT 1')
        .get(...scope,r.requestId,x.workId);
      const ancestor=reportedAncestor(r,w);
      if(previous) {
        const q=find('review',previous), parent=find('report',q.report_id);
        checkReview(q,parent);
        requireThat(['rejected','expired'].includes(status(q)) && parent.request_id===r.requestId &&
          parent.task_id===r.taskId && parent.claim_id===x.claimId &&
          parent.claimant_sha256===actor && parent.binding_epoch===x.bindingEpoch &&
          parent.revision+1===x.revision,'INVALID_REVISION',409);
        requireThat(ancestor?.id===parent.id,'REVISION_WORK_MISMATCH',409);
        lineage=parent.lineage_id;
        requireThat(!db.prepare('SELECT 1 FROM local_request_reports WHERE owner_id=? AND room_key=? AND previous_review_id=?')
          .get(...scope,previous),'REVISION_CONFLICT',409);
      }
      requireThat(previous || !ancestor,'REVISION_REQUIRED',409);
      requireThat(x.body===w.body,'REPORT_BODY_MISMATCH',409);
      requireThat(!existing || (previous && existing.lineage_id===lineage),'REVISION_REQUIRED',409);
      db.prepare("INSERT INTO local_request_reports(owner_id,room_key,id,request_id,task_id,work_id,role_key,evidence_receipt_id,evidence_hash,workspace_id,binding_epoch,claim_id,claimant_sha256,source_kind,lineage_id,revision,previous_review_id,title,summary,body,content_hash,stored_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,'local_agent_receipt',?,?,?,?,?,?,?,?)")
        .run(...scope,id,r.requestId,r.taskId,x.workId,w.roleKey,x.receiptId,w.payloadHash,
          x.workspaceId,x.bindingEpoch,x.claimId,actor,lineage,x.revision,previous,x.title,x.summary,x.body,contentHash,now());
      return {duplicate:false,report:reportView(find('report',id))};
    });
  }
  function requestReview(actor,x) {
    fields(x,[...claimFields,'reportId','revision','expectedContentHash','title','decision','scope'],['expiresAt']);
    const expiry=x.expiresAt??null;
    requireThat(hash(x.reportId)&&positive(x.revision)&&hash(x.expectedContentHash)&&
      text(x.title,512)&&text(x.decision,1800)&&text(x.scope,2500)&&(!expiry?expiry===null:utc(expiry)),'INVALID_REVIEW');
    return transaction(()=>{
      claim(actor,x,false);
      const p=find('report',x.reportId);
      bound(actor,x,p);
      requireThat(p.revision===x.revision && p.content_hash===x.expectedContentHash,'STALE_REPORT',409);
      const id=sha(['local_agent_review',...scope,p.id]);
      const h=sha([id,p.content_hash,x.revision,x.title,x.decision,x.scope,expiry]);
      const prior=get('review',id);
      if(prior) {
        requireThat(prior.request_hash===h,'REVIEW_CONFLICT',409);
        return {duplicate:true,request:reviewView(prior,p)};
      }
      const at=now();
      requireThat(!expiry || expiry>at,'REVIEW_EXPIRED',409);
      db.prepare("INSERT INTO local_request_reviews(owner_id,room_key,id,report_id,source_kind,title,decision,scope,requested_at,expires_at,request_hash) VALUES(?,?,?,?,'local_agent_review',?,?,?,?,?,?)")
        .run(...scope,id,p.id,x.title,x.decision,x.scope,at,expiry,h);
      return {duplicate:false,request:reviewView(find('review',id),p)};
    });
  }
  // Exact retries of a recorded owner decision only read its original receipt.
  // Nothing here grants external authority or changes a request/work state.
  function decideReview(principal,x) {
    ownerOnly(principal);
    fields(x,['id','decision','expected_request_hash','expected_revision'],['feedback']);
    const feedback=x.feedback??null;
    requireThat(['approve','reject'].includes(x.decision)&&hash(x.expected_request_hash)&&
      positive(x.expected_revision)&&(feedback===null||text(feedback,2500)),'INVALID_DECISION');
    return transaction(()=>{
      const q=find('review',x.id), p=find('report',q.report_id);
      requireThat(q.request_hash===x.expected_request_hash && p.revision===x.expected_revision,'STALE_REQUEST',409);
      checkReview(q,p);
      const result=x.decision==='approve'?'approved':'rejected';
      const receipt=sha(['local_owner_decision',...scope,q.id,q.request_hash,p.revision,result,feedback]);
      if(q.receipt_id) {
        requireThat(q.receipt_id===receipt && q.status===result,'DECISION_CONFLICT',409);
      } else {
        bound(p.claimant_sha256,binding(p),p);
        const at=now();
        requireThat(q.requested_at<=at && (!q.expires_at||at<q.expires_at),'REVIEW_EXPIRED',409);
        const change=db.prepare("UPDATE local_request_reviews SET status=?,decided_at=?,receipt_id=?,feedback=? WHERE owner_id=? AND room_key=? AND id=? AND request_hash=? AND status='pending'")
          .run(result,at,receipt,feedback,...scope,q.id,x.expected_request_hash);
        requireThat(change.changes===1,'DECISION_CONFLICT',409);
      }
      const request=reviewView(find('review',q.id),p);
      return {request,status:result,receipt_id:receipt,decided_at:request.decided_at,duplicate:!!q.receipt_id};
    });
  }
  function readDecision(actor,x) {
    fields(x,[...claimFields,'reviewId']);
    claim(actor,x,false);
    const q=find('review',x.reviewId), p=find('report',q.report_id);
    bound(actor,x,p);
    checkReview(q,p);
    return {id:q.id,request_id:p.request_id,work_id:p.work_id,report_id:p.id,revision:p.revision,
      request_hash:q.request_hash,status:status(q),receipt_id:q.receipt_id,decided_at:q.decided_at,
      feedback:q.feedback,requires_native_approval:false};
  }
  function read(principal,x) {
    ownerOnly(principal);
    fields(x,['kind','id']);
    const {kind,id}=x;
    const row=find(kind,id);
    return kind==='report'?{report:reportView(row)}:{request:reviewView(row,find('report',row.report_id))};
  }
  // Local sequences and cursors belong to this source only. Keep the legacy
  // ChatGPT feed and its cursor independent at the transport boundary.
  function list(principal,x) {
    ownerOnly(principal);
    fields(x,['kind'],['task_id','role_key','request_id','limit','cursor','after_sequence','status']);
    const {kind,limit=30,cursor,after_sequence:after}=x;
    const reports=kind==='report';
    const state=x.status??'all';
    requireThat((reports||kind==='review') && positive(limit)&&limit<=50 &&
      (cursor===undefined||positive(cursor)) &&
      (after===undefined || (reports&&cursor===undefined&&Number.isSafeInteger(after)&&after>=0)) &&
      (state==='all'||(!reports&&['pending','approved','rejected','expired'].includes(state))),'INVALID_FILTER');
    const from=reports?'local_request_reports p':
      'local_request_reviews q JOIN local_request_reports p ON p.owner_id=q.owner_id AND p.room_key=q.room_key AND p.id=q.report_id';
    const alias=reports?'p':'q';
    const filters=['p.owner_id=?','p.room_key=?'], params=[...scope];
    for(const k of ['task_id','role_key','request_id']) {
      if(x[k]===undefined) continue;
      requireThat(ref(x[k])&&(k!=='role_key'||roleKeys.includes(x[k])),'INVALID_FILTER');
      filters.push('p.'+k+'=?');
      params.push(x[k]);
    }
    const at=now();
    if(state!=='all') {
      filters.push("CASE WHEN q.status='pending' AND q.expires_at<=? THEN 'expired' ELSE q.status END=?");
      params.push(at,state);
    }
    if(!reports) {
      filters.push("q.source_kind='local_agent_review'","p.source_kind='local_agent_receipt'",
        'p.workspace_id=(SELECT b.workspace_id FROM local_bridge_binding b WHERE b.owner_id=p.owner_id AND b.room_key=p.room_key)');
      // Count and page share one filtered snapshot, including an empty last page.
      const data=db.prepare(`WITH filtered AS (
          SELECT q.* FROM ${from} WHERE ${filters.join(' AND ')}
        ), page AS (
          SELECT * FROM filtered ${cursor===undefined?'':'WHERE sequence<?'} ORDER BY sequence DESC LIMIT ?
        )
        SELECT page.*, counts.total_count FROM (SELECT COUNT(*) AS total_count FROM filtered) counts
        LEFT JOIN page ON 1=1 ORDER BY page.sequence DESC`)
        .all(...params,...(cursor===undefined?[]:[cursor]),limit+1);
      const page=data.slice(0,limit).filter(q=>q.id!==null);
      return {requests:page.map(q=>reviewView(q,find('report',q.report_id),at)),
        next_cursor:data.length>limit?page.at(-1).sequence:null,total_count:data[0].total_count};
    }
    const where=filters.join(' AND ');
    const meta=db.prepare('SELECT MAX(sequence) AS high,MAX(stored_at) AS synced FROM '+from+' WHERE '+where).get(...params);
    const incr=after!==undefined;
    if(incr||cursor!==undefined) {
      filters.push(alias+'.sequence'+(incr?'>?':'<?'));
      params.push(incr?after:cursor);
    }
    const rows=db.prepare('SELECT '+alias+'.* FROM '+from+' WHERE '+filters.join(' AND ')+
      ' ORDER BY '+alias+'.sequence '+(incr?'ASC':'DESC')+' LIMIT ?').all(...params,limit+1);
    const page=rows.slice(0,limit), more=rows.length>limit;
    const next_cursor=more&&!incr?page.at(-1).sequence:null;
    return {reports:page.map(p=>reportView(p,false)),next_cursor,
      next_after:incr?(more?page.at(-1).sequence:Math.max(after,meta.high??0)):null,
      has_more:more,last_sequence:meta.high??0,synced_at:meta.synced};
  }
  // Internal gate for a successful task aggregate. Run in the core's
  // admission transaction before reserving a pending aggregate receipt.
  // The caller authenticates the bridge. This check must never call the
  // mutating authorizeClaim callback or refresh an expired claim.
  function canAggregate(x) {
    let code='LOCAL_REVIEW_SCOPE_HOLD';
    try {
      fields(x,[...claimFields,'acceptedWorkIds']);
      const ids=x.acceptedWorkIds;
      requireThat(Array.isArray(ids) && ids.length>0 && ids.length<=64 &&
        ids.every(uuid) && new Set(ids).size===ids.length && uuid(x.requestId),code,409);
      const actor=db.prepare('SELECT claimant_sha256 FROM local_agent_requests WHERE owner_id=? AND room_key=? AND request_id=?')
        .get(...scope,x.requestId)?.claimant_sha256;
      const r=claim(actor,x,false);
      const accepted=new Set(ids);
      code='LOCAL_REVIEW_EVIDENCE_HOLD';
      // Include unreviewed successors. Filtering on approved reviews in SQL
      // would hide them and allow a superseded decision to authorize new work.
      const rows=db.prepare(`SELECT p.*, q.id AS review_id FROM local_request_reports p
        LEFT JOIN local_request_reviews q ON q.owner_id=p.owner_id AND q.room_key=p.room_key AND q.report_id=p.id
        WHERE p.owner_id=? AND p.room_key=? AND p.request_id=?
        ORDER BY p.lineage_id,p.revision`).all(...scope,r.requestId);
      const latest=new Map();
      for(const p of rows) {
        const prev=latest.get(p.lineage_id);
        // A standalone report with no review creates no approval obligation.
        if(!p.review_id && p.revision===1 && !p.previous_review_id && p.id===p.lineage_id) continue;
        requireThat(p.id===sha(['local_agent_receipt',...scope,r.requestId,p.evidence_receipt_id]) &&
          p.source_kind==='local_agent_receipt',code,409);
        if(!prev) {
          requireThat(p.revision===1 && p.id===p.lineage_id && p.previous_review_id===null,code,409);
        } else {
          requireThat(prev.q && ['rejected','expired'].includes(status(prev.q)) &&
            p.previous_review_id===prev.q.id && p.revision===prev.p.revision+1,code,409);
        }
        const w=bound(actor,x,p,false);
        if(prev) requireThat(reportedAncestor(r,w)?.id===prev.p.id,code,409);
        const q=p.review_id?find('review',p.review_id):null;
        if(q) {
          checkReview(q,p);
          requireThat(q.source_kind==='local_agent_review' && utc(q.requested_at) &&
            (!q.expires_at || (utc(q.expires_at) && q.expires_at>q.requested_at)) &&
            (q.status==='pending' || (utc(q.decided_at) && q.decided_at>=q.requested_at &&
              (!q.expires_at || q.decided_at<q.expires_at))),code,409);
        }
        latest.set(p.lineage_id,{p,q});
      }
      for(const {p,q} of latest.values()) {
        code='LOCAL_REVIEW_REQUIRED';
        requireThat(q?.status==='approved' && hash(q.receipt_id),code,409);
        code='LOCAL_REVIEW_WORK_NOT_ACCEPTED';
        requireThat(accepted.has(p.work_id),code,409);
      }
      return {allowed:true};
    } catch {
      // Never expose a foreign identifier, raw SQLite diagnostic or body.
      throw Object.assign(new Error(code),{code,status:409});
    }
  }
  return {submitReport,requestReview,list,read,decideReview,readDecision,canAggregate};
}
