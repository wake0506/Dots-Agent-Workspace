/* Public desktop UI. Privileged, trusted input handling stays in the native host.
 * Ordinary web visits never get a custom titlebar. HQ is always immersive. */
(function(){
 'use strict';
 const host=window.DAW_DESKTOP;
 if(!host||!Object.isFrozen(host)||!['state','activate','minimize','maximizeRestore','close','startDrag'].every(k=>typeof host[k]==='function'))return;
 const shell=document.getElementById('shell'),main=document.getElementById('main'),title=document.getElementById('topTitle');
 if(!shell||!main||!title)return;
 const el=(tag,id)=>{const n=document.createElement(tag);if(id)n.id=id;return n;};
 const root=document.documentElement,header=el('div','dawDesktopHeader'),text=el('span','dawDesktopTitle'),drag=el('div','dawDesktopDrag'),controls=el('div','dawDesktopControls');
 header.hidden=true;header.setAttribute('aria-label','窗口标题栏');drag.setAttribute('aria-hidden','true');
 controls.setAttribute('role','group');controls.setAttribute('aria-label','窗口控制');
 const paths={min:'M3 8h10',max:'M3 3h10v10H3z',restore:'M6 3h7v7M3 6h7v7H3z',close:'M3 3l10 10M13 3L3 13'};
 const icon=(b,k)=>{
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS(svg.namespaceURI,'path');
  svg.setAttribute('viewBox','0 0 16 16');svg.setAttribute('aria-hidden','true');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.25');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('stroke-linecap','round');path.setAttribute('d',paths[k]);svg.append(path);b.replaceChildren(svg);
 };
 function button(id,label,key){const b=el('button',id);b.type='button';b.disabled=true;b.title=label;b.setAttribute('aria-label',label);icon(b,key);return b;}
 const min=button('dawWindowMin','最小化窗口','min'),max=button('dawWindowMax','最大化窗口','max'),close=button('dawWindowClose','关闭窗口','close');
 controls.append(min,max,close);header.append(text,drag,controls);main.prepend(header);
 let busy=false,disposed=false,active=false,scheduled=false,retry=null;
 function show(value){
  active=value?.active===true&&typeof value.maximized==='boolean';
  header.hidden=!active;for(const b of [min,max,close])b.disabled=!active;delete root.dataset.dawDesktopProbe;
  if(active){root.dataset.dawDesktop='1';const label=value.maximized?'还原窗口':'最大化窗口';if(max.title!==label){max.title=label;max.setAttribute('aria-label',label);icon(max,value.maximized?'restore':'max');}}
  else delete root.dataset.dawDesktop;
 }
 function setTitle(){const label=title.textContent.trim()||'Agent Workspace';text.textContent=label;text.title=label;}
 async function refresh(){
  if(disposed||busy)return;
  setTitle();busy=true;
  try{
   const value=await host.state();
   if(disposed)return;
   if(value?.active===true){show(value);return;}
   // Candidate is only made visible while a genuine native host checks it.
   // Its controls cannot be used until the host reports active.
   header.hidden=false;for(const b of [min,max,close])b.disabled=true;root.dataset.dawDesktopProbe='1';
   const verified=await host.activate();
   if(!disposed)show(verified);
  }catch{show(null);}finally{busy=false;}
 }
 function schedule(){setTitle();if(!scheduled){scheduled=true;queueMicrotask(()=>{scheduled=false;void refresh();});}}
 const observer=new MutationObserver(schedule);observer.observe(shell,{attributes:true,attributeFilter:['class']});observer.observe(title,{childList:true,subtree:true,characterData:true});
 window.addEventListener('daw-desktop-window-state',e=>{if(!disposed&&e.detail&&typeof e.detail.active==='boolean'&&typeof e.detail.maximized==='boolean')show(e.detail);});
 window.addEventListener('focus',schedule);
 window.addEventListener('pagehide',()=>{disposed=true;observer.disconnect();clearTimeout(retry);},{once:true});
 schedule();retry=setTimeout(()=>{if(!active)schedule();},1500);
})();
