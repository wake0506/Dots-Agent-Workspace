// Explicit owner-approved health-only local RPC; never falls back to owner
// or bridge token and never prints credentials or automatically retries.
import {readFileSync,lstatSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {readConfig} from './config-store.mjs';
import {createHealthGrant,verifyHealthService,healthToolNames} from './health-grant.mjs';
import {localRpc} from './native-rpc.mjs';
const configPath=resolve(process.env.STARK_CONFIG||fileURLToPath(new URL('./config.json',import.meta.url)));
let grant;
try{
 const [tool,input,approval,...rest]=process.argv.slice(2);if(!healthToolNames.has(tool)||approval!=='--owner-approved'||rest.length)throw Error();
 const c=readConfig(configPath),dataDirectory=join(dirname(configPath),'data');let args={};
 if(input!=='-'){const s=lstatSync(input);if(!s.isFile()||s.isSymbolicLink()||s.size>128*1024)throw Error();args=JSON.parse(readFileSync(input,'utf8'))}
 if(['sync_health_archive_batch','sync_health_records'].includes(tool)&&input==='-')throw Error();
 const packet={jsonrpc:'2.0',id:1,method:'tools/call',params:{name:tool,arguments:args}},bytes=Buffer.from(JSON.stringify(packet),'utf8');
 grant=createHealthGrant({config:c,dataDirectory,bytes});
 await verifyHealthService({port:c.port,grant});
 const r=await localRpc({port:c.port,route:'/health-import',token:grant.token,packet});if(!r.ok||r.value?.result?.isError||!r.value?.result)throw Error();
 console.log(JSON.stringify(r.value.result));
}catch{console.error('HEALTH_OPERATION_NOT_CONFIRMED');process.exitCode=1}finally{grant?.clear()}
