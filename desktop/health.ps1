# Separate, one-operation, owner-approved health client. No ordinary owner or
# paired bridge token is used, no account action, and no automatic retry.
param([Parameter(Mandatory=$true)][ValidateSet('sync_health_archive_batch','read_health_archive_revision','sync_health_records','read_role_health')][string]$Tool,[string]$ArgumentsFile,[string]$ConfigPath,[switch]$OwnerApproved)
$ErrorActionPreference='Stop';$grantPath=$null;$rng=$null;$sha=$null
try {
 if(!$OwnerApproved){throw 'OWNER_APPROVAL_REQUIRED'}
 if(!$ConfigPath){$ConfigPath=Join-Path $env:LOCALAPPDATA 'DotsAgentWorkspaceOpenSource\workspace\config.json'}
 $p=Get-Item -LiteralPath $ConfigPath
 if($p.PSIsContainer -or ($p.Attributes -band [IO.FileAttributes]::ReparsePoint) -or $p.Length -gt 1MB){throw 'LOCAL_CONFIG_INVALID'}
 $c=Get-Content -LiteralPath $p.FullName -Raw -Encoding UTF8|ConvertFrom-Json
 if($c.ownerId -cnotmatch '^[A-Za-z0-9_-]{1,100}$' -or $c.roomKey -cnotmatch '^[A-Za-z0-9_-]{1,100}$' -or $c.port -lt 1024 -or $c.port -gt 65535){throw 'LOCAL_CONFIG_INVALID'}
 $arguments=@{}
 if($ArgumentsFile){$a=Get-Item -LiteralPath $ArgumentsFile;if($a.PSIsContainer -or ($a.Attributes -band [IO.FileAttributes]::ReparsePoint) -or $a.Length -gt 128KB){throw 'HEALTH_INPUT_INVALID'};$arguments=Get-Content -LiteralPath $a.FullName -Raw -Encoding UTF8|ConvertFrom-Json}
 elseif($Tool -eq 'sync_health_archive_batch' -or $Tool -eq 'sync_health_records'){throw 'HEALTH_INPUT_REQUIRED'}
 $utf8=New-Object Text.UTF8Encoding($false)
 $body=@{jsonrpc='2.0';id=1;method='tools/call';params=@{name=$Tool;arguments=$arguments}}|ConvertTo-Json -Depth 60 -Compress
 $bytes=$utf8.GetBytes($body);if($bytes.Length -gt 128KB){throw 'HEALTH_INPUT_INVALID'}
 $data=Join-Path (Split-Path $p.FullName) 'data';$d=Get-Item -LiteralPath $data;if(!$d.PSIsContainer -or ($d.Attributes -band [IO.FileAttributes]::ReparsePoint)){throw 'HEALTH_DATA_INVALID'}
 $grantDir=Join-Path $d.FullName '.health-grants';[void][IO.Directory]::CreateDirectory($grantDir);$g=Get-Item -LiteralPath $grantDir -Force;if(!$g.PSIsContainer -or ($g.Attributes -band [IO.FileAttributes]::ReparsePoint)){throw 'HEALTH_GRANT_INVALID'}
 $rng=[Security.Cryptography.RandomNumberGenerator]::Create();$random=New-Object byte[] 32;$rng.GetBytes($random);$token=([BitConverter]::ToString($random)).Replace('-','').ToLowerInvariant();$proofBytes=New-Object byte[] 32;$rng.GetBytes($proofBytes);$proofKey=([BitConverter]::ToString($proofBytes)).Replace('-','').ToLowerInvariant();$sha=[Security.Cryptography.SHA256]::Create()
 function Hash([byte[]]$b){return ([BitConverter]::ToString($sha.ComputeHash($b))).Replace('-','').ToLowerInvariant()}
 $scope=Hash ($utf8.GetBytes($c.ownerId+[char]0+$c.roomKey+[char]0+'health-import-v1'))
 $issued=[DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds();Add-Type -AssemblyName System.Security;$protectedProof=[Security.Cryptography.ProtectedData]::Protect([Text.Encoding]::ASCII.GetBytes($proofKey),$null,[Security.Cryptography.DataProtectionScope]::CurrentUser);$proofRecord=@{encryption='windows-dpapi';protectedToken=[Convert]::ToBase64String($protectedProof)};$record=@{version=1;scope=$scope;port=[int]$c.port;bodySha256=(Hash $bytes);proofSecret=$proofRecord;issuedAt=$issued;expiresAt=$issued+300000}|ConvertTo-Json -Compress
 $grantId=Hash ($utf8.GetBytes($token));$grantPath=Join-Path $grantDir ($grantId+'.json');$stream=[IO.File]::Open($grantPath,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write,[IO.FileShare]::None)
 try{$raw=$utf8.GetBytes($record);$stream.Write($raw,0,$raw.Length);$stream.Flush()}finally{$stream.Dispose()}
 $nonceBytes=New-Object byte[] 32;$rng.GetBytes($nonceBytes);$nonce=([BitConverter]::ToString($nonceBytes)).Replace('-','').ToLowerInvariant()
 $preflight=$utf8.GetBytes((@{grantId=$grantId;nonce=$nonce}|ConvertTo-Json -Compress))
 $proofReply=Invoke-RestMethod -Uri ('http://127.0.0.1:{0}/health-import/verify' -f [int]$c.port) -Method Post -ContentType 'application/json; charset=utf-8' -Body $preflight -TimeoutSec 5 -MaximumRedirection 0
 $hmac=New-Object Security.Cryptography.HMACSHA256;try{$hmac.Key=$proofBytes;$wanted=([BitConverter]::ToString($hmac.ComputeHash($utf8.GetBytes('daw-health-proof-v1'+[char]0+$grantId+[char]0+$nonce)))).Replace('-','').ToLowerInvariant()}finally{$hmac.Dispose()}
 if($proofReply.proof -cnotmatch '^[a-f0-9]{64}$' -or $proofReply.proof -cne $wanted){throw 'HEALTH_SERVICE_UNVERIFIED'}
 $r=Invoke-RestMethod -Uri ('http://127.0.0.1:{0}/health-import' -f [int]$c.port) -Method Post -Headers @{Authorization=('Bearer '+$token)} -ContentType 'application/json; charset=utf-8' -Body $bytes -TimeoutSec 30 -MaximumRedirection 0
 if($r.error -or !$r.result -or $r.result.isError){throw 'HEALTH_OPERATION_NOT_CONFIRMED'}
 $r.result|ConvertTo-Json -Depth 60
}catch{Write-Error 'HEALTH_OPERATION_NOT_CONFIRMED';exit 1}finally{if($grantPath -and (Test-Path -LiteralPath $grantPath)){Remove-Item -LiteralPath $grantPath -Force -ErrorAction SilentlyContinue};if($rng){$rng.Dispose()};if($sha){$sha.Dispose()}}
