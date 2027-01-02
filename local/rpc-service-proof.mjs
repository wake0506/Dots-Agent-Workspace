// Service authentication for native CLI clients. Only the exact route and a
// fresh nonce go to the configured loopback port before token/payload. The
// genuine app demonstrates possession of the corresponding scoped key.
import {createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
import http from 'node:http';
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const validRoute=x=>x==='/mcp'||x==='/bridge';
const validPort=x=>Number.isInteger(x)&&x>=1024&&x<=65535;
export function rpcProof(token,port,route,nonce){
 if(!hex(token)||!validPort(port)||!validRoute(route)||!hex(nonce))return null;
 return createHmac('sha256',Buffer.from(token,'hex')).update('daw-local-rpc-proof-v1\0'+port+'\0'+route+'\0'+nonce).digest('hex')
}
export function localRpcChallenge({headers,bytes,port,ownerToken,bridgeProof}){
 try{
  if(['origin','sec-fetch-site','sec-fetch-mode','sec-fetch-dest','cookie','authorization'].some(k=>headers.has(k))||!Buffer.isBuffer(bytes)||bytes.length>512||!/^(?:application\/json)(?:\s*;\s*charset\s*=\s*utf-8)?$/i.test(headers.get('content-type')||''))return null;
  const q=JSON.parse(bytes.toString('utf8'));if(!q||Object.keys(q).sort().join(',')!=='nonce,route'||!validRoute(q.route)||!hex(q.nonce))return null;
  const proof=q.route==='/mcp'?rpcProof(ownerToken,port,q.route,q.nonce):bridgeProof(q.nonce);return hex(proof)?{proof}:null
 }catch{return null}
}
export async function verifyLocalRpcService({port,route,token}){
 const nonce=randomBytes(32).toString('hex'),expected=rpcProof(token,port,route,nonce);if(!expected)throw Error('LOCAL_RPC_SERVICE_UNVERIFIED');
 const bytes=Buffer.from(JSON.stringify({route,nonce}),'utf8');
 const actual=await new Promise((resolve,reject)=>{
  let done=false,timer;const finish=(e,v)=>{if(done)return;done=true;clearTimeout(timer);e?reject(Error('LOCAL_RPC_SERVICE_UNVERIFIED')):resolve(v)};
  const req=http.request({host:'127.0.0.1',port,path:'/local-rpc/verify',method:'POST',headers:{'content-type':'application/json','content-length':bytes.length},agent:false},res=>{
   if(res.statusCode!==200){res.resume();finish(true);return}let n=0,b=[];
   res.on('data',x=>{n+=x.length;if(n>512){finish(true);res.destroy();return}b.push(x)});res.once('error',()=>finish(true));res.once('aborted',()=>finish(true));res.once('end',()=>{try{const r=JSON.parse(Buffer.concat(b).toString('utf8'));if(!r||Object.keys(r).join(',')!=='proof'||!hex(r.proof))throw Error();finish(false,r.proof)}catch{finish(true)}})
  });req.once('error',()=>finish(true));timer=setTimeout(()=>{finish(true);req.destroy()},5000);req.end(bytes)
 });
 if(!timingSafeEqual(Buffer.from(actual,'hex'),Buffer.from(expected,'hex')))throw Error('LOCAL_RPC_SERVICE_UNVERIFIED');return true
}
