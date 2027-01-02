"""Build public Windows x64 portable ZIP from the official Electron archive.
Run only in a clean public release checkout, never from a private workspace.
No credentials, local config, databases, .git, or private assets are copied.
"""
from pathlib import Path, PurePosixPath
import argparse, hashlib, json, re, shutil, struct, subprocess, zipfile
ROOT=Path(__file__).resolve().parents[1]
VERSION="45.8.3"
WIN_SHA="ecd177071a451c969516cc945187ea1c9dcd5c95804c852081e8d36a994c7600"
NEUTRAL_FILES={'assets/demo/hq-viewer.fbb1da300c630d30.js': 'fbb1da300c630d3007573ff15594d6205443c332fe33b46d5471a70db12e872c', 'assets/demo/interior.90c41c8fbab15c70.glb': '90c41c8fbab15c7020e7ef8de34e14d4a36d11b3d47d7bf2164e4974c3376df6', 'assets/demo/neutral-lite.9cbf5d8ecb91bc28.webp': '9cbf5d8ecb91bc2892c5547b84b2da3ea125f792b1113c50045beea6fb19dcb5', 'assets/demo/scene-manifest.json': '87e14ca5dabe4765736592d84ec2b9067aa176d700698432283cb6fb89948d12', 'assets/demo/surround.d3a4f16176bdea50.glb': 'd3a4f16176bdea50ea47c21b33435c9c87c56925f187e906afbb44887a43d568', 'assets/demo/window.7f6712f940b2088e.glb': '7f6712f940b2088e878af34a331db3ac45cde7bfa280f1140ad3ea52133d6449'}
RUST_NOTICE_FILES={'docs/rust-licenses/LICENSE-MIT.txt': 'b71bd43a069ca0641a9ecfe585ca7b3c53b5cc1608f8b68321168698e28b5ea1', 'docs/rust-licenses/LICENSE-APACHE.txt': '62c7a1e35f56406896d7aa7ca52d0cc0d272ac022b5d2796e7d6905db8a3636a', 'docs/rust-licenses/COPYRIGHT.txt': '172020dbfd5b53a226dfde77616190a48dcff519b0bc0e6deb91a8450782c4af', 'docs/rust-licenses/COPYRIGHT-library.html': '6ff267b906703be75054cd9148037ad347f3afa78f189108e60bd9933a0e3766'}
def digest(p):
    h=hashlib.sha256()
    with p.open("rb") as f:
        for b in iter(lambda:f.read(1024**2),b""):h.update(b)
    return h.hexdigest()
def eligible(name):
    p=PurePosixPath(name)
    if p.is_absolute() or ".." in p.parts or any(k.startswith(".") for k in p.parts):return False
    if name in NEUTRAL_FILES:return True
    if name in {"package.json","README.md","CHANGELOG.md","LICENSE","THIRD_PARTY_ASSETS.md","Three.js LICENSE.txt","AGENTS.md"}:return True
    if p.parts[0] not in {"local","worker","frontend","viewer","drizzle","desktop","docs"}:return False
    if any(k.lower() in {"data","credentials","secrets","config.json","node_modules","private","account.json","oauth.json","__pycache__"} for k in p.parts):return False
    if p.suffix.lower() in {".db",".sqlite",".sqlite3",".wal",".shm",".zip",".exe",".dll",".pem",".key",".pfx",".pyc"}:return False
    return True
def add_neutral(z,path,name):
    info=zipfile.ZipInfo(name,date_time=(1980,1,1,0,0,0))
    info.create_system=3
    info.external_attr=(0o100644)<<16
    info.compress_type=zipfile.ZIP_DEFLATED
    info.extra=b"";info.comment=b""
    with path.open("rb") as f,z.open(info,"w",force_zip64=path.stat().st_size>2**31-1) as dst:shutil.copyfileobj(f,dst,1024**2)
def zip_dir(src,out):
    with zipfile.ZipFile(out,'x',zipfile.ZIP_DEFLATED,compresslevel=6,allowZip64=True) as z:
        for f in sorted(src.rglob("*")):
            if f.is_file():add_neutral(z,f,f.relative_to(src.parent).as_posix())
