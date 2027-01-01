// Source and fail-closed routing checks only; actual Windows ABI, raw DPAPI,
// and PowerShell interop are separate native acceptance, never faked here.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {usesPackagedWindowsDpapi,nativeDpapi} from './native-dpapi.mjs';import {nativeDpapiPin as pin} from './native-dpapi-pin.mjs';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
test('unbuilt or non-Electron native crypto fails closed and no external path or weak fallback',()=>{
 if(!usesPackagedWindowsDpapi()||!pin.binarySha256)assert.throws(()=>nativeDpapi(Buffer.from('synthetic'),true),/NATIVE_DPAPI_CREDENTIAL_HOLD/);
 for(const x of [null,'fixture',Buffer.alloc(0),Buffer.alloc(1048577),new Uint8Array(2)])assert.throws(()=>nativeDpapi(x,true),/NATIVE_DPAPI_CREDENTIAL_HOLD/);
 assert.throws(()=>nativeDpapi(Buffer.from('fixture'),'yes'),/NATIVE_DPAPI_CREDENTIAL_HOLD/);
 assert.equal(pin.platform,'win32');assert.equal(pin.arch,'x64');assert.equal(pin.electron,'45.8.3');assert.equal(pin.nodeApi,8);assert.ok(pin.binarySha256===null||/^[a-f0-9]{64}$/.test(pin.binarySha256));
 assert.equal(pin.sourceSha256,createHash('sha256').update(readFileSync(new URL('../desktop/native/current-user-dpapi.rs',import.meta.url))).digest('hex'));
 const m=read('local/native-dpapi.mjs');assert.match(m,/import \{Buffer\} from 'node:buffer'/);assert.match(m,/if\(!Buffer\.isBuffer\(input\)/);assert.match(m,/current-user-dpapi-win32-x64\.node/);assert.match(m,/hash\(readFileSync\(f\)\)!==pin\.binarySha256/);assert.match(m,/isSymbolicLink/);assert.doesNotMatch(m,/child_process|spawn\(|process\.env|safeStorage|ipcMain|ipcRenderer/);
});
test('all packaged Windows credential paths use exact same approved native adapter, source mode retains existing raw DPAPI',()=>{
 const b=read('local/bridge-secret.mjs'),a=read('local/openai-connector.mjs'),g=read('local/health-grant.mjs');
 assert.match(b,/function dpapi\(input,protect\)\{\s*if\(usesPackagedWindowsDpapi\(\)\)\{const bytes=Buffer.from\(input\);try\{return nativeDpapi/);assert.match(a,/async function dpapi\(input,encrypt\)\{\s*if\(usesPackagedWindowsDpapi\(\)\)\{const bytes=Buffer.from\(input\);try\{return nativeDpapi/);assert.match(b,/finally\{bytes.fill\(0\)\}/);assert.match(a,/finally\{bytes.fill\(0\)\}/);assert.match(g,/proofSecret:encodeToken/);assert.match(g,/decodeToken\(r\.proofSecret,p\)/);
 assert.match(b,/DataProtectionScope\]::CurrentUser/);assert.match(a,/DataProtectionScope\]::CurrentUser/);assert.match(read('desktop/agent.ps1'),/DataProtectionScope\]::CurrentUser/);assert.match(read('desktop/health.ps1'),/DataProtectionScope\]::CurrentUser/);
});
test('native source narrowly binds direct per-user DPAPI and standard NAPI Buffer exports; no process/network/filesystem functions',()=>{
 const src=read('desktop/native/current-user-dpapi.rs');assert.match(src,/const CRYPTPROTECT_UI_FORBIDDEN: u32 = 0x1/);assert.doesNotMatch(src,/const CRYPTPROTECT_LOCAL_MACHINE|CreateProcess|ShellExecute|LoadLibrary|std::fs|std::net|std::process|println!|eprintln!/);
 assert.match(src,/CryptProtectData\(&input,null\(\),null\(\),null_mut\(\),null_mut\(\),CRYPTPROTECT_UI_FORBIDDEN/);assert.match(src,/CryptUnprotectData\(&input,null_mut\(\),null\(\),null_mut\(\),null_mut\(\),CRYPTPROTECT_UI_FORBIDDEN/);
 assert.match(src,/write_volatile/);assert.match(src,/LocalFree/);assert.match(src,/MAX_INPUT/);assert.match(src,/napi_register_module_v1/);assert.match(src,/node_api_module_get_api_version_v1\(\)->i32\{8\}/);
 assert.match(src,/GetModuleHandleW\(null\(\)\)/);assert.match(src,/b"protect\\0"/);assert.match(src,/b"unprotect\\0"/);
 const build=read('desktop/native/build-current-user-dpapi.ps1');assert.match(build,/OUTPUT_MUST_BE_NEW/);assert.match(build,/x86_64-pc-windows-msvc/);assert.match(build,/nativeLoadVerified=\$false/);assert.doesNotMatch(build,/Invoke-WebRequest|Invoke-RestMethod|ExecutionPolicy/);
 const pack=read('desktop/pack-win.py');assert.match(pack,/NATIVE_DPAPI_ACCEPTANCE_HOLD/);assert.match(pack,/TRACKED_NATIVE_BINARY_FORBIDDEN/);assert.match(pack,/psInteropVerified/);assert.match(pack,/WIN_X64_DLL_REQUIRED/);assert.match(pack,/buildScriptSha256.*digest\(native_recipe\)/);assert.match(pack,/staticAuditProofSha256/);assert.match(pack,/crtStatic.*is not True/);
});
