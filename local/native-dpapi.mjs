// Windows packaged main process only. Strict fixed native artifact provenance;
// no user-controlled module path, renderer API, spawned child or weak fallback.
// The private compiled addon accepts bounded byte views approved by the pinned
// native ABI. This public-to-app credential boundary is stricter: only a real
// Node Buffer from the trusted main process is accepted, never a renderer API.
import {Buffer} from 'node:buffer';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {lstatSync,readFileSync,realpathSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
import {nativeDpapiPin as pin} from './native-dpapi-pin.mjs';
const require=createRequire(import.meta.url);
const MAX_INPUT=1024*1024,MAX_OUTPUT=MAX_INPUT+64*1024;
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const hash=b=>createHash('sha256').update(b).digest('hex');
const fixedError=()=>Error('NATIVE_DPAPI_CREDENTIAL_HOLD');
export const usesPackagedWindowsDpapi=()=>process.platform==='win32'&&typeof process.versions.electron==='string';
let adapter;
// Fixed app-local bundle. Not a trust mechanism against arbitrary same-OS-user
// tampering with the whole application: the independently verified archive SHA
// is the release trust anchor. Refuse missing/incorrect file or build pin.
function getAdapter(){
 if(adapter)return adapter;
 if(!usesPackagedWindowsDpapi()||process.arch!==pin.arch||process.platform!==pin.platform||process.versions.electron!==pin.electron||(!Number.isSafeInteger(Number(process.versions.napi))||Number(process.versions.napi)<pin.nodeApi)||!hex(pin.sourceSha256)||!hex(pin.binarySha256))throw fixedError();
 try{
  const dir=fileURLToPath(new URL('../desktop/native/',import.meta.url)),f=resolve(dir,'current-user-dpapi-win32-x64.node'),source=resolve(dir,'current-user-dpapi.rs');
  const d=lstatSync(dir),s=lstatSync(f),ss=lstatSync(source);if(!d.isDirectory()||d.isSymbolicLink()||!s.isFile()||s.isSymbolicLink()||s.size<512||s.size>4*1024*1024||!ss.isFile()||ss.isSymbolicLink()||ss.size>128*1024||dirname(realpathSync(f))!==realpathSync(dir)||dirname(realpathSync(source))!==realpathSync(dir))throw fixedError();
  if(hash(readFileSync(source))!==pin.sourceSha256||hash(readFileSync(f))!==pin.binarySha256)throw fixedError();
  const value=require(f);if(Object.keys(value).sort().join(',')!=='protect,unprotect'||typeof value.protect!=='function'||typeof value.unprotect!=='function')throw fixedError();
  // Detect accidental replacement during module loading as well; the trusted
  // installed app bundle remains owner-controlled and not remotely mutable.
  if(hash(readFileSync(f))!==pin.binarySha256)throw fixedError();
  adapter=Object.freeze({protect:value.protect,unprotect:value.unprotect});return adapter
 }catch{throw fixedError()}
}
export function nativeDpapi(input,protect){
 if(!Buffer.isBuffer(input)||input.length===0||typeof protect!=='boolean'||input.length>(protect?MAX_INPUT:MAX_OUTPUT))throw fixedError();
 try{const a=getAdapter(),out=(protect?a.protect:a.unprotect)(input);if(!Buffer.isBuffer(out)||!out.length||out.length>(protect?MAX_OUTPUT:MAX_INPUT))throw fixedError();return out}catch{throw fixedError()}
}
