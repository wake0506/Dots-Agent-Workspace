// Node CLI transport for the fixed, independently authorized loopback RPC
// routes. Do not use fetch here: Node's fetch emits Sec-Fetch-Mode: cors, which
// the scoped bridge correctly treats as browser-shaped and denies. No header
// suppression on a renderer request and no change to server authorization.
import http from 'node:http';
const limit=2_100_000;
export function localRpc({port,route,token,packet,timeoutMs=30_000}){
 if(!Number.isInteger(port)||port<1024||port>65535||!['/bridge','/mcp','/health-import'].includes(route)||typeof token!=='string'||! /^[a-f0-9]{64}$/.test(token)||!Number.isInteger(timeoutMs)||timeoutMs<1||timeoutMs>60_000)throw Error('LOCAL_RPC_ARGUMENTS_INVALID');
 const body=Buffer.from(JSON.stringify(packet),'utf8');
 if(!body.length||body.length>limit)throw Error('LOCAL_RPC_REQUEST_SIZE');
 return new Promise((resolve,reject)=>{
  let done=false,timer;
  const finish=(error,value)=>{if(done)return;done=true;clearTimeout(timer);if(error)reject(error);else resolve(value)};
  const req=http.request({host:'127.0.0.1',port,path:route,method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json','content-length':body.length},agent:false},res=>{
   let size=0;const chunks=[];
   res.on('data',b=>{size+=b.length;if(size>limit){finish(Error('LOCAL_RPC_RESPONSE_SIZE'));res.destroy();return}chunks.push(b)});
   res.once('error',()=>finish(Error('LOCAL_RPC_TRANSPORT_FAILED')));
   res.once('aborted',()=>finish(Error('LOCAL_RPC_TRANSPORT_FAILED')));
   res.once('end',()=>{if(done)return;let value;try{value=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{finish(Error('LOCAL_RPC_RESPONSE_INVALID'));return}const status=res.statusCode;finish(null,{status,ok:status>=200&&status<300,value})});
  });
  req.once('error',()=>finish(Error('LOCAL_RPC_TRANSPORT_FAILED')));
  timer=setTimeout(()=>{finish(Error('LOCAL_RPC_TIMEOUT'));req.destroy()},timeoutMs);
  req.end(body)
 });
}
