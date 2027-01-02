import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {readConfig} from './config-store.mjs';
const run=promisify(execFile),setup=fileURLToPath(new URL('./setup.mjs',import.meta.url));
test('noninteractive source bootstrap creates only fresh local identity, validates port and never prints credentials or overwrites',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'daw-bootstrap-'));
 try{
  const config=path.join(dir,'独立 工作区','config.json'),env={...process.env,STARK_CONFIG:config,STARK_DISPLAY_NAME:'Local tester',STARK_WORKSPACE_NAME:'New workspace',STARK_PORT:'42319'};
  const first=await run(process.execPath,[setup],{env});const before=fs.readFileSync(config),c=readConfig(config);
  assert.equal(c.displayName,'Local tester');assert.equal(c.workspaceName,'New workspace');assert.equal(c.port,42319);
  assert.match(c.ownerId,/^local-[a-f0-9]{24}$/);assert.match(c.roomKey,/^workspace-[a-f0-9]{24}$/);assert.match(c.agentToken,/^[a-f0-9]{64}$/);
  assert.ok(!first.stdout.includes(c.ownerId)&&!first.stdout.includes(c.roomKey)&&!first.stdout.includes(c.agentToken));
  if(process.platform!=='win32'){assert.equal(fs.statSync(config).mode&0o077,0);assert.equal(fs.statSync(path.dirname(config)).mode&0o077,0)}
  await run(process.execPath,[setup],{env:{...env,STARK_PORT:'42320',STARK_DISPLAY_NAME:'Different'}});assert.deepEqual(fs.readFileSync(config),before);
  const second=path.join(dir,'different','config.json');await run(process.execPath,[setup],{env:{...env,STARK_CONFIG:second}});assert.notEqual(readConfig(second).agentToken,c.agentToken);
  for(const invalid of ['65536','abc','0','1023','4173.1']){
   const bad=path.join(dir,'invalid','config.json');await assert.rejects(run(process.execPath,[setup],{env:{...env,STARK_CONFIG:bad,STARK_PORT:invalid}}));assert.ok(!fs.existsSync(bad));
  }
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});
test('Windows preparation helper contract: explicit new-only scope, fixed package hashes, no external actions; real PowerShell test separate',()=>{
 const s=fs.readFileSync(new URL('../desktop/prepare-workspace.ps1',import.meta.url),'utf8'),pack=fs.readFileSync(new URL('../desktop/pack-win.py',import.meta.url),'utf8');
 assert.match(s,/\[switch\]\$ConfirmFresh/);assert.match(s,/FRESH_WORKSPACE_APPROVAL_REQUIRED/);assert.match(s,/EXISTING_WORKSPACE_UNCHANGED/);
 assert.match(s,/FileMode\]::CreateNew/);assert.match(s,/\[IO\.File\]::Move\(\$ownTemp,\$target\)/);assert.match(s,/LOCALAPPDATA/);assert.match(s,/ReparsePoint/);
 assert.match(s,/CheckMember \$manifest 'local\/config\.example\.json'/);assert.match(s,/CheckMember \$manifest 'desktop\/prepare-workspace\.ps1'/);assert.match(s,/PACKAGE_MEMBER_HASH_HOLD/);
 assert.match(s,/\[Security.Cryptography.SHA256\]::Create\(\)/);assert.match(s,/ComputeHash\(\$read\)/);assert.match(s,/\$read\.Dispose\(\)/);assert.doesNotMatch(s,/Get-FileHash/);
 assert.match(s,/RandomNumberGenerator/);assert.match(s,/WORKSPACE_PORT_IN_USE/);
 assert.doesNotMatch(s,/Invoke-WebRequest|Invoke-RestMethod|Start-Process|ExecutionPolicy|Remove-Item.*config\.json/i);
 assert.doesNotMatch(s,/Write-Output[^\n]*(\$config|\$bytes|\$target|\$.*Token)/);
 assert.match(pack,/copy2\(app\/"desktop"\/"prepare-workspace\.ps1",target\/"prepare-workspace\.ps1"\)/);
});
