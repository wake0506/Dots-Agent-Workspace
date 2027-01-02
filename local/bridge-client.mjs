import {decodeToken} from './bridge-secret.mjs';
import {localRpc} from './native-rpc.mjs';
import {verifyLocalRpcService} from './rpc-service-proof.mjs';
// Independently scoped local bridge client: never loads the full owner MCP token.
import {readFileSync,lstatSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const config=resolve(process.env.STARK_CONFIG||fileURLToPath(new URL('./config.json',import.meta.url)));
const file=resolve(process.env.DAW_BRIDGE_CONFIG||join(dirname(config),'data','bridge-access.json'));
try {
 const st=lstatSync(file);if(!st.isFile()||st.isSymbolicLink()||st.size>4096)throw Error();
 const c=JSON.parse(readFileSync(file,'utf8')),token=decodeToken(c,file);if(c.schema!=='daw.bridge-access.v2'||!Number.isInteger(c.port)||c.port<1024||c.port>65535||!token)throw Error();
 const [command,tool,input,...rest]=process.argv.slice(2);let method,params={};
 if(command==='list'&&!tool)method='tools/list';
 else if(command==='call'&&tool&&!rest.length){method='tools/call';params={name:tool,arguments:input?JSON.parse(readFileSync(input,'utf8')):{}}}
 else throw Error();
 await verifyLocalRpcService({port:c.port,route:'/bridge',token});
 const r=await localRpc({port:c.port,route:'/bridge',token,packet:{jsonrpc:'2.0',id:1,method,params}});
 const reply=r.value;if(!r.ok||reply.error||reply.result?.isError){console.error(JSON.stringify(reply));process.exitCode=1}else console.log(JSON.stringify(reply.result,null,2))
}catch{console.error('LOCAL_SCOPED_BRIDGE_UNAVAILABLE');process.exitCode=1}
