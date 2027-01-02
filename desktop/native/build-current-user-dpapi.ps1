# Developer-only native build. No package/dependency installation and no
# existing user workspace changes. Use an already verified x64 MSVC Rust
# toolchain and new output directory under a coordinated build lease.
param([Parameter(Mandatory=$true)][string]$RustcPath,[Parameter(Mandatory=$true)][string]$OutputDirectory)
$ErrorActionPreference='Stop'
function Hash-LiteralFile([string]$Path){
 $s=[IO.File]::OpenRead($Path);$sha=[Security.Cryptography.SHA256]::Create();try{return ([BitConverter]::ToString($sha.ComputeHash($s))).Replace('-','').ToLowerInvariant()}finally{$sha.Dispose();$s.Dispose()}
}
$rust=Get-Item -LiteralPath $RustcPath;if($rust.PSIsContainer -or ($rust.Attributes -band [IO.FileAttributes]::ReparsePoint) -or $rust.Name -ine 'rustc.exe'){throw 'VERIFIED_RUSTC_REQUIRED'}
$source=Join-Path $PSScriptRoot 'current-user-dpapi.rs';if(!(Test-Path -LiteralPath $source -PathType Leaf)){throw 'SOURCE_MISSING'}
if(Test-Path -LiteralPath $OutputDirectory){throw 'OUTPUT_MUST_BE_NEW'}
$dest=[IO.Directory]::CreateDirectory($OutputDirectory).FullName
$version=& $rust.FullName --version --verbose;if($LASTEXITCODE -ne 0){throw 'RUST_VERSION_HOLD'}
$out=Join-Path $dest 'daw_dpapi.dll';& $rust.FullName --edition=2021 --crate-name daw_dpapi --crate-type cdylib --target x86_64-pc-windows-msvc -C opt-level=2 -C panic=abort -C debuginfo=0 -C target-feature=+crt-static --remap-path-prefix "$PSScriptRoot=desktop/native" -o $out $source
if($LASTEXITCODE -ne 0 -or !(Test-Path -LiteralPath $out -PathType Leaf)){throw 'NATIVE_BUILD_HOLD'}
$binary=Join-Path $dest 'current-user-dpapi-win32-x64.node';[IO.File]::Move($out,$binary)
# Read PE header locally, no executable launch, verify GUI-independent DLL.
$b=[IO.File]::ReadAllBytes($binary);if($b.Length -lt 256){throw 'PE_INVALID'};$o=[BitConverter]::ToInt32($b,60)
if($o -lt 64 -or $o+24 -gt $b.Length -or [BitConverter]::ToUInt32($b,$o) -ne 0x4550 -or [BitConverter]::ToUInt16($b,$o+4) -ne 0x8664 -or ([BitConverter]::ToUInt16($b,$o+22) -band 0x2000) -eq 0){throw 'WIN_X64_DLL_REQUIRED'}
$record=[ordered]@{schema='daw.dpapi-native.build.v1';target='x86_64-pc-windows-msvc';nodeApi=8;sourceSha256=(Hash-LiteralFile $source);binarySha256=(Hash-LiteralFile $binary);binaryBytes=$b.Length;rustcVersion=($version -join "`n");buildScriptSha256=(Hash-LiteralFile $PSCommandPath);crtStatic=$true;directDpapiCurrentUser=$true;nativeLoadVerified=$false;psInteropVerified=$false}
[IO.File]::WriteAllText((Join-Path $dest 'BUILD-RECEIPT.json'),($record|ConvertTo-Json -Depth 8),(New-Object Text.UTF8Encoding($false)))
$record|ConvertTo-Json -Depth 8
