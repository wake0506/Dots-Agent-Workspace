/* Separate explicit SIWC-provider text requests. A visible history is not
 * conversation context: the backend sends each submitted text independently. */
const STATES=Object.freeze({pending:'等待实际回复',completed:'已收到回复',failed:'发送失败或已明确终止',unknown:'结果未核验'});
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const isDate=x=>typeof x==='string'&&x.length<80&&!Number.isNaN(Date.parse(x));
export function validAIText(text){return typeof text==='string'&&!!text.trim()&&text.length<=8000&&new TextEncoder().encode(text).length<=16000;}
export function parseAIChat(v){
 if(!plain(v)||typeof v.allowed!=='boolean'||!Array.isArray(v.messages)||v.messages.length>100)throw Error('invalid direct chat');
 if(!v.allowed){if(v.profileId!==null||v.messages.length)throw Error('invalid inactive profile');return {allowed:false,profileId:null,messages:[]};}
 if(typeof v.profileId!=='string'||!v.profileId||v.profileId.length>128)throw Error('invalid profile');
 const seen=new Set();
 const messages=v.messages.map(m=>{
  if(!plain(m)||!uuid(m.requestId)||seen.has(m.requestId)||!validAIText(m.userText)||!Object.hasOwn(STATES,m.status)||!isDate(m.createdAt))throw Error('invalid message');
  seen.add(m.requestId);
  if(m.status==='completed'&&(typeof m.assistantText!=='string'||!m.assistantText.trim()||m.assistantText.length>250000))throw Error('missing actual reply');
  return {requestId:m.requestId,userText:m.userText,status:m.status,assistantText:m.status==='completed'?m.assistantText:null,createdAt:m.createdAt,completedAt:isDate(m.completedAt)?m.completedAt:null,model:typeof m.model==='string'&&m.model.length<=120?m.model:null};
 });
 return {allowed:true,profileId:v.profileId,messages,requestId:uuid(v.requestId)?v.requestId:null};
}
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id),dialog=$('dawAIChatDialog'),open=$('dawOpenAIChat');
 if(dialog&&open){
  const history=$('dawAIChatHistory'),input=$('dawAIChatInput'),send=$('dawAIChatSend'),refreshButton=$('dawAIChatRefresh'),forget=$('dawAIChatForget'),feedback=$('dawAIChatFeedback');
  let state=null,uncertain=null,busy=false,reading=false,epoch=0,controller=null,poll=null,closed=false,recordKey='',lastProfile=null;
  const e=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
  const setFeedback=value=>feedback.textContent=value;
  function hasPending(){return !!state?.messages.some(m=>m.status==='pending');}
  function controls(){
   const ready=dialog.open&&state?.allowed===true&&!busy&&!reading&&!uncertain&&!hasPending();
   input.disabled=!ready;send.disabled=!ready||!validAIText(input.value);$('dawAIPlanNotice').hidden=state?.allowed!==true;
   refreshButton.disabled=busy||reading;
   forget.hidden=!(state?.allowed===true&&uncertain&&uncertain.profileId===state.profileId&&uncertain.reconciled===true&&!busy&&!reading);
  }
  function render(){
   const rows=state?.allowed?state.messages:[],key=JSON.stringify([state?.allowed,state?.profileId,rows]);
   if(key!==recordKey){
    const nearBottom=history.scrollHeight-history.clientHeight-history.scrollTop<80;recordKey=key;const f=document.createDocumentFragment();
    if(!rows.length){const n=e('p',null,state?.allowed?'暂无普通对话记录。':'尚未核验账户授权。');n.id='dawAIChatEmpty';f.append(n);}
    for(const m of rows){
     const item=e('section','daw-ai-message');item.append(e('div','daw-ai-user',m.userText));
     if(m.status==='completed')item.append(e('div','daw-ai-assistant',m.assistantText));
     const time=new Date(m.completedAt||m.createdAt).toLocaleString();const meta=e('small',null,STATES[m.status]+' · '+time+(m.model?' · '+m.model:''));meta.dataset.state=m.status;item.append(meta);f.append(item);
    }
    history.replaceChildren(f);if(nearBottom)history.scrollTop=history.scrollHeight;
   }
   controls();
  }
  function clearVisible(){state=null;recordKey='';render();}
  function apply(v){
   const next=parseAIChat(v);
   if(!next.allowed){state=next;input.value='';uncertain=null;lastProfile=null;setFeedback('此账户当前未获普通对话授权。');render();return;}
   if(lastProfile&&lastProfile!==next.profileId){input.value='';uncertain=null;}
   lastProfile=next.profileId;state=next;
   if(uncertain&&uncertain.profileId===next.profileId){
    const found=next.messages.find(x=>x.requestId===uncertain.requestId);
    if(found){uncertain=null;input.value='';setFeedback(found.status==='pending'?'请求已登记，等待实际回复。':'已读取该请求的实际状态。');}
    else{uncertain.reconciled=true;setFeedback('仍未找到本次请求的记录。可继续刷新，或结束等待；系统不会重新发送。');}
   }else if(hasPending())setFeedback('已有请求等待结果。');
   else setFeedback('');
   render();
  }
  async function json(opts,signal){const r=await fetch('/api/local/ai-chat',{...opts,credentials:'same-origin',referrerPolicy:'no-referrer',cache:'no-store',signal});if(!r.ok)throw Error('request unavailable');return r.json();}
  async function read(){
   if(!dialog.open||busy||reading)return;reading=true;controls();
   const mine=++epoch,ctrl=new AbortController();controller=ctrl;const timer=setTimeout(()=>ctrl.abort(),8000);
   try{const data=await json({},ctrl.signal);if(mine===epoch&&dialog.open)apply(data);}
   catch{if(mine===epoch&&dialog.open){clearVisible();setFeedback('普通对话状态读取失败，已隐藏旧记录。请刷新。');}}
   finally{clearTimeout(timer);if(controller===ctrl)controller=null;if(mine===epoch){reading=false;controls();}}
  }
  // A trusted activation of the real Send button is the only outbound path.
  $('dawAIChatForm').addEventListener('submit',ev=>ev.preventDefault());
  send.addEventListener('click',async ev=>{
   ev.preventDefault();
   const text=input.value.trim();
   if(!ev.isTrusted||!state?.allowed||busy||reading||uncertain||hasPending()||!validAIText(text)||!dialog.open)return;
   const requestId=crypto.randomUUID(),profileId=state.profileId;
   busy=true;uncertain={requestId,profileId,reconciled:false};controls();
   setFeedback('正在提交。本次请求不会自动重发。');
   const mine=++epoch,ctrl=new AbortController();controller=ctrl;const timer=setTimeout(()=>ctrl.abort(),120000);
   try{
    const result=await json({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requestId,profileId,text})},ctrl.signal);
    if(mine!==epoch||!dialog.open)return;
    const parsed=parseAIChat(result);if(!parsed.allowed||parsed.profileId!==profileId||parsed.requestId!==requestId||!parsed.messages.some(m=>m.requestId===requestId))throw Error('unverified receipt');
    input.value='';apply(parsed);
   }catch{if(mine===epoch&&dialog.open){clearVisible();setFeedback('提交结果未获确认。先刷新核对，系统不会重新发送。');}}
   finally{clearTimeout(timer);if(controller===ctrl)controller=null;if(mine===epoch){busy=false;controls();if(dialog.open)void read();}}
  });
  input.addEventListener('input',()=>{if(input.value&&!validAIText(input.value))setFeedback('消息最多 8000 字符且 UTF-8 不超过 16000 字节。');controls();});
  refreshButton.addEventListener('click',()=>void read());
  forget.addEventListener('click',()=>{if(uncertain?.reconciled===true&&state?.profileId===uncertain.profileId){uncertain=null;input.value='';setFeedback('已结束本次等待；没有重新发送。');controls();}});
  open.addEventListener('click',()=>{
   if(open.disabled||open.hidden||dialog.open)return;
   $('dawConnectionDialog').close();dialog.showModal();clearVisible();setFeedback('正在核验账户和读取本地历史…');void read();
   clearInterval(poll);poll=setInterval(()=>{if(dialog.open&&!document.hidden)void read();},5000);
  });
  dialog.addEventListener('close',()=>{
   ++epoch;controller?.abort();controller=null;busy=false;reading=false;clearInterval(poll);input.value='';clearVisible();setFeedback('');
   if(!closed&&!$('dawConnectionDialog').open)window.dispatchEvent(new Event('daw-open-connection'));
  });
  $('dawAIChatClose').addEventListener('click',()=>dialog.close());
  // A connection poll can invalidate an active ordinary-chat profile.
  new MutationObserver(()=>{if(dialog.open&&open.hidden){clearVisible();input.value='';setFeedback('账户连接状态已失效。请返回连接设置核验。');}}).observe(open,{attributes:true,attributeFilter:['hidden']});
  window.addEventListener('pagehide',ev=>{if(!ev.persisted){closed=true;++epoch;controller?.abort();clearInterval(poll);input.value='';uncertain=null;clearVisible();}},{once:true});
 }
}
