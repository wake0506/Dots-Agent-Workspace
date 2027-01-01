// Historical public 1.2 DDL only, retained in TEST code to verify safe local
// migration with owner-only archive restoration. Never included in
// the Windows package; no personal data or actual measurements.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {mkdtempSync,rmSync,readdirSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import net from 'node:net';
import {newConfig,readConfig} from './config-store.mjs';
import {importV12} from './migrate.mjs';
import {createOffice} from './server.mjs';
import {decodeToken} from './bridge-secret.mjs';
import {localRpc} from './native-rpc.mjs';

const historicalRoleDDL=`CREATE TABLE IF NOT EXISTS role_health_records (
 owner_id TEXT NOT NULL,
 source_room_key TEXT NOT NULL,
 id TEXT NOT NULL,
 source_message_id TEXT NOT NULL,
 entry_key TEXT NOT NULL,
 record_kind TEXT NOT NULL CHECK(record_kind IN ('diet','training','health','mixed')),
 title TEXT NOT NULL,
 summary TEXT NOT NULL,
 recorded_at TEXT NOT NULL,
 occurred_on TEXT,
 verified_at TEXT NOT NULL,
 nutrition_estimate_json TEXT,
 content_hash TEXT NOT NULL,
 PRIMARY KEY(owner_id,source_room_key,id),
 UNIQUE(owner_id,source_room_key,source_message_id,entry_key)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS role_health_scope_time ON role_health_records(owner_id,source_room_key,recorded_at DESC,id DESC);
`;
const historicalArchiveDDL=`CREATE TABLE IF NOT EXISTS health_archive_batches (
 seq INTEGER PRIMARY KEY AUTOINCREMENT,
 owner TEXT NOT NULL, room TEXT NOT NULL, batch_id TEXT NOT NULL, hash TEXT NOT NULL,
 source_system TEXT NOT NULL, source_kind TEXT NOT NULL CHECK(source_kind IN ('watch','diet','measurement','training')),
 source_revision TEXT NOT NULL, observed_at TEXT NOT NULL, data_through TEXT,
 coverage TEXT NOT NULL CHECK(coverage IN ('complete','partial')), committed_at TEXT NOT NULL,
 UNIQUE(owner,room,batch_id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS health_archive_batch_scope ON health_archive_batches(owner,room,seq);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS health_archive_batch_source ON health_archive_batches(owner,room,source_kind,observed_at,seq);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS health_archive_day_fields (
 owner TEXT NOT NULL, room TEXT NOT NULL, source_system TEXT NOT NULL,
 day TEXT NOT NULL, field TEXT NOT NULL, value_json TEXT NOT NULL CHECK(json_valid(value_json)),
 quality TEXT NOT NULL CHECK(quality IN ('complete','partial','missing','unknown')),
 source_ref TEXT NOT NULL, version_at TEXT NOT NULL, revision TEXT NOT NULL, hash TEXT NOT NULL,
 batch_seq INTEGER NOT NULL REFERENCES health_archive_batches(seq),
 PRIMARY KEY(owner,room,source_system,day,field,version_at,revision)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS health_archive_day_scope ON health_archive_day_fields(owner,room,day,field,source_system,version_at,batch_seq);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS health_archive_events (
 owner TEXT NOT NULL, room TEXT NOT NULL, source_system TEXT NOT NULL,
 stable_id TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('workout','meal','sleep','body','note')),
 event_day TEXT CHECK(event_day IS NOT NULL OR kind='note'),
 record_json TEXT NOT NULL CHECK(json_valid(record_json)),
 source_ref TEXT NOT NULL, version_at TEXT NOT NULL, revision TEXT NOT NULL, hash TEXT NOT NULL,
 batch_seq INTEGER NOT NULL REFERENCES health_archive_batches(seq),
 PRIMARY KEY(owner,room,source_system,stable_id,version_at,revision)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS health_archive_event_scope ON health_archive_events(owner,room,source_system,stable_id,version_at,batch_seq);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS health_archive_event_day ON health_archive_events(owner,room,event_day);
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS health_archive_batch_conflict BEFORE INSERT ON health_archive_batches
WHEN EXISTS (
 SELECT 1 FROM health_archive_batches AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.batch_id=NEW.batch_id AND old.hash<>NEW.hash
)
BEGIN
 SELECT RAISE(ABORT,'HA_BATCH_CONFLICT');
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS health_archive_source_kind_conflict BEFORE INSERT ON health_archive_batches
WHEN EXISTS (
 SELECT 1 FROM health_archive_batches AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.source_system=NEW.source_system
 AND old.source_kind<>NEW.source_kind
)
BEGIN
 SELECT RAISE(ABORT,'HA_SOURCE_KIND_CONFLICT');
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS health_archive_day_conflict BEFORE INSERT ON health_archive_day_fields
WHEN EXISTS (
 SELECT 1 FROM health_archive_day_fields AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.source_system=NEW.source_system
 AND old.day=NEW.day AND old.field=NEW.field AND old.version_at=NEW.version_at
 AND old.revision=NEW.revision AND old.hash<>NEW.hash
)
BEGIN
 SELECT RAISE(ABORT,'HA_DAY_VERSION_CONFLICT');
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS health_archive_event_conflict BEFORE INSERT ON health_archive_events
WHEN EXISTS (
 SELECT 1 FROM health_archive_events AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.source_system=NEW.source_system
 AND old.stable_id=NEW.stable_id AND old.version_at=NEW.version_at AND old.revision=NEW.revision
 AND old.hash<>NEW.hash
)
BEGIN
 SELECT RAISE(ABORT,'HA_EVENT_VERSION_CONFLICT');
END;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS health_archive_batch_source_kind ON health_archive_batches(owner,room,source_system,source_kind);
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS health_archive_day_retraction_version BEFORE INSERT ON health_archive_day_fields
WHEN json_type(NEW.value_json,'$.value')='null'
 AND NOT EXISTS (
 SELECT 1 FROM health_archive_day_fields AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.source_system=NEW.source_system
 AND old.day=NEW.day AND old.field=NEW.field AND old.version_at=NEW.version_at
 AND old.revision=NEW.revision AND old.hash=NEW.hash
 )
 AND (NOT EXISTS (
 SELECT 1 FROM health_archive_day_fields AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.source_system=NEW.source_system
 AND old.day=NEW.day AND old.field=NEW.field
 ) OR EXISTS (
 SELECT 1 FROM health_archive_day_fields AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.source_system=NEW.source_system
 AND old.day=NEW.day AND old.field=NEW.field AND old.version_at>=NEW.version_at
 ))
BEGIN
 SELECT RAISE(ABORT,'HA_DAY_VERSION_CONFLICT');
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS health_archive_event_retraction_version BEFORE INSERT ON health_archive_events
WHEN json_type(NEW.record_json,'$.record')='null'
 AND NOT EXISTS (
 SELECT 1 FROM health_archive_events AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.source_system=NEW.source_system
 AND old.stable_id=NEW.stable_id AND old.version_at=NEW.version_at
 AND old.revision=NEW.revision AND old.hash=NEW.hash
 )
 AND (NOT EXISTS (
 SELECT 1 FROM health_archive_events AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.source_system=NEW.source_system
 AND old.stable_id=NEW.stable_id
 ) OR EXISTS (
 SELECT 1 FROM health_archive_events AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.source_system=NEW.source_system
 AND old.stable_id=NEW.stable_id AND old.version_at>=NEW.version_at
 ))
BEGIN
 SELECT RAISE(ABORT,'HA_EVENT_VERSION_CONFLICT');
END;
`;
const historicalBodyDDL=`-- Compare the manual per-day slot revision inside the same D1 transaction
-- that appends its batch and record. Unrelated archive sources do not contend.
CREATE TRIGGER IF NOT EXISTS health_archive_manual_body_cas
BEFORE INSERT ON health_archive_batches
WHEN NEW.source_system='owner-body-entry'
 AND NOT EXISTS (
   SELECT 1 FROM health_archive_batches old
   WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.batch_id=NEW.batch_id AND old.hash=NEW.hash
 )
 AND (
   NEW.source_kind<>'measurement'
   OR length(NEW.source_revision)<>96
   OR substr(NEW.source_revision,1,10) NOT GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'
   OR substr(NEW.source_revision,11,1)<>'|' OR substr(NEW.source_revision,32,1)<>'|'
   OR substr(NEW.source_revision,12,20) GLOB '*[^0-9]*'
   OR substr(NEW.source_revision,33,64) GLOB '*[^0-9a-f]*'
   OR CAST(substr(NEW.source_revision,12,20) AS INTEGER)<>COALESCE((
     SELECT MAX(batch_seq) FROM health_archive_events
     WHERE owner=NEW.owner AND room=NEW.room AND source_system=NEW.source_system AND kind='body'
       AND stable_id='body:'||substr(NEW.source_revision,1,10)
       AND event_day=substr(NEW.source_revision,1,10)
   ),0)
 )
BEGIN
 SELECT RAISE(ABORT,'HA_BODY_CAS_CONFLICT');
END;
`;

