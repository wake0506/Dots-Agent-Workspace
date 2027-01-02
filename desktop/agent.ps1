# Local source-compatible MCP client for the public portable Windows application.
param([ValidateSet('list','call')][string]$Action='list',[string]$Tool,[string]$ArgumentsFile,[string]$ConfigPath,[switch]$Bridge)
$ErrorActionPreference='Stop'
if(!$ConfigPath){$ConfigPath=Join-Path $env:LOCALAPPDATA 'DotsAgentWorkspaceOpenSource\workspace\config.json'}
try {
  if($Bridge){$ConfigPath=Join-Path (Split-Path $ConfigPath) 'data\bridge-access.json'}
  $p=Get-Item -LiteralPath $ConfigPath
  if($p.PSIsContainer -or ($p.Attributes -band [IO.FileAttributes]::ReparsePoint) -or $p.Length -gt 1MB){throw 'LOCAL_CONFIG_INVALID'}
  $c=Get-Content -LiteralPath $p.FullName -Raw -Encoding UTF8 | ConvertFrom-Json
  $credential=if($Bridge){if($c.schema -cne 'daw.bridge-access.v2' -or $c.encryption -cne 'windows-dpapi' -or !$c.protectedToken){throw 'BRIDGE_CONFIG_INVALID'};Add-Type -AssemblyName System.Security;[Text.Encoding]::ASCII.GetString([Security.Cryptography.ProtectedData]::Unprotect([Convert]::FromBase64String($c.protectedToken),$null,[Security.Cryptography.DataProtectionScope]::CurrentUser))}else{$c.agentToken}
  if($credential -cnotmatch '^[a-f0-9]{64}$' -or $c.port -lt 1024 -or $c.port -gt 65535){throw 'LOCAL_CONFIG_INVALID'}
  if($Action -eq 'list'){$method='tools/list';$params=@{}}
  else{
    if(!$Tool -or $Tool -notmatch '^[A-Za-z0-9_]{1,120}$'){throw 'TOOL_NAME_INVALID'}
    $method='tools/call';$arguments=@{}
    if($ArgumentsFile){$arguments=Get-Content -LiteralPath $ArgumentsFile -Raw -Encoding UTF8|ConvertFrom-Json}
    $params=@{name=$Tool;arguments=$arguments}
  }
  $body=@{jsonrpc='2.0';id=1;method=$method;params=$params}|ConvertTo-Json -Depth 60 -Compress
  $route=if($Bridge){'bridge'}else{'mcp'}
  $utf8=New-Object Text.UTF8Encoding($false);$rand=[Security.Cryptography.RandomNumberGenerator]::Create();$nonceBytes=New-Object byte[] 32;try{$rand.GetBytes($nonceBytes)}finally{$rand.Dispose()};$nonce=([BitConverter]::ToString($nonceBytes)).Replace('-','').ToLowerInvariant()
  $preflight=$utf8.GetBytes((@{route=('/'+$route);nonce=$nonce}|ConvertTo-Json -Compress))
  $proofReply=Invoke-RestMethod -Uri ('http://127.0.0.1:{0}/local-rpc/verify' -f [int]$c.port) -Method Post -ContentType 'application/json; charset=utf-8' -Body $preflight -TimeoutSec 5 -MaximumRedirection 0
  $key=New-Object byte[] 32;for($i=0;$i -lt 32;$i++){$key[$i]=[Convert]::ToByte($credential.Substring($i*2,2),16)}
  $hmac=New-Object Security.Cryptography.HMACSHA256;try{$hmac.Key=$key;$wanted=([BitConverter]::ToString($hmac.ComputeHash($utf8.GetBytes('daw-local-rpc-proof-v1'+[char]0+[string][int]$c.port+[char]0+'/'+$route+[char]0+$nonce)))).Replace('-','').ToLowerInvariant()}finally{$hmac.Dispose()}
  if($proofReply.proof -cnotmatch '^[a-f0-9]{64}$' -or $proofReply.proof -cne $wanted){throw 'LOCAL_RPC_SERVICE_UNVERIFIED'}
  $r=Invoke-RestMethod -Uri ('http://127.0.0.1:{0}/{1}' -f [int]$c.port,$route) -Method Post -Headers @{Authorization=('Bearer '+$credential)} -ContentType 'application/json' -Body ($utf8.GetBytes($body)) -TimeoutSec 30 -MaximumRedirection 0
  $r|ConvertTo-Json -Depth 60
  if($r.error -or $r.result.isError){exit 1}
}catch{Write-Error 'LOCAL_AGENT_REQUEST_FAILED';exit 1}
