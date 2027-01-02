// Separate from task/agent Chat. Only user text explicitly submitted through
// the current account profile; no implicit project data, conversation history,
// native Dot instructions, or background model requests.
const id=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const profileOk=x=>typeof x==='string'&&/^[A-Za-z0-9_.-]{1,120}$/.test(x);
const now=()=>new Date().toISOString();
const rows=(db,profile)=>db.prepare('SELECT request_id AS requestId,user_text AS userText,status,assistant_text AS assistantText,model,provider_request_id AS providerRequestId,provider_response_id AS responseId,created_at AS createdAt,completed_at AS completedAt FROM local_ai_requests WHERE profile_id=? ORDER BY created_at DESC,request_id DESC LIMIT 100').all(profile).reverse();
export function createAiChat(db,connector){
 // A persisted in-flight request may already have been charged. No silent replay.
 db.exec("UPDATE local_ai_requests SET status='unknown',error_code='INTERRUPTED' WHERE status='pending'");
 const view=async()=>{
  let a;try{a=await connector?.status?.()}catch{}
  const allowed=typeof connector?.sendText==='function'&&a?.state==='authorized'&&a.planUsageEnabled===true&&profileOk(a.profileId)&&!!db.prepare('SELECT 1 FROM local_plan_usage_intro WHERE profile_id=?').get(a.profileId);
  return {allowed,profileId:allowed?a.profileId:null,messages:allowed?rows(db,a.profileId):[]}
 };
 async function send(value){
  const v=await view();
  if(!v.allowed||value?.profileId!==v.profileId)return {http:403,value:{error:'ACCOUNT_AUTH_REQUIRED',...v}};
  if(!value||Object.keys(value).sort().join(',')!=='profileId,requestId,text'||typeof value.requestId!=='string'||!id.test(value.requestId)||
    typeof value.text!=='string'||!value.text.trim()||value.text.length>8000||Buffer.byteLength(value.text,'utf8')>16000)return {http:400,value:{error:'INVALID_REQUEST'}};
  const {requestId,profileId,text}=value;
  const old=db.prepare('SELECT profile_id,user_text FROM local_ai_requests WHERE request_id=?').get(requestId);
  if(old){
   if(old.profile_id!==profileId||old.user_text!==text)return {http:409,value:{error:'REQUEST_ID_CONFLICT'}};
   return {http:200,value:{...v,requestId}};
  }
  if(db.prepare("SELECT 1 FROM local_ai_requests WHERE status='pending' LIMIT 1").get())return {http:409,value:{error:'ANOTHER_REQUEST_PENDING',...v}};
  // synchronous INSERT before the first outbound request. Single workspace lease
  // and exact primary key jointly protect against duplicate submissions.
  db.prepare("INSERT INTO local_ai_requests(request_id,profile_id,user_text,status,created_at) VALUES(?,?,?,'pending',?)").run(requestId,profileId,text,now());
  let result;try{result=await connector.sendText({text,clientRequestId:requestId,profileId,userApproved:true})}catch{}
  const completed=result?.provider==='siwc'&&result?.state==='completed'&&result.submission==='attempted'&&result.requestId===requestId&&typeof result.text==='string'&&result.text.trim()&&result.text.length<=200000;
  const failed=!completed&&result?.requestId===requestId&&result.submission==='not_started';
  const status=completed?'completed':failed?'failed':'unknown';
  const model=typeof result?.model==='string'&&result.model.length<=120&&!/[\x00-\x1f\x7f]/.test(result.model)?result.model:null;
  const code=typeof result?.errCode==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(result.errCode)?result.errCode:'UNCONFIRMED';
  const receipt=x=>typeof x==='string'&&/^[A-Za-z0-9_.:-]{1,160}$/.test(x)?x:null;
 db.prepare("UPDATE local_ai_requests SET status=?,assistant_text=?,model=?,completed_at=?,error_code=?,provider_request_id=?,provider_response_id=? WHERE request_id=? AND profile_id=? AND status='pending'").run(status,completed?result.text:null,model,now(),completed?null:code,receipt(result?.providerRequestId),receipt(result?.responseId),requestId,profileId);
  return {http:200,value:{...await view(),requestId}};
 }
 return {view,send};
}