const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const freePort=()=>new Promise(r=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>r(p))})});
const archiveNames=['role_health_records','health_archive_batches','health_archive_day_fields','health_archive_events'];
function archived(db){
 const schema=db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE tbl_name IN (?,?,?,?) ORDER BY type,name").all(...archiveNames);
 const rows=Object.fromEntries(archiveNames.map(t=>[t,db.prepare('SELECT * FROM '+t+' ORDER BY rowid').all()]));
 return JSON.stringify({schema,rows})
}
test('actual 1.2 archive schemas and own synthetic records preserved, owner health viewer active, other planes denied',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'daw-own-health-v12-')),configPath=join(dir,'old','local','config.json'),oldDbPath=join(dirname(configPath),'data','office.sqlite'),target=join(dir,'new');
 const config=newConfig();config.port=await freePort();const marker='ARCHIVED_NONPERSONAL_FIXTURE_ONLY';
 const stamp='2026-01-01T00:00:00.000Z',scope=[config.ownerId,config.roomKey],h='a'.repeat(64);
 let office,oldSnapshot;
 try{
  mkdirSync(dirname(oldDbPath),{recursive:true,mode:0o700});writeFileSync(configPath,JSON.stringify(config),{mode:0o600});
  const old=new DatabaseSync(oldDbPath);
  try{
   old.exec('PRAGMA foreign_keys=ON; CREATE TABLE local_migrations(name TEXT PRIMARY KEY)');
   const files=readdirSync(new URL('../drizzle',import.meta.url)).filter(x=>x.endsWith('.sql')&&x<'0012').sort();
   for(const n of files){old.exec(readFileSync(new URL('../drizzle/'+n,import.meta.url),'utf8'));old.prepare('INSERT OR IGNORE INTO local_migrations VALUES(?)').run(n)}
   old.exec(historicalRoleDDL);old.exec(historicalArchiveDDL);old.exec(historicalBodyDDL);
   for(const n of ['0008_health_archive.sql','0009_health_body_entry.sql'])old.prepare('INSERT OR IGNORE INTO local_migrations VALUES(?)').run(n);
   old.prepare('INSERT INTO role_health_records VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)').run(...scope,'legacy-row','synthetic-source','whole','mixed',marker,'Inert fixture only',stamp,null,stamp,null,h);
   const batch=old.prepare('INSERT INTO health_archive_batches(owner,room,batch_id,hash,source_system,source_kind,source_revision,observed_at,data_through,coverage,committed_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)').run(...scope,'legacy-batch',h,'synthetic-source','watch','revision',stamp,null,'complete',stamp).lastInsertRowid;
   old.prepare('INSERT INTO health_archive_day_fields VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').run(...scope,'synthetic-source','2026-01-01','steps',JSON.stringify({value:1234}),'complete','source-ref',stamp,'rev-1',h,batch);
   old.prepare('INSERT INTO health_archive_events VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').run(...scope,'synthetic-source','legacy-event','note',null,JSON.stringify({record:{id:'legacy-event',title:marker,text:marker,description:'Fixture only',category:'note',estimates:null,source:'synthetic-source'}}),'source-ref',stamp,'rev-1',h,batch);
   old.prepare('INSERT INTO tasks(id,title,state,summary,updated_at) VALUES(?,?,?,?,?)').run('task-old','Retained ordinary task','complete','Unrelated fixture',stamp);
   old.prepare('INSERT INTO role_work(owner_id,source_room_key,id,task_id,role_key,dynamic_role,summary,state,started_at,observed_at,valid_until,closed_at,source_ref,evidence_hash) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(...scope,'work-old','task-old','captain','Ordinary completed work','Unrelated fixture','complete',stamp,stamp,null,stamp,'source',h);
   oldSnapshot=archived(old);
  }finally{old.close()}
  const oldHash=hash(oldDbPath),configHash=hash(configPath),result=await importV12({sourceConfig:configPath,targetDirectory:target});
  assert.equal(result.ok,true);assert.equal(result.allOriginalTablesPreserved,true);assert.ok(!JSON.stringify(result).includes(marker));assert.ok(!Object.keys(result.tables).some(k=>archiveNames.includes(k)));
  assert.equal(hash(oldDbPath),oldHash);assert.equal(hash(configPath),configHash);
  const imported=readConfig(join(target,'config.json')),dataDirectory=join(target,'data');
  const receipt=JSON.parse(readFileSync(join(target,'migration-receipt.json'),'utf8'));assert.ok(!Object.keys(receipt.tables).some(k=>archiveNames.includes(k)));
  for(let n=0;n<2;n++){
   office=createOffice(imported,{configPath:join(target,'config.json'),dataDirectory});assert.equal(archived(office.db),oldSnapshot);assert.equal(office.db.prepare('SELECT count(*) n FROM tasks').get().n,1);
   await new Promise(r=>office.server.listen(imported.port,'127.0.0.1',r));const base='http://127.0.0.1:'+imported.port;
   const fetchFresh=(route,options={})=>fetch(base+route,{...options,headers:{connection:'close',...options.headers}});
   const claim=await fetchFresh('/session/claim',{method:'POST',headers:{'content-type':'application/json','origin':base,'sec-fetch-site':'same-origin'},body:JSON.stringify({nonce:office.session.issue()})});assert.equal(claim.status,200);
   const cookie=claim.headers.get('set-cookie').split(';')[0],opts={headers:{cookie}},mutation={headers:{cookie,origin:base,'sec-fetch-site':'same-origin','content-type':'application/json'}};
   for(const path of ['/health-archive/','/health-archive/assets/grain.png','/health-archive/data.js','/api/health-archive/snapshot','/api/health-archive/revision','/api/health-archive/body-entry?date=2026-01-01','/api/roles/captain/health']){
    const denied=await fetchFresh(path);assert.equal(denied.status,401);assert.ok(!(await denied.text()).includes(marker));
    assert.equal((await fetchFresh(path,opts)).status,200,path);
   }
   const health=await(await fetchFresh('/api/health-archive/snapshot?start=2026-01-01&end=2026-01-01',opts)).json();assert.equal(health.days[0].steps,1234);assert.ok(JSON.stringify(health.notes).includes(marker));
   const ownHealth=await(await fetchFresh('/api/roles/captain/health',opts)).json();assert.equal(ownHealth.records[0].title,marker);
   const roles=await(await fetchFresh('/api/roles',opts)).json();assert.equal(roles.roles.length,7);assert.equal(roles.roles.find(r=>r.role_key==='captain').health_record_count,1);assert.ok(!JSON.stringify(roles).includes(marker));
   const role=await(await fetchFresh('/api/roles/captain/history?status=closed',opts)).json();assert.equal(role.records.length,1);assert.equal(role.records[0].id,'work-old');assert.ok(!JSON.stringify(role).includes(marker));
   const snapshot=await(await fetchFresh('/api/snapshot',opts)).json();assert.equal(snapshot.tasks[0].id,'task-old');assert.ok(!JSON.stringify(snapshot).includes(marker));
   const search=await fetchFresh('/api/workspace/search',{method:'POST',...mutation,body:JSON.stringify({query:marker})});assert.equal(search.status,200);const answer=await search.json();assert.ok(!JSON.stringify(answer).includes('legacy-row'));assert.ok(!JSON.stringify(answer).includes('legacy-event'));
   const mcp=async(method,params={})=>localRpc({port:imported.port,route:'/mcp',token:imported.agentToken,packet:{jsonrpc:'2.0',id:1,method,params}});
   const tools=await mcp('tools/list');assert.ok(tools.ok);assert.ok(!tools.value.result.tools.some(x=>/health/i.test(x.name)));assert.ok(tools.value.result.tools.some(x=>x.name==='read_role_history'));
   for(const name of ['sync_health_archive_batch','read_health_archive_revision','sync_health_records','read_role_health']){
    const r=await mcp('tools/call',{name,arguments:{}});assert.equal(r.value.result.isError,true);assert.ok(!JSON.stringify(r.value).includes(marker));
   }
   const pair=await(await fetchFresh('/api/local/connection/action',{method:'POST',...mutation,body:JSON.stringify({action:'dot.pair'})})).json();assert.equal(pair.dot.state,'challenge_pending');
   const bridgeFile=join(dataDirectory,'bridge-access.json'),token=decodeToken(JSON.parse(readFileSync(bridgeFile,'utf8')),bridgeFile);assert.ok(token);
   const challenge=JSON.parse(pair.pairingInstruction.match(/arguments (\{[^}]+\})/)[1]).challenge;
   const bridge=async name=>localRpc({port:imported.port,route:'/bridge',token,packet:{jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:name==='confirm_local_bridge'?{challenge}:{}}}});
   assert.equal((await bridge('confirm_local_bridge')).value.result.isError,false);
   for(const name of ['sync_health_archive_batch','read_health_archive_revision','sync_health_records','read_role_health'])assert.equal((await bridge(name)).value.result.isError,true);
   assert.equal(archived(office.db),oldSnapshot);await fetchFresh('/api/local/connection/action',{method:'POST',...mutation,body:JSON.stringify({action:'dot.unpair'})});
   office.session.clear();await new Promise(r=>{office.server.close(r);office.server.closeAllConnections()});office.db.close();office=null;
  }
  assert.equal(hash(oldDbPath),oldHash);assert.equal(hash(configPath),configHash);
 }finally{if(office){await new Promise(r=>{office.server.close(r);office.server.closeAllConnections()});office.db.close()}rmSync(dir,{recursive:true,force:true})}
});
