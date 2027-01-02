const TASK_CHAT_AVATARS={"jarvis":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20160%20160%22%3E%3Crect%20width%3D%22160%22%20height%3D%22160%22%20fill%3D%22%23eef1f2%22%2F%3E%3Ccircle%20cx%3D%2280%22%20cy%3D%2258%22%20r%3D%2224%22%20fill%3D%22%236b7a82%22%2F%3E%3Cpath%20d%3D%22M35%20138q6-42%2045-42t45%2042%22%20fill%3D%22%236b7a82%22%2F%3E%3Ctext%20x%3D%22135%22%20y%3D%2224%22%20text-anchor%3D%22middle%22%20fill%3D%22%2344545c%22%20font-size%3D%2217%22%3EC%3C%2Ftext%3E%3C%2Fsvg%3E","captain":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20160%20160%22%3E%3Crect%20width%3D%22160%22%20height%3D%22160%22%20fill%3D%22%23eef1f2%22%2F%3E%3Ccircle%20cx%3D%2280%22%20cy%3D%2258%22%20r%3D%2224%22%20fill%3D%22%236b7a82%22%2F%3E%3Cpath%20d%3D%22M35%20138q6-42%2045-42t45%2042%22%20fill%3D%22%236b7a82%22%2F%3E%3Ctext%20x%3D%22135%22%20y%3D%2224%22%20text-anchor%3D%22middle%22%20fill%3D%22%2344545c%22%20font-size%3D%2217%22%3E1%3C%2Ftext%3E%3C%2Fsvg%3E","peter":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20160%20160%22%3E%3Crect%20width%3D%22160%22%20height%3D%22160%22%20fill%3D%22%23eef1f2%22%2F%3E%3Ccircle%20cx%3D%2280%22%20cy%3D%2258%22%20r%3D%2224%22%20fill%3D%22%236b7a82%22%2F%3E%3Cpath%20d%3D%22M35%20138q6-42%2045-42t45%2042%22%20fill%3D%22%236b7a82%22%2F%3E%3Ctext%20x%3D%22135%22%20y%3D%2224%22%20text-anchor%3D%22middle%22%20fill%3D%22%2344545c%22%20font-size%3D%2217%22%3E2%3C%2Ftext%3E%3C%2Fsvg%3E","banner":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20160%20160%22%3E%3Crect%20width%3D%22160%22%20height%3D%22160%22%20fill%3D%22%23eef1f2%22%2F%3E%3Ccircle%20cx%3D%2280%22%20cy%3D%2258%22%20r%3D%2224%22%20fill%3D%22%236b7a82%22%2F%3E%3Cpath%20d%3D%22M35%20138q6-42%2045-42t45%2042%22%20fill%3D%22%236b7a82%22%2F%3E%3Ctext%20x%3D%22135%22%20y%3D%2224%22%20text-anchor%3D%22middle%22%20fill%3D%22%2344545c%22%20font-size%3D%2217%22%3E3%3C%2Ftext%3E%3C%2Fsvg%3E","hawkeye":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20160%20160%22%3E%3Crect%20width%3D%22160%22%20height%3D%22160%22%20fill%3D%22%23eef1f2%22%2F%3E%3Ccircle%20cx%3D%2280%22%20cy%3D%2258%22%20r%3D%2224%22%20fill%3D%22%236b7a82%22%2F%3E%3Cpath%20d%3D%22M35%20138q6-42%2045-42t45%2042%22%20fill%3D%22%236b7a82%22%2F%3E%3Ctext%20x%3D%22135%22%20y%3D%2224%22%20text-anchor%3D%22middle%22%20fill%3D%22%2344545c%22%20font-size%3D%2217%22%3E4%3C%2Ftext%3E%3C%2Fsvg%3E","widow":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20160%20160%22%3E%3Crect%20width%3D%22160%22%20height%3D%22160%22%20fill%3D%22%23eef1f2%22%2F%3E%3Ccircle%20cx%3D%2280%22%20cy%3D%2258%22%20r%3D%2224%22%20fill%3D%22%236b7a82%22%2F%3E%3Cpath%20d%3D%22M35%20138q6-42%2045-42t45%2042%22%20fill%3D%22%236b7a82%22%2F%3E%3Ctext%20x%3D%22135%22%20y%3D%2224%22%20text-anchor%3D%22middle%22%20fill%3D%22%2344545c%22%20font-size%3D%2217%22%3E5%3C%2Ftext%3E%3C%2Fsvg%3E","reed":"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20160%20160%22%3E%3Crect%20width%3D%22160%22%20height%3D%22160%22%20fill%3D%22%23eef1f2%22%2F%3E%3Ccircle%20cx%3D%2280%22%20cy%3D%2258%22%20r%3D%2224%22%20fill%3D%22%236b7a82%22%2F%3E%3Cpath%20d%3D%22M35%20138q6-42%2045-42t45%2042%22%20fill%3D%22%236b7a82%22%2F%3E%3Ctext%20x%3D%22135%22%20y%3D%2224%22%20text-anchor%3D%22middle%22%20fill%3D%22%2344545c%22%20font-size%3D%2217%22%3E6%3C%2Ftext%3E%3C%2Fsvg%3E"};
/* Authorized task chat and work activity surfaces. No session/browser storage. */
const STARK_CHAT_ROLES=Object.freeze([["jarvis","Coordinator"],["captain","Agent 1"],["peter","Agent 2"],["banner","Agent 3"],["hawkeye","Agent 4"],["widow","Agent 5"],["reed","Agent 6"]].map(([id,name])=>[id,window.STARK_INSTALLATION?.roles?.[id]?.name||name]));
const STARK_PROJECTS=Object.freeze(Array.from({length:4},(_,i)=>["project-"+(i+1),window.STARK_INSTALLATION?.projects?.["project-"+(i+1)]||"Project "+(i+1)]));
const projectGroupsEnabled=()=>data.task_project_contract===1;
const projectTasks=id=>data.tasks.filter(t=>t.project_id===id).map(t=>[t.id,t.title]);
const STARK_CHAT_NAMES=new Map(STARK_CHAT_ROLES);
const STARK_CHAT_REFRESH=12000;
const taskChatEnabled=()=>document.documentElement.dataset.taskChat==='1';
const taskChatTime=Object.freeze({
 date:new Intl.DateTimeFormat('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Asia/Shanghai'}),
 clock:new Intl.DateTimeFormat('zh-CN',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Shanghai'})
});
const taskChatISO=v=>typeof v==='string'&&Number.isFinite(Date.parse(v));
const taskChatCmp=(a,b)=>Date.parse(a.observed_at)-Date.parse(b.observed_at)||(a.event_id<b.event_id?-1:a.event_id>b.event_id?1:0);
const taskChatBoundary=(utc,prev)=>{const date=!prev||taskChatTime.date.format(new Date(utc))!==taskChatTime.date.format(new Date(prev));return {date,clock:!prev||Date.parse(utc)-Date.parse(prev)>300000};};
const agentRequestStates=Object.freeze({awaiting_binding:'待绑定 · 未派发',queued:'已登记 · 未派发',claimed:'已领取 · 尚未派发',dispatch_intent:'派发意图 · 尚未确认',dispatched:'已派发',working:'执行中',completed:'已返回结果',failed:'未完成',hold:'暂停 · 待核验',converted:'已转为任务'});
const agentExecutorKinds=Object.freeze({'dot-root':'Dot 主代理','dot-child':'Dot 子代理','codex-thread':'Codex 对话','local-agent':'本机 Agent'});
const agentBindingStates=Object.freeze({unpaired:'未绑定',challenge_pending:'等待绑定',paired:'本机桥接已验证',revoked:'绑定已撤销',hold:'绑定待核验'});
const agentRequestUUID=x=>typeof x==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(x);
const agentRequestProject=x=>STARK_PROJECTS.some(([id])=>id===x);
const agentRequestTask=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x);
const agentWorkspace=x=>typeof x==='string'&&/^ws_[a-f0-9]{48}$/.test(x);
const agentConversation=x=>typeof x==='string'&&/^cv_[a-f0-9]{48}$/.test(x);
const agentTurn=x=>Number.isSafeInteger(x)&&x>=1;
const agentKind=x=>x==='chat'||x==='task';
const agentExecutorAlias=x=>typeof x==='string'&&/^[A-Za-z0-9._~:-]{1,120}$/.test(x);
const agentRequestError=x=>x==null||typeof x==='string'&&/^[A-Z0-9_-]{1,80}$/.test(x);
const agentRequestText=x=>typeof x==='string'&&!!x.trim()&&new TextEncoder().encode(x).length<=16384&&!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(x)&&!/[\uD800-\uDFFF]/u.test(x);
function agentContextReadback(c,role){
 if(!c||c.roleKey!==role||!STARK_CHAT_NAMES.has(role)||!agentWorkspace(c.workspaceId)||!agentRequestUUID(c.bindingEpoch)||!agentConversation(c.conversationId)||!agentTurn(c.nextTurn)||!Object.hasOwn(agentBindingStates,c.bindingState))throw Error('invalid context');
 return c;
}
function agentSameContext(a,b){
 return !!a&&!!b&&a.workspaceId===b.workspaceId&&a.bindingEpoch===b.bindingEpoch&&a.conversationId===b.conversationId;
}
const agentExecutorValid=(state,kind,alias,roleKey,requestKind)=>{
 const present=kind!=null||alias!=null;
 if(present&&(!Object.hasOwn(agentExecutorKinds,kind)||!agentExecutorAlias(alias)||requestKind==='chat'&&(kind==='dot-root'&&roleKey!=='jarvis'||kind==='dot-child'&&roleKey==='jarvis')))return false;
 if(['awaiting_binding','queued','claimed'].includes(state)&&present)return false;
 return !['dispatched','completed'].includes(state)||present;
};
function validAgentMessage(m,roleKey=m.role_key,preview=false){
 const f=[m.request_id,m.request_kind,m.request_state,m.conversation_id,m.request_turn,m.binding_epoch,m.request_workspace_id,m.executor_kind,m.executor_alias,m.request_error];
 if(f.every(x=>x==null))return true;
 if(!agentRequestUUID(m.request_id)||!agentKind(m.request_kind)||!Object.hasOwn(agentRequestStates,m.request_state)||!agentWorkspace(m.request_workspace_id)||!agentRequestUUID(m.binding_epoch)||!agentConversation(m.conversation_id)||!agentTurn(m.request_turn)||!agentExecutorValid(m.request_state,m.executor_kind,m.executor_alias,roleKey,m.request_kind)||!agentRequestError(m.request_error))return false;
 if(preview&&m.project_id===undefined&&m.task_id===undefined)return true;
 return m.request_kind==='chat'?m.task_id==null&&m.project_id==null:agentRequestProject(m.project_id)&&agentRequestTask(m.task_id);
}
function agentRequestReadback(value,payload){
 const r=value?.request;
 if(!r||r.requestId!==payload.requestId||r.roleKey!==payload.roleKey||r.kind!==payload.kind||!agentSameContext(r,payload)||r.text!==payload.text||!agentTurn(r.turn)||
    typeof r.title!=='string'||!Object.hasOwn(agentRequestStates,r.state)||!taskChatISO(r.createdAt)||!taskChatISO(r.updatedAt)||Date.parse(r.updatedAt)<Date.parse(r.createdAt)||
    !agentExecutorValid(r.state,r.executorKind,r.executorAlias,r.roleKey,r.kind)||!agentRequestError(r.errorCode))throw Error('invalid request receipt');
 if(r.kind==='chat'?r.projectId!==null||r.taskId!==null:r.projectId!==payload.projectId||!agentRequestTask(r.taskId)||payload.taskId!=null&&r.taskId!==payload.taskId||payload.taskId==null&&!/^rq_[a-f0-9]{48}$/.test(r.taskId))throw Error('invalid task identity');
 if(payload.sourceRequestId!=null&&r.sourceRequestId!==payload.sourceRequestId)throw Error('invalid promotion');
 if(r.executorKind!=null&&r.state!=='dispatch_intent'?!taskChatISO(r.executorObservedAt):r.executorObservedAt!=null&&!taskChatISO(r.executorObservedAt))throw Error('invalid executor receipt');
 if(r.state==='completed'&&(typeof r.reply!=='string'||!r.reply.trim()||!taskChatISO(r.repliedAt)))throw Error('invalid completion');
 if(r.reply!=null&&(typeof r.reply!=='string'||!r.reply.trim()||!taskChatISO(r.repliedAt)))throw Error('invalid reply');
 if(r.reply==null&&r.repliedAt!=null)throw Error('invalid reply time');
 return r;
}
function agentRequestMeta(m){
 if(!m.request_id||!validAgentMessage(m))return '';
 const state=m.request_state==='working'&&!m.executor_kind?'处理中 · 派发未获确认':agentRequestStates[m.request_state],source=m.executor_kind&&!['dispatch_intent','awaiting_binding','queued','claimed'].includes(m.request_state)?'根代理回报执行端：'+agentExecutorKinds[m.executor_kind]+' · '+m.executor_alias:'';
 const hold=m.request_state==='hold'?({CLAIM_EXPIRED:'领取超时',BRIDGE_CHANGED:'本机桥接已变更',RECEIPT_PROJECTION_CONFLICT:'回执冲突',RECEIPT_PROJECTION_PENDING:'回执待落库'}[m.request_error]||''):'';
 return [m.request_kind==='chat'?'普通对话':'任务',state,source,hold].filter(Boolean).join(' · ');
}
function agentConfigMeta(m){
 if(!m.request_id||m.direction!=='coordination'||!['dispatched','working','completed','failed','hold'].includes(m.request_state))return '';
 const p=m.requested_preference,c=m.confirmed_execution_config,validP=!!p&&STARK_CHAT_NAMES.has(p.roleKey)&&agentPrefModel(p.model)&&agentPrefEffort(p.effort)&&['requested','unsupported','stale'].includes(p.status)&&['reported','unavailable','stale'].includes(p.capabilityState);
 const validC=!!m.executor_kind&&!!c&&c.source_kind==='confirmed_dispatch'&&c.confirmed===true&&['explicit','inherited','unknown'].includes(c.model_selection)&&(c.model_selection==='explicit'?agentPrefModel(c.model_name):c.model_name===null)&&agentPrefEffort(c.reasoning_effort);
 if(!validP&&!validC)return '';
 const desired=validP?'请求 '+(p.roleKey!==m.role_key?STARK_CHAT_NAMES.get(p.roleKey)+'：':'')+p.model+' · '+agentPrefLabel(p.effort)+(p.status==='requested'?'':'（当前不支持）'):'';
 const actual=validC?'实际回执 '+(c.model_name||'模型待核验')+' · '+(c.reasoning_effort===null?'强度待核验':agentPrefLabel(c.reasoning_effort)):validP?'实际待核验':'';
 return [desired,actual].filter(Boolean).join(' / ');
}
function taskChatAssertPage(out,key){
 if(!Array.isArray(out?.messages)||out.messages.length>25||out.next_cursor!==null&&typeof out.next_cursor!=='string'||out.preceding_observed_at!==null&&!taskChatISO(out.preceding_observed_at))throw Error('invalid page');
 if(out.messages.some(x=>!STARK_CHAT_NAMES.has(x.role_key)||key&&x.role_key!==key||!['dispatch','report','coordination'].includes(x.direction)||!taskChatISO(x.observed_at)||typeof x.event_id!=='string'||!x.event_id||typeof x.body_text!=='string'||!validAgentMessage(x)))throw Error('invalid message');
 if(out.messages.some((x,i)=>i&&taskChatCmp(out.messages[i-1],x)<=0))throw Error('invalid order');
 if(out.messages.length&&out.preceding_observed_at!==null&&Date.parse(out.preceding_observed_at)>Date.parse(out.messages.at(-1).observed_at))throw Error('invalid predecessor');
 if(out.next_cursor&&!out.messages.length)throw Error('empty pagination');
 return out;
}
const starkChat={
 ui:null,role:'jarvis',roleInit:false,screen:'contacts',details:true,active:false,failed:null,
 generation:0,timer:null,contacts:null,contactsRequest:null,messageRequest:null,selectedForRole:new Map(),
 state:new Map(),filters:{query:'',task:'',project:'',event:''},forceFocus:false
};

/* User-selected role preference is an explicit request to the current
   verified local bridge's reported catalog, not a native configuration
   write or evidence of the model actually used at execution. */
const agentPrefEfforts=Object.freeze({none:'无',minimal:'最低',low:'低',medium:'中',high:'高',xhigh:'极高',max:'Max',ultra:'Ultra'});
const agentPrefModel=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,99}$/.test(x);
const agentPrefEffort=x=>x===null||typeof x==='string'&&Object.hasOwn(agentPrefEfforts,x);
const agentPrefLabel=x=>x===null?'继承默认':agentPrefEfforts[x];
function agentPreferenceView(v,role){
 if(!v||!agentWorkspace(v.workspaceId)||!agentRequestUUID(v.bindingEpoch)||v.roleKey!==role||!STARK_CHAT_NAMES.has(role)||!['unavailable','reported','stale'].includes(v.capabilityState)||!Array.isArray(v.models)||v.models.length>100||new Set(v.models.map(x=>x.name)).size!==v.models.length||v.models.some(x=>!agentPrefModel(x.name)||!Array.isArray(x.efforts)||!x.efforts.length||new Set(x.efforts).size!==x.efforts.length||x.efforts.some(y=>!agentPrefEffort(y))))throw Error('invalid role capability');
 if(v.identityVerified===true||v.sourceKind!==undefined&&v.sourceKind!==null&&v.sourceKind!=='root_reported')throw Error('invalid capability source');
 if(v.capabilityState==='reported'?(!localReceiptHash(v.capabilityHash)||!taskChatISO(v.observedAt)||!v.models.length):(v.capabilityHash!==null||v.models.length!==0||v.observedAt!==null&&!taskChatISO(v.observedAt)))throw Error('invalid catalog state');
 const pref=v.preference;
 if(pref!==null&&(!pref||!agentPrefModel(pref.model)||!agentPrefEffort(pref.effort)||!['requested','unsupported','stale'].includes(pref.status)||!taskChatISO(pref.updatedAt)||!localReceiptHash(pref.preferenceHash)||pref.status==='requested'&&(v.capabilityState!=='reported'||!v.models.some(x=>x.name===pref.model&&x.efforts.includes(pref.effort)))))throw Error('invalid preference');
 return v;
}
const agentPreferenceUI={generation:0,dialog:null,active:null};
function closeAgentPreference(force=false){
 const m=agentPreferenceUI.active;if(m?.busy&&!force)return;
 agentPreferenceUI.active=null;const u=agentPreferenceUI.dialog;if(!u)return;
 u.note.textContent='';u.model.replaceChildren();u.effort.replaceChildren();u.save.disabled=true;u.close.disabled=false;if(u.dia.open)u.dia.close();
}
function clearAgentPreference(){agentPreferenceUI.generation++;closeAgentPreference(true);}
function currentAgentPreference(m){return m&&agentPreferenceUI.active===m&&m.generation===agentPreferenceUI.generation&&!workspaceAuthDenied&&starkChat.active&&starkChat.role===m.role&&agentPreferenceUI.dialog?.dia.open;}
function agentPreferenceScope(v,c){return !!v&&!!c&&v.workspaceId===c.workspaceId&&v.bindingEpoch===c.bindingEpoch;}
function readPreferenceOption(u,v){
 const model=u.model.value,selected=v.models.find(x=>x.name===model);
 const raw=u.effort.value,effort=raw==='__default__'?null:raw;
 return selected&&selected.efforts.includes(effort)?{model,effort}:null;
}
function fillPreferenceEfforts(m,desired=undefined){
 const u=agentPreferenceUI.dialog,v=m.value,model=v?.models.find(x=>x.name===u.model.value);
 u.effort.replaceChildren();const blank=elt('option',null,'选择思考强度');blank.value='';u.effort.append(blank);
 for(const x of model?.efforts||[]){const option=elt('option',null,agentPrefLabel(x));option.value=x===null?'__default__':x;u.effort.append(option);}
 if(model&&desired!==undefined&&model.efforts.includes(desired))u.effort.value=desired===null?'__default__':desired;
 u.effort.disabled=!model||m.busy;u.save.disabled=m.busy||!readPreferenceOption(u,v);
}
function renderAgentPreference(m){
 if(!currentAgentPreference(m))return;
 const u=agentPreferenceUI.dialog,v=m.value,ctx=agentContext(m.role);
 u.model.replaceChildren();u.effort.replaceChildren();u.save.disabled=true;u.close.disabled=m.busy;
 const can=v?.capabilityState==='reported'&&agentPreferenceScope(v,ctx)&&ctx.bindingState==='paired'&&!m.busy;
 u.model.disabled=!can;u.effort.disabled=true;
 if(!v){u.note.textContent='正在读取支持选项…';return;}
 u.status.textContent=v.preference?'已请求：'+v.preference.model+' · '+agentPrefLabel(v.preference.effort)+(v.preference.status==='requested'?'':v.preference.status==='stale'?'（待重新核验）':'（当前不支持）'):'未设置偏好';
 const blank=elt('option',null,'选择模型');blank.value='';u.model.append(blank);
 if(!can){blank.textContent=v.capabilityState==='stale'?'支持选项待重新核验':'支持选项尚未回报';u.note.textContent='';return;}
 for(const x of v.models){const o=elt('option',null,x.name);o.value=x.name;u.model.append(o);}
 if(v.preference?.status==='requested'&&v.models.some(x=>x.name===v.preference.model))u.model.value=v.preference.model;
 fillPreferenceEfforts(m,u.model.value===v.preference?.model?v.preference.effort:undefined);
 u.note.textContent='';
}
function makeAgentPreferenceDialog(){
 const dia=elt('dialog','agent-preference-dialog');dia.id='dawAgentPreferenceDialog';dia.setAttribute('aria-labelledby','dawAgentPreferenceTitle');
 const title=elt('h2');title.id='dawAgentPreferenceTitle';const status=elt('p','workflow-meta'),row=elt('div','agent-preference-fields'),mLabel=elt('label'),eLabel=elt('label'),model=chatFormSelect('模型'),effort=chatFormSelect('思考强度');
 mLabel.append(elt('span',null,'模型'),model);eLabel.append(elt('span',null,'思考强度'),effort);row.append(mLabel,eLabel);
 const note=elt('p','local-receipt-note');note.setAttribute('role','status');
 const actions=elt('div','review-actions'),close=action('关闭',e=>{if(e.isTrusted)closeAgentPreference()},'btn'),save=action('保存偏好',e=>{if(e.isTrusted)void submitAgentPreference()},'btn confirm');
 actions.append(close,save);dia.append(title,status,row,note,actions);dia.addEventListener('cancel',e=>{e.preventDefault();closeAgentPreference();});
 model.addEventListener('change',()=>{const m=agentPreferenceUI.active;if(currentAgentPreference(m)&&!m.busy)fillPreferenceEfforts(m);});
 effort.addEventListener('change',()=>{const m=agentPreferenceUI.active;if(currentAgentPreference(m)&&!m.busy)save.disabled=!readPreferenceOption({model,effort},m.value);});
 document.body.append(dia);return {dia,title,status,model,effort,note,close,save};
}
async function openAgentPreference(e){
 if(!e.isTrusted||workspaceAuthDenied||!starkChat.active||agentPreferenceUI.active?.busy)return;
 const role=starkChat.role;
 closeAgentPreference();const u=agentPreferenceUI.dialog??(agentPreferenceUI.dialog=makeAgentPreferenceDialog()),m={role,generation:agentPreferenceUI.generation,busy:false,value:null};
 agentPreferenceUI.active=m;u.title.textContent=STARK_CHAT_NAMES.get(role)+' · 模型设置';u.status.textContent='';u.dia.showModal();renderAgentPreference(m);
 try{
  const [view,ctx]=await Promise.all([jsonRequest('/api/local/role-preferences?roleKey='+encodeURIComponent(role)),readAgentContext(role,{force:true})]);if(!currentAgentPreference(m))return;
  const v=agentPreferenceView(view,role);if(!agentPreferenceScope(v,ctx))throw Error('stale role scope');m.value=v;renderAgentPreference(m);
 }catch{if(currentAgentPreference(m)){u.model.disabled=u.effort.disabled=u.save.disabled=true;u.note.textContent='支持选项暂不可读。';}}
}
async function submitAgentPreference(){
 const m=agentPreferenceUI.active,u=agentPreferenceUI.dialog,v=m?.value;
 if(!currentAgentPreference(m)||m.busy||u.save.disabled||v?.capabilityState!=='reported'||!agentPreferenceScope(v,agentContext(m.role)))return;
 const requested=readPreferenceOption(u,v);if(!requested)return;
 const payload={workspaceId:v.workspaceId,bindingEpoch:v.bindingEpoch,roleKey:m.role,...requested,expectedCapabilityHash:v.capabilityHash,expectedPreferenceHash:v.preference?.preferenceHash??null};
 m.busy=true;u.model.disabled=u.effort.disabled=u.save.disabled=u.close.disabled=true;u.note.textContent='正在核对偏好…';
 let posted=null;
 try{posted=await jsonRequest('/api/local/role-preferences',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});}catch{/* Only re-read the persisted preference below; never resubmit. */}
 if(!currentAgentPreference(m))return;
 let resolved=null;
 try{
  const actual=agentPreferenceView(await jsonRequest('/api/local/role-preferences?roleKey='+encodeURIComponent(m.role)),m.role);if(!currentAgentPreference(m))return;
  if(!agentPreferenceScope(actual,payload)||actual.capabilityHash!==payload.expectedCapabilityHash||actual.preference?.status!=='requested'||actual.preference.model!==requested.model||actual.preference.effort!==requested.effort)throw Error('preference unconfirmed');
  if(posted){const p=agentPreferenceView(posted,m.role);if(!agentPreferenceScope(p,payload)||p.preference?.preferenceHash!==actual.preference.preferenceHash)throw Error('preference mismatch');}
  resolved=actual;
 }catch{/* Unknown result must remain unknown. */}
 if(!currentAgentPreference(m))return;
 m.busy=false;u.close.disabled=false;
 if(resolved){m.value=resolved;renderAgentPreference(m);u.save.disabled=true;u.note.textContent='偏好已登记 · 等待执行回执';}
 else{u.note.textContent='偏好尚未核验，请关闭后重新读取。';u.model.disabled=u.effort.disabled=u.save.disabled=true;}
}

const agentComposer={drafts:new Map(),pending:new Map(),feedback:new Map(),contexts:new Map(),epoch:0,authorize:null};
function agentDraft(role=starkChat.role){
 if(!agentComposer.drafts.has(role))agentComposer.drafts.set(role,{kind:'chat',projectId:agentRequestProject(starkChat.filters.project)?starkChat.filters.project:'',taskId:'',sourceRequestId:null,text:''});
 return agentComposer.drafts.get(role);
}
function agentContext(role=starkChat.role){return agentComposer.contexts.get(role)?.value??null;}
function closeAgentAuthorize(){
 const marker=agentComposer.authorize;agentComposer.authorize=null;marker?.controller?.abort('closed');
 const dia=starkChat.ui?.agentComposer?.authorize;if(dia?.open)dia.close();
}
function clearAgentComposer(){
 ++agentComposer.epoch;for(const m of agentComposer.pending.values())m.controller?.abort('authority-lost');
 for(const c of agentComposer.contexts.values())c.controller?.abort('authority-lost');
 agentComposer.pending.clear();agentComposer.drafts.clear();agentComposer.feedback.clear();agentComposer.contexts.clear();
 closeAgentAuthorize();clearAgentPreference();renderAgentComposer();
}
function currentAgentMarker(marker){return marker.epoch===agentComposer.epoch&&agentComposer.pending.get(marker.payload.roleKey)===marker&&!workspaceAuthDenied;}
function updateAgentFeedback(role,text){agentComposer.feedback.set(role,text);renderAgentComposer();}
function agentComposerReady(){
 return starkChat.active&&!workspaceAuthDenied&&!starkChat.failed&&chatPage().loaded&&!chatPage().error&&STARK_CHAT_NAMES.has(starkChat.role)&&!!agentContext();
}
function agentTaskOptions(project){
 return (data.tasks||[]).filter(t=>t.project_id===project&&agentRequestTask(t.id)&&['upcoming','in_progress','needs_attention'].includes(t.state)).map(t=>[t.id,t.title||t.id]);
}
function agentDraftValid(d){
 return agentRequestText(d.text)&&(d.kind==='chat'||d.kind==='task'&&agentRequestProject(d.projectId)&&(!d.sourceRequestId||!d.taskId)&&(!d.taskId||agentTaskOptions(d.projectId).some(([id])=>id===d.taskId)));
}
async function agentJSON(path,body,marker){
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort('timeout'),8000),epoch=agentComposer.epoch;
 if(marker)marker.controller=ctrl;
 try{
  const options={method:body?'POST':'GET',credentials:'same-origin',cache:'no-store',referrerPolicy:'no-referrer',signal:ctrl.signal};
  if(body){options.headers={'Content-Type':'application/json'};options.body=JSON.stringify(body);}
  const res=await fetch(path,options);
  if([401,403].includes(res.status)){if(epoch===agentComposer.epoch&&!ctrl.signal.aborted)denyWorkspaceAccess();throw Error('denied');}
  const value=await res.json();
  if(ctrl.signal.aborted||epoch!==agentComposer.epoch||workspaceAuthDenied)throw Error('stale receipt');
  return {status:res.status,ok:res.ok,value};
 }finally{clearTimeout(timeout);if(marker?.controller===ctrl)marker.controller=null;}
}
function readAgentContext(role=starkChat.role,{force=false}={}){
 if(workspaceAuthDenied||!STARK_CHAT_NAMES.has(role))return Promise.resolve(null);
 let slot=agentComposer.contexts.get(role);if(!slot){slot={value:null,promise:null,controller:null,error:false};agentComposer.contexts.set(role,slot);}
 if(slot.promise)return slot.promise;
 const epoch=agentComposer.epoch,previous=slot.value;
 slot.promise=(async()=>{
  try{
   const out=await agentJSON('/api/local/agent-context?roleKey='+encodeURIComponent(role),null,slot);
   if(!out.ok)throw Error('context unavailable');
   const c=agentContextReadback(out.value,role);
   if(epoch!==agentComposer.epoch)return null;
   slot.value=c;slot.error=false;
   return c;
  }catch{
   if(epoch===agentComposer.epoch){slot.value=null;slot.error=true;}return null;
  }finally{
   if(epoch===agentComposer.epoch){slot.promise=null;if(starkChat.active&&role===starkChat.role){
    if(!agentSameContext(previous,slot.value)||previous?.bindingState!==slot.value?.bindingState)chatDrawMessages({oldY:starkChat.ui?.feed?.scrollTop});else renderAgentComposer();
   }}
  }
 })();return slot.promise;
}
function renderAgentComposer(){
 const u=starkChat.ui?.agentComposer;if(!u)return;
 const role=starkChat.role,draft=agentDraft(role),marker=agentComposer.pending.get(role),ready=agentComposerReady(),ctx=agentContext(),slot=agentComposer.contexts.get(role);
 const task=draft.kind==='task',valid=agentDraftValid(draft),modeLocked=!ready||!!marker;
 if(u.input.value!==draft.text)u.input.value=draft.text;if(u.project.value!==draft.projectId)u.project.value=draft.projectId;
 u.input.placeholder=(task?'交代任务给 ':'给 ')+(STARK_CHAT_NAMES.get(role)||'')+'…';
 u.input.disabled=u.project.disabled=u.task.disabled=u.chatMode.disabled=u.taskMode.disabled=modeLocked;
 u.chatMode.setAttribute('aria-pressed',String(!task));u.taskMode.setAttribute('aria-pressed',String(task));
 u.taskFields.hidden=!task;u.task.disabled=modeLocked||!!draft.sourceRequestId;u.source.hidden=!draft.sourceRequestId||!task;u.sourceCancel.disabled=modeLocked;
 if(task){
  const opts=agentTaskOptions(draft.projectId),key=JSON.stringify([draft.projectId,draft.taskId,opts]);
  if(u.taskKey!==key){
   const rows=[['','新建任务'],...opts];
   if(draft.taskId&&!opts.some(([id])=>id===draft.taskId))rows.push([draft.taskId,'此前选择的任务已不可用']);
   u.task.replaceChildren(...rows.map(([id,name])=>{const o=chatNode('option',null,name);o.value=id;return o;}));u.taskKey=key;
  }
  u.task.value=draft.taskId;
 }
 u.send.textContent=task?'提交任务':'发送';
 u.send.disabled=!ready||!!marker||!valid;
 u.check.hidden=marker?marker.busy||marker.conflict===true:!slot?.error;
 u.check.textContent=marker?'核对状态':'刷新连接';u.check.disabled=workspaceAuthDenied||!!marker?.busy;
 const retry=!!marker&&marker.missing===true&&!marker.conflict&&agentSameContext(ctx,marker.payload);
 u.resend.hidden=!retry||!!marker?.busy;u.resend.disabled=!ready||!retry;
 u.discard.hidden=!marker||marker.busy||!(marker.missing===true||marker.conflict===true);
 u.discard.disabled=!marker||marker.busy||workspaceAuthDenied;
 let note=agentComposer.feedback.get(role)||'';
 if(draft.text&&!agentRequestText(draft.text)&&!marker)note='消息内容无效或超过 16 KB。';
 else if(task&&draft.taskId&&!agentTaskOptions(draft.projectId).some(([id])=>id===draft.taskId)&&!marker)note='此前选择的任务不可用，请重新选择。';
 if(!ready&&!marker)note=workspaceAuthDenied?'工作台访问需重新验证。':starkChat.failed||chatPage().error?'请先恢复对话读取。':slot?.error?'连接状态暂不可读，请刷新。':'正在读取对话和连接…';
 if(!note&&ctx?.bindingState!=='paired')note='未绑定 · 待授权';
 u.note.textContent=note;u.note.hidden=!note;u.foot.hidden=!note&&u.check.hidden&&u.resend.hidden&&u.discard.hidden;
}
function finishAgentRequest(marker,value,method){
 if(!currentAgentMarker(marker))return;
 if(method==='POST'&&typeof value?.duplicate!=='boolean')throw Error('invalid registration response');
 let r;
 try{r=agentRequestReadback(value,marker.payload);}catch{marker.conflict=true;throw Error('receipt mismatch');}
 const role=marker.payload.roleKey,draft=agentDraft(role);
 if(draft.text===marker.payload.text&&draft.kind===marker.payload.kind){draft.text='';draft.sourceRequestId=null;}
 agentComposer.pending.delete(role);
 updateAgentFeedback(role,r.state==='awaiting_binding'?'已登记 · 待授权':starkChat.role===role&&Object.values(starkChat.filters).some(Boolean)?'已登记；当前筛选可能隐藏新消息。':'已登记');
 // Re-read the canonical history; never synthesize a success bubble.
 if(starkChat.active&&starkChat.role===role&&!workspaceAuthDenied){chatAbortRequests('request-readback');chatCycle();void refresh(true);}
 else if(starkChat.active)void chatReadContacts();
 return r;
}
async function reconcileAgentRequest(marker){
 if(!currentAgentMarker(marker)||marker.busy||marker.conflict)return;
 marker.busy=true;marker.missing=false;const role=marker.payload.roleKey;updateAgentFeedback(role,'正在核对本次登记…');
 try{
  const out=await agentJSON('/api/local/agent-requests?requestId='+encodeURIComponent(marker.payload.requestId),null,marker);
  if(!currentAgentMarker(marker))return;
  if(out.ok){finishAgentRequest(marker,out.value,'GET');return;}
  if(out.status===404&&out.value?.error==='REQUEST_NOT_FOUND'){
   const context=await readAgentContext(role,{force:true});
   if(!currentAgentMarker(marker))return;
   if(!context){updateAgentFeedback(role,'暂无法核实连接范围；不会自动重发。');return;}
   if(!agentSameContext(context,marker.payload)){agentComposer.pending.delete(role);updateAgentFeedback(role,'连接范围已变更，请核对草稿后重新发送。');return;}
   marker.missing=true;updateAgentFeedback(role,'未找到本次登记，可使用相同请求编号重试。');return;
  }
  throw Error('unverified registration');
 }catch{
  if(currentAgentMarker(marker))updateAgentFeedback(role,marker.conflict?'登记回执不匹配，已停止重试。':'登记结果未获确认，请核对；不会自动重发。');
 }finally{marker.busy=false;renderAgentComposer();}
}
async function postAgentRequest(marker){
 if(!currentAgentMarker(marker)||marker.busy||marker.conflict)return;
 marker.busy=true;marker.missing=false;const role=marker.payload.roleKey;updateAgentFeedback(role,'正在登记…');
 let check=false;
 try{
  const out=await agentJSON('/api/local/agent-requests',marker.payload,marker);
  if(!currentAgentMarker(marker))return;
  if(out.ok&&[200,201].includes(out.status)){finishAgentRequest(marker,out.value,'POST');return;}
  if(out.status===400&&['REQUEST_INVALID','TASK_REQUEST_INVALID','CHAT_TASK_FIELDS_FORBIDDEN'].includes(out.value?.error)){
   agentComposer.pending.delete(role);updateAgentFeedback(role,'未登记，请检查消息内容、长度和选择。');return;
  }
  if(out.status===409&&['CHAT_PROMOTION_DENIED','CHAT_ALREADY_PROMOTED','TASK_CONTINUATION_DENIED','TASK_REQUEST_ALREADY_ACTIVE','REQUEST_QUEUE_FULL','REQUEST_TASK_CONFLICT'].includes(out.value?.error)){
   agentComposer.pending.delete(role);
   const notes={CHAT_PROMOTION_DENIED:'此对话已不可转成任务。',CHAT_ALREADY_PROMOTED:'此对话已转成任务。',TASK_CONTINUATION_DENIED:'原任务已不可继续。',TASK_REQUEST_ALREADY_ACTIVE:'该任务已有未完成请求，请等待回执。',REQUEST_QUEUE_FULL:'待处理请求已满，请等待已有请求处理。',REQUEST_TASK_CONFLICT:'任务标识冲突，未登记。'};
   updateAgentFeedback(role,notes[out.value.error]);return;
  }
  if(out.status===409&&['BINDING_STALE','CONVERSATION_INVALID'].includes(out.value?.error)){
   // Definitive stale scope does not silently rebind. First check the same ID.
   check=true;void readAgentContext(role,{force:true});
  }else check=true;
 }catch{if(currentAgentMarker(marker)&&!marker.conflict)check=true;}
 finally{
  marker.busy=false;
  if(currentAgentMarker(marker))updateAgentFeedback(role,marker.conflict?'登记回执不匹配，已停止重试。':'登记结果尚待核对；不会自动重发。');
  renderAgentComposer();
 }
 if(check&&currentAgentMarker(marker))void reconcileAgentRequest(marker);
}
function sendAgentRequest(){
 if(!agentComposerReady()||agentComposer.pending.has(starkChat.role)||typeof crypto.randomUUID!=='function')return;
 const roleKey=starkChat.role,draft=agentDraft(roleKey),ctx=agentContext(roleKey);
 if(!agentDraftValid(draft))return;
 const payload={requestId:crypto.randomUUID(),workspaceId:ctx.workspaceId,bindingEpoch:ctx.bindingEpoch,conversationId:ctx.conversationId,kind:draft.kind,roleKey,text:draft.text};
 if(draft.kind==='task'){payload.projectId=draft.projectId;if(draft.taskId&&!draft.sourceRequestId)payload.taskId=draft.taskId;if(draft.sourceRequestId)payload.sourceRequestId=draft.sourceRequestId;}
 const marker={payload,epoch:agentComposer.epoch,busy:false,missing:false,conflict:false,controller:null};
 agentComposer.pending.set(roleKey,marker);void postAgentRequest(marker);
}
function agentCanPromote(m){const c=agentContext(m.role_key);return m.direction==='coordination'&&m.request_kind==='chat'&&!m.request_promoted&&c?.workspaceId===m.request_workspace_id&&c?.bindingEpoch===m.binding_epoch&&['awaiting_binding','queued','completed','failed'].includes(m.request_state);}
function agentCanAuthorize(m){
 const c=agentContext(m.role_key);
 return m.direction==='coordination'&&c?.bindingState==='paired'&&m.request_workspace_id===c.workspaceId&&(m.request_state==='awaiting_binding'||m.request_state==='queued'&&m.binding_epoch!==c.bindingEpoch);
}
function promoteAgentMessage(m,e){
 if(!e.isTrusted||!agentCanPromote(m)||!agentComposerReady()||m.role_key!==starkChat.role||agentComposer.pending.has(m.role_key))return;
 const draft=agentDraft(m.role_key);
 if(draft.text&&draft.text!==m.body_text){updateAgentFeedback(m.role_key,'请先处理当前草稿，再转为任务。');starkChat.ui.agentComposer.input.focus();return;}
 draft.kind='task';draft.sourceRequestId=m.request_id;draft.text=m.body_text;draft.taskId='';
 if(agentRequestProject(starkChat.filters.project))draft.projectId=starkChat.filters.project;
 updateAgentFeedback(m.role_key,'选择项目后提交，不会自动派发。');starkChat.ui.agentComposer.input.focus();
}
async function openAgentAuthorize(m,e){
 if(!e.isTrusted||!agentCanAuthorize(m)||m.role_key!==starkChat.role||workspaceAuthDenied)return;
 closeAgentAuthorize();const ctx=agentContext(m.role_key),u=starkChat.ui.agentComposer;
 const marker={message:m,context:ctx,epoch:agentComposer.epoch,controller:null,busy:true,receipt:null};agentComposer.authorize=marker;
 u.authorizeText.textContent=m.body_text;u.authorizeNote.textContent='核对现有请求…';u.authorizeConfirm.disabled=true;u.authorize.showModal();
 try{
  const out=await agentJSON('/api/local/agent-requests?requestId='+encodeURIComponent(m.request_id),null,marker);
  if(agentComposer.authorize!==marker)return;
  if(!out.ok)throw Error('request missing');
  const r=agentRequestReadback(out.value,{requestId:m.request_id,roleKey:m.role_key,kind:m.request_kind,workspaceId:m.request_workspace_id,bindingEpoch:m.binding_epoch,conversationId:m.conversation_id,text:m.body_text,projectId:m.project_id,taskId:m.task_id});
  if(!['awaiting_binding','queued'].includes(r.state)||r.state==='queued'&&r.bindingEpoch===ctx.bindingEpoch)throw Error('state changed');
  marker.receipt=r;u.authorizeNote.textContent='将这条已有请求授权给当前本机桥接；不更改内容、不新建请求。';u.authorizeConfirm.disabled=false;
 }catch{if(agentComposer.authorize===marker)u.authorizeNote.textContent='当前请求无法确认或已变化，请关闭后刷新。';}
 finally{marker.busy=false;}
}
async function confirmAgentAuthorize(e){
 const marker=agentComposer.authorize,u=starkChat.ui?.agentComposer;
 if(!e.isTrusted||!marker?.receipt||marker.busy||workspaceAuthDenied)return;
 marker.busy=true;u.authorizeConfirm.disabled=true;u.authorizeNote.textContent='正在核对授权范围…';
 const r=marker.receipt,ctx=await readAgentContext(r.roleKey,{force:true});
 if(agentComposer.authorize!==marker)return;
 if(!agentSameContext(ctx,marker.context)||ctx.bindingState!=='paired'){u.authorizeNote.textContent='连接范围已变更，请重新核对。';marker.busy=false;return;}
 const payload={requestId:r.requestId,workspaceId:ctx.workspaceId,bindingEpoch:ctx.bindingEpoch};
 const expected={...r,...payload,conversationId:ctx.conversationId};
 try{
  const out=await agentJSON('/api/local/agent-requests/reauthorize',payload,marker);
  if(agentComposer.authorize!==marker)return;
  if(!out.ok)throw Error('authorization unconfirmed');
  agentRequestReadback(out.value,expected);
  closeAgentAuthorize();updateAgentFeedback(r.roleKey,'原请求已重新授权，等待本机代理领取。');chatAbortRequests('reauthorize');chatCycle();
 }catch{
  if(agentComposer.authorize!==marker)return;
  try{
   const check=await agentJSON('/api/local/agent-requests?requestId='+encodeURIComponent(r.requestId),null,marker);
   if(agentComposer.authorize!==marker)return;
   if(!check.ok)throw Error('unconfirmed');
   agentRequestReadback(check.value,expected);
   closeAgentAuthorize();updateAgentFeedback(r.roleKey,'原请求授权已核实。');chatAbortRequests('reauthorize-readback');chatCycle();
  }catch{if(agentComposer.authorize===marker)u.authorizeNote.textContent='授权结果未获确认；不会自动重试。请关闭后刷新并核对已有请求。';}
 }finally{marker.busy=false;}
}
function makeAgentComposer(){
 const form=chatNode('form','stark-agent-composer');form.id='starkAgentRequestForm';form.setAttribute('aria-label','发送角色消息');
 const mode=chatNode('div','stark-agent-mode');mode.setAttribute('role','group');mode.setAttribute('aria-label','消息类型');
 const setMode=(kind,e)=>{if(!e.isTrusted||!agentComposerReady()||agentComposer.pending.has(starkChat.role))return;const d=agentDraft();if(kind==='chat'&&d.sourceRequestId)d.sourceRequestId=null;d.kind=kind;agentComposer.feedback.delete(starkChat.role);renderAgentComposer();};
 const chatMode=chatControl('对话',e=>setMode('chat',e)),taskMode=chatControl('任务',e=>setMode('task',e));mode.append(chatMode,taskMode);
 const taskFields=chatNode('div','stark-agent-task-fields');
 const field=chatNode('label','stark-agent-project-label'),project=chatFormSelect('任务所属项目');
 project.append(chatNode('option',null,'选择项目'),...STARK_PROJECTS.map(([id,name])=>{const o=chatNode('option',null,name);o.value=id;return o;}));project.options[0].value='';field.append(chatNode('span',null,'项目'),project);
 const taskField=chatNode('label','stark-agent-project-label'),task=chatFormSelect('新建或关联任务');taskField.append(chatNode('span',null,'任务'),task);taskFields.append(field,taskField);
 const source=chatNode('div','stark-agent-source');const sourceCancel=chatControl('取消关联',e=>{if(e.isTrusted&&!agentComposer.pending.has(starkChat.role)){agentDraft().sourceRequestId=null;renderAgentComposer();}});source.append(chatNode('span',null,'来源：普通对话'),sourceCancel);source.hidden=true;
 const input=chatNode('textarea','stark-agent-input');input.rows=2;input.maxLength=16384;input.autocomplete='off';input.spellcheck=false;input.setAttribute('aria-label','角色消息');
 const send=chatNode('button','stark-agent-send','发送');send.type='button';send.disabled=true;
 const editor=chatNode('div','stark-agent-editor');editor.append(input,send);
 const note=chatNode('span','stark-agent-note');note.setAttribute('role','status');note.setAttribute('aria-live','polite');
 const check=chatControl('核对状态',e=>{if(e.isTrusted){const marker=agentComposer.pending.get(starkChat.role);if(marker)void reconcileAgentRequest(marker);else void readAgentContext(starkChat.role,{force:true});}});check.hidden=true;
 const resend=chatControl('重试登记',async e=>{if(e.isTrusted&&agentComposerReady()){const marker=agentComposer.pending.get(starkChat.role);if(marker?.missing===true){const ctx=await readAgentContext(marker.payload.roleKey,{force:true});if(currentAgentMarker(marker)&&agentSameContext(ctx,marker.payload))void postAgentRequest(marker);else if(currentAgentMarker(marker)){agentComposer.pending.delete(marker.payload.roleKey);updateAgentFeedback(marker.payload.roleKey,'连接范围已变更，请核对后重新发送。');}}}});resend.hidden=true;
 const discard=chatControl('结束等待',e=>{if(e.isTrusted){const m=agentComposer.pending.get(starkChat.role);if(m&&!m.busy&&(m.missing||m.conflict)){agentComposer.pending.delete(starkChat.role);agentDraft().text='';agentDraft().sourceRequestId=null;updateAgentFeedback(starkChat.role,'已结束本次等待，没有重发。');}}});discard.hidden=true;
 const foot=chatNode('div','stark-agent-compose-status');foot.append(note,check,resend,discard);
 const authorize=chatNode('dialog','stark-agent-authorize');authorize.id='starkAgentAuthorizeDialog';authorize.setAttribute('aria-label','授权已有请求');
 const authorizeText=chatNode('p','stark-agent-authorize-text'),authorizeNote=chatNode('p','stark-agent-note');authorizeNote.setAttribute('role','status');
 const authorizeConfirm=chatControl('授权此请求',confirmAgentAuthorize);authorizeConfirm.disabled=true;
 const authorizeClose=chatControl('取消',e=>{if(e.isTrusted)closeAgentAuthorize();});
 const authorizeActions=chatNode('div','stark-agent-authorize-actions');authorizeActions.append(authorizeClose,authorizeConfirm);
 authorize.append(chatNode('h3',null,'授权已有请求'),authorizeText,authorizeNote,authorizeActions);authorize.addEventListener('cancel',e=>{e.preventDefault();closeAgentAuthorize();});
 form.append(mode,taskFields,source,editor,foot,authorize);
 form.addEventListener('submit',e=>e.preventDefault());
 send.addEventListener('click',e=>{if(e.isTrusted)sendAgentRequest();});
 input.addEventListener('keydown',e=>{if(e.isTrusted&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229&&!send.disabled){e.preventDefault();sendAgentRequest();}});
 input.addEventListener('input',()=>{if(!agentComposer.pending.has(starkChat.role)){agentDraft().text=input.value;agentComposer.feedback.delete(starkChat.role);}renderAgentComposer();});
 project.addEventListener('change',()=>{if(!agentComposer.pending.has(starkChat.role)){agentDraft().projectId=project.value;agentDraft().taskId='';agentComposer.feedback.delete(starkChat.role);}renderAgentComposer();});
 task.addEventListener('change',()=>{if(!agentComposer.pending.has(starkChat.role)){agentDraft().taskId=task.value;agentComposer.feedback.delete(starkChat.role);}renderAgentComposer();});
 return {form,project,task,taskFields,chatMode,taskMode,source,sourceCancel,input,send,note,foot,check,resend,discard,authorize,authorizeText,authorizeNote,authorizeConfirm};
}
function chatNode(t,c,s){return elt(t,c,s);}
function chatControl(text,run,label){const b=chatNode('button','stark-chat-button',text);b.type='button';b.onclick=run;if(label)b.setAttribute('aria-label',label);return b;}
function chatTimestamp(raw,style){
 const d=new Date(raw),t=chatNode('time',style,taskChatTime.clock.format(d));t.dateTime=raw;t.title=taskChatTime.date.format(d)+' '+t.textContent;return t;
}
function chatStoreKey(){return JSON.stringify([starkChat.role,starkChat.filters.query,starkChat.filters.task,starkChat.filters.project,starkChat.filters.event]);}
function chatPage(){
 const k=chatStoreKey();
 if(!starkChat.state.has(k)){
  // Keep the visited contacts' positions in memory, not across logins.
  if(starkChat.state.size>=16)starkChat.state.delete(starkChat.state.keys().next().value);
  starkChat.state.set(k,{rows:[],cursor:null,preceding:null,loaded:false,scroll:null,newer:false,error:false});
 }
 return starkChat.state.get(k);
}
function chatAbortRequests(reason){
 ++starkChat.generation;starkChat.contactsRequest?.abort(reason);starkChat.messageRequest?.abort(reason);
 starkChat.contactsRequest=null;starkChat.messageRequest=null;
}
function chatStopTimer(){clearTimeout(starkChat.timer);starkChat.timer=null;}
function chatSavePosition(){
 const h=starkChat.ui?.feed;if(!h||!starkChat.active||!chatPage().loaded)return;
 chatPage().scroll=h.scrollTop;
}
function unmountTaskChat(){
 if(!starkChat.active)return;
 closeAgentAuthorize();closeAgentPreference(true);chatSavePosition();starkChat.active=false;chatAbortRequests('off-page');chatStopTimer();
 window.starkTaskChatRole?.leave();starkChat.ui.root.hidden=true;
 if(starkChat.ui.drawer.open)starkChat.ui.drawer.close();
 starkChat.ui.filter.open=false;
}
function clearTaskChatForWorkspaceAuth(){
 clearAgentComposer();
 window.starkTaskChatRole?.clearProfiles();
 chatAbortRequests('access');chatStopTimer();starkChat.contacts=null;starkChat.state.clear();starkChat.selectedForRole.clear();
 starkChat.filters={query:'',task:'',project:'',event:''};starkChat.role='jarvis';starkChat.screen='contacts';starkChat.roleInit=false;
 starkChat.failed='denied';window.starkTaskChatRole?.leave(true);
 const u=starkChat.ui;if(!u)return;
 u.contacts.replaceChildren();u.timeline.replaceChildren();u.detailsHost.replaceChildren();u.mobileDetailHost.replaceChildren();u.query.value='';u.filterTask.replaceChildren();u.filterProject.replaceChildren();
 if(starkChat.active)chatDraw({replace:true});
}
function chatHandleUnavailable(status){
 chatAbortRequests('unavailable');chatStopTimer();starkChat.contacts=null;starkChat.state.clear();window.starkTaskChatRole?.leave(true);
 starkChat.failed=status===404?'disabled':'service';chatDraw({replace:true});
}
async function chatFetch(path,controller){
 const timeout=setTimeout(()=>controller.abort('timeout'),8000);
 try{
  const res=await fetch(path,{credentials:'same-origin',cache:'no-store',signal:controller.signal});
  if(controller.signal.aborted)throw Error('aborted');
  if([401,403].includes(res.status)){denyWorkspaceAccess();throw Error('denied');}
  if(res.status===404&&new URL(path,location.origin).searchParams.has('event')){const e=Error('未找到该消息');e.missingEvent=true;throw e;}
  if([404,503].includes(res.status)){chatHandleUnavailable(res.status);throw Error('unavailable');}
  if(!res.ok)throw Error('service');
  const body=await res.json();if(controller.signal.aborted)throw Error('aborted');return body;
 }finally{clearTimeout(timeout);}
}
function chatPortrait(key){
 const p=chatNode('img','stark-chat-avatar');p.src=TASK_CHAT_AVATARS[key];p.alt='';p.width=44;p.height=44;p.decoding='async';return p;
}
function chatResolveFilter(value){return typeof value==='string'&&/^[A-Za-z0-9_:-]{1,120}$/.test(value)?value:'';}
function chatSetRole(key,{fromContact=false,task='',project='',query='',event=''}={}){
 if(!STARK_CHAT_NAMES.has(key))return;
 closeAgentAuthorize();closeAgentPreference(true);chatSavePosition();starkChat.messageRequest?.abort('selection');starkChat.messageRequest=null;
 if(projectGroupsEnabled()&&project&&!STARK_PROJECTS.some(([id])=>id===project)){task=task||project;project='';}
 starkChat.role=key;starkChat.roleInit=true;starkChat.filters={query,task:chatResolveFilter(task),project:chatResolveFilter(project),event:chatResolveFilter(event)};
 if(fromContact)starkChat.screen='conversation';
 if(starkChat.ui){starkChat.ui.filter.open=false;starkChat.ui.query.value=query;starkChat.ui.filterKey=null;}
 if(starkChat.active){chatDraw({replace:true});chatReadMessages();void readAgentContext(key);if(fromContact&&chatNarrow())starkChat.ui.name.focus({preventScroll:true});}
}
function chatNearBottom(){const h=starkChat.ui.feed;return h.scrollHeight-h.clientHeight-h.scrollTop<90;}
function chatAnchor(){
 const h=starkChat.ui.feed,top=h.getBoundingClientRect().top;
 for(const row of h.querySelectorAll('[data-chat-event]'))if(row.getBoundingClientRect().bottom>top)return [row.dataset.chatEvent,row.getBoundingClientRect().top-top];
 return null;
}
async function chatReadContacts(){
 if(document.hidden||!starkChat.active||starkChat.contactsRequest||starkChat.failed)return;
 const epoch=starkChat.generation,controller=new AbortController();starkChat.contactsRequest=controller;
 try{
  const out=await chatFetch('/api/task-chat/contacts',controller);
  if(epoch!==starkChat.generation||controller.signal.aborted||!starkChat.active)return;
  if(!Array.isArray(out?.contacts)||out.contacts.length!==7||new Set(out.contacts.map(x=>x.role_key)).size!==7||out.contacts.some(x=>!STARK_CHAT_NAMES.has(x.role_key)||x.latest!=null&&(!taskChatISO(x.latest.observed_at)||typeof x.latest.preview!=='string'||!validAgentMessage(x.latest,x.role_key,true))))throw Error('invalid contacts');
  starkChat.contacts=new Map(out.contacts.map(x=>[x.role_key,x.latest]));chatDrawContacts();
 }catch{if(epoch===starkChat.generation&&starkChat.active&&!starkChat.contacts&&(!controller.signal.aborted||controller.signal.reason==='timeout'))chatDrawContacts();}
 finally{if(starkChat.contactsRequest===controller)starkChat.contactsRequest=null;}
}
async function chatReadMessages({more=false}={}){
 if(document.hidden||!starkChat.active||starkChat.messageRequest||starkChat.failed)return;
 const state=chatPage(),key=chatStoreKey(),epoch=starkChat.generation,controller=new AbortController(),cursor=more?state.cursor:null;
 if(more&&!cursor)return;
 starkChat.messageRequest=controller;state.error=false;state.missingEvent=false;chatDrawControls();
 try{
  const q=new URLSearchParams({role:starkChat.role,limit:'25'});
  for(const [p,v] of Object.entries(starkChat.filters))if(v)q.set(p,v);
  if(cursor)q.set('cursor',cursor);
  const result=taskChatAssertPage(await chatFetch('/api/task-chat/messages?'+q,controller),starkChat.role);
  if(epoch!==starkChat.generation||key!==chatStoreKey()||controller.signal.aborted||!starkChat.active)return;
  if(cursor&&cursor===result.next_cursor)throw Error('stalled cursor');
  const first=!state.loaded,anchor=chatAnchor(),near=chatNearBottom(),oldY=starkChat.ui.feed.scrollTop;
  const incoming=result.messages.slice().reverse(),known=new Map(state.rows.map(x=>[x.event_id,x]));
  if(more){
   for(const m of incoming)known.set(m.event_id,m);
   state.rows=[...known.values()].sort(taskChatCmp);state.cursor=result.next_cursor;state.preceding=result.preceding_observed_at;
  }else if(first||!state.rows.length){
   state.rows=incoming;state.cursor=result.next_cursor;state.preceding=result.preceding_observed_at;
  }else if(incoming.some(x=>known.has(x.event_id))){
   // Latest window overlaps the loaded contiguous history. Preserve both its
   // oldest-page cursor and the actual predecessor for that exact boundary.
   const earliest=state.rows[0];
   for(const m of incoming)known.set(m.event_id,m);
   state.rows=[...known.values()].sort(taskChatCmp);
   if(taskChatCmp(state.rows[0],earliest)<0){
    state.cursor=result.next_cursor;state.preceding=result.preceding_observed_at;
   }
   if(!near&&incoming.some(m=>!state.lastIDs?.has(m.event_id)))state.newer=true;
  }else if(incoming.length){
   // Do not pretend disconnected windows are adjacent after a burst.
   // Keep the reader's prior viewport until they choose Latest.
   if(!near){state.pending=result;state.newer=true;chatDrawControls();return;}
   state.rows=incoming;state.cursor=result.next_cursor;state.preceding=result.preceding_observed_at;
  }else{
   state.rows=[];state.cursor=null;state.preceding=null;
  }
  state.loaded=true;if(!more)state.lastIDs=new Set(incoming.map(m=>m.event_id));
  const shouldBottom=(!more&&near)||first;
  chatDrawMessages({anchor:shouldBottom?null:anchor,bottom:shouldBottom,oldY});
 }catch(error){
  if(epoch===starkChat.generation&&key===chatStoreKey()&&(!controller.signal.aborted||controller.signal.reason==='timeout')){
   if(error.missingEvent){state.missingEvent=true;state.loaded=true;}else state.error=true;chatDrawControls();
  }
 }finally{if(starkChat.messageRequest===controller){starkChat.messageRequest=null;chatDrawControls();}}
}
function chatCycle(){
 chatStopTimer();if(!starkChat.active||document.hidden||starkChat.failed)return;
 chatReadContacts();chatReadMessages();void readAgentContext();
 starkChat.timer=setTimeout(chatCycle,STARK_CHAT_REFRESH);
}
function chatDrawContacts(){
 const u=starkChat.ui;if(!u)return;
 const rows=STARK_CHAT_ROLES.map(([key,name],i)=>({key,name,latest:starkChat.contacts?.get(key)||null,i}));
 rows.sort((a,b)=>a.i===0?-1:b.i===0?1:(Date.parse(b.latest?.observed_at||0)||0)-(Date.parse(a.latest?.observed_at||0)||0)||a.i-b.i);
 const stamp=JSON.stringify([starkChat.role,starkChat.failed,rows]);if(u.contactKey===stamp)return;u.contactKey=stamp;
 const active=document.activeElement?.dataset?.chatRole;
 u.contacts.replaceChildren();
 if(starkChat.failed==='denied')return;
 for(const {key,name,latest} of rows){
  const b=chatControl('',()=>chatSetRole(key,{fromContact:true}));b.classList.add('stark-chat-contact');
  b.dataset.chatRole=key;b.setAttribute('aria-current',key===starkChat.role?'true':'false');
  const copy=chatNode('span','stark-chat-contact-copy');
  copy.append(chatNode('strong',null,name),chatNode('span','stark-chat-preview',latest?latest.preview.split(/\r?\n/,1)[0]:'暂无聊天记录'));
  b.append(chatPortrait(key),copy);if(latest){
   const when=chatTimestamp(latest.observed_at,'stark-chat-contact-time');
   if(dayKey(latest.observed_at)!==dayKey(new Date().toISOString()))when.textContent=dateShort(latest.observed_at);
   b.append(when);
  }
  u.contacts.append(b);if(active===key)b.focus({preventScroll:true});
 }
}
function chatDrawControls(){
 const u=starkChat.ui;if(!u||!starkChat.active)return;
 const s=chatPage(),failure=starkChat.failed;
 u.more.hidden=!s.cursor||!!failure;u.more.disabled=!!starkChat.messageRequest;
 u.latest.hidden=!!failure||!s.newer;
 u.retry.hidden=!s.error&&!['disabled','service'].includes(failure);
 u.status.textContent=failure==='denied'?'私有工作台访问需重新验证。':failure?'暂时无法读取对话。':s.missingEvent?'未找到该消息。':s.error?'暂未成功更新。':!s.loaded?'读取中…':!s.rows.length?(Object.values(starkChat.filters).some(Boolean)?'没有匹配消息':'暂无聊天记录'):'';
 u.status.hidden=!u.status.textContent;renderAgentComposer();
}
function chatDrawMessages({anchor=null,bottom=false,oldY=null,force=false}={}){
 const u=starkChat.ui,s=chatPage();if(!u)return;
 const ctx=agentContext(),key=chatStoreKey()+'|'+s.preceding+'|'+JSON.stringify([ctx?.workspaceId,ctx?.bindingEpoch,ctx?.bindingState,s.rows.map(x=>[x.event_id,x.request_id,x.request_kind,x.request_state,x.conversation_id,x.request_turn,x.binding_epoch,x.request_workspace_id,x.executor_kind,x.executor_alias,x.request_error,x.request_promoted,x.requested_preference,x.confirmed_execution_config,x.preference_status])]);
 if(force||u.messagesKey!==key){
  const f=document.createDocumentFragment();let prev=s.preceding,lastTask=null;
  for(const m of s.rows){
   const group=taskChatBoundary(m.observed_at,prev),out=m.direction==='dispatch'||m.direction==='coordination';
   if(group.date||group.clock){
    const stamp=chatNode('time','stark-chat-time',[
     group.date?taskChatTime.date.format(new Date(m.observed_at)):'',group.clock?taskChatTime.clock.format(new Date(m.observed_at)):''
    ].filter(Boolean).join(' '));
    stamp.dataset.chatTimeFor=m.event_id;stamp.dateTime=m.observed_at;f.append(stamp);
   }
   const row=chatNode('article','stark-chat-row '+(out?'outgoing':'incoming'));row.dataset.chatEvent=m.event_id;
   const time=chatTimestamp(m.observed_at,'sr');row.append(time);
   if(!out)row.append(chatNode('span','stark-chat-sender',STARK_CHAT_NAMES.get(m.role_key)+(m.request_id?' · 角色回执':'')));
   row.append(chatNode('div','stark-chat-bubble',m.body_text));
   if(m.request_id){row.dataset.agentRequest=m.request_id;const meta=chatNode('small','stark-agent-message-state',agentRequestMeta(m));meta.dataset.state=m.request_state;row.append(meta);const config=agentConfigMeta(m);if(config){const cfg=chatNode('small','stark-agent-message-state',config);cfg.dataset.configuration='actual-vs-requested';row.append(cfg);}
    if(agentCanPromote(m)||agentCanAuthorize(m)){const actions=chatNode('div','stark-agent-message-actions');
     if(agentCanPromote(m))actions.append(chatControl('转为任务',e=>promoteAgentMessage(m,e)));
     if(agentCanAuthorize(m))actions.append(chatControl('授权此请求',e=>openAgentAuthorize(m,e)));
     row.append(actions);
    }
   }
   if(m.task_id&&m.task_title&&(lastTask!==m.task_id||group.clock||group.date)){
    const source=chatControl(m.task_title,()=>choose(m.task_id),'查看任务：'+m.task_title);
    source.classList.add('stark-chat-message-task');row.append(source);
   }
   lastTask=m.task_id;
   f.append(row);prev=m.observed_at;
  }
  u.timeline.replaceChildren(f);u.messagesKey=key;
 }
 if(bottom)u.feed.scrollTop=u.feed.scrollHeight;
 else if(anchor){
  const row=[...u.timeline.querySelectorAll('[data-chat-event]')].find(n=>n.dataset.chatEvent===anchor[0]);
  if(row)u.feed.scrollTop+=row.getBoundingClientRect().top-u.feed.getBoundingClientRect().top-anchor[1];
  else if(oldY!=null)u.feed.scrollTop=oldY;
 }else if(oldY!=null)u.feed.scrollTop=oldY;
 chatDrawControls();
}
const chatNarrow=()=>matchMedia('(max-width:780px)').matches;
const chatDrawer=()=>matchMedia('(max-width:1247px)').matches;
function chatSetDetails(open=true){
 const u=starkChat.ui;if(!u)return;
 if(!chatDrawer()){starkChat.details=open;chatDraw({replace:false});return;}
 if(open){if(!u.drawer.open)u.drawer.showModal();chatShowRole();}
 else if(u.drawer.open){window.starkTaskChatRole?.leave();u.drawer.close();chatShowRole();u.details.focus({preventScroll:true});}
}
function chatShowRole(){
 const u=starkChat.ui,drawer=chatDrawer();
 if(!u)return;
 const target=drawer?(u.drawer.open?u.mobileDetailHost:null):starkChat.details?u.detailsHost:null;
 u.root.classList.toggle('no-role-details',!target||drawer);
 u.details.setAttribute('aria-expanded',String(!!target));
 u.details.setAttribute('aria-controls',drawer?'starkChatRoleDrawer':'starkChatRolePane');
 u.detailsHost.hidden=!target||drawer;
 if(!drawer&&u.drawer.open)u.drawer.close();
 if(starkChat.failed==='denied'||!target){window.starkTaskChatRole?.leave();return;}
 window.starkTaskChatRole?.show(target,starkChat.role);
}
function chatDrawFilters(){
 const u=starkChat.ui;if(!u)return;
 const grouped=projectGroupsEnabled(),f=starkChat.filters,projects=grouped?STARK_PROJECTS:wfArray(wf.summary?.projects).map(p=>[p.task_id,wfProjectTitle(p.task_id)]),tasks=grouped?(f.project?projectTasks(f.project):[]):data.tasks.map(t=>[t.id,t.title]);
 const sig=JSON.stringify([grouped,f.project,f.task,projects,tasks]);
 if(u.filterKey!==sig){
  u.filterKey=sig;
  const populate=(node,rows,value,label)=>{
   const opts=[[null,label],...rows];if(value&&!rows.some(x=>x[0]===value))opts.push([value,'所选记录']);
   node.replaceChildren(...opts.map(([key,title])=>optionForActivity(key||'',title,key===value)));
   node.value=value;
  };
  populate(u.filterProject,projects,f.project,grouped?'全部':'所有项目');populate(u.filterTask,tasks,f.task,grouped?'全部任务':'所有任务');u.filterTask.hidden=grouped&&!f.project&&!f.task;
 }
 u.clear.hidden=!Object.values(f).some(Boolean);
}
function chatDraw({replace=false}={}){
 const u=starkChat.ui;if(!u||!starkChat.active)return;
 u.name.textContent=STARK_CHAT_NAMES.get(starkChat.role);
 u.root.dataset.screen=starkChat.screen;chatDrawContacts();chatDrawFilters();chatShowRole();
 if(replace){const s=chatPage();chatDrawMessages({oldY:s.scroll,bottom:s.scroll===null,force:true});}
}
function chatFormSelect(label){const n=chatNode('select');n.setAttribute('aria-label',label);return n;}
function makeTaskChat(){
 const root=chatNode('section','stark-chat-layout');root.id='taskChatView';root.setAttribute('aria-label','团队群聊');
 const contactPanel=chatNode('aside','stark-chat-contacts'),ch=chatNode('div','stark-chat-contact-head');
 const menu=chatControl('☰',()=>openRail(),'打开主导航');menu.classList.add('stark-chat-mobile-nav');ch.append(menu,chatNode('h2',null,'联系人'));
 const contacts=chatNode('nav','stark-chat-contact-list');contacts.setAttribute('aria-label','联系人');contactPanel.append(ch,contacts);
 const convo=chatNode('section','stark-chat-conversation'),head=chatNode('header','stark-chat-conversation-head');
 const back=chatControl('‹',()=>{starkChat.screen='contacts';chatDraw();contacts.querySelector('[aria-current="true"]')?.focus({preventScroll:true});},'返回联系人');back.classList.add('stark-chat-mobile-back');
 const name=chatNode('h2','stark-chat-name');name.tabIndex=-1;
 const filter=chatNode('details','stark-chat-filter'),toggle=chatNode('summary',null,'搜索');toggle.title='搜索任务、项目或消息';
 const form=chatNode('form','stark-chat-filter-form'),query=chatNode('input');query.type='search';query.maxLength=120;query.placeholder='搜索消息';query.setAttribute('aria-label','搜索消息');query.autocomplete='off';
 const filterTask=chatFormSelect('按任务筛选消息'),filterProject=chatFormSelect('按项目筛选消息');
 const submit=chatNode('button','stark-chat-button','搜索');submit.type='submit';form.append(query,filterProject,filterTask,submit);filter.append(toggle,form);
 filterTask.addEventListener('change',()=>{if(!projectGroupsEnabled()&&filterTask.value)filterProject.value='';});
 filterProject.addEventListener('change',()=>{
  if(!projectGroupsEnabled()){if(filterProject.value)filterTask.value='';return;}
  filterTask.replaceChildren(optionForActivity('','全部任务',true),...projectTasks(filterProject.value).map(([id,title])=>optionForActivity(id,title,false)));filterTask.hidden=!filterProject.value;
 });
 form.onsubmit=e=>{e.preventDefault();chatSetRole(starkChat.role,{query:query.value.trim(),task:filterTask.value,project:filterProject.value});name.focus({preventScroll:true});};
 const clear=chatControl('清除筛选',()=>chatSetRole(starkChat.role));clear.hidden=true;
 const details=chatControl('个人资料',()=>chatSetDetails(chatDrawer()?!drawer.open:!starkChat.details));details.setAttribute('aria-controls','starkChatRolePane');
 const preferences=chatControl('模型设置',openAgentPreference,'为当前角色设置模型和思考强度');preferences.classList.add('stark-agent-model-settings');head.append(back,name,preferences,clear,filter,details);
 const feed=chatNode('div','stark-chat-feed');feed.tabIndex=0;feed.setAttribute('aria-label','消息时间线');
 const status=chatNode('p','stark-chat-status');status.setAttribute('role','status');
 const retry=chatControl('重试',()=>{starkChat.failed=null;chatCycle();});retry.classList.add('stark-chat-retry');
 const more=chatControl('加载更早消息',()=>chatReadMessages({more:true}));more.classList.add('stark-chat-more');
 const timeline=chatNode('div','stark-chat-timeline');feed.append(more,status,retry,timeline);
 const latest=chatControl('新消息',()=>{
  const s=chatPage();s.newer=false;
  if(s.pending){const p=s.pending;s.pending=null;s.rows=p.messages.slice().reverse();s.cursor=p.next_cursor;s.preceding=p.preceding_observed_at;s.lastIDs=new Set(s.rows.map(x=>x.event_id));}
  chatDrawMessages({bottom:true});chatDrawControls();
 });latest.classList.add('stark-chat-latest');latest.hidden=true;
 feed.addEventListener('scroll',()=>{if(chatNearBottom()&&!chatPage().pending&&chatPage().newer){chatPage().newer=false;chatDrawControls();}},{passive:true});
 const agentComposerUI=makeAgentComposer();convo.append(head,feed,latest,agentComposerUI.form);
 const detailsHost=chatNode('aside','stark-chat-role');detailsHost.id='starkChatRolePane';detailsHost.setAttribute('aria-label','个人资料');
 const drawer=chatNode('dialog','stark-chat-drawer');drawer.id='starkChatRoleDrawer';drawer.setAttribute('aria-label','个人资料');
 const close=chatControl('关闭',()=>chatSetDetails(false));close.classList.add('stark-chat-drawer-close');
 const mobileDetailHost=chatNode('div','stark-chat-role');drawer.append(close,mobileDetailHost);
 drawer.addEventListener('cancel',e=>{e.preventDefault();chatSetDetails(false);});
 drawer.addEventListener('click',e=>{if(e.target===drawer)chatSetDetails(false);});
 root.append(contactPanel,convo,detailsHost,drawer);$('scroll').before(root);
 return {root,contacts,name,filter,query,filterTask,filterProject,clear,details,feed,timeline,status,retry,more,latest,detailsHost,drawer,mobileDetailHost,agentComposer:agentComposerUI};
}
function mountTaskChat(){
 if(!starkChat.ui)starkChat.ui=makeTaskChat();
 if(workspaceAuthDenied)starkChat.failed='denied';else if(starkChat.failed==='denied')starkChat.failed=null;
 const changed=!starkChat.active;
 starkChat.active=true;starkChat.ui.root.hidden=false;
 chatDraw({replace:changed});if(changed)chatCycle();
}

/* Activity: existing data and controls are used for the two visible columns. */
let taskChatOriginalActions=null,taskChatChromeView=null,compactNavPriorHQHidden=false;
function compactNavActive(){return $('shell').classList.contains('stark-compact-nav');}
function setCompactNav(open){
 const shell=$('shell'),toggle=$('closeRail');
 shell.classList.toggle('stark-compact-nav-open',!!open);
 shell.classList.remove('railHidden');
 toggle.setAttribute('aria-label',open?'收起主导航':'展开主导航');
 toggle.setAttribute('aria-expanded',String(!!open));
}
function syncCompactNavRoute(view){
 const shell=$('shell'),compact=view!=='hq';
 if(compact&&!compactNavActive()){
  compactNavPriorHQHidden=shell.classList.contains('railHidden');
  shell.classList.add('stark-compact-nav');setCompactNav(false);
 }else if(!compact&&compactNavActive()){
  shell.classList.remove('stark-compact-nav','stark-compact-nav-open');
  shell.classList.toggle('railHidden',compactNavPriorHQHidden);
  $('closeRail').setAttribute('aria-label','收起侧栏');$('closeRail').removeAttribute('aria-expanded');
 }
}

function prepareTaskChatWorkspaceChrome(view){
 syncCompactNavRoute(view);
 const toolbar=$('main').querySelector('.toolbar-inner');
 const actions=taskChatOriginalActions?.actions||toolbar.querySelector('.toolbar-actions');
 if(!taskChatOriginalActions)taskChatOriginalActions={actions,home:toolbar};
 if(actions.parentNode!==toolbar)toolbar.append(actions);
 if(taskChatChromeView!==view&&['overview','delivery','chat','health'].includes(view)&&!$('statusPanel').hidden){
  StarkMotion.hidePop($('statusPanel'),$('statusToggle'));
 }
 taskChatChromeView=view;
 $('shell').classList.toggle('stark-activity-mode',view==='overview');
 $('shell').classList.toggle('stark-deliverables-mode',view==='delivery');
}
function mountTaskChatWorkspaceChrome(view){
 if(!['overview','delivery'].includes(view)||workspaceAuthDenied)return;
 const root=$('workspaceContent'),target=view==='overview'?$('activity-feed-start'):root;
 if(!target)return;
 if(view==='overview')target.append(taskChatOriginalActions.actions);
 // The original navigation remains accessible when its former top toggle is hidden.
 const switcher=action('',()=>openRail(),'icon-button stark-workspace-rail','stark-workspace-rail');
 switcher.setAttribute('aria-label','打开主导航');switcher.append(icon('sidebar'));
 root.prepend(switcher);
}
const activityUI={project:'',task:'',status:'',projects:false,scroll:[0,0],jump:null};
function activityProjectsOpen(){return activityUI.projects;}
function activityHistoryScope(){return activityUI.task||'*';}
function optionForActivity(value,name,selected){const o=elt('option',null,name);o.value=value;o.selected=selected;return o;}
function captureActivityScroll(){
 const a=$('starkActivity'),l=a?.querySelector('.stark-activity-left'),r=a?.querySelector('.stark-activity-right');
 if(l&&r)activityUI.scroll=[l.scrollTop,r.scrollTop];
}
function restoreActivityScroll(preserve){
 const a=$('starkActivity');if(!a)return;
 const l=a.querySelector('.stark-activity-left'),r=a.querySelector('.stark-activity-right');
 if(preserve){l.scrollTop=activityUI.scroll[0];r.scrollTop=activityUI.scroll[1];}
 if(activityUI.jump){const selector=activityUI.jump;activityUI.jump=null;r.querySelector(selector)?.scrollIntoView({block:'start'});}
}
function activitySelectTask(id){
 activityUI.task=id;activityUI.scroll[1]=0;render(true,{hq:false,rail:false});ensureCurrentHistory();
}
function activityPanelFilters(){
 const wrap=elt('div','stark-activity-filters');
 const project=chatFormSelect('按项目筛选动态'),task=chatFormSelect('按任务筛选动态'),state=chatFormSelect('按状态筛选动态');
 project.dataset.focusKey='activity-project-filter';task.dataset.focusKey='activity-task-filter';state.dataset.focusKey='activity-state-filter';
 project.append(optionForActivity('','全部',!activityUI.project),...STARK_PROJECTS.map(([k,n])=>optionForActivity(k,n,activityUI.project===k)));
 task.append(optionForActivity('','全部任务',!activityUI.task));
 for(const [id,title] of projectTasks(activityUI.project))if(activityUI.project)task.append(optionForActivity(id,title,activityUI.task===id));
 if(activityUI.task&&!Array.from(task.options).some(o=>o.value===activityUI.task))task.append(optionForActivity(activityUI.task,getTask(activityUI.task)?.title||'所选任务',true));
 task.hidden=!activityUI.project&&!activityUI.task;
 if(!projectGroupsEnabled()){project.hidden=true;task.hidden=false;task.replaceChildren(optionForActivity('','全部项目',!activityUI.task),...data.tasks.map(t=>optionForActivity(t.id,activityProjectTitle(t.id),activityUI.task===t.id)));}
 project.addEventListener('change',()=>{activityUI.project=project.value;activitySelectTask('');});
 state.append(...[['','全部状态'],['working','进行中'],['attention','需要处理'],['complete','已完成'],['other','其他']].map(([k,n])=>optionForActivity(k,n,activityUI.status===k)));
 task.addEventListener('change',()=>activitySelectTask(task.value));
 state.addEventListener('change',()=>{activityUI.status=state.value;render(true,{hq:false,rail:false});});
 const search=chatControl('搜索',()=>{openRail();$('search').focus();},'搜索工作台任务与项目');
 wrap.append(project,task,state,search);return wrap;
}
function renderTaskChatActivity(root){
 const grid=elt('div','stark-activity');grid.id='starkActivity';
 const left=elt('section','stark-activity-column stark-activity-left'),right=elt('section','stark-activity-column stark-activity-right');
 left.setAttribute('aria-label','工作进展');right.setAttribute('aria-label','全部动态');
 grid.append(left,right);root.append(grid);renderOverview(left);
 // The full original timeline is immediately adjacent, not repeated in the summary.
 left.querySelector('.progress-events')?.parentElement?.remove();
 const head=sectionHead('全部动态');head.id='activity-feed-start';right.append(head,activityPanelFilters());
 const scope=activityHistoryScope(),rows=historyRows(scope);
 const bucket=t=>{if(t?.state==='complete')return 'complete';const k=taskDisplay(t).key;return k==='working'?'working':['approval','unread','attention','waiting'].includes(k)||t?.state==='needs_attention'?'attention':'other';};
 const selected=projectGroupsEnabled()&&activityUI.project?rows.filter(r=>getTask(r.task_id)?.project_id===activityUI.project):rows;
 const shown=activityUI.status?selected.filter(r=>bucket(getTask(r.task_id))===activityUI.status):selected;
 const total=elt('p','history-status',activityUI.status||activityUI.project?'已读取 '+rows.length+' 条 · 符合筛选 '+shown.length+' 条':countLabel(scope));
 right.append(total,recordList(shown,true),historyControls(scope));
 const projects=dividerDetail('activity-projects-entry','项目详情',activityUI.projects,'stark-activity-projects');
 projects.open=activityUI.projects;
 projects.addEventListener('toggle',()=>{if(projects.open===activityUI.projects)return;activityUI.projects=projects.open;render(true,{hq:false,rail:false});});
 if(activityUI.projects){const body=elt('div','stark-activity-project-body');renderWorkflowProjects(body);projects.append(body);}
 right.append(projects);
}
// Retired standalone aliases are redirected to the existing workbench, never mounted.
const healthWorkspaceRoute=id=>typeof id==='string'&&/^(?:health(?:-archive)?|fitness)(?:\/|$)/i.test(id);
function taskChatRoute(id){
 if(id==='projects'){activityUI.projects=true;activityUI.jump='.stark-activity-projects';return 'overview';}
 if(id==='all'){activityUI.jump='#activity-feed-start';return 'overview';}
 return id;
}
function installTaskChat(){
 const btn=$('taskChatBtn'),glyph=$('taskChatIcon');
 const svg=icon('all');svg.firstElementChild.innerHTML='<path d="M5 5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 3v-4a2 2 0 0 1-1-2V7a2 2 0 0 1 2-2z"/><path d="M8 10h8m-8 4h5"/>';glyph.append(svg);
 const nav=$('rail').querySelector('.nav');for(const button of nav.querySelectorAll('button')){button.setAttribute('aria-label',button.textContent.trim());button.title=button.textContent.trim();}
 const sidebar=$('closeRail');
 sidebar.addEventListener('click',e=>{if(compactNavActive()&&!mobile()){e.stopImmediatePropagation();setCompactNav(!$('shell').classList.contains('stark-compact-nav-open'));syncRailChrome();}},true);
 btn.onclick=()=>{choose('chat');if(mobile())closeMobile(false);};
 window.openStarkTaskChat=(role,filter={})=>{if(STARK_CHAT_NAMES.has(role))chatSetRole(role,{...filter,fromContact:true});choose('chat');};
 const link=()=>{
  const url=new URL(location.href),hash=url.hash.slice(1),[route,query='']=hash.split('?'),alias=route||url.searchParams.get('view');
  if(healthWorkspaceRoute(alias)){
   url.searchParams.delete('view');url.hash='#health';window.history.replaceState(null,'',url.pathname+url.search+url.hash);choose('health');return true;
  }
  if(alias==='chat'){
   const q=new URLSearchParams(query),role=q.get('role');
   if(STARK_CHAT_NAMES.has(role))chatSetRole(role,{fromContact:true,task:q.get('task'),project:q.get('project'),event:q.get('event')});
   choose('chat');return true;
  }
  if(alias==='tva'){const q=new URLSearchParams(query),project=q.get('project'),task=q.get('task');if(agentRequestProject(project))resetTVAScope(project,agentRequestTask(task)?task:'');choose('tva');return true;}
  if(['hq','delivery','waiting'].includes(alias)){choose(alias);return true;}
  if(['activity','overview','all','projects'].includes(alias)){
   const q=new URLSearchParams(query),id=chatResolveFilter(q.get('project')||url.searchParams.get('project'));
   if(alias==='projects'&&id)wf.mapSelection=id;
   if(id)activityUI.task=id;
   choose(alias==='activity'?'overview':alias);return true;
  }
  return false;
 };
 window.addEventListener('hashchange',link);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){chatStopTimer();chatAbortRequests('hidden');}else if(starkChat.active)chatCycle();});
 window.addEventListener('pagehide',e=>{chatStopTimer();chatAbortRequests('pagehide');if(!e.persisted)clearAgentComposer();});
 window.addEventListener('pageshow',e=>{if(e.persisted&&starkChat.active)chatCycle();});
 matchMedia('(max-width:1247px)').addEventListener('change',()=>{if(starkChat.active)chatShowRole();});
 if(!link())choose('chat');
}

/* Short, cancellable, source-directed motion. The real element remains the
   focus/interaction target, and business state is never changed by animation. */
const StarkMotion=(()=>{
 const active=new Map(),preference=matchMedia('(prefers-reduced-motion: reduce)');
 const reduce=()=>preference.matches;
 preference.addEventListener?.('change',()=>{if(reduce())for(const a of Array.from(active.values())){try{a.finish()}catch{}}});
 const rect=n=>{if(!n||!n.isConnected||n.hidden||!n.getClientRects().length)return null;const r=n.getBoundingClientRect();return r.width>0&&r.height>0?{left:r.left,top:r.top,width:r.width,height:r.height}:null};
 const cancel=n=>{const a=active.get(n);if(a){active.delete(n);a.onfinish=null;a.cancel();}};
 const transform=(from,to)=>from&&to?'translate3d('+(from.left-to.left)+'px,'+(from.top-to.top)+'px,0) scale('+Math.max(.04,from.width/to.width)+','+Math.max(.04,from.height/to.height)+')':'translate3d(0,5px,0)';
 function play(n,frames,opts={},done=()=>{}){
  cancel(n);
  if(!n?.animate){done();return;}
  if(reduce()){done();return;}
  let a;try{a=n.animate(frames,{duration:opts.duration||180,easing:opts.easing||'cubic-bezier(.2,.8,.2,1)',fill:'both'});}catch{done();return;}
  active.set(n,a);a.onfinish=()=>{if(active.get(n)!==a)return;active.delete(n);a.onfinish=null;done();a.cancel();};
 }
 function compactTransform(source,to){if(!source||!to)return 'translate3d(0,5px,0)';const dx=Math.max(-12,Math.min(12,source.left+source.width/2-to.left-to.width/2)),dy=Math.max(-8,Math.min(8,source.top+source.height/2-to.top-to.height/2));return 'translate3d('+dx+'px,'+dy+'px,0)'}
 function enter(n,source,{duration=280,interrupted=false,compact=false}={}){
  const now=interrupted?rect(n):null;cancel(n);const to=rect(n);const from=now||source;
  delete n.dataset.motionClosing;
  if(!to)return;
  play(n,[{transformOrigin:'0 0',transform:compact?compactTransform(from,to):transform(from,to),opacity:compact?0:from?.width?0.86:0},{transformOrigin:'0 0',transform:'none',opacity:1}],{duration});
 }
 function leave(n,source,done,{duration=225,compact=false}={}){
  const at=rect(n),opacity=getComputedStyle(n).opacity;cancel(n);const to=rect(n);n.dataset.motionClosing='true';
  play(n,[{transformOrigin:'0 0',transform:transform(at,to),opacity},{transformOrigin:'0 0',transform:compact?compactTransform(source,to):source&&to?transform(source,to):'translate3d(0,4px,0)',opacity:0}],{duration,easing:'cubic-bezier(.4,0,.8,1)'},()=>{delete n.dataset.motionClosing;done();});
 }
 function pop(panel,button,open){
  const isOpen=button.getAttribute('aria-expanded')==='true';
  if(open===isOpen)return;
  const wasVisible=!panel.hidden;const opacity=wasVisible?getComputedStyle(panel).opacity:'0';cancel(panel);
  button.setAttribute('aria-expanded',String(open));
  if(open){panel.hidden=false;panel.inert=false;play(panel,[{opacity,transform:'translateY(-4px)'},{opacity:1,transform:'none'}],{duration:165});}
  else{panel.inert=true;play(panel,[{opacity,transform:'none'},{opacity:0,transform:'translateY(-4px)'}],{duration:130,easing:'cubic-bezier(.4,0,.8,1)'},()=>{panel.hidden=true;panel.inert=false});}
 }
 function hidePop(panel,button){cancel(panel);panel.hidden=true;panel.inert=false;button.setAttribute('aria-expanded','false');}
 return {rect,cancel,enter,leave,pop,hidePop};
})();

/* Agent Workspace — actual task, approval and history workspace.
   No task/approval creation, no inferred phases and no synthetic activity. */
const APP_TITLE=window.STARK_INSTALLATION?.workspaceName||'Agent Workspace';
const REVIEW_MODE=Boolean(window.STARK_LOCAL_REVIEW||window.STARK_REVIEW_FIXTURE);
const $=id=>document.getElementById(id);
const elt=(tag,cl,txt)=>{const e=document.createElement(tag);if(cl)e.className=cl;if(txt!=null)e.textContent=String(txt);return e;};
const icons={
 sidebar:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M10 4v16"/>',
 hq:'<path d="M12 3 21 8v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8"/>',
 home:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
 health:'<path d="M2 13h4l3-8 4.2 15L16 11l2 2h4"/>',
 tva:'<path d="M3 12h18M7 12c3 0 3-6 7-6h6M11 12c3 0 3 6 7 6h2"/><circle cx="7" cy="12" r="1.4"/><circle cx="20" cy="6" r="1.2"/><circle cx="20" cy="18" r="1.2"/>',
 activity:'<path d="M5.5 5.5h.01M5.5 12h.01M5.5 18.5h.01M9 5.5h10M9 12h7M9 18.5h10" stroke-width="1.8"/><path d="M5.5 6.5v4.5m0 2v4.5"/><circle cx="5.5" cy="5.5" r="1.2"/><circle cx="5.5" cy="12" r="1.2"/><circle cx="5.5" cy="18.5" r="1.2"/>',
 all:'<path d="M7 6h13M7 12h13M7 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
 file:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 9h6M9 13h6"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4 4"/>',
 expand:'<path d="m5 9 7 7 7-7"/>',
};
function icon(kind,cl='icon'){const e=elt('span',cl);e.setAttribute('aria-hidden','true');e.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(icons[kind]||icons.file)+'</svg>';return e;}
for(const [id,kind] of [['openRail','sidebar'],['closeRail','sidebar'],['hqRailExit','sidebar'],['searchIcon','search'],['hqIcon','hq'],['homeIcon','activity'],['tvaIcon','tva'],['allIcon','all'],['projectsIcon','home'],['deliveryIcon','file'],['healthIcon','health']])$(id)?.append(icon(kind));
$('reviewBanner').hidden=!REVIEW_MODE;
const tNum=v=>{const n=Date.parse(v);return Number.isFinite(n)?n:-Infinity;};
const compareId=(a,b)=>String(a)<String(b)?-1:String(a)>String(b)?1:0;
const descending=(a,b,key='occurred_at')=>tNum(b[key])-tNum(a[key])||compareId(b.id,a.id);
const ordered=(rows,key='occurred_at')=>[...rows].sort((a,b)=>descending(a,b,key));
const dayKey=x=>tNum(x)>-Infinity?new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Asia/Shanghai'}).format(new Date(x)):'';
const day=x=>tNum(x)>-Infinity?new Intl.DateTimeFormat('zh-CN',{year:'numeric',month:'long',day:'numeric',timeZone:'Asia/Shanghai'}).format(new Date(x)):'日期未知';
const clock=x=>tNum(x)>-Infinity?new Intl.DateTimeFormat('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Shanghai'}).format(new Date(x)):'—';
const dateShort=x=>tNum(x)>-Infinity?new Intl.DateTimeFormat('en-US',{month:'2-digit',day:'2-digit',timeZone:'Asia/Shanghai'}).format(new Date(x)):'—';
const fmt=x=>tNum(x)>-Infinity?(dayKey(x)===dayKey(new Date().toISOString())?'今天':dateShort(x))+' '+clock(x):'时间未知';
const fmtStamp=x=>(typeof x==='number'?Number.isFinite(x):tNum(x)>-Infinity)?new Intl.DateTimeFormat('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false,timeZone:'Asia/Shanghai'}).format(new Date(x)):'—';
const railTime=x=>dayKey(x)&&dayKey(x)===dayKey(new Date().toISOString())?clock(x):dateShort(x);
function safeLink(v){try{const u=new URL(v);return u.protocol==='https:'?u.href:null}catch{return null}}
const isActive=t=>['in_progress','needs_attention','upcoming'].includes(t.state);
const kindLabel={start:'开始',update:'进展',completed:'完成记录',waiting:'等待处理',delivery:'交付',failed:'未完成'};
const stateLabels={in_progress:'待续',complete:'已完成',needs_attention:'待处理',upcoming:'待开始',failed:'未完成',cancelled:'已停止'};
const reviewLabels={approved:'已确认',rejected:'需调整',cancelled:'已撤回',expired:'已过期',pending:'待确认'};
let data={tasks:[],events:[],synced_at:null},current='overview',first=true,connection='initial',readAt=null,loading=false,queuedRefresh=false,activeRequest=null,routeTransitionTimer=null;
let workspaceAuthDenied=false,workspaceAccessEpoch=0;
const workspaceRequests=new Set(), syncCriticalAge=15000, syncHistoryTTL=60000;
let attentionETag=null,attentionAbort=null,attentionVerifiedAt=null;
const attentionStrongTag=x=>/^"stark-attention-[a-f0-9]{64}"$/.test(x||'');
function resetAttentionValidator(){attentionETag=null;attentionVerifiedAt=null;attentionAbort?.abort('inactive');}
function advanceAttentionValidator(){attentionETag=null;attentionAbort?.abort('superseded');}
function workspaceVisible(){return !document.hidden&&navigator.onLine!==false;}
function abortWorkspaceReads(){activeRequest?.abort('inactive');attentionAbort?.abort('inactive');for(const x of workspaceRequests)if(x.read)x.controller.abort('inactive');if(typeof abortHQRoleSync==='function')abortHQRoleSync();}

let reviewRows=[],reviewReady=false,reviewFailed=false,reviewReadAt=null,reviewBusy=false,reviewQueued=false,reviewRevision=0;
const conditionDrafts=new Map(),conditionBusy=new Set(),conditionFeedback=new Map();
let attentionSnapshot=null,attentionFailed=false,attentionBusy=false,attentionQueued=false,attentionRevision=0,attentionMutationBusy=false;
const disclosures=new Map();
const roleDefs=[["jarvis","Coordinator"],["captain","Agent 1"],["peter","Agent 2"],["banner","Agent 3"],["hawkeye","Agent 4"],["widow","Agent 5"],["reed","Agent 6"]].map(([id,name])=>[id,window.STARK_INSTALLATION?.roles?.[id]?.name||name]);
// Current approval and non-approval conditions come from one owner-only
// atomic API. The paginated review source remains only for past receipts.
const pending=()=>attentionSnapshot?.reviews||[];
const attentionConditions=()=>attentionSnapshot?.conditions||[];
const attentionFresh=()=>!!attentionSnapshot&&!attentionFailed&&!workspaceAuthDenied&&connection==='online'&&attentionVerifiedAt!=null&&Date.now()-attentionVerifiedAt<syncCriticalAge;
const attentionCount=()=>attentionFresh()?attentionSnapshot.counts.total:null;
const unreadReviews=()=>pending().filter(r=>!r.read_at);
const attentionSummary=()=>attentionFresh()?'需决定 '+pending().length+' · 普通未读 '+attentionConditions().length+' · 审批未读 '+unreadReviews().length:'待处理事项数量待同步';
// A task's actual workflow state and its exact current reminder revision are
// different. Only the authoritative read projection can establish unread/read;
// a stale task snapshot or unavailable projection never invents a read receipt.
function currentConditionMatches(c,t){return c?.task_id===t?.id&&c.updated_at===t.updated_at&&c.title===t.title&&c.summary===t.summary;}
function attentionTaskKind(t){
 if(!t||!attentionFresh())return 'unknown';
 if(pending().some(r=>r.task_id===t.id))return 'approval';
 if(t.state!=='needs_attention')return 'none';
 if(attentionConditions().some(c=>currentConditionMatches(c,t)))return 'unread';
 if((attentionSnapshot?.acknowledged_conditions||[]).some(c=>currentConditionMatches(c,t)))return 'read';
 return 'unknown';
}
function attentionNotice(){if(workspaceAuthDenied)return '私有工作台访问需重新验证。';if(attentionFailed||attentionVerifiedAt!=null&&Date.now()-attentionVerifiedAt>=syncCriticalAge||['offline','failed'].includes(connection))return attentionSnapshot?'当前待处理事项暂未读取成功，以下为上次记录，审批操作已暂停。':'当前待处理事项暂未读取成功。';return attentionSnapshot?'暂无待处理事项。':'正在读取待处理事项…';}
function normalizeAttention(v){
 if(!v||!Array.isArray(v.reviews)||!Array.isArray(v.conditions)||!v.counts)throw Error('待处理列表无效');
 const ids=new Set(),tasks=new Set(),conditionIds=new Set();
 for(const r of v.reviews){if(!r||typeof r.id!=='string'||!r.id||ids.has(r.id)||r.status!=='pending')throw Error('待审批记录无效');ids.add(r.id);if(typeof r.task_id==='string'&&r.task_id)tasks.add(r.task_id);}
 for(const c of v.conditions){if(!c||c.source!=='task_needs_attention'||typeof c.task_id!=='string'||!c.task_id||typeof c.title!=='string'||conditionIds.has(c.task_id)||tasks.has(c.task_id))throw Error('待处理条件无效');conditionIds.add(c.task_id);}
 if(v.counts.reviews!==v.reviews.length||v.counts.conditions!==v.conditions.length||v.counts.total!==v.reviews.length+v.conditions.length)throw Error('待处理数量不一致');
 if(v.counts.unread_reviews!==undefined){const unread=v.reviews.filter(r=>!r.read_at).length;if(v.counts.pending_decisions!==v.reviews.length||v.counts.unread_reviews!==unread||v.counts.read_reviews!==v.reviews.length-unread||v.counts.unread_total!==unread+v.conditions.length)throw Error('未读与正式审批数量不一致');}
 const acknowledged=Array.isArray(v.acknowledged_conditions)?v.acknowledged_conditions:[];for(const c of acknowledged){if(!c||typeof c.task_id!=='string'||conditionIds.has(c.task_id)||tasks.has(c.task_id))throw Error('已读条件无效');conditionIds.add(c.task_id);}
 return {reviews:v.reviews,conditions:v.conditions,acknowledged_conditions:acknowledged,counts:v.counts,synced_at:v.synced_at||null};
}
function resetAttention(){resetAttentionValidator();conditionBusy.clear();conditionDrafts.clear();conditionFeedback.clear();attentionRevision++;attentionSnapshot=null;attentionFailed=true;attentionQueued=false;attentionMutationBusy=false;}
function invalidateAttention(){advanceAttentionValidator();attentionRevision++;attentionFailed=true;attentionQueued=true;}
function applyAttentionSnapshot(raw){
 const next=normalizeAttention(raw),changed=!attentionSnapshot||attentionFailed||JSON.stringify([attentionSnapshot.reviews,attentionSnapshot.conditions,attentionSnapshot.acknowledged_conditions,attentionSnapshot.counts])!==JSON.stringify([next.reviews,next.conditions,next.acknowledged_conditions,next.counts]);
 attentionSnapshot=next;attentionFailed=false;attentionVerifiedAt=Date.now();const liveKeys=new Set(next.conditions.map(c=>c.task_id+':'+c.revision));
 for(const key of conditionDrafts.keys())if(!liveKeys.has(key))conditionDrafts.delete(key);for(const key of conditionFeedback.keys())if(!liveKeys.has(key))conditionFeedback.delete(key);
 return changed;
}
function refreshAttentionViews(changed=true){if(changed){render(true,{hq:false});if(typeof window!=='undefined')window.starkAttentionChanged?.();}else refreshStatus();}
async function pollAttention(force=false){
 if(workspaceAuthDenied||!workspaceVisible())return;
 const mutating=()=>typeof attentionMutationBusy!=='undefined'&&attentionMutationBusy;
 if(attentionBusy||mutating()){if(force||mutating())attentionQueued=true;return;}
 attentionBusy=true;attentionQueued=false;
 if(attentionVerifiedAt!=null&&Date.now()-attentionVerifiedAt>=syncCriticalAge&&!attentionFailed){attentionFailed=true;refreshAttentionViews(true);}
 const revision=attentionRevision,epoch=workspaceAccessEpoch,ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort('timeout'),8000);
 attentionAbort=ctrl;
 const current=()=>epoch===workspaceAccessEpoch&&revision===attentionRevision&&!workspaceAuthDenied&&!ctrl.signal.aborted;
 const url='/api/attention?responses=1',headers={};
 const prior=attentionSnapshot&&attentionStrongTag(attentionETag)?attentionETag:null;
 if(prior)headers['If-None-Match']=prior;
 try{
  let r=await fetch(url,{cache:'no-store',credentials:'same-origin',signal:ctrl.signal,headers});
  if(!current())return;
  let tag=r.headers?.get?.('etag')||null;
  if(r.status===304&&(!prior||tag!==prior||!attentionSnapshot)){
   attentionETag=null;
   r=await fetch(url,{cache:'no-store',credentials:'same-origin',signal:ctrl.signal});
   if(!current())return;tag=r.headers?.get?.('etag')||null;
   if(r.status===304)throw Error('待处理缓存校验不一致');
  }else if(r.status===304){
   const redraw=!attentionFresh();attentionFailed=false;attentionVerifiedAt=Date.now();
   refreshAttentionViews(redraw);return true;
  }
  if(r.status===401||r.status===403){denyWorkspaceAccess();return;}
  if(!r.ok)throw Error('待处理读取失败');
  const next=await r.json();if(!current())return;
  const stale=!attentionFresh(),changed=applyAttentionSnapshot(next);
  attentionETag=attentionStrongTag(tag)?tag:null;
  refreshAttentionViews(stale||changed);return true;
 }catch{
  if(epoch!==workspaceAccessEpoch||revision!==attentionRevision||workspaceAuthDenied||ctrl.signal.reason==='inactive'||ctrl.signal.reason==='superseded')return;
  const changed=!attentionFailed;attentionFailed=true;refreshAttentionViews(changed);
 }finally{
  clearTimeout(timer);if(attentionAbort===ctrl)attentionAbort=null;attentionBusy=false;
  if(attentionQueued&&!workspaceAuthDenied&&!mutating()&&workspaceVisible()){attentionQueued=false;queueMicrotask(()=>pollAttention(true));}
 }
}
const getTask=id=>data.tasks.find(t=>t.id===id);
// Goal lifecycle, verified current execution and user action are distinct.
function taskExecutionAvailable(){return connection==='online'&&data.task_execution_contract===1;}
function taskActorState(r,now=Date.now()){
 if(Date.parse(r?.working_until)>now)return 'working';
 if(Date.parse(r?.waiting_until)>now)return 'waiting';
 return r?.error===true?'error':'none';
}
function taskExecution(t){
 if(!t||!isActive(t))return {status:'none',actors:[]};
 const p=t.execution;
 if(!taskExecutionAvailable()||!p||!p.roles)return {status:'unknown',actors:[]};
 const rows=Object.entries(p.roles),actors=rows.map(([id,r])=>[id,taskActorState(r)]).filter(([,s])=>s!=='none');
 const status=['working','waiting','error'].find(s=>actors.some(([,v])=>s===v))||(p.has_unverified||rows.length?'unknown':'none');
 return {status,actors};
}
function taskDisplay(t){
 if(!t)return {key:'unknown',label:'已记录',style:'neutral'};
 const k=attentionTaskKind(t);
 if(k==='approval')return {key:'approval',label:'待审批',style:'pending'};
 if(k==='unread')return {key:'unread',label:'待处理',style:'pending'};
 if(!isActive(t))return {key:t.state,label:stateLabels[t.state]||'已记录',style:'neutral'};
 const x=taskExecution(t).status;
 if(x==='working')return {key:'working',label:'进行中',style:'active'};
 if(x==='waiting')return {key:'waiting',label:'等待中',style:'neutral'};
 if(x==='error')return {key:'error',label:'执行异常',style:'neutral'};
 if(t.state==='needs_attention')return {key:k==='read'?'read':'unknown',label:k==='read'?'已读':'待核验',style:'neutral'};
 if(t.state==='upcoming')return {key:'upcoming',label:'待开始',style:'neutral'};
 return x==='unknown'?{key:'unknown',label:'待核验',style:'neutral'}:{key:'resume',label:'待续',style:'neutral'};
}
function stateText(t){return taskDisplay(t).label;}
function stateClass(t){return taskDisplay(t).style;}
function taskRailBucket(t){const k=taskDisplay(t).key;return ['approval','unread','working'].includes(k)?'current':isActive(t)?'open':'history';}
function assignment(t){return t?window.starkRoleAssignments?.().find(x=>x.taskId===t.id):null;}
function roleName(t){const a=assignment(t);if(!a||!['fixed','verified-report'].includes(a.classification))return '待归类';return roleDefs.find(r=>r[0]===a.roleId)?.[1]||'待归类';}
function latestRecord(){let n=-Infinity;for(const t of data.tasks)n=Math.max(n,tNum(t.updated_at));for(const e of data.events)n=Math.max(n,tNum(e.occurred_at));return n===-Infinity?null:new Date(n).toISOString();}
async function jsonRequest(path,opts={}){
 if(workspaceAuthDenied){const e=Error('私有工作台访问需重新验证');e.status=401;throw e}
 const epoch=workspaceAccessEpoch,controller=new AbortController(),timer=setTimeout(()=>controller.abort('timeout'),8000);
 const ticket={controller,read:!opts.method||opts.method==='GET'};workspaceRequests.add(ticket);
 try{
  const r=await fetch(path,{cache:'no-store',credentials:'same-origin',...opts,signal:controller.signal});
  if(epoch!==workspaceAccessEpoch||controller.signal.aborted)throw Error('旧访问响应已失效');
  if(r.status===401||r.status===403)denyWorkspaceAccess();
  if(!r.ok||epoch!==workspaceAccessEpoch){const e=new Error('读取暂不可用');e.status=r.status;throw e}
  const value=await r.json();if(epoch!==workspaceAccessEpoch||controller.signal.aborted)throw Error('旧访问响应已失效');return value;
 }finally{clearTimeout(timer);workspaceRequests.delete(ticket);}
}
function action(text,fn,klass='btn',key=null){const b=elt('button',klass,text);b.type='button';b.onclick=fn;if(key)b.dataset.focusKey=key;return b;}
function sectionHead(title,actionLabel=null,fn=null,key=null){const h=elt('div','section-head');h.append(elt('h2',null,title));if(fn)h.append(action(actionLabel,fn,'section-link',key));return h;}
function attentionSectionHead(title,bucket,tag='h2'){
 const head=elt('div','section-head attention-section-head');head.append(elt(tag,tag==='h3'?'progress-subtitle':null,title));
 const rows=bucket==='reviews'?unreadReviews():attentionConditions();
 const b=action('全部已读',()=>markAttentionRead(bucket,rows),'btn attention-read-all','attention-read-all:'+bucket);b.dataset.bucket=bucket;
 b.disabled=!attentionFresh()||attentionMutationBusy||!rows.length||bucket==='reviews'&&rows.some(r=>!(/^[a-f0-9]{64}$/.test(r.request_hash||'')))||bucket==='conditions'&&rows.some(c=>!(/^[a-f0-9]{64}$/.test(c.revision||'')));
 b.title=bucket==='reviews'?'仅标记当前审批消息已读，正式决定仍须处理':'仅标记本次普通提醒已读，不改变任务状态';head.append(b);return head;
}
function section(title,actionLabel=null,fn=null,key=null){const s=elt('section','section');s.append(sectionHead(title,actionLabel,fn,key));return s;}
function textNotice(txt){return elt('p','empty-note',txt);}
function dividerDetail(key,label,initial=false,klass=''){const d=elt('details',klass);d.dataset.disclosure=key;d.open=disclosures.has(key)?disclosures.get(key):initial;const s=elt('summary');s.append(elt('span',null,label),icon('expand','disclose'));s.dataset.focusKey='disclosure:'+key;d.append(s);d.addEventListener('toggle',()=>{disclosures.set(key,d.open)});return d;}
function materialLink(url,label='查看'){const a=elt('a','section-link link-material',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
function capture(){const root=$('workspaceContent');for(const d of root.querySelectorAll('[data-disclosure]'))disclosures.set(d.dataset.disclosure,d.open);
 const focus=document.activeElement?.dataset?.focusKey||null,scroll=$('scroll').scrollTop,rail=$('railScroll').scrollTop;
 let anchor=null;for(const e of root.querySelectorAll('[data-record-key]')){const b=e.getBoundingClientRect(),box=$('scroll').getBoundingClientRect();if(b.bottom>box.top&&b.top<box.bottom){anchor={key:e.dataset.recordKey,top:b.top-box.top};break}}
 return {focus,scroll,rail,anchor};
}
function restore(saved,keepScroll){$('railScroll').scrollTop=saved.rail;if(keepScroll){$('scroll').scrollTop=saved.scroll;if(saved.anchor){const e=[...$('workspaceContent').querySelectorAll('[data-record-key]')].find(x=>x.dataset.recordKey===saved.anchor.key);if(e){const y=e.getBoundingClientRect().top-$('scroll').getBoundingClientRect().top;$('scroll').scrollTop+=y-saved.anchor.top}}}else $('scroll').scrollTop=0;
 if(saved.focus){const node=[...$('shell').querySelectorAll('[data-focus-key]')].find(x=>x.dataset.focusKey===saved.focus);node?.focus({preventScroll:true});}
}
const mobile=()=>matchMedia('(max-width:780px)').matches;
function syncRailChrome(){const isHQ=viewName()==='hq',open=mobile()?$('shell').classList.contains('mobileRail'):!$('shell').classList.contains('railHidden');$('openRail').setAttribute('aria-expanded',String(open));$('rail').inert=isHQ&&!open;$('hqRailExit').hidden=!(isHQ&&open&&mobile());window.setHQSidebarChrome?.(open)}
function closeMobile(returnFocus=false){const was=$('shell').classList.contains('mobileRail');$('shell').classList.remove('mobileRail');$('shade').hidden=true;$('main').inert=false;syncRailChrome();if(returnFocus&&was){if(current==='hq'&&!$('search').value)window.focusHQSidebar?.();else $('openRail').focus();}}
function openRail(){if(!mobile()&&taskChatEnabled()&&compactNavActive()){setCompactNav(true);syncRailChrome();$('closeRail').focus({preventScroll:true});return;}if(mobile()){$('shell').classList.add('mobileRail');$('shade').hidden=false;$('main').inert=true}else $('shell').classList.remove('railHidden');syncRailChrome();(viewName()==='hq'?$('hqBtn'):$('closeRail')).focus({preventScroll:true});}
function closeRail({restoreFocus=true}={}){if(!mobile()&&taskChatEnabled()&&compactNavActive()){setCompactNav(false);syncRailChrome();if(restoreFocus)$('closeRail').focus({preventScroll:true});return;}if(mobile()){closeMobile(restoreFocus);return}$('shell').classList.add('railHidden');syncRailChrome();if(restoreFocus){if(current==='hq'&&!$('search').value)window.focusHQSidebar?.();else $('openRail').focus();}}
window.closeHQSidebarFromScene=()=>{if(viewName()==='hq'&&(mobile()?$('shell').classList.contains('mobileRail'):!$('shell').classList.contains('railHidden')))closeRail({restoreFocus:false});};
window.toggleHQSidebar=()=>{const open=mobile()?$('shell').classList.contains('mobileRail'):!$('shell').classList.contains('railHidden');if(open)closeRail();else openRail();};
const viewName=()=> $('search').value.trim()?'search':current;
function choose(id){if(healthWorkspaceRoute(id)&&!getTask(id))id='health';if(taskChatEnabled()){id=taskChatRoute(id);if(id!=='chat')unmountTaskChat();}capture();const oldView=viewName(),shell=$('shell'),mobileOpen=mobile()&&shell.classList.contains('mobileRail');
 if(id!=='overview')progressRoleHistory=null;
 current=id;$('search').value='';if(typeof resetWorkspaceSearch==='function')resetWorkspaceSearch();
 // The left surface is the same node in both routes. Preserve its current
 // actual open/closed state; never close it simply because HQ is selected.
 // Mobile overlay retains its own focus trap and explicit close affordance.
 if(oldView!==viewName()){clearTimeout(routeTransitionTimer);shell.classList.add('routeGlassTransition');routeTransitionTimer=setTimeout(()=>shell.classList.remove('routeGlassTransition'),260);}
 $('shade').hidden=!mobileOpen;$('main').inert=mobileOpen;
 render(false);syncRailChrome();ensureCurrentHistory();
}
$('hqBtn').onclick=()=>choose('hq');$('overviewBtn').onclick=()=>choose('overview');if($('projectsBtn'))$('projectsBtn').onclick=()=>choose('projects');if($('allTasks'))$('allTasks').onclick=()=>choose('all');$('deliveryBtn').onclick=()=>choose('delivery');$('tvaBtn').onclick=()=>choose('tva');$('waitingBtn').onclick=()=>choose('waiting');
$('openRail').onclick=openRail;$('closeRail').onclick=closeRail;$('shade').onclick=()=>closeMobile(true);$('hqRailExit').onclick=()=>closeMobile(true);
$('search').oninput=()=>{const showHQ=viewName()==='hq',wasHQ=!$('hqView').hidden;if(!$('search').value.trim()&&typeof resetWorkspaceSearch==='function')resetWorkspaceSearch();render(false,{hq:wasHQ!==showHQ});};
$('search').addEventListener('keydown',e=>{if(e.key==='Enter'&&$('search').value.trim()&&!e.isComposing){e.preventDefault();if(mobile())closeMobile(false);$('workspaceContent').querySelector('[data-focus-key="workspace-search:type"]')?.focus();}});
$('statusToggle').onclick=()=>{const p=$('statusPanel'),show=$('statusToggle').getAttribute('aria-expanded')!=='true';if(show&&!p.querySelector('.sync-source-list'))$('refresh').before(syncSourcePanel());StarkMotion.pop(p,$('statusToggle'),show);};
$('refresh').onclick=()=>viewName()==='health'?Promise.allSettled([refresh(true),refreshHealthArchive()]):refresh(true);
document.addEventListener('keydown',e=>{if(e.key==='Tab'&&$('shell').classList.contains('mobileRail')){const controls=[...$('rail').querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]'),$('hqRailExit')].filter(x=>!x.hidden&&x.getClientRects().length);const first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openRail();$('search').focus()}if(e.key==='Escape'){if($('dawAgentPreferenceDialog')?.open||$('dawLocalReceiptDialog')?.open||$('starkAgentAuthorizeDialog')?.open||$('decisionDialog').open||$('hqModal')?.open||viewName()==='hq'&&document.querySelector('.hqDataStatus[aria-expanded=true],#hqNoticeButton[aria-expanded=true]'))return;if($('statusToggle').getAttribute('aria-expanded')==='true'){StarkMotion.pop($('statusPanel'),$('statusToggle'),false);$('statusToggle').focus()}if(mobile())closeMobile(true);else if(viewName()==='hq'&&!$('shell').classList.contains('railHidden'))closeRail()}});
matchMedia('(max-width:780px)').addEventListener('change',()=>{closeMobile();syncRailChrome()});

/* The endpoint retains the original immutable event IDs and supplies an exact
   count. Re-fetch the same loaded depth on data revisions, rather than
   concatenating old cursors and accidentally losing moved/backdated records. */
class HistoryPager{
 constructor(fetcher=jsonRequest,onChange=()=>{}){this.fetcher=fetcher;this.onChange=onChange;this.pages=new Map();this.epoch=0;this.disabled=false;}
 reset(disabled=true){this.epoch++;this.pages.clear();this.disabled=disabled;}
 get(scope){if(!this.pages.has(scope))this.pages.set(scope,{rows:new Map(),cursor:null,total:null,depth:0,busy:false,error:false,refreshAgain:false,loaded:false});return this.pages.get(scope)}
 async read(scope,{more=false,refresh=false}={}){
  if(this.disabled)return;const epoch=this.epoch;const p=this.get(scope);
  if(p.busy){if(refresh)p.refreshAgain=true;return}
  if(more&&p.loaded&&!p.cursor)return;
  if(!more&&!refresh&&p.loaded)return;
  p.busy=true;p.error=false;this.onChange(scope);
  const build=!more||!p.loaded;let next=build?null:p.cursor,rows=build?new Map():new Map(p.rows),depth=build?0:p.depth,limit=build?Math.max(1,p.depth):p.depth+1,total=p.total;
  try{
   const seen=new Set();
   do{const q=new URLSearchParams({limit:'50'});if(scope!=='*')q.set('task_id',scope);if(next)q.set('cursor',next);
    const v=await this.fetcher('/api/task-history?'+q.toString());if(this.epoch!==epoch)return;
    if(!Array.isArray(v.events)||!Number.isSafeInteger(v.total)||v.total<0||v.next_cursor!=null&&typeof v.next_cursor!=='string')throw Error('历史响应无效');
    for(const e of v.events)if(e&&typeof e.id==='string'&&e.id&&(scope==='*'||e.task_id===scope))rows.set(e.id,e);
    total=v.total;next=v.next_cursor||null;depth++;if(next&&seen.has(next))throw Error('历史游标重复');if(next)seen.add(next);
   }while(next&&depth<limit);
   p.rows=rows;p.cursor=next;p.total=total;p.depth=depth;p.loaded=true;
  }catch{if(this.epoch===epoch)p.error=true;}finally{p.busy=false;if(this.epoch!==epoch)return;this.onChange(scope);if(p.refreshAgain){p.refreshAgain=false;queueMicrotask(()=>this.read(scope,{refresh:true}));}}
 }
}
const history=new HistoryPager(jsonRequest,scope=>{if(historyScope()===scope)render(true,{hq:false,rail:false});});
function historyScope(){const v=viewName();return taskChatEnabled()&&v==='overview'?activityHistoryScope():v==='all'||v==='delivery'?'*':getTask(v)?v:null;}
function ensureCurrentHistory(force=false){if(workspaceAuthDenied)return;const scope=historyScope();if(scope!=null)history.read(scope,{refresh:force});}
function historyRows(scope){const p=history.get(scope),snap=ordered(data.events.filter(e=>scope==='*'||e.task_id===scope));
 if(!p.loaded)return snap.slice(0,50);
 const map=new Map(p.rows);
 // The snapshot can reveal a newly inserted/moved record before the paginated
 // fetch completes. Merge by ID, not by displayed title; only add above the
 // loaded frontier, so an unfetched middle range never masquerades as complete.
 const list=ordered([...map.values()]),last=list.at(-1);
 for(const e of snap){if(map.has(e.id)||!last||descending(e,last)<=0)map.set(e.id,e);}
 return ordered([...map.values()]);
}
function countLabel(scope){const p=history.get(scope),n=historyRows(scope).length;return p.total==null?'最近 '+n+' 条':n===p.total&&!p.cursor?n+' 条':n+' / '+p.total+' 条';}
function historyControls(scope){const p=history.get(scope),wrap=elt('div','history-controls');
 if(p.error)wrap.append(elt('p','history-status','历史读取暂未成功，保留已读取记录。'));
 if(p.busy)wrap.append(elt('p','history-status','正在读取历史…'));
 if(p.cursor&&!p.busy)wrap.append(action('加载更多',()=>history.read(scope,{more:true}),'btn load-more','history-more:'+scope));
 else if(!p.busy&&(!p.loaded||p.error||p.total!==historyRows(scope).length))wrap.append(action('重新读取历史',()=>history.read(scope,{refresh:true}),'btn load-more','history-retry:'+scope));
 return wrap;
}
// Past receipts are a separate read. Critical pending count comes only from
// the authoritative attention projection, never from this paginated history.
let reviewAttemptAt=0;
async function pollReviews(force=false){
 if(workspaceAuthDenied||!workspaceVisible()||(!force&&viewName()!=='waiting'))return;
 if(reviewBusy){if(force)reviewQueued=true;return}
 if(!force&&reviewAttemptAt&&Date.now()-reviewAttemptAt<(reviewFailed?15000:syncHistoryTTL))return;
 reviewBusy=true;reviewAttemptAt=Date.now();const revision=reviewRevision,epoch=workspaceAccessEpoch;
 const current=()=>epoch===workspaceAccessEpoch&&revision===reviewRevision&&!workspaceAuthDenied;
 try{let cursor=null,found=new Map(),seen=new Set();
  do{
   if(!current()||!workspaceVisible())return;
   if(!force&&viewName()!=='waiting'){reviewAttemptAt=0;return;}
   const q=new URLSearchParams({status:'all',limit:'50'});if(cursor)q.set('cursor',cursor);
   const v=await jsonRequest('/api/review-requests?'+q.toString());if(!current()||!workspaceVisible())return;
   if(!Array.isArray(v.requests))throw Error('确认列表无效');
   for(const r of v.requests){if(r&&typeof r.id==='string'&&r.id)found.set(r.id,r)}
   cursor=v.next_cursor||null;if(cursor&&seen.has(cursor))throw Error('确认游标重复');if(cursor)seen.add(cursor);
  }while(cursor);
  const was=JSON.stringify(reviewRows),stale=reviewFailed||!reviewReady;reviewRows=ordered([...found.values()],'requested_at');reviewReady=true;reviewFailed=false;reviewReadAt=new Date();
  if(viewName()==='waiting'&&(stale||was!==JSON.stringify(reviewRows)))render(true,{hq:false});else refreshStatus();return true;
 }catch{
  if(!current())return;
  if(!workspaceVisible()){reviewAttemptAt=0;return;}
  const changed=!reviewFailed;reviewFailed=true;if(changed&&viewName()==='waiting')render(true,{hq:false});else refreshStatus();
 }finally{reviewBusy=false;if(reviewQueued&&!workspaceAuthDenied&&workspaceVisible()){reviewQueued=false;queueMicrotask(()=>pollReviews(true));}}
}
function pendingNotice(){return attentionFresh()?'暂无正式待审批事项。':attentionNotice();}

function taskRailPriority(t){return ({approval:2,unread:1})[taskDisplay(t).key]||0;}
const railHistoryBatchSize=10;
let railHistoryLimit=0,railHistoryRole=null;
function appendRailHistory(group,items,empty,renderRow){
 const body=elt('div','rail-history-body'),rows=elt('div'),controls=elt('div','rail-history-actions');
 body.id='rail-history-tasks';body.append(rows,controls);
 const head=elt('h2'),toggle=action('',()=>{if(railHistoryLimit)close(false);else expand(false);},'rail-history-toggle','rail-history-toggle');
 toggle.append(elt('span',null,(railHistoryRole?roleDefs.find(([key])=>key===railHistoryRole)?.[1]+' · ':'')+'历史任务'),icon('expand','disclose'));
 toggle.setAttribute('aria-controls',body.id);head.append(toggle);group.append(head);
 if(railHistoryRole)group.append(action('显示全部角色',()=>{railHistoryRole=null;railHistoryLimit=10;renderRail();$('tasks').querySelector('.rail-history-toggle')?.focus();},'rail-history-action rail-history-unfilter','rail-history-unfilter'));
 group.append(body);
 function update(){
  body.hidden=railHistoryLimit===0;toggle.setAttribute('aria-expanded',String(!body.hidden));controls.replaceChildren();
  if(body.hidden||!items.length)return;
  const count=Math.min(railHistoryBatchSize,items.length-railHistoryLimit);
  if(count>0){
   const more=action('再展开 '+count+' 条',()=>expand(true),'rail-history-action','rail-history-more');
   more.setAttribute('aria-controls',body.id);controls.append(more);
  }
  const less=action('收起',()=>close(true),'rail-history-action','rail-history-close');
  less.setAttribute('aria-label','收起历史任务');less.setAttribute('aria-controls',body.id);controls.append(less);
 }
 function expand(fromBottom){
  const offset=railHistoryLimit;railHistoryLimit+=railHistoryBatchSize;
  appendRows(offset);update();
  if(fromBottom)rows.children[offset]?.focus();
 }
 function close(restoreFocus){
  railHistoryLimit=0;rows.replaceChildren();update();
  if(restoreFocus)toggle.focus();
 }
 function appendRows(offset){
  for(const item of items.slice(offset,railHistoryLimit))rows.append(renderRow(item));
  if(!items.length&&!offset)rows.append(elt('p','empty-note',empty));
 }
 if(railHistoryLimit)appendRows(0);update();
}
function renderRail(){const root=$('tasks'),q=$('search').value.trim().toLowerCase();root.replaceChildren();
 const match=t=>!q||[t.title,t.summary].some(x=>String(x||'').toLowerCase().includes(q))||data.events.some(e=>e.task_id===t.id&&[e.title,e.detail].some(x=>String(x||'').toLowerCase().includes(q)));
 const sorted=(rows,prioritize=false)=>[...rows].filter(match).sort((a,b)=>(prioritize?taskRailPriority(b)-taskRailPriority(a):0)||descending(a,b,'updated_at'));
 const buckets={current:[],open:[],history:[]},roleHistoryTasks=railHistoryRole?new Set((window.starkRoleAssignments?.()||[]).filter(a=>a.roleId===railHistoryRole&&['fixed','verified-report'].includes(a.classification)).map(a=>a.taskId)):null;
 for(const t of data.tasks){const bucket=taskRailBucket(t);if(bucket!=='history'||!roleHistoryTasks||roleHistoryTasks.has(t.id))buckets[bucket].push(t);}
 for(const [label,items] of [['进行中',sorted(buckets.current,true)],['未结任务',sorted(buckets.open)],['历史任务',sorted(buckets.history)]]){const group=elt('section','task-group'),empty=q?'没有匹配任务':first&&connection==='failed'?'任务暂未读取成功':first?'正在读取任务…':'暂无记录';
  const renderRow=t=>{const b=action('',()=>choose(t.id),'task'+(current===t.id?' selected':''),'task:'+t.id);b.dataset.taskId=t.id;b.title=t.title+' · '+fmt(t.updated_at)+' · '+stateText(t);b.setAttribute('aria-pressed',String(current===t.id));b.append(elt('span','task-name',t.title),elt('time',null,railTime(t.updated_at)),elt('span','state '+stateClass(t),stateText(t)));return b;};
  if(label==='历史任务')appendRailHistory(group,items,empty,renderRow);
  else{group.append(elt('h2',null,label));if(!items.length)group.append(elt('p','empty-note',empty));for(const t of items)group.append(renderRow(t));}
  root.append(group);
 }
}
let progressRoleHistory=null;
const progressRolePageSize=10;
window.openStarkRoleHistory=id=>{
 const title=roleDefs.find(([key])=>key===id)?.[1];if(!title||workspaceAuthDenied)return;
 const state={id,title,rows:[],visibleCount:progressRolePageSize,expanded:true,next:null,loaded:false,busy:false,error:false,more:false,cursors:new Set()};
 progressRoleHistory=state;choose('overview');if(mobile())closeMobile(false);
 const panel=$('progress-role-history'),button=panel?.querySelector('button');
 panel?.scrollIntoView({block:'start'});button?.focus({preventScroll:true});
 loadProgressRoleHistory(state,false);
};
async function loadProgressRoleHistory(state,more){
 if(state!==progressRoleHistory||state.busy||!state.expanded||(more&&!state.next))return;
 const cursor=more?state.next:null;
 state.busy=true;state.error=false;state.more=more;updateProgressRoleHistory(state);
 try{
  const q=new URLSearchParams({limit:String(progressRolePageSize),status:'closed'});if(cursor)q.set('cursor',cursor);
  const result=await jsonRequest('/api/roles/'+encodeURIComponent(state.id)+'/history?'+q);
  if(state!==progressRoleHistory)return;
  const next=result.next_cursor??null;
  if(!Array.isArray(result.records)||result.records.length>progressRolePageSize||next!==null&&(typeof next!=='string'||!next||next===cursor||state.cursors.has(next)))throw Error('历史分页未推进');
  const rows=[...(more?state.rows:[])],known=new Set(rows.map(r=>r.id));
  for(const row of result.records){
   if(!row||typeof row.id!=='string'||!row.id||!['complete','cancelled'].includes(row.state))throw Error('历史工单格式无效');
   if(!known.has(row.id)){rows.push(row);known.add(row.id);}
  }
  if(cursor)state.cursors.add(cursor);
  state.rows=rows;state.loaded=true;state.next=next;
 }catch{if(state===progressRoleHistory)state.error=true;}
 finally{if(state===progressRoleHistory){state.busy=false;updateProgressRoleHistory(state);}}
}
function updateProgressRoleHistory(state){
 const current=$('progress-role-history');if(!current||!state||progressRoleHistory!==state)return;
 const key=current.contains(document.activeElement)?document.activeElement.dataset.focusKey:null;
 const next=makeProgressRoleHistory(state);current.replaceWith(next);
 if(key)([...next.querySelectorAll('[data-focus-key]')].find(n=>n.dataset.focusKey===key&&!n.disabled)||next.querySelector('button'))?.focus({preventScroll:true});
}
function makeProgressRoleHistory(state){
 const panel=elt('section','progress-panel progress-role-history');
 panel.id='progress-role-history';panel.dataset.roleKey=state.id;panel.setAttribute('aria-label',state.title+' 的历史任务');
 const head=elt('div','section-head progress-role-history-head');
 const disclosure=action('',()=>{
  state.expanded=!state.expanded;if(!state.expanded)state.visibleCount=progressRolePageSize;updateProgressRoleHistory(state);
  if(state.expanded&&!state.loaded&&!state.busy&&!state.error)loadProgressRoleHistory(state,false);
 },'progress-role-history-toggle','progress-role-history-toggle');
 disclosure.append(elt('span',null,state.title+' · 历史任务'),icon('expand','disclose'));
 disclosure.setAttribute('aria-expanded',String(state.expanded));disclosure.setAttribute('aria-controls','progress-role-history-content');
 const label=elt('h2');label.append(disclosure);
 const close=action('关闭',()=>{progressRoleHistory=null;panel.remove();$('workspaceContent').querySelector('[data-focus-key="role:'+state.id+'"]')?.focus();},'btn ghost','progress-role-history-close');
 close.setAttribute('aria-label','关闭角色历史任务');
 const nav=elt('div','progress-role-history-nav');
 nav.append(action('查看历史原任务',()=>{
  railHistoryRole=state.id;railHistoryLimit=railHistoryBatchSize;renderRail();openRail();
  const target=$('tasks').querySelector('.rail-history-toggle');target?.scrollIntoView({block:'nearest'});target?.focus({preventScroll:true});
 },'btn ghost','progress-role-history-original-tasks'),close);
 head.append(label,nav);panel.append(head);
 const content=elt('div','progress-role-history-content');content.id='progress-role-history-content';content.hidden=!state.expanded;panel.append(content);
 if(!state.expanded)return panel;
 const list=elt('div','records');content.append(list);
 for(const row of state.rows.slice(0,state.visibleCount)){
  const group=elt('article','record');
  const entry=dividerDetail('role-history:'+state.id+':'+row.id,row.dynamic_role||'工作记录',false,'event-details');
  const meta=elt('p','history-status');meta.append(elt('span',null,row.state==='complete'?'已完成':'已取消'),document.createTextNode(' · '+fmt(row.closed_at||row.observed_at)));
  const detail=elt('div','history-body');detail.append(meta);
  if(row.summary)detail.append(elt('p',null,row.summary));
  if(getTask(row.task_id))detail.append(action('查看原任务',()=>choose(row.task_id),'section-link','role-history-task:'+row.id));
  entry.append(detail);group.append(entry);list.append(group);
 }
 const status=elt('p','history-status',state.error?'历史任务暂未读取成功。':state.busy?'正在读取历史任务…':!state.rows.length&&state.loaded?'暂无已归档工作记录。':'');
 status.setAttribute('role','status');content.append(status);
 if(state.error)content.append(action('重试',()=>loadProgressRoleHistory(state,state.more),'btn','progress-role-history-retry'));
 else if(state.rows.length>state.visibleCount||state.next)content.append(action('再展开十条',()=>{
  if(state.busy)return;
  const cached=state.rows.length>state.visibleCount;state.visibleCount+=progressRolePageSize;
  if(cached)updateProgressRoleHistory(state);else loadProgressRoleHistory(state,true);
 },'btn','progress-role-history-more'));
 if(state.busy){const b=content.querySelector('[data-focus-key="progress-role-history-more"]');if(b)b.disabled=true;}
 return panel;
}
function renderOverview(root){
 // Restore the actual pre-HQ home structure (legacy.js): introduction,
 // four counts, active task cards, decisions, six recent rows, materials and
 // sync footer. The newer verified role/approval integrations stay intact.
 const page=elt('div','progress-overview');root.append(page);
 const items=pending(),conditions=attentionConditions(),fresh=attentionFresh(),total=attentionCount();
 const executionKnown=taskExecutionAvailable(),active=ordered(data.tasks.filter(t=>taskDisplay(t).key==='working'),'updated_at');
 const complete=data.tasks.filter(t=>t.state==='complete');
 const heading=elt('header','progress-welcome');
 heading.append(elt('p','progress-kicker','个人工作空间'),elt('h2',null,'今天的工作进展'),elt('p','progress-intro','优先查看正在推进的任务、最新真实进展和需要你的决定。'));page.append(heading);
 const statgrid=elt('div','progress-stat-grid');statgrid.setAttribute('aria-label','工作进展统计');
 const goSection=id=>{const panel=$(id);if(panel){panel.scrollIntoView({block:'start',behavior:'auto'});panel.querySelector('button')?.focus({preventScroll:true});}};
 const shownCount=n=>first?'—':String(n),eventCount=data.events.length;
 // The source snapshot intentionally reads at most 400 events. Expose the
 // count of actually loaded rows, not an invented full-history count.
 const stats=[
  ['active','进行中',executionKnown?shownCount(active.length):'—','经核验正在执行的任务',()=>goSection('progress-active')],
  ['attention','待我确认',total===null?'—':String(total),attentionSummary(),()=>choose('waiting')],
  ['complete','已完成',shownCount(complete.length),'已交付或结项',()=>choose('all')],
  ['records','真实动态',first?'—':String(eventCount)+(eventCount>=400?'+':''),eventCount>=400?'至少 400 条，完整历史可继续读取':'已读取的实际执行记录',()=>choose('all')]
 ];
 for(const [key,label,value,note,nav] of stats){const c=action('',nav,'progress-stat','overview-stat:'+key);c.dataset.statKey=key;c.append(elt('span','progress-stat-label',label),elt('strong','progress-stat-value',value),elt('span','progress-stat-caption',note));c.setAttribute('aria-label',label+' '+value+'，'+note);statgrid.append(c);}
 // A compact data-only status chart. The same authoritative loaded task
 // counts supply both the KPI summary and the chart; other includes all
 // remaining actual states (not unread notifications or inferred failures).
 const distribution=[['active','进行中',executionKnown?active.length:null],['complete','已完成',complete.length],['other','其他状态',executionKnown?Math.max(0,data.tasks.length-active.length-complete.length):null]];
 const chart=elt('section','progress-distribution'),chartHead=elt('div','progress-distribution-head');
 chartHead.append(elt('strong',null,'已读取任务分布'),elt('span',null,first?'读取中':data.tasks.length+' 项'));chart.append(chartHead);
 const track=elt('div','progress-distribution-track');track.setAttribute('aria-hidden','true');chart.append(track);
 const legend=elt('div','progress-distribution-legend');
 for(const [key,label,count] of distribution){if(!first&&count){const segment=elt('i','progress-distribution-segment');segment.dataset.series=key;segment.style.flexGrow=String(count);track.append(segment);}
  const item=elt('span','progress-distribution-key');item.dataset.series=key;item.append(elt('i'),document.createTextNode(label),elt('strong',null,first||count===null?'—':String(count)));legend.append(item);
 }
 chart.append(legend);statgrid.append(chart);page.append(statgrid);
 const work=section('正在推进','全部动态',()=>choose('all'),'overview-all-active');work.id='progress-active';work.classList.add('progress-panel','progress-active');
 const grid=elt('div','progress-task-grid');
 for(const t of active){
  const card=action('',()=>choose(t.id),'progress-task-card','overview-task:'+t.id);card.dataset.taskId=t.id;
  const top=elt('div','progress-task-top'),status=elt('span','progress-task-state '+stateClass(t));status.append(elt('i','dot'),document.createTextNode(stateText(t)));top.append(status,elt('time',null,fmt(t.updated_at)));
  const meta=elt('div','progress-task-meta'),known=data.events.filter(e=>e.task_id===t.id).length;
  meta.append(elt('span',null,roleName(t)),elt('span',null,'已读取 '+known+' 条动态'));
  card.append(top,elt('strong','progress-task-title',t.title),elt('p','progress-task-summary',t.summary||'暂无任务摘要。'),meta);grid.append(card);
 }
 if(!active.length)grid.append(textNotice(first?(connection==='failed'?'任务暂未读取成功。':'正在读取任务…'):!executionKnown?'实时执行状态待核验。':'暂无经核验正在执行的任务。'));work.append(grid);page.append(work);
 // Exactly one authoritative attention count/content contract. Formal approvals
 // and non-approval task conditions are never confused, nor locally inferred.
 const decision=section('需要你的决定','查看全部',()=>choose('waiting'),'review-all');decision.classList.add('progress-panel','progress-decisions');decision.id='progress-attention';
 if(!fresh){decision.append(textNotice(attentionNotice()));}
 if(items.length||fresh){const group=elt('div','progress-attention-group');group.append(attentionSectionHead('正式待审批'+(fresh?' · '+items.length+' 项待决定 / '+unreadReviews().length+' 项未读':''),'reviews','h3'));const cards=elt('div','progress-review-strip');
  for(const r of items){const c=elt('article','progress-review-card'),copy=elt('div','progress-review-copy');copy.append(elt('strong',null,r.title),elt('span',null,[getTask(r.task_id)?.title||'关联任务记录',roleName(getTask(r.task_id)),fmt(r.requested_at),r.read_at?'已读 · 仍需决定':'未读 · 需决定'].join(' · ')));c.append(copy,action('查看',()=>openRequest(r.id),'btn','review-go:'+r.id));c.dataset.reviewId=r.id;cards.append(c);}if(!items.length&&fresh)cards.append(textNotice('暂无正式待审批事项。'));group.append(cards);decision.append(group);}
 if(conditions.length||fresh){const group=elt('div','progress-attention-group');group.append(attentionSectionHead('待补充 / 处理条件'+(fresh?' · '+conditions.length+' 项未读':''),'conditions','h3'));if(conditions.length){const cards=elt('div','progress-condition-list');for(const c of conditions)cards.append(conditionCard(c));group.append(cards);}else if(fresh)group.append(textNotice('暂无待补充或处理条件。'));decision.append(group);}page.append(decision);
 const recent=section('最近动态','全部动态',()=>choose('all'),'go-all');recent.classList.add('progress-panel');const list=elt('div','progress-events');
 for(const e of ordered(data.events).slice(0,6)){
  const t=getTask(e.task_id),b=action('',()=>t?choose(t.id):choose('all'),'progress-event-row','recent:'+e.id);b.dataset.eventId=e.id;
  const when=elt('time','progress-event-time',clock(e.occurred_at));when.title=fmt(e.occurred_at);if(dayKey(e.occurred_at)&&dayKey(e.occurred_at)!==dayKey(new Date().toISOString()))when.append(elt('span',null,dateShort(e.occurred_at)));
  const copy=elt('span','progress-event-copy');copy.append(elt('strong',null,e.title||'实际记录'),elt('small',null,[t?.title||'未关联任务',roleName(t),kindLabel[e.kind]||'记录'].join(' · ')));
  b.append(when,copy,elt('span','progress-event-state '+stateClass(t),t?stateText(t):'实际记录'));list.append(b);
 }
 if(!list.children.length)list.append(textNotice(first?'正在读取任务进展…':'暂无已记录进展。'));recent.append(list);page.append(recent);
 const materials=section('相关资料','查看交付记录',()=>choose('delivery'),'overview-delivery');materials.classList.add('progress-panel','progress-materials');appendMaterials(materials,data.tasks,ordered(data.events),8,'overview');
 const group=section('角色任务','进入办公室',()=>choose('hq'),'go-hq'),roles=elt('div','role-list');
 for(const [key,name] of roleDefs){const ts=ordered(data.tasks.filter(t=>taskExecution(t).actors.some(([role])=>role===key)),'updated_at');
  const src=ts.length?(ts[0].title+(ts.length>1?' · 另'+(ts.length-1)+'项':'')):!executionKnown?'实时执行状态待核验':key==='jarvis'?'统筹视图 · '+data.tasks.filter(isActive).length+'项未结项':'暂无已核验执行任务';
  const x=taskExecution(ts[0]).actors.find(([role])=>role===key)?.[1];
  const b=action('',()=>{choose('hq');window.openHQRole?.(key)},'role-row','role:'+key);b.append(elt('strong',null,name),elt('span','source',src),elt('span','status '+(x==='working'?'active':'neutral'),({working:'正在执行',waiting:'等待中',error:'执行异常'})[x]||''));roles.append(b)
 }group.append(roles);group.classList.add('progress-panel','progress-roles');page.append(group,materials);
 if(progressRoleHistory)page.append(makeProgressRoleHistory(progressRoleHistory));
 const footer=elt('footer','progress-foot');footer.append(elt('span',null,'记录来自后台实际活动 · 不显示模型内部推理'),action('本次内容同步 '+fmtStamp(data.synced_at)+' · 读取 '+fmtStamp(readAt),()=>{$('statusToggle')?.click()},'progress-sync-link','overview-sync'));page.append(footer);
}
function eventContent(e){const d=elt('div','history-body');if(e.detail)d.append(elt('p',null,e.detail));const actions=elt('div','record-actions'),link=safeLink(e.link);if(link){const a=materialLink(link,'打开相关材料');a.dataset.focusKey='event-link:'+e.id;actions.append(a)}
 if(e.title||e.detail){const copy=action('复制记录',async()=>{try{await navigator.clipboard.writeText([e.title,e.detail,fmt(e.occurred_at)].filter(Boolean).join('\n'));copy.textContent='已复制'}catch{copy.textContent='复制失败'}},'section-link','copy:'+e.id);actions.append(copy)}
 d.append(actions);return d;
}
// The legacy Agent Workspace project is identified by its verified persistent
// task ID, not by changing stored history or guessing from event text.
function activityProjectTitle(taskId){const t=getTask(taskId);return t?(String(t.title||'').trim()||'未命名项目'):'未关联项目';}
function recordList(rows,global=false){const d=elt('div',global?'records project-records':'records');let last='',list=null;for(const e of rows){const date=day(e.occurred_at);if(date!==last){d.append(elt('div','history-date',date===day(new Date().toISOString())?'今天':date));list=elt('ol','record-list');d.append(list);last=date;}
 const li=elt('li','record');li.dataset.recordKey=e.id;li.dataset.eventId=e.id;
 const line=elt('span','record-line'),copy=elt('span','record-copy'),when=elt('time',null,clock(e.occurred_at)),expanded=Boolean(e.detail||safeLink(e.link));copy.append(elt('strong','record-title',e.title||kindLabel[e.kind]||'实际记录'));
 if(global){when.title=fmt(e.occurred_at);if(tNum(e.occurred_at)>-Infinity)when.dateTime=e.occurred_at;copy.append(elt('span','record-source',kindLabel[e.kind]||'记录'));const meta=elt('span','record-meta'),timeRow=elt('span','record-when'),project=elt('span','record-project',activityProjectTitle(e.task_id));project.title=project.textContent;if(expanded)timeRow.append(icon('expand','disclose'));timeRow.append(when);meta.append(project,timeRow);line.append(copy,meta)}else line.append(when,copy);
 if(expanded){const details=dividerDetail('event:'+e.id,'',false,'event-details'),summary=details.firstChild;summary.replaceChildren(line);if(!global)summary.append(icon('expand','disclose'));summary.className='record-summary';if(global&&getTask(e.task_id)){const c=eventContent(e);c.lastChild.append(action('查看原任务',()=>choose(e.task_id),'section-link','event-task:'+e.id));details.append(c)}else details.append(eventContent(e));li.append(details)}else if(global&&getTask(e.task_id)){const b=action('',()=>choose(e.task_id),'record-line','event-task:'+e.id);b.replaceChildren(...line.childNodes);li.append(b)}else li.append(line);list.append(li);}
 if(!rows.length)d.append(textNotice('暂无已读取记录。'));return d;
}
function renderTask(root,t){const rows=historyRows(t.id),recent=ordered(data.events.filter(e=>e.task_id===t.id)),latest=rows[0]||recent[0],meta=elt('section','task-summary');meta.setAttribute('aria-label','当前任务状态');const st=elt('span','state-badge '+stateClass(t));st.append(elt('i','dot'),document.createTextNode(stateText(t)));meta.append(st,elt('span','task-role',roleName(t)),elt('span','task-time',fmt(t.updated_at)));root.append(meta);
 const conclusion=elt('section','conclusion detail-card');const newerSummary=t.summary&&(!latest||tNum(t.updated_at)>tNum(latest.occurred_at));const conclusionHead=sectionHead('最新结论');const conclusionTime=newerSummary?t.updated_at:latest?.occurred_at||(t.summary?t.updated_at:null);if(conclusionTime)conclusionHead.append(elt('time','detail-time',fmt(conclusionTime)));conclusion.append(conclusionHead);if(newerSummary){conclusion.append(elt('p','lead',t.summary));if(latest?.title&&latest.title!==t.summary)conclusion.append(elt('p',null,'最近事件：'+latest.title))}else{if(latest?.title)conclusion.append(elt('p','lead',latest.title));if(t.summary&&t.summary!==latest?.title)conclusion.append(elt('p',null,t.summary));}if(!latest?.title&&!t.summary)conclusion.append(textNotice('暂无任务摘要或进展。'));root.append(conclusion);
 const phase=section('近期记录','全部动态',()=>{$('task-history')?.scrollIntoView({block:'start'});const s=$('task-history');if(s)s.open=true},'task-history-link'),wrap=elt('div','phases');phase.classList.add('detail-card'); // No phase_id exists in the original records: never infer a milestone from event titles.
 for(const [i,e] of rows.slice(0,3).entries()){const a=elt('article','phase'+(i===0?' current':'')),head=elt('div','phase-head');head.append(elt('strong',null,e.title||kindLabel[e.kind]||'实际记录'),elt('time',null,fmt(e.occurred_at)));a.append(head);const desc=elt('div','phase-desc');desc.append(elt('span','subtle',kindLabel[e.kind]||'实际记录'));if(e.detail||safeLink(e.link)){const detail=dividerDetail('recent-detail:'+e.id,'展开记录',false);const body=elt('div','phase-detail');if(e.detail)body.append(elt('p',null,e.detail));if(safeLink(e.link))body.append(materialLink(safeLink(e.link),'打开相关材料'));detail.append(body);desc.append(detail)}a.append(desc);wrap.append(a)}
 if(!wrap.children.length)wrap.append(textNotice('暂无近期工作记录。'));phase.append(wrap);root.append(phase);
 const files=section('全部交付');files.classList.add('detail-card');appendMaterials(files,[t],rows,3,t.id);root.append(files);
 const h=dividerDetail('task-history:'+t.id,'历史记录',true,'task-history detail-card');h.id='task-history';h.firstChild.firstChild.append(elt('span','subtle',countLabel(t.id)));const body=elt('div','history-detail');body.append(recordList(rows),historyControls(t.id));h.append(body);root.append(h);
}
function appendMaterials(parent,tasks,events,limit=Infinity,key='global'){
 const materials=[...tasks.filter(t=>safeLink(t.link)).map(t=>({id:'task:'+t.id,name:t.title,when:t.updated_at,task:t,url:safeLink(t.link)})),...events.filter(e=>safeLink(e.link)||e.kind==='delivery').map(e=>({id:'event:'+e.id,name:e.title,when:e.occurred_at,task:getTask(e.task_id),url:safeLink(e.link)}))];
 function row(x){const line=elt('div','file-row'),copy=elt('div','file-copy');copy.append(elt('strong',null,x.name),elt('time',null,roleName(x.task)+' · '+fmt(x.when)));line.append(icon('file'),copy);if(x.url){const a=materialLink(x.url,'查看');a.dataset.focusKey='file:'+x.id;line.append(a)}else line.append(elt('span','subtle','已记录交付，暂无链接'));return line;}
 for(const x of materials.slice(0,limit))parent.append(row(x));
 if(materials.length>limit){const more=dividerDetail('materials:'+key,'展开其余 '+(materials.length-limit)+' 项已读取交付',false,'more-materials');for(const x of materials.slice(limit))more.append(row(x));parent.append(more)}
 if(!materials.length)parent.append(textNotice('暂无已记录交付物。'));
}
function renderAll(root,delivery=false){const rows=historyRows('*'),p=history.get('*');if(delivery){const s=section('相关交付');appendMaterials(s,data.tasks,rows);s.append(elt('p','history-status','已载入 '+countLabel('*')+' 工作记录'),historyControls('*'));root.append(s)}else{const s=section('工作动态');s.append(elt('p','history-status',countLabel('*')),recordList(rows,true),historyControls('*'));root.append(s)}}
function renderSearch(root){if(typeof mountWorkspaceSearch==='function')mountWorkspaceSearch(root);else root.append(textNotice('完整历史搜索暂不可用。'));}
function reviewBlock(r,processed=false){const block=elt('article','review-block');block.dataset.requestId=r.id;const task=getTask(r.task_id),head=elt('div','review-head');head.append(elt('h2',null,task?.title||r.title),elt('span','subtle',roleName(task)+' · '+fmt(processed?(r.decided_at||r.requested_at):r.requested_at)));block.append(head,elt('p','review-title',r.title));
 const detail=dividerDetail('review-scope:'+r.id,'展开工作目录',false);const scopeBody=elt('div','review-detail');if(r.decision&&r.decision!==r.title)scopeBody.append(elt('p',null,r.decision));scopeBody.append(elt('p',null,r.scope||'暂无范围说明'));detail.append(scopeBody);if(r.expires_at)detail.append(elt('p','subtle','截止 '+fmt(r.expires_at)));block.append(detail);
 if(processed){block.append(elt('p','receipt',(reviewLabels[r.status]||r.status)+(r.decided_at?' · '+fmt(r.decided_at):'')+(r.receipt_id?' · 回执 '+r.receipt_id:'')));return block}
 const readState=elt('div','review-read-state'),readLabel=elt('span','condition-type',r.read_at?'已读 · 仍需决定':'未读 · 仍需决定');readState.append(readLabel);
 if(!r.read_at){const seen=action('已读',()=>acknowledgeReview(r),'btn','review-read:'+r.id);seen.disabled=!attentionFresh()||attentionMutationBusy||!(/^[a-f0-9]{64}$/.test(r.request_hash||''));seen.title='仅记录阅读，不代替批准或拒绝';readState.append(seen);}block.append(readState);
 if(r.can_decide===true&&!r.requires_native_approval&&!reviewFailed&&attentionFresh()&&pending().some(x=>x.id===r.id)){const a=elt('div','review-actions'),approve=action('核对后确认',()=>openDecision(r.id,'approve'),'btn confirm','approve:'+r.id),reject=action('需要修改',()=>openDecision(r.id,'reject'),'btn','reject:'+r.id);approve.setAttribute('aria-label','核对后确认：'+r.title);reject.setAttribute('aria-label','需要修改：'+r.title);a.append(approve,reject);block.append(a)}else block.append(textNotice(r.requires_native_approval?'请在原对话完成该项确认。':(!attentionFresh()||reviewFailed)?'同步暂不可用，请重新读取后确认。':'该事项目前无法在本站确认。'));return block;
}
function acknowledgeCondition(c){return markAttentionRead('conditions',[c]);}
function acknowledgeReview(r){return markAttentionRead('reviews',[r]);}
async function markAttentionRead(bucket,rows){
 if(workspaceAuthDenied||!attentionFresh()||attentionMutationBusy||!Array.isArray(rows)||!rows.length)return;
 const conditions=bucket==='conditions',current=conditions?attentionConditions():unreadReviews();
 const captured=rows.filter(r=>current.some(x=>conditions?x.task_id===r.task_id&&x.updated_at===r.updated_at&&x.revision===r.revision:x.id===r.id&&x.request_hash===r.request_hash)).map(r=>conditions?{task_id:r.task_id,expected_updated_at:r.updated_at,expected_revision:r.revision}:{review_id:r.id,expected_request_hash:r.request_hash});
 if(!captured.length||captured.some(i=>!(/^[a-f0-9]{64}$/.test((conditions?i.expected_revision:i.expected_request_hash)||''))))return;
 const epoch=workspaceAccessEpoch,revision=++attentionRevision;advanceAttentionValidator();attentionMutationBusy=true;
 if(conditions)for(const i of captured){conditionBusy.add(i.task_id);conditionFeedback.set(i.task_id+':'+i.expected_revision,'正在记录已读…');}
 render(true,{hq:false});let snap=null,skipped=0,recorded=0,failed=false;
 try{
  // Snapshot IDs are captured once at click time. Chunk only that snapshot;
  // arrivals during the request never become implicit read targets.
  for(let n=0;n<captured.length;n+=40){
   const batch=captured.slice(n,n+40),result=await jsonRequest('/api/attention/read-all',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({bucket,items:batch})});
   if(epoch!==workspaceAccessEpoch||workspaceAuthDenied)return;
   const id=conditions?'task_id':'review_id';if(result?.bucket!==bucket||!Array.isArray(result.items)||result.items.length!==batch.length)throw Error('未收到对应已读回执');
   for(let j=0;j<batch.length;j++){const response=result.items[j],request=batch[j];if(response?.[id]!==request[id]||!['recorded','duplicate','stale'].includes(response.status))throw Error('未收到对应已读回执');
    if(response.status==='stale'){skipped++;continue;}
    const a=response.acknowledgement;if(a?.[id]!==request[id]||typeof a.acknowledged_at!=='string'||(conditions?a.revision!==request.expected_revision||a.condition_updated_at!==request.expected_updated_at:a.request_hash!==request.expected_request_hash))throw Error('未收到对应已读回执');recorded++;
   }
   snap=result.snapshot??null;
  }
  if(epoch!==workspaceAccessEpoch||revision!==attentionRevision||workspaceAuthDenied)return;
  if(snap){applyAttentionSnapshot(snap);}else{attentionFailed=true;attentionQueued=true;}
  if($('announce'))$('announce').textContent='已核验 '+recorded+' 项已读'+(skipped?'；'+skipped+' 项已有变化，保留其最新未读状态':'')+(conditions?'':'；正式审批仍需明确决定');
 }catch(err){failed=true;if(epoch===workspaceAccessEpoch&&!workspaceAuthDenied){attentionFailed=true;attentionQueued=true;if($('announce'))$('announce').textContent='部分已读状态需要重新核验，请查看最新回读。';}}
 finally{
  if(epoch===workspaceAccessEpoch&&!workspaceAuthDenied){
   attentionMutationBusy=false;for(const i of captured)if(conditions){conditionBusy.delete(i.task_id);conditionFeedback.delete(i.task_id+':'+i.expected_revision);}
   refreshAttentionViews(true);if(attentionQueued||failed||!snap){attentionQueued=false;pollAttention();}
  }
 }
}
function conditionChatURL(v){try{const u=new URL(v);if(u.protocol!=='https:'||u.hostname!=='chatgpt.com'||u.username||u.password)return null;return u.href}catch{return null}}
function conditionCard(c,read=false){
 const block=elt('article','attention-condition');block.dataset.conditionTask=c.task_id;
 const head=elt('div','review-head');head.append(elt('h3',null,c.title),elt('time','subtle',fmt(c.updated_at)));block.append(head,elt('p','condition-type',read?'已读 · 任务仍待处理':'任务待处理 · 非正式审批'));
 block.append(elt('p','condition-summary',typeof c.summary==='string'&&c.summary.trim()?c.summary:'未记录具体处理条件，请查看任务详情。'));
 const controls=elt('div','condition-controls');
 if(getTask(c.task_id))controls.append(action('打开任务详情',()=>choose(c.task_id),'btn','condition:'+c.task_id));else controls.append(textNotice('关联任务详情尚未同步。'));
 const actions=elt('div','condition-actions');
 if(!read){const readBtn=action('已读',()=>acknowledgeCondition(c),'btn','condition-read:'+c.task_id);readBtn.disabled=!attentionFresh()||attentionMutationBusy||conditionBusy.has(c.task_id)||c.can_acknowledge===false||!(/^[a-f0-9]{64}$/.test(c.revision||''));readBtn.title='只清除本次提醒，不改变任务或审批状态';actions.append(readBtn);}
 const chatURL=conditionChatURL(c.chat_url);if(chatURL){const chat=materialLink(chatURL,'跳转到聊天框');chat.className='btn';chat.dataset.focusKey='condition-chat:'+c.task_id;actions.append(chat);}else{const unavailable=action('跳转到聊天框',()=>{},'btn','condition-chat:'+c.task_id);unavailable.disabled=true;unavailable.title='尚无已核验聊天入口';actions.append(unavailable);}
 controls.append(actions);block.append(controls);
 // Legacy feedback receipts remain traceable; no old submission control is exposed.
 if(c.response?.status==='pending')block.append(elt('p','condition-response-status','此前处理意见已记录 · 等待处理'));
 else if(c.response?.status==='handled')block.append(elt('p','condition-response-status','此前处理意见已跟进'),elt('p','condition-summary',c.response.resolution_summary||'已收到处理反馈。'));
 const feedback=conditionFeedback.get(c.task_id+':'+c.revision);if(feedback){const note=elt('p','condition-response-status',feedback);note.setAttribute('role','status');block.append(note);}
 return block;
}
function renderApprovals(root){
 const ready=pending(),conditions=attentionConditions(),done=reviewRows.filter(r=>r.status!=='pending');
 if(!attentionFresh())root.append(textNotice(attentionNotice()));
 const list=elt('section','review-list attention-reviews');list.append(attentionSectionHead('正式待审批'+(attentionFresh()?' · '+ready.length+' 项待决定 / '+unreadReviews().length+' 项未读':''),'reviews'));
 if(ready.length&&attentionFresh())list.append(elt('p','subtle','阅读不等于决定；已读审批仍保留在这里，直到收到明确确认、拒绝、撤回或过期。'));if(!ready.length&&attentionFresh())list.append(textNotice('暂无正式待审批事项。'));for(const r of ready)list.append(reviewBlock(r));root.append(list);
 const other=elt('section','review-list attention-conditions');other.append(attentionSectionHead('待补充 / 处理条件'+(attentionFresh()?' · '+conditions.length+' 项未读':''),'conditions'));
 other.append(elt('p','subtle','已读只清除这条提醒，任务状态不变；需补充信息时可直接返回聊天。'));
 if(!conditions.length&&attentionFresh())other.append(textNotice('暂无普通未读条件。'));for(const c of conditions)other.append(conditionCard(c));const read=attentionSnapshot?.acknowledged_conditions||[];if(read.length){const group=dividerDetail('acknowledged-conditions','已读待处理 · '+read.length+' 项',false,'condition-read-list');for(const c of read)group.append(conditionCard(c,true));other.append(group);}root.append(other);
 const h=dividerDetail('processed-reviews','已处理',false,'processed');h.firstChild.firstChild.append(elt('span','subtle',reviewReady&&!reviewFailed?done.length+'项':'—'));const body=elt('div','history-detail');for(const r of done)body.append(reviewBlock(r,true));if(!done.length)body.append(textNotice(reviewFailed?'历史审批记录暂不可用。':reviewReady?'暂无已处理事项。':'正在读取历史审批记录…'));h.append(body);root.append(h);
}
function openRequest(id){choose('waiting');const found=[...$('workspaceContent').querySelectorAll('[data-request-id]')].find(el=>el.dataset.requestId===id);if(found){found.scrollIntoView({block:'start'});found.querySelector('summary')?.focus({preventScroll:true});}}
let decision=null,decisionToken=0,returnDecisionFocus=null,decisionOrigin=null,decisionClosing=false;
async function openDecision(id,choice){if(workspaceAuthDenied||!attentionFresh()||!pending().some(r=>r.id===id)||$('decisionDialog').open)return;returnDecisionFocus=document.activeElement?.dataset?.focusKey||null;decisionOrigin=StarkMotion.rect(document.activeElement);decisionClosing=false;const token=++decisionToken;decision={id,choice,token,request:null,busy:false};
 $('decisionTitle').textContent=choice==='approve'?'核对确认范围':'核对调整事项';$('decisionContent').replaceChildren(textNotice('正在读取最新确认事项…'));$('decisionNote').textContent='';$('decisionSubmit').textContent=choice==='approve'?'确认该事项':'确认需要修改';$('decisionSubmit').disabled=true;$('decisionDialog').showModal();StarkMotion.enter($('decisionDialog'),decisionOrigin,{duration:200,compact:true});
 try{const v=await jsonRequest('/api/review-requests/'+encodeURIComponent(id));if(decision?.token!==token||!$('decisionDialog').open)return;const r=v.request;if(!r||r.id!==id||r.status!=='pending'||r.can_decide!==true||r.requires_native_approval||!r.request_hash)throw Error('当前不可确认');decision.request=r;const body=elt('div');body.append(elt('h3',null,getTask(r.task_id)?.title||'关联任务'),elt('p',null,r.title),elt('h3',null,'本次具体决定'),elt('p',null,r.decision),elt('h3',null,'授权范围'),elt('p','review-scope',r.scope));if(r.expires_at)body.append(elt('p','subtle','截止 '+fmt(r.expires_at)));$('decisionContent').replaceChildren(body);$('decisionSubmit').disabled=false;
 }catch{if(decision?.token===token)$('decisionNote').textContent='该事项已变化或暂不可用。请关闭窗口后重新读取。';pollReviews(true);}
}
async function submitDecision(){const d=decision;if(workspaceAuthDenied||!d?.request||d.busy)return;if(!attentionFresh()||!pending().some(r=>r.id===d.id)){$('decisionSubmit').disabled=true;$('decisionNote').textContent='待确认事项暂未成功同步，请关闭后重新读取。';return;}d.busy=true;$('decisionSubmit').disabled=true;$('decisionCancel').disabled=true;$('decisionNote').textContent='正在记录，并核对回执…';
 let receipt=null;
 try{const out=await jsonRequest('/api/review-requests/'+encodeURIComponent(d.id)+'/decision',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({decision:d.choice,expected_request_hash:d.request.request_hash})});receipt=out.receipt_id;if(!receipt)throw Error('缺少回执');const check=await jsonRequest('/api/review-requests/'+encodeURIComponent(d.id));const actual=check.request,wanted=d.choice==='approve'?'approved':'rejected';if(actual?.id!==d.id||actual.status!==wanted||actual.receipt_id!==receipt||actual.request_hash!==d.request.request_hash)throw Error('回执未核验');
  reviewRevision++;invalidateAttention();reviewRows=reviewRows.map(r=>r.id===actual.id?actual:r);if(!reviewRows.some(r=>r.id===actual.id))reviewRows.push(actual);$('announce').textContent='已核验确认回执';closeDecision(true);render(true,{hq:false});pollReviews(true);pollAttention(true);
 }catch{if(decision?.token===d.token){$('decisionNote').textContent='尚未核验最终回执。请关闭窗口重新读取，避免重复提交。';$('decisionSubmit').disabled=true;}pollReviews(true);pollAttention(true);}
 finally{d.busy=false;$('decisionCancel').disabled=false;}
}
function closeDecision(force=false){if(!$('decisionDialog').open||decisionClosing||decision?.busy&&!force)return;decisionClosing=true;StarkMotion.leave($('decisionDialog'),decisionOrigin,()=>{$('decisionDialog').close()},{duration:170,compact:true})}
$('decisionSubmit').onclick=submitDecision;$('decisionCancel').onclick=()=>closeDecision();
$('decisionDialog').addEventListener('cancel',e=>{e.preventDefault();closeDecision()});
$('decisionDialog').addEventListener('close',()=>{if($('decisionDialog').open)return;decisionClosing=false;decisionOrigin=null;decision=null;decisionToken++;if(returnDecisionFocus){const n=[...$('workspaceContent').querySelectorAll('[data-focus-key]')].find(x=>x.dataset.focusKey===returnDecisionFocus);(n||$('waitingBtn')).focus({preventScroll:true})}returnDecisionFocus=null;});
// Show observation freshness separately from a server-side data timestamp.
function syncFreshnessRows(){
 if(workspaceAuthDenied)return [];
 const roles=window.starkHQSyncDiagnostics?.();
 const a=attentionSnapshot;
 const attentionLatest=a?[a.synced_at,...a.reviews.flatMap(r=>[r.requested_at,r.verified_at,r.acknowledged_at]),...a.conditions.map(c=>c.updated_at),...a.acknowledged_conditions.flatMap(c=>[c.updated_at,c.acknowledged_at])].reduce((max,raw)=>tNum(raw)>tNum(max)?raw:max,null):null;
 const stamp=(source,verified,failed,busy,critical=false)=>{
  if(navigator.onLine===false)return '离线'+(verified?' · 上次 '+fmtStamp(verified):'');
  if(failed||critical&&verified&&Date.now()-verified>=syncCriticalAge)return '待核验'+(verified?' · 上次 '+fmtStamp(verified):'');
  if(!verified)return busy?'读取中':'未读取';
  return (source?'源更新 '+fmtStamp(source)+' · ':'')+'核验 '+fmtStamp(verified);
 };
 return [
  ['roles','角色状态',stamp(roles?.source,roles?.verified,roles?.failed,roles?.busy,true)],
  ['attention','当前待办',stamp(attentionLatest,attentionVerifiedAt,attentionFailed,attentionBusy,true)],
  ['review','审批历史',stamp(null,reviewReadAt,reviewFailed,reviewBusy)],
  ['metrics','协作统计',stamp(null,wf.metricsReadAt,wf.metricsError,wf.metricsBusy)]
 ];
}
function syncSourcePanel(existing=null){
 const block=existing||elt('section','sync-source-list');block.setAttribute('aria-label','数据源核验状态');block.tabIndex=0;
 const rows=syncFreshnessRows(),live=new Set(rows.map(x=>x[0]));
 for(const r of Array.from(block.children))if(!live.has(r.dataset.syncSource))r.remove();
 for(const [key,name,label] of rows){
  let row=[...block.children].find(x=>x.dataset.syncSource===key);
  if(!row){
   row=elt('div','sync-source-row');row.dataset.syncSource=key;
   const text=elt('span','sync-source-meta'),title=elt('strong',null,name),value=elt('span','sync-source-value');
   text.append(title,value);row.append(text);block.append(row);
  }
  row.querySelector('.sync-source-value').textContent=label;
 }
 block.hidden=!rows.length;return block;
}
function refreshWorkspaceSyncPanel(){
 const p=$('statusPanel');if(!p)return;
 const host=p.querySelector('.sync-source-list');if(p.hidden&&!workspaceAuthDenied)return;
 const node=syncSourcePanel(host);if(!host){const main=$('refresh');main?.before(node);}
}
function refreshStatus(){const label=connection==='offline'?'断开':connection==='failed'?'读取失败':connection==='initial'||connection==='syncing'?'连接中':'已连接';$('sync').textContent=REVIEW_MODE?'本地验收':label;$('lamp').className='lamp '+(connection==='online'?'online':['offline','failed'].includes(connection)?'stale':'');$('statusToggle').title='最近同步 '+fmtStamp(data.synced_at)+' · 页面读取 '+fmtStamp(readAt);$('recordStamp').textContent=fmtStamp(latestRecord());$('writeStamp').textContent=fmtStamp(data.synced_at);$('readStamp').textContent=fmtStamp(readAt);const priorReviewStamp=$('reviewStamp');if(priorReviewStamp)priorReviewStamp.textContent=reviewFailed?'读取暂未成功':fmtStamp(reviewReadAt);refreshWorkspaceSyncPanel();
 const stale=['failed','offline'].includes(connection);$('connectionNote').hidden=!stale;$('connectionNote').textContent=workspaceAuthDenied?'私有工作台访问需重新验证，旧缓存已清除。':stale?'显示上次成功读取的记录，恢复连接后自动更新。':'';
 const total=attentionCount();$('waitingCount').textContent=total===null?'—':String(total);$('waitingLabel').textContent='待我确认';$('waitingBtn').setAttribute('aria-label','待我确认 '+(total===null?'数量待同步':total+'项，'+attentionSummary())+'，'+localPendingLabel());$('waitingBtn').title=attentionSummary()+' · '+localPendingLabel();
 const localBadge=$('dawLocalPendingBadge'),localPending=localReceiptUI.pending;localBadge.hidden=!localPending.loaded||localPending.error||Date.now()-localPending.at>45000||localPending.total===0||!localPending.rows.length;
 if(!localBadge.hidden)localBadge.textContent='本机 '+(localPending.total!==null?localPending.total:'≥'+localPending.rows.length);
 window.updateHQStatus?.({connection,reviewMode:REVIEW_MODE,recordStamp:fmtStamp(latestRecord()),syncStamp:fmtStamp(data.synced_at),readStamp:fmtStamp(readAt)});
}
let healthArchiveFrame=null,healthArchiveState=null;
function disposeHealthArchive(){
 const old=healthArchiveFrame;healthArchiveFrame=null;
 try{old?.contentWindow?.StarkHealthArchive?.dispose()}catch{}
 old?.remove();healthArchiveState=null;
 $('healthArchiveView')?.replaceChildren();
}
window.disposeStarkHealthArchive=disposeHealthArchive;
function showHealthArchiveProblem(state){
 const host=$('healthArchiveView');if(!host||healthArchiveState===state)return;
 disposeHealthArchive();healthArchiveState=state;
 const box=elt('div','health-archive-state'),msg=elt('p',null,state==='denied'?'健康档案访问需重新验证。':'健康档案暂未成功加载。');
 msg.setAttribute('role','status');box.append(msg);
 if(!workspaceAuthDenied){const retry=action('重试读取',()=>{disposeHealthArchive();mountHealthArchive(true);},'btn','health-archive-retry');box.append(retry);}
 host.append(box);
}
window.starkHealthArchiveAccessDenied=(source)=>{
 if(healthArchiveFrame?.contentWindow!==source||viewName()!=='health')return;
 showHealthArchiveProblem('denied');
};
function mountHealthArchive(active){
 const host=$('healthArchiveView');if(!host)return;
 host.hidden=!active;
 if(!active){if(healthArchiveFrame||healthArchiveState)disposeHealthArchive();return;}
 if(workspaceAuthDenied){showHealthArchiveProblem('denied');return;}
 if(healthArchiveFrame||healthArchiveState)return;
 const frame=elt('iframe','health-archive-frame');
 frame.title='健康档案';frame.referrerPolicy='no-referrer';
 frame.addEventListener('load',()=>{
  if(healthArchiveFrame!==frame)return;
  try{if(frame.contentWindow?.StarkHealthArchive)return;}catch{}
  showHealthArchiveProblem('load-error');
 });
 frame.src='/health-archive/index.html?embed=1&data=host';healthArchiveFrame=frame;host.append(frame);
}
function openHealthArchive(){
 choose('health');if(mobile())closeMobile(false);$('healthArchiveView')?.focus({preventScroll:true});
}
window.openStarkHealthArchive=openHealthArchive;
if($('healthBtn'))$('healthBtn').onclick=openHealthArchive;
async function refreshHealthArchive(){
 if(workspaceAuthDenied||viewName()!=='health'||!workspaceVisible())return false;
 if(healthArchiveState){disposeHealthArchive();mountHealthArchive(true);return false;}
 try{return (await healthArchiveFrame?.contentWindow?.StarkHealthArchive?.refresh())===true;}catch{return false;}
}
function render(preserve=true,{hq=true,rail=true}={}){const enabled=taskChatEnabled(),saved=capture();if(enabled)captureActivityScroll();const q=$('search').value.trim(),v=viewName(),task=getTask(v),showHQ=v==='hq',showHealth=v==='health',showChat=enabled&&v==='chat';if(enabled&&!showChat)unmountTaskChat();
 const titles={hq:'办公室',overview:enabled?'工作动态':'工作进展',chat:'团队群聊',tva:'TVA 时间线',projects:'项目协作',all:'全部动态',delivery:'全部交付',health:'健康档案',waiting:'待我确认',search:'搜索结果'};
 $('shell').classList.toggle('hqShell',showHQ);if((showHQ||showHealth||showChat)&&!$('statusPanel').hidden)StarkMotion.hidePop($('statusPanel'),$('statusToggle'));const main=$('main');main.className='main '+(showChat?'task-chat-page':showHQ?'hqMode':v==='overview'?'index-page':task?'task-page':v==='waiting'?'approval-page':'');
 $('hqView').hidden=!showHQ;$('scroll').hidden=showHQ||showHealth||showChat;$('shell').classList.toggle('stark-chat-mode',showChat);if(enabled)prepareTaskChatWorkspaceChrome(v);mountHealthArchive(showHealth);$('refresh').textContent=showHealth?'重新读取任务与健康档案':'重新读取任务';$('topTitle').textContent=task?.title||titles[v]||'任务记录';for(const [id,name] of [['hqBtn','hq'],['overviewBtn','overview'],['projectsBtn','projects'],['allTasks','all'],['deliveryBtn','delivery'],['tvaBtn','tva'],['healthBtn','health'],['taskChatBtn','chat']]){$(id)?.classList.toggle('selected',v===name);$(id)?.setAttribute('aria-pressed',String(v===name))}
 if(hq)window.renderHQ(data,showHQ);
 if(rail)renderRail();
 const root=$('workspaceContent');captureTVA();if(showHealth||showChat){if(root.firstChild)root.replaceChildren();if(showChat)mountTaskChat();}else if(!showHQ){root.replaceChildren();if(workspaceAuthDenied)root.append(textNotice('私有工作台访问需重新验证。'));else if(v==='overview'&&enabled)renderTaskChatActivity(root);else if(v==='overview')renderOverview(root);else if(v==='projects')renderWorkflowProjects(root);else if(v==='tva')renderTVA(root);else if(task)renderTask(root,task);else if(v==='waiting')renderApprovals(root);else if(v==='all'||v==='delivery')renderAll(root,v==='delivery');else if(v==='search')renderSearch(root);else root.append(textNotice(first?'正在读取任务…':'没有找到此任务记录。'));if(!workspaceAuthDenied){if(task)renderWorkflowTask(root,task);if(v==='delivery'){renderWorkflowDelivery(root);renderLocalReceiptSection(root,'report');}if(v==='waiting'){renderWorkflowExecution(root);renderLocalReceiptSection(root,'review');}if(v==='overview'&&!enabled)renderWorkflowOverviewLink(root);}}
 if(enabled)mountTaskChatWorkspaceChrome(v);refreshStatus();restore(saved,preserve);if(enabled&&v==='overview')restoreActivityScroll(preserve);syncRailChrome();if(!showHQ&&!workspaceAuthDenied&&typeof ensureWorkflowReads==='function')ensureWorkflowReads();if(v==='waiting'&&!workspaceAuthDenied)pollReviews();
}
window.starkWorkspaceRoleChanged=()=>{if(viewName()!=='hq')render(true,{hq:false,rail:false});};
// A verified access denial differs from an interrupted connection: no
// previously authorized task, history, review, or role data may remain in
// visible or hidden page DOM or be restored by an older response.
function denyWorkspaceAccess(){
 if(workspaceAuthDenied)return;
 workspaceAuthDenied=true;disposeHealthArchive();clearTVA();clearLocalReceiptUI();clearTaskChatForWorkspaceAuth();++workspaceAccessEpoch;if(typeof resetWorkspaceSearch==='function')resetWorkspaceSearch();refresh.snapshotETag=null;activeRequest?.abort('access-denied');for(const x of workspaceRequests)x.controller.abort('access-denied');reviewAttemptAt=0;data={tasks:[],events:[],synced_at:null};first=true;connection='failed';readAt=null;
 if(typeof resetWorkflowData==='function')resetWorkflowData();history.reset(true);reviewRevision++;reviewRows=[];reviewReady=false;reviewFailed=true;reviewReadAt=null;reviewQueued=false;resetAttention();
 decisionToken++;decision=null;decisionClosing=false;decisionOrigin=null;returnDecisionFocus=null;
 $('decisionContent').replaceChildren();$('decisionNote').textContent='';$('decisionSubmit').disabled=true;
 if($('decisionDialog').open){StarkMotion.cancel?.($('decisionDialog'));$('decisionDialog').close();}
 $('workspaceContent').replaceChildren();$('search').value='';disclosures.clear();railHistoryLimit=0;railHistoryRole=null;progressRoleHistory=null;$('announce').textContent='';
 window.starkHQUnauthorized?.();render(false);
}
function restoreWorkspaceAccess(epoch){
 if(epoch!==workspaceAccessEpoch)return false;
 if(workspaceAuthDenied){workspaceAuthDenied=false;disposeHealthArchive();history.reset(false);reviewReady=false;reviewFailed=false;reviewAttemptAt=0;resetAttention();}
 return true;
}
function workspaceCriticalReads(){
 if(workspaceAuthDenied||!workspaceVisible()||typeof workspaceManualReading==='function'&&workspaceManualReading())return;
 if(typeof pollAttention==='function')pollAttention();
 if(typeof pollReviews==='function')pollReviews();
 if(typeof ensureWorkflowReads==='function')ensureWorkflowReads();
 window.pollHQReports?.();
}
async function refresh(force=false,{manual=false}={}){
 if(document.hidden||!manual&&typeof workspaceManualReading==='function'&&workspaceManualReading())return;
 if(navigator.onLine===false){connection='offline';refreshStatus();window.starkHQInitialSnapshotSettled?.();return}
 if(loading){if(force)queuedRefresh=true;workspaceCriticalReads();return}
 const readStarted=!first&&!workspaceAuthDenied;
 if(readStarted)workspaceCriticalReads();
 loading=true;activeRequest=new AbortController();const ctrl=activeRequest,timer=setTimeout(()=>ctrl.abort('timeout'),8000);if(first||force&&!manual){connection='syncing';refreshStatus()}
 try{
  // Ephemeral per-page validator only; no HTTP/browser storage of private JSON.
  const accessEpoch=typeof workspaceAccessEpoch==='number'?workspaceAccessEpoch:0,requestTag=first?null:refresh.snapshotETag||null,headers={'X-STARK-SNAPSHOT-VALIDATOR':'1','X-STARK-TASK-EXECUTION':'1'};
  if(requestTag)headers['If-None-Match']=requestTag;
  const r=await fetch('/api/snapshot',{cache:'no-store',signal:ctrl.signal,credentials:'same-origin',headers});
  const responseTag=r.headers?.get?.('etag')||null;if(accessEpoch!==workspaceAccessEpoch)return;if(ctrl.signal.aborted){if(ctrl.signal.reason==='timeout')throw Error('同步超时');return;}
  if(r.status===304){
   if(typeof workspaceAccessEpoch==='number'&&accessEpoch!==workspaceAccessEpoch)return;
   if(!requestTag||first||responseTag!==requestTag){refresh.snapshotETag=null;throw Error('快照校验不一致')}
   const restored=connection!=='online';readAt=new Date();connection='online';
   if(restored)render(true);if(force)ensureCurrentHistory(true);refreshStatus();return true;
  }
  if(r.status===401||r.status===403){if(typeof denyWorkspaceAccess==='function')denyWorkspaceAccess();else{refresh.snapshotETag=null;data={tasks:[],events:[],synced_at:null};first=true;connection='failed';window.starkHQUnauthorized?.();render(false)}throw Error('私有工作台访问需重新验证')}
  if(!r.ok)throw Error('同步读取失败');const next=await r.json();if(accessEpoch!==workspaceAccessEpoch)return;if(ctrl.signal.aborted){if(ctrl.signal.reason==='timeout')throw Error('同步超时');return;}if(!Array.isArray(next.tasks)||!Array.isArray(next.events))throw Error('同步数据无效');
  if(typeof restoreWorkspaceAccess==='function'&&!restoreWorkspaceAccess(accessEpoch))return;
  // If the older worker did not implement the opt-in route, retain exact
  // previous behavior until a supported strong validator is returned.
  refresh.snapshotETag=/^"stark-snap-[a-f0-9]{64}"$/.test(responseTag||'')?responseTag:null;
  const changed=next.task_execution_contract!==data.task_execution_contract||JSON.stringify(next.tasks)!==JSON.stringify(data.tasks)||JSON.stringify(next.events)!==JSON.stringify(data.events),syncChanged=next.synced_at!==data.synced_at,restored=connection!=='online';data=next;readAt=new Date();connection='online';
  const initial=first;first=false;if(changed||initial||restored){if(typeof window.starkWorkflowChanged==='function')window.starkWorkflowChanged();render(!initial)}else if(syncChanged)window.renderHQ(data,viewName()==='hq');if(changed||initial||syncChanged||force)ensureCurrentHistory(true);refreshStatus();return true;
 }catch{if(ctrl.signal.reason!=='inactive'&&ctrl.signal.reason!=='access-denied'){connection=navigator.onLine===false?'offline':'failed';render(true,{hq:false})}}
 finally{
  clearTimeout(timer);loading=false;if(activeRequest===ctrl)activeRequest=null;
  if(!readStarted)workspaceCriticalReads();if(!document.hidden&&ctrl.signal.reason!=='inactive')window.starkHQInitialSnapshotSettled?.();
  if(queuedRefresh&&workspaceVisible()){queuedRefresh=false;queueMicrotask(()=>refresh(true));}
 }
}
window.addEventListener('online',()=>refresh(true));
window.addEventListener('offline',()=>{abortWorkspaceReads();connection='offline';render(true,{hq:false});});
document.addEventListener('visibilitychange',()=>{window.hqVisibilityChanged?.(!document.hidden&&viewName()==='hq');if(document.hidden)abortWorkspaceReads();else refresh(true);});
window.addEventListener('focus',()=>{if(!document.hidden)refresh(true)});
window.addEventListener('pageshow',e=>{if(e.persisted)refresh(true)});

/* Project workflow: additive owner-private evidence view. No synthetic rounds
   or task-state mutations; each protected fetch is discarded after access loss. */
const wf={summary:null,summaryAt:0,summaryBusy:false,summaryError:false,metrics:null,metricsAt:0,metricsReadAt:null,metricsBusy:false,metricsError:false,projects:new Map(),deliveries:{items:[],artifacts:[],cursor:null,loaded:false,busy:false,error:false,at:0},reportDetail:new Map(),reportBusy:new Set(),reportError:new Set(),epoch:0};
const wfRole=k=>roleDefs.find(r=>r[0]===k)?.[1]||'未确认';
const wfText=(v,fallback='未记录')=>typeof v==='string'&&v.trim()?v:fallback;
const wfStateLabels={working:'进行中',running:'执行中',in_progress:'进行中',active:'进行中',open:'进行中',qa:'独立验收中',candidate:'候选成果',evidence:'验收证据',resolved:'已解除',return:'需返工',waiting:'等待依赖',awaiting_execution:'等待执行',error:'异常',failed:'失败',complete:'已完成',completed:'已完成',closed:'已结项',delivered:'已交付',succeeded:'执行成功',cancelled:'已停止',pending:'待确认',not_applicable:'无需执行',accepted:'通过',passed:'通过',pass:'通过',rejected:'不通过',fail:'不通过',revision_required:'待返工',approved:'已确认',upcoming:'待开始',unknown:'未确认'};
const wfState=s=>wfStateLabels[s]||stateLabels[s]||reviewLabels[s]||'未确认';
function wfStatus(s){const e=elt('span','workflow-badge',wfState(s));e.dataset.state=s||'unknown';return e;}
function wfTaskStatus(p){const t=getTask(p.task_id)||{id:p.task_id,state:p.state};const d=taskDisplay(t),e=elt('span','workflow-badge',d.label);e.dataset.state=d.style==='pending'?'needs_attention':d.key;return e;}
function wfCurrentParticipantText(t){return taskExecutionAvailable()&&t?'当前参与 '+taskExecution(t).actors.length+' 位':'当前参与待核验';}
function wfWorkDisplayState(w){return ['working','waiting'].includes(w.state)&&(!taskExecutionAvailable()||!(Date.parse(w.valid_until)>Date.now()))?'unknown':w.state;}
function wfRoundStatus(r){if(!['active','open','in_progress','qa'].includes(r.state))return wfStatus(r.state);const working=wfArray(r.packages).some(w=>wfWorkDisplayState(w)==='working'),e=elt('span','workflow-badge',working&&r.state==='qa'?'独立验收中':working?'进行中':r.state==='qa'?'待独立验收':'未结项');e.dataset.state=working?'working':'unknown';return e;}
function wfTime(v){return elt('time','workflow-meta',v?fmt(v):'时间未知');}
function wfPanel(title,tone='blue'){const s=elt('section','section workflow-panel');s.dataset.tone=tone;s.append(sectionHead(title));return s;}
function wfArray(v){return Array.isArray(v)?v:[]}
function wfProjectSlot(id){if(!wf.projects.has(id))wf.projects.set(id,{data:null,at:0,busy:false,error:false});return wf.projects.get(id);}
function resetWorkflowData(){if(typeof resetWorkflowOperations==='function')resetWorkflowOperations();clearTimeout(wf.mapExpiry);wf.mapSelection=null;wf.mapCategory=null;wf.mapDepth=12;wf.epoch++;wf.summary=null;wf.summaryAt=0;wf.summaryBusy=false;wf.summaryError=false;wf.metrics=null;wf.metricsAt=0;wf.metricsReadAt=null;wf.metricsBusy=false;wf.metricsError=false;wf.projects.clear();wf.deliveries={items:[],artifacts:[],cursor:null,loaded:false,busy:false,error:false,at:0};wf.reportDetail.clear();wf.reportBusy.clear();wf.reportError.clear();}
function wfRedraw(){if(!workspaceAuthDenied&&viewName()!=='hq'&&!document.hidden)render(true,{hq:false,rail:false});}
function wfUnavailable(data,error,label){
 if(error)return textNotice(data?'暂未成功更新，显示上次核验的记录。':label+'暂不可用，稍后重试。');
 return textNotice('正在读取'+label+'…');
}
window.starkWorkflowChanged=()=>{if(workspaceAuthDenied)return;wf.summaryAt=0;wf.deliveries.at=0;for(const p of wf.projects.values())p.at=0;ensureWorkflowReads();};
function ensureWorkflowReads(){
 ensureLocalReceipts();ensureTVA();if(workspaceAuthDenied||document.hidden||viewName()==='hq'||viewName()==='search')return;
 const v=viewName(),now=Date.now();
 if((v==='projects'||v==='waiting'||taskChatEnabled()&&v==='overview')&&!wf.summaryBusy&&(!wf.summaryAt||now-wf.summaryAt>15000))loadWorkflowSummary();
 if(v==='projects'&&!wf.metricsBusy&&(!wf.metricsAt||now-wf.metricsAt>=syncHistoryTTL))loadWorkflowMetrics();
 const projectId=v==='projects'||taskChatEnabled()&&v==='overview'&&activityProjectsOpen()?wf.mapSelection:(getTask(v)?v:null);if(projectId){const slot=wfProjectSlot(projectId);if(!slot.busy&&now-slot.at>15000)loadWorkflowProject(projectId);}
 if(v==='delivery'&&!wf.deliveries.busy&&now-wf.deliveries.at>15000)loadWorkflowDeliveries(false);
}
async function loadWorkflowSummary(){
 if(workspaceAuthDenied||!workspaceVisible()||wf.summaryBusy)return;
 const epoch=wf.epoch;wf.summaryBusy=true;wf.summaryAt=Date.now();try{const next=await jsonRequest('/api/workflow/summary');if(epoch!==wf.epoch)return;if(!Array.isArray(next?.projects)||!Array.isArray(next?.approvals))throw Error('项目协作响应无效');const changed=wf.summaryError||JSON.stringify(next)!==JSON.stringify(wf.summary);wf.summary=next;wf.summaryError=false;if(changed)wfRedraw();return true;}
 catch{if(epoch===wf.epoch){const changed=!wf.summaryError;wf.summaryError=true;if(changed)wfRedraw();}}finally{if(epoch===wf.epoch)wf.summaryBusy=false;}
}
async function loadWorkflowMetrics(force=false,{manual=false}={}){
 if(workspaceAuthDenied||!workspaceVisible()||!manual&&viewName()!=='projects'||wf.metricsBusy)return;
 const epoch=wf.epoch;wf.metricsBusy=true;wf.metricsAt=Date.now();
 try{
  const value=await jsonRequest('/api/workflow/metrics');if(epoch!==wf.epoch)return;
  if(!Array.isArray(value?.by_role)||!Array.isArray(value?.execution_configs)||!Number.isFinite(value.works_observed))throw Error('协作统计响应无效');
  const changed=wf.metricsError||JSON.stringify(value)!==JSON.stringify(wf.metrics);wf.metrics=value;wf.metricsError=false;wf.metricsReadAt=Date.now();
  if(changed&&viewName()==='projects')wfRedraw();else refreshStatus();return true;
 }catch{if(epoch===wf.epoch){if(!workspaceVisible())wf.metricsAt=0;else{const changed=!wf.metricsError;wf.metricsError=true;if(changed&&viewName()==='projects')wfRedraw();else refreshStatus();}}}
 finally{if(epoch===wf.epoch)wf.metricsBusy=false;}
}
async function loadWorkflowProject(id){
 const slot=wfProjectSlot(id),epoch=wf.epoch;slot.busy=true;slot.at=Date.now();try{const next=await jsonRequest('/api/workflow/project?task_id='+encodeURIComponent(id));if(epoch!==wf.epoch)return;if(next?.project?.task_id!==id||!Array.isArray(next.rounds)||!Array.isArray(next.unassigned_works)||!Array.isArray(next.deliveries)||!Array.isArray(next.approvals))throw Error('项目详情无效');const changed=slot.error||JSON.stringify(next)!==JSON.stringify(slot.data);slot.data=next;slot.error=false;if(changed&&(viewName()===id||(viewName()==='projects'||taskChatEnabled()&&viewName()==='overview'&&activityProjectsOpen())&&wf.mapSelection===id))wfRedraw();}
 catch{if(epoch===wf.epoch){const changed=!slot.error;slot.error=true;if(changed&&(viewName()===id||(viewName()==='projects'||taskChatEnabled()&&viewName()==='overview'&&activityProjectsOpen())&&wf.mapSelection===id))wfRedraw();}}finally{if(epoch===wf.epoch)slot.busy=false;}
}
async function loadWorkflowDeliveries(more=false){
 const d=wf.deliveries,epoch=wf.epoch;if(d.busy||more&&!d.cursor)return;d.busy=true;d.at=Date.now();try{
  let cursor=more?d.cursor:null,items=more?[...d.items]:[],artifacts=more?[...(d.artifacts||[])]:[],pages=0; // Keep loaded depth when the authoritative list refreshes.
  const want=more?1:Math.max(1,Math.ceil(d.items.length/25));do{
   const next=await jsonRequest('/api/workflow/deliveries?limit=25'+(cursor?'&cursor='+encodeURIComponent(cursor):''));
   if(epoch!==wf.epoch)return;if(!Array.isArray(next?.deliveries)||next.next_cursor!=null&&typeof next.next_cursor!=='string')throw Error('交付清单无效');
   const unique=new Map(items.map(x=>[x.report_id,x]));for(const r of next.deliveries)if(typeof r.report_id==='string')unique.set(r.report_id,r);
   items=[...unique.values()];const artifactMap=new Map(artifacts.map(a=>[a.artifact_id,a]));for(const a of wfArray(next.artifacts))if(typeof a.artifact_id==='string')artifactMap.set(a.artifact_id,a);artifacts=[...artifactMap.values()];const prior=cursor;cursor=next.next_cursor||null;if(cursor&&cursor===prior)throw Error('重复游标');pages++;
  }while(cursor&&pages<want);
  const changed=d.error||!d.loaded||JSON.stringify(items)!==JSON.stringify(d.items)||JSON.stringify(artifacts)!==JSON.stringify(d.artifacts)||d.cursor!==cursor;d.items=items;d.artifacts=artifacts;d.cursor=cursor;d.loaded=true;d.error=false;if(changed&&viewName()==='delivery')wfRedraw();return true;
 }catch{if(epoch===wf.epoch){d.error=true;wfRedraw();}}finally{if(epoch===wf.epoch){d.busy=false;if(more&&viewName()==='delivery')wfRedraw();}}
}
function wfReportURL(id){return '/api/reports/'+encodeURIComponent(id);}
async function readWorkflowReport(id){if(typeof id!=='string'||!id||wf.reportDetail.has(id)||wf.reportBusy.has(id)||workspaceAuthDenied)return;const epoch=wf.epoch;wf.reportBusy.add(id);wf.reportError.delete(id);try{const r=await jsonRequest(wfReportURL(id));if(epoch!==wf.epoch)return;if(r?.report?.id!==id||typeof r.report.body!=='string')throw Error('报告正文无效');wf.reportDetail.set(id,r.report);}
 catch{if(epoch===wf.epoch)wf.reportError.add(id);}finally{if(epoch===wf.epoch){wf.reportBusy.delete(id);wfRedraw();}}}
function wfProjectTitle(taskId){return getTask(taskId)?activityProjectTitle(taskId):wfText(wf.summary?.projects?.find(p=>p.task_id===taskId)?.title,'未关联项目')}
function wfNum(n){return Number.isFinite(n)?String(n):'—'}
function wfDuration(ms){if(!Number.isFinite(ms)||ms<0)return '—';const mins=Math.round(ms/60000);return mins<1?Math.max(0,Math.round(ms/1000))+' 秒':mins<60?mins+' 分钟':Math.floor(mins/60)+' 小时 '+mins%60+' 分钟';}
function wfPercent(n){return Number.isFinite(n)&&n>=0&&n<=1?Math.round(n*1000)/10+'%':'—'}
function wfEffort(e){return ({low:'Low',medium:'Medium',high:'High',ultra:'Ultra',xhigh:'XHigh',max:'Max',none:'None',minimal:'Minimal'})[e]||null;}
function wfConfigValue(model,effort){return model?(model+' · '+(wfEffort(effort)||'—')):(wfEffort(effort)||'—');}
function wfModel(x){const verified=x.execution_config_verified!==false,actual=verified?wfConfigValue(x.model_name,x.reasoning_effort):'—';if(x.assigned_config_verified===true&&(x.assigned_model_name||x.assigned_reasoning_effort))return '分派 '+wfConfigValue(x.assigned_model_name,x.assigned_reasoning_effort)+' / 实际 '+actual;return actual;}
function renderWorkflowMetrics(root,m){
 const s=wfPanel('协作效率','lilac');const k=elt('div','workflow-kpi-grid');
 const values=[['已登记工作',wfNum(m.works_observed),'完成 '+wfNum(m.completed_works)+' 项'],['平均实际耗时',wfDuration(m.average_duration_ms),'有效样本 '+wfNum(m.duration_samples)+' · 中位数 '+wfDuration(m.median_duration_ms)],['首次通过率',wfPercent(m.first_pass_rate),'有验收证据 '+wfNum(m.first_pass_samples)+' 项'],['返工次数',wfNum(m.rework_count),'可追溯样本 '+wfNum(m.rework_samples)+' 项']];
 for(const [name,value,note] of values){const c=elt('article','workflow-kpi');c.append(elt('span','workflow-kpi-name',name),elt('strong','workflow-kpi-value',value),elt('p','workflow-meta',note));k.append(c);}s.append(k,elt('p','workflow-meta','耗时为首次确认工作至实际完成的时间跨度，含等待，不等同 GPU/CPU 或计费时间。缺失验收证据显示未知，不把沉默当作通过。'));
 const rows=wfArray(m.by_role),table=elt('div','workflow-data-list');
 for(const r of rows){const row=elt('article','workflow-data-row');row.append(elt('strong',null,wfRole(r.role_key)),elt('span',null,'完成 '+wfNum(r.completed_count)+' / '+wfNum(r.work_count)),elt('span',null,'平均 '+wfDuration(r.average_duration_ms)+'（'+wfNum(r.duration_samples)+'）'),elt('span',null,'首次 '+wfPercent(r.first_pass_rate)+'（'+wfNum(r.first_pass_samples)+'）'),elt('span',null,'返工 '+wfNum(r.rework_count)+'（'+wfNum(r.rework_samples)+'）'));table.append(row);}
 if(rows.length)s.append(elt('h3','workflow-subhead','角色记录'),table);
 const configs=wfArray(m.execution_configs);if(configs.length){const list=elt('div','workflow-stack');for(const c of configs){const row=elt('div','workflow-line');row.append(elt('span',null,wfModel(c)),elt('span','workflow-meta',wfNum(c.count)+' 项'));list.append(row);}s.append(elt('h3','workflow-subhead','已核验执行配置'),list);}
 else s.append(textNotice('暂无可核验的模型与思考强度统计。'));if(m.truncated)s.append(textNotice('统计仅覆盖接口返回的样本，尚未读取完整历史。'));root.append(s);
}
function renderWorkflowProjects(root){
 const picker=wfPanel('项目清单');root.append(picker);
 let projects=wfArray(wf.summary?.projects);
 if(data.task_project_contract===1){
 const categories=STARK_PROJECTS;
 const groups=elt('select','wf-project-select');groups.setAttribute('aria-label','项目类别');
 for(const [id,title] of categories){const o=elt('option',null,title);o.value=id;groups.append(o)}
 const defaultGroup=getTask(wf.mapSelection)?.project_id??categories[0][0];groups.value=wf.mapCategory??defaultGroup;
 groups.addEventListener('change',()=>{wf.mapCategory=groups.value;wf.mapSelection=null;wf.mapDepth=12;wfRedraw()});picker.append(groups);
 projects=projects.filter(p=>getTask(p.task_id)?.project_id===groups.value);
 }
 if(!wf.summary||wf.summaryError)picker.append(wfUnavailable(wf.summary,wf.summaryError,'项目清单'));
 if(!projects.length){if(wf.summary)picker.append(textNotice('暂无可核验项目。'));return}
 const selected=projects.find(p=>p.task_id===wf.mapSelection)||projects[0];wf.mapSelection=selected.task_id;
 const select=elt('select','wf-project-select');select.setAttribute('aria-label',data.task_project_contract===1?'选择任务':'选择项目');select.dataset.focusKey='workflow-select-project';
 for(const p of projects){const o=elt('option',null,wfProjectTitle(p.task_id));o.value=p.task_id;o.selected=p===selected;select.append(o)}
 select.addEventListener('change',()=>{wf.mapSelection=select.value;wf.mapDepth=12;wfRedraw()});
 const bar=elt('div','workflow-line');bar.append(select,elt('span','workflow-meta','已读取 '+projects.length+' 个任务'+(wf.summary.truncated?' · 部分记录':'')));picker.append(bar);
 const id=selected.task_id,panel=wfPanel(wfProjectTitle(id)),slot=wfProjectSlot(id);panel.classList.add('wf-map-panel');root.append(panel);
 if(getTask(id))panel.append(action('查看完整项目记录',()=>choose(id),'section-link wf-map-origin','wf-map-project:'+id));
 if(!slot.data||slot.error)panel.append(wfUnavailable(slot.data,slot.error,'所选项目分工'));
 if(slot.error){const b=action('重新读取',()=>{if(!slot.busy)loadWorkflowProject(id)},'btn','wf-map-retry:'+id);b.disabled=slot.busy;panel.append(b)}
 if(slot.data?.project?.task_id===id){
  const rows=[],seen=new Set();const add=(w,r)=>{if(!w||w.task_id!==id||!w.work_id||seen.has(w.work_id))return;seen.add(w.work_id);rows.push({w,r})};
  for(const r of wfArray(slot.data.rounds))for(const w of wfArray(r.packages))if(w.round_id===r.round_id)add(w,r);
  for(const w of wfArray(slot.data.unassigned_works))if(!w.round_id)add(w,null);
  rows.sort((a,b)=>(Date.parse(b.w.observed_at)||0)-(Date.parse(a.w.observed_at)||0));
  const historical=x=>['complete','cancelled'].includes(x.w.ledger_state||x.w.state),live=rows.filter(x=>!historical(x)),hist=rows.filter(historical);
  const partial=slot.data.truncated?' · 仅已读取部分':'';
  const caption=elt('p','workflow-meta','当前 '+live.length+' 项 · 历史 '+hist.length+' 项'+partial);panel.append(caption);
  const stale=slot.error||['failed','offline'].includes(connection);
  const display=x=>stale&&['working','waiting'].includes(x.state)?'unknown':wfWorkDisplayState(x);
  const row=({w,r})=>{
   const detail=dividerDetail('map:'+id+':'+w.work_id,'',false,'wf-map-work'),sum=detail.firstChild;
   const title=elt('strong','wf-map-title',wfText(w.title,'未命名工作项'));sum.replaceChildren(title,elt('span','wf-map-owner',wfRole(w.role_key)),wfStatus(display(w)),icon('expand','disclose'));
   const body=elt('div','wf-map-detail');body.append(elt('p','workflow-summary',wfText(w.summary,'暂无工作说明。')));
   const assigned=w.assigned_config_verified===true?wfConfigValue(w.assigned_model_name,w.assigned_reasoning_effort):'—',actual=w.execution_config_verified===true?wfConfigValue(w.model_name,w.reasoning_effort):'—';
   body.append(elt('p','workflow-meta','分派配置：'+assigned+' ｜ '+(w.configuration_scope==='last_verified'?'最后核验：':'实际核验：')+actual),elt('p','workflow-meta',(r?wfText(r.title,'未命名轮次'):'未归入轮次')+' · 更新 '+(w.observed_at?fmtStamp(w.observed_at):'—')));
   if(w.dependency)body.append(elt('p','workflow-meta',(w.dependency.state==='waiting'&&w.dependency.is_current!==false&&display(w)==='waiting'?'已登记等待：':'依赖记录：')+wfText(w.dependency.summary,'说明未知')));
   for(const q of wfArray(w.qa))body.append(elt('p','workflow-meta','验收：'+wfRole(q.reviewer_role_key)+' · '+wfState(q.result)+' · '+wfText(q.summary,'—')));
   if(getTask(id))body.append(action('查看原记录',()=>wfOpsOpen(w),'section-link','wf-map-open:'+w.work_id));detail.append(body);return detail;
  };
  const cap=wf.mapDepth||12,tree=elt('div','wf-map-tree');tree.setAttribute('aria-label','所选项目工作分工');
  for(const item of live.slice(0,cap))tree.append(row(item));
  if(!live.length)tree.append(textNotice(stale?'没有可核验的当前分工。':'尚无已登记的当前分工。'));panel.append(tree);
  if(hist.length){const h=dividerDetail('map-history:'+id,'历史工作 · '+hist.length+' 项',false,'wf-map-history'),ls=elt('div','wf-map-tree');for(const item of hist.slice(0,cap))ls.append(row(item));h.append(ls);panel.append(h);}
  if(Math.max(live.length,hist.length)>cap)panel.append(action('显示更多已读取工作',()=>{wf.mapDepth=cap+24;wfRedraw()},'section-link','wf-map-more:'+id));
  if(getTask(id)&&slot.data.rounds.length)panel.append(action('查看项目轮次与交付',()=>choose(id),'section-link','wf-map-rounds:'+id));
  clearTimeout(wf.mapExpiry);
  const now=Date.now(),ends=live.map(({w})=>Date.parse(w.valid_until)).filter(t=>Number.isFinite(t)&&t>now);
  if(ends.length)wf.mapExpiry=setTimeout(()=>{if(viewName()==='projects'&&id===wf.mapSelection&&!document.hidden&&!workspaceAuthDenied)wfRedraw()},Math.max(100,Math.min(2147483000,Math.min(...ends)-now+20)));
 }
 // Retain real, optional delivery gate and aggregate statistics without
 // placing unscoped work or a role leaderboard above the selected project.
 const gate=dividerDetail('map-gates:'+id,'本项目交付准备核验',false,'wf-map-fold');
 const loadGate=()=>{if(gate.open&&wf.mapSelection===id){if(!gate.querySelector('.wf-map-fold-body'))wfRedraw();else loadWorkflowOperations('rounds')}};
 gate.addEventListener('toggle',loadGate);if(gate.open){const b=elt('div','wf-map-fold-body');wfOpsChecklist(b,id);gate.append(b);queueMicrotask(loadGate)}
 root.append(gate);
 const metrics=dividerDetail('map-global-metrics','全部项目统计',false,'wf-map-fold');if(metrics.open){const b=elt('div','wf-map-fold-body');if(wf.metrics)renderWorkflowMetrics(b,wf.metrics);else b.append(wfUnavailable(null,wf.metricsError,'全部项目统计'));metrics.append(b)}
 metrics.addEventListener('toggle',()=>{if(metrics.open&&!metrics.querySelector('.wf-map-fold-body'))wfRedraw()});root.append(metrics);
}
function renderWorkflowOverviewLink(root){const p=root.querySelector('.progress-overview');if(!p)return;const b=action('项目协作与效率',()=>choose('projects'),'btn','overview-projects');const heading=p.querySelector('.progress-welcome');heading?.append(b);}
function wfPackage(x){
 const card=elt('article','workflow-package');card.dataset.opsWorkId=x.work_id;const line=elt('div','workflow-line');line.append(elt('strong',null,wfText(x.title,'未命名工作包')),wfStatus(wfWorkDisplayState(x)));card.append(line,elt('p','workflow-meta',wfRole(x.role_key)+' · '+(x.configuration_scope==='last_verified'?'最后核验 ':x.configuration_scope==='current'?'':'')+wfModel(x)),elt('p','workflow-summary',wfText(x.summary,'暂无工作摘要。')));
 const dates=elt('div','workflow-line workflow-meta');dates.append(elt('span',null,'开始 '+(x.started_at?fmt(x.started_at):'未确认')),elt('span',null,'更新 '+(x.observed_at?fmt(x.observed_at):'未确认')));card.append(dates);
 if(x.dependency){const dep=elt('div','workflow-dependency');dep.append(elt('strong',null,(x.dependency.is_current!==false&&x.dependency.state==='waiting'?'等待依赖':'依赖记录')+' · '+wfState(x.dependency.state)),elt('p',null,wfText(x.dependency.summary,'依赖已登记，说明待补充。')));card.append(dep);}else if(x.state==='waiting')card.append(elt('p','workflow-meta','正在等待，具体依赖尚未登记。'));
 const qa=wfArray(x.qa);if(qa.length){const d=dividerDetail('workflow-qa:'+x.work_id,'独立验收 · '+qa.length+' 项',true,'workflow-qa');for(const q of qa){const r=elt('div','workflow-qa-row');r.append(elt('strong',null,wfRole(q.reviewer_role_key)+' · '+wfState(q.result)),wfTime(q.observed_at),elt('p',null,wfText(q.summary)));d.append(r);}card.append(d);}else card.append(elt('p','workflow-meta','独立验收尚无已核验证据。'));
 return card;
}
function wfAttachment(a){const row=elt('div','workflow-attachment');row.append(icon('file'),elt('span',null,wfText(a.name,'附件')),elt('span','workflow-meta',Number.isFinite(a.size_bytes)?Math.round(a.size_bytes/1024)+' KB':'大小未知'));const url=safeLink(a.verified_url);if(url)row.append(materialLink(url,'打开'));else row.append(elt('span','workflow-meta','已送达 · 暂无可核验链接'));return row;}
function wfDelivery(r,key){
 const reportId=typeof r.report_id==='string'?r.report_id:null,id=r.artifact_id||reportId,kind=({candidate:'候选成果',evidence:'验收证据',final:'正式交付',delivery:'正式交付'})[r.kind]||(reportId?'正式交付':'实际成果');
 const d=dividerDetail('workflow-delivery:'+key+':'+id,'',false,'workflow-delivery');const summary=d.firstChild;
 const head=elt('span','workflow-delivery-head');head.append(elt('strong',null,wfText(r.title,'已登记成果')),elt('span','workflow-meta',kind+' · '+wfRole(r.role_key)+' · '+(r.delivered_at?fmt(r.delivered_at):'时间未知')+(r.task_id?' · '+wfProjectTitle(r.task_id):'')));summary.replaceChildren(head,wfStatus(r.state||(reportId?'delivered':'unknown')),icon('expand','disclose'));
 const body=elt('div','workflow-delivery-body');body.append(elt('p','workflow-summary',wfText(r.summary,reportId?'已核验送达记录。':'已登记成果记录。')));const sourceChat=conditionChatURL(r.source_chat_url);if(sourceChat)body.append(materialLink(sourceChat,'打开原交付消息'));const fileLink=safeLink(r.verified_url||r.link);if(fileLink)body.append(materialLink(fileLink,'打开相关材料'));
 const attachments=wfArray(r.attachments);if(attachments.length){body.append(elt('h4',null,'相关附件'));for(const a of attachments)body.append(wfAttachment(a));}
 if(reportId&&wf.reportDetail.has(reportId)){const report=wf.reportDetail.get(r.report_id);body.append(elt('h4',null,'已送达原文'),elt('p','workflow-report-body',report.body));}
 else if(reportId&&wf.reportBusy.has(reportId))body.append(textNotice('正在读取已送达原文…'));
 else if(reportId)body.append(action(wf.reportError.has(r.report_id)?'重试读取原文':'查看已送达原文',()=>{readWorkflowReport(r.report_id);wfRedraw();},'btn','workflow-report:'+key+':'+r.report_id));
 if(r.task_id&&getTask(r.task_id)&&viewName()!==r.task_id)body.append(action('查看原项目',()=>choose(r.task_id),'section-link','workflow-delivery-task:'+id));
 d.append(body);return d;
}
function renderWorkflowTask(root,t){
 const slot=wfProjectSlot(t.id),s=wfPanel('项目轮次与协作','blue');s.classList.add('detail-card');
 if(!slot.data){s.append(wfUnavailable(null,slot.error,'项目详情'));root.children[1]?.after(s);return;}
 if(slot.error)s.append(wfUnavailable(slot.data,true,'项目详情'));
 const d=slot.data,p=d.project;s.append(elt('p','workflow-meta','项目负责人 '+wfRole(p.owner_role_key)+' · '+wfCurrentParticipantText(t)));
 const projectRounds=wfArray(d.rounds);if(!projectRounds.length)s.append(textNotice('历史任务尚无明确登记的轮次。原任务和历史记录完整保留。'));
 const oldStates=new Set(['closed','cancelled']);for(const [heading,rounds] of [['未结项轮次',projectRounds.filter(r=>!oldStates.has(r.state))],['历史轮次',projectRounds.filter(r=>oldStates.has(r.state))]]){
  if(!rounds.length)continue;s.append(elt('h3','workflow-subhead',heading));
  for(const r of rounds){const card=dividerDetail('workflow-round:'+r.round_id,wfText(r.title,'已登记需求轮次'),!oldStates.has(r.state),'workflow-round');card.dataset.opsRoundId=r.round_id;card.firstChild.append(wfRoundStatus(r));const b=elt('div','workflow-round-body');b.append(elt('p','workflow-meta','负责人 '+wfRole(r.owner_role_key)+' · 开始 '+(r.opened_at?fmt(r.opened_at):'未知')+(r.closed_at?' · 结束 '+fmt(r.closed_at):'')),elt('p','workflow-summary',wfText(r.summary,'暂无轮次摘要。')));
   const packs=wfArray(r.packages);if(wfArray(r.participant_roles).length)b.append(elt('p','workflow-meta','已登记参与 '+r.participant_roles.map(wfRole).join('、')));b.append(elt('h4',null,'工作包'));if(!packs.length)b.append(textNotice('暂无已归入本轮的工作包。'));for(const x of packs)b.append(wfPackage(x));
   const deliveries=wfArray(r.deliveries);if(deliveries.length){b.append(elt('h4',null,'正式交付'));for(const x of deliveries)b.append(wfDelivery(x,r.round_id));}card.append(b);s.append(card);
  }
 }
 const unassigned=wfArray(d.unassigned_works),unassignedCurrent=unassigned.filter(x=>!['complete','cancelled'].includes(x.ledger_state||x.state)),unassignedPast=unassigned.filter(x=>['complete','cancelled'].includes(x.ledger_state||x.state));for(const [label,list,open] of [['尚未归入轮次的当前分工',unassignedCurrent,true],['尚未归入轮次的历史分工',unassignedPast,false]])if(list.length){const detail=dividerDetail('workflow-unassigned:'+t.id+':'+open,label+' · '+list.length+' 项',open,'workflow-round');for(const x of list)detail.append(wfPackage(x));s.append(detail);}if(d.truncated)s.append(textNotice('当前接口仅返回部分已登记记录；原历史记录未删除。'));
 // Keep original detail sections and event pagination intact.
 const insert=root.children[1];if(insert)insert.after(s);else root.append(s);
 const reports=wfArray(d.deliveries);if(reports.length){const panel=wfPanel('已送达汇报与附件','mint');panel.classList.add('detail-card');for(const x of reports)panel.append(wfDelivery(x,'task:'+t.id));if(d.delivery_next_cursor)panel.append(action('查看所有交付记录',()=>choose('delivery'),'section-link','workflow-task-deliveries:'+t.id));root.insertBefore(panel,$('task-history')||null);}
 const approvals=wfArray(d.approvals);if(approvals.length){const panel=wfPanel('审批执行追踪','peach');for(const a of approvals)panel.append(wfApproval(a));root.insertBefore(panel,$('task-history')||null);}
 if(typeof focusWorkflowOperation==='function')focusWorkflowOperation(root,t.id);
}
function renderWorkflowDelivery(root){
 const s=wfPanel('交付中心','mint'),d=wf.deliveries;
 if(!d.loaded||d.error)s.append(wfUnavailable(d.loaded,d.error,'正式汇报与附件'));
 if(d.loaded&&!d.items.length)s.append(textNotice('暂无已核验送达汇报。'));
 for(const r of d.items)s.append(wfDelivery(r,'global'));const reportIds=new Set(d.items.map(r=>r.report_id)),artifacts=wfArray(d.artifacts).filter(a=>!a.report_id||!reportIds.has(a.report_id));if(artifacts.length){s.append(elt('h3','workflow-subhead','候选成果与验收证据'));for(const a of artifacts)s.append(wfDelivery(a,'artifact'));}
 if(d.cursor){const b=action('加载更多已送达汇报',()=>{loadWorkflowDeliveries(true);wfRedraw()},'btn','workflow-more-deliveries');b.disabled=d.busy;s.append(b);}
 root.prepend(s);
}
function wfApproval(a){
 const card=elt('article','workflow-approval'),line=elt('div','workflow-line');line.append(elt('strong',null,wfText(a.title,'已登记审批')),wfStatus(a.execution_status));card.append(line,elt('p','workflow-meta','决定 '+wfState(a.decision_status)+' · '+(a.decided_at?fmt(a.decided_at):'尚未决定')));
 if(a.execution_at)card.append(elt('p','workflow-meta','执行更新 '+fmt(a.execution_at)));
 if(a.summary)card.append(elt('p','workflow-summary',a.summary));
 if(a.task_id&&getTask(a.task_id)&&viewName()!==a.task_id)card.append(action('查看项目记录',()=>choose(a.task_id),'section-link','workflow-approval:'+a.review_id));
 return card;
}
function renderWorkflowExecution(root){
 const s=wfPanel('审批执行追踪','peach');s.append(elt('p','workflow-meta','确认决定后，执行进度需由真实任务证据单独更新。'));
 if(!wf.summary||wf.summaryError)s.append(wfUnavailable(wf.summary,wf.summaryError,'审批执行状态'));
 const approvals=wfArray(wf.summary?.approvals).filter(a=>a.decision_status!=='pending');
 if(wf.summary&&!approvals.length)s.append(textNotice('暂无已决定的正式审批执行记录。'));for(const a of approvals)s.append(wfApproval(a));
 const processed=root.querySelector('.processed');if(processed)root.insertBefore(s,processed);else root.append(s);
}



/* Local receipt/owner-review source, intentionally separate from legacy
   ChatGPT delivered-report and approval projections. No legacy ACK, message
   identity, browser storage, model calls or automatic decision retries. */
const localReceiptHash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const localReceiptID=x=>agentRequestUUID(x);
const localReceiptTime=x=>taskChatISO(x)&&new Date(x).toISOString()===x;
const localReceiptText=(x,n)=>typeof x==='string'&&!!x.trim()&&new TextEncoder().encode(x).length<=n&&!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(x)&&!/[\uD800-\uDFFF]/u.test(x);
const localReceiptOptional=(x,check)=>x===null||check(x);
const localReceiptPositive=x=>Number.isSafeInteger(x)&&x>0;
const localReceiptReviewStates=Object.freeze({pending:'待确认',approved:'已确认',rejected:'需要修改',expired:'已过期'});
function localReportValid(r,full=false){
 return !!r&&r.source_kind==='local_agent_receipt'&&r.source_channel==='local'&&r.source_message_id===null&&r.section_key==='whole'&&r.assignment_state==='assigned'&&r.attachments_count===0&&r.viewed_at===null&&localReceiptHash(r.id)&&localReceiptPositive(r.sequence)&&localReceiptID(r.request_id)&&agentRequestTask(r.task_id)&&localReceiptID(r.work_id)&&STARK_CHAT_NAMES.has(r.role_key)&&localReceiptID(r.evidence_receipt_id)&&localReceiptHash(r.lineage_id)&&localReceiptPositive(r.revision)&&localReceiptOptional(r.previous_review_id,localReceiptHash)&&(r.revision===1?r.previous_review_id===null:r.previous_review_id!==null)&&localReceiptHash(r.content_hash)&&localReceiptText(r.title,512)&&localReceiptText(r.summary,1800)&&localReceiptTime(r.stored_at)&&r.verified_at===r.stored_at&&r.delivered_at===r.stored_at&&(!full||localReceiptText(r.body,32768)&&Array.isArray(r.attachments)&&r.attachments.length===0);
}
function localReviewValid(r){
 if(!r||r.source_kind!=='local_agent_review'||r.source_channel!=='local'||r.source_message_id!==null||r.decision_source_id!==null||r.requires_native_approval!==false||!localReceiptHash(r.id)||!localReceiptPositive(r.sequence)||!localReceiptID(r.source_request_id)||!agentRequestTask(r.task_id)||!localReceiptID(r.work_id)||!STARK_CHAT_NAMES.has(r.role_key)||!localReceiptHash(r.report_id)||!localReceiptHash(r.content_hash)||!localReceiptPositive(r.revision)||!localReceiptHash(r.lineage_id)||!localReceiptOptional(r.previous_review_id,localReceiptHash)||(r.revision===1?r.previous_review_id!==null:r.previous_review_id===null)||!localReceiptText(r.title,512)||!localReceiptText(r.decision,1800)||!localReceiptText(r.scope,2500)||!localReceiptTime(r.requested_at)||!localReceiptOptional(r.expires_at,localReceiptTime)||r.verified_at!==r.requested_at||r.stored_at!==r.requested_at||!localReceiptHash(r.request_hash)||!Object.hasOwn(localReceiptReviewStates,r.status)||typeof r.can_decide!=='boolean')return false;
 const terminal=r.status==='approved'||r.status==='rejected';
 return terminal?!r.can_decide&&r.decision_source==='site_owner'&&localReceiptHash(r.receipt_id)&&localReceiptTime(r.decided_at)&&r.decision_verified_at===r.decided_at&&localReceiptOptional(r.feedback,x=>localReceiptText(x,2500)):
  r.receipt_id===null&&r.decision_source===null&&r.decided_at===null&&r.decision_verified_at===null&&r.feedback===null&&(r.status==='pending'||!r.can_decide);
}
function localReceiptPage(out,kind,cursor,limit){
 const rows=kind==='report'?out?.reports:out?.requests,valid=kind==='report'?localReportValid:localReviewValid;
 if(!Array.isArray(rows)||rows.length>limit||rows.some(x=>!valid(x))||new Set(rows.map(x=>x.id)).size!==rows.length||rows.some((x,i)=>i>0&&rows[i-1].sequence<=x.sequence||cursor!=null&&x.sequence>=cursor)||
   !localReceiptOptional(out.next_cursor,localReceiptPositive)||out.next_cursor!=null&&(!rows.length||out.next_cursor!==rows.at(-1).sequence))throw Error('invalid local receipt page');
 if(kind==='review'&&out.total_count!==undefined&&(!Number.isSafeInteger(out.total_count)||out.total_count<rows.length))throw Error('invalid local review count');
 return {rows,cursor:out.next_cursor,total:kind==='review'&&Number.isSafeInteger(out.total_count)?out.total_count:out.next_cursor===null&&cursor==null?rows.length:null};
}
function localReportMatchesReview(report,review){
 return localReportValid(report,true)&&localReviewValid(review)&&report.id===review.report_id&&report.content_hash===review.content_hash&&report.revision===review.revision&&report.request_id===review.source_request_id&&report.task_id===review.task_id&&report.work_id===review.work_id&&report.role_key===review.role_key&&report.lineage_id===review.lineage_id&&report.previous_review_id===review.previous_review_id;
}
function localSameReview(a,b){return localReviewValid(a)&&localReviewValid(b)&&a.id===b.id&&a.request_hash===b.request_hash&&a.revision===b.revision&&a.report_id===b.report_id&&a.content_hash===b.content_hash&&a.source_request_id===b.source_request_id&&a.task_id===b.task_id&&a.work_id===b.work_id&&a.role_key===b.role_key;}
function localDecisionReceipt(r,review,decision,feedback){
 return localSameReview(r,review)&&r.status===(decision==='approve'?'approved':'rejected')&&r.feedback===(feedback||null)&&localReceiptHash(r.receipt_id)&&localReceiptTime(r.decided_at);
}
const localFeedSlot=()=>({rows:[],cursor:null,total:null,at:0,loaded:false,error:false,promise:null});
const localReceiptUI={reports:localFeedSlot(),reviews:localFeedSlot(),pending:localFeedSlot(),filter:'pending',generation:0,dialog:null,detail:null};
function localReceiptSlot(kind){return kind==='report'?localReceiptUI.reports:localReceiptUI.reviews;}
function clearLocalReceiptUI(){
 localReceiptUI.generation++;localReceiptUI.reports=localFeedSlot();localReceiptUI.reviews=localFeedSlot();localReceiptUI.pending=localFeedSlot();localReceiptUI.filter='pending';closeLocalReceiptDialog(true);
}
function localReceiptPagePath(kind){return '/api/local/request-'+(kind==='report'?'reports':'reviews');}
function localReceiptRerender(kind){
 if(!workspaceAuthDenied&&!document.hidden&&((kind==='report'&&viewName()==='delivery')||(kind==='review'&&viewName()==='waiting')))wfRedraw();
}
async function readLocalReceipts(kind,more=false,{manual=false}={}){
 if(workspaceAuthDenied||!workspaceVisible())return false;
 const slot=localReceiptSlot(kind),epoch=localReceiptUI.generation,filter=localReceiptUI.filter,cursor=more?slot.cursor:null;
 if(slot.promise)return slot.promise;if(more&&!cursor)return false;
 slot.at=Date.now();
 slot.promise=(async()=>{
  try{
   const params=new URLSearchParams({limit:'30'});if(kind==='review')params.set('status',filter);if(cursor!=null)params.set('cursor',String(cursor));
   const page=localReceiptPage(await jsonRequest(localReceiptPagePath(kind)+'?'+params),kind,cursor,30);
   if(epoch!==localReceiptUI.generation||localReceiptSlot(kind)!==slot||workspaceAuthDenied||kind==='review'&&filter!==localReceiptUI.filter)return false;
   let rows=page.rows;
   if(more){const byId=new Map(slot.rows.map(x=>[x.id,x]));for(const x of rows)byId.set(x.id,x);rows=[...byId.values()].sort((a,b)=>b.sequence-a.sequence);}
   const changed=JSON.stringify(slot.rows)!==JSON.stringify(rows)||slot.cursor!==page.cursor||slot.total!==page.total||slot.error||!slot.loaded;
   slot.rows=rows;slot.cursor=page.cursor;slot.total=page.total;slot.loaded=true;slot.error=false;
   if(changed)localReceiptRerender(kind);return true;
  }catch{
   if(epoch===localReceiptUI.generation&&localReceiptSlot(kind)===slot&&!workspaceAuthDenied){slot.error=true;localReceiptRerender(kind);}return false;
  }finally{
   if(epoch===localReceiptUI.generation&&localReceiptSlot(kind)===slot){slot.promise=null;localReceiptRerender(kind);}
  }
 })();return slot.promise;
}
async function readLocalPending(){
 if(workspaceAuthDenied||!workspaceVisible())return false;
 const slot=localReceiptUI.pending,epoch=localReceiptUI.generation;if(slot.promise)return slot.promise;
 slot.at=Date.now();
 slot.promise=(async()=>{
  try{
   const page=localReceiptPage(await jsonRequest('/api/local/request-reviews?limit=1&status=pending'),'review',null,1);
   if(epoch!==localReceiptUI.generation||localReceiptUI.pending!==slot||workspaceAuthDenied)return false;
   slot.total=page.total;slot.rows=page.rows;slot.cursor=page.cursor;slot.loaded=true;slot.error=false;return true;
  }catch{if(epoch===localReceiptUI.generation&&localReceiptUI.pending===slot){slot.error=true;}return false;}
  finally{if(epoch===localReceiptUI.generation&&localReceiptUI.pending===slot){slot.promise=null;refreshStatus();}}
 })();return slot.promise;
}
function localPendingLabel(){
 const p=localReceiptUI.pending;
 if(!p.loaded||p.error||Date.now()-p.at>45000)return '本机确认待核验';
 return p.total!==null?'本机确认 '+p.total+' 项':p.rows.length?'本机确认 ≥'+p.rows.length+' 项':'本机确认 0 项';
}
function ensureLocalReceipts(){
 if(!workspaceVisible()||workspaceAuthDenied)return;
 const v=viewName(),now=Date.now();
 if(!localReceiptUI.pending.promise&&now-localReceiptUI.pending.at>15000)void readLocalPending();
 // Keep paginated older pages intact while reading; a deliberate refresh
 // resets the independent source to latest. Normal first page refresh is automatic read only.
 const kind=v==='delivery'?'report':v==='waiting'?'review':null;if(!kind)return;
 const slot=localReceiptSlot(kind);if(!slot.promise&&now-slot.at>15000&&slot.rows.length<=30)void readLocalReceipts(kind);
}
function localReceiptSourceLine(r,review=false){
 return '本机'+(review?'审批':'代理回执')+' · '+(STARK_CHAT_NAMES.get(r.role_key)||'角色待核验')+' · 第 '+r.revision+' 版 · '+fmt(review?r.requested_at:r.stored_at);
}
function localReportCard(r){
 const d=elt('article','workflow-delivery local-receipt-card'),head=elt('div','workflow-line');d.dataset.localReport=r.id;
 head.append(elt('strong',null,r.title),elt('span','workflow-badge','第 '+r.revision+' 版'));d.append(head,elt('p','workflow-meta',localReceiptSourceLine(r)),elt('p','workflow-summary',r.summary));
 const footer=elt('div','local-receipt-actions');footer.append(action('查看完整回执',e=>{if(e.isTrusted)void openLocalReceipt('report',r)},'btn','local-report:'+r.id));
 if(getTask(r.task_id))footer.append(action('查看任务',()=>choose(r.task_id),'section-link','local-report-task:'+r.id));d.append(footer);return d;
}
function localReviewCard(r){
 const d=elt('article','workflow-approval local-receipt-card');d.dataset.localReview=r.id;
 const head=elt('div','workflow-line'),badge=elt('span','workflow-badge',localReceiptReviewStates[r.status]);badge.dataset.state=r.status;head.append(elt('strong',null,r.title),badge);d.append(head,elt('p','workflow-meta',localReceiptSourceLine(r,true)),elt('p','workflow-summary',r.decision));
 if(r.status==='pending'&&r.expires_at)d.append(elt('p','workflow-meta','截止 '+fmt(r.expires_at)));
 if(r.receipt_id){d.append(elt('p','workflow-meta','本机用户决定 · '+fmt(r.decided_at)));if(r.feedback)d.append(elt('p','workflow-summary',r.feedback));}
 const footer=elt('div','local-receipt-actions');footer.append(action('查看报告与范围',e=>{if(e.isTrusted)void openLocalReceipt('review',r)},'btn','local-review:'+r.id));
 if(r.status==='pending'&&r.can_decide&&!localReceiptUI.reviews.error&&Date.now()-localReceiptUI.reviews.at<45000){
  footer.append(action('核对后确认',e=>{if(e.isTrusted)void openLocalReceipt('review',r,'approve')},'btn confirm','local-approve:'+r.id),action('需要修改',e=>{if(e.isTrusted)void openLocalReceipt('review',r,'reject')},'btn','local-reject:'+r.id));
 }else if(r.status==='pending')d.append(elt('p','workflow-meta','暂不可决定，请刷新核验。'));
 d.append(footer);return d;
}
function renderLocalReceiptSection(root,kind){
 const slot=localReceiptSlot(kind),review=kind==='review',s=wfPanel(review?'本机报告审批':'本机代理交付',review?'peach':'mint');
 s.dataset.localReceiptSection=kind;
 if(review){
  const tools=elt('div','local-receipt-tools');const filter=chatFormSelect('本机审批状态');
  for(const [k,n] of [['pending','待确认'],['all','全部记录'],['approved','已确认'],['rejected','需要修改'],['expired','已过期']])filter.append(optionForActivity(k,n,localReceiptUI.filter===k));
  filter.addEventListener('change',()=>{localReceiptUI.filter=filter.value;localReceiptUI.reviews=localFeedSlot();localReceiptRerender('review');void readLocalReceipts('review');});
  tools.append(filter);s.append(tools);
 }
 const refresh=action('重新读取',e=>{if(e.isTrusted){if(review)void readLocalPending();void readLocalReceipts(kind);}},'btn','local-refresh:'+kind);refresh.disabled=!!slot.promise;s.firstChild.append(refresh);
 if(slot.error)s.append(textNotice(slot.loaded?'暂未成功更新，显示上次核验的本机记录。':'本机记录暂不可用，请重新读取。'));
 else if(!slot.loaded)s.append(textNotice('正在读取本机记录…'));
 else if(!slot.rows.length)s.append(textNotice(review?'暂无符合筛选的本机审批。':'暂无本机代理交付。'));
 for(const r of slot.rows)s.append(review?localReviewCard(r):localReportCard(r));
 if(slot.cursor!==null){const more=action('加载更多本机记录',e=>{if(e.isTrusted)void readLocalReceipts(kind,true)},'btn','local-more:'+kind);more.disabled=!!slot.promise;s.append(more);}
 root.prepend(s);
}
function makeLocalReceiptDialog(){
 const dia=elt('dialog','local-receipt-dialog');dia.id='dawLocalReceiptDialog';dia.setAttribute('aria-labelledby','dawLocalReceiptTitle');
 const title=elt('h2');title.id='dawLocalReceiptTitle';const body=elt('div','local-receipt-detail'),feedbackField=elt('label','local-receipt-feedback'),feedback=elt('textarea');feedback.maxLength=2500;feedback.rows=3;feedback.setAttribute('aria-label','修改意见（选填）');feedbackField.append(elt('span',null,'修改意见（选填）'),feedback);
 const note=elt('p','local-receipt-note');note.setAttribute('role','status');
 const close=action('关闭',e=>{if(e.isTrusted)closeLocalReceiptDialog()},'btn'),submit=action('确认该决定',e=>{if(e.isTrusted)void submitLocalDecision()},'btn confirm');
 const buttons=elt('div','review-actions');buttons.append(close,submit);dia.append(title,body,feedbackField,note,buttons);dia.addEventListener('cancel',e=>{e.preventDefault();closeLocalReceiptDialog();});
 document.body.append(dia);return {dia,title,body,feedbackField,feedback,note,close,submit};
}
function closeLocalReceiptDialog(force=false){
 const marker=localReceiptUI.detail;if(marker?.busy&&!force)return;
 localReceiptUI.detail=null;const u=localReceiptUI.dialog;if(!u)return;
 u.body.replaceChildren();u.feedback.value='';u.note.textContent='';u.submit.disabled=true;u.close.disabled=false;if(u.dia.open)u.dia.close();
}
function currentLocalDetail(d){return !!d&&localReceiptUI.detail===d&&d.epoch===localReceiptUI.generation&&!workspaceAuthDenied&&localReceiptUI.dialog?.dia.open;}
function localReportDetail(u,r){
 const metadata=elt('details','local-receipt-proof');metadata.append(elt('summary',null,'查看回执证据标识'),elt('p',null,'工作 '+r.work_id+'\n执行回执 '+r.evidence_receipt_id+'\n报告内容 '+r.content_hash));
 if(r.previous_review_id)metadata.append(elt('p',null,'此前审批 '+r.previous_review_id));
 u.body.append(elt('h3',null,r.title),elt('p','workflow-meta',localReceiptSourceLine(r)),elt('p','workflow-summary',r.summary),elt('h3',null,'完整报告'),elt('p','local-receipt-body-text',r.body),metadata);
}
async function openLocalReceipt(kind,captured,choice=null){
 if(workspaceAuthDenied||localReceiptUI.detail?.busy)return;
 closeLocalReceiptDialog();const u=localReceiptUI.dialog??(localReceiptUI.dialog=makeLocalReceiptDialog()),d={kind,choice,captured,epoch:localReceiptUI.generation,busy:false,review:null,report:null};
 localReceiptUI.detail=d;u.title.textContent=choice==='approve'?'核对本机报告并确认':choice==='reject'?'核对本机报告并退回':kind==='report'?'本机代理交付':'本机报告审批';u.note.textContent='正在核对实际回执…';u.feedbackField.hidden=choice!=='reject';u.submit.hidden=choice==null;u.submit.disabled=true;u.close.disabled=false;u.submit.textContent=choice==='reject'?'确认需要修改':'确认该事项';u.dia.showModal();
 try{
  if(kind==='report'){
   const r=(await jsonRequest(localReceiptPagePath(kind)+'/'+captured.id)).report;if(!currentLocalDetail(d))return;
   if(!localReportValid(r,true)||r.id!==captured.id||r.content_hash!==captured.content_hash||r.revision!==captured.revision)throw Error('report changed');
   d.report=r;u.body.replaceChildren();localReportDetail(u,r);u.note.textContent='';return;
  }
  const review=(await jsonRequest(localReceiptPagePath('review')+'/'+captured.id)).request;if(!currentLocalDetail(d))return;
  if(!localSameReview(review,captured))throw Error('review changed');
  const report=(await jsonRequest(localReceiptPagePath('report')+'/'+review.report_id)).report;if(!currentLocalDetail(d))return;
  if(!localReportMatchesReview(report,review))throw Error('report evidence mismatch');
  d.review=review;d.report=report;u.body.replaceChildren();localReportDetail(u,report);
  u.body.append(elt('h3',null,'需要的决定'),elt('p','local-receipt-body-text',review.decision),elt('h3',null,'决定范围'),elt('p','local-receipt-body-text',review.scope),elt('p','workflow-meta','当前状态：'+localReceiptReviewStates[review.status]+(review.expires_at?' · 截止 '+fmt(review.expires_at):'')));
  if(review.receipt_id){u.body.append(elt('p','workflow-meta','本机决定回执 '+review.receipt_id),elt('p','workflow-meta','决定时间 '+fmt(review.decided_at)));if(review.feedback)u.body.append(elt('p','local-receipt-body-text',review.feedback));}
  u.note.textContent=choice?'待确认本机报告':'';
  u.submit.disabled=!choice||!review.can_decide||review.status!=='pending';
  if(choice&&u.submit.disabled)u.note.textContent='此事项已经变化或不可决定。';
 }catch{if(currentLocalDetail(d))u.note.textContent='报告或审批无法核验，请关闭后重新读取。';}
}
async function submitLocalDecision(){
 const d=localReceiptUI.detail,u=localReceiptUI.dialog;
 if(!currentLocalDetail(d)||d.busy||!d.review?.can_decide||d.review.status!=='pending'||!localReportMatchesReview(d.report,d.review)||!['approve','reject'].includes(d.choice)||u.submit.disabled)return;
 const feedback=d.choice==='reject'?u.feedback.value.trim():'';
 if(feedback&&!localReceiptText(feedback,2500)){u.note.textContent='修改意见超过 2,500 字节或含无效字符。';return;}
 d.busy=true;u.submit.disabled=true;u.close.disabled=true;u.note.textContent='正在记录并核对本机决定回执…';
 const path=localReceiptPagePath('review')+'/'+d.review.id,payload={decision:d.choice,expected_request_hash:d.review.request_hash,expected_revision:d.review.revision,...(feedback?{feedback}:{})};
 let posted=null;
 try{posted=await jsonRequest(path+'/decision',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});}catch{/* Never resend; the durable same-ID GET below is authoritative. */}
 if(!currentLocalDetail(d))return;
 let actual=null;
 try{
  const r=(await jsonRequest(path)).request;if(!currentLocalDetail(d))return;
  if(!localDecisionReceipt(r,d.review,d.choice,feedback)||posted&&(posted.receipt_id!==r.receipt_id||posted.status!==r.status||posted.decided_at!==r.decided_at||!localDecisionReceipt(posted.request,d.review,d.choice,feedback)))throw Error('decision unconfirmed');
  actual=r;
 }catch{/* Preserve explicit uncertainty. */}
 if(!currentLocalDetail(d))return;
 d.busy=false;u.close.disabled=false;
 if(actual){
  d.review=actual;u.note.textContent='已核验本机'+(actual.status==='approved'?'确认':'退回')+'回执。任务执行状态独立更新。';u.feedbackField.hidden=true;u.submit.hidden=true;
  u.body.append(elt('p','workflow-meta','决定 '+fmt(actual.decided_at)+' · 回执 '+actual.receipt_id));if(actual.feedback)u.body.append(elt('p','local-receipt-body-text',actual.feedback));
 }else u.note.textContent='尚未核验本机决定回执；不会自动重试。请关闭后重新读取。';
 void readLocalPending();void readLocalReceipts('review');
}


/* TVA timeline: chronology lays out the axis; only actual returned edges
   connect branches. No inferred completion, invented nodes or sample data. */
const tvaClamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const tvaNodeID=x=>typeof x==='string'&&/^g_[a-f0-9]{64}$/.test(x);
const tvaOpaque=x=>typeof x==='string'&&/^[A-Za-z0-9_:.~-]{1,160}$/.test(x);
const tvaWord=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x);
const tvaLabel=(x,n=1024)=>typeof x==='string'&&!!x.trim()&&new TextEncoder().encode(x).length<=n&&!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(x)&&!/[\uD800-\uDFFF]/u.test(x);
const tvaCursor=x=>x===null||typeof x==='string'&&x.length>0&&x.length<=2048;
const tvaEdgeKinds=new Set(['branch','dispatch','progress','review','revision','dependency','merge','receipt']);
function tvaTaskValid(t){return !!t&&agentRequestTask(t.taskId)&&tvaLabel(t.title)&&tvaWord(t.state)&&taskChatISO(t.updatedAt);}
function tvaProjectValid(p){return !!p&&agentRequestProject(p.id)&&tvaLabel(p.label,512)&&Number.isSafeInteger(p.taskCount)&&p.taskCount>=0;}
function tvaGraphPage(g,projectId,taskId){
 if(!g||!agentWorkspace(g.workspaceId)||!tvaProjectValid(g.project)||g.project.id!==projectId||!Array.isArray(g.projects)||g.projects.length>4||g.projects.some(p=>!tvaProjectValid(p))||new Set(g.projects.map(x=>x.id)).size!==g.projects.length||!Array.isArray(g.tasks)||g.tasks.length>200||g.tasks.some(t=>!tvaTaskValid(t))||new Set(g.tasks.map(t=>t.taskId)).size!==g.tasks.length||
    (g.task!==null&&!tvaTaskValid(g.task))||taskId&&g.task?.taskId!==taskId||!tvaCursor(g.taskNextCursor)||!tvaCursor(g.nextCursor)||typeof g.partial!=='boolean'||
    !Array.isArray(g.nodes)||g.nodes.length>300||!Array.isArray(g.edges)||g.edges.length>1500||new Set(g.nodes.map(x=>x.id)).size!==g.nodes.length||new Set(g.edges.map(x=>x.id)).size!==g.edges.length)throw Error('invalid timeline projection');
 for(const n of g.nodes){
  if(!tvaNodeID(n.id)||!tvaWord(n.kind)||!['main','branch','review'].includes(n.lane)||n.branchId!==null&&!tvaOpaque(n.branchId)||n.lane!=='main'&&!n.branchId||!agentRequestTask(n.taskId)||taskId&&n.taskId!==taskId||n.requestId!==null&&!agentRequestUUID(n.requestId)||n.roleKey!==null&&!STARK_CHAT_NAMES.has(n.roleKey)||!taskChatISO(n.observedAt)||!tvaWord(n.status)||!tvaLabel(n.label)||n.taskTitle!==undefined&&!tvaLabel(n.taskTitle)||typeof n.confirmed!=='boolean'||!tvaLabel(n.evidence,512))throw Error('invalid timeline node');
 }
 for(const e of g.edges){
  if(!tvaOpaque(e.id)||!tvaNodeID(e.from)||!tvaNodeID(e.to)||e.from===e.to||!tvaEdgeKinds.has(e.kind)||typeof e.confirmed!=='boolean'||e.kind==='merge'&&!e.confirmed)throw Error('invalid timeline edge');
 }
 return g;
}
const tvaKindLabels=Object.freeze({task:'任务',task_created:'任务建立',request:'请求',request_created:'请求登记',round:'协作轮次',round_opened:'轮次开启',round_closed:'轮次结束',intent:'派发意图',dispatch_intent:'派发意图',dispatch:'派发',progress:'进展',work:'工作',work_completed:'工作回执',work_failed:'工作未完成',review:'验收',review_requested:'待审核',review_decided:'审核决定',revision:'修订',report:'报告',aggregate:'汇总',delivery:'交付',event:'记录',receipt:'回执',work_receipt:'工作回执',local_report:'本机报告',local_review:'本机审批',local_decision:'用户决定',legacy_event:'任务记录',legacy_work:'角色工作',legacy_work_update:'工作观察',legacy_round:'协作轮次',legacy_qa:'独立验收',legacy_artifact:'交付记录'});
const tvaStatusLabels=Object.freeze({queued:'待领取',awaiting_binding:'待授权',claimed:'已领取',dispatch_intent:'待派发确认',intent:'待派发确认',dispatched:'已派发',working:'进行中',in_progress:'进行中',progress:'进展',upcoming:'待开始',pending:'待确认',approved:'已确认',rejected:'需修改',expired:'已过期',complete:'已完成',completed:'已完成',delivered:'已交付',failed:'未完成',hold:'待核验',converted:'已转为任务',cancelled:'已停止',closed:'已结束',active:'进行中',qa:'验收',pass:'通过',revise:'需修改',fail:'未通过'});
const tvaStatus=n=>tvaStatusLabels[n.status]||'记录';
const tvaKind=n=>tvaKindLabels[n.kind]||'记录';
const tvaOrdered=map=>[...map.values()].sort((a,b)=>Date.parse(a.observedAt)-Date.parse(b.observedAt)||a.id.localeCompare(b.id));
function tvaLayout(nodes,zoom=1,viewWidth=900,viewHeight=490){
 const sorted=[...nodes].sort((a,b)=>Date.parse(a.observedAt)-Date.parse(b.observedAt)||a.id.localeCompare(b.id));
 const min=sorted.length?Date.parse(sorted[0].observedAt):0,max=sorted.length?Date.parse(sorted.at(-1).observedAt):min,span=max-min;
 // Actual elapsed time remains linear; equal timestamps stay aligned.
 // Dense markers share visible clusters, never fabricated extra time.
 const x0=84,pitch=Math.round(93*zoom),width=Math.max(900,viewWidth,Math.min(60000,Math.round(Math.max(960,span/86400000*220+2*x0,sorted.length*pitch+2*x0)*zoom)));
 const xpos=at=>span===0?width/2:x0+(at-min)/span*(width-2*x0);
 const positions=new Map(),intervals=new Map();
 sorted.forEach(n=>{const x=xpos(Date.parse(n.observedAt));positions.set(n.id,{x,y:0,node:n});if(n.lane!=='main'){const key=n.branchId||n.id,z=intervals.get(key)||{key,start:x,end:x};z.start=Math.min(z.start,x);z.end=Math.max(z.end,x);intervals.set(key,z);}});
 const lanes={above:[],below:[]},branchLane=new Map();
 for(const interval of [...intervals.values()].sort((a,b)=>a.start-b.start||a.key.localeCompare(b.key))){
  const fit=side=>{const i=lanes[side].findIndex(end=>end+28<=interval.start);return i<0?lanes[side].length:i;};
  const a=fit('above'),b=fit('below'),side=a<=b?'above':'below',i=side==='above'?a:b;
  lanes[side][i]=interval.end;branchLane.set(interval.key,{side,i});
 }
 const lanePitch=tvaClamp(Math.round(63*zoom),50,110),extent=Math.max(2,lanes.above.length,lanes.below.length),height=Math.max(490,viewHeight,2*(extent+1)*lanePitch+84),middle=height/2;
 const axisStart=36,axisEnd=width-36,axisSpan=axisEnd-axisStart;
 const axisY=x=>middle+9*Math.sin((x-axisStart)/axisSpan*2*Math.PI);
 const derivative=x=>9*2*Math.PI/axisSpan*Math.cos((x-axisStart)/axisSpan*2*Math.PI);
 const step=axisSpan/4;let axis='M '+axisStart+' '+axisY(axisStart);
 for(let i=0;i<4;i++){const l=axisStart+i*step,r=l+step,d=step/3;axis+=' C '+(l+d)+' '+(axisY(l)+d*derivative(l))+', '+(r-d)+' '+(axisY(r)-d*derivative(r))+', '+r+' '+axisY(r);}
 for(const p of positions.values()){
  if(p.node.lane==='main'){p.y=axisY(p.x);p.laneKey='main';continue;}
  const lane=branchLane.get(p.node.branchId||p.node.id);p.y=axisY(p.x)+(lane.side==='above'?-1:1)*(lane.i+1)*lanePitch;p.laneKey=lane.side+':'+lane.i;
 }
 return {positions,width,height,middle,pitch,sorted,min,max,span,x0,xpos,axis};
}
const tvaUI={projectId:STARK_PROJECTS[0][0],taskId:'',projects:STARK_PROJECTS.map(([id,label])=>({id,label,taskCount:0})),tasks:[],taskCursor:null,workspaceId:null,nodes:new Map(),edges:new Map(),cursor:null,partial:false,loaded:false,error:false,promise:null,generation:0,zoom:1,scrollX:null,scrollY:null,anchorTime:null,selected:null,view:null,at:0,detailGeneration:0};
function clearTVA(){
 ++tvaUI.generation;tvaUI.projectId=STARK_PROJECTS[0][0];tvaUI.taskId='';tvaUI.projects=STARK_PROJECTS.map(([id,label])=>({id,label,taskCount:0}));tvaUI.tasks=[];tvaUI.taskCursor=null;tvaUI.workspaceId=null;tvaUI.nodes.clear();tvaUI.edges.clear();tvaUI.cursor=null;tvaUI.partial=false;tvaUI.loaded=false;tvaUI.error=false;tvaUI.promise=null;tvaUI.selected=null;tvaUI.scrollX=null;tvaUI.scrollY=null;tvaUI.anchorTime=null;tvaUI.view?.resize?.disconnect();tvaUI.view=null;tvaUI.at=0;++tvaUI.detailGeneration;
}
function resetTVAScope(projectId,taskId=''){
 if(!agentRequestProject(projectId)||taskId&&!agentRequestTask(taskId))return;
 ++tvaUI.generation;tvaUI.projectId=projectId;tvaUI.taskId=taskId;tvaUI.workspaceId=null;tvaUI.nodes.clear();tvaUI.edges.clear();tvaUI.tasks=[];tvaUI.taskCursor=null;tvaUI.cursor=null;tvaUI.partial=false;tvaUI.loaded=false;tvaUI.error=false;tvaUI.promise=null;tvaUI.selected=null;tvaUI.scrollX=null;tvaUI.scrollY=null;tvaUI.anchorTime=null;tvaUI.at=0;++tvaUI.detailGeneration;
}
function captureTVA(){
 const u=tvaUI.view,canvas=u?.canvas;if(canvas?.isConnected){const atRight=canvas.scrollWidth-canvas.clientWidth-canvas.scrollLeft<40;tvaUI.scrollX=atRight?null:canvas.scrollLeft;tvaUI.scrollY=canvas.scrollTop;const l=u.layout;tvaUI.anchorTime=!atRight&&l.span?l.min+tvaClamp((canvas.scrollLeft+canvas.clientWidth/2-l.x0)/(l.width-2*l.x0),0,1)*l.span:null;}
}
function tvaRefreshVisible(){if(viewName()==='tva'&&!workspaceAuthDenied&&tvaUI.view?.root?.isConnected){captureTVA();const host=tvaUI.view.root.parentElement,focused=document.activeElement===tvaUI.view.slider;renderTVA(host,true);if(focused&&!tvaUI.view.slider.hidden)tvaUI.view.slider.focus({preventScroll:true});}}
function readTVA({more=false,taskMore=false,background=false}={}){
 if(workspaceAuthDenied||!workspaceVisible()||tvaUI.promise||more&&!tvaUI.cursor||taskMore&&!tvaUI.taskCursor)return Promise.resolve(false);
 const epoch=tvaUI.generation,project=tvaUI.projectId,task=tvaUI.taskId,older=more?tvaUI.cursor:null,taskCursor=taskMore?tvaUI.taskCursor:null;
 tvaUI.at=Date.now();const signature=()=>JSON.stringify([tvaUI.projects,tvaUI.tasks,tvaUI.cursor,tvaUI.taskCursor,tvaUI.partial,tvaUI.error,[...tvaUI.nodes.values()],[...tvaUI.edges.values()]]),before=background?signature():null;
 const q=new URLSearchParams({projectId:project,limit:'100'});if(task)q.set('taskId',task);if(older)q.set('cursor',older);if(taskCursor)q.set('taskCursor',taskCursor);
 tvaUI.promise=(async()=>{
  try{
   const page=tvaGraphPage(await jsonRequest('/api/local/tva?'+q),project,task);
   if(epoch!==tvaUI.generation||workspaceAuthDenied)return false;
   if(tvaUI.workspaceId&&tvaUI.workspaceId!==page.workspaceId)throw Error('workspace changed');
   tvaUI.workspaceId=page.workspaceId;tvaUI.projects=page.projects;
   const tasks=taskMore||more?new Map(tvaUI.tasks.map(x=>[x.taskId,x])):new Map();
   for(const row of page.tasks)tasks.set(row.taskId,row);if(page.task)tasks.set(page.task.taskId,page.task);
   tvaUI.tasks=[...tasks.values()];
   if(!more)tvaUI.taskCursor=page.taskNextCursor;
   if(!taskMore){
    const incremental=!more&&tvaUI.loaded&&tvaUI.nodes.size>100;
    const nodes=more||incremental?new Map(tvaUI.nodes):new Map(),edges=more||incremental?new Map(tvaUI.edges):new Map();
    for(const n of page.nodes)nodes.set(n.id,n);for(const e of page.edges)edges.set(e.id,e);
    if(nodes.size>2000||edges.size>8000)throw Error('timeline too large');
    tvaUI.nodes=nodes;tvaUI.edges=edges;if(!incremental)tvaUI.cursor=page.nextCursor;tvaUI.partial=page.partial||incremental&&tvaUI.partial;
    if(tvaUI.selected&&!nodes.has(tvaUI.selected))tvaUI.selected=null;
   }
   tvaUI.loaded=true;tvaUI.error=false;return true;
  }catch{if(epoch===tvaUI.generation&&!workspaceAuthDenied)tvaUI.error=true;return false;}
  finally{if(epoch===tvaUI.generation){tvaUI.promise=null;if(!background||before!==signature())tvaRefreshVisible();}}
 })();if(!background)tvaRefreshVisible();return tvaUI.promise;
}
const tvaSVGNS='http://www.w3.org/2000/svg';
function tvaSVG(tag,attrs={},content=null){const e=document.createElementNS(tvaSVGNS,tag);for(const [key,value] of Object.entries(attrs))e.setAttribute(key,String(value));if(content!==null)e.textContent=content;return e;}
const tvaShort=(text,n=12)=>Array.from(text).length>n?Array.from(text).slice(0,n-1).join('')+'…':text;
function tvaNodeTone(n){
 if(!n.confirmed)return 'pending';if(['hold','failed','rejected','fail','revise'].includes(n.status))return 'hold';
 if(['completed','complete','approved','delivered','pass','closed'].includes(n.status))return 'verified';
 return n.lane==='review'?'review':n.lane==='main'?'main':'active';
}
function tvaPath(a,b){
 const dx=b.x-a.x,span=Math.max(22,Math.min(105,Math.abs(dx)*.50)),dir=dx<0?-1:1;
 if(a.y===b.y)return 'M '+a.x+' '+a.y+' L '+b.x+' '+b.y;
 return 'M '+a.x+' '+a.y+' C '+(a.x+span*dir)+' '+a.y+', '+(b.x-span*dir)+' '+b.y+', '+b.x+' '+b.y;
}
function tvaHover(n){
 const role=n.roleKey?STARK_CHAT_NAMES.get(n.roleKey):null,task=typeof n.taskTitle==='string'&&n.taskTitle?n.taskTitle:tvaUI.tasks.find(t=>t.taskId===n.taskId)?.title;
 return [role,task||n.label].filter(Boolean).join(' · ');
}
function tvaCloseDetail(){
 const u=tvaUI.view;tvaUI.selected=null;++tvaUI.detailGeneration;if(!u)return;
 u.detail.hidden=true;for(const g of u.svg.querySelectorAll('[aria-pressed=true]'))g.setAttribute('aria-pressed','false');ensureTVA();
}
async function tvaShowDetail(id){
 if(!tvaUI.nodes.has(id)||workspaceAuthDenied)return;
 tvaUI.selected=id;const u=tvaUI.view;if(!u?.root.isConnected)return;
 for(const g of u.svg.querySelectorAll('[data-tva-node]'))g.setAttribute('aria-pressed',String(g.dataset.tvaNode===id));
 const n=tvaUI.nodes.get(id),w=u.detail;w.replaceChildren();w.hidden=false;
 const head=elt('div','tva-detail-head');head.append(elt('strong',null,n.label),action('返回',()=>tvaCloseDetail(),'btn'));head.lastChild.setAttribute('aria-label','返回时间线');
 const stamp=elt('time','tva-node-time',fmt(n.observedAt));stamp.dateTime=n.observedAt;
 w.append(head,elt('p','workflow-meta',[n.roleKey?STARK_CHAT_NAMES.get(n.roleKey):null,tvaKind(n),tvaStatus(n),n.confirmed?'已核验':'待核验'].filter(Boolean).join(' · ')),stamp);
 const output=elt('div','tva-detail-output');w.append(output);
 const gen=++tvaUI.detailGeneration,projectId=tvaUI.projectId;
 try{
  const detail=await jsonRequest('/api/local/tva/node?projectId='+encodeURIComponent(projectId)+'&id='+encodeURIComponent(id));
  if(gen!==tvaUI.detailGeneration||tvaUI.view!==u||tvaUI.selected!==id||workspaceAuthDenied)return;
  const returned=detail?.node;if(!returned||returned.id!==id||returned.taskId!==n.taskId||returned.observedAt!==n.observedAt||returned.confirmed!==n.confirmed)throw Error('detail mismatch');
  const d=detail.detail;if(!d||typeof d.truncated!=='boolean'||(d.outputKind!==null&&!['work_receipt','aggregate_reply','local_report','recorded_event','recorded_report'].includes(d.outputKind)))throw Error('invalid detail evidence');
  if(typeof d.output==='string'&&tvaLabel(d.output,262144)&&(n.confirmed||n.kind==='intent'&&d.outputKind==='work_receipt')&&d.outputKind!==null){const titles={work_receipt:'工作回执',aggregate_reply:'汇总回执',local_report:'本机报告',recorded_event:'事件记录',recorded_report:'已送达汇报'};output.append(elt('h3',null,titles[d.outputKind]),elt('p','tva-output-body',d.output));if(d.truncated)output.append(elt('p','workflow-meta','部分回执'));}
  if(typeof d.summary==='string'&&tvaLabel(d.summary,262144)&&d.summary!==n.label)output.prepend(elt('p','tva-output-body',d.summary));
 }catch{/* An absent or unverified branch output never becomes an aggregate or sample. */}
}
function tvaShowCluster(ids){
 if(ids.length===1){void tvaShowDetail(ids[0]);return;}
 const u=tvaUI.view,w=u.detail;if(!w)return;
 ++tvaUI.detailGeneration;tvaUI.selected=null;w.replaceChildren();w.hidden=false;
 const head=elt('div','tva-detail-head');head.append(elt('strong',null,'时间线节点 · '+ids.length),action('返回',()=>tvaCloseDetail(),'btn'));w.append(head);
 for(const id of ids){const n=tvaUI.nodes.get(id);if(n){const b=action(tvaHover(n)+' · '+tvaStatus(n),()=>tvaShowDetail(id),'tva-node-choice');w.append(b);}}
}
function renderTVASVG(svg,layout){
 const h=layout.height,w=layout.width;
 svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.style.width=w+'px';svg.style.height=h+'px';
 svg.setAttribute('aria-label','TVA 时间线节点与实际分支关联');
 const defs=tvaSVG('defs'),pattern=tvaSVG('pattern',{id:'dawTvaGrid',width:30,height:30,patternUnits:'userSpaceOnUse'});
 pattern.append(tvaSVG('path',{d:'M 30 0 L 0 0 0 30',fill:'none',class:'tva-grid-line'}));defs.append(pattern);svg.append(defs,tvaSVG('rect',{width:w,height:h,fill:'url(#dawTvaGrid)'}));
 svg.append(tvaSVG('path',{d:layout.axis,class:'tva-main-axis',fill:'none'}));
 // Actual elapsed-time ticks. Daily lines are equally spaced across the
 // selected real time range; if dense, subsample days without adjusting x.
 if(layout.span>=86400000){
  const days=Math.ceil(layout.span/86400000),stride=Math.max(1,Math.ceil(days/Math.max(2,Math.floor(w/115))));
  let at=Math.ceil((layout.min+28800000)/86400000)*86400000-28800000;
  for(let i=0;at<=layout.max&&i<days+1;i++,at+=86400000*stride){const x=layout.xpos(at);svg.append(tvaSVG('line',{x1:x,x2:x,y1:24,y2:h-28,class:'tva-day-line'}),tvaSVG('text',{x,y:h-12,'text-anchor':'middle',class:'tva-tick'},dateShort(new Date(at).toISOString())));}
 }
 for(const e of tvaUI.edges.values()){
  const a=layout.positions.get(e.from),b=layout.positions.get(e.to);if(!a||!b)continue;
  // Chronological mainline is a separate visual axis. It is not an inferred edge.
  if(a.node.lane==='main'&&b.node.lane==='main'&&e.kind!=='merge')continue;
  const line=tvaSVG('path',{d:tvaPath(a,b),class:'tva-edge tva-edge-'+e.kind+(e.confirmed?'':' tva-unconfirmed'),'data-tva-edge':e.id,'data-edge-kind':e.kind,'data-confirmed':String(e.confirmed)});
  line.append(tvaSVG('title',{},e.kind==='merge'?'已确认汇入':e.confirmed?'已记录关联':'待核验关联'));svg.append(line);
 }
 // Nearby same-lane timestamps share a real marker cluster, not artificial
 // time shifts. Each actual node remains available in the cluster panel.
 const groups=new Map();
 for(const n of layout.sorted){const p=layout.positions.get(n.id),g=groups.get(p.laneKey)||[],previous=g.at(-1);if(previous&&p.x-previous.x<22){previous.ids.push(n.id);}else g.push({x:p.x,y:p.y,ids:[n.id]});groups.set(p.laneKey,g);}
 for(const lane of groups.values())for(const cluster of lane){
  const ids=cluster.ids,n=tvaUI.nodes.get(ids[0]),p=layout.positions.get(n.id),multiple=ids.length>1;
  const label=multiple?ids.map(x=>tvaHover(tvaUI.nodes.get(x))).join(' / '):tvaHover(n);
  const g=tvaSVG('g',{role:'button',tabindex:0,'aria-label':label+' · '+(multiple?ids.length+' 个节点':tvaStatus(n)+' · '+fmt(n.observedAt)),'aria-pressed':String(ids.includes(tvaUI.selected)),class:'tva-node tva-tone-'+tvaNodeTone(n)+(n.lane==='main'?' tva-main-node':' tva-branch-node'),'data-tva-node':n.id,'data-tva-count':ids.length,transform:'translate('+p.x+' '+p.y+')'});
  g.append(tvaSVG('title',{},label),tvaSVG('circle',{r:16,class:'tva-node-hit'}),tvaSVG('circle',{r:multiple?8:n.lane==='main'?5:4.5,class:'tva-node-dot'}));
  if(multiple)g.append(tvaSVG('text',{x:0,y:3.5,'text-anchor':'middle',class:'tva-cluster-count'},String(ids.length)));
  // Labels are revealed on hover or keyboard focus, leaving the graph itself sparse.
  const hover=tvaSVG('text',{x:0,y:-15,'text-anchor':'middle',class:'tva-node-tooltip'},tvaShort(label,28));g.append(hover);
  g.addEventListener('click',()=>tvaShowCluster(ids));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tvaShowCluster(ids);}else if(e.key==='Escape')tvaCloseDetail();});svg.append(g);
 }
}
function renderTVA(host,replace=false){
 if(workspaceAuthDenied)return;
 const oldView=tvaUI.view,old=oldView?.root;oldView?.resize?.disconnect();if(replace&&old?.isConnected)old.remove();
 const root=elt('section','tva-page');root.id='dawTVAPage';root.setAttribute('aria-label','TVA 时间线');
 const bar=elt('div','tva-toolbar'),pick=elt('div','tva-pickers'),project=chatFormSelect('选择项目'),task=chatFormSelect('选择任务');
 for(const r of tvaUI.projects){project.append(optionForActivity(r.id,r.label,tvaUI.projectId===r.id));}
 if(!Array.from(project.options).some(x=>x.value===tvaUI.projectId))project.append(optionForActivity(tvaUI.projectId,tvaUI.projectId,true));
 task.append(optionForActivity('','全部任务',!tvaUI.taskId));
 for(const t of tvaUI.tasks)task.append(optionForActivity(t.taskId,t.title,tvaUI.taskId===t.taskId));
 if(tvaUI.taskId&&!tvaUI.tasks.some(t=>t.taskId===tvaUI.taskId))task.append(optionForActivity(tvaUI.taskId,'所选任务',true));
 project.addEventListener('change',()=>{resetTVAScope(project.value);tvaRefreshVisible();void readTVA();});
 task.addEventListener('change',()=>{resetTVAScope(tvaUI.projectId,task.value);tvaRefreshVisible();void readTVA();});
 pick.append(project);if(tvaUI.tasks.length>1||tvaUI.taskId||tvaUI.taskCursor)pick.append(task);if(tvaUI.taskCursor){const moreTasks=action('更多任务',e=>{if(e.isTrusted)void readTVA({taskMore:true});},'btn');moreTasks.disabled=!!tvaUI.promise;pick.append(moreTasks);}
 const tools=elt('div','tva-tools');
 const zoom=(delta,e)=>{if(!e.isTrusted)return;captureTVA();tvaUI.zoom=tvaClamp(Math.round((tvaUI.zoom+delta)*10)/10,.6,1.6);tvaRefreshVisible();};
 const minus=action('−',e=>zoom(-.2,e),'tva-icon-btn'),plus=action('+',e=>zoom(.2,e),'tva-icon-btn');minus.setAttribute('aria-label','缩小时间线');plus.setAttribute('aria-label','放大时间线');minus.disabled=tvaUI.zoom<=.6;plus.disabled=tvaUI.zoom>=1.6;
 const latest=action('最新',()=>{const c=tvaUI.view?.canvas;if(c)c.scrollLeft=c.scrollWidth;},'btn');
 const reload=action('刷新',e=>{if(e.isTrusted){tvaUI.scrollX=null;void readTVA();}},'btn');reload.disabled=!!tvaUI.promise;
 if(tvaUI.cursor){const more=action('更早',e=>{if(e.isTrusted)void readTVA({more:true})},'btn');more.disabled=!!tvaUI.promise;tools.append(more);}
 tools.append(minus,elt('span','tva-zoom-label',Math.round(tvaUI.zoom*100)+'%'),plus,latest,reload);bar.append(pick,tools);
 const stage=elt('div','tva-stage'),canvas=elt('div','tva-canvas');canvas.id='dawTVACanvas';canvas.setAttribute('aria-label','可滚动时间线');canvas.tabIndex=0;
 const svg=tvaSVG('svg',{class:'tva-graph',role:'group'}),layout=tvaLayout(tvaOrdered(tvaUI.nodes),tvaUI.zoom,Math.max(0,host.clientWidth-2),Math.max(0,Math.min(780,innerHeight-110)-52));
 renderTVASVG(svg,layout);canvas.append(svg);stage.append(canvas);
 const detail=elt('aside','tva-detail');detail.hidden=true;detail.setAttribute('aria-label','时间线节点详情');stage.append(detail);
 if(!tvaUI.nodes.size){const empty=elt('div','tva-empty',tvaUI.error?'读取失败':tvaUI.loaded?'暂无时间线记录':'正在读取…');stage.append(empty);}
 else if(tvaUI.error||tvaUI.partial&&!tvaUI.cursor){const notice=elt('span','tva-corner-note',tvaUI.error?'更新待核验':'部分记录');stage.append(notice);}
 const slider=elt('input','tva-scroll-slider');slider.type='range';slider.min='0';slider.max='0';slider.step='1';slider.value='0';slider.id='dawTVAScroll';slider.setAttribute('aria-label','时间线横向位置');slider.hidden=true;
 root.append(bar,stage,slider);host.append(root);
 const syncSlider=()=>{const extent=Math.max(0,Math.round(canvas.scrollWidth-canvas.clientWidth));slider.max=String(extent);slider.value=String(Math.min(extent,Math.max(0,Math.round(canvas.scrollLeft))));slider.hidden=extent<2;slider.disabled=extent<2;
  if(layout.span>0){const ratio=tvaClamp((canvas.scrollLeft+canvas.clientWidth/2-layout.x0)/(layout.width-2*layout.x0),0,1);slider.setAttribute('aria-valuetext',fmt(new Date(layout.min+ratio*layout.span).toISOString()));}
 };
 slider.addEventListener('input',()=>{canvas.scrollLeft=Number(slider.value);syncSlider();});
 canvas.addEventListener('scroll',syncSlider,{passive:true});
 const resize=typeof ResizeObserver==='function'?new ResizeObserver(syncSlider):null;resize?.observe(canvas);
 tvaUI.view={root,canvas,svg,detail,layout,slider,resize};syncSlider();
 if(tvaUI.selected)tvaShowDetail(tvaUI.selected);
 requestAnimationFrame(()=>{if(tvaUI.view?.root!==root)return;canvas.scrollLeft=tvaUI.scrollX===null?canvas.scrollWidth:tvaUI.anchorTime!==null&&layout.span?Math.max(0,layout.xpos(tvaUI.anchorTime)-canvas.clientWidth/2):tvaUI.scrollX;canvas.scrollTop=tvaUI.scrollY===null?Math.max(0,layout.middle-canvas.clientHeight/2):tvaUI.scrollY;syncSlider();});
}
function ensureTVA(){if(viewName()==='tva'&&!workspaceAuthDenied&&workspaceVisible()&&!tvaUI.promise&&!tvaUI.selected&&Date.now()-tvaUI.at>(tvaUI.loaded?15000:1500))void readTVA({background:tvaUI.loaded});}

/* A manual verification cycle reads each global projection once, joining
   already running GETs rather than fanning out duplicate requests. Detail &
   search endpoints are still on demand. Never write an Activity event. */
const workspaceSyncFlights=new Map();
let workspaceManualSync={busy:false,message:'',epoch:-1};
function workspaceManualReading(){return workspaceManualSync.busy&&workspaceManualSync.epoch===workspaceAccessEpoch;}
function observeSyncRead(key,read){
 return function(...args){
  if(workspaceSyncFlights.get(key)?.epoch===workspaceAccessEpoch)return read.apply(this,args);
  const flight={epoch:workspaceAccessEpoch,promise:Promise.resolve(read.apply(this,args))};workspaceSyncFlights.set(key,flight);
  const release=()=>{if(workspaceSyncFlights.get(key)===flight)workspaceSyncFlights.delete(key);};
  flight.promise.then(release,release);return flight.promise;
 };
}
async function runWorkspaceManualSync(hqSources=[]){
 if(workspaceManualReading()||workspaceAuthDenied)return;
 const cycle={busy:true,message:'正在手动同步…',epoch:workspaceAccessEpoch};
 workspaceManualSync=cycle;refreshStatus();
 const sources=[
  ['snapshot','任务与进展',()=>refresh(true,{manual:true})],
  ['attention','当前待办',()=>pollAttention(true)],
  ['review','审批历史',()=>pollReviews(true)],
  ['summary','项目协作',()=>loadWorkflowSummary()],
  ['metrics','协作统计',()=>loadWorkflowMetrics(true,{manual:true})],
  ['deliveries','交付物',()=>loadWorkflowDeliveries(false)],
  ['local-reports','本机交付',()=>readLocalReceipts('report')],
  ['local-reviews','本机审批',()=>readLocalReceipts('review')],
  ['local-pending','本机待确认',()=>readLocalPending()],
  ...(viewName()==='health'?[['health-archive','健康档案',refreshHealthArchive]]:[]),
  ...hqSources
 ];
 const results=await Promise.allSettled(sources.map(([key,,read])=>{
  const active=workspaceSyncFlights.get(key);return active?.epoch===cycle.epoch?active.promise:Promise.resolve().then(read);
 }));
 if(workspaceManualSync!==cycle||cycle.epoch!==workspaceAccessEpoch||workspaceAuthDenied)return;
 const skipped=results.flatMap((r,i)=>r.status==='fulfilled'&&r.value===true?[]:[sources[i][1]]);
 cycle.busy=false;
 cycle.message=!workspaceVisible()?(navigator.onLine===false?'当前离线，未能完成同步。':'页面暂不可见，同步未完成。'):
  !skipped.length?'已重新读取并核验已同步数据。':skipped.length===sources.length?'同步未完成，请稍后重试。':'部分更新未核验：'+skipped.join('、')+'。';
 refreshStatus();
}
function installWorkspaceSyncObservers(){
 refresh=observeSyncRead('snapshot',refresh);
 pollAttention=observeSyncRead('attention',pollAttention);
 pollReviews=observeSyncRead('review',pollReviews);
 loadWorkflowSummary=observeSyncRead('summary',loadWorkflowSummary);
 loadWorkflowMetrics=observeSyncRead('metrics',loadWorkflowMetrics);
 loadWorkflowDeliveries=observeSyncRead('deliveries',loadWorkflowDeliveries);
}

/* Private workbench search only. No query string, storage, or history writes. */
const workspaceSearchKinds=Object.freeze({task:'项目',event:'动态',work:'工作包',round:'轮次',report:'已送达汇报'});
class WorkbenchSearch{
 constructor({request,change,delay=300,debounce=(...args)=>setTimeout(...args),clear=(...args)=>clearTimeout(...args)}){this.request=request;this.change=change;this.delay=delay;this.debounce=debounce;this.clear=clear;this.epoch=0;this.reset();}
 reset(){
  ++this.epoch;this.clear(this.timer);this.controller?.abort();this.timer=null;this.controller=null;
  this.key='';this.input=null;this.rows=[];this.cursors=[null];this.page=0;this.next=null;
  this.status='idle';this.error=null;this.resultKey=null;
 }
 set(input,{now=false}={}){
  const key=JSON.stringify(input);if(key===this.key&&!now)return;
  if(key!==this.key){this.reset();this.key=key;this.input=input;}
  if(!input.query){this.change();return;}
  if(Array.from(input.query).length>120||/[\x00-\x1f\x7f]/.test(input.query)){this.status='invalid';this.error='搜索关键词最多 120 个字。';this.change();return;}
  if(input.from&&input.through&&input.from>input.through){this.status='invalid';this.error='结束日期不能早于开始日期。';this.change();return;}
  this.clear(this.timer);this.controller?.abort();const epoch=++this.epoch;
  this.status='loading';this.error=null;this.change();
  if(now){this.load(0);return;}
  this.timer=this.debounce(()=>{this.timer=null;if(this.epoch===epoch)this.load(0);},this.delay);
 }
 async load(page){
  if(!Number.isSafeInteger(page)||page<0||!this.input?.query||!Object.hasOwn(this.cursors,page))return;
  this.clear(this.timer);this.controller?.abort();
  const controller=new AbortController(),epoch=++this.epoch,cursor=this.cursors[page];
  this.controller=controller;this.status='loading';this.error=null;this.change();
  const input={...this.input,limit:25,...(cursor?{cursor}:null)};
  try{
   const response=await this.request(input,controller.signal);
   if(epoch!==this.epoch||controller.signal.aborted)return;
   if(response?.scope!=='workbench_history'||!Array.isArray(response.results)||response.results.length>25||response.next_cursor!==null&&(typeof response.next_cursor!=='string'||!response.next_cursor||response.next_cursor===cursor))throw Error('invalid result');
   const keys=new Set();
   for(const r of response.results){const key=r?.kind+':'+r?.id;if(!r||!Object.hasOwn(workspaceSearchKinds,r.kind)||typeof r.id!=='string'||!r.id||typeof r.title!=='string'||typeof r.snippet!=='string'||keys.has(key))throw Error('invalid result');keys.add(key);}
   this.rows=response.results;this.page=page;this.next=response.next_cursor;this.cursors=this.cursors.slice(0,page+1);if(this.next)this.cursors.push(this.next);
   this.resultKey=this.key;this.status='ready';
  }catch(e){
   if(epoch!==this.epoch||controller.signal.aborted)return;
   this.status='error';this.error=e?.status===404?'完整历史搜索暂未开启。':e?.status===429?'搜索请求较多，请稍后重试。':'完整历史搜索暂不可用，请重试。';
  }finally{
   if(epoch===this.epoch){this.controller=null;this.change();}
  }
 }
}
let workbenchSearchView=null;
const workbenchSearch=new WorkbenchSearch({request:requestWorkbenchSearch,change:paintWorkbenchSearch});
function resetWorkspaceSearch(){workbenchSearch.reset();workbenchSearchView=null;}
async function requestWorkbenchSearch(input,signal){
 const access=workspaceAccessEpoch,ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),8000);
 const cancel=()=>ctrl.abort();signal.addEventListener('abort',cancel,{once:true});
 try{
  if(workspaceAuthDenied||signal.aborted)throw Error('inactive search');
  const r=await fetch('/api/workspace/search',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(input),cache:'no-store',credentials:'same-origin',referrerPolicy:'no-referrer',signal:ctrl.signal});
  if(access!==workspaceAccessEpoch||signal.aborted)throw Error('stale search');
  if(r.status===401||r.status===403)denyWorkspaceAccess();
  if(!r.ok){const e=Error('search unavailable');e.status=r.status;throw e;}
  const v=await r.json();if(access!==workspaceAccessEpoch||signal.aborted)throw Error('stale search');return v;
 }finally{clearTimeout(timeout);signal.removeEventListener('abort',cancel);}
}
function searchField(label,input,key){const l=elt('label','search-field');l.append(elt('span',null,label),input);input.dataset.focusKey='workspace-search:'+key;return l;}
function searchOption(value,label){const o=elt('option',null,label);o.value=value;return o;}
function refreshSearchProjects(v){
 const options=data.tasks.map(t=>[t.id,t.title]),stamp=JSON.stringify(options);
 if(stamp===v.projectsKey)return;v.projectsKey=stamp;
 const chosen=v.project.value;v.project.replaceChildren(searchOption('','全部项目'),...options.map(([id,title])=>searchOption(id,title)));
 if(options.some(([id])=>id===chosen))v.project.value=chosen;
}
function searchInput(v){
 const query=$('search').value.trim();
 return {query,...(v.type.value?{type:v.type.value}:null),...(v.project.value?{project_id:v.project.value}:null),...(v.from.value?{from:v.from.value}:null),...(v.through.value?{through:v.through.value}:null)};
}
function createWorkbenchSearchView(){
 const root=elt('section','section workbench-search'),head=sectionHead('搜索工作台记录'),form=elt('form','search-filters'),type=elt('select'),project=elt('select'),from=elt('input'),through=elt('input');
 from.type=through.type='date';from.min=through.min='1900-01-01';
 type.append(searchOption('','全部类型'),...Object.entries(workspaceSearchKinds).map(([k,name])=>searchOption(k,name)));
 const apply=elt('button','btn','搜索');apply.type='submit';apply.dataset.focusKey='workspace-search:apply';
 const clear=action('重置筛选',()=>{type.value=project.value=from.value=through.value='';workbenchSearch.set(searchInput(view),{now:true});},'btn','workspace-search:reset');
 form.append(searchField('记录类型',type,'type'),searchField('项目',project,'project'),searchField('开始日期',from,'from'),searchField('结束日期',through,'through'),apply,clear);
 const status=elt('p','search-status'),results=elt('div','search-results'),nav=elt('nav','search-nav');
 nav.setAttribute('aria-label','搜索结果分页');status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.tabIndex=-1;
 const view={root,form,type,project,from,through,status,results,nav,projectsKey:null,painted:null};
 form.onsubmit=e=>{e.preventDefault();workbenchSearch.set(searchInput(view),{now:true});};
 form.onchange=()=>workbenchSearch.set(searchInput(view));
 root.append(head,elt('p','search-caption','包含工作台已保存的项目、完整历史动态、工作包、轮次及已送达汇报摘要。'),form,status,results,nav);
 return view;
}
function searchRecord(r){
 const article=elt('article','search-hit');article.dataset.recordKey='search:'+r.kind+':'+r.id;
 const top=elt('div','search-hit-top'),category=elt('span','search-type',workspaceSearchKinds[r.kind]),date=elt('time','search-time',r.occurred_at?fmt(r.occurred_at):'时间未知');
 if(r.occurred_at)date.dateTime=r.occurred_at;
 top.append(category,date);article.append(top,elt('h3',null,r.title||'未命名记录'));
 const role=roleDefs.find(([id])=>id===r.role_key)?.[1],meta=[r.kind!=='task'&&r.project_title,role].filter(Boolean);
 if(meta.length)article.append(elt('p','search-hit-meta',meta.join(' · ')));
 if(r.snippet)article.append(elt('p','search-excerpt',r.snippet));
 if(r.snippet_truncated)article.append(elt('span','search-hit-meta','匹配节选'));
 const foot=elt('div','search-hit-actions');
 if(r.task_id&&getTask(r.task_id))foot.append(action(r.kind==='task'?'打开项目':'打开所属项目',()=>choose(r.task_id),'btn','search-project:'+r.kind+':'+r.id));
 if(r.kind==='report'&&/^[a-f0-9]{64}$/.test(r.id)){
  if(wf.reportDetail.has(r.id)){const details=elt('details','search-report');details.open=true;details.append(elt('summary',null,'已送达原文'),elt('p','search-excerpt',wf.reportDetail.get(r.id).body));article.append(details);}
  else if(wf.reportBusy.has(r.id))foot.append(elt('span','search-hit-meta','正在读取原文…'));
  else foot.append(action(wf.reportError.has(r.id)?'重试读取原文':'查看已送达原文',()=>{readWorkflowReport(r.id);paintWorkbenchSearch(true);},'btn','search-report:'+r.id));
 }
 if(foot.children.length)article.append(foot);return article;
}
function paintWorkbenchSearch(force=false){
 const v=workbenchSearchView;if(!v||workspaceAuthDenied||viewName()!=='search')return;
 const s=workbenchSearch,busy=s.status==='loading',label=({loading:'正在检索工作台历史…',invalid:s.error,error:s.error,ready:s.rows.length?'第 '+(s.page+1)+' 页，'+s.rows.length+' 条匹配记录。':'未找到匹配记录。'})[s.status]||'输入关键词以搜索。';
 if(v.status.textContent!==label)v.status.textContent=label;
 v.results.setAttribute('aria-busy',String(busy));
 const paintKey=JSON.stringify([s.resultKey,s.page,s.rows.map(r=>[r.kind,r.id,r.title,r.snippet,r.kind==='report'?[wf.reportDetail.has(r.id),wf.reportBusy.has(r.id),wf.reportError.has(r.id)]:null]),s.status]);
 if(!force&&paintKey===v.painted)return;v.painted=paintKey;
 const focus=document.activeElement?.dataset?.focusKey;
 v.results.replaceChildren(...s.rows.map(searchRecord));v.nav.replaceChildren();
 if(s.status==='error')v.nav.append(action('重试',()=>s.load(s.page),'btn','workspace-search:retry'));
 if(s.page>0){const back=action('上一页',()=>{v.status.focus({preventScroll:true});s.load(s.page-1);},'btn','workspace-search:back');back.disabled=busy;v.nav.append(back);}
 if(s.next){const next=action('下一页',()=>{v.status.focus({preventScroll:true});s.load(s.page+1);},'btn','workspace-search:next');next.disabled=busy;v.nav.append(next);}
 if(focus){const b=Array.from(v.root.querySelectorAll('[data-focus-key]')).find(x=>x.dataset.focusKey===focus);if(b&&b!==document.activeElement)b.focus({preventScroll:true});}
}
function mountWorkspaceSearch(root){
 if(!workbenchSearchView)workbenchSearchView=createWorkbenchSearchView();
 const v=workbenchSearchView;root.append(v.root);refreshSearchProjects(v);
 workbenchSearch.set(searchInput(v));paintWorkbenchSearch();
}

/* Operational workflow projection: read-only; memory only and lazy on the
   collaboration route. Existing project detail remains the canonical view. */
const newOpsSlot=()=>({items:[],cursor:null,loaded:false,busy:false,error:false,enabled:true,attempted:0,checked:null,partial:false,depth:0});
const wfOps={epoch:0,works:newOpsSlot(),rounds:newOpsSlot(),target:null,timer:null};
const wfOpsGroups=[['running','实际执行中'],['waiting','已核验等待'],['unknown','状态待核实'],['review','待独立复核'],['rework','待返工'],['attention','已登记异常']];
const wfOpsReasons={work_stale:'有效状态证据已过期，需重新核实。',work_confirmed:'当前任务执行有已核验记录。',work_error:'已登记异常，查看原项目处理。',wait_unverified:'当前等待原因尚未核实。',dependency_terminal:'依赖记录已终态，当前等待仍需重新核实。',dependency_stale:'依赖状态已过期或未确认，不能判定仍在阻塞。',dependency_verified:'等待已登记的关联工作。',external_wait_verified:'已登记等待原因。',qa_evidence_partial:'当前展示仅覆盖部分验收证据。',qa_returned:'独立审核已退回，尚无合格返工记录。',qa_missing:'工作已完成，但尚未登记独立验收结论。'};
function resetWorkflowOperations(){
 wfOps.epoch++;wfOps.works=newOpsSlot();wfOps.rounds=newOpsSlot();wfOps.target=null;clearTimeout(wfOps.timer);wfOps.timer=null;
}
function wfOpsRedraw(){if(!document.hidden&&!workspaceAuthDenied&&viewName() === 'projects')wfRedraw()}
async function loadWorkflowOperations(view,more=false,forced=false){
 const d=wfOps[view],epoch=wfOps.epoch;if(!d||d.busy||!d.enabled||workspaceAuthDenied||document.hidden||viewName()!=='projects'||more&&!d.cursor||!more&&!forced&&(d.depth>1||Date.now()-d.attempted<30000))return;
 d.busy=true;d.attempted=Date.now();
 try{
  const cursor=more?d.cursor:null;
  const a=await jsonRequest('/api/workflow/operations?view='+view+(cursor?'&cursor='+encodeURIComponent(cursor):''));
  if(epoch!==wfOps.epoch)return;
  const key=view==='works'?'work_id':'round_id';
  if(a?.view!==view||!Array.isArray(a.items)||!Number.isFinite(Date.parse(a.checked_at))||a.items.some(x=>typeof x?.[key]!=='string'||(view==='works'?!wfOpsGroups.some(([k])=>k===x.bucket):!Array.isArray(x.checklist?.checks)))||a.next_cursor!=null&&typeof a.next_cursor!=='string'||cursor&&cursor===a.next_cursor)throw Error('协作状态响应无效');
  d.items=[...new Map([...(more?d.items:[]),...a.items].map(x=>[x[key],x])).values()];
  d.depth=more?d.depth+1:1;d.loaded=true;d.error=false;d.cursor=a.next_cursor||null;d.checked=a.checked_at;d.partial=Boolean(a.evidence_truncated)||(more&&d.partial);
 }catch(e){
  if(epoch===wfOps.epoch){if(e?.status===404)d.enabled=false;else d.error=true;}
 }finally{
  if(epoch===wfOps.epoch){d.busy=false;wfOpsRedraw();}
 }
}
function wfOpsStartRead(){
 if(document.hidden||workspaceAuthDenied||viewName()!=='projects')return;
 for(const view of ['works','rounds'])loadWorkflowOperations(view);
 clearTimeout(wfOps.timer);
 const now=Date.now(),ends=wfOps.works.items.map(w=>Date.parse(w.valid_until)).filter(x=>Number.isFinite(x)&&x>now);
 const ms=Math.max(150,Math.min(30050,...ends.map(x=>x-now+10)));
 wfOps.timer=setTimeout(()=>{if(!document.hidden&&!workspaceAuthDenied&&viewName()==='projects')wfOpsRedraw()},ms);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(wfOps.timer);wfOps.timer=null;}else if(viewName()==='projects')wfOpsRedraw();});
function wfOpsOpen(x){
 if(!x.task_id||!getTask(x.task_id))return;
 if(x.round_id)disclosures.set('workflow-round:'+x.round_id,true);
 else if(x.work_id)disclosures.set('workflow-unassigned:'+x.task_id+':true',true);
 wfOps.target={task_id:x.task_id,round_id:x.round_id,work_id:x.work_id};
 choose(x.task_id);if(mobile())closeMobile(false);
}
function focusWorkflowOperation(root,taskId){
 if(wfOps.target?.task_id!==taskId)return;
 const want=wfOps.target;wfOps.target=null;
 queueMicrotask(()=>{
  if(workspaceAuthDenied||viewName()!==taskId||!root.isConnected)return;
  const search=(attr,key)=>key?[...root.querySelectorAll('[data-'+attr+']')].find(x=>x.getAttribute('data-'+attr)===key):null;
  const work=search('ops-work-id',want.work_id),round=search('ops-round-id',want.round_id),fallback=root.querySelector('.workflow-panel'),target=work||round?.firstElementChild||fallback;
  if(!target)return;
  const disclosure=target.closest('details');if(disclosure)disclosure.open=true;
  if(target.tagName!=='SUMMARY')target.tabIndex=-1;
  target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'auto'});
  if(want.work_id&&!work||want.round_id&&!round)$('announce').textContent='已打开项目。该条记录不在当前详情加载范围。';
 });
}
function wfOpsTime(value){
 const e=elt('time','workflow-ops-time',fmtStamp(value));if(Number.isFinite(Date.parse(value)))e.dateTime=value;return e;
}
function wfOpsStale(slot){return slot.error||['offline','failed'].includes(connection)||Date.now()-Date.parse(slot.checked)>60000;}
function wfOpsList(root){
 const d=wfOps.works;if(!d.enabled)return;
 const s=wfPanel('协作调度');s.classList.add('workflow-ops');s.setAttribute('aria-label','协作调度');
 if(!d.loaded){s.append(wfUnavailable(null,d.error,'协作调度'));if(d.error)s.append(action('重试',()=>loadWorkflowOperations('works',false,true),'btn','ops-retry-works'));root.append(s);return;}
 const stale=wfOpsStale(d);
 const stamp=elt('div','workflow-ops-line');stamp.append(elt('span','workflow-meta',stale?'显示上次核验记录':'已核验记录'),wfOpsTime(d.checked));s.append(stamp);
 if(stale)s.append(textNotice('当前未能核验，不将旧状态视为实时。'));
 const groups=Object.fromEntries(wfOpsGroups.map(([k])=>[k,[]]));
 for(const w of d.items){const moved=['running','waiting'].includes(w.bucket)&&(stale||!(Date.parse(w.valid_until)>Date.now()));groups[moved?'unknown':w.bucket].push(moved?{...w,reason:'work_stale'}:w);}
 for(const [key,label] of wfOpsGroups){
  const rows=groups[key];if(!rows.length)continue;
  const block=elt('section','workflow-ops-group');block.setAttribute('aria-label',label);block.append(elt('h3','workflow-ops-heading',label+' · '+rows.length));
  for(const w of rows){
   const row=elt('article','workflow-ops-row');row.dataset.recordKey='ops:'+w.work_id;
   const line=elt('div','workflow-ops-line');line.append(elt('strong',null,wfText(w.title,'未命名工作')),wfOpsTime(w.qa?.observed_at||w.observed_at));row.append(line);
   row.append(elt('p','workflow-meta',wfRole(w.role_key)+' · '+wfText(w.project_title,'未关联项目')+(w.round_title?' · '+w.round_title:' · 未归入轮次')));
   const detail=elt('div','workflow-ops-line');const extra=(w.reason==='dependency_verified'||w.reason==='external_wait_verified')&&w.dependency?.summary?' '+w.dependency.summary:'';
   detail.append(elt('p','workflow-ops-reason',(wfOpsReasons[w.reason]||'该状态尚待核验。')+extra));
   if(w.task_id&&getTask(w.task_id))detail.append(action(w.round_id?'查看工作包':'查看项目分工',()=>wfOpsOpen(w),'section-link','ops-work:'+w.work_id));
   row.append(detail);if(w.dependency&&['waiting','unknown'].includes(key))row.append(elt('p','workflow-meta',(w.dependency.role_key?'依赖 '+wfRole(w.dependency.role_key)+' · ':'依赖记录 · ')+'核验 '+fmtStamp(w.dependency.observed_at)));
   block.append(row);
  }
  s.append(block);
 }
 if(!d.items.length)s.append(textNotice(stale?'当前状态尚未核验。':d.cursor?'当前页没有需跟进的工作，后续仍有记录。':'在已核验记录中，没有需跟进的工作。'));
 if(d.cursor||d.partial)s.append(textNotice('当前仅显示已读取的部分记录。'));
 if(d.depth>1)s.append(elt('p','workflow-meta','分页浏览时保留已加载记录；刷新状态返回最新一页。'));
 const actions=elt('div','workflow-ops-line workflow-ops-actions');
 const b=action('刷新状态',()=>loadWorkflowOperations('works',false,true),'btn','ops-refresh-works');b.disabled=d.busy;actions.append(b);
 if(d.cursor){const more=action('加载更多工作',()=>loadWorkflowOperations('works',true),'btn','ops-more-works');more.disabled=d.busy;actions.append(more);}s.append(actions);root.append(s);
}
function wfOpsChecklist(root,id=null){
 const source=wfOps.rounds,d=id?{...source,items:source.items.filter(x=>x.task_id===id)}:source;if(!d.enabled)return;
 const s=wfPanel('交付准备核验');s.classList.add('workflow-ops');s.setAttribute('aria-label','交付准备核验');
 if(!d.loaded){s.append(wfUnavailable(null,d.error,'交付准备记录'));if(d.error)s.append(action('重试',()=>loadWorkflowOperations('rounds',false,true),'btn','ops-retry-rounds'));root.append(s);return;}
 const stale=wfOpsStale(d),stamp=elt('div','workflow-ops-line');stamp.append(elt('span','workflow-meta',stale?'显示上次核验记录':'仅核验证据，不提交审批或交付'),wfOpsTime(d.checked));s.append(stamp);
 const labels={terminal:'各分工已结束',qa:'独立验收与合格返工',report:'正式交付汇报已关联'};
 for(const x of d.items){
  const ready=x.checklist.ready;
  const c=dividerDetail('ops-round:'+x.round_id,wfText(x.title,'未命名轮次'),ready!==true,'workflow-ops-round workflow-round');
  const status=stale?'上次核验':ready===true?'证据齐备':ready===null?'证据待核实':'证据未齐';
  c.firstChild.insertBefore(elt('span','workflow-meta workflow-ops-result',status),c.firstChild.lastChild);
  const body=elt('div','workflow-ops-round-body');const info=elt('div','workflow-ops-line');info.append(elt('span','workflow-meta',wfText(x.project_title,'未关联项目')+' · '+wfRole(x.owner_role_key)+' · '+wfState(x.state)),wfOpsTime(x.observed_at));body.append(info);
  const list=elt('ul','workflow-ops-checks');
  for(const check of x.checklist.checks){
   const l=elt('li','workflow-ops-line');
   const blocked=check.missing_count>0?' · '+check.missing_count+' 项':'';
   l.append(elt('span',null,labels[check.key]||'证据'),elt('span','workflow-meta',check.state==='pass'?'已核验':check.state==='unknown'?'待核实':'未具备'+blocked));list.append(l);
  }
  body.append(list);
  if(x.checklist.package_count===0)body.append(textNotice('本轮尚无已登记分工。'));
  if(x.checklist.optional_cancelled_count>0)body.append(elt('p','workflow-meta',x.checklist.optional_cancelled_count+' 项非必审分工已取消，不计作完成。'));
  if(x.task_id&&getTask(x.task_id))body.append(action('查看轮次详情',()=>wfOpsOpen(x),'section-link','ops-round:'+x.round_id));
  c.append(body);s.append(c);
 }
 if(!d.items.length)s.append(textNotice(stale?'当前轮次尚未核验。':(id?'本次已读取的记录中，没有该项目的待核验轮次。':'没有处于执行或独立验收中的轮次。')));
 if(d.cursor||d.partial)s.append(textNotice('当前仅显示已读取的部分轮次或证据。'));
 if(d.depth>1)s.append(elt('p','workflow-meta','分页浏览时保留已加载记录；刷新核验返回最新一页。'));
 const actions=elt('div','workflow-ops-line workflow-ops-actions');
 const b=action('刷新核验',()=>loadWorkflowOperations('rounds',false,true),'btn','ops-refresh-rounds');b.disabled=d.busy;actions.append(b);
 if(d.cursor){const more=action('加载更多轮次',()=>loadWorkflowOperations('rounds',true),'btn','ops-more-rounds');more.disabled=d.busy;actions.append(more);}s.append(actions);root.append(s);
}
function renderWorkflowOperations(root){wfOpsList(root);wfOpsChecklist(root);wfOpsStartRead();}

(function(){
'use strict';

class ReportStore {
 constructor({onChange=()=>{},fetcher=(path,opts)=>fetch(path,opts),fixtures=null}={}){this.onChange=onChange;this.fetcher=fetcher;this.fixtures=Array.isArray(fixtures)?fixtures:null;this.items=new Map();this.details=new Map();this.pendingAck=new Set();this.localViewed=new Set();this.sequence=0;this.initialized=false;this.busy=false;this.failed=false;this.synced=null;this.pollCount=0;this.viewStatusOffset=0;this.disposed=false;this.controllers=new Set();this.pendingKey='stark-tower-report-ack-pending-v1';if(!this.fixtures){try{const ids=JSON.parse(window.localStorage?.getItem(this.pendingKey)||'[]');if(Array.isArray(ids))for(const id of ids.slice(0,400))if(typeof id==='string'&&/^[a-f0-9]{64}$/.test(id)){this.pendingAck.add(id);this.localViewed.add(id);}}catch{}}}
 normalize(r){if(!r||typeof r.id!=='string'||!/^[A-Za-z0-9_-]{1,180}$/.test(r.id)||r.source_kind!=='delivered_user_message'||!Number.isSafeInteger(r.sequence)||!Number.isFinite(Date.parse(r.delivered_at))||!['jarvis','banner','peter','hawkeye','widow','reed','captain'].includes(r.role_key)||!['assigned','unassigned'].includes(r.assignment_state))return null;return {id:r.id,sequence:r.sequence,source_kind:r.source_kind,source_channel:String(r.source_channel||''),source_message_id:String(r.source_message_id||''),section_key:String(r.section_key||'whole'),task_id:typeof r.task_id==='string'?r.task_id:null,role_key:r.assignment_state==='assigned'?r.role_key:'jarvis',assignment_state:r.assignment_state,title:String(r.title||'已送达汇报'),summary:String(r.summary||''),delivered_at:r.delivered_at,verified_at:r.verified_at||null,attachments_count:Number.isSafeInteger(r.attachments_count)?Math.max(0,r.attachments_count):Array.isArray(r.attachments)?r.attachments.length:0,viewed_at:r.viewed_at||null};}
 merge(rs){let changed=false;for(const raw of rs||[]){const r=this.normalize(raw);if(!r)continue;const old=this.items.get(r.id);if(old?.viewed_at&&!r.viewed_at)r.viewed_at=old.viewed_at;if(!old||JSON.stringify(old)!==JSON.stringify(r)){this.items.set(r.id,r);changed=true;}if(r.viewed_at){this.pendingAck.delete(r.id);this.localViewed.delete(r.id);}}this.persistPending();return changed;}
 list(role){return [...this.items.values()].filter(r=>!role||r.role_key===role).sort((a,b)=>Date.parse(b.delivered_at)-Date.parse(a.delivered_at)||b.sequence-a.sequence||a.id.localeCompare(b.id));}
 unread(role){return this.list(role).filter(r=>!r.viewed_at&&!this.localViewed.has(r.id));}
 bubbleRows(){const out=[];for(const role of ['captain','peter','banner','hawkeye','widow','reed','jarvis']){const r=this.unread(role).find(x=>x.assignment_state==='assigned'&&x.task_id);if(r)out.push(r);}return out;}
 persistPending(){if(this.fixtures)return;try{window.localStorage?.setItem(this.pendingKey,JSON.stringify([...this.pendingAck].filter(id=>/^[a-f0-9]{64}$/.test(id)).slice(0,400)))}catch{}}
 async req(path,options={}){const abort=new AbortController();this.controllers.add(abort);const timer=setTimeout(()=>abort.abort(),8000);try{if(this.disposed)throw Error('closed');const r=await this.fetcher(path,{cache:'no-store',...options,signal:abort.signal});if(this.disposed||abort.signal.aborted)throw Error('汇报读取已失效');if([401,403].includes(r.status)&&typeof denyWorkspaceAccess==='function')denyWorkspaceAccess();if(!r.ok)throw Error('汇报接口不可用');const value=await r.json();return value;}finally{clearTimeout(timer);this.controllers.delete(abort);}}
 async poll({readOnly=false}={}){if(this.busy||this.disposed)return;this.busy=true;const before=this.failed,wasInitialized=this.initialized,syncedBefore=this.synced;let changed=false;try{
   if(this.fixtures){changed=this.merge(this.fixtures);this.synced=this.fixtures.reduce((x,r)=>!x||Date.parse(r.delivered_at)>Date.parse(x)?r.delivered_at:x,null);this.initialized=true;this.failed=false;return true;}
   if(!this.initialized){let next=null,firstHigh=null,pages=0;do{const query='/api/reports?limit=50'+(next?'&cursor='+encodeURIComponent(next):'');const v=await this.req(query);if(!Array.isArray(v.reports)||!Number.isSafeInteger(v.last_sequence))throw Error('汇报清单无效');if(firstHigh===null)firstHigh=v.last_sequence;changed=this.merge(v.reports)||changed;this.synced=v.synced_at||this.synced;next=v.next_cursor||null;if(++pages>200)throw Error('汇报历史分页超限，稍后重试');}while(next);this.sequence=firstHigh||0;this.initialized=true;}
   let more=true,pages=0;while(more){const v=await this.req('/api/reports?limit=50&after_sequence='+this.sequence);if(!Array.isArray(v.reports))throw Error('汇报增量无效');changed=this.merge(v.reports)||changed;this.synced=v.synced_at||this.synced;const next=v.next_after,prev=this.sequence;if(Number.isSafeInteger(next)&&next>=prev)this.sequence=next;more=v.has_more===true;if(more&&(!Number.isSafeInteger(next)||next<=prev||++pages>200))throw Error('汇报增量分页异常');}
   // ACK/viewed updates need a periodic lightweight history refresh independent of insertion sequence.
   if(++this.pollCount%6===0){const v=await this.req('/api/reports?limit=50');if(Array.isArray(v.reports))changed=this.merge(v.reports)||changed;this.synced=v.synced_at||this.synced;const unread=this.list().filter(r=>!r.viewed_at),priority=[...this.bubbleRows(),...this.pendingAck].map(r=>typeof r==='string'?r:r.id),offset=unread.length?this.viewStatusOffset%unread.length:0,rotated=[...unread.slice(offset),...unread.slice(0,offset)],check=[...new Set([...priority,...rotated.map(r=>r.id)])].slice(0,200);this.viewStatusOffset=unread.length?(offset+Math.max(1,200-priority.length))%unread.length:0;for(let i=0;i<check.length;i+=50){const ids=check.slice(i,i+50),state=await this.req('/api/reports?ids='+encodeURIComponent(ids.join(',')));if(Array.isArray(state.reports))changed=this.merge(state.reports)||changed;}}
   if(this.pendingAck.size&&!readOnly)changed=await this.retryPending()||changed;this.failed=false;return true;
 }catch(e){this.failed=true;}finally{this.busy=false;if(changed||before!==this.failed||!wasInitialized&&this.initialized||syncedBefore!==this.synced)this.onChange();}}
 async detail(id){if(this.details.has(id))return this.details.get(id);if(!this.items.has(id))throw Error('未知报告');let raw;if(this.fixtures){raw=this.fixtures.find(r=>r.id===id);if(!raw)throw Error('示例报告未找到');}else{const v=await this.req('/api/reports/'+encodeURIComponent(id));raw=v.report;}const r=this.normalize(raw);if(!r||r.id!==id||typeof raw.body!=='string')throw Error('汇报正文无效');const detail={...r,body:raw.body,attachments:Array.isArray(raw.attachments)?raw.attachments.map(a=>({name:String(a?.name||'附件'),mime:typeof a?.mime==='string'?a.mime:null,size_bytes:Number.isFinite(a?.size_bytes)?a.size_bytes:null,verified_url:typeof a?.verified_url==='string'?a.verified_url:null})):[]};this.merge([r]);this.details.set(id,detail);return detail;}
 async retryPending(){const ids=[...this.pendingAck].filter(id=>this.items.has(id)&&!this.items.get(id).viewed_at).slice(0,50);if(!ids.length)return false;try{await this.req('/api/reports/ack',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ids})});const state=await this.req('/api/reports?ids='+encodeURIComponent(ids.join(',')));if(!Array.isArray(state.reports))throw Error('查看状态回读无效');const changed=this.merge(state.reports);this.persistPending();return changed;}catch{return false;}}
 async ack(id){const r=this.items.get(id);if(!r||r.viewed_at)return true;this.localViewed.add(id);this.pendingAck.add(id);this.persistPending();try{if(this.fixtures){const f=this.fixtures.find(x=>x.id===id);if(f){f.viewed_at=new Date().toISOString();r.viewed_at=f.viewed_at;}this.pendingAck.delete(id);this.localViewed.delete(id);}else{await this.req('/api/reports/ack',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ids:[id]})});const state=await this.req('/api/reports?ids='+encodeURIComponent(id));if(!Array.isArray(state.reports))throw Error('查看状态回读无效');this.merge(state.reports);if(!this.items.get(id)?.viewed_at)throw Error('待同步查看状态');}this.persistPending();this.onChange();return true;}catch(e){this.persistPending();this.onChange();return false;}}

 dispose(){this.disposed=true;for(const ctrl of this.controllers)ctrl.abort();this.controllers.clear();this.details.clear();}
}

const roles=[
 {id:'captain',short:'Agent 1',name:'Agent 1',job:'',mark:'1',color:'#20549e'},
 {id:'peter',short:'Agent 2',name:'Agent 2',job:'',mark:'2',color:'#b0252e'},
 {id:'banner',short:'Agent 3',name:'Agent 3',job:'',mark:'3',color:'#256a45'},
 {id:'hawkeye',short:'Agent 4',name:'Agent 4',job:'',mark:'4',color:'#69439e'},
 {id:'widow',short:'Agent 5',name:'Agent 5',job:'',mark:'5',color:'#1b1d20'},
 {id:'reed',short:'Agent 6',name:'Agent 6',job:'',mark:'6',color:'#22668b'},
 {id:'jarvis',short:'Coordinator',name:'Coordinator',job:'',mark:'J',color:'#ffffff'}
];
for(const r of roles){const configured=window.STARK_INSTALLATION?.roles?.[r.id];if(configured?.name){r.short=configured.name;r.name=configured.name;}if(configured?.job)r.job=configured.job;}
const canonical=k=>k==='thor'?'reed':k;
const fixedRoles={};
const stateLabel={in_progress:'进行中',needs_attention:'待确认',complete:'已完成',upcoming:'待开始',failed:'未完成',cancelled:'已停止'};
const eventLabel={start:'开始',update:'进展',completed:'完成',waiting:'待确认',delivery:'交付',failed:'未完成'};
const get=id=>document.getElementById(id);
const el=(tag,cl,txt)=>{const e=document.createElement(tag);if(cl)e.className=cl;if(txt!=null)e.textContent=String(txt);return e};
const tNum=v=>Date.parse(v)||0,sort=(xs,k)=>[...xs].sort((a,b)=>tNum(b[k])-tNum(a[k])||String(a.id).localeCompare(String(b.id)));
const fmt=v=>!v||!tNum(v)?'—':new Intl.DateTimeFormat('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false,timeZone:'Asia/Shanghai'}).format(new Date(v));
const safe=v=>{try{const u=new URL(v);return u.protocol==='https:'?u.href:null}catch{return null}};
const active=g=>g.tasks.filter(t=>t.state==='in_progress').length,waiting=g=>g.tasks.filter(t=>t.state==='needs_attention').length;
const glyphs={sidebar:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M10 4v16"/>',office:'<path d="M12 3l9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8"/>',top:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 11h18M12 4v16"/>',window:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',reset:'<path d="M20 11a8 8 0 1 0-2.4 5.7M20 4v7h-7"/>',arrow:'<path d="M4 12h15m-5-5 5 5-5 5"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',pin:'<path d="M8 4h8M9 4v6l-3 4v1h12v-1l-3-4V4M12 15v5"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-2 7-2 9h16c0-2-2-2-2-9M10 21h4"/>'};
function icon(kind){const i=el('span','hqIcon');i.setAttribute('aria-hidden','true');i.innerHTML='<svg viewBox="0 0 24 24">'+(glyphs[kind]||glyphs.arrow)+'</svg>';return i;}
function button(text,label,fn,glyph,klass='hqControl'){const b=el('button',klass);b.type='button';b.setAttribute('aria-label',label);b.title=label;if(glyph)b.append(icon(glyph));if(text)b.append(el('span',null,text));b.onclick=fn;return b;}
function pressed(b,v){b?.setAttribute('aria-pressed',String(Boolean(v)));}
let selectedRole='jarvis',selectedTask=null,selectedReport=null,rootReady=false,stillOpen=false,visible=false,signature=null,controller=null,reports=null,reportSignature='',currentReportToken=0,returnRole='jarvis',returnBubble=null,contrastSerial=0;
let root,rolesHost,modal,modalHead,taskColumn,modalDetail,sceneHost,labels,sceneState,sceneCaption,sidebarButton,statusButton,statusPop,statusLabel,topbar,bottomBar,controlButtons={},connectors;
let model={tasks:[],events:[],synced_at:null},groups=new Map(),classes=new Map(),orphans=[],syncInfo={connection:'initial',reviewMode:false,recordStamp:'—',syncStamp:'—',readStamp:'—'},sceneInfo={ready:false,windowEnabled:false,kind:'loading',view:'office'},projection=null,oldRoleTasks=new Map(),bubbleEls=new Map(),roleEls=new Map();
function regroup(){groups=new Map(roles.map(r=>[r.id,{role:r,tasks:[],events:[]}])) ;classes.clear();orphans=[];const ids=new Map(),confirmed=new Map();for(const v of reports?.list()||[]){if(v.assignment_state!=='assigned'||!v.task_id||!groups.has(v.role_key))continue;if(confirmed.has(v.task_id)&&confirmed.get(v.task_id)!==v.role_key)confirmed.set(v.task_id,null);else if(!confirmed.has(v.task_id))confirmed.set(v.task_id,v.role_key);}for(const t of model.tasks){if(!t?.id)continue;const assigned=verifiedRoleAssign(t,confirmed),role=assigned.role;classes.set(t.id,assigned.classification);groups.get(role).tasks.push(t);ids.set(t.id,role);}for(const e of model.events){if(!e)continue;const role=ids.get(e.task_id);if(role)groups.get(role).events.push(e);else{orphans.push(e);groups.get('jarvis').events.push(e)}}for(const g of groups.values()){g.tasks=sort(g.tasks,'updated_at');g.events=sort(g.events,'occurred_at')}}
function rows(){return roles.map(r=>({...r,total:groups.get(r.id)?.tasks.length||0,active:groups.get(r.id)?active(groups.get(r.id)):0}));}
function showSceneStatus(s){sceneInfo={...sceneInfo,...s};if(!rootReady)return;sceneState.dataset.kind=s.kind||'loading';sceneCaption.textContent=s.kind==='ready'?'':s.text||'三维暂不可用；任务与汇报仍可查看。';sceneState.hidden=s.kind==='ready';const retry=sceneState.lastChild;if(retry)retry.hidden=!['error','lost','unavailable'].includes(s.kind);updateStatus();}
function controls(s){hqFreeCamera?.sync();s={...s,view:hqMode};sceneInfo={...sceneInfo,...s};for(const k of ['office','top','window','lite'])if(controlButtons[k]){controlButtons[k].disabled=!!controller?._starkRoleFocus;pressed(controlButtons[k],hqMode===k);}if(controlButtons.lite){controlButtons.lite.setAttribute('aria-label',hqMode==='lite'?'轻量版·静态图':'轻量版');controlButtons.lite.title=hqMode==='lite'?'轻量版·静态图':'轻量版';}for(const k of ['minus','plus','reset'])if(controlButtons[k])controlButtons[k].disabled=hqMode==='lite'||!s.ready||!!controller?._starkRoleFocus;if(rootReady)updateStatus();}
function updateStatus(){if(!statusButton||!statusPop)return;const failure=['offline','failed'].includes(syncInfo.connection),review=syncInfo.reviewMode||window.STARK_LOCAL_REVIEW||window.STARK_REVIEW_FIXTURE;if(review){statusLabel.textContent='验收示例';statusButton.dataset.kind='review'}else if(failure){statusLabel.textContent='数据暂未更新';statusButton.dataset.kind='offline'}else if(reports?.failed){statusLabel.textContent='汇报暂不可用';statusButton.dataset.kind='failed'}else if(hqMode==='lite'&&root?.dataset.gpuFallback){statusLabel.textContent='三维不受支持';statusButton.dataset.kind='ready'}else if(sceneInfo.renderProfile&&sceneInfo.renderProfile!=='high'){statusLabel.textContent=(sceneInfo.qualityMode==='auto'?'自动':'')+(sceneInfo.renderProfile==='low'?'节能画质':'平衡画质');statusButton.dataset.kind='ready'}else{statusLabel.textContent=syncInfo.connection==='initial'?'连接中':'同步 '+String(syncInfo.syncStamp||'—').slice(-8);statusButton.dataset.kind='ready'}
 renderHQSyncPanel();}
function createFreeCamera(H) {
  const {root,bar,button}=H, win=root.ownerDocument.defaultView, doc=root.ownerDocument;
  let session=null;
  const b=button('','自由相机',()=>session?exit(true):enter(),null);
  b.id='hqFreeCameraButton'; b.setAttribute('aria-pressed','false'); b.setAttribute('aria-controls','hqFreeCameraHelp');
  const icon=doc.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');icon.setAttribute('width','18');icon.setAttribute('height','18');icon.setAttribute('fill','none');icon.setAttribute('stroke','currentColor');icon.setAttribute('stroke-width','1.65');icon.setAttribute('stroke-linejoin','round');
  const shape=doc.createElementNS(icon.namespaceURI,'path');shape.setAttribute('d','M3.5 7.5h3.3l1.7-2.6h7l1.7 2.6h3.3v11.3h-17z M15.6 12.6a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 0 1 7.2 0z');icon.append(shape);b.append(icon);
  const help=doc.createElement('div');help.id='hqFreeCameraHelp';help.className='hqFlightHelp hqGlass';help.hidden=true;
  const hint=doc.createElement('span');hint.textContent='WASD 移动 / 空格上升 / C 或 Ctrl 下降（组合移动优先 C） / 拖动转向 / Esc 返回 / Tab 切换拍照模式';
  help.append(hint);bar.prepend(b);bar.append(help);
  function sync(){b.disabled=!H.available();b.setAttribute('aria-pressed',String(!!session));b.title=session?'退出自由相机并返回原视角':'自由相机';b.setAttribute('aria-label',b.title);help.hidden=!session;}
  function halt(s){s.keys.clear();if(s.frame!==null)win.cancelAnimationFrame(s.frame);s.frame=null;s.last=0;}
  function ungrab(s){if(!s.drag)return;const id=s.drag.id;s.drag=null;try{if(s.canvas.hasPointerCapture(id))s.canvas.releasePointerCapture(id)}catch{}}
  function blocked(s){return !s||s!==session||s.c.disposed||s.c.lost||doc.hidden||!s.c.activeVisible()||H.current()!==s.c||!H.available()||!!doc.querySelector('dialog[open],[aria-modal="true"]:not([hidden])');}
  function repaint(s){s.c._lastMove=win.performance.now();s.c.camera.updateMatrixWorld(true);s.c.scheduleDraw(true);}
  const keyNames=['KeyW','KeyA','KeyS','KeyD','Space','KeyC','ControlLeft','ControlRight'];
  function frame(s,now){
    s.frame=null;
    if(blocked(s)||doc.activeElement!==s.canvas||!s.keys.size){halt(s);return}
    const dt=Math.min(.05,Math.max(0,(now-s.last)/1000));s.last=now;
    const k=s.keys,deltaSide=+k.has('KeyD')-+k.has('KeyA'),deltaForward=+k.has('KeyW')-+k.has('KeyS'),deltaUp=+k.has('Space')-+(k.has('KeyC')||k.has('ControlLeft')||k.has('ControlRight'));
    const length=Math.hypot(deltaSide,deltaForward,deltaUp);
    if(length>0&&dt>0){const speed=4.8*dt/length,cy=Math.cos(s.yaw),sy=Math.sin(s.yaw),p=s.c.camera.position;
      const q=p.clone();q.x+=speed*(cy*deltaSide-sy*deltaForward);q.z+=speed*(-sy*deltaSide-cy*deltaForward);q.y+=speed*deltaUp;const next=s.c.resolveCameraMove?.(p,q,"free")??q;if(next.distanceToSquared(p)>1e-12){p.copy(next);repaint(s);}}
    if(s.keys.size)s.frame=win.requestAnimationFrame(t=>frame(s,t));
  }
  function setPhoto(s,enabled,focus=true,refresh=true){
    if(!s||s!==session||s.photo===enabled||(enabled&&blocked(s)))return false;
    ungrab(s);halt(s);s.photo=enabled;
    if(enabled){
      // HQ rail and HUD are overlays, not camera viewport geometry. No resize, GL redraw,
      // fullscreen or second renderer. Discard only an obsolete UI contrast sample.
      root.dataset.photoMode='true';s.c._sampleRequest=null;
      if(s.c._sampleTimer!=null){win.clearTimeout(s.c._sampleTimer);s.c._sampleTimer=null;}
    }else delete root.dataset.photoMode;
    if(focus&&!blocked(s)&&doc.activeElement!==s.canvas)s.canvas.focus({preventScroll:true});
    if(refresh)try{H.photoChanged?.(enabled)}catch{}
    return true;
  }
  function stopOrLeave(s,ev){ungrab(s);halt(s);if(ev&&ev.type==='pagehide')exit(false);}
  function enter(){
    const c=H.current();if(session||!H.available()||!c?.ready||!c.camera||!c.activeVisible()||!c.interactionEnabled||doc.querySelector('dialog[open]'))return false;
    const original=c.camera,canvas=c.renderer?.domElement;if(!canvas)return false;
    const s={c,canvas,original,view:c.view,topTarget:c.topTarget?.clone(),topAngle:c.topAngle,
      moved:c.userMoved,enabled:c.interactionEnabled,controls:c.controls,zoom:original.zoom,tab:canvas.getAttribute('tabindex'),active:doc.activeElement,
      exposure:c.renderer.toneMappingExposure,lit:c.localInteriorLights?.visible,keys:new Set(),frame:null,last:0,drag:null,photo:false,abort:new win.AbortController()};
    // A native perpendicular top view has no perspective lens. Build one through this viewer's own
    // camera factory, then match the original pose and apparent size at its original orbit plane.
    if(original.isOrthographicCamera){
      if(!c.setView('office'))return false;
      if(!c.prepareIndoorFreeCamera){const fov=2*Math.atan((original.top-original.bottom)/(2*original.zoom*Math.max(.05,original.position.distanceTo(s.topTarget))))*180/Math.PI;
      c.camera.fov=Math.max(5,Math.min(150,fov));c.camera.position.copy(original.position);c.camera.quaternion.copy(original.quaternion);}
    }else{c.camera=original.clone();}
    const cam=c.camera;cam.up.set(0,1,0);cam.near=Math.min(cam.near,.055);if((c.prepareIndoorFreeCamera?c.prepareIndoorFreeCamera(cam):c.stabilizeFreeCamera?.(cam))===false){if(c.controls!==s.controls)c.controls?.dispose();c.controls=s.controls;c.camera=s.original;c.view=s.view;c.userMoved=s.moved;c.renderer.toneMappingExposure=s.exposure;if(c.localInteriorLights)c.localInteriorLights.visible=s.lit;return false;}cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
    const right=cam.position.clone().set(1,0,0).applyQuaternion(cam.quaternion),fwd=cam.position.clone().set(0,0,-1).applyQuaternion(cam.quaternion);
    s.yaw=Math.atan2(-right.z,right.x);s.pitch=Math.asin(Math.max(-1,Math.min(1,fwd.y)));
    session=s;
    // Native orbit remains disabled; ambient clips are permitted only when this exact visible
    // session is idle, never under modal, held keys, drag, hidden, or disposed state.
    s.ambientIdle=()=>!blocked(s)&&s.drag===null&&s.keys.size===0;
    c._starkFreeCameraIdle=s.ambientIdle;
    c.userMoved=true;c.setInteractionEnabled(false);root.dataset.freeCamera='true';canvas.tabIndex=0;
    const signal=s.abort.signal,listen=(target,name,fn,opts={})=>target.addEventListener(name,fn,{...opts,signal});
    // Claim scene movement only while the canvas owns focus. Control/Shift chords must not
    // be sent to page handlers. Browser/OS-reserved accelerators may still take precedence;
    // C is the non-modifier descent key. Do not request fullscreen or global keyboard lock.
    const captureKey=e=>!blocked(s)&&!e.isComposing&&!e.altKey&&!e.metaKey&&e.target===canvas&&doc.activeElement===canvas&&keyNames.includes(e.code);
    const consume=e=>{e.preventDefault();e.stopImmediatePropagation();};
    listen(win,'keydown',e=>{
      if(blocked(s)||e.isComposing||e.altKey||e.metaKey)return;
      const ownsFocus=e.target===canvas&&doc.activeElement===canvas;
      // Tab belongs to free flight only while its actual canvas owns focus. Browser tab
      // combinations (Ctrl+Tab, Alt/Meta) and ordinary page/form navigation are untouched.
      if(e.key==='Tab'&&ownsFocus&&!e.ctrlKey){consume(e);if(!e.repeat)setPhoto(s,!s.photo);return;}
      if(e.key==='Escape'&&!e.target?.closest?.('input,textarea,select,[contenteditable]')){
        consume(e);if(e.repeat)return;if(s.photo){setPhoto(s,false);return;}exit(true);return;
      }
      if(!captureKey(e))return;
      consume(e);
      if(!s.keys.has(e.code)){s.keys.add(e.code);if(s.frame===null){s.last=win.performance.now();s.frame=win.requestAnimationFrame(t=>frame(s,t));}}
    },{capture:true,passive:false});
    listen(win,'keyup',e=>{
      // Clear previously held movement even when focus changes before keyup. Only own
      // the event if the scene is still the active keyboard target.
      if(s.keys.delete(e.code)&&!s.keys.size)halt(s);
      if(captureKey(e)||(e.key==='Tab'&&!blocked(s)&&e.target===canvas&&doc.activeElement===canvas&&!e.ctrlKey&&!e.altKey&&!e.metaKey))consume(e);
    },{capture:true,passive:false});
    listen(canvas,'pointerdown',e=>{
      if(e.pointerType==='touch'){exit(false);return} // original one-/two-finger control resumes on this same down
      if(blocked(s)||s.drag||e.button!==0)return;
      e.preventDefault();e.stopImmediatePropagation();canvas.focus({preventScroll:true});s.drag={id:e.pointerId,x:e.clientX,y:e.clientY};
      try{canvas.setPointerCapture(e.pointerId)}catch{}
    },{capture:true});
    listen(canvas,'pointermove',e=>{if(!s.drag||s.drag.id!==e.pointerId||blocked(s))return;const dx=e.clientX-s.drag.x,dy=e.clientY-s.drag.y;s.drag.x=e.clientX;s.drag.y=e.clientY;if(!dx&&!dy)return;
      s.yaw-=dx*.003;s.pitch=Math.max(-Math.PI/2+.001,Math.min(Math.PI/2-.001,s.pitch-dy*.003));cam.rotation.set(s.pitch,s.yaw,0,'YXZ');repaint(s);e.preventDefault();e.stopImmediatePropagation();
    },{capture:true});
    for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(canvas,name,e=>{if(s.drag?.id!==e.pointerId)return;ungrab(s);e.stopImmediatePropagation()},{capture:true});
    listen(canvas,'wheel',e=>{if(blocked(s)||e.metaKey)return;e.preventDefault();e.stopImmediatePropagation();if(e.deltaY)zoom(e.deltaY<0?1:-1);},{capture:true,passive:false});
    listen(canvas,'blur',()=>stopOrLeave(s));listen(win,'blur',()=>stopOrLeave(s));
    // A system snipping overlay or transient window blur must not put HUD back in the photo.
    // Clear held input immediately; only recover the canvas from passive body focus.
    listen(win,'focus',()=>{if(s.photo&&!blocked(s)&&(!doc.activeElement||doc.activeElement===doc.body))canvas.focus({preventScroll:true})});
    listen(doc,'focusin',e=>{if(e.target!==canvas){stopOrLeave(s);if(s.photo)setPhoto(s,false,false);}},{capture:true});
    listen(doc,'visibilitychange',()=>{if(doc.hidden)exit(false)});listen(win,'pagehide',e=>stopOrLeave(s,e));listen(canvas,'webglcontextlost',()=>exit(false));
    canvas.focus({preventScroll:true});sync();c.scheduleDraw();return true;
  }
  function exit(focusButton=false){
    const s=session;if(!s)return false;if(s.photo)setPhoto(s,false,false,false);session=null;halt(s);ungrab(s);s.abort.abort();
    const c=s.c;if(c?._starkFreeCameraIdle===s.ambientIdle)delete c._starkFreeCameraIdle;if(c&&!c.disposed){if(s.original.isOrthographicCamera&&c.controls!==s.controls)c.controls?.dispose();
      c.controls=s.controls;c.camera=s.original;c.view=s.view;c.userMoved=s.moved;
      if(s.topTarget){c.topTarget.copy(s.topTarget);c.topAngle=s.topAngle;}
      c.renderer.toneMappingExposure=s.exposure;if(c.localInteriorLights)c.localInteriorLights.visible=s.lit;
      // Preserve the orbit snapshot across resize without allowing office's automatic refit.
      const vp=c.viewport();if(c.camera.isPerspectiveCamera){c.camera.aspect=vp.w/vp.h;c._starkAcceptOrbit?.();}
      else{c.setTopFrustum();c.applyTopCamera();}
      c.camera.updateProjectionMatrix();c.camera.updateMatrixWorld(true);
      c.setInteractionEnabled(s.enabled&&!doc.querySelector('dialog[open]'));if(!c.lost)c.scheduleDraw();
    }
    if(s.tab===null)s.canvas.removeAttribute('tabindex');else s.canvas.setAttribute('tabindex',s.tab);
    delete root.dataset.freeCamera;delete root.dataset.photoMode;sync();if(focusButton&&b.isConnected&&!b.disabled)b.focus({preventScroll:true});return true;
  }
  function zoom(direction){if(!session)return false;const cam=session.c.camera,old=cam.fov;cam.fov=Math.max(12,Math.min(110,old*(direction>0?.90:1/.90)));session.c.stabilizeFreeCamera?.(cam,old);cam.updateProjectionMatrix();if(cam.fov!==old)repaint(session);return true;}
  function pose(){
    if(!session)return null;const c=session.c,cam=c.camera,{w,h}=c.viewport();
    return {schema:'stark-office.camera/1',sourceView:session.view,position:cam.position.toArray(),quaternion:cam.quaternion.toArray(),up:cam.up.toArray(),fov:cam.fov,zoom:cam.zoom,near:cam.near,far:cam.far,aspect:w/h,viewport:[w,h]};
  }
  sync();return {sync,enter,exit,zoom,pose,active:()=>!!session,photoActive:()=>!!session?.photo};
}
let hqFreeCamera=null;
function makeRoot(){if(rootReady)return;root=get('hqView');if(!root)return;root.dataset.mode=hqMode;
 const map=el('div','hqMap');sceneHost=el('div','hqSceneHost');sceneHost.id='hqSceneHost';installHQSceneRailDismiss(sceneHost);labels=el('div','hqWorldLabels');labels.id='hqWorldLabels';if(document.createElementNS){connectors=document.createElementNS('http://www.w3.org/2000/svg','svg');connectors.setAttribute('aria-hidden','true');connectors.setAttribute('style','position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible');labels.append(connectors)}sceneState=el('div','hqSceneState hqGlass');sceneState.dataset.kind='loading';sceneCaption=el('span',null,'正在加载办公室场景…');const retry=button('重试','重新加载三维场景',()=>retryScene(),'reset');retry.hidden=true;sceneState.append(sceneCaption,retry);liteTargets=el('div','hqLiteTargets');liteTargets.hidden=true;roleStateLayer=el('div','hqRoleStateLayer');roleStateLayer.hidden=true;sceneHost.append(labels,sceneState,liteTargets,roleStateLayer);map.append(sceneHost);if(typeof ResizeObserver==='function'){liteResize=new ResizeObserver(liteProjection);liteResize.observe(sceneHost)}else window.addEventListener('resize',liteProjection);
 topbar=el('div','hqTop');const tl=el('div','hqTopLeft');sidebarButton=button('', '打开或关闭任务侧栏',()=>window.toggleHQSidebar?.(),'sidebar','hqControl hqSidebar hqGlass');sidebarButton.id='hqSidebarButton';sidebarButton.setAttribute('aria-expanded','false');const brand=el('div','hqBrand hqGlass');brand.append(el('strong',null,'Agent Workspace'),el('span',null,'办公室'));
 const sbox=el('div','hqStatusBox');statusButton=button('', '查看同步状态',()=>{closeHQNoticePop(true);const show=statusButton.getAttribute('aria-expanded')!=='true';StarkMotion.pop(statusPop,statusButton,show);if(!show)closeHQQualityMenu();updateStatus();layoutReports()},null,'hqDataStatus hqGlass');statusButton.setAttribute('aria-expanded','false');statusLabel=el('span',null,'连接中');statusButton.replaceChildren(el('span','hqStatusDot'),statusLabel);statusPop=el('div','hqDataPop');statusPop.hidden=true;sbox.append(statusButton,statusPop);tl.append(sidebarButton,brand,sbox);initHQNotices(tl);
 const views=el('div','hqTabsControl hqGlass');controlButtons.office=button('办公室','办公室视角',()=>selectHQView('office'),'office');controlButtons.top=button('俯视','俯视办公空间',()=>selectHQView('top'),'top');controlButtons.window=button('落地窗','落地窗视角',()=>selectHQView('window'),'window');controlButtons.lite=button('轻量版','轻量版',()=>selectHQView('lite'),'office');controlButtons.lite.dataset.view='lite';const liteSuffix=el('span','hqLiteSuffix','·静态图');liteSuffix.setAttribute('aria-hidden','true');liteSuffix.addEventListener('transitionend',e=>{if(e.propertyName==='max-inline-size'||e.propertyName==='max-width')layoutReports()});controlButtons.lite.lastChild.append(liteSuffix);views.append(controlButtons.office,controlButtons.window,controlButtons.top,controlButtons.lite);topbar.append(tl,views);
 bottomBar=el('div','hqBottom');rolesHost=el('div','hqRoleList hqGlass');rolesHost.setAttribute('role','group');rolesHost.setAttribute('aria-label','七个职责成员');rolesHost.addEventListener('focusin',e=>{const b=e.target.closest?.('.hqRole');if(!b||rolesHost.scrollWidth<=rolesHost.clientWidth)return;const a=rolesHost.getBoundingClientRect(),r=b.getBoundingClientRect(),left=a.left+rolesHost.clientLeft+5,right=a.left+rolesHost.clientLeft+rolesHost.clientWidth-5;if(r.left<left)rolesHost.scrollLeft+=r.left-left;else if(r.right>right)rolesHost.scrollLeft+=r.right-right;});const ctrl=el('div','hqControls hqGlass');controlButtons.plus=button('', '放大',()=>hqFreeCamera?.zoom(1)||controller?.zoom(1),'plus');controlButtons.minus=button('', '缩小',()=>hqFreeCamera?.zoom(-1)||controller?.zoom(-1),'minus');controlButtons.reset=button('', '复位视角',()=>{hqFreeCamera?.exit();controller?.reset()},'reset');ctrl.append(controlButtons.plus,controlButtons.minus,controlButtons.reset);bottomBar.append(rolesHost,ctrl);hqFreeCamera=createFreeCamera({root,bar:ctrl,button,current:()=>controller,available:()=>rootReady&&visible&&hqMode!=='lite'&&!!controller?.ready&&!controller?.lost&&!stillOpen&&!controller?._starkRoleFocus,photoChanged:on=>{if(!on)layoutReports(true)}});
 modal=el('dialog','hqModal');modal.id='hqModal';modal.setAttribute('aria-labelledby','hqModalTitle');const mh=el('div','hqModalHead');modalHead=el('div','hqModalIdentity');const close=button('','关闭个人资料',()=>closeRole(),'close','hqClose');close.dataset.hqFocus='close';const actions=el('div','hqModalActions');actions.append(close);mh.append(modalHead,actions);
 const mb=el('div','hqModalBody');taskColumn=el('div','hqTaskColumn');taskColumn.setAttribute('role','listbox');taskColumn.setAttribute('aria-label','岗位任务和汇报');modalDetail=el('div','hqModalDetail');modalDetail.setAttribute('aria-label','选中任务或报告的详情');mb.append(taskColumn,modalDetail);modal.append(mh,mb);
 modal.addEventListener('close',()=>{if(!modal.open)finishClose()});modal.addEventListener('cancel',e=>{e.preventDefault();closeRole()});modal.addEventListener('click',e=>{if(e.target===modal){const b=modal.getBoundingClientRect?.();if(b&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))closeRole();}});
 root.replaceChildren(map,topbar,bottomBar,modal);rootReady=true;startRailLayoutObserver();startHQWeatherClock();controls({ready:false,view:hqMode,windowEnabled:false});reports=new ReportStore({fixtures:window.STARK_REVIEW_REPORTS||null,onChange:reportsChanged});renderRoles();updateStatus();startScene();
}
function zoneRect(n){if(!n||!root?.getBoundingClientRect||!n.getBoundingClientRect||n.hidden)return null;const a=root.getBoundingClientRect(),b=n.getBoundingClientRect();if(!b.width||!b.height)return null;return {x:b.left-a.left,y:b.top-a.top,width:b.width,height:b.height};}
function contrastTargets(){return hqGlassTargets()}
function applyContrast(samples){applyRoleGlassSamples(samples)}
function onProjection(value){projection=value;layoutReports();}
function reportSig(){return JSON.stringify(reports?.list().map(r=>[r.id,r.sequence,r.summary,r.viewed_at,reports.localViewed.has(r.id),reports.pendingAck.has(r.id)])||[]);}
function reportsChanged(){const sig=reportSig(),changed=sig!==reportSignature;reportSignature=sig;updateStatus();if(changed){regroup();renderRoles();reconcileBubbles();if(stillOpen)renderModal(true);controller?.updateRoles?.(rows(),selectedRole);window.starkWorkspaceRoleChanged?.();}}
function makeBubble(r){const role=roles.find(x=>x.id===r.role_key),b=el('article','hqBubble hqGlass');b.dataset.reportId=r.id;b.dataset.role=r.role_key;b.dataset.contrastId='report-'+r.id;b.setAttribute('role','group');b.setAttribute('aria-label',role.name+' 已送达汇报：'+r.title);const badge=el('span','hqBubbleBadge '+role.id,role.mark);badge.style.setProperty?.('--badge-bg',role.color);badge.setAttribute('aria-hidden','true');const inner=el('div','hqBubbleMain'),text=el('div','hqBubbleText',r.summary);text.tabIndex=0;text.setAttribute('role','region');text.setAttribute('aria-label','汇报摘要，可滚动');const meta=el('span','hqBubbleMeta',r.attachments_count?'附件 · '+r.attachments_count:'已送达汇报');inner.append(text,meta);const arrow=button('','查看完整汇报',e=>{e?.stopPropagation?.();openReport(r.id,arrow)},'arrow','hqBubbleArrow');arrow.setAttribute('aria-label','查看 '+role.name+' 完整汇报');b.append(badge,inner,arrow);b._arrow=arrow;let start=null;
 b.addEventListener('pointerdown',e=>{e.stopPropagation();start={x:e.clientX,y:e.clientY,scroll:text.scrollTop}});b.addEventListener('pointercancel',()=>{start=null});b.addEventListener('pointerup',e=>{e.stopPropagation();if(!start)return;const moved=Math.hypot(e.clientX-start.x,e.clientY-start.y)>7||text.scrollTop!==start.scroll;start=null;if(!moved&&!arrow.contains?.(e.target))openReport(r.id,b);});b.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});b.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});return b;}
function reconcileBubbles(){if(rootReady)layoutReports();}
let starkBubblePlacement=null;
function starkHideNotice(b){if(!b.hidden)b.hidden=true;if(b.style.visibility!=='hidden')b.style.visibility='hidden';}
function starkClearNoticeConnectors(){if(connectors?.firstChild)connectors.replaceChildren();}
function starkSyncNoticeConnectors(lines){
 if(!connectors||!document.createElementNS)return;
 const attrs=['x1','y1','x2','y2'];
 for(let i=0;i<lines.length;i++){
  let node=connectors.children[i];
  if(!node){node=document.createElementNS('http://www.w3.org/2000/svg','line');node.setAttribute('stroke','#ffffffa8');node.setAttribute('stroke-width','1.2');connectors.append(node);}
  for(let k=0;k<4;k++){const v=String(lines[i][k]);if(node.getAttribute(attrs[k])!==v)node.setAttribute(attrs[k],v);}
 }
 while(connectors.children.length>lines.length)connectors.lastElementChild.remove();
}
function layoutReports(skipGlass=false){
 if(!rootReady||root.dataset.photoMode==="true")return;
 const statusBoxes=renderWorldRoleStatuses();if(skipGlass!==true)requestHQGlass();
 const layout=hqMode==='lite'?liteBubbleLayout:window.StarkReportLayout?.layoutBubbles;
 if(!visible||stillOpen||!projection||!sceneInfo.ready||!layout){for(const b of bubbleEls.values())starkHideNotice(b);starkClearNoticeConnectors();starkBubblePlacement=null;return;}
 syncHQNoticeBubbles();
 if(!bubbleEls.size){starkClearNoticeConnectors();starkBubblePlacement=null;return;}
 const candidates=[];
 for(const [id,b] of bubbleEls){
  const r=hqNoticeStore?.items.get(id);if(!r)continue;
  if(b.hidden){if(b.style.visibility!=='hidden')b.style.visibility='hidden';b.hidden=false;}
  const w=Math.max(178,b.offsetWidth||220),h=Math.max(48,b.offsetHeight||66);
  candidates.push({id,role:r.role_key,width:Math.min(300,w),height:Math.min(160,h),priority:hqNoticePriority(r)});
 }
 const obstacles=[...statusBoxes];
 for(const n of [topbar,bottomBar]){if(!n)continue;for(const child of n.children){const r=zoneRect(child);if(r)obstacles.push(r)}}
 const statusRect=zoneRect(statusPop);if(statusRect&&!statusPop.hidden)obstacles.push(statusRect);
 const noticeRect=zoneRect(hqNoticePop);if(noticeRect&&!hqNoticePop.hidden)obstacles.push(noticeRect);
 const railRect=railObstacle();if(railRect)obstacles.push(railRect);
 const input={width:projection.width,height:projection.height,anchors:projection.anchors,bubbles:candidates,obstacles,gap:hqMode==='lite'?8:9};
 // Comparisons use exact, ordered layout inputs, including obstacle and
 // measured bubble dimensions, so font/resize/rail changes cannot be missed.
 const key=JSON.stringify(input,(_,v)=>typeof v==='number'&&!Number.isFinite(v)?String(v):v);
 if(starkBubblePlacement?.layout!==layout||starkBubblePlacement.key!==key)starkBubblePlacement={layout,key,result:layout(input)};
 const used=new Set(),lines=[];
 for(const item of starkBubblePlacement.result.placed.slice(0,projection.width<=480?1:projection.width<=900?2:3)){
  const b=bubbleEls.get(item.id);if(!b)continue;
  used.add(item.id);if(b.hidden)b.hidden=false;
  if(b.style.visibility!=='visible')b.style.visibility='visible';
  const transform='translate('+Math.round(item.x)+'px, '+Math.round(item.y)+'px)';
  if(b.style.transform!==transform)b.style.transform=transform;
  if(b.dataset.tail!==item.tailSide)b.dataset.tail=item.tailSide;
  markHQNoticeVisible(item.id,b);
  const tail=Math.round(['top','bottom'].includes(item.tailSide)?item.tailX-item.x:item.tailY-item.y)+'px';
  if(b.style.getPropertyValue('--tail-offset')!==tail)b.style.setProperty('--tail-offset',tail);
  const head=projection.anchors.find(a=>a.id===item.role);
  if(head&&Math.hypot(head.x-item.tailX,head.y-item.tailY)>18)lines.push([item.tailX,item.tailY,head.x,head.y]);
 }
 starkSyncNoticeConnectors(lines);
 for(const [id,b] of bubbleEls)if(!used.has(id))starkHideNotice(b);
}
function renderRoles(){if(!rolesHost)return;for(const r of roles){let b=roleEls.get(r.id);if(!b){b=el('button','hqRole');b.type='button';b.dataset.hqRole=r.id;b.append(el('span',null,r.short),el('span','hqRoleNotice'));b.lastChild.hidden=true;b.onclick=()=>openRole(r.id,null,null,b);rolesHost.append(b);roleEls.set(r.id,b);}const count=reports?.unread(r.id).length||0,noticeCount=hqNoticeStore?.roleUnread(r.id)||0;b.lastChild.hidden=!(count||noticeCount);const identity=hqRoleTitle(r),roleState=hqRoleState(r.id);b.setAttribute('aria-label','查看 '+r.name+' '+identity.description+'，'+roleState.status_label+(count?'，'+count+' 条未查看汇报':'')+(noticeCount?'，已载入 '+noticeCount+' 条未读角色通知':''));b.title=r.name;pressed(b,r.id===selectedRole&&stillOpen);}}
function openReport(id,source=null){const r=reports?.items.get(id);if(!r)return;openRole(r.role_key,r.task_id,r.id,source);}
function finishClose(){stillOpen=false;controller?.endRoleFocus?.(hqSceneActive());delete modal.dataset.roleFocus;controller?.setInteractionEnabled?.(true);renderRoles();layoutReports();if(!visible){returnBubble=null;return}const b=returnBubble&&bubbleEls.get(returnBubble);if(returnSource?.matches?.('button')&&StarkMotion.rect(returnSource))returnSource.focus({preventScroll:true});else if(b&&!b.hidden)b._arrow?.focus?.({preventScroll:true});else roleEls.get(returnRole)?.focus?.({preventScroll:true});returnBubble=null;returnSource=null;}
function badge(task){const d=taskDisplay(task),s=el('span','hqStatus',d.label);s.dataset.state=d.style==='pending'?'needs_attention':d.key==='working'?'in_progress':d.key;return s;}
function roleTasks(g){const running=g.tasks.filter(t=>['in_progress','needs_attention','upcoming'].includes(t.state));const history=g.tasks.filter(t=>!['in_progress','needs_attention','upcoming'].includes(t.state));return [['进行中 / 待处理',running],['历史任务',history]];}
function classification(t){const c=classes.get(t.id);return c==='auto'?'自动归类 · 待核验':c==='unassigned'?'待归类 · 全局协调台':'';}
function eventTimeline(events){const timeline=el('div','hqTimeline');if(!events.length)timeline.append(el('p','hqEmpty','暂无已同步动态。'));for(const e of events){const item=el('article','hqEvent');item.dataset.kind=e.kind;item.append(el('strong',null,e.title),el('div','hqDetailMeta',(eventLabel[e.kind]||'记录')+' · '+fmt(e.occurred_at)));if(e.detail)item.append(el('p',null,e.detail));const target=safe(e.link);if(target){const a=el('a',null,e.kind==='delivery'?'打开交付物':'打开相关材料');a.href=target;a.target='_blank';a.rel='noopener noreferrer';a.dataset.hqFocus='event:'+e.id;item.append(a)}timeline.append(item)}return timeline;}
function focusByKey(key){if(!key||!modal)return;for(const node of (window.starkTaskChatRole?.host()||modal).querySelectorAll('[data-hq-focus]'))if(node.dataset.hqFocus===key){node.focus({preventScroll:true});return;}}
function originalButton(id){const go=button('查看原任务','查看原任务',()=>{closeRole();if(typeof choose==='function')choose(id)},'arrow','hqControl hqOriginal');go.dataset.hqFocus='open-original';return go;}
function renderModal(preserve){if(roleArchiveSelection!=='work'&&roleArchiveSelection!=='notice')roleArchiveSelection=null;const g=groups.get(selectedRole);if(!g||!modal)return;const r=g.role,oldRight=preserve?modalDetail.scrollTop:0,oldLeft=preserve?taskColumn.scrollTop:0,activeEl=document.activeElement,focusKey=preserve&&(window.starkTaskChatRole?.host()||modal).contains(activeEl)?activeEl?.dataset?.hqFocus:null;
 if(!roleArchiveSelection&&!g.tasks.some(t=>t.id===selectedTask))selectedTask=roleTasks(g).flatMap(x=>x[1])[0]?.id||null;if(selectedTask)oldRoleTasks.set(selectedRole,selectedTask);if(selectedReport&&!reports?.items.has(selectedReport))selectedReport=null;
 modalHead.replaceChildren();if(window.starkTaskChatRole?.profileActive())window.starkTaskChatRole.renderProfile(r);else{const h=el('h2',null,r.name);h.id='hqModalTitle';modalHead.append(h,hqRoleHeader(r),hqRoleModelHeader(r));}updateHQModalState(r);taskColumn.replaceChildren();appendRoleArchiveNav(g);requestHQGlass();
 const reportRows=reports?.list(selectedRole)||[];if(reportRows.length){const reportSection=el('section','hqRoleTaskSection');reportSection.dataset.roleWorkSection='reports';reportSection.setAttribute('role','group');reportSection.setAttribute('aria-label','已送达汇报');reportSection.append(el('div','hqTaskGroup','已送达汇报'));taskColumn.append(reportSection);for(const v of reportRows){const b=el('button','hqTask');b.type='button';b.dataset.hqFocus='report:'+v.id;b.dataset.hqReport=v.id;b.setAttribute('role','option');b.setAttribute('aria-selected',String(selectedReport===v.id));b.append(el('strong','hqInlineWorkTitle',v.title),el('time','hqRoleCardTime',fmt(v.delivered_at)));if(!v.viewed_at&&!reports.localViewed.has(v.id))b.append(el('small','hqReportUnread','未查看'));if(v.assignment_state==='unassigned')b.append(el('small','hqTaskClass','未归类'));b.onclick=()=>{cancelRoleSelectionReads();roleArchiveSelection=null;selectedRoleWork=null;selectedReport=v.id;selectedTask=v.task_id||selectedTask;renderModal(false);focusByKey('report:'+v.id);loadReport(v.id,true)};reportSection.append(b);}}
 appendRoleInlineWork(g);
 modalDetail.replaceChildren();if(roleArchiveSelection){renderRoleArchive();}else if(selectedReport){renderReportBody(selectedReport);}else{const task=g.tasks.find(t=>t.id===selectedTask);if(!task)modalDetail.append(el('p','hqEmpty','这个岗位还没有已同步的任务记录。'));else{const row=el('div','hqDetailTitle');row.append(el('h3',null,task.title),originalButton(task.id));const meta=el('div','hqDetailMeta');meta.append(badge(task),el('time','hqRoleCardTime','最后更新 '+fmt(task.updated_at)));const cat=classification(task);if(cat)meta.append(el('span','hqTaskClass',cat));modalDetail.append(row,meta,el('p','hqDetailSummary',task.summary||'暂无任务摘要。'));const link=safe(task.link);if(link){const a=el('a','hqMaterial','打开相关资料');a.href=link;a.target='_blank';a.rel='noopener noreferrer';a.dataset.hqFocus='task-link';modalDetail.append(a)}modalDetail.append(el('h4','hqDetailSub','最近动态'),eventTimeline(sort(model.events.filter(e=>e.task_id===task.id),'occurred_at')));}
 if(selectedRole==='jarvis'&&orphans.length)modalDetail.append(el('h4','hqDetailSub','未关联任务的实际动态'),eventTimeline(sort(orphans,'occurred_at')));}
 if(window.starkTaskChatRole?.profileActive())window.starkTaskChatRole.syncActivity();modalDetail.scrollTop=oldRight;taskColumn.scrollTop=oldLeft;focusByKey(focusKey);}
function renderReportBody(id){const v=reports.items.get(id);if(!v)return;const row=el('div','hqDetailTitle');row.append(el('h3',null,v.title));if(v.task_id&&model.tasks.some(t=>t.id===v.task_id))row.append(originalButton(v.task_id));modalDetail.append(row,el('div','hqDetailMeta','聊天送达 '+fmt(v.delivered_at)+(v.assignment_state==='unassigned'?' · 未归类':'')));const d=reports.details.get(id);if(!d){modalDetail.append(el('p','hqEmpty','正在读取已送达原文…'));return;}
 modalDetail.append(el('div','hqReportFull',d.body));if(d.attachments.length){modalDetail.append(el('h4','hqDetailSub','附件'));const box=el('div','hqReportAttachments');for(const a of d.attachments){const item=el('div');const url=safe(a.verified_url);if(url){const link=el('a',null,a.name);link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.dataset.hqFocus='report-file:'+id+':'+a.name;item.append(link)}else item.append(el('strong',null,a.name),el('small',null,'来自原已送达对话，未提供已核验的站内打开链接。'));box.append(item);}modalDetail.append(box);}
 if(reports.pendingAck.has(id)){const retry=button('重试查看同步','重试确认已查看',async()=>{await reports.ack(id);if(selectedReport===id&&stillOpen)renderModal(true)},null,'hqControl hqReportRetry');retry.dataset.hqFocus='ack-retry';modalDetail.append(el('p','hqReportWarning','最新查看状态尚未同步。'),retry);}}
async function loadReport(id,markViewed){const token=++currentReportToken;try{await reports.detail(id);if(token!==currentReportToken||!stillOpen||selectedReport!==id)return;renderModal(true);if(markViewed){await reports.ack(id);if(token===currentReportToken&&stillOpen&&selectedReport===id)renderModal(true)}}catch(e){if(token!==currentReportToken||!stillOpen||selectedReport!==id)return;modalDetail.replaceChildren(el('p','hqEmpty','汇报正文暂不可用，已保留报告摘要。'),button('重试','重试读取已送达正文',()=>loadReport(id,markViewed),null,'hqControl hqReportRetry'));}}
/* Added inside the approved HQ module; rendering/physics remain in the
   version-pinned viewer. Lite is a real, separately delivered static view. */
const modeKey='stark-tower-hq-view-v8';
const allowedModes=['office','top','window','lite'];
function savedView(){try{const mode=localStorage.getItem(modeKey);if(allowedModes.includes(mode))return mode}catch{}return 'lite'}
let hqInitialSnapshotSettled=false,hqRecoveryMode=null;let hqRecoveryReason=null;
const hqRecoveryStyle=document.createElement("style");hqRecoveryStyle.textContent="#hqView .hqSceneState[data-kind=recovery]{left:auto;right:16px;top:72px;transform:none;max-width:min(290px,calc(100% - 32px));padding:8px 10px;gap:4px;align-items:flex-end;text-align:right;font-size:12px;z-index:4}@media(max-width:780px){#hqView .hqSceneState[data-kind=recovery]{right:10px;top:100px;max-width:220px}}";document.head.append(hqRecoveryStyle);
function createHQNetworkReader({stallMs=18000,fetcher=globalThis.fetch}={}){
 return async function monitoredFetch(path,opts={}){
  const outer=opts.signal,abort=new AbortController();
  let timer=null,finished=false;
  const clear=()=>{clearTimeout(timer);timer=null;};
  const dispose=()=>{if(finished)return;finished=true;clear();outer?.removeEventListener('abort',cancel);};
  const arm=()=>{clear();timer=setTimeout(()=>abort.abort(Error('Scene resource stalled')),stallMs);};
  const cancel=()=>abort.abort(outer.reason||Error('Scene load cancelled'));
  if(outer?.aborted)cancel();else outer?.addEventListener('abort',cancel,{once:true});
  arm();
  try{
   const res=await fetcher(path,{...opts,signal:abort.signal});
   if(!res.ok||!res.body?.getReader){dispose();return res;}
   const reader=res.body.getReader();arm();
   // Preserve exact headers and bytes so the existing digest/GLB verifier
   // remains authoritative; never cache or synthesize incomplete resources.
   const stream=new ReadableStream({
    async pull(c){
     try{
      const next=await reader.read();
      if(next.done){dispose();reader.releaseLock();c.close();return;}
      if(abort.signal.aborted)throw abort.signal.reason;
      if(next.value?.byteLength)arm();
      c.enqueue(next.value);
     }catch(error){dispose();try{await reader.cancel(error)}catch{}try{reader.releaseLock()}catch{}c.error(error);}
    },
    async cancel(reason){abort.abort(reason);dispose();try{await reader.cancel(reason)}finally{try{reader.releaseLock()}catch{}}}
   });
   return new Response(stream,{status:res.status,statusText:res.statusText,headers:res.headers});
  }catch(error){dispose();throw error;}
 };
}
const hqNetworkRead=createHQNetworkReader();
let hqMode=savedView(),hqGeneration=0,hqStarting=null,manifestPromise=null,viewerPromise=null;
// Same-document routes keep one decoded scene, never a second context.
 // A truly background browser tab still releases after a bounded grace;
 // explicit Lite and page disposal release immediately.
const HQ_SCENE_KEEPALIVE_MS=20000;
// Executable code is an application-release resource, not a scene-pack choice.
// Update this pin and local/scene-pack.mjs together when the shipped viewer changes.
const HQ_TRUSTED_VIEWER_PIN=Object.freeze({url:'/assets/hq-viewer.fbb1da300c630d30.js',sha256:'fbb1da300c630d3007573ff15594d6205443c332fe33b46d5471a70db12e872c',bytes:835875,mime:'text/javascript;charset=utf-8'});
function assertHQViewer(manifest){const v=manifest?.viewer,p=HQ_TRUSTED_VIEWER_PIN;if(!v||v.url!==p.url||v.sha256!==p.sha256||v.bytes!==p.bytes||v.mime!==p.mime)throw Error('Scene viewer is not the bundled trusted viewer');return p;}
let hqReleaseTimer=null,hqReleaseDueAt=0;
function hqSceneActive(){return visible&&!document.hidden}
function cancelHQSceneRelease(){
 if(hqReleaseTimer!==null){clearTimeout(hqReleaseTimer);hqReleaseTimer=null}hqReleaseDueAt=0
}
function syncHQSceneActivity(){
 if(!rootReady)return;
 const active=hqSceneActive();if(!active)hqFreeCamera?.exit();root.dataset.sceneActive=String(active);
 // A background timeout can be throttled, so apply the deadline on wake too.
 if(hqReleaseDueAt&&Date.now()>=hqReleaseDueAt&&controller)clearScene();
 if(active){
  if(controller?.lost)clearScene();
  cancelHQSceneRelease();
  controller?.setVisible?.(true);
  startScene();
  if(hqMode==='lite')liteProjection();
  if(typeof refreshHQWeather==='function')refreshHQWeather();
  return;
 }
 controller?.setVisible?.(false);
 if(hqMode==='lite'){if(typeof cancelHQWeatherSwap==='function')cancelHQWeatherSwap();if(hqStarting!==null&&!liteShown){clearScene();clearLite()}return;}
 // Ordinary navigation is a warm pause, including the current initialization.
 // A loader already decoding may finish that single stage; the next stage
 // waits at the viewer's foreground gate. No WebGL startup off-HQ.
 if(hqStarting!==null){clearScene();return;}
 if(!document.hidden){cancelHQSceneRelease();return}
 if(!controller||hqReleaseTimer!==null)return;
 hqReleaseDueAt=Date.now()+HQ_SCENE_KEEPALIVE_MS;
 hqReleaseTimer=setTimeout(()=>{
  hqReleaseTimer=null;
  if(document.hidden&&controller)clearScene();else hqReleaseDueAt=0;
 },HQ_SCENE_KEEPALIVE_MS);
}
let liteImage=null,litePending=null,cancelLiteLoad=null,liteTargets=null,liteAsset=null,liteResize=null,liteShown=false;
let liteResizeTimer=null,liteViewportKey='';
let modalSource=null,returnSource=null,modalClosing=false,roleMotionSerial=0;
function rememberView(mode){hqMode=mode;try{localStorage.setItem(modeKey,mode)}catch{}if(root)root.dataset.mode=mode}
function assetURL(spec,extension){
 if(!spec||typeof spec.url!=='string'||!Number.isSafeInteger(spec.bytes)||spec.bytes<=0||!(/^[a-f0-9]{64}$/.test(spec.sha256||'')))throw Error('Invalid verified scene asset');
 const u=new URL(spec.url,location.origin);if(u.origin!==location.origin||u.search||u.hash||!u.pathname.startsWith('/assets/')||!u.pathname.endsWith(extension)||!u.pathname.includes(spec.sha256.slice(0,12)))throw Error('Invalid same-origin scene asset URL');return u.pathname;
}
function getHQManifest(){
 if(!manifestPromise)manifestPromise=hqNetworkRead('/assets/v18/scene-manifest.json',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('Scene manifest unavailable');return r.json()}).then(m=>{if(!m||typeof m!=='object')throw Error('Invalid scene manifest');return m}).catch(e=>{manifestPromise=null;throw e});
 return manifestPromise;
}
function loadHQViewer(manifest){
 const trusted=assertHQViewer(manifest);
 if(typeof window.StarkSceneController==='function')return Promise.resolve();
 if(!viewerPromise){
  const url=trusted.url;viewerPromise=new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src=url;script.async=true;script.integrity="sha256-"+btoa(String.fromCharCode(...trusted.sha256.match(/../g).map(x=>parseInt(x,16))));
   const deadline=setTimeout(()=>{script.remove();reject(Error('Viewer load timeout'));},18000);script.addEventListener('load',()=>{clearTimeout(deadline);typeof window.StarkSceneController==='function'?resolve():(script.remove(),reject(Error('Viewer API unavailable')));},{once:true});
   script.addEventListener('error',()=>{clearTimeout(deadline);script.remove();reject(Error('Viewer unavailable'))},{once:true});document.head.append(script);
  }).catch(e=>{viewerPromise=null;throw e});
 }
 return viewerPromise;
}
// Close the rail only for an actual click/tap on the model, never a
// camera gesture, pinch, or control. Do not consume the renderer's event.
function installHQSceneRailDismiss(host){
 let gesture=null;const threshold=6;
 const free=e=>!hqFreeCamera?.active()&&!e.target?.closest?.('button,a,input,select,textarea,dialog,[role=button],.hqSceneState,.hqBubble,.hqWorldStatus');
 host.addEventListener('pointerdown',e=>{if(gesture||e.isPrimary===false||e.button!==0||!free(e)){gesture=null;return;}gesture={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};},{capture:true,passive:true});
 host.addEventListener('pointermove',e=>{if(gesture&&e.pointerId===gesture.id&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>threshold)gesture.moved=true;},{capture:true,passive:true});
 host.addEventListener('pointercancel',()=>{gesture=null},{capture:true,passive:true});
 host.addEventListener('pointerup',e=>{const g=gesture;gesture=null;if(g&&g.id===e.pointerId&&!g.moved&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<=threshold&&free(e)){window.closeHQSidebarFromScene?.();if(!e.target?.closest?.('.hqDataPop,.hqStatusBox')){const closeSync=!!statusPop&&!statusPop.hidden,closeNotice=!!hqNoticePop&&!hqNoticePop.hidden;if(closeSync){StarkMotion.hidePop(statusPop,statusButton);closeHQQualityMenu(false);}if(closeNotice)closeHQNoticePop(true);else if(closeSync)layoutReports();}}},{capture:true,passive:true});
}
function clearScene(){hqFreeCamera?.exit();
 cancelHQSceneRelease();++hqGeneration;hqStarting=null;if(root)delete root.dataset.weatherStarting;const old=controller;controller=null;old?.dispose?.();if(typeof weatherController!=='undefined'){weatherController=null;weather3DActual=null;weather3DPending=null}projection=null;sceneInfo={ready:false,windowEnabled:false,kind:'loading',view:hqMode};layoutReports();
}
function clearLite(){
 if(liteResizeTimer!==null){clearTimeout(liteResizeTimer);liteResizeTimer=null}liteViewportKey='';if(root)delete root.dataset.liteLayout;
 if(typeof cancelHQWeatherSwap==='function'){cancelHQWeatherSwap();weatherLiteActual=null;}liteShown=false;liteAsset=null;if(cancelLiteLoad){cancelLiteLoad();cancelLiteLoad=null}if(litePending){litePending.removeAttribute('src');litePending=null}if(liteImage){liteImage.hidden=true;liteImage.removeAttribute('src')}
 if(liteTargets){liteTargets.hidden=true;liteTargets.replaceChildren()}projection=null;
}
// The renderer provides a true expanded camera frame for each aspect family.
// Scope every scale/crop and all role/glass coordinates to that exact image.
function liteViewport(){
 const w=typeof sceneHost!=='undefined'?sceneHost?.clientWidth:0,h=typeof sceneHost!=='undefined'?sceneHost?.clientHeight:0;
 return {width:w||0,height:h||0};
}
function liteCore(spec){
 const c=spec?.core;
 if(c&&[c.x,c.y,c.w,c.h].every(Number.isFinite)&&c.x>=0&&c.y>=0&&c.w>0&&c.h>0&&c.x+c.w<=1.000001&&c.y+c.h<=1.000001)return c;
 return {x:0,y:0,w:1,h:1};
}
function liteFrame(spec,width,height){
 if(!(width>0&&height>0&&spec?.width>0&&spec?.height>0))return null;
 const core=liteCore(spec),cover=Math.max(width/spec.width,height/spec.height);
 // Maximally fit the *approved core* within the viewport, using the real
 // overscan around it. If an unusual aspect lies beyond the supplied range,
 // fall back to uniform cover (never stretch or paint fabricated borders).
 const scale=Math.max(cover,Math.min(width/(spec.width*core.w),height/(spec.height*core.h)));
 const pw=spec.width*scale,ph=spec.height*scale;
 const fit=(v,p,c,span)=>Math.max(Math.min(0,v-p),Math.min(0,v/2-p*(c+span/2)));
 const ox=fit(width,pw,core.x,core.w),oy=fit(height,ph,core.y,core.h);
 const coreBox={x:ox+core.x*pw,y:oy+core.y*ph,width:core.w*pw,height:core.h*ph};
 const iw=Math.max(0,Math.min(width,coreBox.x+coreBox.width)-Math.max(0,coreBox.x)),ih=Math.max(0,Math.min(height,coreBox.y+coreBox.height)-Math.max(0,coreBox.y));
 return {width,height,scale,pw,ph,ox,oy,coreBox,coreFraction:Math.min(1,iw*ih/(coreBox.width*coreBox.height))};
}
function chooseResponsiveLite(m,mode,viewport=liteViewport()){
 let original=null;
 try{original=lightImageSpec({lite:mode==='day'?m?.liteDay:m?.lite})}catch{}
 const {width,height}=viewport||{};
 if(!(width>0&&height>0)){if(original)return original;throw Error('No lightweight image');}
 const ratio=width/height;
 // Only the nearly exact approved native composition may bypass overscan.
 if(original&&Math.abs(Math.log(ratio/(original.width/original.height)))<=.005)return original;
 const candidates=[];
 for(const item of Array.isArray(m?.liteVariants?.[mode])?m.liteVariants[mode]:[]){
  try{
   const s=lightImageSpec({lite:item}),c=s.core;
   if(!c||![c.x,c.y,c.w,c.h].every(Number.isFinite)||c.x<0||c.y<0||c.w<=0||c.h<=0||c.x+c.w>1.000001||c.y+c.h>1.000001||typeof s.id!=='string'||!Number.isFinite(s.minAspect)||!Number.isFinite(s.maxAspect)||s.minAspect<=0||s.maxAspect<s.minAspect)continue;
   const frame=liteFrame(s,width,height),outside=ratio<s.minAspect?s.minAspect/ratio:ratio>s.maxAspect?ratio/s.maxAspect:1;
   const roleAnchors=typeof roles!=='undefined'?roles:[];
   const roleVisible=roleAnchors.filter(r=>{const a=s.anchors?.[r.id];return a&&a.visible!==false&&a.occluded!==true&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&frame.ox+a.x*frame.pw>=0&&frame.ox+a.x*frame.pw<=width&&frame.oy+a.y*frame.ph>=0&&frame.oy+a.y*frame.ph<=height;}).length;
   const roleFraction=roleAnchors.length?roleVisible/roleAnchors.length:1;
   candidates.push({s,coverage:frame.coreFraction,roleFraction,outside,aspectDistance:Math.abs(Math.log(ratio/(s.width/s.height)))});
  }catch{}
 }
 // Prefer a valid size family and equally preserve the core/role coverage;
 // outside supplied ranges select the variant whose true core survives most.
 candidates.sort((a,b)=>b.roleFraction-a.roleFraction||((Math.abs(b.coverage-a.coverage)>.001)?b.coverage-a.coverage:0)||a.outside-b.outside||a.aspectDistance-b.aspectDistance||b.s.width*b.s.height-a.s.width*a.s.height);
 if(candidates.length)return candidates[0].s;
 if(original)return original;throw Error('No lightweight image');
}
function setLiteFrame(img,frame){
 if(!img||!frame)return;
 // CSS positions the actual uniformly scaled image in the clipped scene.
 // No transform/canvas copy, no distortion, no document scroll extent.
 for(const [k,v] of [['left',frame.ox],['top',frame.oy],['width',frame.pw],['height',frame.ph]]){
  const px=v+'px';if(img.style[k]!==px)img.style[k]=px;
 }
}
function scheduleLiteResponsive(w,h){
 const key=w+'x'+h;if(liteViewportKey===key)return;liteViewportKey=key;
 if(liteResizeTimer!==null)clearTimeout(liteResizeTimer);
 liteResizeTimer=setTimeout(()=>{liteResizeTimer=null;if(liteShown&&visible&&hqMode==='lite'&&typeof refreshHQWeather==='function')refreshHQWeather();},140);
}
function liteProjection(){
 if(!visible||hqMode!=='lite'||!liteShown||!liteAsset||!sceneHost)return;
 const {width:w,height:h}=liteViewport(),frame=liteFrame(liteAsset,w,h);if(!frame)return;
 const {pw,ph,ox,oy}=frame;
 setLiteFrame(liteImage,frame);
 const anchors=[],hitboxes=[],shown=new Set();for(const r of roles){
  const a=liteAsset.anchors?.[r.id];if(!a||!Number.isFinite(a.x)||!Number.isFinite(a.y)||a.x<0||a.x>1||a.y<0||a.y>1||a.visible===false||a.occluded===true)continue;
  const x=ox+a.x*pw,y=oy+a.y*ph;
  const statusX=Number.isFinite(a.status_x)?ox+a.status_x*pw:x;
  const statusY=Number.isFinite(a.status_y)?oy+a.status_y*ph:Array.isArray(a.bounds)&&Number.isFinite(a.bounds[1])?oy+a.bounds[1]*ph-14:y-16;
  const inside=x>=0&&x<=w&&y>=0&&y<=h;
  anchors.push({id:r.id,x,y,visible:inside,occluded:false,statusX,statusY,statusVisible:statusX>=0&&statusX<=w&&statusY>=0&&statusY<=h});
  if(!inside||x<22||x>w-22||y<22||y>h-22)continue;
  // Preserve honest anchors; never pin a cropped or overlapping invisible
  // click target to the edge. The Dock always offers the identical role.
  if(hitboxes.some(p=>Math.abs(p.x-x)<44&&Math.abs(p.y-y)<44))continue;
  hitboxes.push({x,y});shown.add(r.id);
  let button=liteTargets.querySelector('[data-lite-role="'+r.id+'"]');
  if(!button){button=el('button','hqLiteTarget');button.type='button';button.dataset.liteRole=r.id;button.title=r.name;button.setAttribute('aria-label','在轻量图中查看 '+r.name+' '+r.job);button.onclick=()=>openRole(r.id,null,null,button);liteTargets.append(button)}
  button.hidden=false;const px=x+'px',py=y+'px';if(button.style.left!==px)button.style.left=px;if(button.style.top!==py)button.style.top=py;
  if(typeof hqRoleTitle==='function'){const title=hqRoleTitle(r).description,state=hqRoleState(r.id).status_label;button.setAttribute('aria-label','在轻量图中查看 '+r.name+' '+title+'，'+state);}
 }
 for(const button of liteTargets.querySelectorAll('[data-lite-role]'))if(!shown.has(button.dataset.liteRole))button.hidden=true;
 projection={width:w,height:h,anchors,liteFrame:frame};root.dataset.liteLayout=liteAsset.id||'native';layoutReports();scheduleLiteResponsive(w,h);
}
function lightImageSpec(m){
 const s=m?.lite;assetURL(s,'.webp');if(!Number.isInteger(s.width)||!Number.isInteger(s.height)||s.width<200||s.height<150||s.mime!=='image/webp')throw Error('Invalid approved lightweight view');
 return s;
}
async function startLite(){
 if(!rootReady||!hqSceneActive()||hqMode!=='lite'||liteShown||hqStarting)return;
 const generation=++hqGeneration;hqStarting=generation;root.dataset.mode='lite';sceneInfo={ready:false,windowEnabled:false,kind:'loading',view:'lite'};controls(sceneInfo);showSceneStatus({kind:'loading',text:'正在读取轻量版…'});
 try{
  const m=await getHQManifest();if(generation!==hqGeneration||hqMode!=='lite')return;
  let weatherSelection=typeof selectHQWeatherLite==='function'?selectHQWeatherLite(m,hqWeatherAt()):{spec:lightImageSpec(m),mode:'twilight',fallback:false};
  const load=async spec=>{
   const img=el('img','hqStatic');litePending=img;img.alt=window.STARK_LOCAL_REVIEW?'本地验收场景固定视角（轻量版）':'Agent Workspace 办公室固定视角（轻量版）';img.decoding='async';img.draggable=false;img.hidden=true;
   await new Promise((resolve,reject)=>{let timer=typeof setTimeout==='function'?setTimeout(()=>reject(Error('Lightweight image timeout')),12000):null;
    const finish=(fn,arg)=>{if(timer!==null)clearTimeout(timer);timer=null;fn(arg)};
    cancelLiteLoad=()=>{img.removeAttribute('src');finish(reject,Error('Lightweight selection cancelled'))};
    img.addEventListener('load',()=>finish(resolve),{once:true});img.addEventListener('error',()=>finish(reject,Error('Lightweight image unavailable')),{once:true});img.src=assetURL(spec,'.webp')});
   if(img.naturalWidth!==spec.width||img.naturalHeight!==spec.height)throw Error('Lightweight image dimension mismatch');
   if(typeof img.decode==='function')await img.decode();return img;
  };
  let img,failedWeatherSpec=null;
  try{img=await load(weatherSelection.spec)}
  catch(error){
   if(weatherSelection.mode!=='day'||generation!==hqGeneration||hqMode!=='lite')throw error;
   if(litePending)litePending.removeAttribute('src');
   failedWeatherSpec=weatherSelection.spec?.url||null;weatherSelection={spec:chooseResponsiveLite(m,'twilight'),mode:'twilight',fallback:true};img=await load(weatherSelection.spec);
  }
  if(generation!==hqGeneration||hqMode!=='lite')return;
  const spec=weatherSelection.spec;
  cancelLiteLoad=null;litePending=null;const vp=liteViewport();setLiteFrame(img,liteFrame(spec,vp.width,vp.height));if(liteImage)liteImage.remove();liteImage=img;sceneHost.prepend(img);img.hidden=false;liteTargets.hidden=false;liteAsset=spec;liteShown=true;
  sceneInfo={ready:true,windowEnabled:false,kind:'ready',view:'lite'};if(typeof appliedHQWeatherLite==='function')appliedHQWeatherLite(weatherSelection);if(failedWeatherSpec&&typeof weatherRetrySpec!=='undefined')weatherRetrySpec=failedWeatherSpec;controls(sceneInfo);showSceneStatus(sceneInfo);if(hqRecoveryMode){sceneState.hidden=false;sceneState.dataset.kind='recovery';sceneCaption.textContent=hqRecoveryReason==='unavailable'?'当前设备三维暂不可用，已使用轻量版。':'三维加载未完成，当前已使用轻量版。';const retry=sceneState.lastChild;if(retry)retry.hidden=false;}liteProjection();if(typeof refreshHQWeather==='function')refreshHQWeather();
 }catch{if(generation!==hqGeneration||hqMode!=='lite')return;showSceneStatus({kind:'error',view:'lite',text:'轻量版静态场景暂不可用，仍可查看七个岗位的任务和汇报。'})}
 finally{if(hqStarting===generation){hqStarting=null;cancelLiteLoad=null;litePending=null}}
}
async function startScene(){
 if(!hqSceneActive()||workspaceAuthDenied)return;
 if(hqMode==='lite'){startLite();return}
 if(!hqInitialSnapshotSettled)return;
 if(controller||hqStarting)return;
 const generation=++hqGeneration;hqStarting=generation;
 const daylightInitial=typeof hqWeatherAt==='function'&&hqWeatherAt()==='day';let deferredReady=null;if(daylightInitial)root.dataset.weatherStarting='true';
 const valid=()=>generation===hqGeneration&&hqMode!=='lite';
 const active=()=>valid()&&hqSceneActive();
 const guard=f=>(...args)=>{if(valid())return f(...args)};
 showSceneStatus({kind:'loading',text:'正在加载办公室场景…'});
 try{
  // A custom manifest supplies scene data; it may not select executable code.
  const m=await getHQManifest();if(!active())return;
  await loadHQViewer(m);if(!active())return;
  // No controller or GPU allocation is reachable from explicit lightweight mode.
  const portableMotion=m.ambientNodes&&Object.keys(m.ambientNodes).length?async()=>host=>Object.entries(m.ambientNodes).flatMap(([role,name])=>{
   if(typeof name!=="string"||name.length>120||!host.anchors.has(role))return [];
   const node=host.model?.getObjectByName(name);if(!node?.rotation)return [];
   return [1,2].map(kind=>({id:role+"-idle-"+kind,roles:[role],durationMs:2600,prepare(){
    const base=node.rotation.clone(),restore=()=>node.rotation.copy(base);
    return {sample(t){restore();const phase=Math.sin(Math.PI*Math.max(0,Math.min(1,t)));if(kind===1)node.rotation.y+=phase*.14;else node.rotation.x+=phase*.09;},finish:restore,cancel:restore};
   }}));
  }):null;
  const c=new window.StarkSceneController({ambientMotionLoader:portableMotion,host:sceneHost,labels,onRole:guard(key=>openRole(key,null,null,null,true)),onStatus:guard(s=>{
   if(daylightInitial&&root.dataset.weatherStarting==='true'&&s?.kind==='ready')deferredReady=s;else showSceneStatus(s);
   if(s?.kind==='unavailable'){queueMicrotask(()=>{if(active())fallbackHQNetwork(generation,'unavailable')})}
  }),onControls:guard(controls),onProjection:guard(onProjection),onContrastSamples:guard(applyContrast),inline:window.STARK_REVIEW_ASSETS||null,manifestURL:'/assets/v18/scene-manifest.json',initialManifest:m,initialWeather:typeof hqWeatherAt==='function'?hqWeatherAt():null});
  controller=c;
  const ok=await c.init();if(!valid()||controller!==c)return;
  c.updateRoles?.(rows(),selectedRole);c.setVisible?.(hqSceneActive());if(ok){if(c.view!==hqMode)c.setView?.(hqMode);if(typeof applyHQWeather3D==='function'){const mode=hqWeatherAt();await applyHQWeather3D(c,mode);if(valid()&&controller===c&&hqWeatherAt()!==mode)await applyHQWeather3D(c,hqWeatherAt())}if(!valid()||controller!==c)return;delete root.dataset.weatherStarting;if(deferredReady)showSceneStatus(deferredReady);else if(daylightInitial)showSceneStatus({kind:'ready',ready:true,view:hqMode});layoutReports();}else if(active()){fallbackHQNetwork(generation);}
 }catch{if(active()){fallbackHQNetwork(generation);}else if(valid()){delete root.dataset.weatherStarting;showSceneStatus({kind:'error',text:'三维组件启动失败。可以重试或切换轻量版，任务与汇报仍可查看。'})}}
 finally{if(hqStarting===generation){hqStarting=null;if(root)delete root.dataset.weatherStarting}}
}
function fallbackHQNetwork(generation,reason='load-failure'){
 if(generation!==hqGeneration||hqMode==='lite'||!hqSceneActive())return;
 hqRecoveryMode=hqMode;hqRecoveryReason=reason;selectHQView('lite',{fallback:true});if(reason!=='unavailable')delete root.dataset.gpuFallback;
 if(!liteShown)showSceneStatus({kind:'loading',view:'lite',text:'三维加载未完成，正在切换轻量版。可重新选择三维视角。'});
}
window.starkHQInitialSnapshotSettled=()=>{
 if(hqInitialSnapshotSettled)return;hqInitialSnapshotSettled=true;
 if(workspaceAuthDenied){hqInitialSnapshotSettled=false;return;}
 if(hqSceneActive()){if(connection!=='online'&&hqMode!=='lite')fallbackHQNetwork(hqGeneration);else startScene();}
};
window.addEventListener('offline',()=>{if(hqSceneActive()&&hqMode!=='lite'&&hqStarting!==null&&!sceneInfo.ready)fallbackHQNetwork(hqGeneration);});
function selectHQView(mode,{fallback=false}={}){hqFreeCamera?.exit();
 if(!allowedModes.includes(mode)||!rootReady)return;
 if(mode===hqMode){
  if(mode==='lite'&&!fallback&&hqRecoveryMode){hqRecoveryMode=null;rememberView(mode);}
  if(mode==='lite'){if(!liteShown)startLite()}
  else if(controller&&sceneInfo.ready)controller.setView?.(mode);else if(!hqStarting){clearScene();startScene()}
  return;
 }
 const old=hqMode;if(fallback&&mode==='lite'&&hqRecoveryMode){hqMode=mode;root.dataset.mode=mode;}else{hqRecoveryMode=null;rememberView(mode);}
 if(old==='lite'){clearScene();clearLite()}
 else if(mode==='lite'){clearScene();clearLite()}
 if(mode==='lite'){
  if(fallback)root.dataset.gpuFallback='true';startLite();
 }else{
  delete root.dataset.gpuFallback;
  if(controller&&sceneInfo.ready){controller.setView?.(mode);controls({...sceneInfo,view:mode})}
  else{if(controller&&!hqStarting)clearScene();startScene()}
 }
 controls({...sceneInfo,view:mode});
}
function retryScene(){if(hqMode==='lite'&&hqRecoveryMode){selectHQView(hqRecoveryMode);return;}if(hqMode==='lite'){clearScene();clearLite();startLite();return}clearScene();startScene()}
// The rail overlays the scene without resizing it. A transformed bounding
// box alone is stale while it animates; reserve the final opening width now,
// then reconcile at the actual closing/opening transition boundary.
let railLayoutFrame=null,railLayoutNode=null;
function railObstacle(){
 const rail=document.getElementById('rail'),r=zoneRect(rail);if(!r||!projection)return null;
 if(sidebarButton?.getAttribute('aria-expanded')==='true')return {x:0,y:r.y,width:r.width,height:r.height};
 const left=Math.max(0,r.x),right=Math.min(projection.width,r.x+r.width);
 return right>left?{x:left,y:r.y,width:right-left,height:r.height}:null;
}
function refreshRailLayout(){
 if(!visible||!rootReady)return;layoutReports();
 if(railLayoutFrame!==null)cancelAnimationFrame(railLayoutFrame);
 railLayoutFrame=requestAnimationFrame(()=>{railLayoutFrame=null;if(visible&&rootReady)layoutReports()});
}
function railLayoutTransition(e){if(e.target===railLayoutNode&&e.propertyName==='transform'&&visible&&rootReady)layoutReports()}
function startRailLayoutObserver(){
 if(railLayoutNode)return;railLayoutNode=document.getElementById('rail');
 railLayoutNode?.addEventListener('transitionend',railLayoutTransition);railLayoutNode?.addEventListener('transitioncancel',railLayoutTransition);
}
function disposeRailLayoutObserver(){
 if(railLayoutFrame!==null){cancelAnimationFrame(railLayoutFrame);railLayoutFrame=null}
 railLayoutNode?.removeEventListener('transitionend',railLayoutTransition);railLayoutNode?.removeEventListener('transitioncancel',railLayoutTransition);railLayoutNode=null;
}
function liteBubbleLayout({width,height,anchors,bubbles,obstacles,gap=8}){
 // Match the protected 44px region of the precise visible role anchor, including every
 // visible role anchor even if narrow-screen hitboxes were de-conflicted.
 const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),valid=a=>a?.visible&&!a.occluded&&Number.isFinite(a.x)&&Number.isFinite(a.y);
 const roleZones=anchors.filter(valid).map(a=>{const x0=clamp(a.x-22,0,width),y0=clamp(a.y-22,0,height),x1=clamp(a.x+22,0,width),y1=clamp(a.y+22,0,height);return {role:a.id,x:x0,y:y0,width:x1-x0,height:y1-y0};});
 const placed=[],used=[...obstacles,...roleZones];const overlaps=(r,o)=>r.x<o.x+o.width+gap&&r.x+r.width+gap>o.x&&r.y<o.y+o.height+gap&&r.y+r.height+gap>o.y;
 // Do not route another report's visual tether through a protected role.
 const crosses=(a,t,r)=>{let lo=0,hi=1;for(const [p,q] of [[-(t.x-a.x),a.x-r.x],[t.x-a.x,r.x+r.width-a.x],[-(t.y-a.y),a.y-r.y],[t.y-a.y,r.y+r.height-a.y]]){if(Math.abs(p)<1e-9){if(q<0)return false;continue}const u=q/p;if(p<0)lo=Math.max(lo,u);else hi=Math.min(hi,u);if(lo>hi)return false}return true};
 for(const b of [...bubbles].sort((a,z)=>z.priority-a.priority)){
  const a=anchors.find(x=>x.id===b.role&&valid(x));if(!a)continue;
  const w=b.width,h=b.height;if(w>width-2*gap||h>height-2*gap)continue;
  // Bounded alternatives, nearby before distant. 40px clears a 22px radius,
  // gap8 and the visual speech-tail; never trade a valid role hit for a bubble.
  const choices=[];for(const d of [40,64,92,124,160])for(const shift of [0,-.3,.3,-.6,.6]){
   choices.push([a.x-w/2+w*shift,a.y-d-h,'bottom',d+Math.abs(w*shift)],
    [a.x-w/2+w*shift,a.y+d,'top',d+Math.abs(w*shift)+12],
    [a.x+d,a.y-h/2+h*shift,'left',d+Math.abs(h*shift)+22],
    [a.x-d-w,a.y-h/2+h*shift,'right',d+Math.abs(h*shift)+22]);
  }choices.sort((a,z)=>a[3]-z[3]);
  for(const [px,py,side] of choices){const x=Math.round(clamp(px,gap,width-w-gap)),y=Math.round(clamp(py,gap,height-h-gap)),r={x,y,width:w,height:h};
   if(used.some(o=>overlaps(r,o)))continue;
   if(side==='bottom'&&y+h>a.y-31||side==='top'&&y<a.y+31||side==='left'&&x<a.x+31||side==='right'&&x+w>a.x-31)continue;
   const tailX=side==='left'?x:side==='right'?x+w:clamp(a.x,x+9,x+w-9),tailY=side==='bottom'?y+h:side==='top'?y:clamp(a.y,y+9,y+h-9);
   if(Math.hypot(tailX-a.x,tailY-a.y)>240||used.some(o=>o.role!==b.role&&crosses(a,{x:tailX,y:tailY},o)))continue;
   placed.push({...b,x,y,tailX,tailY,tailSide:side});used.push(r);break;
  }
 }return {placed};
}
function sourceForRole(id,report,node,world=false){
 if(node)return ()=>{const rect=StarkMotion.rect(node);if(rect)return rect;if(node.dataset?.statusRole){const a=projection?.anchors?.find(x=>x.id===id&&x.visible&&!x.occluded),r=StarkMotion.rect(root);if(a&&r){const x=Number.isFinite(a.statusX)?a.statusX:a.x,y=typeof hqStatusTop==='function'?hqStatusTop(a):Number.isFinite(a.statusY)?a.statusY:a.y-16;return {left:r.left+x-13,top:r.top+y-13,width:26,height:26}}}return null};
 if(report)return ()=>{const b=bubbleEls.get(report);return StarkMotion.rect(b?._arrow)};
 if(world)return ()=>{const a=projection?.anchors?.find(x=>x.id===id&&x.visible&&!x.occluded),r=StarkMotion.rect(root);return a&&r?{left:r.left+a.x-22,top:r.top+a.y-22,width:44,height:44}:StarkMotion.rect(roleEls.get(id))};
 return ()=>StarkMotion.rect(roleEls.get(id));
}
function openRole(key,task=null,report=null,source=null,world=false){
 const id=canonical(key);if(!visible||!groups.has(id))return;
 hqFreeCamera?.exit();const wasOpen=modal.open,interrupted=modalClosing;const focusing=hqMode!=='lite'&&controller?.beginRoleFocus?.(id);if(focusing)modal.dataset.roleFocus='true';else delete modal.dataset.roleFocus;if(id!==selectedRole)cancelRoleArchiveReads();else if(task||report)cancelRoleSelectionReads();
 const origin=sourceForRole(id,report,source,world),start=origin();modalSource=origin;returnSource=source||null;++roleMotionSerial;modalClosing=false;returnRole=id;returnBubble=report;selectedRole=id;selectedTask=task||oldRoleTasks.get(id)||null;selectedReport=report;roleArchiveSelection=null;selectedRoleWork=null;if(typeof selectedHQNotice!=='undefined')selectedHQNotice=null;const preferred=!task&&!report&&!roleArchiveSelection?hqPreferredRoleWork(id):null;if(preferred){roleArchiveSelection='work';selectedRoleWork=preferred.work_id;}stillOpen=true;
 if(statusPop&&!statusPop.hidden)StarkMotion.hidePop(statusPop,statusButton);if(typeof closeHQNoticePop==='function')closeHQNoticePop(true);
 renderRoles();renderModal(false);controller?.updateRoles?.(rows(),selectedRole);controller?.setInteractionEnabled?.(false);layoutReports();
 if(!wasOpen){if(typeof modal.showModal==='function')modal.showModal();else modal.setAttribute('open','');modalDetail.scrollTop=0;taskColumn.scrollTop=0}
 if(!wasOpen||interrupted){StarkMotion.enter(modal,start,{duration:280,interrupted});requestAnimationFrame(()=>{if(stillOpen&&selectedRole===id&&selectedReport===report){modalDetail.scrollTop=0;taskColumn.scrollTop=0}});setTimeout(()=>{if(stillOpen&&selectedRole===id)requestHQGlass()},330)}
 focusByKey(roleArchiveSelection==='work'?'work:'+selectedRoleWork:report?'report:'+report:'task:'+selectedTask);ensureRoleArchive(true);pollHQRoleStates(true);if(report)loadReport(report,true);requestHQGlass();
}
function closeRole({immediate=false}={}){
 if(window.starkTaskChatRole?.active()){window.starkTaskChatRole.leave();return;}controller?.endRoleFocus?.(!immediate);
 cancelRoleModelDeadline();
 if(!modal?.open){finishClose();return}
 if(modalClosing&&!immediate)return;if(typeof cancelRoleArchiveReads==='function')cancelRoleArchiveReads();
 const token=++roleMotionSerial;modalClosing=true;
 const finish=()=>{if(token!==roleMotionSerial)return;modalClosing=false;stillOpen=false;StarkMotion.cancel(modal);if(typeof modal.close==='function'&&modal.open)modal.close();else{modal.removeAttribute('open');finishClose()}};
 if(immediate){finish();return}
 // The unread report bubble may have vanished after its actual receipt was
 // viewed. Never invent a return location. Fade if the original is absent.
 StarkMotion.leave(modal,modalSource?.()||null,finish,{duration:225});
}

/* Rounded glass quality menu; preserve controller semantics and never
   trigger a new rendering loop. It is a real keyboard-operated radio menu. */
let hqQualityPicker=null;
const HQ_QUALITY_OPTIONS=[['auto','自动'],['high','高清'],['balanced','平衡'],['low','节能']];
function hqQualityCurrent(){return sceneInfo.qualityMode==='auto'?'auto':sceneInfo.renderProfile||'auto';}
function refreshHQQualityPicker(){if(!hqQualityPicker)return;const {trigger,items}=hqQualityPicker,v=hqQualityCurrent();trigger.firstChild.textContent=HQ_QUALITY_OPTIONS.find(x=>x[0]===v)?.[1]||'自动';for(const [k,b] of items)b.setAttribute('aria-checked',String(k===v));}
function closeHQQualityMenu(focus=false){const p=hqQualityPicker;if(!p||p.menu.hidden)return;p.menu.hidden=true;p.trigger.setAttribute('aria-expanded','false');document.removeEventListener('pointerdown',p.outside,true);if(focus&&p.trigger.isConnected)p.trigger.focus({preventScroll:true});}
function hqQualityElement(){
 if(!hqQualityPicker){const wrap=el('div','hqQualityPicker'),trigger=el('button','hqQualityTrigger hqGlass'),menu=el('div','hqQualityMenu hqGlass'),items=new Map();trigger.type='button';trigger.append(el('span',null,'自动'),el('span','hqQualityChevron','⌄'));trigger.lastChild.setAttribute('aria-hidden','true');trigger.setAttribute('aria-label','三维渲染画质');trigger.setAttribute('aria-haspopup','menu');trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls','hqQualityMenu');menu.id='hqQualityMenu';menu.hidden=true;menu.setAttribute('role','menu');menu.setAttribute('aria-label','选择三维渲染画质');menu.tabIndex=-1;
 const select=k=>{if(!controller)return;closeHQQualityMenu(true);if(k==='auto')controller?.setAutoQuality?.(true);else controller?.setRenderProfile?.(k);};
 for(const [k,label] of HQ_QUALITY_OPTIONS){const b=el('button','hqQualityChoice');b.type='button';b.tabIndex=-1;b.dataset.quality=k;b.setAttribute('role','menuitemradio');b.setAttribute('aria-checked','false');b.append(el('span',null,label),el('span','hqQualityCheck','✓'));b.lastChild.setAttribute('aria-hidden','true');b.onclick=()=>select(k);items.set(k,b);menu.append(b);}
 const list=()=>[...items.values()];
 const open=(last=false)=>{if(!controller?.setRenderProfile)return;refreshHQQualityPicker();menu.hidden=false;trigger.setAttribute('aria-expanded','true');document.addEventListener('pointerdown',hqQualityPicker.outside,true);(last?list().at(-1):items.get(hqQualityCurrent())||list()[0]).focus({preventScroll:true});};
 trigger.onclick=()=>menu.hidden?open():closeHQQualityMenu(true);
 trigger.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopPropagation();open(e.key==='ArrowUp');}};
 menu.onkeydown=e=>{const opts=list(),i=opts.indexOf(document.activeElement);if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();e.stopPropagation();const n=e.key==='Home'?0:e.key==='End'?opts.length-1:(Math.max(i,0)+(e.key==='ArrowDown'?1:-1)+opts.length)%opts.length;opts[n].focus({preventScroll:true});}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeHQQualityMenu(true);}else if(e.key==='Tab'){closeHQQualityMenu(false);}else if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();document.activeElement?.click();}};
 wrap.append(trigger,menu);const outside=e=>{if(!wrap.contains(e.target))closeHQQualityMenu(false)};hqQualityPicker={wrap,trigger,menu,items,outside};
 }refreshHQQualityPicker();return hqQualityPicker.wrap;
}
function preserveOpenHQQualityMenu(){if(!hqQualityPicker||hqQualityPicker.menu.hidden)return false;if(!visible||statusPop?.hidden||!hqQualityPicker.wrap.isConnected||!controller?.setRenderProfile){closeHQQualityMenu(false);return false;}refreshHQQualityPicker();return true;}

/* HQ role assignments, verified role state, private pinned records and clear
   glass. The role endpoint is authoritative; this code never manufactures
   execution states, assignments or archive rows. */
const hqFixedTitles=Object.freeze(Object.fromEntries(["jarvis","captain","peter","banner","hawkeye","widow","reed"].map(id=>[id,window.STARK_INSTALLATION?.roles?.[id]?.job||null])));
const hqRoleIds=new Set(Object.keys(hqFixedTitles));
const hqStates=Object.freeze({idle:'空闲',working:'正在工作',waiting:'等待 / 待审批',error:'异常',offline:'离线',unknown:'同步待确认',stale:'同步待确认'});
// Legacy role v10 used error + 状态待确认 for expiry/unconfirmed roster.
// The optional explicit reason contract distinguishes a verified fault from
// a status whose evidence has merely expired. Never infer role offline from
// the browser's own connection or a missing/failed API response.
const hqUnconfirmedLabels=new Set(['状态待确认','同步待确认']);
const hqUnconfirmedReasons=new Set(['stale_work','unconfirmed_roster','stale','unconfirmed','status_unconfirmed']);
function hqStatePresentation(r){
 const status=r.effective_status??r.status,label=hqIdentityText(r.status_label),reason=hqIdentityText(r.status_reason)||hqIdentityText(r.status_code);
 if(status==='unknown'||status==='stale')return {status:'unknown',status_label:'同步待确认',status_reason:reason||'unconfirmed'};
 if(status==='offline'||reason==='role_offline'||reason==='confirmed_offline')return {status:'error',status_label:'离线',status_reason:'confirmed_offline'};
 if(status==='error'&&reason==='confirmed_error')return {status:'error',status_label:label&&!hqUnconfirmedLabels.has(label)?label:'异常',status_reason:reason};
 if(hqUnconfirmedReasons.has(reason)||status==='error'&&hqUnconfirmedLabels.has(label)){
  return {status:'unknown',status_label:'同步待确认',status_reason:reason||'unconfirmed'};
 }
 return {status,status_label:label||hqStates[status],status_reason:reason||null};
}
let roleSnapshot={roles:new Map(),assignments:new Map(),loaded:false,failed:false,synced_at:null};
let roleSyncVerifiedAt=null,rolePollBusy=false,rolePollAt=0,rolePollAbort=null,roleArchiveSelection=null,selectedRoleWork=null,roleStateLayer=null,roleStatusNodes=new Map(),glassFrame=null,glassPixels=null;
const roleArchives=new Map(),roleArchiveAborts=new Map();
let roleAuthDenied=false,roleAuthAllDenied=false,roleAuthEpoch=0;
const hqIdentityText=v=>typeof v==='string'&&v.trim()?v.trim().slice(0,160):null;
// Only the role API's current, verified dispatch record can name a model.
// Current executions stay separate for concurrent work; neither title nor
// a previous task suggests a model or reasoning setting for this dispatch.
function normalizeCurrentExecutions(raw){
 if(!Array.isArray(raw))return [];
 const byWork=new Map();
 for(const x of raw){if(!x||typeof x.work_id!=='string'||!x.work_id||byWork.has(x.work_id))continue;
  const verified=x.verified===true&&x.source_kind==='confirmed_dispatch'&&Number.isFinite(Date.parse(x.observed_at));
  const selection=verified&&['explicit','inherited'].includes(x.model_selection)?x.model_selection:'unknown';
  const assigned=verified&&x.assigned_config_verified===true&&['explicit','inherited','unknown'].includes(x.assigned_model_selection);
  byWork.set(x.work_id,{work_id:x.work_id,dynamic_role:hqIdentityText(x.dynamic_role),model_name:verified?hqIdentityText(x.model_name):null,model_selection:selection,reasoning_effort:verified?hqIdentityText(x.reasoning_effort):null,valid_until:Number.isFinite(Date.parse(x.valid_until))?x.valid_until:null,verified,...(assigned?{assigned_config_verified:true,assigned_model_selection:x.assigned_model_selection,assigned_model_name:hqIdentityText(x.assigned_model_name),assigned_reasoning_effort:hqIdentityText(x.assigned_reasoning_effort)}:{})});
 }
 return [...byWork.values()].sort((a,b)=>a.work_id.localeCompare(b.work_id));
}
function hqCurrentExecutions(id){
 const entry=roleSnapshot.roles.get(id);
 if(roleAuthDenied||!roleSnapshot.loaded||roleSnapshot.failed||!entry)return [];
 // A role may be yellow or red because another work item needs attention.
 // The independently confirmed, still-valid concurrent work must remain.
 return (entry.current_executions||[]).filter(x=>x.valid_until&&Date.parse(x.valid_until)>Date.now());
}
function hqModelDescription(x){
 const verified=x?.verified===true,effortLabel=e=>({minimal:'Minimal',low:'Low',medium:'Medium',high:'High',xhigh:'XHigh',ultra:'Ultra',max:'Max',none:'None',auto:'Auto'})[e]||null;
 return {model:verified?x.model_name||null:null,effort:verified?effortLabel(x.reasoning_effort):null,hasAssigned:verified&&x.assigned_config_verified===true,assignedModel:verified?x.assigned_model_name||null:null,assignedEffort:verified?effortLabel(x.assigned_reasoning_effort):null};
}
function hqExecutionValueLine(model,effort,tag=null){
 const line=el('div','hqExecutionValueLine');if(tag)line.append(el('span','hqExecutionSelection',tag));
 // Values are exactly the independently verified or assigned fields. When only
 // an effort was returned, show that value, not a guessed model.
 if(model){const m=el('span','hqExecutionModel',model);m.setAttribute('title',model);line.append(m,el('span','hqExecutionSeparator',' · '),el('span','hqExecutionEffort',effort||'—'))}
 else line.append(el('span',effort?'hqExecutionEffort':'hqExecutionModel',effort||'—'));
 return line;
}
function hqExecutionConfigRow(x,klass='hqExecutionProfile'){if(window.starkTaskChatRole?.profileActive())return window.starkTaskChatRole.executionRow(x,klass);
 const row=el('div',klass),{model,effort,hasAssigned,assignedModel,assignedEffort}=hqModelDescription(x);
 if(hasAssigned&&(assignedModel||assignedEffort))row.append(hqExecutionValueLine(assignedModel,assignedEffort,'分派'));
 row.append(hqExecutionValueLine(model,effort,hasAssigned&&(assignedModel||assignedEffort)?'实际':null));return row;
}
function hqWorkExecutionConfig(w,roleId=selectedRole){return hqCurrentExecutions(roleId).find(x=>x.work_id===w.work_id)||null;}
// The work list is authoritative per role, independent of legacy task owner.
// Missing older API fields are unknown, not a verified empty work ledger.
function normalizeRoleActiveWorks(raw){
 if(!Array.isArray(raw))return null;
 const rows=new Map();
 for(const x of raw){if(!x||typeof x.work_id!=='string'||!x.work_id||rows.has(x.work_id)||!['working','waiting','error'].includes(x.state)||!['working','waiting','error','unknown'].includes(x.effective_status)||typeof x.summary!=='string'||!Number.isFinite(Date.parse(x.observed_at)))throw Error('角色工单记录无效');
  rows.set(x.work_id,{work_id:x.work_id,task_id:hqIdentityText(x.task_id),task_title:hqIdentityText(x.task_title),dynamic_role:hqIdentityText(x.dynamic_role),summary:x.summary,state:x.state,effective_status:x.effective_status,status_label:hqIdentityText(x.status_label),observed_at:x.observed_at,valid_until:Number.isFinite(Date.parse(x.valid_until))?x.valid_until:null});
 }
 return [...rows.values()].sort((a,b)=>Date.parse(b.observed_at)-Date.parse(a.observed_at)||a.work_id.localeCompare(b.work_id));
}
function hqActiveWorkEntries(id){
 const entry=roleSnapshot.roles.get(id),source=entry?.active_works;if(!source||roleAuthDenied)return [];
 const stale=roleSnapshot.failed||!roleSnapshot.loaded;
 return source.map(x=>{const expired=x.effective_status!=='error'&&x.valid_until&&Date.parse(x.valid_until)<=Date.now(),unverified=x.effective_status!=='error'&&!x.valid_until,unknown=stale||expired||unverified||x.effective_status==='unknown';return {...x,group:unknown||x.effective_status!=='working'?'pending':'running',shown_state:unknown?'unknown':x.effective_status,shown_label:stale?'同步待确认（上次记录）':expired?'状态已过期待核实':unknown?'同步待确认':(x.status_label||hqStates[x.effective_status])};});
}
function normalizeRoleSnapshot(v){
 if(!v||!Array.isArray(v.roles)||!Array.isArray(v.assignments))throw Error('角色数据无效');
 const out=new Map(),assignments=new Map();
 for(const r of v.roles){
  if(!r||!hqRoleIds.has(r.role_key)||out.has(r.role_key)||!Object.hasOwn(hqStates,r.status)||r.effective_status!=null&&!Object.hasOwn(hqStates,r.effective_status))throw Error('角色状态无效');
  out.set(r.role_key,{role_key:r.role_key,fixed_role:hqIdentityText(r.fixed_role),dynamic_role:hqIdentityText(r.dynamic_role),...hqStatePresentation(r),current_executions:normalizeCurrentExecutions(r.current_executions),active_works:normalizeRoleActiveWorks(r.active_works),closed_work_count:Number.isSafeInteger(r.closed_work_count)&&r.closed_work_count>=0?r.closed_work_count:null,status_as_of:Number.isFinite(Date.parse(r.status_as_of))?r.status_as_of:null,active_work_count:Number.isSafeInteger(r.active_work_count)&&r.active_work_count>=0?r.active_work_count:0,history_count:Number.isSafeInteger(r.history_count)&&r.history_count>=0?r.history_count:0,history_revision:Number.isSafeInteger(r.history_revision)&&r.history_revision>=0?r.history_revision:null,health_revision:Number.isSafeInteger(r.health_revision)&&r.health_revision>=0?r.health_revision:null,health_record_count:Number.isSafeInteger(r.health_record_count)&&r.health_record_count>=0?r.health_record_count:0});
 }
 if(out.size!==hqRoleIds.size)throw Error('角色清单不完整');
 for(const a of v.assignments){
  if(!a||typeof a.task_id!=='string'||!a.task_id||!hqRoleIds.has(a.role_key))throw Error('角色分配无效');
  const prior=assignments.get(a.task_id);if(prior&&prior.role_key!==a.role_key)throw Error('任务归属冲突');
  assignments.set(a.task_id,{task_id:a.task_id,role_key:a.role_key,dynamic_role:hqIdentityText(a.dynamic_role),assigned_at:Number.isFinite(Date.parse(a.assigned_at))?a.assigned_at:null});
 }
 return {roles:out,assignments,loaded:true,failed:false,synced_at:v.synced_at||null};
}
function hqRoleState(id){
 const entry=roleSnapshot.roles.get(id);
 if(roleAuthDenied)return {status:'unknown',status_label:'访问需验证',status_as_of:null};
 if(!roleSnapshot.loaded||roleSnapshot.failed||!entry)return {status:'unknown',status_label:roleSnapshot.failed?'同步待确认':'正在读取状态',status_as_of:null};
 return {status:entry.status,status_label:entry.status_label,status_as_of:entry.status_as_of};
}
function hqRoleTitle(r){
 const current=roleSnapshot.roles.get(r.id);
 const fixed=roleSnapshot.loaded&&current?current.fixed_role:hqFixedTitles[r.id];
 const dynamic=roleSnapshot.loaded&&!roleSnapshot.failed&&current?.status!=='unknown'?current?.dynamic_role:null;
 return {fixed,dynamic,description:fixed?(dynamic?fixed+' / '+dynamic:fixed):dynamic||(r.id==='jarvis'?r.job:'暂无固定安排')};
}
function verifiedRoleAssign(t,confirmed){
 const a=roleSnapshot.assignments.get(t.id);
 if(a&&hqRoleIds.has(a.role_key))return {role:a.role_key,classification:'fixed'};
 // Preserve explicit historical ownership while disconnected, with no
 // guesses based on titles. Confirmed original reports remain authoritative
 // for unmapped legacy tasks.
 const explicit=canonical(fixedRoles[t.id]),reported=confirmed.get(t.id);
 if(explicit)return {role:explicit,classification:'fixed'};
 if(reported)return {role:reported,classification:'verified-report'};
 return {role:'jarvis',classification:'unassigned'};
}
async function readHQRoleJSON(url,abort){
 const response=await fetch(url,{cache:'no-store',credentials:'same-origin',signal:abort.signal});
 if(!response.ok){const err=Error('角色接口暂不可用');err.status=response.status;throw err}return response.json();
}
// An explicit authentication/authorization denial is not a network outage.
 // Erase owner-private HQ records, including hidden DOM, and invalidate all
 // responses already in flight. Do not expose retained report content
 // from the previous authorized session. A successful owner API read recovers.
function purgeHQPrivateData({all=false}={}){window.starkTaskChatRole?.clearProfiles();
 if(roleAuthDenied&&(!all||roleAuthAllDenied))return;
 roleAuthDenied=true;roleAuthAllDenied=all||roleAuthAllDenied;++roleAuthEpoch;
 rolePollAbort?.abort('inactive');roleSyncVerifiedAt=null;cancelRoleArchiveReads();roleArchiveAborts.clear();roleArchives.clear();cancelRoleModelDeadline();if(typeof resetHQNotices==='function')resetHQNotices();
 roleSnapshot={roles:new Map(),assignments:new Map(),loaded:false,failed:true,synced_at:null};
 if(!rootReady)return;
 selectedReport=null;selectedTask=null;roleArchiveSelection=null;selectedRoleWork=null;++currentReportToken;oldRoleTasks.clear();
 if(all){model={tasks:[],events:[],synced_at:null};signature=null;}
 // No sensitive text may remain inside a closed or hidden role dialog.
 modalDetail?.replaceChildren();taskColumn?.replaceChildren();modalHead?.replaceChildren();modalHead?.parentElement?.querySelector('.hqModalActions .hqIdentityState')?.remove();
 if(stillOpen||modal?.open)closeRole({immediate:true});
 if(reports){reports.dispose();reports.items.clear();reports.details.clear();reports.pendingAck.clear();reports.localViewed.clear();reports.persistPending();reports=new ReportStore({onChange:reportsChanged});reportSignature='';}
 regroup();renderRoles();reconcileBubbles();controller?.updateRoles?.(rows(),selectedRole);updateStatus();
 window.starkWorkspaceRoleChanged?.();layoutReports();
}
let roleAssignmentSignature='',roleIdentitySignature='',roleExecutionSignature='',roleWorkSignature='';
function roleVisualSignatures(){
 return {
  assignments:JSON.stringify([...roleSnapshot.assignments.values()].map(a=>[a.task_id,a.role_key]).sort((a,b)=>a[0].localeCompare(b[0]))),
  identity:JSON.stringify([roleAuthDenied,roleSnapshot.loaded,roleSnapshot.failed,[...roleSnapshot.roles.values()].map(r=>[r.role_key,r.fixed_role,r.dynamic_role,r.status,r.status_label]).sort((a,b)=>a[0].localeCompare(b[0]))]),
  executions:JSON.stringify([...roleSnapshot.roles.keys()].sort().map(id=>[id,hqCurrentExecutions(id).map(({valid_until,...profile})=>profile)])),
  works:JSON.stringify([...roleSnapshot.roles.keys()].sort().map(id=>[id,roleSnapshot.roles.get(id)?.active_works!==null,roleSnapshot.roles.get(id)?.closed_work_count,hqActiveWorkEntries(id).map(({valid_until,...work})=>work)]))
 };
}
function refreshRoleDependentViews(){
 if(!rootReady)return;const next=roleVisualSignatures(),assignmentChanged=next.assignments!==roleAssignmentSignature,identityChanged=next.identity!==roleIdentitySignature,executionChanged=next.executions!==roleExecutionSignature,workChanged=next.works!==roleWorkSignature;
 const selectedWorkChanged=workChanged&&stillOpen&&JSON.stringify(JSON.parse(next.works).find(x=>x[0]===selectedRole))!==JSON.stringify(JSON.parse(roleWorkSignature||'[]').find(x=>x[0]===selectedRole));
 const selectedExecutionChanged=executionChanged&&stillOpen&&JSON.stringify(JSON.parse(next.executions).find(x=>x[0]===selectedRole))!==JSON.stringify(JSON.parse(roleExecutionSignature||'[]').find(x=>x[0]===selectedRole));
 roleAssignmentSignature=next.assignments;roleIdentitySignature=next.identity;roleExecutionSignature=next.executions;roleWorkSignature=next.works;
 if(assignmentChanged){regroup();renderRoles();reconcileBubbles();
  if(stillOpen)renderModal(true);controller?.updateRoles?.(rows(),selectedRole);window.starkWorkspaceRoleChanged?.();layoutReports();}
 else if(identityChanged){
  renderRoles();renderWorldRoleStatuses();if(hqMode==='lite'&&liteShown)for(const r of roles){const b=liteTargets?.querySelector('[data-lite-role="'+r.id+'"]');if(b)b.setAttribute('aria-label','在轻量图中查看 '+r.name+' '+hqRoleTitle(r).description+'，'+hqRoleState(r.id).status_label)}
  if(stillOpen){const role=roles.find(r=>r.id===selectedRole),line=modalHead.querySelector('.hqRoleIdentityLine');if(role&&window.starkTaskChatRole?.profileActive()){if(!selectedWorkChanged&&!selectedExecutionChanged)renderModal(true);}else if(role&&line){line.replaceWith(hqRoleHeader(role));refreshHQModalModel(role);updateHQModalState(role);requestHQGlass();}}
 }
 else if(executionChanged&&stillOpen){const role=roles.find(r=>r.id===selectedRole);if(role){refreshHQModalModel(role);requestHQGlass();}}
 if((selectedWorkChanged||selectedExecutionChanged)&&!assignmentChanged&&stillOpen)renderModal(true);if(workChanged)window.starkWorkflowChanged?.();
}
async function pollHQRoleStates(force=false){
 if(!rootReady||document.hidden||rolePollBusy||(typeof workspaceAuthDenied!=='undefined'&&workspaceAuthDenied)||(!force&&Date.now()-rolePollAt<5000))return;
 if(navigator.onLine===false){markRoleConnectionLost();return}
 rolePollBusy=true;rolePollAt=Date.now();const abort=new AbortController(),epoch=roleAuthEpoch;rolePollAbort=abort;let verified=false;
 const timer=setTimeout(()=>abort.abort(),8000);
 try{const incoming=normalizeRoleSnapshot(await readHQRoleJSON('/api/roles',abort));if(epoch===roleAuthEpoch&&!abort.signal.aborted){const restored=roleAuthDenied;roleAuthDenied=false;roleAuthAllDenied=false;roleSnapshot=incoming;roleSyncVerifiedAt=Date.now();verified=true;if(restored&&!(typeof workspaceManualReading==='function'&&workspaceManualReading()))reports?.poll?.();}}
 catch(error){if(epoch===roleAuthEpoch&&!abort.signal.aborted&&[401,403].includes(error.status)){if(typeof denyWorkspaceAccess==='function')denyWorkspaceAccess();else purgeHQPrivateData();}else if(abort.signal.reason!=='inactive'&&epoch===roleAuthEpoch)roleSnapshot={...roleSnapshot,failed:true};}
 finally{clearTimeout(timer);if(rolePollAbort===abort)rolePollAbort=null;rolePollBusy=false;}
 refreshRoleDependentViews();if(typeof refreshStatus==='function')refreshStatus();
 if(stillOpen)ensureRoleArchive(true);return verified;
}
function abortHQRoleSync(){rolePollAbort?.abort('inactive');rolePollAt=0;if(navigator.onLine===false)markRoleConnectionLost();}
function markRoleConnectionLost(){if(roleSnapshot.failed)return;roleSnapshot={...roleSnapshot,failed:true};rolePollAt=0;refreshRoleDependentViews();}
function roleLight(className){
 const light=el('span',className),pulse=el('span','hqStatusPulse');
 pulse.setAttribute('aria-hidden','true');pulse.append(el('span','hqStatusPulseCore'));light.append(pulse);return light;
}
function roleStatusIcon(id){
 const r=roles.find(x=>x.id===id),state=hqRoleState(id);
 const b=el('button','hqWorldStatus');b.type='button';b.dataset.statusRole=id;
 b.append(roleLight('hqWorldStatusLight'),el('span','hqWorldStatusLabel',state.status_label));
 b.addEventListener('pointerdown',e=>e.stopPropagation());
 b.addEventListener('click',e=>{e.stopPropagation();openRole(id,null,null,b);});
 b.setAttribute('aria-label',r.name+'：'+state.status_label+'。打开岗位详情');
 return b;
}
// Physical world anchor is retained; a minimal screen-space breathing gap
// keeps status dots off the head at distant/mobile zoom.
function hqStatusTop(a){return Math.min(Number.isFinite(a.statusY)?a.statusY:a.y-16,a.y-12)}
function renderWorldRoleStatuses(){
 const boxes=[];if(!roleStateLayer)return boxes;
 const on=visible&&!stillOpen&&projection&&sceneInfo.ready;
 const hideLayer=!on;if(roleStateLayer.hidden!==hideLayer)roleStateLayer.hidden=hideLayer;if(!on){for(const b of roleStatusNodes.values())if(!b.hidden)b.hidden=true;return boxes;}
 const {width:w,height:h,anchors}=projection;
 if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)return boxes;
 for(const r of roles){
  const a=anchors?.find(a=>a.id===r.id);
  let b=roleStatusNodes.get(r.id);
  if(!b){b=roleStatusIcon(r.id);roleStateLayer.append(b);roleStatusNodes.set(r.id,b)}
  const s=hqRoleState(r.id),label=s.status_label;
  if(b.dataset.kind!==s.status)b.dataset.kind=s.status;if(b.lastChild.textContent!==label)b.lastChild.textContent=label;
  const aria=r.name+'：'+label+'。打开岗位详情';if(b.getAttribute('aria-label')!==aria)b.setAttribute('aria-label',aria);
  if(!a?.visible||a.occluded||a.statusVisible===false||!Number.isFinite(a.x)||!Number.isFinite(a.y)){
   if(!b.hidden)b.hidden=true;continue;
  }
  const x=Number.isFinite(a.statusX)?a.statusX:a.x;
  const y=hqStatusTop(a);
  if(x<12||x>w-12||y<12||y>h-12){if(!b.hidden)b.hidden=true;continue}
  // Retain the real projection. Never move a status to another person's head
  // or a nearby pixel just to fit. Dock and role panel provide the same state
  // if an anchor is obscured by the current camera or viewport.
  if(b.hidden)b.hidden=false;const px=Math.round(x)+'px',py=Math.round(y)+'px';if(b.style.left!==px)b.style.left=px;if(b.style.top!==py)b.style.top=py;
  boxes.push({x:x-12,y:y-12,width:24,height:24,role:r.id});
 }
 return boxes;
}
function hqRoleHeader(r){
 const info=hqRoleTitle(r),p=el('p','hqRoleIdentityLine');
 if(info.fixed){const pin=icon('pin');pin.classList.add('hqRolePin');p.append(pin,el('strong','hqFixedRole',info.fixed));if(info.dynamic)p.append(el('span','hqRoleSlash','/'),el('span','hqDynamicRole',info.dynamic));}
 else if(r.id==='widow'&&!info.dynamic)p.hidden=true;else p.append(el('span','hqDynamicRole',info.dynamic||(r.id==='jarvis'?r.job:'未设固定角色')));
 return p;
}
let roleModelDeadlineTimer=null;
function cancelRoleModelDeadline(){if(roleModelDeadlineTimer!==null)clearTimeout(roleModelDeadlineTimer);roleModelDeadlineTimer=null;}
function scheduleRoleModelDeadline(r,profiles){
 cancelRoleModelDeadline();if(!stillOpen||selectedRole!==r.id)return;
 const deadlines=[...profiles,...hqActiveWorkEntries(r.id).filter(w=>['working','waiting'].includes(w.shown_state))].map(p=>Date.parse(p.valid_until)).filter(n=>Number.isFinite(n)&&n>Date.now());const deadline=Math.min(Infinity,...deadlines);
 if(!Number.isFinite(deadline))return;
 // An already-open panel must not retain a model past its exact dispatch
 // expiry just because the next network poll has not arrived. One bounded
 // timer refreshes only the model rows, never the 3D scene or role list.
 roleModelDeadlineTimer=setTimeout(()=>{roleModelDeadlineTimer=null;if(!stillOpen||selectedRole!==r.id)return;refreshRoleDependentViews();refreshHQModalModel(r);requestHQGlass();},Math.max(0,Math.min(2147483647,deadline-Date.now()+1)));
}
function hqReadableModelName(name){
 if(!name)return null;
 const m=/^gpt-([0-9]+(?:\.[0-9]+)?)(?:-([a-z0-9-]+))?$/i.exec(name);
 if(!m)return name;
 return 'GPT '+m[1]+(m[2]?' '+m[2].split('-').map(w=>w[0].toUpperCase()+w.slice(1).toLowerCase()).join(' '):'');
}
function hqCompactExecutionValue(x){
 const {model,effort,hasAssigned,assignedModel,assignedEffort}=hqModelDescription(x);
 // The displayed choice is a real observed or dispatch-selected value for
 // this work only. Detailed work rows continue to distinguish both sources.
 const chosenModel=hqReadableModelName(model||(hasAssigned?assignedModel:null));
 const chosenEffort=effort||(hasAssigned?assignedEffort:null);
 return [chosenModel,chosenEffort].filter(Boolean).join(' ')||'—';
}
function hqRoleModelHeader(r){
 const profiles=hqCurrentExecutions(r.id);scheduleRoleModelDeadline(r,profiles);if(window.starkTaskChatRole?.profileActive())return window.starkTaskChatRole.modelHeader(profiles);const view=el('div','hqRoleModelLine');view.setAttribute('role','group');view.setAttribute('aria-label','当前模型与思考强度');
 const values=[...new Set((profiles.length?profiles:[null]).map(hqCompactExecutionValue))];
 const known=values.filter(x=>x!=='—');
 view.append(el('span','hqExecutionModel',known.length?known.join(' / '):'—'));
 return view;
}
function hqRoleModalState(r){
 const state=hqRoleState(r.id),status=el('span','hqIdentityState');status.dataset.kind=state.status;status.append(roleLight('hqIdentityStateLight'),el('span',null,state.status_label));status.setAttribute('aria-label',state.status_label);return status;
}
function refreshHQModalModel(r){const line=modalHead.querySelector('.hqRoleModelLine');if(line)line.replaceWith(hqRoleModelHeader(r));}
function updateHQModalState(r){const actions=modalHead.parentElement?.querySelector('.hqModalActions');if(!actions)return;const existing=actions.querySelector('.hqIdentityState'),next=hqRoleModalState(r);if(existing)existing.replaceWith(next);else actions.append(next);}

function archiveScope(kind,id=selectedRole){return id+':'+kind}
function archivePath(kind,id){if(!['health','history','closed'].includes(kind)||kind==='health'&&id!=='captain')throw Error('记录类型无效');return '/api/roles/'+encodeURIComponent(id)+'/history'}
function roleArchivePage(kind,id=selectedRole){
 const key=archiveScope(kind,id);
 if(!roleArchives.has(key))roleArchives.set(key,{records:new Map(),next:null,total:null,loaded:false,busy:false,error:false,fetchedAt:0,attemptedAt:0,revision:null,depth:0});
 return roleArchives.get(key);
}
function normalizeNutritionEstimate(raw){
 if(!raw||raw.estimated!==true)return null;
 const out={estimated:true};let values=0;
 for(const key of ['energy_kcal','protein_g','carbohydrate_g','fat_g']){const n=raw[key];if(n&&Number.isFinite(n.min)&&Number.isFinite(n.max)&&n.min>=0&&n.max>=n.min){out[key]={min:n.min,max:n.max};values++}}
 if(typeof raw.estimate_note==='string'&&raw.estimate_note.trim())out.estimate_note=raw.estimate_note.slice(0,500);
 return values||out.estimate_note?out:null;
}
function nutritionEstimateText(v){
 if(!v)return null;
 const parts=[];for(const [key,label,unit] of [['energy_kcal','热量',' kcal'],['protein_g','蛋白质',' g'],['carbohydrate_g','碳水',' g'],['fat_g','脂肪',' g']]){
  const n=v[key];if(n)parts.push(label+' '+n.min+(n.min===n.max?'':'–'+n.max)+unit);
 }
 if(v.estimate_note)parts.push(v.estimate_note);
 return parts.length?'估算：'+parts.join(' · '):null;
}
function normalizeArchiveRow(row,kind){
 if(!row||typeof row.id!=='string'||!row.id||typeof row.summary!=='string'||!row.summary.trim())throw Error('记录无效');
 if(kind==='health'){
  if(!['diet','training','health','mixed'].includes(row.record_kind)||!Number.isFinite(Date.parse(row.recorded_at)))throw Error('健康记录无效');
  return {id:row.id,record_kind:row.record_kind,title:hqIdentityText(row.title)||'健康记录',summary:row.summary,recorded_at:row.recorded_at,occurred_on:typeof row.occurred_on==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(row.occurred_on)?row.occurred_on:null,verified_at:row.verified_at||null,nutrition_estimate:normalizeNutritionEstimate(row.nutrition_estimate)};
 }

 if(!Number.isFinite(Date.parse(row.observed_at)))throw Error('工作记录无效');
 return {id:row.id,task_id:typeof row.task_id==='string'?row.task_id:null,dynamic_role:hqIdentityText(row.dynamic_role),summary:row.summary,state:typeof row.state==='string'?row.state:null,observed_at:row.observed_at,closed_at:row.closed_at||null};
}
async function loadHQRoleArchive(kind,id=selectedRole,{more=false,refresh=false}={}){
 if(!hqRoleIds.has(id)||!['history','closed'].includes(kind))return;
 const p=roleArchivePage(kind,id);if(roleAuthDenied||document.hidden||p.busy||more&&(!p.loaded||!p.next)||!more&&p.loaded&&!refresh)return;
 const beforeSig=archiveDisplaySignature(p),revision=roleArchiveRevision(kind,id),key=archiveScope(kind,id),epoch=roleAuthEpoch;p.busy=true;p.error=false;p.attemptedAt=Date.now();
 const abort=new AbortController();roleArchiveAborts.set(key,abort);const timer=setTimeout(()=>abort.abort(),8000);
 try{
  const loadDepth=more?1:Math.max(1,p.depth),merged=more?new Map(p.records):new Map();
  let next=more?p.next:null,total=p.total,depth=more?p.depth:0;
  for(let page=0;page<loadDepth;page++){
   const path=archivePath(kind,id)+'?limit=30'+(kind==='closed'?'&status=closed':'')+(next?'&cursor='+encodeURIComponent(next):'');
   const v=await readHQRoleJSON(path,abort);
   if(!Array.isArray(v.records)||!Number.isSafeInteger(v.total)||v.total<0||v.next_cursor!=null&&typeof v.next_cursor!=='string')throw Error('记录清单无效');
   const rows=v.records.map(r=>normalizeArchiveRow(r,kind));if(kind==='closed'&&rows.some(r=>!['complete','cancelled'].includes(r.state)))throw Error('归档工单状态无效');
   if(v.next_cursor&&v.next_cursor===next)throw Error('分页游标未推进');
   for(const r of rows)merged.set(r.id,r);
   next=v.next_cursor||null;total=v.total;depth++;
   if(!next)break;
  }
  if(abort.signal.aborted||epoch!==roleAuthEpoch)return;
  p.records=merged;p.total=total;p.next=next;p.depth=depth;p.loaded=true;p.fetchedAt=Date.now();if(!more)p.revision=revision;
 }catch(error){if([401,403].includes(error.status))purgeHQPrivateData();else if(abort.signal.reason!=='inactive')p.error=true;}
 finally{p.busy=false;clearTimeout(timer);if(roleArchiveAborts.get(key)===abort)roleArchiveAborts.delete(key);if(stillOpen&&selectedRole===id&&(kind==='closed'||roleArchiveSelection===kind)&&beforeSig!==archiveDisplaySignature(p))renderModal(true);}
}
function archiveDisplaySignature(p){return JSON.stringify([p.loaded,p.error,p.total,p.next,[...p.records.values()]])}
function roleArchiveRevision(kind,id){const r=roleSnapshot.roles.get(id),revision=r?.[kind==='health'?'health_revision':'history_revision']??null;return kind==='closed'&&r?.closed_work_count!=null?r.closed_work_count:revision}
function cancelRoleArchiveReads(){for(const c of roleArchiveAborts.values())c.abort('inactive');}
function cancelRoleSelectionReads(){for(const [key,c] of roleArchiveAborts)if(!key.endsWith(':closed'))c.abort('inactive');}
function ensureRoleArchive(){} // Unified role windows no longer read archived work.
function appendRoleArchiveNav(g){
 const id=g.role.id;if(id==='captain'){
  const b=button('健康档案','在工作台打开健康档案',()=>{
   if(typeof window.openStarkHealthArchive==='function'){closeRole({immediate:true});window.openStarkHealthArchive();}
  },'pin','hqTask hqPinnedArchive');
  b.dataset.hqFocus='role-health';b.setAttribute('role','option');b.setAttribute('aria-selected','false');
  b.append(el('small',null,'饮食 · 训练 · 健康'));taskColumn.append(b);
 }
}
// A project name is derived from persistent IDs and actual task data, not
// inferred from a work summary or assigned to the whole role by keywords.
function hqProjectTitle(taskId,knownTitle=null){if(!taskId)return '未关联任务';return hqIdentityText(knownTitle)||hqIdentityText(model.tasks.find(t=>t.id===taskId)?.title)||'关联任务待同步';}
function hqClosedWorkEntries(id){const p=roleArchivePage('closed',id);return sort([...p.records.values()],'observed_at').map(w=>({...w,work_id:w.id,shown_state:w.state,shown_label:w.state==='complete'?'已完成':'已取消',group:'closed'}));}
function hqRoleWorkGroups(g){
 const id=g.role.id,active=hqActiveWorkEntries(id),closed=hqClosedWorkEntries(id),workIds=new Set(active.map(x=>x.work_id)),records=[...active,...closed.filter(x=>!workIds.has(x.work_id))],linked=new Set(records.map(x=>x.task_id).filter(Boolean));
 const buckets={running:new Map(),pending:new Map(),readConditions:new Map(),open:new Map(),closed:new Map()};
 const add=(group,taskId,title,entry)=>{const key=taskId||'unlinked',map=buckets[group];if(!map.has(key))map.set(key,{task_id:taskId||null,title:hqProjectTitle(taskId,title),items:[]});map.get(key).items.push(entry);};
 for(const w of records)add(w.group,w.task_id,w.task_title,{type:'work',record:w});
 // Legacy ownership is retained separately. If there is a visible real
 // role-work record, the project header and detail keep its original task
 // entry instead of a second duplicate project/task button.
 for(const t of g.tasks){const receipt=typeof attentionTaskKind==='function'?attentionTaskKind(t):'unknown';if(receipt==='approval'){add('pending',t.id,t.title,{type:'task',record:t});continue}if(linked.has(t.id))continue;const group=t.state==='needs_attention'?(receipt==='unread'?'pending':'readConditions'):['in_progress','upcoming'].includes(t.state)?'open':'closed';add(group,t.id,t.title,{type:'task',record:t});}
 const time=item=>Date.parse(item.record.closed_at||item.record.observed_at||item.record.updated_at)||0;const orderedProjects=map=>[...map.values()].map(p=>({...p,items:p.items.sort((a,b)=>time(b)-time(a))})).sort((a,b)=>time(b.items[0])-time(a.items[0]));return {running:orderedProjects(buckets.running),pending:orderedProjects(buckets.pending),readConditions:orderedProjects(buckets.readConditions),open:orderedProjects(buckets.open),closed:orderedProjects(buckets.closed)};
}
function hqPreferredRoleWork(id){return hqActiveWorkEntries(id).find(x=>x.group==='running')||hqActiveWorkEntries(id)[0]||null;}
function selectHQRoleWork(record){cancelRoleSelectionReads();roleArchiveSelection='work';selectedRoleWork=record.work_id;selectedReport=null;selectedTask=null;++currentReportToken;renderModal(false);ensureRoleArchive();focusByKey('work:'+record.work_id);}
function makeHQInlineWork(w){
 const b=button('',(w.dynamic_role||'工作记录')+'，'+w.shown_label,()=>selectHQRoleWork(w),null,'hqTask hqInlineWork');b.dataset.hqFocus='work:'+w.work_id;b.dataset.hqWork=w.work_id;b.dataset.kind=w.shown_state;b.setAttribute('role','option');b.setAttribute('aria-selected',String(roleArchiveSelection==='work'&&selectedRoleWork===w.work_id));
 b.append(el('strong','hqInlineWorkTitle',w.dynamic_role||w.task_title||'工作记录'));const meta=el('span','hqInlineWorkMeta');meta.append(el('span','hqInlineWorkState',w.shown_label),el('time',null,fmt(w.closed_at||w.observed_at)));b.append(meta);if(w.shown_state==='working')b.append(hqExecutionConfigRow(hqWorkExecutionConfig(w),'hqExecutionProfile hqInlineExecutionConfig'));return b;
}
function makeHQLegacyTask(t,projectTitle){const b=el('button','hqTask');b.type='button';b.dataset.hqTask=t.id;b.dataset.hqFocus='task:'+t.id;b.setAttribute('role','option');b.setAttribute('aria-selected',String(!roleArchiveSelection&&!selectedReport&&t.id===selectedTask));b.append(el('strong','hqInlineWorkTitle',projectTitle));const meta=el('span','hqInlineWorkMeta');meta.append(badge(t),el('time',null,fmt(t.updated_at)));b.append(meta);const cat=classification(t);if(cat)b.append(el('span','hqTaskClass',cat));b.onclick=()=>{cancelRoleSelectionReads();roleArchiveSelection=null;selectedRoleWork=null;++currentReportToken;selectedReport=null;selectedTask=t.id;oldRoleTasks.set(selectedRole,t.id);renderModal(false);focusByKey('task:'+t.id)};return b;}
function appendRoleInlineWork(g){
 const id=g.role.id,groups=hqRoleWorkGroups(g),entry=roleSnapshot.roles.get(id),p=roleArchivePage('closed',id);
 if(!roleSnapshot.loaded||roleSnapshot.failed||entry?.active_works===null||!entry)taskColumn.append(el('p','hqEmpty hqWorkNotice',roleSnapshot.failed?'实时工单暂未确认，保留上次已读取记录。':'正在读取真实工单；原任务记录保留。'));
 for(const [key,label] of [['running','进行中'],['pending','待处理'],['readConditions','仍待处理（已读或同步待确认）'],['open','未结任务']]){if(['readConditions','open'].includes(key)&&!groups[key].length)continue;
  const section=el('section','hqRoleTaskSection');section.dataset.roleWorkSection=key;section.setAttribute('role','group');section.setAttribute('aria-label',label);const heading=el('div','hqTaskGroup hqWorkGroup',label);heading.dataset.roleWorkGroup=key;section.append(heading);taskColumn.append(section);
  for(const project of groups[key]){
   if(project.items.some(x=>x.type==='work')){const h=el('div','hqWorkProject');h.append(el('strong',null,project.title));if(project.task_id&&model.tasks.some(t=>t.id===project.task_id)){const b=button('原任务','查看 '+project.title+' 的原任务',()=>{closeRole();choose(project.task_id)},null,'hqControl hqWorkProjectLink');b.dataset.hqFocus='project:'+key+':'+project.task_id;h.append(b)}section.append(h);}
   for(const item of project.items)section.append(item.type==='work'?makeHQInlineWork(item.record):makeHQLegacyTask(item.record,project.title));
  }
  if(key!=='closed'&&!groups[key].length&&roleSnapshot.loaded&&!roleSnapshot.failed&&entry?.active_works!==null&&entry)section.append(el('p','hqEmpty hqWorkNotice',key==='running'?'暂无已确认进行中工单。':'暂无已确认待处理工单。'));
 }
 const archive=el('section','hqRoleTaskSection hqHistoryShortcut');
 archive.dataset.roleWorkSection='closed';archive.setAttribute('role','group');archive.setAttribute('aria-label','历史任务');
 const label=el('span','hqTaskGroup hqWorkGroup','历史任务');label.dataset.roleWorkGroup='closed';
 const go=button('查看','在工作动态查看 '+g.role.name+' 的历史任务',()=>{
  closeRole({immediate:true});window.openStarkRoleHistory(id);
 },null,'hqControl hqHistoryShortcutAction');
 go.dataset.hqFocus='role-history:'+id;go.append(icon('expand','disclose hqHistoryArrow'));
 archive.append(label,go);taskColumn.append(archive);
}
function renderHQInlineWorkDetail(){
 const active=hqActiveWorkEntries(selectedRole),closed=hqClosedWorkEntries(selectedRole),w=active.find(x=>x.work_id===selectedRoleWork)||closed.find(x=>x.work_id===selectedRoleWork);
 if(!w){modalDetail.append(el('p','hqEmpty','工单状态尚未确认。正在读取最新工作或归档记录。'));return;}
 const head=el('div','hqDetailTitle');head.append(el('h3',null,w.dynamic_role||'工作记录'));if(w.task_id&&model.tasks.some(t=>t.id===w.task_id))head.append(originalButton(w.task_id));modalDetail.append(head);
 modalDetail.append(el('div','hqWorkDetailProject',hqProjectTitle(w.task_id,w.task_title)),(()=>{const meta=el('div','hqInlineWorkMeta');meta.append(el('span',null,w.shown_label),el('time',null,fmt(w.observed_at)));return meta})(),el('p','hqDetailSummary',w.summary||'暂无已记录工作摘要。'));
 if(w.shown_state==='working')modalDetail.append(hqExecutionConfigRow(hqWorkExecutionConfig(w),'hqExecutionProfile hqInlineExecutionConfig'));if(w.closed_at)modalDetail.append(el('p','hqDetailMeta','结束时间 '+fmt(w.closed_at)));
 if(w.shown_state==='unknown')modalDetail.append(el('p','hqEmpty','当前执行状态需要重新核实；保留真实上次工作记录，不视为故障或完成。'));
}
function renderRoleArchiveSection(kind){
 const p=roleArchivePage(kind),id=selectedRole;
 const section=el('section','hqArchiveSection');section.dataset.archiveKind=kind;
 const title=el('h4','hqArchiveHeading','角色工作历史');section.append(title);
 if(p.total!=null)title.append(el('span','hqArchiveCount',String(p.total)+' 条'));
 const rows=sort([...p.records.values()],'observed_at');
 if(!p.loaded)staticArchiveMessage(section,p.error?'记录暂未读取成功。可以重试。':'正在读取专属记录…');
 else if(rows.length===0)staticArchiveMessage(section,'暂无已核验的角色工作记录。');
 else for(const v of rows){
  const item=el('article','hqArchiveItem');item.dataset.archiveId=v.id;
  const name=v.dynamic_role||'工作记录';item.append(el('strong',null,name));
  const meta=[stateLabel[v.state]||'已记录',fmt(v.observed_at)];
  if(kind==='history'&&v.closed_at)meta.push('结束 '+fmt(v.closed_at));
  item.append(el('div','hqDetailMeta',meta.join(' · ')),el('p',null,v.summary));section.append(item);
 }
 if(p.error&&p.loaded)staticArchiveMessage(section,'同步暂不可用，保留上次读取的记录。');
 if(p.busy&&p.loaded)staticArchiveMessage(section,'正在更新…');
 if(!p.busy&&p.error){const b=button('重试','重新读取专属记录',()=>loadHQRoleArchive(kind,id,{refresh:true}),null,'hqControl hqArchiveMore');b.dataset.hqFocus='archive-retry:'+kind;section.append(b)}
 if(p.loaded&&p.next){const b=button('加载更早记录','加载更早的专属记录',()=>loadHQRoleArchive(kind,id,{more:true}),null,'hqControl hqArchiveMore');b.dataset.hqFocus='archive-more:'+kind;b.disabled=p.busy;section.append(b)}
 modalDetail.append(section);
}
function staticArchiveMessage(section,text){section.append(el('p','hqEmpty',text))}
function renderRoleArchive(){
 if(roleAuthDenied){modalDetail.append(el('p','hqEmpty','专属记录的访问需要重新验证。'));return;}
 if(roleArchiveSelection==='notice'){renderHQNoticeDetail();return;}if(roleArchiveSelection==='work'){renderHQInlineWorkDetail();return;}
}
function releaseHQRoleState(){
 rolePollAbort?.abort('inactive');cancelRoleArchiveReads();
 roleArchiveAborts.clear();roleArchives.clear();cancelRoleModelDeadline();if(typeof resetHQNotices==='function')resetHQNotices({disposed:true});if(glassFrame!==null)cancelAnimationFrame(glassFrame);glassFrame=null;glassPixels=null;
}

/* White-tinted liquid glass. Keep the same clear surface, dark ink,
   contrast target and low-opacity floor in every HQ control. Local scene
   samples adjust only white opacity; backgrounds can never flip the theme.
   Samples never affect task data. */
const clearGlassPalette={tint:[255,255,255],text:[10,15,21],muted:[17,24,32],link:[9,29,39]};
const hqClamp=(n,l,h)=>Math.max(l,Math.min(h,n));
const hqLinear=n=>{const x=hqClamp(n,0,255)/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4};
const hqLuminance=rgb=>.2126*hqLinear(rgb[0])+.7152*hqLinear(rgb[1])+.0722*hqLinear(rgb[2]);
const hqContrast=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
const hqColor=rgb=>rgb.map(v=>Math.round(v)).join(',');
const hqComposite=(base,tint,a)=>base.map((x,i)=>x*(1-a)+tint[i]*a);
const hqSaturated=color=>{const g=.213*color[0]+.715*color[1]+.072*color[2];return color.map(v=>hqClamp(g+(v-g)*1.06,0,255))};
function clearGlassForColors(colors){
 const {tint,text,muted,link}=clearGlassPalette,inks=[text,muted,link].map(hqLuminance);
 const valid=Array.isArray(colors)?colors.filter(c=>Array.isArray(c)&&c.length>=3&&c.slice(0,3).every(Number.isFinite)).map(c=>hqSaturated(c.slice(0,3))):[];
 const floor=.235,target=5.1,check=(a,samples=valid)=>{
  let ratio=Infinity;
  for(const c of samples){const l=hqLuminance(hqComposite(c,tint,a));for(const ink of inks)ratio=Math.min(ratio,hqContrast(l,ink))}
  return ratio;
 };
 // A missing image/sample must never temporarily show unreadable dark ink.
 // Preserve the existing conservative white fallback even on true black.
 if(!valid.length)return {tone:'light',alpha:.555,ratio:check(.555,[[0,0,0]])};
 let alpha=floor;
 if(check(alpha)<target){let a=floor,b=.555;for(let j=0;j<13;j++){const mid=(a+b)/2;if(check(mid)>=target)b=mid;else a=mid}alpha=Math.min(.555,Math.ceil((b+.008)*1000)/1000)}
 return {tone:'light',alpha,ratio:check(alpha)};
}
function hqGlassTargets(){
 if(!rootReady||root.dataset.photoMode==="true")return [];
 const nodes=[...root.querySelectorAll('.hqGlass,.hqDataPop,.hqModal'),document.getElementById('rail'),document.getElementById('hqRailExit')];
 return nodes.map(node=>{
  if(!node||node.hidden||node===sceneState&&sceneState.hidden||node===modal&&!modal.open)return null;
  let rect=node.id==='rail'?railObstacle():zoneRect(node);
  if(node===modal&&rect&&Math.abs(node.offsetWidth-rect.width)>1){const rootRect=root.getBoundingClientRect();rect={x:node.offsetLeft-rootRect.x,y:node.offsetTop-rootRect.y,width:node.offsetWidth,height:node.offsetHeight};}
  if(!rect||rect.width<=0||rect.height<=0)return null;
  return {node,rect,id:node.dataset.contrastId||(node.dataset.contrastId='g'+(++contrastSerial))};
 }).filter(Boolean);
}
function styleHQGlass(t,s){
 const node=t.node;
 // On mobile the existing .20 scrim lies behind the open rail/close button.
 // Account for that real compositing layer instead of measuring unshaded sky.
 const dimmed=(node.id==='rail'||node.id==='hqRailExit')&&document.getElementById('shell')?.classList.contains('mobileRail');
 const colors=dimmed&&Array.isArray(s)?s.map(c=>Array.isArray(c)?c.map(v=>v*.8):c):s;
 const p=clearGlassForColors(colors);
 if(node.dataset.glassTone===p.tone&&node.dataset.glassAlpha===String(p.alpha))return;
 node.dataset.glassTone=p.tone;node.dataset.glassAlpha=String(p.alpha);node.style.setProperty('--glass-alpha',String(p.alpha));
}
function applyRoleGlassSamples(data){
 const samples=Array.isArray(data)?data:Array.isArray(data?.samples)?data.samples:[];
 const map=new Map(samples.map(x=>[x.id,x]));
 for(const t of hqGlassTargets()){
  const s=map.get(t.id);if(!s){styleHQGlass(t,[]);continue}
  let colors=s.colors;
  if(!Array.isArray(colors)&&Number.isFinite(s.min)&&Number.isFinite(s.max))colors=[s.min,s.max].map(l=>{const v=hqClamp(l,0,1),c=(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055)*255;return[c,c,c]});
  styleHQGlass(t,colors);
 }
}
// Cache exact source-pixel luminance once per loaded image. Rectangle
// scans no longer allocate RGB arrays or evaluate sRGB powers for every
// repeated box, while min/max source samples and contrast remain identical.
function glassPixelLuminance(data){
 const out=new Float64Array(data.length/4);
 for(let i=0;i<out.length;i++){const k=i*4,r=data[k],g=data[k+1],b=data[k+2],gray=.213*r+.715*g+.072*b;out[i]=.2126*hqLinear(gray+(r-gray)*1.06)+.7152*hqLinear(gray+(g-gray)*1.06)+.0722*hqLinear(gray+(b-gray)*1.06)}
 return out;
}
function glassBoxExtrema(data,luma,W,x0,y0,x1,y1){
 let dark=-1,bright=-1,dl=Infinity,bl=-Infinity;
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*W+x,l=luma[i];if(l<dl){dark=i;dl=l}if(l>bl){bright=i;bl=l}}
 const pixel=i=>[data[i*4],data[i*4+1],data[i*4+2]];
 return [...(dark>=0?[pixel(dark)]:[]),...(bright>=0?[pixel(bright)]:[])];
}
let glassSampleKey=null;
function sampleLiteBackdrop(){
 if(!liteImage?.complete||!liteAsset||!liteImage.naturalWidth||!projection)return;
 const W=512,H=Math.round(W*liteAsset.height/liteAsset.width);
 if(!glassPixels||glassPixels.image!==liteImage){glassSampleKey=null;
  try{const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const context=canvas.getContext('2d',{willReadFrequently:true});context.imageSmoothingQuality='high';context.drawImage(liteImage,0,0,W,H);const data=context.getImageData(0,0,W,H).data;glassPixels={image:liteImage,data,luma:glassPixelLuminance(data),width:W,height:H}}catch{glassPixels=null}
 }
 const {width,height}=projection,frame=projection.liteFrame||liteFrame(liteAsset,width,height);if(!frame)return;
 const {pw,ph,ox,oy}=frame;
 if(!glassPixels||!pw||!ph){applyRoleGlassSamples(null);return}
 const targets=hqGlassTargets(),key=JSON.stringify([width,height,pw,ph,ox,oy,targets.map(t=>[t.id,...Object.values(t.rect).map(Math.round)])]);if(glassSampleKey===key)return;glassSampleKey=key;
 const samples=[];
 for(const {id,rect} of targets){
  const loX=Math.floor((rect.x-ox)/pw*W),loY=Math.floor((rect.y-oy)/ph*H),hiX=Math.ceil((rect.x+rect.width-ox)/pw*W),hiY=Math.ceil((rect.y+rect.height-oy)/ph*H);
  // The current photo is edge-to-edge. Sample only its real visible pixels
  // through the exact same responsive frame as the image and the role anchors.
  const colors=[];
  const x0=hqClamp(loX,0,W),y0=hqClamp(loY,0,H),x1=hqClamp(hiX,0,W),y1=hqClamp(hiY,0,H),data=glassPixels.data;
  colors.push(...glassBoxExtrema(data,glassPixels.luma,W,x0,y0,x1,y1));samples.push({id,colors});
 }
 applyRoleGlassSamples(samples);
}
function requestHQGlass(){
 if(glassFrame!==null||!rootReady||!visible||document.hidden||root.dataset.photoMode==="true")return;
 glassFrame=requestAnimationFrame(()=>{
  glassFrame=null;
  if(hqMode==='lite'){sampleLiteBackdrop();return}
  if(controller?.sampleContrast&&sceneInfo.ready){try{const targets=hqGlassTargets();if(targets.length){const r=controller.sampleContrast(targets.map(t=>({...t.rect,id:t.id})));if(r)applyRoleGlassSamples(r)}}catch{applyRoleGlassSamples(null)}}
 });
}

// Refresh an already-open role modal on authoritative reminder receipt changes, not the 3D scene.
if(typeof window!=='undefined')window.starkAttentionChanged=()=>{if(stillOpen)renderModal(true);};

/* Singapore-time scene selection. Weather is not an execution status,
   and switching scene illumination must not alter task/role state. */
const weatherClock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Singapore',hour:'2-digit',hourCycle:'h23'});
function hqWeatherAt(date=new Date()){
 const hour=Number(weatherClock.formatToParts(date).find(p=>p.type==='hour')?.value);
 return hour>=9&&hour<16?'day':'twilight';
}
let hqWeatherTimer=null,weatherDesired=hqWeatherAt(),weatherLiteActual=null,weather3DActual=null,weatherController=null;
let weatherSwap=null,weatherToken=0,weatherRetryAt=0,weatherRetrySpec=null,weatherIssue=null;
function selectHQWeatherLite(m,preferred=weatherDesired){
 const pick=mode=>typeof chooseResponsiveLite==='function'?chooseResponsiveLite(m,mode):lightImageSpec({lite:mode==='day'?m?.liteDay:m?.lite});
 if(preferred==='day'){try{return {mode:'day',spec:pick('day'),fallback:false}}catch{}}
 return {mode:'twilight',spec:pick('twilight'),fallback:preferred==='day'};
}
function sameLiteSpec(a,b){return !!a&&!!b&&(a.url&&b.url?a.url===b.url:a===b);}
function setWeatherDisplay(actual,issue=null){
 if(!rootReady)return;
 const changed=root.dataset.hqWeather!==actual||weatherIssue!==issue;
 root.dataset.hqWeather=actual||'pending';weatherIssue=issue;
 if(changed)updateStatus();
}
function weatherNote(){
 if(weatherIssue)return weatherIssue;
 const actual=root?.dataset.hqWeather;
 return actual==='day'?'新加坡时间 · 日景':actual==='twilight'?'新加坡时间 · 暮景':'';
}
function cancelHQWeatherSwap(){
 ++weatherToken;
 if(weatherSwap){weatherSwap.cancel?.();weatherSwap=null;}
 weatherRetryAt=0;weatherRetrySpec=null;
}
function appliedHQWeatherLite(selection){
 weatherLiteActual=selection.mode;
 setWeatherDisplay(selection.mode,selection.fallback?'日景资源未就绪，暂保留暮景。':null);if(selection.fallback){weatherRetryAt=Date.now()+60000;weatherRetrySpec=selection.spec?.url||null;}else{weatherRetryAt=0;weatherRetrySpec=null;}
}
function createWeatherImage(spec){
 const img=el('img','hqStatic');
 img.alt=window.STARK_LOCAL_REVIEW?'本地验收场景固定视角（轻量版）':'Agent Workspace 办公室固定视角（轻量版）';
 img.decoding='async';img.draggable=false;
 return img;
}
async function swapHQWeatherLite(mode){
 if(!liteShown||!visible||hqMode!=='lite'||weatherSwap)return;
 const generation=hqGeneration,token=++weatherToken;
 const pending={mode,cancel:null,reselect:false};weatherSwap=pending;
 const valid=()=>visible&&hqMode==='lite'&&liteShown&&token===weatherToken&&generation===hqGeneration&&weatherDesired===mode;
 let chosen=null,manifest=null;
 try{
  manifest=await getHQManifest();chosen=selectHQWeatherLite(manifest,mode);
  if(!valid())return;
  const key=chosen.spec?.url||chosen.spec?.id||null;
  if(weatherLiteActual===chosen.mode&&sameLiteSpec(liteAsset,chosen.spec)){appliedHQWeatherLite(chosen);return;}
  if(Date.now()<weatherRetryAt&&weatherRetrySpec===key)return;
  const img=createWeatherImage(chosen.spec);pending.cancel=()=>img.removeAttribute('src');
  await new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(Error('Weather image timeout')),12000);
   pending.cancel=()=>{clearTimeout(timeout);img.removeAttribute('src');reject(Error('Weather swap cancelled'))};
   img.addEventListener('load',()=>{clearTimeout(timeout);resolve()},{once:true});
   img.addEventListener('error',()=>{clearTimeout(timeout);reject(Error('Weather image unavailable'))},{once:true});
   img.src=assetURL(chosen.spec,'.webp');
  });
  if(!valid())return;
  if(img.naturalWidth!==chosen.spec.width||img.naturalHeight!==chosen.spec.height)throw Error('Weather image dimensions mismatched');
  if(typeof img.decode==='function')await img.decode();
  if(!valid())return;
  // If the viewport crossed another aspect family during decoding, do not
  // commit an obsolete image. Keep the current full-bleed view and reselect.
  const latest=selectHQWeatherLite(manifest,mode);
  if(!sameLiteSpec(latest.spec,chosen.spec)){pending.reselect=true;img.removeAttribute('src');return;}
  if(typeof setLiteFrame==='function'){const vp=liteViewport();setLiteFrame(img,liteFrame(chosen.spec,vp.width,vp.height));}
  // Atomic image + projection swap, no blank frame or role/modal reset.
  liteImage.replaceWith(img);liteImage=img;liteAsset=chosen.spec;
  glassPixels=null;appliedHQWeatherLite(chosen);liteProjection();
 }catch{
  if(valid()){weatherRetryAt=Date.now()+60000;weatherRetrySpec=chosen?.spec?.url||chosen?.spec?.id||null;setWeatherDisplay(weatherLiteActual,'场景光照或视图资源暂不可用，保留当前画面。');if(manifest&&chosen)try{pending.reselect=!sameLiteSpec(selectHQWeatherLite(manifest,mode).spec,chosen.spec)}catch{}}
 }finally{
  if(weatherSwap===pending){weatherSwap=null;if(pending.reselect&&valid())queueMicrotask(()=>swapHQWeatherLite(mode));}
 }
}
let weather3DPending=null;
async function applyHQWeather3D(c,mode=weatherDesired){
 if(!c||controller!==c||hqMode==='lite'||!visible||document.hidden)return;
 if(weatherController===c&&weather3DActual===mode||weather3DPending?.c===c&&weather3DPending.mode===mode)return;
 const pending={c,mode};weather3DPending=pending;
 try{
  if(typeof c.setWeather!=='function'){if(mode==='day')setWeatherDisplay('twilight','日景渲染暂不可用，保留暮景。');else{weatherController=c;weather3DActual='twilight';setWeatherDisplay('twilight')}return}
  const result=await c.setWeather(mode);
  if(controller!==c||hqMode==='lite'||weather3DPending!==pending)return;
  if(result===false){setWeatherDisplay(weather3DActual||'twilight','场景光照切换未完成，保留当前画面。');return}
  weatherController=c;weather3DActual=mode;setWeatherDisplay(mode);
 }catch{if(controller===c&&hqMode!=='lite')setWeatherDisplay(weather3DActual||'twilight','场景光照切换未完成，保留当前画面。')}
 finally{if(weather3DPending===pending)weather3DPending=null;}
}
function refreshHQWeather(){
 const next=hqWeatherAt();
 if(weatherDesired!==next){weatherDesired=next;cancelHQWeatherSwap();}
 if(!rootReady||!visible||document.hidden)return;
 if(hqMode==='lite'){
  if(liteShown)swapHQWeatherLite(weatherDesired);
 }else if(controller&&sceneInfo.ready)applyHQWeather3D(controller,weatherDesired);
}
function startHQWeatherClock(){
 if(hqWeatherTimer!==null)return;
 weatherDesired=hqWeatherAt();hqWeatherTimer=setInterval(refreshHQWeather,30000);
}
function stopHQWeatherClock(){
 if(hqWeatherTimer!==null)clearInterval(hqWeatherTimer);hqWeatherTimer=null;cancelHQWeatherSwap();weatherController=null;weather3DPending=null;
}

/* Private, authoritative role notices. A notice is not a delivered chat
   report and acknowledging it never approves anything. */
const hqNoticeID=id=>typeof id==='string'&&/^[a-f0-9]{64}$/.test(id),hqNoticeDate=x=>Number.isFinite(Date.parse(x))?x:null;
function normalizeHQNotice(x){
 if(!x||!hqNoticeID(x.notice_id)||!hqRoleIds.has(x.role_key)||!['completion','approval'].includes(x.kind)||typeof x.title!=='string'||typeof x.summary!=='string'||!hqNoticeDate(x.created_at)||!hqNoticeDate(x.occurred_at))throw Error('通知记录无效');
 if(x.kind==='approval'&&(typeof x.review_id!=='string'||!x.review_id||!['pending','expired','approved','rejected','cancelled'].includes(x.review_status)))throw Error('审批通知无效');
 return {notice_id:x.notice_id,role_key:x.role_key,kind:x.kind,work_id:typeof x.work_id==='string'?x.work_id:null,task_id:typeof x.task_id==='string'?x.task_id:null,review_id:typeof x.review_id==='string'?x.review_id:null,title:x.title,summary:x.summary,occurred_at:x.occurred_at,created_at:x.created_at,presented_at:hqNoticeDate(x.presented_at),read_at:hqNoticeDate(x.read_at),review_status:x.kind==='approval'?x.review_status:null,requires_native_approval:x.kind==='approval'?x.requires_native_approval===true:null};
}
const hqNoticePriority=r=>(r.kind==='approval'?1e15:0)+Date.parse(r.created_at);
function chooseHQNoticeRows(rows,anchors=null){
 const roles=new Set(),out=[];
 for(const r of [...rows].sort((a,b)=>hqNoticePriority(b)-hqNoticePriority(a)||a.notice_id.localeCompare(b.notice_id))){if(roles.has(r.role_key))continue;if(anchors&&!anchors.some(a=>a.id===r.role_key&&a.visible&&!a.occluded&&Number.isFinite(a.x)&&Number.isFinite(a.y)))continue;roles.add(r.role_key);out.push(r)}return out;
}
function hqNoticePage(){return {ids:[],next:null,total:null,depth:0,loaded:false,error:false,busy:false,firstSig:null};}
class HQNoticeStore{
 constructor({fetcher=(...args)=>globalThis.fetch(...args),onChange=()=>{},onDenied=()=>{},storage=null}={}){this.fetcher=fetcher;this.onChange=onChange;this.onDenied=onDenied;this.storage=storage;this.storageKey='stark-office-notice-receipts-v1';this.items=new Map();this.pages={unread:hqNoticePage(),all:hqNoticePage()};this.unreadCount=null;this.unpresentedCount=null;this.epoch=0;this.controllers=new Set();this.sessionShown=new Set();this.pendingPresented=new Set();this.pendingRead=new Set();this.acking=new Set();this.bulkRequest=null;this.bulkBusy=false;this.bulkError=false;this.disposed=false;
  try{const v=JSON.parse(this.storage?.getItem(this.storageKey)||'{}');for(const [key,set] of [['presented',this.pendingPresented],['read',this.pendingRead]])if(Array.isArray(v[key]))for(const id of v[key].filter(hqNoticeID).slice(0,400))set.add(id);}catch{}
 }
 persist(){try{this.storage?.setItem(this.storageKey,JSON.stringify({presented:[...this.pendingPresented].slice(0,400),read:[...this.pendingRead].slice(0,400)}))}catch{}}
 reset({denied=false,disposed=false}={}){this.epoch++;for(const c of this.controllers)c.abort();this.controllers.clear();this.items.clear();this.pages={unread:hqNoticePage(),all:hqNoticePage()};this.unreadCount=null;this.unpresentedCount=null;this.sessionShown.clear();this.acking.clear();this.bulkRequest=null;this.bulkBusy=false;this.bulkError=false;this.disposed=disposed;if(denied){this.pendingPresented.clear();this.pendingRead.clear();try{this.storage?.removeItem(this.storageKey)}catch{}}}
 async request(url,opts={}){const ctrl=new AbortController(),epoch=this.epoch,timer=setTimeout(()=>ctrl.abort(),8000);this.controllers.add(ctrl);try{if(this.disposed)throw Error('通知已关闭');const r=await this.fetcher(url,{cache:'no-store',credentials:'same-origin',...opts,signal:ctrl.signal});if(epoch!==this.epoch)throw Error('旧通知响应已失效');if([401,403].includes(r.status)){this.onDenied();throw Error('访问需验证')}if(!r.ok)throw Error('通知暂不可用');const v=await r.json();if(epoch!==this.epoch)throw Error('旧通知响应已失效');return v;}finally{clearTimeout(timer);this.controllers.delete(ctrl)}}
 merge(raw){const r=normalizeHQNotice(raw),old=this.items.get(r.notice_id);if(old?.presented_at&&!r.presented_at)r.presented_at=old.presented_at;if(old?.read_at&&!r.read_at)r.read_at=old.read_at;this.items.set(r.notice_id,r);if(r.presented_at)this.pendingPresented.delete(r.notice_id);if(r.read_at){this.pendingRead.delete(r.notice_id);this.sessionShown.delete(r.notice_id);}return r;}
 async page(status='unread',{more=false}={}){
  if(!['unread','all'].includes(status)||this.disposed)return;const p=this.pages[status],epoch=this.epoch;if(p.busy||more&&(!p.loaded||!p.next))return;p.busy=true;const before=JSON.stringify([p.ids.map(id=>this.items.get(id)),p.error,p.loaded,p.total,p.next,this.unreadCount,this.unpresentedCount]);
  try{let cursor=more?p.next:null,depth=more?p.depth:0,ids=more?[...p.ids]:[],total=p.total,firstSig=p.firstSig;const pages=more?1:Math.max(1,p.depth),seen=new Set();
   for(let i=0;i<pages;i++){const raw=await this.request('/api/role-notices?status='+status+'&limit=50'+(cursor?'&cursor='+encodeURIComponent(cursor):''));if(!Array.isArray(raw.notices)||!Number.isSafeInteger(raw.total)||raw.total<0||!Number.isSafeInteger(raw.unread_count)||raw.unread_count<0||!Number.isSafeInteger(raw.unpresented_count)||raw.unpresented_count<0||raw.next_cursor!=null&&typeof raw.next_cursor!=='string')throw Error('通知分页无效');
    // Validate every row before exposing it or mutating private caches.
    raw.notices.forEach(normalizeHQNotice);const sig=JSON.stringify([raw.notices,raw.next_cursor,raw.total,raw.unread_count,raw.unpresented_count]);
    this.unreadCount=raw.unread_count;this.unpresentedCount=raw.unpresented_count;
    if(!more&&i===0&&p.loaded&&firstSig===sig){p.error=false;ids=[...p.ids];cursor=p.next;total=p.total;depth=p.depth;break;}
    if(!more&&i===0)firstSig=sig;
    for(const item of raw.notices){const r=this.merge(item);if(!ids.includes(r.notice_id))ids.push(r.notice_id)}
    cursor=raw.next_cursor||null;total=raw.total;depth++;if(cursor&&seen.has(cursor))throw Error('通知游标重复');if(cursor)seen.add(cursor);if(!cursor)break;
   }
   if(epoch!==this.epoch)return;p.ids=ids;p.next=cursor;p.total=total;p.depth=depth;p.firstSig=firstSig;p.loaded=true;p.error=false;this.persist();return true;
  }catch{if(epoch===this.epoch)p.error=true;}finally{if(epoch===this.epoch){p.busy=false;const after=JSON.stringify([p.ids.map(id=>this.items.get(id)),p.error,p.loaded,p.total,p.next,this.unreadCount,this.unpresentedCount]);if(after!==before)this.onChange();}}
 }
 unread(r){return !!r&&!r.read_at&&!this.pendingRead.has(r.notice_id)&&(r.kind==='completion'||r.review_status==='pending');}
 rows(status='unread'){return (this.pages[status]?.ids||[]).map(id=>this.items.get(id)).filter(r=>r&&(status==='all'||this.unread(r)));}
 candidates(anchors){const p=this.pages.unread;if(!p.loaded||p.error)return [];return chooseHQNoticeRows(this.rows('unread').filter(r=>this.sessionShown.has(r.notice_id)||!r.presented_at&&!this.pendingPresented.has(r.notice_id)),anchors);}
 roleUnread(id){return this.rows('unread').filter(r=>r.role_key===id).length;}
 async ack(id,kind){if(!hqNoticeID(id)||!['presented','read'].includes(kind)||this.disposed)return false;const key=kind+':'+id;if(this.acking.has(key))return false;const epoch=this.epoch;this.acking.add(key);
  try{const v=await this.request('/api/role-notices/'+id+'/'+kind,{method:'POST'});if(v.notice_id!==id||!hqNoticeDate(v[kind==='read'?'read_at':'presented_at']))throw Error('通知回执未核验');const r=this.items.get(id);if(r){if(hqNoticeDate(v.presented_at))r.presented_at=v.presented_at;if(hqNoticeDate(v.read_at))r.read_at=v.read_at;}
   if(hqNoticeDate(v.presented_at))this.pendingPresented.delete(id);if(hqNoticeDate(v.read_at)){this.pendingRead.delete(id);this.sessionShown.delete(id);}this.persist();this.onChange();return true;
  }catch{return false;}finally{if(epoch===this.epoch)this.acking.delete(key);}
 }
 presented(id){const r=this.items.get(id);if(!this.unread(r)||r.presented_at||this.pendingPresented.has(id)||this.sessionShown.has(id))return;this.sessionShown.add(id);this.pendingPresented.add(id);this.persist();this.ack(id,'presented');}
 read(id){const r=this.items.get(id);if(!r||r.read_at)return;this.sessionShown.delete(id);if(this.pendingRead.has(id))return;this.pendingRead.add(id);this.persist();this.onChange();this.ack(id,'read').then(ok=>{if(ok)this.page('unread');});}
 async readAll(){
  if(this.disposed||this.bulkBusy||(!this.bulkRequest&&(!this.pages.unread.loaded||this.pages.unread.error||!this.unreadCount)))return false;
  const epoch=this.epoch;if(!this.bulkRequest)this.bulkRequest={id:crypto.randomUUID(),captured:[...this.items.values()].filter(r=>this.unread(r)).map(r=>r.notice_id)};
  const request=this.bulkRequest;this.bulkBusy=true;this.bulkError=false;this.onChange();
  try{
   const v=await this.request('/api/role-notices/read-all',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({request_id:request.id})});
   if(v.request_id!==request.id||!hqNoticeDate(v.read_at)||!Number.isSafeInteger(v.updated)||v.updated<0)throw Error('批量通知回执无效');
   if(epoch!==this.epoch)return false;
   // Only the captured, actually unread records are marked by the verified
   // server receipt. Fresh arrivals are never cleared optimistically.
   for(const id of request.captured){const r=this.items.get(id);if(r&&!r.read_at)r.read_at=v.read_at;this.pendingRead.delete(id);this.sessionShown.delete(id);}
   this.bulkRequest=null;this.persist();this.pages.unread.firstSig=null;this.pages.all.firstSig=null;this.onChange();
   await this.page('unread');if(this.pages.all.loaded)await this.page('all');return true;
  }catch{if(epoch===this.epoch){this.bulkError=true;this.onChange();}return false;}
  finally{if(epoch===this.epoch){this.bulkBusy=false;this.onChange();}}
 }
 async poll({all=false}={}){await this.page('unread');if(this.disposed||this.pages.unread.error)return;for(const id of [...this.pendingRead].slice(0,4))await this.ack(id,'read');for(const id of [...this.pendingPresented].filter(x=>!this.pendingRead.has(x)).slice(0,4))await this.ack(id,'presented');if(all)await this.page('all');}
}
let hqNoticeStore=null,hqNoticeButton=null,hqNoticePop=null,hqNoticeListStatus='unread',selectedHQNotice=null,hqNoticeFramePending=new Set(),hqNoticeRendered=new Set(),hqNoticePollBusy=false;
function initHQNotices(parent){
 if(hqNoticeStore)return;let storage=null;try{storage=window.localStorage}catch{}
 hqNoticeStore=new HQNoticeStore({storage,onChange:noticeViewsChanged,onDenied:()=>purgeHQPrivateData()});
 const read=hqNoticeStore.page.bind(hqNoticeStore),unread=observeSyncRead('notices',opts=>read('unread',opts));hqNoticeStore.page=(status='unread',opts={})=>status==='unread'&&!opts.more?unread(opts):read(status,opts);
 const box=el('div','hqStatusBox hqNoticeBox');hqNoticeButton=button('','角色通知',()=>toggleHQNoticePop(),'bell','hqControl hqGlass hqNoticeButton');hqNoticeButton.id='hqNoticeButton';hqNoticeButton.setAttribute('aria-expanded','false');hqNoticeButton.append(el('span','hqNoticeCount'));hqNoticePop=el('div','hqDataPop hqNoticePopover');hqNoticePop.id='hqNoticePop';hqNoticePop.hidden=true;box.append(hqNoticeButton,hqNoticePop);parent.append(box);refreshHQNoticeButton();
}
function refreshHQNoticeButton(){if(!hqNoticeButton||!hqNoticeStore)return;const p=hqNoticeStore.pages.unread,known=p.loaded&&!p.error&&!roleAuthDenied&&!['offline','failed'].includes(syncInfo.connection),n=known?hqNoticeStore.unreadCount:null,badge=hqNoticeButton.lastChild;badge.textContent=n==null?'—':n>99?'99+':String(n);badge.hidden=n===0;hqNoticeButton.setAttribute('aria-label','角色通知'+(n==null?'，数量待同步':n?'，'+n+' 条未读':'，无未读通知'));hqNoticeButton.title=hqNoticeButton.getAttribute('aria-label');}
function noticeViewsChanged(){if(!rootReady)return;refreshHQNoticeButton();if(hqNoticePop&&!hqNoticePop.hidden)renderHQNoticePop();renderRoles();if(stillOpen&&roleArchiveSelection==='notice')renderModal(true);layoutReports();}
function resetHQNotices({disposed=false}={}){if(!hqNoticeStore)return;hqNoticeStore.reset({denied:!disposed,disposed});selectedHQNotice=null;hqNoticeFramePending.clear();hqNoticeRendered.clear();for(const b of bubbleEls.values())b.remove?.();bubbleEls.clear();if(hqNoticePop){hqNoticePop.replaceChildren();hqNoticePop.hidden=true;}if(hqNoticeButton)hqNoticeButton.setAttribute('aria-expanded','false');refreshHQNoticeButton();}
async function pollHQNotices(){if(!rootReady||!hqNoticeStore||roleAuthDenied||document.hidden||hqNoticePollBusy)return;hqNoticePollBusy=true;try{await hqNoticeStore.poll({all:!!hqNoticePop&&!hqNoticePop.hidden&&hqNoticeListStatus==='all'});}finally{hqNoticePollBusy=false;}}
function closeHQNoticePop(immediate=false){if(!hqNoticePop||hqNoticePop.hidden)return;if(immediate)StarkMotion.hidePop(hqNoticePop,hqNoticeButton);else StarkMotion.pop(hqNoticePop,hqNoticeButton,false);layoutReports();}
function toggleHQNoticePop(){if(!hqNoticePop)return;if(!hqNoticePop.hidden){closeHQNoticePop();return;}if(statusPop&&!statusPop.hidden)StarkMotion.hidePop(statusPop,statusButton);hqNoticeListStatus='unread';renderHQNoticePop();const b=hqNoticeButton.getBoundingClientRect(),w=Math.min(332,innerWidth-24);hqNoticePop.style.left=Math.round(Math.max(12,Math.min(innerWidth-w-12,b.left)))+'px';hqNoticePop.style.top=Math.round(b.bottom+8)+'px';StarkMotion.pop(hqNoticePop,hqNoticeButton,true);layoutReports();hqNoticeStore.page('unread');}
function noticeKindText(r){return r.kind==='completion'?'已完成':r.review_status==='pending'?'待审批':({expired:'审批已过期',approved:'已确认',rejected:'需调整',cancelled:'已撤回'}[r.review_status]||'审批记录');}
function renderHQNoticePop(){if(!hqNoticePop||!hqNoticeStore)return;const p=hqNoticeStore.pages[hqNoticeListStatus],head=el('div','hqNoticeListHead');const controls=el('div','hqNoticeHeaderActions'),readAll=button(hqNoticeStore.bulkBusy?'处理中…':'全部已读','标记所有当前未读角色通知为已读',()=>hqNoticeStore.readAll(),null,'hqControl hqNoticeReadAll hqGlass');readAll.dataset.noticeFocus='read-all';readAll.disabled=roleAuthDenied||['offline','failed'].includes(syncInfo.connection)||hqNoticeStore.bulkBusy||(!hqNoticeStore.bulkRequest&&(!hqNoticeStore.pages.unread.loaded||hqNoticeStore.pages.unread.error||!hqNoticeStore.unreadCount));controls.append(readAll,button('','关闭通知列表',()=>closeHQNoticePop(),'close','hqControl hqNoticeListClose'));head.append(el('strong',null,'角色通知'),controls);
 const tabs=el('div','hqNoticeTabs');for(const [k,label] of [['unread','未读'],['all','全部']]){const b=button(label,label+'通知',()=>{hqNoticeListStatus=k;renderHQNoticePop();hqNoticeStore.page(k);},null,'hqControl');b.setAttribute('aria-pressed',String(k===hqNoticeListStatus));tabs.append(b)}
 const content=el('div','hqNoticeListContent');if(hqNoticeStore.bulkError)content.append(el('p','hqEmpty','全部已读暂未确认，请重试。'));if(!p.loaded||p.error)content.append(el('p','hqEmpty',p.error?'通知暂未同步，保留已读取记录。':'正在读取真实通知…'));
 const focusKey=hqNoticePop.contains(document.activeElement)?document.activeElement?.dataset?.noticeFocus:null;const records=hqNoticeStore.rows(hqNoticeListStatus);for(const r of records){const role=roles.find(x=>x.id===r.role_key),row=el('article','hqNoticeListRow');row.dataset.noticeId=r.notice_id;const main=button('','查看 '+role.name+' '+r.title,()=>openHQNotice(r.notice_id,main),null,'hqNoticeRowOpen');main.dataset.noticeFocus='open:'+r.notice_id;main.append(el('span','hqNoticeEyebrow',role.short+' · '+noticeKindText(r)),el('strong',null,r.title),el('small',null,fmt(r.occurred_at)));const unread=hqNoticeStore.unread(r),pending=hqNoticeStore.pendingRead.has(r.notice_id);row.append(main);if(unread){const dismiss=button('','标为已读',()=>hqNoticeStore.read(r.notice_id),'close','hqControl hqNoticeListClose');dismiss.dataset.noticeFocus='read:'+r.notice_id;row.append(dismiss);}else if(pending)row.append(el('small','hqNoticeReadFlag','已查看 · 待同步'));content.append(row);}
 if(!records.length&&p.loaded&&!p.error)content.append(el('p','hqEmpty',hqNoticeListStatus==='unread'?'暂无未读通知。':'暂无已记录通知。'));
 if(p.next){const b=button('加载更多','加载更早通知',()=>hqNoticeStore.page(hqNoticeListStatus,{more:true}),null,'hqControl hqArchiveMore');b.disabled=p.busy;content.append(b)}
 if(p.error)content.append(button('重试','重新读取通知',()=>hqNoticeStore.page(hqNoticeListStatus),null,'hqControl hqArchiveMore'));
 const scroll=hqNoticePop.querySelector('.hqNoticeListContent')?.scrollTop||0;hqNoticePop.replaceChildren(head,tabs,content);content.scrollTop=scroll;if(focusKey){const target=[...hqNoticePop.querySelectorAll('[data-notice-focus]')].find(n=>n.dataset.noticeFocus===focusKey);(target||tabs.querySelector('[aria-pressed=true]'))?.focus({preventScroll:true});}requestHQGlass();
}
function openHQNotice(id,source=null){const r=hqNoticeStore?.items.get(id);if(!r||roleAuthDenied)return;if(r.kind==='approval'&&r.review_status==='pending'){closeHQNoticePop(true);hqNoticeStore.read(id);openRequest(r.review_id);return;}
 openRole(r.role_key,r.task_id||null,null,source);selectedHQNotice=id;roleArchiveSelection='notice';selectedRoleWork=null;selectedReport=null;selectedTask=null;renderModal(false);hqNoticeStore.read(id);const title=modalDetail.querySelector('h3');if(title){title.tabIndex=-1;title.focus({preventScroll:true});}
}
function renderHQNoticeDetail(){const r=hqNoticeStore?.items.get(selectedHQNotice);if(!r||roleAuthDenied){modalDetail.append(el('p','hqEmpty','通知详情暂未确认。'));return;}
 const row=el('div','hqDetailTitle');row.append(el('h3',null,r.title));if(r.task_id&&model.tasks.some(t=>t.id===r.task_id))row.append(originalButton(r.task_id));modalDetail.append(row,el('div','hqWorkDetailProject',hqProjectTitle(r.task_id)),el('div','hqDetailMeta',noticeKindText(r)+' · '+fmt(r.occurred_at)),el('p','hqDetailSummary',r.summary));if(r.kind==='approval'&&r.review_status==='pending')modalDetail.append(button('查看审批事项','打开真实审批事项',()=>openRequest(r.review_id),null,'hqControl hqArchiveMore'));
}
function makeHQNoticeBubble(r){const role=roles.find(x=>x.id===r.role_key),b=el('article','hqBubble hqGlass hqNoticeBubble');b.dataset.noticeId=r.notice_id;b.dataset.role=r.role_key;b.dataset.contrastId='notice-'+r.notice_id;b.setAttribute('role','group');b.setAttribute('aria-label',role.name+' '+noticeKindText(r)+'：'+r.title);
 const main=button('','查看 '+role.name+' '+r.title,()=>openHQNotice(r.notice_id,main),null,'hqNoticeBubbleOpen');const eyebrow=el('span','hqNoticeEyebrow',role.short+' · '+noticeKindText(r));main.append(eyebrow,el('strong','hqNoticeTitle',r.title),el('span','hqNoticeSummary',r.summary),el('span','hqNoticeLink',r.kind==='approval'?'查看审批 →':'查看汇报 →'));const dismiss=button('','收起该通知并标为已读',()=>{const focused=b.contains(document.activeElement);hqNoticeStore.read(r.notice_id);if(focused)(roleEls.get(r.role_key)||hqNoticeButton)?.focus({preventScroll:true});},'close','hqControl hqNoticeBubbleClose');b.append(main,dismiss);b._arrow=main;
 for(const event of ['pointerdown','pointerup','wheel','touchstart'])b.addEventListener(event,e=>e.stopPropagation(),{passive:true});return b;
}
function syncHQNoticeBubbles(){const rows=hqNoticeStore&&visible&&!stillOpen&&!roleAuthDenied&&!['offline','failed'].includes(syncInfo.connection)?hqNoticeStore.candidates(projection?.anchors):[],wanted=new Map(rows.map(r=>[r.notice_id,r]));
 for(const [id,b] of bubbleEls)if(!wanted.has(id)){b.remove?.();bubbleEls.delete(id)}
 for(const [id,r] of wanted)if(!bubbleEls.has(id)){const b=makeHQNoticeBubble(r);b.hidden=true;labels.append(b);bubbleEls.set(id,b);}
}
function markHQNoticeVisible(id,b){if(hqNoticeRendered.has(id)||hqNoticeFramePending.has(id)||!hqNoticeStore)return;hqNoticeFramePending.add(id);b.classList.add('hqNoticeArrived');requestAnimationFrame(()=>requestAnimationFrame(()=>{hqNoticeFramePending.delete(id);if(document.hidden||!visible||stillOpen||root?.dataset.photoMode==="true"||bubbleEls.get(id)!==b||b.hidden||b.style.visibility!=='visible'||!b.getClientRects().length)return;const r=b.getBoundingClientRect();if(r.width<=0||r.height<=0||r.right>innerWidth+1||r.bottom>innerHeight+1||r.left<0||r.top<0)return;hqNoticeRendered.add(id);hqNoticeStore.presented(id);}));}

/* Stable read-only status UI. Routine fetches must not replace a focused
   control or tear down an open quality menu. */
pollHQRoleStates=observeSyncRead('roles',pollHQRoleStates);
ReportStore.prototype.poll=observeSyncRead('reports',ReportStore.prototype.poll);
window.starkHQSyncDiagnostics=()=>({source:roleSnapshot.synced_at,verified:roleSyncVerifiedAt,failed:roleSnapshot.failed,busy:rolePollBusy});
let hqSyncPanel=null;
function renderHQSyncPanel(){
 if(!hqSyncPanel){
  const weatherRow=el('div','hqSyncWeather'),weather=el('strong'),stamps=el('dl','hqSyncStamps'),stampEls=[];
  statusPop.classList.add('hqSyncData');
  const sync=button('','手动同步：重新读取已同步数据',()=>runWorkspaceManualSync([
   ['roles','角色状态',()=>pollHQRoleStates(true)],
   ['reports','已送达汇报',()=>reports?.poll({readOnly:true})],
   ['notices','角色通知',()=>hqNoticeStore?.page('unread')]
  ]),'reset','hqControl hqManualSync');
  const feedback=el('small','hqManualFeedback'),note=el('small','hqSyncNote'),quality=el('div','hqQualityRow');
  feedback.setAttribute('role','status');feedback.setAttribute('aria-atomic','true');
  weatherRow.append(weather,sync);
  for(const label of ['最新任务记录','任务源更新','页面核验','汇报源更新']){
   const value=el('dd',null,'—');stamps.append(el('dt',null,label),value);stampEls.push(value);
  }
  quality.append(el('span',null,'画质'));
  const sources=syncSourcePanel();statusPop.append(weatherRow,feedback,stamps,sources,quality,note);
  hqSyncPanel={weather,sync,feedback,stampEls,sources,quality,note};
 }
 const p=hqSyncPanel,seen=typeof weatherNote==='function'?weatherNote():'';
 p.weather.textContent=seen.startsWith('新加坡时间')?seen:'新加坡时间';
 const cycle=workspaceManualSync.epoch===workspaceAccessEpoch?workspaceManualSync:null;
 p.sync.disabled=workspaceAuthDenied;
 p.sync.setAttribute('aria-disabled',String(Boolean(cycle?.busy||workspaceAuthDenied)));
 p.sync.setAttribute('aria-busy',String(Boolean(cycle?.busy)));
 const feedback=cycle?.message||'';if(p.feedback.textContent!==feedback)p.feedback.textContent=feedback;
 const sourceTimes=[syncInfo.recordStamp,syncInfo.syncStamp,syncInfo.readStamp,fmt(reports?.synced)];
 p.stampEls.forEach((value,i)=>{const stamp=sourceTimes[i]||'—';if(value.textContent!==stamp)value.textContent=stamp;});
 if(!statusPop.hidden||workspaceAuthDenied)syncSourcePanel(p.sources);
 const showQuality=Boolean(sceneInfo.renderProfile&&controller?.setRenderProfile);
 p.quality.hidden=!showQuality;
 if(showQuality){
  if(!preserveOpenHQQualityMenu()){const wrapper=hqQualityElement();if(wrapper.parentElement!==p.quality)p.quality.append(wrapper);}
 }else closeHQQualityMenu();
 const caution=[
  syncInfo.reviewMode?'本地验收使用合成数据，未连接生产。':'',
  workspaceAuthDenied?'私有工作台访问需重新验证。':['offline','failed'].includes(syncInfo.connection)?'保留上次成功读取的数据，恢复后重新同步。':reports?.failed?'汇报读取暂不可用。':'',
  seen&&!seen.startsWith('新加坡时间')?seen:''
 ].filter(Boolean).join(' ');
 p.note.hidden=!caution;if(p.note.textContent!==caution)p.note.textContent=caution;
}

window.renderHQ=function(snapshot,show=true){const was=visible;visible=Boolean(show);const next={tasks:Array.isArray(snapshot?.tasks)?snapshot.tasks.filter(t=>t&&t.id):[],events:Array.isArray(snapshot?.events)?snapshot.events.filter(Boolean):[],synced_at:snapshot?.synced_at||null};const sig=JSON.stringify([next.tasks,next.events]),changed=sig!==signature;model=next;if(changed){signature=sig;regroup()}if(!rootReady&&visible)makeRoot();if(!rootReady)return;if(was!==visible){syncHQSceneActivity();if(!visible){closeHQNoticePop(true);if(stillOpen)closeRole({immediate:true});if(!statusPop.hidden)StarkMotion.hidePop(statusPop,statusButton);for(const b of bubbleEls.values())b.hidden=true;}else{reports?.poll();}}if(changed){renderRoles();reconcileBubbles();if(stillOpen)renderModal(true);controller?.updateRoles?.(rows(),selectedRole);}updateStatus();if(visible)layoutReports();};
window.pollHQReports=()=>{if(!document.hidden){if(!roleAuthDenied){reports?.poll();pollHQNotices();}pollHQRoleStates();}};
if(taskChatEnabled()){(function installTaskChatRoleBridge(){
 // Move the same three renderer roots into the selected conversation.
 // Saving the original parent/sibling makes the existing HQ modal reversible;
 // never invoke the camera, native dialog, scene projection or page routing.
 let embedded=null,hqProfile=null;
 const profileActive=()=>!!embedded||!!(visible&&stillOpen&&modal);
 const profileContext=()=>embedded||hqProfile;
 function clearProfiles(){
  for(const ctx of [embedded,hqProfile])ctx?.resources.replaceChildren();
 }
 function makeProfile(host,body){
  const tabs=el('nav','stark-chat-profile-tabs'),resources=el('section','stark-chat-resources');tabs.setAttribute('aria-label','个人资料');
  for(const [key,label] of [['activity','动态'],['resources','资料库']]){
   const b=chatControl(label,()=>setTab(key));b.dataset.profileTab=key;tabs.append(b);
  }
  host.classList.add('stark-personal-profile');body.classList.add('stark-chat-role-body');
  return {host,tabs,body,resources,tab:'activity'};
 }
 function ensureHQProfile(id){
  if(embedded)return;
  if(!hqProfile||hqProfile.host!==modal){
   const body=modal.querySelector('.hqModalBody');if(!body)return;
   hqProfile=makeProfile(modal,body);
   modal.insertBefore(hqProfile.tabs,body);modal.append(hqProfile.resources);
  }
  if(hqProfile.id!==id||!modal.open){hqProfile.id=id;setTab('activity');}
 }
 const savedSelections=new Map();
 const selection=()=>({task:selectedTask,report:selectedReport,archive:roleArchiveSelection,work:selectedRoleWork,notice:selectedHQNotice,left:taskColumn.scrollTop,right:modalDetail.scrollTop,pane:embedded?.host?.scrollTop||0});
 function stash(){if(embedded?.id)savedSelections.set(embedded.id,selection());}
 function leave(clear=false){
  if(clear)savedSelections.clear();else stash();
  if(!embedded)return false;
  cancelRoleSelectionReads();cancelRoleModelDeadline();++currentReportToken;
  const {slots,prior}=embedded;embedded=null;stillOpen=false;modalDetail.hidden=false;
  for(const [node,parent,next] of slots){node.replaceChildren();if(parent)parent.insertBefore(node,next?.parentNode===parent?next:null);}
  selectedRole=prior.role;selectedTask=prior.task;selectedReport=prior.report;
  roleArchiveSelection=prior.archive==='work'||prior.archive==='notice'?prior.archive:null;selectedRoleWork=prior.work;selectedHQNotice=prior.notice;
  return true;
 }
 // Shared profile presentation. Never conflate a dispatch choice with observed execution.
 function assignedLabel(x){
  const values=hqModelDescription(x);
  if(!values.hasAssigned)return '';
  return [hqReadableModelName(values.assignedModel),values.assignedEffort].filter(Boolean).join(' ');
 }
 function executionRow(x,klass){
  const row=el('div',klass+' stark-chat-assigned-config'),label=assignedLabel(x);
  if(label)row.append(el('span','hqExecutionModel',label));else row.hidden=true;
  return row;
 }
 function modelHeader(profiles){
  const line=el('div','hqRoleModelLine stark-chat-profile-models'),labels=[...new Set(profiles.map(assignedLabel).filter(Boolean))];
  line.setAttribute('aria-label','已分派模型与思考强度');
  for(const label of labels)line.append(el('span','hqExecutionModel',label));
  line.hidden=!labels.length;return line;
 }
 function renderProfile(r){
  ensureHQProfile(r.id);
  const avatar=chatPortrait(r.id);avatar.width=80;avatar.height=80;avatar.classList.add('stark-chat-profile-avatar');
  const h=el('h2',null,r.name);h.id='hqModalTitle';
  modalHead.append(avatar,h);
  // Preserve exact assignment expiry scheduling even though model labels are
  // displayed once on the corresponding current work rows.
  hqRoleModelHeader(r);
  const resources=profileContext()?.resources;if(!resources)return;
  resources.replaceChildren();
  const fixed=hqRoleTitle(r).fixed||(r.id==='jarvis'?r.job:null);
  if(fixed){const section=el('section','stark-chat-resource-section');
   section.append(el('h3',null,'固定角色'),el('p',null,fixed));resources.append(section);}
  const agent=el('section','stark-chat-resource-section stark-chat-agent-md');
  agent.append(el('h3',null,'个人 agent.md'),el('div','stark-chat-agent-content'));resources.append(agent);
 }
 function setTab(next){
  const ctx=profileContext();if(!ctx)return;
  ctx.tab=next;
  ctx.body.hidden=next!=='activity';ctx.resources.hidden=next!=='resources';
  for(const b of ctx.tabs.children)b.setAttribute('aria-pressed',String(b.dataset.profileTab===next));
 }
 function syncActivity(){
  const ctx=profileContext();if(!ctx)return;
  const section=(key,label)=>{const n=el('section','hqRoleTaskSection stark-chat-current');n.dataset.profileWorkGroup=key;n.setAttribute('aria-label',label);n.setAttribute('role','group');n.append(el('h3','stark-chat-section-title',label));return n;};
  const running=section('running','进行中'),pending=section('pending','待处理');
  let history=null;const reportNodes=[];
  for(const group of [...taskColumn.children]){
   if(group.classList.contains('hqPinnedArchive')){ctx.resources.append(group);continue;}
   const kind=group.dataset.roleWorkSection;
   if(kind==='closed'){history=group;continue;}
   if(kind==='reports'){reportNodes.push(...group.querySelectorAll('[data-hq-report]'));continue;}
   if(!kind)continue;
   const target=kind==='running'?running:pending;
   for(const node of [...group.children]){
    if(node.classList.contains('hqTaskGroup')||node.classList.contains('hqEmpty'))continue;
    target.append(node);
   }
  }
  // Keep a selected delivered report reachable (including a headquarters
  // status bubble) and related reports alongside the current task.
  for(const node of reportNodes){
   const id=reports?.items.get(node.dataset.hqReport)?.task_id;
   const related=group=>id&&[...group.querySelectorAll('[data-hq-task],[data-hq-work]')].some(n=>n.dataset.hqTask===id||hqActiveWorkEntries(selectedRole).some(w=>w.work_id===n.dataset.hqWork&&w.task_id===id));
   if(related(running))running.append(node);else if(related(pending)||node.dataset.hqReport===selectedReport)pending.append(node);
  }
  for(const [group,label] of [[running,'暂无进行中任务'],[pending,'暂无待处理任务']])
   if(!group.querySelector('.hqTask'))group.append(el('p','stark-chat-current-empty',label));
  const detailGroup=running.querySelector('[aria-selected="true"]')?running:pending.querySelector('[aria-selected="true"]')?pending:null;
  modalDetail.hidden=!detailGroup;(detailGroup||running).append(modalDetail);
  taskColumn.replaceChildren(running,pending);if(history)taskColumn.append(history);
 }
 function show(host,id){
  if(!host||visible||roleAuthDenied||workspaceAuthDenied||!hqRoleIds.has(id))return;
  if(!rootReady)makeRoot(); // Builds the existing DOM/controller host; no scene start while !visible.
  if(!groups.has(id))return;
  if(embedded?.host!==host){
   leave();
   const head=document.createElement('div');head.className='hqModalHead';
   const actions=document.createElement('div');actions.className='hqModalActions';head.append(actions);
   const body=document.createElement('div');body.className='hqModalBody stark-chat-role-body';
   // Before lending the roots to Chat, restore the movable detail root to
   // the original dialog body (it may be nested in a selected work group).
   if(hqProfile?.body)hqProfile.body.append(modalDetail);
   const slots=[modalHead,taskColumn,modalDetail].map(n=>[n,n.parentNode,n.nextSibling]);
   embedded={...makeProfile(host,body),slots,id:null,prior:{...selection(),role:selectedRole}};
   head.prepend(modalHead);body.append(taskColumn,modalDetail);host.replaceChildren(head,embedded.tabs,body,embedded.resources);setTab('activity');
  }
  if(embedded.id===id){renderModal(true);return;}
  stash();cancelRoleSelectionReads();++currentReportToken;embedded.id=id;stillOpen=true;setTab('activity');
  const previous=savedSelections.get(id),preferred=previous?null:hqPreferredRoleWork(id);
  selectedRole=id;selectedTask=previous?.task||oldRoleTasks.get(id)||null;selectedReport=previous?.report||null;
  roleArchiveSelection=previous?.archive==='work'||previous?.archive==='notice'?previous.archive:preferred?'work':null;selectedRoleWork=previous?.work||preferred?.work_id||null;selectedHQNotice=previous?.notice||null;
  renderModal(false);taskColumn.scrollTop=previous?.left||0;modalDetail.scrollTop=previous?.right||0;host.scrollTop=previous?.pane||0;pollHQRoleStates();
  if(selectedReport&&!reports?.details.has(selectedReport))loadReport(selectedReport,false);
 }
 window.starkTaskChatRole={show,leave,renderProfile,syncActivity,executionRow,modelHeader,profileActive,clearProfiles,host:()=>embedded?.host||null,active:()=>!!embedded};
})();}window.starkHQUnauthorized=()=>purgeHQPrivateData({all:true});
window.starkRoleAssignments=()=>Array.from(groups.values()).flatMap(g=>g.tasks.map(t=>({taskId:t.id,roleId:g.role.id,classification:classes.get(t.id)})));
window.openHQRole=key=>openRole(key);window.updateHQStatus=s=>{syncInfo=s;updateStatus();refreshHQNoticeButton();if(['failed','offline'].includes(s.connection))layoutReports();if(s.connection==='offline')markRoleConnectionLost()};window.setHQSidebarChrome=open=>{const changed=sidebarButton?.getAttribute('aria-expanded')!==String(open);sidebarButton?.setAttribute('aria-expanded',String(open));if(sidebarButton)sidebarButton.title=open?'收起任务侧栏':'打开任务侧栏';if(changed)refreshRailLayout();};window.focusHQSidebar=()=>sidebarButton?.focus({preventScroll:true});window.hqVisibilityChanged=on=>{syncHQSceneActivity();if(on&&visible){if(!roleAuthDenied)reports?.poll();pollHQRoleStates(true);refreshHQWeather();}else{cancelRoleArchiveReads();if(document.hidden){rolePollAbort?.abort('inactive');rolePollAt=0;}}};window.disposeHQ=()=>{disposeRailLayoutObserver();clearScene();clearLite();liteResize?.disconnect();window.removeEventListener('resize',liteProjection);reports?.dispose?.();releaseHQRoleState();stopHQWeatherClock();};
if(document.addEventListener)document.addEventListener('keydown',e=>{if(e.key==='Escape'&&hqNoticePop&&!hqNoticePop.hidden){e.stopPropagation();closeHQNoticePop();hqNoticeButton?.focus?.();return;}if(e.key==='Escape'&&statusPop&&!statusPop.hidden){StarkMotion.pop(statusPop,statusButton,false);statusButton.focus?.();}});
})();


window.addEventListener('pagehide',e=>{if(!e.persisted)window.disposeHQ?.()});installWorkspaceSyncObservers();if(taskChatEnabled())installTaskChat();else choose('hq');refresh();setInterval(()=>{if(!document.hidden)refresh()},5000);
