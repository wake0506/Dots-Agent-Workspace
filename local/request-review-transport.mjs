// Public local-source transport descriptors only. Owner decision stays in
// authenticated same-origin UI route, never an agent bridge tool.
const st={type:'string'},n={type:'integer',minimum:1},base={workspaceId:st,bindingEpoch:st,requestId:st,claimId:st};
const fields=Object.keys(base),schema=(more,required,optional=[])=>({type:'object',properties:{...base,...more},required:[...fields,...required],additionalProperties:false});
export const localReviewTools=[
 {name:'bridge_submit_local_report',description:'Record the exact already-applied completed local task work receipt as a deliverable. Source stays local; no artificial ChatGPT message or approval. Revisions link a real revised work receipt.',inputSchema:schema({workId:st,receiptId:st,revision:n,title:st,summary:st,body:st,previousReviewId:st},['workId','receiptId','revision','title','summary','body'])},
 {name:'bridge_request_local_review',description:'Ask local owner to review the exact actual report hash/revision. This neither makes the decision nor authorizes native action.',inputSchema:schema({reportId:st,revision:n,expectedContentHash:st,title:st,decision:st,scope:st,expiresAt:st},['reportId','revision','expectedContentHash','title','decision','scope'])},
 {name:'bridge_read_local_review_decision',description:'Read only own exact local review decision receipt. Does not approve native/regulated/external work or submit a decision.',inputSchema:schema({reviewId:st},['reviewId'])}
];
export function localEvidenceQuery(u,kind){
 const allowed=new Set(['task_id','role_key','request_id','limit','cursor',...(kind==='report'?['after_sequence']:['status'])]),out={kind};
 for(const [k,v] of u.searchParams){
  if(!allowed.has(k)||Object.hasOwn(out,k))throw Object.assign(Error('INVALID_FILTER'),{code:'INVALID_FILTER',status:400});
  if(['limit','cursor','after_sequence'].includes(k)){
   if(!/^\d{1,15}$/.test(v)||!Number.isSafeInteger(Number(v)))throw Object.assign(Error('INVALID_FILTER'),{code:'INVALID_FILTER',status:400});
   out[k]=Number(v)
  }else out[k]=v
 }
 return out
}
