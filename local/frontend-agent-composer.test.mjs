import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../frontend/client.js',import.meta.url),'utf8');
const ctx=vm.createContext({window:{STARK_INSTALLATION:{}},TextEncoder});
vm.runInContext(source.slice(0,source.indexOf('const starkChat='))+'\nglobalThis.api={agentContextReadback,agentSameContext,agentRequestReadback,validAgentMessage,agentRequestMeta,agentRequestText};',ctx);
const {agentContextReadback,agentSameContext,agentRequestReadback,validAgentMessage,agentRequestMeta,agentRequestText}=ctx.api;
const requestId='12345678-1234-1234-1234-123456789abc',bindingEpoch='12345678-1234-1234-1234-123456789abd',workspaceId='ws_'+'ab'.repeat(24),conversationId='cv_'+'cd'.repeat(24),createdAt='2027-01-01T12:00:00.000Z',roleKey='peter',text='fixture';
const payload={requestId,bindingEpoch,workspaceId,conversationId,roleKey,kind:'chat',text};
const r={...payload,turn:1,taskId:null,projectId:null,title:'fixture',state:'awaiting_binding',createdAt,updatedAt:createdAt,executorKind:null,executorAlias:null,executorObservedAt:null,reply:null,repliedAt:null,errorCode:null};
const m={role_key:roleKey,body_text:text,direction:'coordination',request_id:requestId,binding_epoch:bindingEpoch,request_workspace_id:workspaceId,conversation_id:conversationId,request_turn:1,request_kind:'chat',request_state:'queued',task_id:null,project_id:null,executor_kind:null,executor_alias:null,request_error:null};
test('ordinary conversation context is role-, workspace- and epoch-scoped',()=>{
 const c={roleKey,workspaceId,bindingEpoch,conversationId,bindingState:'unpaired',nextTurn:1};
 assert.equal(agentContextReadback(c,roleKey),c);
 assert.throws(()=>agentContextReadback(c,'jarvis'));
 assert.throws(()=>agentContextReadback({...c,bindingState:'native-wake'},roleKey));
 assert.throws(()=>agentContextReadback({...c,conversationId:'old'},roleKey));
 assert.equal(agentSameContext(c,{...c,bindingState:'paired',nextTurn:5}),true);
 assert.equal(agentSameContext(c,{...c,bindingEpoch:requestId}),false);
});
test('ordinary receipt cannot silently acquire a task, change workspace or fabricate delivery',()=>{
 assert.equal(agentRequestReadback({request:r},payload),r);
 for(const patch of [{kind:'task'},{projectId:'project-1'},{taskId:'foo'},{bindingEpoch:requestId},{conversationId:'cv_'+'ef'.repeat(24)},{text:'changed'},{state:'dispatched'},{state:'completed'},{executorKind:'dot-child',executorAlias:'fixture'}])assert.throws(()=>agentRequestReadback({request:{...r,...patch}},payload));
 const done={...r,state:'completed',executorKind:'dot-child',executorAlias:'fixture',executorObservedAt:createdAt,reply:'actual synthetic receipt',repliedAt:createdAt};
 assert.equal(agentRequestReadback({request:done},payload),done);
});
test('task registration distinguishes explicitly chosen existing task and new request',()=>{
 const task={...r,kind:'task',projectId:'project-2',taskId:'rq_'+'ab'.repeat(24)};
 const taskPayload={...payload,kind:'task',projectId:'project-2'};
 assert.equal(agentRequestReadback({request:task},taskPayload),task);
 assert.throws(()=>agentRequestReadback({request:{...task,taskId:'existing-task'}},taskPayload));
 const current={...task,taskId:'existing-task'};
 assert.equal(agentRequestReadback({request:current},{...taskPayload,taskId:'existing-task'}),current);
 assert.throws(()=>agentRequestReadback({request:task},{...taskPayload,taskId:'existing-task'}));
});
test('queued and intent show not yet dispatched; actual source always root-reported',()=>{
 assert.equal(validAgentMessage(m),true);
 assert.match(agentRequestMeta(m),/普通对话.*未派发/);
 assert.match(agentRequestMeta({...m,request_state:'dispatch_intent'}),/尚未确认/);
 assert.equal(validAgentMessage({...m,executor_kind:'dot-child',executor_alias:'a'}),false);
 assert.equal(validAgentMessage({...m,request_state:'dispatched'}),false);
 assert.equal(validAgentMessage({...m,request_state:'dispatched',executor_kind:'dot-root',executor_alias:'a'}),false);
 assert.match(agentRequestMeta({...m,request_state:'dispatched',executor_kind:'dot-child',executor_alias:'a'}),/根代理回报执行端/);
 assert.equal(validAgentMessage({...m,project_id:'project-1'}),false);
 assert.equal(validAgentMessage({...m,binding_epoch:null}),false);
 assert.equal(validAgentMessage({role_key:'jarvis'}),true);
});
test('16 KiB UTF-8 bound preserves Unicode and exact text',()=>{
 assert.equal(agentRequestText('甲'.repeat(5461)),true);
 assert.equal(agentRequestText('甲'.repeat(5462)),false);
 assert.equal(agentRequestText('🙂'.repeat(4096)),true);
 assert.equal(agentRequestText('🙂'.repeat(4097)),false);
 assert.equal(agentRequestText('  '),false);
 assert.equal(agentRequestText('\ud800'),false);
 assert.equal(agentRequestText('a\u0000b'),false);
});
