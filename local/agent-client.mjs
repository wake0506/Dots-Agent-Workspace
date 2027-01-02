// Read a local tool schema or submit a confirmed event from a trusted local
// agent. This bridge does not launch agents or discover ChatGPT internals.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateConfig} from './provider.mjs';
import {localRpc} from './native-rpc.mjs';
import {verifyLocalRpcService} from './rpc-service-proof.mjs';
const path=resolve(process.env.STARK_CONFIG||fileURLToPath(new URL('./config.json',import.meta.url)));
const c=validateConfig(JSON.parse(readFileSync(path,'utf8')));
const [command,tool,input]=process.argv.slice(2);
let method,params={};
if(command==='list'&&!tool)method='tools/list';
else if(command==='call'&&tool){
 method='tools/call';params={name:tool,arguments:input?JSON.parse(readFileSync(input,'utf8')):{}};
}else{console.error('Usage: npm run agent -- list | call <tool> [arguments.json]');process.exit(2)}
try{await verifyLocalRpcService({port:c.port,route:'/mcp',token:c.agentToken})}catch{console.error('LOCAL_RPC_SERVICE_UNVERIFIED');process.exit(1)}
const response=await localRpc({port:c.port,route:'/mcp',token:c.agentToken,packet:{jsonrpc:'2.0',id:1,method,params}});
const result=response.value;
if(!response.ok||result.error||result.result?.isError){console.error(JSON.stringify(result,null,2));process.exitCode=1}else console.log(JSON.stringify(result.result,null,2));
