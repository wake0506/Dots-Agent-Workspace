// Sandboxed isolated preload: no filesystem, credentials, generic IPC, or model API.
'use strict';
const {contextBridge,ipcRenderer}=require('electron');
const origin=process.argv.find(x=>x.startsWith('--daw-origin='))?.slice(13);
const exact=()=>process.isMainFrame&&location.origin===origin&&location.pathname==='/'&&!location.search;
if(exact()){
 const hold=()=>Error('LOCAL_WINDOW_ACTION_DENIED');
 let active=false,guardTimer=null,guard=null;
 const by=id=>document.getElementById(id);
 function visible(e){return !!e?.isConnected&&!e.hidden&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'&&Number(getComputedStyle(e).opacity)!==0}
 function context(){
  const shell=by('shell'),main=by('main'),header=by('dawDesktopHeader'),group=by('dawDesktopControls'),drag=by('dawDesktopDrag');
  const buttons=['dawWindowMin','dawWindowMax','dawWindowClose'].map(by);
  if(!shell?.isConnected||main?.parentElement!==shell||header?.parentElement!==main||group?.parentElement!==header||drag?.parentElement!==header||
     group.children.length!==3||buttons.some(b=>b?.parentElement!==group||b.tagName!=='BUTTON'))return null;
  return {shell,main,header,group,drag,buttons,hq:shell.classList.contains('hqShell')};
 }
 function goodHq(ctx){
  const section=by('hqView'),toggle=by('hqSidebarButton'),rail=by('rail');
  const collapsed=ctx.shell.classList.contains('railHidden');
  return !!section&&visible(section)&&section.contains(toggle)&&toggle?.tagName==='BUTTON'&&visible(toggle)&&
   toggle.getAttribute('aria-expanded')===(collapsed?'false':'true')&&(collapsed||visible(rail));
 }
 function usable(ctx,probe=false){
  if(!ctx)return false;
  if(ctx.hq)return goodHq(ctx)&&!visible(ctx.header);
  return visible(ctx.header)&&visible(ctx.group)&&visible(ctx.drag)&&ctx.buttons.every(b=>visible(b)&&(probe||!b.disabled));
 }
 const verify=()=>{if(!exact()||!active)return;const ctx=context();if(!usable(ctx)){active=false;void ipcRenderer.invoke('daw-desktop-fallback').catch(()=>{})}};
 function clearGuard(){if(guardTimer!==null)clearTimeout(guardTimer);guardTimer=null;guard?.disconnect();guard=null}
 function startGuard(){
  if(guard)return;
  const c=context();if(!c)return;
  guard=new MutationObserver(()=>{if(guardTimer!==null)return;guardTimer=setTimeout(()=>{guardTimer=null;verify()},1600)});
  guard.observe(c.shell,{attributes:true,attributeFilter:['class']});
  guard.observe(c.main,{childList:true});guard.observe(c.header,{attributes:true,childList:true,attributeFilter:['hidden','style','class']});
  guard.observe(c.group,{attributes:true,childList:true,subtree:true,attributeFilter:['hidden','disabled','style','class']});
 }
 function report(s){if(typeof s?.active!=='boolean'||typeof s?.maximized!=='boolean')throw hold();active=s.active;window.dispatchEvent(new CustomEvent('daw-desktop-window-state',{detail:{active:s.active,maximized:s.maximized}}));if(active)startGuard();else clearGuard();return {active:s.active,maximized:s.maximized}}
 const state=()=>ipcRenderer.invoke('daw-desktop-state').then(report);
 async function activate(){if(!exact()||!usable(context(),true))throw hold();return report(await ipcRenderer.invoke('daw-desktop-activate'))}
 async function action(kind){
  const c=context();if(!exact()||!active||c?.hq||!usable(c)||!navigator.userActivation?.isActive)throw hold();
  try{return report(await ipcRenderer.invoke('daw-desktop-action',kind))}
  catch{active=false;clearGuard();
   const status=document.createElement('div');status.textContent='Window action not confirmed. Use Alt+Space or taskbar controls.';status.setAttribute('role','status');status.style.cssText='position:fixed;right:8px;top:50px;padding:8px 12px;max-width:28em;background:#fff;color:#26363e;z-index:2147483646;border:1px solid #aeb7bf;font:13px system-ui;pointer-events:none';document.body?.append(status);
   void ipcRenderer.invoke('daw-desktop-fallback').catch(()=>{});throw hold()}
 }
 window.addEventListener('click',e=>{
  if(!e.isTrusted||e.defaultPrevented||!active)return;
  const b=e.target?.closest?.('button'),i=context()?.buttons.indexOf(b);
  if(i==null||i<0)return;e.preventDefault();e.stopImmediatePropagation();void action(['minimize','maximizeRestore','close'][i]).catch(()=>{})
 },true);
 ipcRenderer.on('daw-native-state',(_e,s)=>{if(exact())try{report(s)}catch{}});
 window.addEventListener('pagehide',clearGuard,{once:true});
 contextBridge.exposeInMainWorld('DAW_DESKTOP',Object.freeze({state,activate,minimize:()=>action('minimize'),maximizeRestore:()=>action('maximizeRestore'),close:()=>action('close'),startDrag:async()=>{throw Error('USE_NATIVE_DRAG_REGION')}}));
}
