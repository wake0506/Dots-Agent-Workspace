// Public v1.2 -> local v2 import. Never edits the source configuration/DB.
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {lstatSync,existsSync,mkdirSync,mkdtempSync,renameSync,writeFileSync,readFileSync,realpathSync,createReadStream} from 'node:fs';
import {DatabaseSync,backup} from 'node:sqlite';
import {createHash} from 'node:crypto';
import net from 'node:net';
import {readConfig} from './config-store.mjs';

const err=code=>{throw Error(code)};
const hash=async path=>{const h=createHash('sha256');for await(const chunk of createReadStream(path))h.update(chunk);return h.digest('hex')};
async function sourceStopped(port){
 return await new Promise(resolve=>{const s=net.connect(port,'127.0.0.1');
  s.setTimeout(800);s.once('connect',()=>{s.destroy();resolve(false)});
  s.once('error',e=>resolve(e.code==='ECONNREFUSED'));s.once('timeout',()=>{s.destroy();resolve(false)})
 })
}
const quote=x=>'"'+x.replaceAll('"','""')+'"';
function tableCounts(db){
 const rows=db.prepare("SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all();
 return Object.fromEntries(rows.map(({name})=>[name,db.prepare('SELECT COUNT(*) AS n FROM '+quote(name)).get().n]));
}
const visibleCounts=counts=>Object.fromEntries(Object.entries(counts).filter(([name])=>!(/^(?:role_health_records$|health_archive_)/).test(name)));
function integrity(db){
 const rows=db.prepare('PRAGMA integrity_check').all();
 if(rows.length!==1||Object.values(rows[0])[0]!=='ok')err('DB_INTEGRITY_FAILED');
}
function ordinaryFile(p){const s=lstatSync(p);if(!s.isFile()||s.isSymbolicLink())err('IMPORT_SOURCE_INVALID');return realpathSync(p)}
export async function importV12({sourceConfig,targetDirectory,assetRoot}){
 const source=ordinaryFile(resolve(sourceConfig)),srcDir=dirname(source),dest=resolve(targetDirectory);
 if(existsSync(dest)||source.startsWith(dest+'/')||source.startsWith(dest+'\\'))err('IMPORT_TARGET_EXISTS_OR_OVERLAPS_SOURCE');
 const c=readConfig(source),dbPath=ordinaryFile(join(srcDir,'data','office.sqlite'));
 if(!(await sourceStopped(c.port)))err('IMPORT_STOP_OLD_WORKSPACE');
 const sourceHash=await hash(source),oldDbHash=await hash(dbPath);
 // The SQLite online backup reads a consistent snapshot instead of a raw WAL-file copy.
 const old=new DatabaseSync(dbPath,{readOnly:true});
 let stage,counts;
 try{
   integrity(old);counts=tableCounts(old);const version=Object.values(old.prepare('PRAGMA data_version').get())[0];
   mkdirSync(dirname(dest),{recursive:true,mode:0o700});
   stage=mkdtempSync(join(dirname(dest),'.daw-import-'));mkdirSync(join(stage,'data'),{mode:0o700});
   const newDb=join(stage,'data','office.sqlite');
   await backup(old,newDb);
   const copy=new DatabaseSync(newDb,{readOnly:true});
   try{integrity(copy);if(JSON.stringify(counts)!==JSON.stringify(tableCounts(copy)))err('IMPORT_ROW_COUNT_CHANGED');}finally{copy.close()}
   if(await hash(source)!==sourceHash||await hash(dbPath)!==oldDbHash||Object.values(old.prepare('PRAGMA data_version').get())[0]!==version||!(await sourceStopped(c.port)))err('IMPORT_SOURCE_CHANGED');
   // Existing role/owner/project IDs + local agent credential remain exactly preserved.
   // Existing legally owned assets are referenced by absolute path; never copied into public release.
   const assetBase=resolve(assetRoot||dirname(srcDir));
   const next={...c,needProfileSetup:false,assetDirectory:resolve(assetBase,c.assetDirectory||'assets'),sceneManifest:c.sceneManifest?resolve(assetBase,c.sceneManifest):''};
   writeFileSync(join(stage,'config.json'),JSON.stringify(next,null,2)+'\n',{mode:0o600,flag:'wx'});
   writeFileSync(join(stage,'migration-receipt.json'),JSON.stringify({schema:'daw.import.v1',createdAt:new Date().toISOString(),tables:visibleCounts(counts),allOriginalTablesPreserved:true,sourceUntouched:true},null,2)+'\n',{mode:0o600,flag:'wx'});
   if(existsSync(dest))err('IMPORT_TARGET_EXISTS');
   renameSync(stage,dest);stage=null;
   return {ok:true,tables:visibleCounts(counts),allOriginalTablesPreserved:true};
 }finally{old.close();if(stage){/* preserve non-final candidate only, for local diagnosis, no partial workspace activated */}}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [sourceConfig,targetDirectory,assetRoot,...extras]=process.argv.slice(2);
 if(!sourceConfig||!targetDirectory||extras.length){console.error('Usage: npm run migrate -- <1.2-config.json> <new-workspace-directory> [old-source-root]');process.exitCode=2;}
 else {try{const r=await importV12({sourceConfig,targetDirectory,assetRoot});console.log(JSON.stringify(r));}catch(e){console.error(String(e?.message||'IMPORT_FAILED').startsWith('IMPORT_')?e.message:'IMPORT_FAILED');process.exitCode=1;}}
}
