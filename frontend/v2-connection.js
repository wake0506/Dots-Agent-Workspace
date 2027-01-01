/* Renderer-only connection surface. Authentication and pairing are separate
 * backend protocols. This module never receives or saves account credentials. */
const accountLabels=Object.freeze({
 not_configured:'未登录',connecting:'等待登录完成',authorized:'身份已登录',plan_disabled:'身份已登录',
 needs_login:'需要重新登录',ineligible:'授权暂不可用',error:'授权暂不可用',unsupported:'不支持登录'
});
const dotLabels=Object.freeze({
 unpaired:'未配对',challenge_pending:'等待配对验证',paired:'本机桥接已验证',stale:'配对记录已过期',disconnected:'连接已断开',unsupported:'不支持连接'
});
const own=(o,k)=>Object.hasOwn(o,k);
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const date=x=>typeof x==='string'&&x.length<=64&&!Number.isNaN(Date.parse(x))?x:null;
export function parseConnection(value){
 const v=obj(value?.status)?value.status:value;
 if(!obj(v)||!obj(v.account)||!obj(v.dot)||!own(accountLabels,v.account.state)||!own(dotLabels,v.dot.state))throw Error('invalid connection response');
 const a=v.account,d=v.dot,profileId=typeof a.profileId==='string'&&/^[A-Za-z0-9_.-]{1,120}$/.test(a.profileId)?a.profileId:null;
 if(a.planUsageIntroNeeded===true&&!profileId)throw Error('missing plan acknowledgement profile');
 return {
  account:{state:a.state,profileId,canConnect:a.canConnect===true,checkedAt:date(a.checkedAt),planUsageEnabled:a.state==='authorized'&&a.planUsageEnabled===true,planUsageIntroNeeded:a.state==='authorized'&&a.planUsageEnabled===true&&a.planUsageIntroNeeded===true,executionVerified:a.state==='authorized'&&a.planUsageEnabled===true&&a.executionVerified===true},
  dot:{state:d.state,canPair:d.canPair===true,lastVerifiedAt:date(d.lastVerifiedAt),scope:d.scope==="confirmed_task_events_and_explicit_requests"?"explicit-requests":d.scope==="confirmed_task_events_only"?"confirmed-events":null,canWake:false}
 };
}
export function usageStatus(account){
 if(!account)return '待核验';
 if(account.planUsageEnabled)return '已启用';
 if(account.state==='authorized'||account.state==='plan_disabled')return '未启用';
 if(account.state==='ineligible'||account.state==='unsupported')return '不可用';
 return account.state==='not_configured'?'未授权':'待核验';
}
export function connectionSummary(c){
 if(!c)return {label:'连接状态待查询',tone:'unknown'};
 const {account:a,dot:d}=c;
 const aText=a.planUsageEnabled?'ChatGPT 套餐已启用':a.state==='authorized'||a.state==='plan_disabled'?'账号已登录 · 套餐未启用':accountLabels[a.state];
 const dotText=d.state==='paired'?'本机桥接已验证':d.state==='challenge_pending'?'等待 Dot 配对':dotLabels[d.state]==='未配对'?'Dot 未配对':dotLabels[d.state];
 return {label:aText+' · '+dotText,tone:a.planUsageEnabled&&d.state==='paired'?'verified':d.state==='challenge_pending'||a.state==='connecting'?'pending':'local'};
}
if(typeof document!=='undefined'){
 const byId=id=>document.getElementById(id),trigger=byId('dawConnectionOpen'),dialog=byId('dawConnectionDialog');
 if(trigger&&dialog){
  const nodes=Object.fromEntries(['dawConnectionSummary','dawAccountState','dawAccountNote','dawPlanState','dawPlanNote','dawPlanIntroDialog','dawPlanIntroGotIt','dawPlanIntroFeedback','dawAccountConnect','dawAccountDisconnect','dawOpenAIChat','dawDotState','dawDotNote','dawDotPair','dawDotUnpair','dawPairArea','dawPairInstruction','dawPairCopy','dawConnectionRefresh','dawConnectionFeedback','dawProfileDetails','dawProfileForm','dawProfileName','dawProfileWorkspace','dawProfileSave','dawProfileFeedback','dawProfileNeeded','dawConnectionClose'].map(k=>[k,byId(k)]));
  let connection=null,lastStatus=null,localState='checking',busy=false,generation=0,controller=null,pairingInstruction='',disposed=false,poll=null,profileBusy=false;
  const intro=nodes.dawPlanIntroDialog;
  const t=(key,value)=>{nodes[key].textContent=value;};
  const visible=(id,show)=>{nodes[id].hidden=!show;};
  const setAction=(id,show,enabled)=>{visible(id,show);nodes[id].disabled=!enabled;};
  const stamp=(value)=>value?new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(new Date(value)):'尚未核验';
  function applyLocalProfile(data,updateForm){
   if(!obj(data)||typeof data.displayName!=='string'||typeof data.workspaceName!=='string'||!data.displayName.trim()||!data.workspaceName.trim()||data.displayName.length>100||data.workspaceName.length>100)throw Error('invalid local profile');
   byId('installName').textContent=data.displayName;byId('installWorkspace').textContent=data.workspaceName;byId('installAvatar').textContent=Array.from(data.displayName).slice(0,2).join('');
   if(updateForm){nodes.dawProfileName.value=data.displayName;nodes.dawProfileWorkspace.value=data.workspaceName;}
   visible('dawProfileNeeded',data.needProfileSetup===true);
   if(data.needProfileSetup===true&&updateForm)nodes.dawProfileDetails.open=true;
  }
  function render(){
   const summary=connectionSummary(connection);
   t('dawConnectionSummary',localState==='offline'?'本地连接服务不可用':summary.label);
   trigger.dataset.connectionTone=localState==='offline'?'unknown':summary.tone;
   trigger.title=byId('installName').textContent+' / '+byId('installWorkspace').textContent+' · '+nodes.dawConnectionSummary.textContent;
   trigger.setAttribute('aria-label','打开账户与 Dot 连接设置：'+nodes.dawConnectionSummary.textContent);
   nodes.dawConnectionRefresh.disabled=busy;
   const a=connection?.account,d=connection?.dot;
   t('dawAccountState',a?accountLabels[a.state]:'状态未知');
   t('dawAccountNote',a?
    (a.state==='connecting'?'请在官方浏览器完成授权。':
     a.state==='ineligible'?'官方授权未通过，请检查账户设置。':
     '仅通过官方页面登录。')+' 最近核验：'+stamp(a.checkedAt):
    '登录状态待查询。');
   t('dawPlanState',usageStatus(a));
   t('dawPlanNote',a?.planUsageEnabled?
     (a.executionVerified?'已收到真实 AI 执行回执。':'用量已授权 · 执行待核验'):'符合官方授权的请求使用 ChatGPT 套餐或额度。');
   setAction('dawAccountConnect',!!a&&['not_configured','needs_login','ineligible','error','plan_disabled'].includes(a.state),!!a&&a.canConnect&&!busy);
   t('dawAccountConnect','Continue with ChatGPT');
   setAction('dawAccountDisconnect',!!a&&['authorized','plan_disabled','connecting'].includes(a.state),!!a&&!busy);
   setAction('dawOpenAIChat',!!a&&a.planUsageEnabled,!!a&&a.planUsageEnabled&&!a.planUsageIntroNeeded&&!busy);
   nodes.dawPlanIntroGotIt.disabled=busy;
   if(a?.planUsageIntroNeeded&&!intro.open&&!document.hidden&&!busy&&!document.querySelector('dialog[open]:not(#dawConnectionDialog)')){
    t('dawPlanIntroFeedback','');intro.showModal();
   }else if(!a?.planUsageIntroNeeded&&intro.open)intro.close();
   t('dawDotState',d?dotLabels[d.state]:'状态未知');
   t('dawDotNote',d?
     (d.state==='paired'?'本机桥接已验证，原生身份待核验。':
      d.state==='challenge_pending'?'将一次性配对指令发给获授权的代理。使用 Dot 时需允许访问本机。':
      '连接自己的 Dot 或获授权的本地代理。')+
      (d.scope==='explicit-requests'?' 范围：明确提交或重新授权的对话、任务及已确认协作事件。':d.scope==='confirmed-events'?' 范围：已确认协作事件。':' 桥接范围待核验。')+' 不自动启动原生 Dot 子代理。'+' 最近核验：'+stamp(d.lastVerifiedAt):
     '等待本地配对服务返回状态。');
   setAction('dawDotPair',!!d&&['unpaired','stale','disconnected','challenge_pending'].includes(d.state),!!d&&d.canPair&&!busy);
   setAction('dawDotUnpair',!!d&&['paired','challenge_pending','stale','disconnected'].includes(d.state),!!d&&!busy);
   if(!d||d.state!=='challenge_pending')pairingInstruction='';
   visible('dawPairArea',!!pairingInstruction&&d?.state==='challenge_pending');
   if(nodes.dawPairInstruction.value!==pairingInstruction)nodes.dawPairInstruction.value=pairingInstruction;
  }
  async function request(url,opts={},signal){
   const r=await fetch(url,{...opts,credentials:'same-origin',cache:'no-store',referrerPolicy:'no-referrer',signal});
   if(!r.ok)throw Error('request failed');return r.json();
  }
  function feedback(s){t('dawConnectionFeedback',s);}
  function ingest(value){
   connection=parseConnection(value);lastStatus=Date.now();localState='ready';
   if(typeof value.pairingInstruction==='string'&&value.pairingInstruction.length<=2000&&value.pairingInstruction.trim()&&connection.dot.state==='challenge_pending')pairingInstruction=value.pairingInstruction;
   render();
  }
  async function fetchStatus(){
   if(busy||disposed||document.hidden)return;
   if(lastStatus&&Date.now()-lastStatus>45000){connection=null;pairingInstruction='';render();}
   const epoch=++generation;controller?.abort();const ctrl=new AbortController();controller=ctrl;const timeout=setTimeout(()=>ctrl.abort(),6500);
   try{const result=await request('/api/local/connection',{},ctrl.signal);if(!disposed&&generation===epoch)ingest(result);}
   catch{if(!disposed&&generation===epoch){connection=null;localState='offline';pairingInstruction='';render();}}
   finally{clearTimeout(timeout);if(controller===ctrl)controller=null;}
  }
  async function perform(action){
   if(busy||disposed||!connection)return;
   if(action==='account.ackPlanUsage'&&(!connection.account.planUsageIntroNeeded||!connection.account.profileId))return;
   const body=action==='account.ackPlanUsage'?{action,profileId:connection.account.profileId}:{action};
   busy=true;++generation;controller?.abort();const ctrl=new AbortController();controller=ctrl;const timeout=setTimeout(()=>ctrl.abort(),12000);feedback('');render();
   try{
    const result=await request('/api/local/connection/action',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)},ctrl.signal);
    if(!disposed){ingest(result);if(action==='account.ackPlanUsage'&&connection?.account.planUsageIntroNeeded)t('dawPlanIntroFeedback','确认暂未保存，请重试。');feedback(action==='account.connect'&&connection.account.state==='connecting'?'请在官方浏览器中完成登录，然后返回本工作台。':action==='dot.pair'&&connection.dot.state==='challenge_pending'?'配对验证完成后状态会自动刷新。':'已读取最新连接状态。');}
   }catch{if(!disposed){if(action==='account.ackPlanUsage')t('dawPlanIntroFeedback','确认保存失败，请重试。');else {connection=null;pairingInstruction='';localState='offline';feedback('本次操作未核验成功。请刷新连接状态，不要重复提交。');}}}
   finally{clearTimeout(timeout);if(controller===ctrl)controller=null;busy=false;render();if(!disposed)void fetchStatus();}
  }
  async function loadProfile(){
   t('dawProfileFeedback','');const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),6500);
   try{applyLocalProfile(await request('/api/local/profile',{},ctrl.signal),true);}
   catch{t('dawProfileFeedback','本地资料暂不可读取。');}
   finally{clearTimeout(timeout);}
  }
  nodes.dawProfileForm.addEventListener('submit',async e=>{
   e.preventDefault();if(profileBusy||disposed)return;
   const displayName=nodes.dawProfileName.value.trim(),workspaceName=nodes.dawProfileWorkspace.value.trim();
   if(!displayName||!workspaceName||displayName.length>100||workspaceName.length>100){t('dawProfileFeedback','请填写 1–100 字符的显示名称和工作区名称。');return;}
   profileBusy=true;nodes.dawProfileSave.disabled=true;t('dawProfileFeedback','正在保存本地信息…');
   const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),6500);
   try{applyLocalProfile(await request('/api/local/profile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({displayName,workspaceName})},ctrl.signal),true);t('dawProfileFeedback','已保存本地信息。');render();}
   catch{t('dawProfileFeedback','保存未获确认，请重新打开资料核对。');}
   finally{clearTimeout(timeout);profileBusy=false;nodes.dawProfileSave.disabled=false;}
  });
  const openConnection=()=>{if(!dialog.open){dialog.showModal();trigger.setAttribute('aria-expanded','true');void loadProfile();void fetchStatus();}};trigger.addEventListener('click',openConnection);window.addEventListener('daw-open-connection',openConnection);
  dialog.addEventListener('close',()=>{trigger.setAttribute('aria-expanded','false');});
  nodes.dawConnectionClose.addEventListener('click',()=>dialog.close());
  // Existing app's Escape/Tab rail handler must never capture keys inside the modal.
  document.addEventListener('keydown',e=>{if((dialog.open||intro.open||document.getElementById('dawAIChatDialog')?.open)&&['Escape','Tab'].includes(e.key))e.stopImmediatePropagation();},true);
  for(const [id,action] of [['dawAccountConnect','account.connect'],['dawAccountDisconnect','account.disconnect'],['dawDotPair','dot.pair'],['dawDotUnpair','dot.unpair']]) nodes[id].addEventListener('click',()=>void perform(action));
  nodes.dawPlanIntroGotIt.addEventListener('click',()=>void perform('account.ackPlanUsage'));intro.addEventListener('cancel',e=>{e.preventDefault();if(!busy)void perform('account.ackPlanUsage');});
  nodes.dawConnectionRefresh.addEventListener('click',()=>void fetchStatus());
  nodes.dawPairCopy.addEventListener('click',async()=>{if(!pairingInstruction)return;try{await navigator.clipboard.writeText(pairingInstruction);feedback('配对指令已复制。');}catch{nodes.dawPairInstruction.select();feedback('已选中配对指令，请手动复制。');}});
  window.addEventListener('focus',()=>void fetchStatus());document.addEventListener('visibilitychange',()=>{if(!document.hidden)void fetchStatus();});
  window.addEventListener('pagehide',e=>{if(!e.persisted){disposed=true;controller?.abort();clearInterval(poll);pairingInstruction='';}});window.addEventListener('pageshow',e=>{if(e.persisted)void fetchStatus();});
  render();void fetchStatus();poll=setInterval(()=>{if(document.hidden)return;if(lastStatus&&Date.now()-lastStatus>45000){connection=null;pairingInstruction='';render();}void fetchStatus();},10000);
 }
}