def main():
    ap=argparse.ArgumentParser();ap.add_argument("electron_archive",type=Path);ap.add_argument("output",type=Path);ap.add_argument("--native-dpapi",type=Path,required=True);ap.add_argument("--native-build-receipt",type=Path,required=True)
    a=ap.parse_args();official=a.electron_archive.resolve();out=a.output.resolve()
    if official.name!="electron-v"+VERSION+"-win32-x64.zip" or digest(official)!=WIN_SHA:raise SystemExit("OFFICIAL_RUNTIME_HASH_HOLD")
    # The native binary is an explicit reviewed build artifact, never read from
    # a user-selected runtime path. Source tree carries a fixed exact hash.
    addon=a.native_dpapi.resolve();receipt=a.native_build_receipt.resolve();native_source=ROOT/"desktop/native/current-user-dpapi.rs";native_recipe=ROOT/"desktop/native/build-current-user-dpapi.ps1";pin=ROOT/"local/native-dpapi-pin.mjs"
    if not addon.is_file() or a.native_dpapi.is_symlink() or addon.name!="current-user-dpapi-win32-x64.node" or not receipt.is_file() or a.native_build_receipt.is_symlink():raise SystemExit("NATIVE_DPAPI_BUILD_REQUIRED")
    if addon.stat().st_size<512 or addon.stat().st_size>4*1024**2 or receipt.stat().st_size>64*1024:raise SystemExit("NATIVE_DPAPI_SIZE_HOLD")
    build=json.loads(receipt.read_text(encoding="utf8"));reference_receipt=ROOT/"docs/native-build-receipt.json"
    if not reference_receipt.is_file() or reference_receipt.is_symlink() or digest(reference_receipt)!=digest(receipt) or build.get("productionWrapperSha256")!=digest(ROOT/"local/native-dpapi.mjs") or build.get("productionPinSha256")!=digest(pin):raise SystemExit("NATIVE_DPAPI_PRODUCTION_PROOF_HOLD")
    ptext=pin.read_text(encoding="utf8");sp=re.search(r"sourceSha256:'([0-9a-f]{64})'",ptext);bp=re.search(r"binarySha256:'([0-9a-f]{64})'",ptext)
    if not sp or not bp or build.get("schema")!="daw.dpapi-native.build.v1" or build.get("target")!="x86_64-pc-windows-msvc" or build.get("nodeApi")!=8 or build.get("verifiedElectronVersion")!=VERSION or build.get("nativeAcceptanceChecks")!=31 or not re.fullmatch(r"[0-9a-f]{64}",str(build.get("verifiedElectronExeSha256",""))) or build.get("directDpapiCurrentUser") is not True or build.get("crtStatic") is not True or build.get("nativeLoadVerified") is not True or build.get("psInteropVerified") is not True or any(not re.fullmatch(r"[0-9a-f]{64}",str(build.get(k,""))) for k in ("buildReceiptSha256","staticAuditProofSha256","nativeLoadProofSha256","psInteropProofSha256")):raise SystemExit("NATIVE_DPAPI_ACCEPTANCE_HOLD")
    if digest(native_source)!=sp.group(1) or digest(addon)!=bp.group(1) or build.get("sourceSha256")!=sp.group(1) or build.get("binarySha256")!=bp.group(1) or build.get("binaryBytes")!=addon.stat().st_size or build.get("buildScriptSha256")!=digest(native_recipe):raise SystemExit("NATIVE_DPAPI_HASH_HOLD")
    b=addon.read_bytes();off=struct.unpack_from("<I",b,0x3c)[0]
    if b[:2]!=b"MZ" or off+24>len(b) or b[off:off+4]!=b"PE\0\0" or struct.unpack_from("<H",b,off+4)[0]!=0x8664 or struct.unpack_from("<H",b,off+22)[0]&0x2000==0:raise SystemExit("NATIVE_DPAPI_WIN_X64_DLL_REQUIRED")
    if subprocess.run(["git","diff","--quiet"],cwd=ROOT,check=False).returncode!=0:raise SystemExit("UNSTAGED_SOURCE_HOLD")
    if subprocess.run(["git","rev-parse","--verify","HEAD"],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL).returncode==0:
        if subprocess.run(["git","diff","--cached","--quiet","HEAD"],cwd=ROOT,check=False).returncode!=0:raise SystemExit("CHANGED_TRACKED_SOURCE_HOLD")
    if subprocess.check_output(["git","ls-files","-z","--others","--exclude-standard"],cwd=ROOT):raise SystemExit("UNTRACKED_SOURCE_HOLD")
    names=subprocess.check_output(["git","ls-files","-z","--cached"],cwd=ROOT).decode().split("\0")
    if {n for n in names if n.startswith("assets/")}!=set(NEUTRAL_FILES):raise SystemExit("NEUTRAL_ONLY_ASSET_SCOPE_HOLD")
    if any(p.is_file() and p.relative_to(ROOT).as_posix() not in NEUTRAL_FILES for p in (ROOT/"assets").rglob("*")):raise SystemExit("NEUTRAL_ONLY_UNTRACKED_ASSET_HOLD")
    for name,sha in NEUTRAL_FILES.items():
        f=ROOT/name
        if not f.is_file() or f.is_symlink() or digest(f)!=sha:raise SystemExit("NEUTRAL_DATA_HASH_HOLD: "+name)
    if out.exists():raise SystemExit("OUTPUT_MUST_BE_NEW")
    out.mkdir(parents=True)
    target=out/"Dots-Agent-Workspace-Open-Source-1.0-Windows-x64"
    target.mkdir()
    with zipfile.ZipFile(official) as z:
        for info in z.infolist():
            p=PurePosixPath(info.filename)
            if p.is_absolute() or ".." in p.parts or "\\" in info.filename or (info.external_attr>>16)&0o170000==0o120000:raise SystemExit("UNSAFE_RUNTIME_PATH")
            if p.as_posix()=="resources/default_app.asar":continue
            z.extract(info,target)
    exe=target/"electron.exe"
    if digest(exe)!=build["verifiedElectronExeSha256"]:raise SystemExit("NATIVE_DPAPI_RUNTIME_ACCEPTANCE_HOLD")
    b=exe.open("rb").read(1024);off=struct.unpack_from("<I",b,0x3c)[0]
    if b[off:off+4]!=b"PE\0\0" or struct.unpack_from("<H",b,off+4)[0]!=0x8664 or struct.unpack_from("<H",b,off+24+68)[0]!=2:raise SystemExit("WIN_X64_GUI_PE_REQUIRED")
    exe.rename(target/"Dots Agent Workspace.exe")
    if not (target/"LICENSE").is_file() or not (target/"LICENSES.chromium.html").is_file():raise SystemExit("RUNTIME_LICENSE_MISSING")
    app=target/"resources"/"app";app.mkdir(parents=True)
    files=[]
    for name in sorted(set(filter(None,names))):
        if not eligible(name) or name.endswith('.test.mjs'):continue
        if PurePosixPath(name).suffix.lower()==".node":raise SystemExit("TRACKED_NATIVE_BINARY_FORBIDDEN")
        p=ROOT/name
        if not p.is_file() or p.is_symlink():raise SystemExit("SOURCE_FILE_HOLD: "+name)
        if name in NEUTRAL_FILES and digest(p)!=NEUTRAL_FILES[name]:raise SystemExit("NEUTRAL_DATA_HASH_HOLD: "+name)
        if name in RUST_NOTICE_FILES and digest(p)!=RUST_NOTICE_FILES[name]:raise SystemExit("RUST_NOTICE_HASH_HOLD: "+name)
        dest=app/name;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,dest)
        files.append({"path":name,"sha256":digest(dest)})
    required={"desktop/main.cjs","desktop/preload.cjs","desktop/native/current-user-dpapi.rs","desktop/native/build-current-user-dpapi.ps1","local/native-dpapi.mjs","local/native-dpapi-pin.mjs","desktop/prepare-workspace.ps1","desktop/health.ps1","local/health-grant.mjs","local/health-client.mjs","local/rpc-service-proof.mjs","local/tva-graph.mjs","local/agent-requests.mjs","local/request-reviews.mjs","local/role-preferences.mjs","worker/health-archive-store.js","frontend/health-archive/index.html","drizzle/0017_local_health_grant_uses.sql","local/server.mjs","local/session.mjs","local/config.example.json","local/openai-connector.mjs","local/ai-chat.mjs","frontend/v2-desktop.js","frontend/v2-ai-chat.js","package.json"}
    if not (required|set(NEUTRAL_FILES)|set(RUST_NOTICE_FILES)|{"docs/rust-licenses/README.md","docs/native-build-receipt.json"}).issubset({x["path"] for x in files}):raise SystemExit("PUBLIC_APP_MEMBERS_MISSING")
    native_target=app/"desktop/native/current-user-dpapi-win32-x64.node";shutil.copyfile(addon,native_target)
    files.append({"path":native_target.relative_to(app).as_posix(),"sha256":digest(native_target)})
    subprocess.run(["node","--input-type=module","-e","import {loadScenePack} from './local/scene-pack.mjs';const p=loadScenePack('assets/demo/scene-manifest.json','assets/demo');if(!p.ready||p.registry.length!==5||JSON.parse(p.manifestText).scope!=='neutral-original-example')throw Error('NEUTRAL_SCENE_HOLD');"],check=True,cwd=app)
    # App-local helper for users who do not already have Node on Windows.
    shutil.copy2(app/"desktop"/"agent.ps1",target/"agent.ps1")
    shutil.copy2(app/"desktop"/"prepare-workspace.ps1",target/"prepare-workspace.ps1")
    shutil.copy2(app/"desktop"/"health.ps1",target/"health.ps1")
    shutil.copy2(app/"docs"/"DESKTOP.md",target/"START-HERE.md")
    report={"schema":"daw.public.release.win-x64.v1","sourceBase":"6642f1107bcfce2dc62a7ffa57f491c03d52d144","scenePolicy":"neutral-original-only","releaseVariant":"open-source","productVersion":"1.0.0","releaseTag":"open-source-v1.0.0","publicationVerified":False,"electron":VERSION,"officialRuntimeSha256":WIN_SHA,"officialSource":"https://github.com/electron/electron/releases/tag/v"+VERSION,"upstreamGuiPeSubsystem":2,"appMembers":files,"preservedThirdPartyLicenses":["LICENSE","LICENSES.chromium.html",*("resources/app/"+name for name in sorted(RUST_NOTICE_FILES))],"runtimeRepackagedUnsigned":True,"nativeDpapi":{"sourceSha256":sp.group(1),"binarySha256":bp.group(1),"binaryBytes":addon.stat().st_size,"target":"x86_64-pc-windows-msvc","nodeApi":8,"actualLoadVerified":True,"actualRawCurrentUserInteropVerified":True,"rustcVersion":build.get("rustcVersion"),"buildScriptSha256":build["buildScriptSha256"],"acceptedBuildReceiptSha256":digest(receipt),"productionWrapperSha256":build["productionWrapperSha256"],"productionPinSha256":build["productionPinSha256"],"nativeAcceptanceChecks":build["nativeAcceptanceChecks"],"crtStatic":True,"staticAuditProofSha256":build["staticAuditProofSha256"],"buildReceiptSha256":build["buildReceiptSha256"],"nativeLoadProofSha256":build["nativeLoadProofSha256"],"psInteropProofSha256":build["psInteropProofSha256"]},"actualWindowsGuiAccepted":False,"actualProviderLoginAccepted":False}
    (target/"PACKAGING-MANIFEST.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
    zip_path=out/(target.name+".zip");zip_dir(target,zip_path)
    result={"zip":str(zip_path),"sha256":digest(zip_path),"zipBytes":zip_path.stat().st_size,"expandedBytes":sum(x.stat().st_size for x in target.rglob("*") if x.is_file()),"appMembers":len(files),"upstreamWinGuiSubsystem":2}
    (out/"pack-result.json").write_text(json.dumps(result,indent=2)+"\n")
    print(json.dumps(result))
if __name__=="__main__":main()
