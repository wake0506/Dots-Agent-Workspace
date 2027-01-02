// The independently scoped bridge credential is readable only by this OS user.
// POSIX uses strict owner/0700/0600. Windows uses CurrentUser DPAPI and hidden,
// fixed PowerShell commands via stdin/stdout, never credential command-line args.
import {execFileSync} from 'node:child_process';
import {usesPackagedWindowsDpapi,nativeDpapi} from './native-dpapi.mjs';
import {lstatSync} from 'node:fs';
import {join,dirname,isAbsolute} from 'node:path';
const valid=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
function dpapi(input,protect){
 if(usesPackagedWindowsDpapi()){const bytes=Buffer.from(input);try{return nativeDpapi(bytes,protect)}finally{bytes.fill(0)}}
 const root=process.env.SystemRoot||process.env.WINDIR||'C:\\Windows';
 if(!isAbsolute(root))throw Error('BRIDGE_OS_STORE_UNAVAILABLE');
 const exe=join(root,'System32','WindowsPowerShell','v1.0','powershell.exe');
 const operation=protect?'Protect':'Unprotect';
 const script=`$ErrorActionPreference='Stop';Add-Type -AssemblyName System.Security;$b=[Convert]::FromBase64String([Console]::In.ReadToEnd());$o=[Security.Cryptography.ProtectedData]::${operation}($b,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser);[Console]::Out.Write([Convert]::ToBase64String($o))`;
 const encoded=Buffer.from(script,'utf16le').toString('base64');
 return Buffer.from(execFileSync(exe,['-NoLogo','-NoProfile','-NonInteractive','-WindowStyle','Hidden','-EncodedCommand',encoded],{input:Buffer.from(input).toString('base64'),encoding:'utf8',windowsHide:true,timeout:15000,maxBuffer:65536,stdio:['pipe','pipe','ignore']}).trim(),'base64');
}
export function assertPrivateBridgeDirectory(file){
 if(process.platform==='win32')return;
 const p=lstatSync(dirname(file));
 if(!p.isDirectory()||p.isSymbolicLink()||p.uid!==process.getuid()||(p.mode&0o077))throw Error('BRIDGE_PRIVATE_DIR_REQUIRED');
}
export function encodeToken(token){
 if(token===null)return {encryption:null,token:null};
 if(!valid(token))throw Error('BRIDGE_TOKEN_INVALID');
 return process.platform==='win32'?{encryption:'windows-dpapi',protectedToken:dpapi(Buffer.from(token,'ascii'),true).toString('base64')}:{encryption:'owner-only-file',token}
}
export function decodeToken(rec,file){
 if(file){
  assertPrivateBridgeDirectory(file);const st=lstatSync(file);
  if(!st.isFile()||st.isSymbolicLink()||(process.platform!=='win32'&&(st.uid!==process.getuid()||(st.mode&0o077))))throw Error('BRIDGE_PRIVATE_FILE_REQUIRED');
 }
 let t;
 if(process.platform==='win32'){if(rec.encryption!=='windows-dpapi'||typeof rec.protectedToken!=='string'||rec.protectedToken.length>4096)return null;t=dpapi(Buffer.from(rec.protectedToken,'base64'),false).toString('ascii')}
 else {if(rec.encryption!=='owner-only-file')return null;t=rec.token}
 return valid(t)?t:null
}
