/** Independently reconstructed private asset delivery. No production resources configured. */
const h = {'cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'};
const response = (v,status=200) => new Response(JSON.stringify(v),{status,headers:{...h,'content-type':'application/json;charset=utf-8'}});
function owner(req,env) {
  if(typeof env.SCENE_OWNER_USER_ID!=='string'||!env.SCENE_OWNER_USER_ID) return 503;
  const id=req.headers.get('oai-authenticated-user-id');
  return !id?401:id!==env.SCENE_OWNER_USER_ID?403:0;
}
function sameOrigin(req) {return req.headers.get('origin')===new URL(req.url).origin&&req.headers.get('sec-fetch-site')!=='cross-site';}
function identity(req,env) {
  const expected=env.SCENE_STAGE_OWNER_EMAIL;
  const email=req.headers.get('oai-authenticated-user-email'),id=req.headers.get('oai-authenticated-user-id');
  if(env.SCENE_STAGE_ENABLED!=='1')return response({error:'NOT_FOUND'},404);
  if(typeof expected!=='string'||!expected)return response({error:'OWNER_IDENTITY_NOT_CONFIGURED'},503);
  if(!id||!email)return response({error:'UNAUTHENTICATED'},401);
  if(email.toLowerCase()!==expected.toLowerCase()||id.length>250||env.SCENE_OWNER_USER_ID&&env.SCENE_OWNER_USER_ID!==id)return response({error:'FORBIDDEN'},403);
  return response({owner_site_user_id:id});
}
function key(a){return 'stark-tower/'+a.sha256+'/'+a.filename;}
function good(obj,a){return obj&&obj.size===a.bytes&&obj.customMetadata?.sha256===a.sha256;}
function etag(a){return '"'+a.sha256+'"';}
function range(header,n) {
 if(!header)return null;const m=/^bytes=(\d*)-(\d*)$/.exec(header.trim());if(!m||(!m[1]&&!m[2]))return false;
 let start,end;
 if(!m[1]){const len=Number(m[2]);if(!Number.isSafeInteger(len)||len<=0)return false;start=Math.max(0,n-len);end=n-1;}
 else{start=Number(m[1]);end=m[2]?Number(m[2]):n-1;if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=n||end<start)return false;end=Math.min(end,n-1);}
 return {start,end,length:end-start+1};
}
async function stageStatus(env,registry) {
 if(!env.BUCKET)return {ready:false,missing_binding:true,assets:[]};
 const assets=await Promise.all(registry.map(async a=>({filename:a.filename,bytes:a.bytes,sha256:a.sha256,ready:good(await env.BUCKET.head(key(a)),a)===true})));
 return {ready:assets.every(a=>a.ready),assets};
}
export async function allAssetsReady(env,registry){try{return (await stageStatus(env,registry)).ready===true;}catch{return false;}}
async function stagePage(registry) {
 const map=JSON.stringify(Object.fromEntries(registry.map(a=>[a.filename,a.bytes])));
 return new Response(`<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>STARK OFFICE 资源装载</title><style>body{font:16px system-ui;max-width:720px;padding:24px;margin:auto}pre{white-space:pre-wrap}button,input{font:inherit}</style></head><body><h1>STARK OFFICE 资源装载</h1><p>仅供已授权的站点所有者。选择本次恢复包中登记的同名场景文件；只装载已登记的新资源，不会上传其他文件。</p><input type="file" id="files" multiple><button id="upload">校验并装载</button><pre id="out" aria-live="polite"></pre><script>const sizes=${map};const out=document.getElementById('out');const line=t=>{out.textContent+=t+'\\n'};document.getElementById('upload').onclick=async()=>{out.textContent='';for(const f of document.getElementById('files').files){if(!Object.hasOwn(sizes,f.name)||sizes[f.name]!==f.size){line(f.name+'：不是批准的资源');continue}try{const r=await fetch('/api/scene/stage/'+encodeURIComponent(f.name),{method:'PUT',headers:{'Content-Type':'application/octet-stream'},body:f});line(f.name+'：'+(r.ok?'已验证':('失败 '+r.status)));}catch(e){line(f.name+'：上传失败')}}const r=await fetch('/api/scene/stage/status');const j=await r.json();line(j.ready?'全部资源就绪，待正式启用':'资源尚未齐备');};</script></body></html>`,{headers:{...h,'content-type':'text/html;charset=utf-8','content-security-policy':"default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline';connect-src 'self';frame-ancestors 'none'"}});
}
async function boundedBody(req,n) {
 const header=req.headers.get('content-length');if(header!==null&&Number(header)!==n)return null;
 if(!req.body)return null;
 const reader=req.body.getReader(),buf=new Uint8Array(n);let pos=0;
 try{for(;;){const {value,done}=await reader.read();if(done)break;if(!value||pos+value.byteLength>n){await reader.cancel();return null;}buf.set(value,pos);pos+=value.byteLength;}}
 catch{return null;}finally{reader.releaseLock();}
 return pos===n?buf:null;
}
async function stagePut(req,env,a){
 if(!sameOrigin(req))return response({error:'FORBIDDEN_ORIGIN'},403);
 if(!env.BUCKET)return response({error:'ASSETS_NOT_CONFIGURED'},503);
 if(req.headers.get('content-type')!=='application/octet-stream')return response({error:'UNSUPPORTED_TYPE'},415);
 // Even a duplicate must have exact bytes; no arbitrary upload or replacement.
 const body=await boundedBody(req,a.bytes);if(!body)return response({error:'LENGTH_MISMATCH'},413);
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',body)),x=>x.toString(16).padStart(2,'0')).join('');
 if(digest!==a.sha256)return response({error:'HASH_MISMATCH'},422);
 if(good(await env.BUCKET.head(key(a)),a))return response({ready:true,duplicate:true});
 await env.BUCKET.put(key(a),body,{httpMetadata:{contentType:a.mime},customMetadata:{sha256:a.sha256}});
 if(!good(await env.BUCKET.head(key(a)),a))return response({error:'VERIFY_FAILED'},503);
 return response({ready:true,sha256:a.sha256});
}
async function assetRead(req,env,a){
 if(!env.BUCKET)return response({error:'ASSETS_NOT_CONFIGURED'},503);
 // A cold unconditional GET can verify R2ObjectBody metadata from the same
 // response as its stream. Never alter conditional/range/HEAD semantics.
 if(env.STARK_ASSET_FAST_GET==='1'&&req.method==='GET'&&!req.headers.has('range')&&!req.headers.has('if-none-match')&&!req.headers.has('if-range')){
  const obj=await env.BUCKET.get(key(a));
  if(!good(obj,a)||!obj.body){try{await obj?.body?.cancel()}catch{}return response({error:'ASSET_UNAVAILABLE'},503);}
  return new Response(obj.body,{headers:{...h,'cache-control':'private, no-cache','content-type':a.mime,'accept-ranges':'bytes','etag':etag(a),'content-length':String(a.bytes)}});
 }
 const meta=await env.BUCKET.head(key(a));if(!good(meta,a))return response({error:'ASSET_UNAVAILABLE'},503);
 const requested=range(req.headers.get('range'),a.bytes);const headers={...h,'cache-control':'private, no-cache','content-type':a.mime,'accept-ranges':'bytes','etag':etag(a),'content-length':String(a.bytes)};
 if(requested===false){headers['content-range']='bytes */'+a.bytes;delete headers['content-length'];return new Response(null,{status:416,headers});}
 if(req.headers.get('if-none-match')===etag(a)&&!requested){delete headers['content-length'];return new Response(null,{status:304,headers});}
 let r=requested;if(r&&req.headers.has('if-range')&&req.headers.get('if-range')!==etag(a))r=null;
 if(r){headers['content-length']=String(r.length);headers['content-range']=`bytes ${r.start}-${r.end}/${a.bytes}`;}
 if(req.method==='HEAD')return new Response(null,{status:r?206:200,headers});
 const obj=await env.BUCKET.get(key(a),r?{range:{offset:r.start,length:r.length}}:undefined);
 if(!obj||!obj.body)return response({error:'ASSET_UNAVAILABLE'},503);
 return new Response(obj.body,{status:r?206:200,headers});
}
export async function sceneRoute(req,env,registry,localAssets){
 const u=new URL(req.url),p=u.pathname;
 if(p.startsWith('/api/scene/stage')){
  if(env.SCENE_STAGE_ENABLED!=='1')return response({error:'NOT_FOUND'},404);
  if(p==='/api/scene/stage/identity'&&req.method==='GET')return identity(req,env);
  const code=owner(req,env);if(code)return response({error:'ACCESS_DENIED'},code);
  try{if(p==='/api/scene/stage/status'&&req.method==='GET')return response(await stageStatus(env,registry));if(p==='/api/scene/stage'&&req.method==='GET')return stagePage(registry);const a=registry.find(a=>p==='/api/scene/stage/'+a.filename);if(a&&req.method==='PUT')return await stagePut(req,env,a);return response({error:'NOT_FOUND'},404);}catch{return response({error:'ASSET_OPERATION_FAILED'},503);}
 }
 if(!p.startsWith('/assets/'))return null;
 if(!['GET','HEAD'].includes(req.method))return response({error:'METHOD_NOT_ALLOWED'},405);
 const a=registry.find(a=>a.path===p),local=Object.hasOwn(localAssets,p)?localAssets[p]:null;
 if(!a&&!local)return response({error:'NOT_FOUND'},404);
 const code=owner(req,env);if(code)return response({error:'ACCESS_DENIED'},code);
 try{if(local)return new Response(req.method==='HEAD'?null:local.text,{headers:{...h,'content-type':local.mime,'content-length':String(new TextEncoder().encode(local.text).byteLength)}});
 return await assetRead(req,env,a);}catch{return response({error:'ASSET_OPERATION_FAILED'},503);}
}
export const stageTools=[{name:'stark_stage_identity',description:'Read the current authenticated owner’s Site-scoped identity for private resource staging. Enabled only during an approved staging deployment.',inputSchema:{type:'object',properties:{},additionalProperties:false}}];
export async function invokeStageTool(req,env,name){
 if(name!=='stark_stage_identity')return null;
 const r=identity(req,env);
 return {content:[{type:'text',text:await r.text()}],...(r.ok?{}:{isError:true})};
}
