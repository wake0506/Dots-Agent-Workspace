# Optional fresh-workspace preparation for the verified public portable package.
# Explicit owner consent only; never open/read/overwrite an existing config.
param(
  [switch]$ConfirmFresh,
  [string]$DisplayName='Local user',
  [string]$WorkspaceName='My workspace',
  [string]$Port='4173'
)
$ErrorActionPreference='Stop'
$ownTemp=$null
function Fail([string]$Code){throw [InvalidOperationException]::new($Code)}
function OrdinaryFile([string]$Path){
  $item=Get-Item -LiteralPath $Path -Force
  if($item.PSIsContainer -or ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)){Fail 'PACKAGE_FILE_INVALID'}
  return $item
}
function OrdinaryDirectory([string]$Path){
  $item=Get-Item -LiteralPath $Path -Force
  if(!$item.PSIsContainer -or ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)){Fail 'WORKSPACE_DIRECTORY_INVALID'}
}
function LocalHex([int]$Length){
  $b=New-Object byte[] $Length
  $rng=[Security.Cryptography.RandomNumberGenerator]::Create()
  try{$rng.GetBytes($b)}finally{$rng.Dispose()}
  return ([BitConverter]::ToString($b)).Replace('-','').ToLowerInvariant()
}
function CheckMember([Object]$Manifest,[string]$Relative,[string]$Path){
  $file=OrdinaryFile $Path
  $member=@($Manifest.appMembers | Where-Object {$_.path -ceq $Relative})
  if($member.Count -ne 1 -or $member[0].sha256 -cnotmatch '^[a-f0-9]{64}$'){Fail 'PACKAGE_MANIFEST_INVALID'}
  if($file.Length -lt 1 -or $file.Length -gt 16MB){Fail 'PACKAGE_MEMBER_HASH_HOLD'}
  # Built-in .NET works in native Windows PowerShell 5.1 even when the
  # optional file-hash cmdlet is unavailable. Open exact literal file,
  # block concurrent writers during hashing, release both resources.
  $read=[IO.File]::Open($file.FullName,[IO.FileMode]::Open,[IO.FileAccess]::Read,[IO.FileShare]::Read)
  $sha=$null
  try{
    if($read.Length -ne $file.Length){Fail 'PACKAGE_MEMBER_HASH_HOLD'}
    $sha=[Security.Cryptography.SHA256]::Create()
    $actual=([BitConverter]::ToString($sha.ComputeHash($read))).Replace('-','').ToLowerInvariant()
  }finally{if($sha){$sha.Dispose()};$read.Dispose()}
  if($actual -cne $member[0].sha256){Fail 'PACKAGE_MEMBER_HASH_HOLD'}
}
try{
  if(!$ConfirmFresh){Fail 'FRESH_WORKSPACE_APPROVAL_REQUIRED'}
  $nativeArch=if($env:PROCESSOR_ARCHITEW6432){$env:PROCESSOR_ARCHITEW6432}else{$env:PROCESSOR_ARCHITECTURE}
  if([Environment]::OSVersion.Platform -ne [PlatformID]::Win32NT -or ![Environment]::Is64BitOperatingSystem -or $nativeArch -ine 'AMD64'){Fail 'WINDOWS_X64_REQUIRED'}
  foreach($value in @($DisplayName,$WorkspaceName)){if(!$value.Trim() -or $value.Trim().Length -gt 100 -or $value -match '[\x00-\x1f\x7f]'){Fail 'WORKSPACE_LABEL_INVALID'}}
  if($Port -cnotmatch '^\d{4,5}$' -or [int]$Port -lt 1024 -or [int]$Port -gt 65535){Fail 'WORKSPACE_PORT_INVALID'}
  # This helper trusts a previously hash-verified release ZIP; also require the
  # exact source/template/helper members pinned by its package manifest.
  $package=Join-Path $PSScriptRoot 'PACKAGING-MANIFEST.json'
  $manifestItem=OrdinaryFile $package
  if($manifestItem.Length -gt 1048576){Fail 'PACKAGE_MANIFEST_INVALID'}
  $manifest=Get-Content -LiteralPath $manifestItem.FullName -Raw -Encoding UTF8 | ConvertFrom-Json
  if($manifest.schema -cne 'daw.public.release.win-x64.v1' -or $manifest.upstreamGuiPeSubsystem -ne 2 -or !$manifest.officialRuntimeSha256){Fail 'PACKAGE_MANIFEST_INVALID'}
  $null=OrdinaryFile (Join-Path $PSScriptRoot 'Dots Agent Workspace.exe')
  $appDir=Join-Path $PSScriptRoot 'resources\app'
  $template=Join-Path $appDir 'local\config.example.json'
  $appPackage=Join-Path $appDir 'package.json'
  CheckMember $manifest 'local/config.example.json' $template
  CheckMember $manifest 'package.json' $appPackage
  CheckMember $manifest 'desktop/prepare-workspace.ps1' $PSCommandPath
  $info=Get-Content -LiteralPath $appPackage -Raw -Encoding UTF8 | ConvertFrom-Json
  if($info.name -cne 'dots-agent-workspace' -or $info.version -cne '2.0.0'){Fail 'PACKAGE_VERSION_HOLD'}
  if(!$env:LOCALAPPDATA -or $env:LOCALAPPDATA -notmatch '^[A-Za-z]:\\'){Fail 'LOCAL_APPDATA_REQUIRED'}
  $appData=[IO.Path]::GetFullPath($env:LOCALAPPDATA)
  OrdinaryDirectory $appData
  $base=Join-Path $appData 'DotsAgentWorkspace'
  $workspace=Join-Path $base 'workspace'
  $target=Join-Path $workspace 'config.json'
  # Local app data remains separate from the application folder, and the
  # existing config is never opened. Reparse points cannot redirect writes.
  foreach($folder in @($base,$workspace)){
    if(Test-Path -LiteralPath $folder){OrdinaryDirectory $folder}
  }
  if(Test-Path -LiteralPath $target){
    $null=OrdinaryFile $target
    Write-Output 'EXISTING_WORKSPACE_UNCHANGED'
    exit 0
  }
  # Refuse an occupied port instead of terminating another service.
  $listener=[Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,[int]$Port)
  try{$listener.Start()}catch{Fail 'WORKSPACE_PORT_IN_USE'}finally{$listener.Stop()}
  $config=Get-Content -LiteralPath $template -Raw -Encoding UTF8 | ConvertFrom-Json
  $config.displayName=$DisplayName.Trim()
  $config.workspaceName=$WorkspaceName.Trim()
  $config.port=[int]$Port
  $config | Add-Member -Force -NotePropertyName 'ownerId' -NotePropertyValue ('local-'+(LocalHex 12))
  $config | Add-Member -Force -NotePropertyName 'roomKey' -NotePropertyValue ('workspace-'+(LocalHex 12))
  $config | Add-Member -Force -NotePropertyName 'agentToken' -NotePropertyValue (LocalHex 32)
  $config | Add-Member -Force -NotePropertyName 'needProfileSetup' -NotePropertyValue $false
  # Match the packaged desktop's own clean-install scene selection. Only
  # bundled package data declared by the verified manifest is used.
  foreach($sceneDir in @('assets/classic','assets/demo')){
    $scene=Join-Path $appDir ($sceneDir+'/scene-manifest.json')
    if(Test-Path -LiteralPath $scene){
      CheckMember $manifest ($sceneDir+'/scene-manifest.json') $scene
      $config.assetDirectory=$sceneDir
      $config.sceneManifest=$sceneDir+'/scene-manifest.json'
      break
    }
  }
  $null=[IO.Directory]::CreateDirectory($base)
  OrdinaryDirectory $base
  $null=[IO.Directory]::CreateDirectory($workspace)
  OrdinaryDirectory $workspace
  $ownTemp=Join-Path $workspace ('local-init-'+(LocalHex 12)+'.tmp')
  $bytes=[Text.UTF8Encoding]::new($false).GetBytes(($config | ConvertTo-Json -Depth 30)+"`n")
  $stream=[IO.File]::Open($ownTemp,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write,[IO.FileShare]::None)
  try{$stream.Write($bytes,0,$bytes.Length);$stream.Flush()}finally{$stream.Dispose()}
  # .NET Framework File.Move does not replace a preexisting target.
  [IO.File]::Move($ownTemp,$target);$ownTemp=$null
  Write-Output 'FRESH_WORKSPACE_PREPARED'
  exit 0
}catch{
  if($ownTemp -and (Test-Path -LiteralPath $ownTemp)){try{[IO.File]::Delete($ownTemp)}catch{}}
  $code=$_.Exception.Message
  if($code -cnotmatch '^(FRESH_WORKSPACE_APPROVAL_REQUIRED|WINDOWS_X64_REQUIRED|WORKSPACE_LABEL_INVALID|WORKSPACE_PORT_INVALID|PACKAGE_FILE_INVALID|WORKSPACE_DIRECTORY_INVALID|PACKAGE_MANIFEST_INVALID|PACKAGE_MEMBER_HASH_HOLD|PACKAGE_VERSION_HOLD|LOCAL_APPDATA_REQUIRED|WORKSPACE_PORT_IN_USE)$'){$code='WORKSPACE_PREPARATION_FAILED'}
  [Console]::Error.WriteLine($code)
  exit 1
}
