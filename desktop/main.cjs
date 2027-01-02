// Public desktop shell. No private deployment pins, no external native-agent
// dispatcher, no system setting changes, no shell access from the renderer.
'use strict';
const {app,BrowserWindow,ipcMain,Menu,dialog,shell,session}=require('electron');
const fs=require('node:fs');const path=require('node:path');const os=require('node:os');const {randomBytes}=require('node:crypto');
const selfTest=process.argv.includes('--self-test'),guiTest=process.argv.includes('--synthetic-gui-test');
let qaDir;
if(selfTest||guiTest){qaDir=fs.mkdtempSync(path.join(os.tmpdir(),'daw-win-selftest-'));app.setPath('userData',qaDir)}
else if(process.platform==='win32'&&process.env.LOCALAPPDATA&&path.isAbsolute(process.env.LOCALAPPDATA)){
 const local=path.join(process.env.LOCALAPPDATA,'DotsAgentWorkspaceOpenSource');fs.mkdirSync(local,{recursive:true});app.setPath('userData',local)
}
app.setName('Dots Agent Workspace Open Source');
if(process.platform==='win32')app.setAppUserModelId('org.dotsagentworkspace.opensource');
const STATUS='daw-desktop-state',ACTIVATE='daw-desktop-activate',ACTION='daw-desktop-action',FALLBACK='daw-desktop-fallback';
let office,connector,release,win,origin,privatePartition,active=false,framed=false,swapping=false,closing=false,adoptionTimer;
const state=()=>({active:!!win&&!win.isDestroyed()&&!framed&&active,maximized:!!win&&!win.isDestroyed()&&win.isMaximized()});
function announce(){if(win&&!win.isDestroyed())win.webContents.send('daw-native-state',state())}
function allowedUrl(value,bootstrap=false){try{const u=new URL(value);return u.origin===origin&&!u.search&&(u.pathname==='/'||(bootstrap&&u.pathname==='/session-entry'))}catch{return false}}
async function authorized(event){
 if(!win||win.isDestroyed()||event.sender!==win.webContents)return false;
 const f=event.senderFrame,m=win.webContents.mainFrame;
 if(!f||!m||f.routingId!==m.routingId||f.processId!==m.processId||!allowedUrl(f.url))return false;
 const cookies=await win.webContents.session.cookies.get({url:origin});
 return office.session.authorized(new Headers({cookie:cookies.map(c=>c.name+'='+c.value).join('; ')}));
}
function systemMenu(){
 if(!win||win.isDestroyed())return;
 Menu.buildFromTemplate([{label:'Minimize',click:()=>win?.minimize()},{label:win.isMaximized()?'Restore':'Maximize',click:()=>win?.isMaximized()?win.unmaximize():win?.maximize()},{type:'separator'},{label:'Close window',click:()=>win?.close()}]).popup({window:win});
}
async function fallback(){
 if(framed||swapping||!win||win.isDestroyed())return state();
 swapping=true;clearTimeout(adoptionTimer);
 // A safe native frame remains available even if bundled markup is unavailable.
 // Use the same in-memory web session and current local route; never repeat action.
 const old=win;const bounds=old.getBounds(),target=allowedUrl(old.webContents.getURL())?old.webContents.getURL():origin+'/';
 try{
  const next=createWindow(true,bounds);win=next;active=false;framed=true;
  await next.loadURL(target);next.show();old.destroy();announce();return state()
 }catch{
  if(win&&win!==old&&!win.isDestroyed())win.destroy();win=old;framed=false;active=false;
  dialog.showMessageBox(old,{type:'warning',title:'Dots Agent Workspace Open Source',message:'Window controls are unavailable. Use Alt+Space or the Windows taskbar window controls.'});
  return state()
 }finally{swapping=false}
}
function createWindow(useFrame,bounds){
 const w=new BrowserWindow({...bounds,title:guiTest?'Dots Agent Workspace Open Source — isolated synthetic QA':'Dots Agent Workspace Open Source',icon:path.join(__dirname,'public-icon.png'),width:bounds?.width||1280,height:bounds?.height||800,minWidth:860,minHeight:600,show:false,frame:useFrame,autoHideMenuBar:true,backgroundColor:'#ffffff',webPreferences:{preload:path.join(__dirname,'preload.cjs'),additionalArguments:['--daw-origin='+origin],partition:privatePartition,nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true,allowRunningInsecureContent:false,devTools:false,webviewTag:false}});
 w.removeMenu();
 w.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 w.webContents.on('will-navigate',(e,target)=>{if(!allowedUrl(typeof target==='string'?target:target?.url,true))e.preventDefault()});
 w.webContents.on('will-redirect',(e,target)=>{if(!allowedUrl(typeof target==='string'?target:target?.url,true))e.preventDefault()});
 w.webContents.on('will-attach-webview',e=>e.preventDefault());
 w.webContents.on('before-input-event',(e,input)=>{if(input.type==='keyDown'&&input.alt&&input.key===' '){e.preventDefault();systemMenu()}});
 for(const event of ['maximize','unmaximize','restore','focus','blur'])w.on(event,()=>{if(w===win)announce()});
 w.on('closed',()=>{if(w===win&&!swapping)win=null});
 return w;
}
async function installWindowHandlers(){
 ipcMain.handle(STATUS,async e=>{if(!await authorized(e))throw Error('LOCAL_WINDOW_DENIED');return state()});
 ipcMain.handle(ACTIVATE,async e=>{if(!await authorized(e))throw Error('LOCAL_WINDOW_DENIED');if(framed)return state();active=true;clearTimeout(adoptionTimer);announce();return state()});
 ipcMain.handle(ACTION,async(e,action)=>{
  if(!await authorized(e)||!active||framed||!win.isFocused())throw Error('LOCAL_WINDOW_NOT_ACTIVE');
  if(action==='minimize')win.minimize();
  else if(action==='maximizeRestore'){win.isMaximized()?win.unmaximize():win.maximize();}
  else if(action==='close'){setImmediate(()=>win?.close());}
  else throw Error('LOCAL_WINDOW_ACTION_DENIED');
  return state()
 });
 ipcMain.handle(FALLBACK,async e=>{if(!await authorized(e))throw Error('LOCAL_WINDOW_DENIED');return fallback()});
}
async function startOffice(configPath,config,modules){
 release=modules.lease.acquireWorkspaceLease(configPath);
 connector=guiTest?null:modules.auth.createOpenAIConnector({dataDir:path.join(path.dirname(configPath),'data'),openBrowser:url=>shell.openExternal(url)});
 try{
  office=modules.core.createOffice(config,{dataDirectory:path.join(path.dirname(configPath),'data'),configPath,connector});
  await new Promise((resolve,reject)=>{office.server.once('error',reject);office.server.listen(config.port,'127.0.0.1',resolve)});
 }catch(e){office?.db.close();office=null;release();release=null;throw Error('LOCAL_SERVICE_START_FAILED')}
 origin='http://127.0.0.1:'+config.port;
}
function packagedScene(){return fs.existsSync(path.join(__dirname,'../assets/demo/scene-manifest.json'))?'neutral':false}
async function boot(){
 if(guiTest&&path.resolve(app.getPath('userData'))!==path.resolve(qaDir))throw Error('QA_ISOLATION_HOLD');
 const modules={core:await import('../local/server.mjs'),storage:await import('../local/config-store.mjs'),lease:await import('../local/workspace-lease.mjs'),migration:await import('../local/migrate.mjs'),auth:await import('../local/openai-connector.mjs')};
 const dir=path.join(app.getPath('userData'),'workspace'),file=path.join(dir,'config.json');
 if(!fs.existsSync(file)&&!guiTest){
  const result=await dialog.showMessageBox({type:'question',title:'Dots Agent Workspace Open Source',message:'Start your local workspace',detail:'Create a clean workspace (no private data), or import an existing 1.2 local configuration and database. Your original workspace is not changed.',buttons:['Create new','Import 1.2','Cancel'],defaultId:0,cancelId:2});
  if(result.response===2){app.exit(0);return;}
  if(result.response===1){
   const picked=await dialog.showOpenDialog({title:'Select your old 1.2 local/config.json',properties:['openFile'],filters:[{name:'Workspace configuration',extensions:['json']}]});
   if(picked.canceled){app.exit(0);return;}
   await modules.migration.importV12({sourceConfig:picked.filePaths[0],targetDirectory:dir});
  }
 }
 const config=modules.storage.ensureConfig(file,{...(guiTest?{displayName:'Synthetic QA only',workspaceName:'Isolated temporary workspace',needProfileSetup:false}:{}),bundledScene:packagedScene()});
 if(guiTest){config.port=await freeLocalPort();fs.writeFileSync(file,JSON.stringify(config),{mode:0o600});}
 await startOffice(file,config,modules);
 privatePartition='daw-in-memory-'+randomBytes(12).toString('hex');
 const ses=session.fromPartition(privatePartition);
 ses.setPermissionRequestHandler((_wc,_permission,callback)=>callback(false));ses.setPermissionCheckHandler(()=>false);
 ses.on('will-download',e=>e.preventDefault());
 // The desktop renderer is a strictly local workspace, not an arbitrary browser.
 ses.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(details,callback)=>{try{callback({cancel:new URL(details.url).origin!==origin})}catch{callback({cancel:true})}});
 await installWindowHandlers();
 win=createWindow(false);const initial=win;
 const nonce=office.session.issue();
 await initial.loadURL(origin+'/session-entry#'+nonce);
 // App-region drag and buttons become visible only after local authenticated adoption.
 initial.show();
 if(!active)adoptionTimer=setTimeout(()=>{void fallback()},8000);
}
async function cleanup(code=0){
 if(closing)return;closing=true;clearTimeout(adoptionTimer);office?.session.clear();
 try{await connector?.close();}catch{}
 try{if(office){await new Promise(resolve=>{office.server.close(resolve);office.server.closeAllConnections()});office.db.close();}}catch{code=1}
 try{release?.()}catch{code=1}
 app.exit(code)
}
async function freeLocalPort(){
 const net=require('node:net');return new Promise((resolve,reject)=>{const p=net.createServer();p.once('error',reject);p.listen(0,'127.0.0.1',()=>{const port=p.address().port;p.close(()=>resolve(port))})})
}
function selfTestLine(fd,line){try{fs.writeSync(fd,line+'\n')}catch{}}
let selfTestTimer;
function selfTestExit(code){clearTimeout(selfTestTimer);app.exit(code)}
async function check(){
 // Genuine packaged runtime, loopback gateway, and SQLite proof using only
 // fresh synthetic temporary state. No raw errors, paths, IDs, tokens or data
 // leave this bounded self-test; the failure stage is a fixed local enum.
 let code=0,testOffice,stage='ISOLATION',sceneReady=false;
 const mark=s=>{stage=s;selfTestLine(2,'DESKTOP_RUNTIME_SELFTEST_STAGE '+s)};
 try{
  mark('ISOLATION');if(path.resolve(app.getPath('userData'))!==path.resolve(qaDir))throw Error();
  mark('SQLITE');const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync(':memory:');
  try{db.exec('CREATE TABLE sample (v TEXT)');db.prepare('INSERT INTO sample VALUES(?)').run('fixture');if(db.prepare('SELECT v FROM sample').get().v!=='fixture')throw Error()}finally{db.close()}
  mark('LOOPBACK_PORT');const port=await freeLocalPort();
  mark('CORE_IMPORT');const storage=await import('../local/config-store.mjs'),core=await import('../local/server.mjs'),{localRpc}=await import('../local/native-rpc.mjs'),{verifyLocalRpcService}=await import('../local/rpc-service-proof.mjs');
  mark('OFFICE');const cfg=storage.newConfig({bundledScene:packagedScene()});cfg.port=port;
  testOffice=core.createOffice(cfg,{dataDirectory:path.join(qaDir,'synthetic-db')});
  mark('LOOPBACK_LISTEN');await new Promise((resolve,reject)=>{testOffice.server.once('error',reject);testOffice.server.listen(port,'127.0.0.1',resolve)});
  const base='http://127.0.0.1:'+port;
  const f=(route,opts={})=>fetch(base+route,{...opts,signal:AbortSignal.timeout(20_000),redirect:'error'});
  mark('ANONYMOUS');const denied=await f('/api/snapshot');if(denied.status!==401)throw Error();
  mark('SESSION_CLAIM');const claim=await f('/session/claim',{method:'POST',headers:{'content-type':'application/json',origin:base,'sec-fetch-site':'same-origin'},body:JSON.stringify({nonce:testOffice.session.issue()})});
  if(!claim.ok||!claim.headers.has('set-cookie'))throw Error();
  const cookie=claim.headers.get('set-cookie').split(';')[0],opts={headers:{cookie}};
  mark('HOME');const home=await(await f('/',opts)).text();if(!home.includes('v2-desktop.js')||!home.includes('installation.js'))throw Error();
  mark('EMPTY_SNAPSHOT');const snapshot=await(await f('/api/snapshot',opts)).json();if(!Array.isArray(snapshot.tasks)||snapshot.tasks.length!==0)throw Error();
  mark('EMPTY_HEALTH');const health=await(await f('/api/health-archive/snapshot',opts)).json();if(!Array.isArray(health.days)||health.days.length!==0||health.revision!=='ha:0'||health.expectedSyncLocalTime!==null)throw Error();
  mark('EMPTY_TVA');const tva=await(await f('/api/local/tva?projectId=project-1',opts)).json();if(!Array.isArray(tva.nodes)||tva.nodes.length!==0||!Array.isArray(tva.edges)||tva.edges.length!==0)throw Error();
  mark('UNBOUND_PREFERENCES');const pref=await(await f('/api/local/role-preferences?roleKey=peter',opts)).json();if(pref.capabilityState!=='unavailable'||pref.models.length!==0||pref.preference!==null)throw Error();
  mark('SCENE');const local=await(await f('/api/local/status',opts)).json();sceneReady=local.sceneReady===true;if(!sceneReady)throw Error();
  mark('OWNER_RPC_PROOF');await verifyLocalRpcService({port,route:'/mcp',token:cfg.agentToken});
  mark('OWNER_RPC');const list=await localRpc({port,route:'/mcp',token:cfg.agentToken,packet:{jsonrpc:'2.0',id:1,method:'tools/list',params:{}}});
  if(!list.ok||!list.value?.result?.tools?.some(t=>t.name==='sync_task_events')||list.value.result.tools.some(t=>t.name==='confirm_local_bridge'||/health/i.test(t.name)))throw Error();
  mark('BRIDGE_OS_CREDENTIAL');const secret=await import('../local/bridge-secret.mjs'),fixtureToken=randomBytes(32).toString('hex');
  if(secret.decodeToken(secret.encodeToken(fixtureToken))!==fixtureToken)throw Error();
  if(process.platform==='win32'){mark('NATIVE_DPAPI_BINARY');const {nativeDpapi}=await import('../local/native-dpapi.mjs');const b=randomBytes(4096),protectedBytes=nativeDpapi(b,true),plain=nativeDpapi(protectedBytes,false);try{if(!b.equals(plain)||protectedBytes.equals(b))throw Error()}finally{b.fill(0);plain.fill(0);protectedBytes.fill(0)}}
  mark('BRIDGE_PAIR');const pair=await(await f('/api/local/connection/action',{method:'POST',headers:{cookie,origin:base,'sec-fetch-site':'same-origin','content-type':'application/json'},body:JSON.stringify({action:'dot.pair'})})).json();
  if(pair.dot?.state!=='challenge_pending'||typeof pair.pairingInstruction!=='string')throw Error();
  const challenge=JSON.parse(pair.pairingInstruction.match(/arguments (\{[^}]+\})/)[1]).challenge;
  mark('BRIDGE_CREDENTIAL');const bridgeFile=path.join(qaDir,'synthetic-db','bridge-access.json');const bridgeToken=secret.decodeToken(JSON.parse(fs.readFileSync(bridgeFile,'utf8')),bridgeFile);
  if(!bridgeToken||bridgeToken===cfg.agentToken)throw Error();
  mark('BRIDGE_BROWSER_DENIAL');const packet={jsonrpc:'2.0',id:2,method:'tools/call',params:{name:'confirm_local_bridge',arguments:{challenge}}};
  const browser=await f('/bridge',{method:'POST',headers:{authorization:'Bearer '+bridgeToken,'content-type':'application/json','sec-fetch-mode':'cors'},body:JSON.stringify(packet)});
  if(browser.status!==403)throw Error();
  mark('BRIDGE_RPC_PROOF');await verifyLocalRpcService({port,route:'/bridge',token:bridgeToken});
  mark('BRIDGE_CONFIRM');const bridge=await localRpc({port,route:'/bridge',token:bridgeToken,packet});
  if(!bridge.ok||bridge.value?.result?.isError!==false)throw Error();
  mark('BRIDGE_REPLAY_DENIAL');const repeated=await localRpc({port,route:'/bridge',token:bridgeToken,packet});if(!repeated.ok||repeated.value?.result?.isError!==true)throw Error();
  mark('HEALTH_GRANT');const {createHealthGrant,verifyHealthService}=await import('../local/health-grant.mjs');const healthPacket={jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'read_health_archive_revision',arguments:{}}};const g=createHealthGrant({config:cfg,dataDirectory:path.join(qaDir,'synthetic-db'),bytes:Buffer.from(JSON.stringify(healthPacket),'utf8')});
  try{await verifyHealthService({port,grant:g});const read=await localRpc({port,route:'/health-import',token:g.token,packet:healthPacket});if(!read.ok||JSON.parse(read.value.result.content[0].text).revision!=='ha:0')throw Error();const replay=await localRpc({port,route:'/health-import',token:g.token,packet:healthPacket});if(replay.status!==403)throw Error();const bridgeDenied=await localRpc({port,route:'/bridge',token:bridgeToken,packet:healthPacket});if(bridgeDenied.value?.result?.isError!==true)throw Error()}finally{g.clear()}
 }catch{code=1;selfTestLine(2,'DESKTOP_RUNTIME_SELFTEST_FAILED '+stage)}
 if(testOffice)try{
  testOffice.session.clear();await new Promise(resolve=>{testOffice.server.close(resolve);testOffice.server.closeAllConnections()});testOffice.db.close()
 }catch{code=1;selfTestLine(2,'DESKTOP_RUNTIME_SELFTEST_FAILED CLEANUP')}
 if(code===0){mark('COMPLETE');selfTestLine(1,JSON.stringify({ok:true,electron:process.versions.electron,node:process.versions.node,sqlite:true,realPackagedGateway:true,anonymousDataDenied:true,localSessionVerified:true,syntheticDbEmpty:true,healthEmpty:true,tvaEmpty:true,roleCapabilitiesUnavailable:true,healthGrantVerified:true,cliServiceProofVerified:true,sceneReady,scopedLocalBridgeVerified:true,browserBridgeDenied:true,bridgeReplayDenied:true,noProviderCall:true,nativeGuiOpened:false,windowsInProcessDpapiVerified:process.platform==='win32'}))}
 selfTestExit(code)
}
if(selfTest){
 // A test-level watchdog only: never applies to the normal user application.
 selfTestLine(2,'DESKTOP_RUNTIME_SELFTEST_STAGE APP_READY');
 selfTestTimer=setTimeout(()=>{selfTestLine(2,'DESKTOP_RUNTIME_SELFTEST_FAILED TIMEOUT');selfTestExit(1)},100_000);
 app.whenReady().then(check).catch(()=>{selfTestLine(2,'DESKTOP_RUNTIME_SELFTEST_FAILED APP_READY');selfTestExit(1)})
}
else if(!app.requestSingleInstanceLock()){app.exit(1)}
else{
 app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
 app.on('window-all-closed',()=>{if(!swapping)void cleanup()});
 app.on('before-quit',e=>{if(!closing){e.preventDefault();void cleanup()}});
 app.whenReady().then(boot).catch(async e=>{
  const c=typeof e?.message==='string'&&/^[A-Z_]{1,80}$/.test(e.message)?e.message:'DESKTOP_START_FAILED';
  dialog.showErrorBox('Dots Agent Workspace Open Source','Could not open the local workspace. Close any existing workspace first, check the local configuration and try again.\n\n'+c);
  await cleanup(1)
 });
}
