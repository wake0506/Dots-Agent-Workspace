/*! Agent Workspace · 健康档案 V5 — 本站私有宿主接入。 */
(function(global){
  'use strict';
  const UPLOAD_ACCEPT='.zip,.gz,.json,.ndjson,.csv,.tsv,.xlsx,.xls,.txt,.xml,.gpx,.tcx,.fit,.sqlite,.sqlite3,.db';
  const TABS={day:'当日详情',overview:'总览',training:'训练',nutrition:'饮食',sleep:'睡眠',body:'身体指标'};
  const NAV=[['chat','团队群聊','list'],['office','办公室','cube'],['activity','工作动态','progress'],['deliveries','全部交付','file'],['fitness','健康档案','pulse']];
  const TASKS=[];
  const PATH={
    sidebar:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',cube:'<path d="m12 2 8.5 4.8v10.4L12 22l-8.5-4.8V6.8zM3.5 7 12 12l8.5-5M12 12v10"/>',progress:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h5"/>',grid:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1"/>',file:'<rect x="4" y="2.5" width="16" height="19" rx="2"/><path d="M8 7h8M8 11h5M8 16h8"/>',pulse:'<path d="M2 13h4l3-8 4.2 15L16 11l2 2h4"/>',down:'<path d="m7 10 5 5 5-5"/>',eye:'<path d="M1.9 12s3.6-7 10.1-7 10.1 7 10.1 7-3.6 7-10.1 7-10.1-7-10.1-7z"/><circle cx="12" cy="12" r="2.8"/>',eyeoff:'<path d="m3 3 18 18M10 5.3c.7-.2 1.4-.3 2-.3 6.5 0 10.1 7 10.1 7a19 19 0 0 1-3.1 3.9M6.2 6.5A21 21 0 0 0 1.9 12s3.6 7 10.1 7c1.5 0 3-.4 4.2-1M10 10a2.8 2.8 0 0 0 4 4"/>',db:'<ellipse cx="12" cy="5.5" rx="8.5" ry="3"/><path d="M3.5 5.5v12c0 4 17 4 17 0v-12M3.5 11.5c0 4 17 4 17 0"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',user:'<circle cx="12" cy="8" r="3.2"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/>',watch:'<rect x="5" y="6" width="14" height="12" rx="4"/><path d="m8 6 1-4h6l1 4m0 12-1 4H9l-1-4m4-10v4l3 1"/>',fork:'<path d="M4 3v6a3 3 0 0 0 6 0V3M7 3v19M19 3c-4 4-4 9 0 10V3zm0 9v10"/>',scale:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M6.5 8a7 7 0 0 1 11 0L12 13zM12 12l2-5"/>',right:'<path d="m9 6 6 6-6 6"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>'
  };
  const ico=(name,cls='')=>'<svg aria-hidden="true" class="stark-svg '+cls+'" viewBox="0 0 24 24">'+(PATH[name]||'')+'</svg>';
  const esc=v=>String(v??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
  const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(Date.parse(v+'T12:00:00Z'))&&new Date(v+'T12:00:00Z').toISOString().slice(0,10)===v;
  const beijingToday=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10);
  const bodyFields={weightKg:{name:'体重',max:500,dec:2},waistCm:{name:'腰围',max:300,dec:1}};
  const bodyKeys=Object.keys(bodyFields),bodySource='owner-body-entry',bodyRev=v=>typeof v==='string'&&/^be:(?:0|[1-9]\d{0,19})$/.test(v);
  const archiveRev=v=>typeof v==='string'&&/^ha:(?:0|[1-9]\d{0,19})$/.test(v);
  const seq=v=>BigInt(v.slice(3));
  const instances=new WeakMap();let idseq=0;
  function mount(container,opts={}){
    if(!container || !container.ownerDocument) throw new Error('需要一个可挂载的 DOM 容器。');
    if(instances.has(container)) instances.get(container).destroy();
    const doc=container.ownerDocument, uid='sf'+(++idseq), owner=doc.defaultView||global;
    const D=global.StarkData;if(!D)throw new Error('未加载 data.js');
    const wantsLive=opts.mode==='host'||opts.mode==='live'||!!opts.provider, useHash=opts.hash===true;
    if(wantsLive){
      if(opts.provider)D.installProvider(opts.provider);
      else if(D.getSyncState?.().mode!=='live')D.installProvider({sourceLabel:'健康数据'});
    }
    let today=D.TODAY,followToday=true;const initialDays=wantsLive?90:7,initial=D.getRange(initialDays,today);
    let dataUnsubscribe=null,pushSnapshot=null,hasPushProvider=false;

    const state={view:'day',tab:'day',date:today,range:initialDays,from:initial.start,to:initial.end,metric:'steps',hidden:false,data:D};
    let collapsed=false,drawer=false,timer,restorer=null,destroyed=false,dialogType='',renderedView=null;
    let upload={files:[],names:[],receipt:null,busy:false,warning:'',refreshed:null,earlyReceipt:null},uploadEpoch=0;
    const bodyEditor=!wantsLive||typeof opts.bodyEditor?.read!=='function'||typeof opts.bodyEditor?.commit!=='function'||typeof owner.crypto?.randomUUID!=='function'?null:opts.bodyEditor;
    let bodyFlow=null;

    const navMarkup=NAV.map(([route,label,icon])=>'<button type="button" class="sf-nav-item stark-nav-item'+(route==='fitness'?' is-active':'')+'" data-route="'+route+'" aria-label="'+label+'" '+(route==='fitness'?'aria-current="page"':'')+'>'+ico(icon)+'<span class="stark-nav-text">'+label+'</span></button>').join('');
    const folders=TASKS.map(([title,rows],i)=>'<section class="stark-side-section"><button type="button" class="stark-task-head" data-folder="'+i+'" aria-expanded="true"><b>'+title+'</b>'+ico('down')+'</button><div class="stark-task-list">'+rows.map(([n,t,s])=>'<button type="button" class="stark-task-row" data-task="'+n+'"><span>'+n+'</span><time>'+t+'</time><small>'+s+'</small></button>').join('')+'</div></section>').join('');
    container.innerHTML='<div class="stark-app sf-app" data-embedded="'+Boolean(opts.embedded)+'" data-shell="'+(opts.embedded?'embedded':'standalone')+'" data-collapsed="false" data-drawer="false"><a class="stark-skip" href="#'+uid+'-content">跳至健康档案内容</a><aside class="sf-sidebar stark-sidebar" aria-label="工作台导航"><div class="sf-brand stark-brand"><div class="stark-brand-main"><span class="stark-brand-name">Agent Workspace</span></div><button type="button" data-command="sidebar" class="sf-iconbtn stark-sidebar-toggle" aria-label="收起侧边栏" title="收起侧边栏">'+ico('sidebar')+'</button></div><button type="button" data-command="search" class="stark-side-search" aria-label="搜索工作台记录">'+ico('search')+'<span class="stark-search-label">搜索工作台记录</span></button><nav class="sf-nav stark-side-nav">'+navMarkup+'</nav>'+folders+'<button type="button" class="stark-account" data-route="workspace"><span class="stark-avatar">—</span><span class="stark-account-text">个人工作空间</span>'+ico('down','stark-chevron')+'</button></aside><button type="button" class="stark-scrim" data-command="closedrawer" aria-label="关闭工作台导航" tabindex="-1"></button><section class="sf-main stark-main"><header class="sf-topbar stark-topbar"><div class="stark-page-title"><button type="button" class="sf-iconbtn stark-mobile-menu" data-command="drawer" aria-label="打开工作台导航" aria-expanded="false">'+ico('menu')+'</button><span class="stark-page-icon">'+ico('sidebar')+'</span><strong>健康档案</strong></div><nav class="sf-topnav stark-tabs" aria-label="健康档案分类"></nav><div class="stark-tools"><button type="button" data-command="sources" class="stark-data-badge" aria-label="同步状态"><i aria-hidden="true"></i><span class="stark-status-text"></span></button><button type="button" data-command="privacy" class="sf-iconbtn stark-privacy" aria-label="隐藏健康数据" title="隐藏健康数据">'+ico('eye')+'</button><button type="button" data-command="sources" class="sf-button stark-source-btn" aria-label="数据来源">'+ico('db')+'<span>数据来源</span></button></div></header><main id="'+uid+'-content" class="sf-content stark-content" tabindex="-1"></main></section><dialog class="stark-dialog" aria-labelledby="'+uid+'-dialogtitle"><div class="stark-dialog-body"></div></dialog><div class="stark-toast" role="status" aria-live="polite"></div></div>';
    const app=container.firstElementChild, sidebar=app.querySelector('aside'), root=app.querySelector('main'), tabs=app.querySelector('.stark-tabs'), dialog=app.querySelector('dialog'), dialogBody=dialog.firstElementChild, privacy=app.querySelector('.stark-privacy'), toast=app.querySelector('.stark-toast'), badge=app.querySelector('.stark-data-badge');
    const cleanDetail=()=>{for(const key of ['detailFilter','detailSelectedId','detailWorkoutTab','detailNutritionTab'])delete state[key];};
    function announce(t){clearTimeout(timer);toast.textContent=String(t||'');if(t)timer=setTimeout(()=>{toast.textContent='';},2800);}
    function hashVal(){return state.view==='day'?(followToday?'#day':'#day/'+state.date):'#overview'+(state.tab==='overview'?'':'/'+state.tab);}
    function syncHash(){if(useHash && owner.location.hash!==hashVal()){try{owner.history.replaceState(null,'',hashVal());}catch{}}}
    function fromHash(hash,initialLoad=false){
      if(!useHash)return;
      if(!initialLoad&&dialogType==='body-edit')closeDialog();
      const m=/^#(day|overview)(?:\/([a-z0-9-]+))?$/.exec(hash);
      if(!m){if(!initialLoad&&hash===''){openToday();}return;}
      if(m[1]==='day'||(m[1]==='overview'&&m[2]==='day')){
        cleanDetail();followToday=!validDate(m[2]);state.date=followToday?today:m[2];state.view='day';state.tab='day';
      }else{
        state.tab=Object.hasOwn(TABS,m[2])?m[2]:'overview';state.view='overview';
      }
      if(!initialLoad){render();scrollViewTop();opts.onSelectionChange?.();}
    }
    function setRange(n){if(![7,30,90].includes(+n))return;const r=D.getRange(+n,today);set({range:+n,from:r.start,to:r.end});}
    function scrollViewTop(){if(useHash){owner.scrollTo({top:0,left:0,behavior:'instant'});}else{app.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});}}
    function set(patch){if(!patch||typeof patch!=='object')return;const changedView=patch.view!=null&&patch.view!==state.view||patch.tab!=null&&patch.tab!==state.tab;if(changedView&&dialogType==='body-edit')closeDialog();Object.assign(state,patch);render();if(changedView)scrollViewTop();opts.onSelectionChange?.();}
    function openDay(iso,selectedId,{follow=false}={}){if(!validDate(iso))return;if(dialogType==='body-edit')closeDialog();cleanDetail();followToday=follow;state.date=iso;state.view='day';state.tab='day';if(selectedId)state.detailSelectedId=selectedId;closeDrawer();render();scrollViewTop();root.focus({preventScroll:true});opts.onSelectionChange?.();}
    function openToday(){openDay(today,undefined,{follow:true});}
    function openOverview(sync=true){if(dialogType==='body-edit')closeDialog();cleanDetail();state.view='overview';state.tab='overview';closeDrawer();render(sync);scrollViewTop();root.focus({preventScroll:true});opts.onSelectionChange?.();}
    function selectTab(key){if(!Object.hasOwn(TABS,key))return;closeDrawer();if(key==='day')set({view:'day',tab:'day'});else set({view:'overview',tab:key});tabs.querySelector('[aria-current="page"]')?.focus({preventScroll:true});}
    function focusRoot(){root.focus({preventScroll:true});}
    function togglePrivacy(){state.hidden=!state.hidden;if(dialog.open)closeDialog();announce('');render();privacy.focus({preventScroll:true});}
    function dataState(){return typeof D.getSyncState==='function'?D.getSyncState():{mode:'demo',phase:'demo',hasSnapshot:false,canWrite:true};}
    function stamp(v,mode='short'){
      if(!v)return '—';
      if(validDate(v)){return mode==='short'?v.slice(5).replace('-','/'):v;}
      const d=new Date(v);if(!Number.isFinite(d.getTime()))return '—';
      const fmt=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',year:mode==='long'?'numeric':undefined,month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});
      return fmt.format(d);
    }
    function updateStatus(){
      const st=dataState(),demo=st.mode==='demo';
      const connected=st.mode==='live'&&st.hasSnapshot,hasData=connected&&!!(st.syncedAt||st.dataThrough);
      const partial=st.syncCoverage?.watch==='partial';
      const sourceName=String(st.sourceLabel||'健康数据');const shortName=sourceName;
      let text=demo?'示例数据':(hasData?shortName+' · '+(st.syncedAt?stamp(st.syncedAt):'已读入'):(st.phase==='loading'?'读取中…':connected?'暂无记录':'待接入'));
      let kind=demo?'demo':hasData?(st.stale||partial||st.phase==='error'?'partial':'ready'):'pending';
      if(hasData&&partial)text+=' · 部分覆盖';
      if(hasData&&st.stale)text+=' · 待更新';
      if(connected&&st.phase==='loading')text+=' · 读取中';
      if(!connected&&!demo&&st.phase==='error')text='读取失败';
      badge.dataset.status=kind;badge.toggleAttribute('data-demo',demo);
      badge.querySelector('.stark-status-text').textContent=text;
      const info=demo?'示例数据':(hasData?'已读入 '+String(st.sourceLabel||'健康数据')+'；截止 '+stamp(st.dataThrough,'long')+(st.stale?(st.phase==='error'?'；读取失败，保留上次快照':'；更新超期'):''):''+text);
      badge.setAttribute('aria-label','同步状态：'+info);badge.title=info;
      state.sync=st;state.mode=demo?'demo':'host';state.canWrite=demo||!!st.canWrite;state.canEditBody=!!bodyEditor&&!demo;
      app.dataset.dataMode=state.mode;
    }
    function render(sync=true){
      if(destroyed)return;
      const nextView=state.hidden?null:state.view==='day'?global.StarkDay:global.StarkOverview;
      if(renderedView&&renderedView!==nextView){renderedView.dispose?.(root,{preserve:true});renderedView=null;}
      updateStatus();app.dataset.view=state.view;
      const oldFocusKey=doc.activeElement&&app.contains(doc.activeElement)?[doc.activeElement.dataset?.command,doc.activeElement.dataset?.sfTab]:[];
      tabs.innerHTML=Object.entries(TABS).map(([k,n])=>'<button type="button" class="sf-tab stark-tab'+(state.tab===k?' is-active':'')+'" data-sf-tab="'+k+'" '+(state.tab===k?'aria-current="page"':'')+'>'+n+'</button>').join('');
      const privLabel=state.hidden?'显示健康数据':'隐藏健康数据';privacy.setAttribute('aria-label',privLabel);privacy.setAttribute('title',privLabel);privacy.setAttribute('aria-pressed',String(state.hidden));privacy.innerHTML=ico(state.hidden?'eyeoff':'eye');
      if(state.hidden){
        root.innerHTML='<section class="stark-private">'+ico('eyeoff')+'<h2>健康数据已隐藏</h2><button type="button" class="stark-button" data-command="privacy">显示健康数据</button></section>';
      }else{
        const view=nextView;
        if(!view||typeof view.render!=='function')throw new Error('页面脚本未就绪：'+state.view);
        view.render(root,state,actions);renderedView=view;
      }
      if(useHash&&sync)syncHash();
      const activeTab=tabs.querySelector('[aria-current="page"]');
      if(activeTab){
        const v=tabs.getBoundingClientRect(),b=activeTab.getBoundingClientRect();
        if(b.left<v.left)tabs.scrollLeft-=v.left-b.left+4;
        else if(b.right>v.right)tabs.scrollLeft+=b.right-v.right+4;
      }
      if(oldFocusKey[1]&&doc.activeElement===doc.body)activeTab?.focus({preventScroll:true});
    }
    function closeDrawer(){drawer=false;app.querySelector('.stark-main').inert=false;app.classList.remove('is-sidebar-open');app.dataset.drawer='false';sidebar.classList.remove('is-open');app.querySelector('.stark-mobile-menu').setAttribute('aria-expanded','false');}
    function toggleDrawer(){if(drawer){closeDrawer();return;}drawer=true;app.querySelector('.stark-main').inert=true;app.dataset.drawer='true';app.classList.add('is-sidebar-open');sidebar.classList.add('is-open');app.querySelector('.stark-mobile-menu').setAttribute('aria-expanded','true');sidebar.querySelector('button')?.focus({preventScroll:true});}
    function toggleSidebar(){if(owner.matchMedia('(max-width:900px)').matches){closeDrawer();app.querySelector('.stark-mobile-menu').focus();return;}collapsed=!collapsed;app.dataset.collapsed=String(collapsed);app.classList.toggle('is-collapsed',collapsed);const b=app.querySelector('.stark-sidebar-toggle');b.setAttribute('aria-label',collapsed?'展开侧边栏':'收起侧边栏');b.title=b.getAttribute('aria-label');b.setAttribute('aria-expanded',String(!collapsed));}
    function closeDialog(){if(dialogType==='body-edit')bodyFlow=null;if(dialog.open)dialog.close();}
    function modal(title,kicker,body,type){
      if(destroyed)return;
      if(!dialog.open)restorer=doc.activeElement;if(type!=='body-edit')bodyFlow=null;dialogType=type;
      dialogBody.innerHTML='<div class="stark-dialog-head"><div><h2 id="'+uid+'-dialogtitle">'+esc(title)+'</h2></div><button type="button" class="stark-dialog-close" data-command="close" aria-label="关闭弹窗">'+ico('x')+'</button></div>'+body;
      if(!dialog.open)dialog.showModal();
      const target=dialogBody.querySelector('[data-initial-focus]')||dialogBody.querySelector('button');target?.focus({preventScroll:true});
    }
    function sourceContent(){
      const st=dataState(),demo=st.mode==='demo',connected=!demo&&st.hasSnapshot,hasData=connected&&!!(st.syncedAt||st.dataThrough);
      const phase=demo?'示例模式':st.phase==='loading'?'读取中':st.phase==='error'?(connected?'读取失败 · 保留上次快照':'读取失败'):(hasData?(st.stale?'已读入 · 更新超期':'已读入'):connected?'暂无记录':'待接入');
      const schedule=st.expectedSyncLocalTime?'每天 '+st.expectedSyncLocalTime+' · 来源声明':'未设置';
      const watch=st.syncCoverage?.watch,coverage=({complete:'完整',partial:'部分覆盖',unknown:'待确认',unavailable:'未同步'})[watch]||'—';
      const rows=[['计划衔接',schedule],['当前状态',phase],['最近实际更新时间',connected?stamp(st.syncedAt,'long'):'—'],['数据覆盖截止日',connected?stamp(st.dataThrough,'long'):'—'],['最近手表批次覆盖',coverage],['来源',demo?'本地示例':(st.sourceLabel||'健康数据')]];
      const desc=demo?'未连接真实数据。':connected?'':'等待数据来源。';
      const notes=!demo&&connected&&!state.hidden?(opts.getHistoricalNotes?.(st)??[]):[];
      const explanation=notes.length?'<details class="stark-history-notes"><summary>历史记录说明（'+notes.length+'）</summary><ul class="stark-upload-files">'+notes.map(n=>'<li><strong>'+esc(n.title)+'</strong><p>'+esc(n.date||'日期未确认')+' · '+esc(n.source||'来源未确认')+'</p>'+(n.description?'<p>'+esc(n.description)+'</p>':'')+(n.estimates?'<p>'+esc(n.estimates)+'</p>':'')+'</li>').join('')+'</ul></details>':'';
      return '<dl class="stark-source-rows">'+rows.map(([name,value])=>'<dt>'+esc(name)+'</dt><dd>'+esc(value)+'</dd>').join('')+'</dl>'+(desc?'<p class="stark-dialog-note">'+desc+'</p>':'')+explanation+(!demo&&st.phase==='error'?'<div class="stark-form-error" role="status">读取失败，可等待下次更新或重试读取。</div>':'');
    }
    function sources(){
      modal('数据来源','','<div class="stark-source-content" data-source-content>'+sourceContent()+'</div><section class="stark-upload" aria-label="上传数据"><input type="file" data-upload-input aria-label="选择健康数据文件" accept="'+UPLOAD_ACCEPT+'" multiple hidden><div data-upload-panel></div><div class="stark-modal-foot stark-upload-controls"><button type="button" data-command="select-files" class="stark-button" aria-label="上传数据">'+ico('file')+' 上传数据</button><button type="button" data-command="submit-upload" class="stark-button primary" hidden>提交上传</button><button type="button" data-command="refresh-watch" class="stark-button" hidden>重新读取</button></div></section>','source');
      refreshSourceDialog();
    }
    function receiptLabel(r){
      if(!r)return '';
      if(r.status==='completed')return upload.refreshed===true?'处理完成 · 档案已重新读取':upload.refreshed===false?'处理完成 · 档案读取未确认':'处理完成 · 等待读取';
      return {received:'已接收 · 待处理',processing:'处理中',failed:'处理失败 · 未确认写入'}[r.status]||'未收到有效回执';
    }
    function refreshSourceDialog(){
      if(!dialog.open||dialogType!=='source')return;
      const info=dialogBody.querySelector('[data-source-content]'),panel=dialogBody.querySelector('[data-upload-panel]');
      if(!info||!panel)return;info.innerHTML=sourceContent();
      const st=dataState(),canUpload=st.mode==='live'&&!!st.canUpload;
      let status=upload.busy?'正在提交…':upload.warning||receiptLabel(upload.receipt)||'';
      if(upload.names.length&&!upload.busy&&!upload.warning)status=canUpload&&upload.files.length?'已选择 '+upload.names.length+' 个文件，尚未提交':'未上传 · 待接入';
      panel.innerHTML=(upload.names.length?'<ul class="stark-upload-files">'+upload.names.map(name=>'<li>'+esc(name)+'</li>').join('')+'</ul>':'')+(status?'<div class="stark-upload-status" role="status">'+esc(status)+(upload.receipt?.receiptId?' <span class="stark-upload-receipt">· 回执 '+esc(upload.receipt.receiptId)+'</span>':'')+'</div>':'');
      const submitButton=dialogBody.querySelector('[data-command="submit-upload"]'),pickButton=dialogBody.querySelector('[data-command="select-files"]'),refreshButton=dialogBody.querySelector('[data-command="refresh-watch"]');
      submitButton.hidden=!canUpload||upload.files.length===0;submitButton.disabled=upload.busy;
      pickButton.hidden=!canUpload;pickButton.disabled=upload.busy||!canUpload;refreshButton.hidden=st.mode==='demo'||st.phase==='idle'||st.phase==='loading';
      const operations=panel.closest('.stark-upload');if(operations){operations.setAttribute('aria-label',canUpload?'上传数据':'数据操作');operations.hidden=!canUpload&&refreshButton.hidden&&!panel.textContent.trim();}
    }
    function selectFiles(){const st=dataState();if(upload.busy||st.mode==='live'&&!st.canUpload)return;dialogBody.querySelector('[data-upload-input]')?.click();}
    function receiveFiles(input){
      const chosen=Array.from(input.files||[]);input.value='';if(!chosen.length)return;
      if(upload.busy)return;
      upload.names=[];upload.files=[];upload.warning='';upload.receipt=null;upload.refreshed=null;upload.earlyReceipt=null;
      if(chosen.length>20){upload.warning='每次最多选择 20 个文件';refreshSourceDialog();return;}
      upload.names=chosen.map(f=>f.name);
      if(dataState().mode==='live'&&dataState().canUpload)upload.files=chosen;
      refreshSourceDialog();
    }
    async function refreshAfterUpload(generation){
      const st=await refreshWatch('file-upload');if(destroyed||generation!==uploadEpoch)return;
      upload.refreshed=st?.phase==='ready'&&!!st?.hasSnapshot;refreshSourceDialog();
    }
    async function submitUpload(){
      if(upload.busy||!upload.files.length||dataState().mode!=='live'||!dataState().canUpload)return;
      const generation=++uploadEpoch,files=upload.files.slice();upload.busy=true;upload.warning='';upload.receipt=null;upload.refreshed=null;upload.earlyReceipt=null;upload.files=[];refreshSourceDialog();
      try{
        const receipt=await D.uploadFiles(files);if(destroyed||generation!==uploadEpoch)return;
        const early=upload.earlyReceipt;upload.earlyReceipt=null;
        upload.receipt=receipt;upload.names=[];upload.busy=false;
        refreshSourceDialog();
        if(receipt.status==='completed')await refreshAfterUpload(generation);
        else if(early?.receiptId===receipt.receiptId)await completeUpload(early);
      }catch(_){
        if(!destroyed&&generation===uploadEpoch){upload.busy=false;upload.warning='提交失败 · 未确认写入';upload.names=[];upload.earlyReceipt=null;refreshSourceDialog();}
      }
    }
    // Existing host import completion may arrive asynchronously. It updates only the current receipt.
    async function completeUpload(receipt,{hasSnapshot=false}={}){
      if(destroyed||upload.busy||!upload.receipt||!receipt||receipt.receiptId!==upload.receipt.receiptId||!['received','processing','completed','failed'].includes(receipt.status))return false;
      if(['completed','failed'].includes(upload.receipt.status)||(upload.receipt.status==='processing'&&receipt.status==='received'))return false;
      const generation=uploadEpoch;upload.receipt={receiptId:upload.receipt.receiptId,status:receipt.status};upload.refreshed=null;
      refreshSourceDialog();
      if(receipt.status==='completed'){
        if(hasSnapshot){const st=dataState();upload.refreshed=st.phase==='ready'&&st.hasSnapshot;refreshSourceDialog();}
        else await refreshAfterUpload(generation);
      }
      return true;
    }
    function clearUploadSelection(){upload.files=[];upload.names=[];}
    function openRange(){if(state.hidden)return;modal('自定义日期','PERIOD  /  02','<form data-form="range"><div class="stark-form-grid">'+field('开始日期','from','date',state.from,'required data-initial-focus')+field('结束日期','to','date',state.to,'required')+'</div><p class="stark-form-error" role="alert"></p><div class="stark-modal-foot"><button type="button" class="stark-button" data-command="close">取消</button><button type="submit" class="stark-button primary">应用范围</button></div></form>','range');}
    function field(label,name,type,value='',extra=''){return '<label class="stark-field">'+label+'<input type="'+type+'" name="'+name+'" value="'+esc(value)+'" '+extra+'></label>';}
    function openBodyEdit(){
      if(state.hidden||state.tab!=='body'||!bodyEditor)return;
      const date=beijingToday();
      modal('编辑资料','','<form data-form="body-edit"><div class="stark-form-grid">'+field('记录日期','date','date',date,'max="'+date+'" required data-initial-focus')+'</div><p class="stark-dialog-note" data-body-state role="status">正在读取本人记录…</p><div class="stark-form-grid">'+
        field('体重（kg）','weightKg','number','','min="0.01" max="500" step="0.01" inputmode="decimal" disabled')+
        field('腰围（cm）','waistCm','number','','min="0.1" max="300" step="0.1" inputmode="decimal" disabled')+
        '</div><p class="stark-dialog-note">留空不改动；手表或历史导入记录原样保留。</p><p class="stark-form-error" role="alert"></p><div class="stark-modal-foot"><button type="button" data-command="close" class="stark-button">取消</button><button type="button" data-command="read-body" class="stark-button" hidden>重新读取</button><button type="submit" class="stark-button primary" disabled>保存</button></div></form>','body-edit');
      const form=dialogBody.querySelector('[data-form="body-edit"]');
      bodyFlow={form,date:null,slot:null,pending:null,conflict:false,reading:false,writing:false};
      void loadBodySlot(bodyFlow);
    }
    function liveBody(flow){return !destroyed&&!state.hidden&&dialog.open&&dialogType==='body-edit'&&bodyFlow===flow;}
    function repaintBody(flow){
      if(!liveBody(flow))return;
      const {form,reading,writing,pending,conflict,slot}=flow;
      const from=form.elements;
      from.date.disabled=writing||!!pending;
      for(const k of bodyKeys)from[k].disabled=reading||writing||!!pending||(!slot&&!conflict);
      const again=form.querySelector('[data-command="read-body"]'),save=form.querySelector('[type=submit]');
      again.hidden=reading||writing||(!pending&&!conflict&&!!slot);
      save.disabled=reading||writing||conflict||!slot;
      save.textContent=writing?'保存中…':pending?'重试保存':'保存';
      form.setAttribute('aria-busy',String(reading||writing));
    }
    function bodyMode(flow){
      const {slot,date,form}=flow,imported=D.getDay(date).timeline.some(r=>r.type==='body'&&r.id!==bodySource.length+':'+bodySource+':body:'+date);
      form.querySelector('[data-body-state]').textContent=(slot.bodyRevision==='be:0'?'新增当天记录':'更正本人记录')+(imported?' · 当天已有导入测量':'');
    }
    async function loadBodySlot(flow,keepDraft=false){
      if(!liveBody(flow)||flow.writing)return;
      const {form}=flow,date=form.elements.date.value,previous=flow.slot;
      const draft=keepDraft?Object.fromEntries(bodyKeys.flatMap(k=>{
        const v=form.elements[k].value;
        return v!==''&&(previous?.fields[k]==null||Number(v)!==previous.fields[k])?[[k,v]]:[];
      })):{};
      const same=flow.date===date;
      flow.date=date;flow.pending=null;flow.slot=null;flow.conflict=false;
      const error=form.querySelector('[role=alert]'),label=form.querySelector('[data-body-state]');
      const attempt=Symbol();flow.readAttempt=attempt;
      for(const k of bodyKeys)form.elements[k].value=(same&&draft[k])||'';
      if(!validDate(date)||date>beijingToday()){
        flow.reading=false;label.textContent='';error.textContent='请选择今天或更早的记录日期。';repaintBody(flow);return;
      }
      flow.reading=true;label.textContent='正在读取本人记录…';error.textContent='';repaintBody(flow);
      try{
        const slot=await bodyEditor.read(date);
        if(!liveBody(flow)||flow.readAttempt!==attempt)return;
        flow.slot=slot;
        for(const k of bodyKeys)form.elements[k].value=(same?draft[k]:undefined)??slot.fields[k]??'';
        bodyMode(flow);
        if(same&&Object.keys(draft).length)error.textContent='已重新读取。请核对保留的输入，再保存。';
      }catch{
        if(!liveBody(flow)||flow.readAttempt!==attempt)return;
        flow.conflict=!!(same&&Object.keys(draft).length);label.textContent='';error.textContent='读取本人记录失败，尚不可保存。请重新读取。';
      }finally{
        if(liveBody(flow)&&flow.readAttempt===attempt){flow.reading=false;repaintBody(flow);}
      }
    }
    async function saveBodySlot(form){
      const flow=bodyFlow;
      if(!flow||flow.form!==form||!liveBody(flow)||flow.reading||flow.writing||flow.conflict||!flow.slot)return;
      const error=form.querySelector('[role=alert]'),date=form.elements.date.value;
      let request=flow.pending;
      if(!request){
        if(!validDate(date)||date>beijingToday()||date!==flow.slot.date){error.textContent='请先读取所选日期。';return;}
        const fields={};
        for(const k of bodyKeys){
          const v=form.elements[k].value;if(v==='')continue;
          const n=Number(v),{name,max,dec}=bodyFields[k];
          if(!Number.isFinite(n)||n<=0||n>max||Number(n.toFixed(dec))!==n){error.textContent=name+'应大于 0、不超过 '+max+'，最多 '+dec+' 位小数。';form.elements[k].focus();return;}
          if(n!==flow.slot.fields[k])fields[k]=n;
        }
        if(!Object.keys(fields).length){error.textContent='请输入要更新的体重或腰围。';return;}
        request={date,operationId:owner.crypto.randomUUID(),expectedRevision:flow.slot.bodyRevision,fields};
      }
      flow.writing=true;flow.pending=request;error.textContent='';repaintBody(flow);
      try{
        const receipt=await bodyEditor.commit(request);
        if(!liveBody(flow))return;
        flow.pending=null;
        let confirmed=false,newer=false;
        try{
          const next=await D.refresh({reason:'body-entry-write'});
          if(!liveBody(flow))return;
          const slot=await bodyEditor.read(request.date);
          if(!liveBody(flow))return;
          newer=seq(slot.bodyRevision)>seq(receipt.bodyRevision);
          confirmed=next.phase==='ready'&&next.hasSnapshot&&archiveRev(next.revision)&&seq(next.revision)>=seq(receipt.archiveRevision)&&
            (newer||(slot.bodyRevision===receipt.bodyRevision&&Object.entries(request.fields).every(([k,v])=>slot.fields[k]===v)));
        }catch{/* A committed receipt still proves the save, but not the display/readback. */}
        if(!liveBody(flow))return;
        closeDialog();restorer=root.querySelector('[data-edit-body]')||root;
        announce(confirmed?(newer?'已保存；此日期随后有更新。':'身体指标已保存'):'身体指标已保存，页面读取未确认。');
      }catch(ex){
        if(!liveBody(flow))return;
        if(ex?.code==='BODY_CONFLICT'){
          flow.pending=null;flow.conflict=true;error.textContent='这一天的本人记录已更新。请重新读取；你的改动会保留。';
        }else if(ex?.code==='BODY_REFUSED'){
          flow.pending=null;error.textContent='档案拒绝了这次修改，尚未保存。请检查输入。';
        }else{
          error.textContent='未收到保存回执。请重试同一次保存，或重新读取确认。';
        }
      }finally{
        if(liveBody(flow)){flow.writing=false;repaintBody(flow);}
      }
    }
    function options(rows,current){return rows.map(([k,n])=>'<option value="'+k+'"'+(current===k?' selected':'')+'>'+n+'</option>').join('');}
    function addSpecific(kind){
      const demo=dataState().mode==='demo';
      if(kind==='meal')return field('餐次或食物','name','text',(demo?'示例加餐':''),'required maxlength="60"')+'<div class="stark-form-grid three">'+field('碳水（g）','carbs','number','','min="0" max="2000" step="any"')+field('蛋白质（g）','protein','number','','min="0" max="1000" step="any"')+field('脂肪（g）','fat','number','','min="0" max="1000" step="any"')+'</div>'+field('热量（kcal，可由三项营养素计算）','kcal','number',demo?'220':'','min="0" max="20000" step="any"');
      if(kind==='workout')return field('运动名称','name','text',(demo?'示例力量训练':''),'required maxlength="60"')+'<label class="stark-field">运动分类<select name="type">'+options([['strength','力量训练'],['run','跑步'],['ride','骑行'],['other','其他运动']],'strength')+'</select></label><div class="stark-form-grid">'+field('时长（分钟）','minutes','number',demo?'40':'','min="1" max="1440" step="1" required')+field('活动热量（kcal，可选）','activeKcal','number','','min="0" max="20000" step="any"')+'</div>';
      return '<div class="stark-form-grid">'+field('体重（kg）','weightKg','number',demo?'70.0':'','min="1" max="500" step="any" required')+field('腰围（cm，可选）','waistCm','number','','min="0.1" max="300" step="0.1"')+'</div>';
    }
    function openAdd(iso=state.date,kind='meal'){if(state.hidden)return;const st=dataState(),demo=st.mode==='demo';if(!demo&&!st.canWrite){modal('添加记录','','<p class="stark-dialog-note">当前为只读档案，录入由宿主负责。</p>','read-only');return;}iso=validDate(iso)?iso:state.date;if(!['meal','workout','body'].includes(kind))kind='meal';modal(demo?'添加示例记录':'添加记录','',''+(demo?'<p class="stark-dialog-note">仅示例 · 刷新清除</p>':'')+'<form data-form="add"><label class="stark-field">记录类型<select name="kind" data-kind data-initial-focus>'+options([['meal','饮食'],['workout','运动'],['body','身体指标']],kind)+'</select></label><div class="stark-form-grid">'+field('记录日期','date','date',iso,'required')+field('时间','time','time','16:30','required')+'</div><div data-specific style="display:grid;gap:12px">'+addSpecific(kind)+'</div><p class="stark-form-error" role="alert"></p><div class="stark-modal-foot"><button type="button" class="stark-button" data-command="close">取消</button><button type="submit" class="stark-button primary">保存'+(demo?'示例':'')+'记录</button></div></form>','add');}
    function openHost(route,label){closeDrawer();if(route==='fitness'){openToday();return;}let handled=false;if(typeof opts.onNavigate==='function'){opts.onNavigate({route,label});handled=true;}else{const ev=new CustomEvent('stark-fitness:navigate',{bubbles:true,cancelable:true,detail:{route,label}});handled=!app.dispatchEvent(ev);}
      if(!handled)modal(label,'Agent Workspace  /  HOST','<p class="stark-dialog-note">该入口由原工作台接管。</p><div class="stark-modal-foot"><button type="button" class="stark-button primary" data-command="close">返回健康档案</button></div>','host');
    }
    function openSearch(){closeDrawer();modal('搜索工作台记录','工作台','<input class="stark-search-input" type="search" data-search placeholder="搜索页面、分类或任务" aria-label="搜索页面、分类或任务" data-initial-focus><div class="stark-result-list" data-results></div>','search');searchResults('');}
    function searchResults(q){const pool=[...Object.entries(TABS).map(([k,n])=>[k,n,'健康档案','tab']),...NAV.filter(([r])=>r!=='fitness').map(([r,l])=>[r,l,'宿主页面','host']),...TASKS.flatMap(([_,rows])=>rows.map(([n])=>['task:'+n,n,'示例任务','host']))];const rows=pool.filter(r=>(r[1]+r[2]).includes(q.trim())).slice(0,10);dialogBody.querySelector('[data-results]').innerHTML=rows.map(([k,n,cat,type])=>'<button class="stark-result" type="button" data-result="'+esc(k)+'" data-result-type="'+type+'" data-label="'+esc(n)+'">'+ico('right')+'<span>'+esc(n)+'</span><small>'+esc(cat)+'</small></button>').join('')||'<small>没有匹配的入口或任务。</small>';}
    async function submit(e){const form=e.target.closest('form[data-form]');if(!form)return;e.preventDefault();if(form.dataset.form==='body-edit'){await saveBodySlot(form);return;}const data=Object.fromEntries(new FormData(form));const err=form.querySelector('[role=alert]');try{
      if(form.dataset.form==='range'){
        const a=data.from,b=data.to,days=(Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000+1;
        if(!validDate(a)||!validDate(b)||!(days>=1&&days<=366))throw new Error('请选择先后顺序正确、最多 366 天的日期范围。');
        closeDialog();set({from:a,to:b,range:'custom'});announce('已应用自定义日期');return;
      }
      for(const k of ['kcal','carbs','protein','fat','minutes','weightKg','bodyFatPct','waistCm','activeKcal']){if(k in data){if(data[k]==='')delete data[k];else data[k]=Number(data[k]);}}
      if(data.kind==='meal'&&data.kcal==null && ![data.carbs,data.protein,data.fat].every(Number.isFinite))throw new Error('请填写热量，或填写碳水、蛋白质和脂肪三项。');
      if(data.name)data.name=data.name.trim();const demo=dataState().mode==='demo';if(!demo&&!dataState().canWrite)throw new Error('当前档案为只读。');
      const submitter=form.querySelector('[type=submit]');submitter.disabled=true;
      try {const res=await D.addRecord(data);if(destroyed)return;if(!res||!validDate(res.date))throw new Error('未收到有效保存回执。');const notify=(demo?'示例记录':'记录')+(res.duplicate?'已存在':'已添加');closeDialog();restorer=root;openDay(res.date,res.id);announce(notify);}
      finally {submitter.disabled=false;}
    }catch(ex){err.textContent=ex.message||'无法保存，请检查输入。';}}
    function click(e){
      const el=e.target.closest('button,a.stark-skip');if(!el||!app.contains(el))return;
      if(el.matches('.stark-skip')){e.preventDefault();focusRoot();return;}
      if(el.hasAttribute('data-result')){const {result,resultType,label}=el.dataset;closeDialog();if(resultType==='tab')selectTab(result);else openHost(result,label);return;}
      if(el.hasAttribute('data-folder')){const sec=el.closest('section');sec.classList.toggle('is-shut');el.setAttribute('aria-expanded',String(!sec.classList.contains('is-shut')));return;}
      if(el.hasAttribute('data-task')){openHost('task:'+el.dataset.task,el.dataset.task);return;}
      if(el.hasAttribute('data-sf-tab')){selectTab(el.dataset.sfTab);return;}
      if(el.hasAttribute('data-route')){openHost(el.dataset.route,el.dataset.route==='workspace'?'个人工作空间':(NAV.find(v=>v[0]===el.dataset.route)?.[1]||'工作台'));return;}
      const f={privacy:togglePrivacy,sources,close:closeDialog,'read-body':()=>{if(bodyFlow)void loadBodySlot(bodyFlow,true);},'select-files':selectFiles,'submit-upload':submitUpload,'refresh-watch':()=>{refreshWatch().then(refreshSourceDialog);},sidebar:toggleSidebar,drawer:toggleDrawer,closedrawer:closeDrawer,search:openSearch}[el.dataset.command];if(f)f();
    }
    const onChange=e=>{if(bodyFlow&&e.target===bodyFlow.form.elements.date)void loadBodySlot(bodyFlow);if(e.target.matches('[data-upload-input]'))receiveFiles(e.target);if(e.target.matches('[data-kind]'))dialogBody.querySelector('[data-specific]').innerHTML=addSpecific(e.target.value);};
    const onInput=e=>{if(e.target.matches('[data-search]'))searchResults(e.target.value);};
    const onDialogClick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();}};
    const onClose=()=>{if(dialog.open)return;bodyFlow=null;clearUploadSelection();dialogBody.replaceChildren();dialogType='';const r=restorer;restorer=null;if(r&&r.isConnected)r.focus({preventScroll:true});else if(!destroyed)focusRoot();};
    const onKey=e=>{if(!drawer||dialog.open)return;if(e.key==='Escape'){closeDrawer();app.querySelector('.stark-mobile-menu').focus();return;}if(e.key==='Tab'){
      const f=[...sidebar.querySelectorAll('button:not(:disabled),[tabindex="0"]')].filter(el=>el.getClientRects().length);
      if(f.length&&e.shiftKey&&doc.activeElement===f[0]){e.preventDefault();f[f.length-1].focus();}
      else if(f.length&&!e.shiftKey&&doc.activeElement===f[f.length-1]){e.preventDefault();f[0].focus();}
    }};
    const media=owner.matchMedia('(max-width:900px)');const onMedia=()=>{closeDrawer();if(media.matches&&collapsed){collapsed=false;app.dataset.collapsed='false';app.classList.remove('is-collapsed');const b=app.querySelector('.stark-sidebar-toggle');b.setAttribute('aria-label','收起侧边栏');b.title='收起侧边栏';b.setAttribute('aria-expanded','true');}};media.addEventListener('change',onMedia);
    const onHash=()=>fromHash(owner.location.hash);
    const onPrivacyVisibility=()=>{if(doc.hidden&&dialogType==='body-edit')closeDialog();};
    doc.addEventListener('visibilitychange',onPrivacyVisibility);
    function handleDataChange(){
      if(destroyed)return;
      const before=today,next=D.TODAY;if(validDate(next)&&before!==next){today=next;
        if(followToday&&state.date===before)state.date=next;
        if(state.range!=='custom'&&state.to===before){const r=D.getRange(+state.range,next);state.from=r.start;state.to=r.end;}
        state.calendarMonth=null;
      }
      render();refreshSourceDialog();
    }
    async function refreshWatch(reason='manual'){
      if(dataState().mode==='demo')return;
      try{return await D.refresh({reason});}catch(_){/* Adapter exposes real error state; no demo fallback. */return null;}
    }
    async function connectProvider(provider,{refresh=true}={}){
      if(destroyed)throw new Error('健康档案已经卸载。');
      hasPushProvider=false;pushSnapshot=null;uploadEpoch++;upload={files:[],names:[],receipt:null,busy:false,warning:'',refreshed:null,earlyReceipt:null};D.installProvider(provider);
      if(refresh)await refreshWatch('mount');return dataState();
    }
    async function setWatchSnapshot(snapshot){
      if(destroyed)throw new Error('健康档案已经卸载。');
      pushSnapshot=snapshot;
      if(!hasPushProvider){D.installProvider({sourceLabel:'健康数据',loadSnapshot:async()=>pushSnapshot});hasPushProvider=true;}
      return await refreshWatch('sync-event');
    }
    const onWatchSync=async e=>{
      if(e.target!==container||destroyed)return;const detail=e.detail,receipt=detail?.uploadReceipt;
      if(receipt){
        // Pending imports do not trigger any read or change visible data.
        if(!['received','processing','completed','failed'].includes(receipt.status)||typeof receipt.receiptId!=='string')return;
        if(upload.busy){if(!upload.earlyReceipt||!['completed','failed'].includes(upload.earlyReceipt.status))upload.earlyReceipt={receiptId:receipt.receiptId,status:receipt.status};return;}
        if(upload.receipt?.receiptId===receipt.receiptId&&['completed','failed'].includes(upload.receipt.status))return;
        if(await completeUpload(receipt))return;
        if(receipt.status==='completed')await refreshWatch('file-upload');
        return;
      }
      if(detail&&Object.hasOwn(detail,'snapshot')){
        // A connected read/write/upload provider owns its authentication and must remain connected.
        if(dataState().canUpload||(dataState().mode==='live'&&dataState().canWrite))await refreshWatch('sync-event');
        else await setWatchSnapshot(detail.snapshot);
      }else await refreshWatch('sync-event');
    };container.addEventListener('stark-fitness:watch-sync',onWatchSync);

    const actions={set,setRange,openDay,openToday,openOverview,openAdd,openBodyEdit,openRange,sources,announce,selectTab};
    app.addEventListener('click',click);app.addEventListener('change',onChange);app.addEventListener('input',onInput);app.addEventListener('submit',submit);app.addEventListener('keydown',onKey);
    dialog.addEventListener('click',onDialogClick);dialog.addEventListener('close',onClose);if(useHash)owner.addEventListener('hashchange',onHash);if(useHash)fromHash(owner.location.hash,true);if(D.subscribe)dataUnsubscribe=D.subscribe(handleDataChange);handleDataChange();if(opts.provider)refreshWatch('mount');
    function destroy(){destroyed=true;bodyFlow=null;global.StarkOverview?.dispose?.(root,{preserve:false});global.StarkDay?.dispose?.(root);renderedView=null;doc.removeEventListener('visibilitychange',onPrivacyVisibility);uploadEpoch++;clearUploadSelection();dataUnsubscribe?.();container.removeEventListener('stark-fitness:watch-sync',onWatchSync);media.removeEventListener('change',onMedia);clearTimeout(timer);if(dialog.open)dialog.close();if(useHash)owner.removeEventListener('hashchange',onHash);app.removeEventListener('click',click);app.removeEventListener('change',onChange);app.removeEventListener('input',onInput);app.removeEventListener('submit',submit);app.removeEventListener('keydown',onKey);dialog.removeEventListener('click',onDialogClick);dialog.removeEventListener('close',onClose);container.replaceChildren();instances.delete(container);}
    const instance={getState:()=>{const {data,...publicState}=state;return {...publicState};},openDay,openToday,openOverview,connectProvider,refreshWatch,setWatchSnapshot,completeUpload,destroy};
    instances.set(container,instance);return instance;
  }
  global.StarkFitness=Object.freeze({mount,getInstance:container=>instances.get(container)||null});
  // HOST ARCHIVE BOOTSTRAP
  const root=document.querySelector('[data-stark-autostart]');
  if(root)mountPrivateArchive(root);
  function mountPrivateArchive(root){
    const D=global.StarkData, requests=new Map(), endpoint='/api/health-archive/';
    const viewerLabel='本机健康档案';
    let instance, disposed=false, denied=false, timer=null, checking=null, candidate=null, cached=null, cachedNotes=[], cachedScope=null;
    const visible=()=>!document.hidden&&global.navigator.onLine!==false;
    const validRevision=r=>typeof r==='string'&&r.length>0&&r.length<=160;
    function preserveNotes(raw){
      const labels={kcal:'热量',energyKcal:'热量',intakeKcal:'摄入热量',carbs:'碳水',protein:'蛋白质',fat:'脂肪',grams:'克数',weightKg:'体重',bodyFatPct:'体脂率',waistCm:'腰围',activeKcal:'活动消耗',minutes:'训练时长'};
      const oneEstimate=v=>{
        if(Number.isFinite(v))return String(v);
        if(v&&Number.isFinite(v.min)&&Number.isFinite(v.max)&&v.min<=v.max)return v.min+'–'+v.max+(typeof v.unit==='string'?' '+v.unit.slice(0,20):'');
        return '';
      };
      return Array.isArray(raw)?raw.slice(0,1000).flatMap(n=>{
        if(!n||typeof n.title!=='string'||!n.title.trim())return [];
        let estimates='';
        if(n.estimates&&typeof n.estimates==='object'&&!Array.isArray(n.estimates)){
          estimates=Object.entries(n.estimates).slice(0,16).map(([k,v])=>{const display=oneEstimate(v);return display?(labels[k]||k.slice(0,32))+' '+display:'';}).filter(Boolean).join(' · ');
        }
        return [{date:validDate(n.date)?n.date:null,title:n.title.slice(0,200),description:typeof n.description==='string'?n.description.slice(0,4000):'',source:typeof n.source==='string'?n.source.slice(0,120):'',estimates}];
      }):[];
    }
    function showDenial(){
      if(denied||disposed)return;denied=true;dispose();
      const note=document.createElement('p');note.className='stark-dialog-note';note.setAttribute('role','alert');note.textContent='健康档案访问需重新验证。';root.append(note);
      try{if(global.parent!==global)global.parent.starkHealthArchiveAccessDenied?.(global);}catch{}
    }
    function dispose(){
      if(disposed)return;disposed=true;clearInterval(timer);
      document.removeEventListener('visibilitychange',onVisible);
      global.removeEventListener('online',onVisible);global.removeEventListener('offline',onOffline);
      for(const {controller} of requests.values())controller.abort();
      requests.clear();checking=null;candidate=null;cached=null;cachedNotes=[];cachedScope=null;releaseNotes();
      instance?.destroy();D.installProvider({sourceLabel:viewerLabel});root.replaceChildren();
    }
    async function read(path){
      if(disposed||!visible())throw Error('当前无法读取健康档案');
      const pending=requests.get(path);if(pending)return pending.promise;
      const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);
      const current={controller};requests.set(path,current);
      current.promise=(async()=>{
        try{
          const res=await global.fetch(endpoint+path,{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'},signal:controller.signal});
          if(disposed)throw Error('健康档案已关闭');
          if(res.status===401||res.status===403){showDenial();throw Error('访问需要验证');}
          if(!res.ok)throw Error('健康档案读取失败');
          const payload=await res.json();if(disposed)throw Error('健康档案已关闭');
          return payload;
        }finally{clearTimeout(timeout);if(requests.get(path)===current)requests.delete(path);}
      })();
      return current.promise;
    }
    const bodyError=code=>Object.assign(Error('身体指标写入未确认'),{code});
    const bodyEditor={
      async read(date){
        const value=await read('body-entry?date='+encodeURIComponent(date));
        if(value?.date!==date||!bodyRev(value.bodyRevision)||!value.fields||!bodyKeys.every(k=>{
          const n=value.fields[k];return n===null||Number.isFinite(n)&&n>0&&n<=bodyFields[k].max;
        }))throw Error('本人身体记录回读无效');
        return value;
      },
      async commit(input){
        if(disposed||!visible())throw bodyError('BODY_PENDING');
        const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);
        const key=Symbol(),current={controller};requests.set(key,current);
        try{
          const res=await global.fetch(endpoint+'body-entry',{method:'POST',credentials:'same-origin',cache:'no-store',
            headers:{Accept:'application/json','Content-Type':'application/json','X-Stark-Body-Write':'1'},signal:controller.signal,body:JSON.stringify(input)});
          if(disposed)throw bodyError('BODY_PENDING');
          if(res.status===401||res.status===403){showDenial();throw bodyError('BODY_DENIED');}
          if(res.status===409)throw bodyError('BODY_CONFLICT');
          if([400,404,413,415,422].includes(res.status))throw bodyError('BODY_REFUSED');
          if(!res.ok)throw bodyError('BODY_PENDING');
          const result=await res.json();
          if(disposed||result?.status!=='committed'||result.operationId!==input.operationId||result.date!==input.date||!bodyRev(result.bodyRevision)||
            !archiveRev(result.archiveRevision)||seq(result.bodyRevision)<=seq(input.expectedRevision)||typeof result.duplicate!=='boolean')throw bodyError('BODY_PENDING');
          return result;
        }finally{clearTimeout(timeout);if(requests.get(key)===current)requests.delete(key);}
      }
    };
    function scope(){
      const state=instance?.getState(),report=D.getSyncState(),today=D.TODAY,defaultStart=D.shiftDate(today,-179);
      const hashDate=/^#day\/(\d{4}-\d{2}-\d{2})$/.exec(global.location.hash)?.[1];
      let start=state?.view==='overview'?state.from:state?.date??hashDate;
      const end=state?.view==='overview'?state.to:start;
      if(!validDate(start)||!validDate(end)||start>end)return '';
      if(start>=defaultStart&&end<=today)return '';
      if(state?.view!=='overview'){
        if(cachedScope&&report.startDate&&start>=report.startDate&&end<=report.endDate)return cachedScope;
        start=D.shiftDate(start,-89);
      }else{
        const span=Math.round((Date.parse(end)-Date.parse(start))/86400000)+1;
        if(span*2<=366)start=D.shiftDate(start,-span);
      }
      return '?start='+encodeURIComponent(start)+'&end='+encodeURIComponent(end);
    }
    async function revision(){
      const raw=await read('revision');
      if(!validRevision(raw?.revision))throw Error('健康档案版本无效');
      return raw.revision;
    }
    async function loadSnapshot({reason}){
      if(disposed||reason==='revision-failed')throw Error('健康档案读取失败');
      const query=scope(), previous=D.getSyncState();
      if(cached&&query===cachedScope&&reason==='manual'&&await revision()===previous.revision)return cached;
      if(reason==='revision-confirmed'&&cached&&query===cachedScope&&cached.revision===previous.revision)return cached;
      const raw=await read('snapshot'+query);
      if(!validRevision(raw?.revision)||raw?.isDemo===true||raw?.schemaVersion!==1||raw?.timeZone!=='Asia/Shanghai')throw Error('健康档案快照无效');
      candidate={snapshot:raw,scope:query,notes:preserveNotes(raw.notes)};
      return raw;
    }
    const savedNotes=st=>cached?.revision===st.revision&&cached.startDate===st.startDate&&cached.endDate===st.endDate?cachedNotes:[];
    // Subscribe before V5 so notes for the accepted revision are committed atomically
    // with its visible cards. Invalid responses never become the cached revision.
    const releaseNotes=D.subscribe(st=>{
      if(!disposed&&st.phase==='ready'&&candidate?.snapshot.revision===st.revision&&candidate.snapshot.startDate===st.startDate&&candidate.snapshot.endDate===st.endDate){cached=candidate.snapshot;cachedNotes=candidate.notes;cachedScope=candidate.scope;}
    });
    function ensureScope(){
      if(disposed||!visible()||!instance||!cached||scope()===cachedScope)return;
      void D.refresh({reason:'range'});
    }
    async function check(){
      if(disposed||!visible())return false;
      if(checking)return checking;
      checking=(async()=>{
        try{
          const rev=await revision();
          if(disposed)return false;
          const st=D.getSyncState();
          if(st.hasSnapshot&&cached&&scope()===cachedScope&&rev===st.revision){
            if(st.phase==='error')await D.refresh({reason:'revision-confirmed'});
            return !disposed;
          }
          const next=await D.refresh({reason:'revision-changed'});
          return !disposed&&next.phase==='ready'&&next.hasSnapshot&&next.revision===rev;
        }catch{
          if(!disposed)await D.refresh({reason:'revision-failed'});
          return false;
        }finally{checking=null;}
      })();
      return checking;
    }
    function onVisible(){if(visible())void check();}
    function onOffline(){if(!disposed)void D.refresh({reason:'revision-failed'});}
    instance=mount(root,{embedded:true,mode:'host',hash:true,provider:{sourceLabel:viewerLabel,loadSnapshot},onSelectionChange:ensureScope,getHistoricalNotes:savedNotes,bodyEditor});
    document.addEventListener('visibilitychange',onVisible);
    global.addEventListener('online',onVisible);global.addEventListener('offline',onOffline);
    timer=setInterval(onVisible,60000);
    global.addEventListener('pagehide',dispose,{once:true});
    global.addEventListener('pageshow',e=>{if(e.persisted&&!denied)global.location.reload();});
    global.StarkHealthArchive=Object.freeze({refresh:check,dispose});
  }
})(window);
