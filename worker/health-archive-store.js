// Owner-private stable storage. This module accepts only the scope the host
// resolved; never pass scope data from query, path, upload, or request JSON.
const ZONE='Asia/Shanghai', DAY_MS=86400000, BJ=8*3600000, MAX=128*1024;
const MANUAL_BODY_SOURCE='owner-body-entry', BODY_ENTRY_PATH='/api/health-archive/body-entry', BODY_WRITE_MAX=4096;
const WATCH={steps:200000,activeKcal:20000,restingKcal:12000,totalExpenditureKcal:30000,restingHR:300,hrv:2000,spo2:100,sleepMinutes:1440};
const WATCH_KEYS=Object.keys(WATCH);
const COVER=['complete','partial','missing','unknown'];
const KINDS=['watch','diet','measurement','training'];
const EVENT_KINDS={watch:['workout','sleep','note'],diet:['meal','note'],measurement:['body','note'],training:['workout','note']};
const STATES={
 watchStatus:['synced','partial','unsynced','unavailable'],
 trainingStatus:['complete','partial','unknown'],
 dietStatus:['complete','partial','missing'],
 mealDetailsStatus:COVER,
};
const ROOT_KEYS=['batchId','sourceKind','sourceSystem','sourceRevision','observedAt','dataThrough','syncStatus','dayPatches','events'];
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
class HealthArchiveError extends Error {
 constructor(status,code){super(code); this.status=status; this.code=code;}
}
function bad(){throw new HealthArchiveError(400,'INVALID_HEALTH_ARCHIVE_INPUT');}
const conflict=()=>new HealthArchiveError(409,'HEALTH_ARCHIVE_VERSION_CONFLICT');
function obj(x,keys=null){
 if(!x||typeof x!=='object'||Array.isArray(x)||(Object.getPrototypeOf(x)!==Object.prototype&&Object.getPrototypeOf(x)!==null))bad();
 if(keys&&Object.keys(x).some(k=>!keys.includes(k)))bad();
 return x;
}
function str(x,max=160,optional=false){
 if(x==null&&optional)return null;
 if(typeof x!=='string'||!x.trim()||x.length>max||/[\u0000-\u001f\u007f]/.test(x))bad();
 return x.trim();
}
function optionalText(x,n){return x===''?null:str(x,n,true);}
function key(x,max=140){
 const s=str(x,max);
 if(/(?:https?:\/\/|\bsk-(?:proj-)?[A-Za-z0-9_-]{19,}|\b(?:ghp|gho|github_pat)_[A-Za-z0-9_]{20,}|^eyJ[\w-]+\.[\w-]+\.)/i.test(s))bad();
 if(!/^[A-Za-z0-9][A-Za-z0-9_.:/@+-]*$/.test(s)||/^(?:sample|demo)(?::|[-_.\/]|$)/i.test(s))bad();
 return s;
}
function list(x,max){
 if(x==null)return [];
 if(!Array.isArray(x)||x.length>max)bad();
 return x;
}
function en(x,vals,opt=false){
 if(x==null&&opt)return null;
 if(!vals.includes(x))bad();
 return x;
}
function num(x,max=1e9,opts={}){
 if(x==null&&!opts.required)return null;
 if(typeof x!=='number'||!Number.isFinite(x)||x<0||x>max||
    (opts.positive&&x<=0)||(opts.integer&&!Number.isInteger(x)))bad();
 return x;
}
function date(x,opt=false){
 if(x==null&&opt)return null;
 if(typeof x!=='string'||!/^(?:19|20|21)\d\d-\d\d-\d\d$/.test(x))bad();
 const ms=Date.parse(x+'T00:00:00.000Z');
 if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==x)bad();
 return x;
}
function time(x){
 if(x==null)return null;
 if(typeof x!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(x))bad();
 return x;
}
function stamp(x,opt=false){
 if(x==null&&opt)return null;
 if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-](?:(?:0\d|1[0-3]):[0-5]\d|14:00))$/.test(x))bad();
 date(x.slice(0,10));
 if(!Number.isFinite(Date.parse(x)))bad();
 return new Date(x).toISOString();
}
const dayAt=ms=>new Date(ms+BJ).toISOString().slice(0,10);
const timeAt=ms=>new Date(ms+BJ).toISOString().slice(11,16);
function clock(raw,clockHH,eventDay){
 const timestamp=stamp(raw,true), t=time(clockHH);
 if(timestamp&&(dayAt(Date.parse(timestamp))!==eventDay||t&&timeAt(Date.parse(timestamp))!==t))bad();
 return {timestamp,time:t};
}
function canonical(x){
 if(x===null||typeof x!=='object')return JSON.stringify(x);
 if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';
 return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';
}
const encode=new TextEncoder();
async function hash(x){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encode.encode(canonical(x)))),
   x=>x.toString(16).padStart(2,'0')).join('');
}
function bodySize(x){
 try{ return encode.encode(JSON.stringify(x)).byteLength; }
 catch{ bad(); }
}
function scopeOf(scope){
 if(!scope)throw new HealthArchiveError(403,'HEALTH_ARCHIVE_FORBIDDEN');
 const {owner,room}=scope;
 if(![owner,room].every(x=>typeof x==='string'&&x.length>0&&x.length<=256&&!/[\u0000-\u001f\u007f]/.test(x)))
   throw new HealthArchiveError(403,'HEALTH_ARCHIVE_FORBIDDEN');
 return {owner,room};
}
const REV=seq=>'ha:'+Number(seq??0);
function sql(db,query,...params){return db.prepare(query).bind(...params);}
function columns(src,keys,max){
 obj(src,keys);
 return Object.fromEntries(keys.filter(k=>has(src,k)).map(k=>[k,num(src[k],max)]));
}
function normalizeSet(v){
 obj(v,['id','reps','weightKg','loadConvention','source','completion']);
 return {
   id:v.id==null?null:key(v.id,120),reps:num(v.reps,10000,{integer:true}),weightKg:num(v.weightKg,2000),
   loadConvention:str(v.loadConvention,100,true),source:str(v.source,120,true),
   completion:en(v.completion,['performed','planned','unknown'],true)??'performed',
 };
}
function normalizeExercise(v){
 obj(v,['name','exerciseId','loadConvention','source','completion','sets','reps','weightKg','setRecords']);
 return {
   name:str(v.name,100),exerciseId:v.exerciseId==null?null:key(v.exerciseId,150),
   loadConvention:str(v.loadConvention,100,true),source:str(v.source,120,true),
   completion:en(v.completion,['performed','planned','unknown'],true)??'performed',
   sets:num(v.sets,1000,{integer:true}),reps:num(v.reps,10000,{integer:true}),weightKg:num(v.weightKg,2000),
   setRecords:list(v.setRecords,300).map(normalizeSet),
 };
}
const RECORD_KEYS={
 meal:['id','name','timestamp','time','description','kcal','carbs','protein','fat','source'],
 workout:['id','canonicalId','type','name','start','timestamp','startTime','end','endTime','minutes','activeKcal','avgHR','maxHR','source','hrSeries','exercises'],
 sleep:['id','start','end','minutes','stages','source'],
 body:['id','time','timestamp','weightKg','bodyFatPct','waistCm','source'],
 note:['id','title','text','description','category','estimates','source'],
};
function normalizeEventRecord(kind,v,day,id,source){
 obj(v,RECORD_KEYS[kind]);
 if(v.id!=null)key(v.id);
 const label=str(v.source,120,true)??source;
 if(kind==='meal') return {
   id,name:str(v.name,100),...clock(v.timestamp,v.time,day),description:optionalText(v.description,220)??'',
   source:label,kcal:num(v.kcal,20000),carbs:num(v.carbs,1000),protein:num(v.protein,1000),fat:num(v.fat,1000),
 };
 if(kind==='body'){
   const weightKg=num(v.weightKg,500,{positive:true}),bodyFatPct=num(v.bodyFatPct,100,{positive:true});
   const waistCm=num(v.waistCm,300,{positive:true});
   if(weightKg==null&&bodyFatPct==null&&waistCm==null)bad();
   // Older imports omitted waistCm. Keep their normalized hashes/replays stable.
   return {id,...clock(v.timestamp,v.time,day),weightKg,bodyFatPct,...has(v,'waistCm')&&{waistCm},source:label};
 }
 if(kind==='sleep'){
   const start=stamp(v.start,true),end=stamp(v.end,true),minutes=num(v.minutes,1440,{required:true,positive:true});
   if(end&&dayAt(Date.parse(end))!==day||start&&end&&(Date.parse(end)<=Date.parse(start)||minutes>(Date.parse(end)-Date.parse(start))/60000+1))bad();
   return {id,start,end,minutes,stages:v.stages==null?null:columns(v.stages,['deep','light','rem'],1440),source:label};
 }
 if(kind==='workout'){
   if(v.start!=null&&v.timestamp!=null&&stamp(v.start)!==stamp(v.timestamp))bad();
   const {timestamp:start,time:startTime}=clock(v.start??v.timestamp,v.startTime,day);
   const end=stamp(v.end,true),endTime=time(v.endTime),minutes=num(v.minutes,1440,{required:true,positive:true,integer:true});
   const startMS=start!=null?Date.parse(start):startTime!=null?Date.parse(day+'T'+startTime+':00+08:00'):null;
   const endMS=end!=null?Date.parse(end):startMS!=null?startMS+minutes*60000:null;
   if(endMS!=null&&endTime!=null&&timeAt(endMS)!==endTime)bad();
   if(startMS!=null&&endMS!=null&&(endMS<=startMS||Math.abs((endMS-startMS)/60000-minutes)>1))bad();
   const hrSeries=list(v.hrSeries,3000).map(x=>{
     obj(x,['minute','bpm']);
     return {minute:num(x.minute,minutes,{required:true}),bpm:num(x.bpm,300,{required:true,positive:true})};
   });
   return {id,canonicalId:v.canonicalId==null?id:key(v.canonicalId,180),type:en(v.type,['strength','run','ride','other']),
     name:str(v.name,100),start,startTime,end,endTime,minutes,source:label,hrSeries,
     avgHR:num(v.avgHR,300,{positive:true}),maxHR:num(v.maxHR,300,{positive:true}),activeKcal:num(v.activeKcal,15000),
     exercises:list(v.exercises,100).map(normalizeExercise)};
 }
 const title=str(v.title,120,true)??'历史记录',description=optionalText(v.description??v.text,1600)??'';
 const category=en(v.category,['diet','training','measurement','history-estimate','watch'],true)??'history-estimate';
 let estimates=null;
 if(v.estimates!=null){
   obj(v.estimates,['kcal','protein','carbs','fat','minutes','activeKcal','weightKg','bodyFatPct']);
   estimates=Object.fromEntries(Object.entries(v.estimates).map(([k,r])=>{
     obj(r,['min','max','unit']);
     const lim={kcal:30000,protein:4000,carbs:4000,fat:4000,minutes:1440,activeKcal:30000,weightKg:500,bodyFatPct:100};
     const units={kcal:'kcal',protein:'g',carbs:'g',fat:'g',minutes:'min',activeKcal:'kcal',weightKg:'kg',bodyFatPct:'%'};
     const min=num(r.min,lim[k],{required:true}),max=num(r.max,lim[k],{required:true});
     if(max<min||r.unit!=null&&r.unit!==units[k])bad();
     return [k,{min,max,unit:units[k]}];
   }));
 }
 if(!description&&!Object.keys(estimates??{}).length)bad();
 return {id,title,description,category,estimates,source:label};
}
function allowField(kind,field){
 if(WATCH_KEYS.includes(field)||field==='watchStatus'||field==='energyProvenance')return kind==='watch';
 if(field==='trainingStatus')return kind==='watch'||kind==='training';
 return kind==='diet';
}
function normalizeDietEstimate(value){
 obj(value,['scope','kcal','carbs','protein','fat']);if(value.scope!=='recorded')bad();
 const out={scope:'recorded'};
 for(const k of ['kcal','carbs','protein','fat']){
   if(!has(value,k))continue;
   const r=obj(value[k],['min','max','unit']),limit=k==='kcal'?30000:4000,unit=k==='kcal'?'kcal':'g';
   const min=num(r.min,limit,{required:true}),max=num(r.max,limit,{required:true});
   if(max<min||r.unit!==unit)bad();out[k]={min,max,unit};
 }
 if(Object.keys(out).length===1)bad();return out;
}
function normalizeField(field,value,day){
 if(field==='dietEstimate')return normalizeDietEstimate(value);
 if(WATCH_KEYS.includes(field))return num(value,WATCH[field],{required:true,integer:field==='steps'});
 if(has(STATES,field))return en(value,STATES[field]);
 if(field==='intakeKcal')return num(value,30000,{required:true});
 if(field==='macros'){
   const row=columns(value,['carbs','protein','fat'],4000);
   if(!Object.values(row).some(v=>v!==null))bad();
   return row;
 }
 obj(value,['date','timeZone','source','componentsAligned']);
 if(value.date!==day||value.timeZone!==ZONE||value.componentsAligned!==true)bad();
 return {date:day,timeZone:ZONE,source:str(value.source,120),componentsAligned:true};
}
export function normalizeHealthArchiveBatch(input){
 if(bodySize(input)>MAX)throw new HealthArchiveError(413,'HEALTH_ARCHIVE_BATCH_TOO_LARGE');
 obj(input,ROOT_KEYS);
 const batchId=key(input.batchId,140),sourceKind=en(input.sourceKind,KINDS),sourceSystem=key(input.sourceSystem,48),
   sourceRevision=str(input.sourceRevision,160),observedAt=stamp(input.observedAt),dataThrough=stamp(input.dataThrough,true),
   syncStatus=en(input.syncStatus,['complete','partial']);
 if(dataThrough&&dataThrough>observedAt)bad();
 const patches=list(input.dayPatches,30),eventsIn=list(input.events,100),days=[],events=[],seenDays=new Set(),seenEvents=new Set();
 for(const p of patches){
   obj(p,['date','fields','metricCoverage','sourceRef','correctionReason']);
   const day=date(p.date);
   if(seenDays.has(day))bad();
   seenDays.add(day);
   const explicitlyCorrected=str(p.correctionReason,220,true);
   if(explicitlyCorrected&&!p.sourceRef)bad();
   const sourceRef=str(p.sourceRef,250,true)??(sourceSystem+':'+sourceRevision+':'+day);
   const fields=obj(p.fields,[...WATCH_KEYS,...Object.keys(STATES),'intakeKcal','macros','energyProvenance','dietEstimate']);
   const metrics=p.metricCoverage==null?{}:obj(p.metricCoverage,WATCH_KEYS);
   for(const [k,q] of Object.entries(metrics)){if(!has(fields,k))bad();en(q,COVER);}
   if((fields.intakeKcal!=null||fields.macros!=null)&&fields.dietStatus!=='complete')bad();
   if(fields.dietEstimate!=null&&fields.dietStatus!=='partial')bad();
   for(const [field,v] of Object.entries(fields)){
     if(!allowField(sourceKind,field))bad();
     if(v==null&&!explicitlyCorrected)continue;
     const value=v==null?null:normalizeField(field,v,day);
     const quality=value==null?'missing':WATCH_KEYS.includes(field)
       ? metrics[field]??(fields.watchStatus==='synced'?'complete':'unknown')
       : 'complete';
     if(value!=null&&quality==='missing')bad();
     const versionAt=observedAt,revision=sourceRevision;
     days.push({day,field,value,quality,sourceRef,versionAt,revision,correctionReason:explicitlyCorrected});
   }
 }
 for(const e of eventsIn){
   obj(e,['stableId','kind','date','sourceRef','versionAt','revision','reportedAt','record','correctionReason']);
   const stableId=key(e.stableId),kind=en(e.kind,EVENT_KINDS[sourceKind]),
     day=date(e.date,kind==='note'),sourceRef=str(e.sourceRef,250),versionAt=stamp(e.versionAt),
     revision=str(e.revision,160,true)??sourceRevision,reportedAt=stamp(e.reportedAt,true),
     correctionReason=str(e.correctionReason,220,true);
   if(versionAt>observedAt||e.record==null&&!correctionReason)bad();
   const signature=canonical([stableId,versionAt,revision]);
   if(seenEvents.has(signature))bad();
   seenEvents.add(signature);
   const id=sourceSystem.length+':'+sourceSystem+':'+stableId;
   const record=e.record==null?null:normalizeEventRecord(kind,e.record,day,id,sourceSystem);
   events.push({stableId,kind,day,sourceRef,versionAt,revision,reportedAt,record,correctionReason});
 }
 days.sort((a,b)=>a.day.localeCompare(b.day)||a.field.localeCompare(b.field));
 events.sort((a,b)=>a.stableId.localeCompare(b.stableId)||a.versionAt.localeCompare(b.versionAt)||a.revision.localeCompare(b.revision));
 return {batchId,sourceKind,sourceSystem,sourceRevision,observedAt,dataThrough,syncStatus,days,events};
}
const BATCH_INSERT=`INSERT INTO health_archive_batches
 (owner,room,batch_id,hash,source_system,source_kind,source_revision,observed_at,data_through,coverage,committed_at)
 VALUES (?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(owner,room,batch_id) DO NOTHING`;
const CHILD_INSERT=(table, columnsToWrite, keys, expressions)=>`INSERT INTO ${table}
 (owner,room,source_system,${columnsToWrite.join(',')},batch_seq)
 SELECT b.owner,b.room,b.source_system,${expressions.join(',')},b.seq
 FROM health_archive_batches AS b CROSS JOIN json_each(?) AS item
 WHERE b.owner=? AND b.room=? AND b.batch_id=? AND b.hash=?
 ON CONFLICT(${keys}) DO NOTHING`;
const j=k=>`json_extract(item.value,'$.${k}')`;
const DAY_INSERT=CHILD_INSERT('health_archive_day_fields',
 ['day','field','value_json','quality','source_ref','version_at','revision','hash'],
 'owner,room,source_system,day,field,version_at,revision',
 ['day','field','valueJSON','quality','sourceRef','versionAt','revision','hash'].map(j));
const EVENT_INSERT=CHILD_INSERT('health_archive_events',
 ['stable_id','kind','event_day','record_json','source_ref','version_at','revision','hash'],
 'owner,room,source_system,stable_id,version_at,revision',
 ['stableId','kind','day','recordJSON','sourceRef','versionAt','revision','hash'].map(j));

export async function applyHealthArchiveBatch(db,verifiedScope,input,options={}){
 const {owner,room}=scopeOf(verifiedScope);
 const b=normalizeHealthArchiveBatch(input);
 if(b.sourceSystem===MANUAL_BODY_SOURCE&&options.ownerBodyCommand!==true)
   throw new HealthArchiveError(403,'HEALTH_ARCHIVE_SOURCE_RESERVED');
 // Identical normalized replays keep the original receipt; record hashes
 // include corrections and provenance but never an unrelated batch id.
 const digest=await hash(b);
 const days=await Promise.all(b.days.map(async d=>({...d,valueJSON:canonical({
   value:d.value,correctionReason:d.correctionReason,
 }),hash:await hash(d)})));
 const events=await Promise.all(b.events.map(async e=>({...e,recordJSON:canonical({
   record:e.record,reportedAt:e.reportedAt,correctionReason:e.correctionReason,
 }),hash:await hash(e)})));
 const committedAt=new Date(options.now??Date.now()).toISOString();
 if(b.observedAt>committedAt)bad();
 let results;
 try{
   results=await db.batch([
     sql(db,BATCH_INSERT,owner,room,b.batchId,digest,b.sourceSystem,b.sourceKind,b.sourceRevision,b.observedAt,b.dataThrough,b.syncStatus,committedAt),
     sql(db,DAY_INSERT,JSON.stringify(days.map(({value,...d})=>d)),owner,room,b.batchId,digest),
     sql(db,EVENT_INSERT,JSON.stringify(events.map(({record,...e})=>e)),owner,room,b.batchId,digest),
     sql(db,`SELECT seq,committed_at FROM health_archive_batches WHERE owner=? AND room=? AND batch_id=? AND hash=?`,
       owner,room,b.batchId,digest),
   ]);
 }catch(err){
   if(/HA_(?:BATCH|SOURCE_KIND|DAY_VERSION|EVENT_VERSION|BODY_CAS)_CONFLICT/.test(String(err?.message)))throw conflict();
   throw new HealthArchiveError(503,'HEALTH_ARCHIVE_UNAVAILABLE');
 }
 if(results?.some(x=>/HA_(?:BATCH|SOURCE_KIND|DAY_VERSION|EVENT_VERSION|BODY_CAS)_CONFLICT/.test(String(x.error??''))))throw conflict();
 if(!results?.[0]?.success||!results[1]?.success||!results[2]?.success||!results[3]?.success||!results[3]?.results?.[0])
   throw new HealthArchiveError(503,'HEALTH_ARCHIVE_UNAVAILABLE');
 const receipt=results[3].results[0];
 return {status:'committed',batchId:b.batchId,revision:REV(receipt.seq),duplicate:results[0].meta?.changes===0,
   committedAt:receipt.committed_at};
}

const REV_SQL=`SELECT MAX(seq) AS seq FROM health_archive_batches WHERE owner=? AND room=?`;
const META_SQL=`SELECT observed_at,data_through,coverage FROM health_archive_batches
 WHERE owner=? AND room=? AND source_kind='watch' ORDER BY observed_at DESC,seq DESC LIMIT 1`;
const DAY_SQL=`SELECT d.* FROM (
 SELECT d.*,ROW_NUMBER() OVER (
 PARTITION BY source_system,day,field ORDER BY version_at DESC,batch_seq DESC
 ) AS rn FROM health_archive_day_fields AS d WHERE owner=? AND room=? AND day BETWEEN ? AND ?
 ) AS d WHERE rn=1 ORDER BY day,field,version_at DESC,batch_seq DESC,source_system`;
const EVENT_SQL=`WITH scope(o,r,day_start,day_end) AS (VALUES (?,?,?,?)),
 to_project AS (
 SELECT DISTINCT source_system,stable_id FROM health_archive_events JOIN scope
 ON owner=o AND room=r WHERE event_day BETWEEN day_start AND day_end OR (kind='note' AND event_day IS NULL)
 ), ranked AS (
 SELECT e.*,ROW_NUMBER() OVER (
 PARTITION BY e.source_system,e.stable_id ORDER BY
 CASE WHEN e.source_system='${MANUAL_BODY_SOURCE}' THEN e.batch_seq END DESC,
 e.version_at DESC,e.batch_seq DESC
 ) AS rn FROM health_archive_events AS e JOIN scope ON e.owner=o AND e.room=r
 JOIN to_project AS p ON e.source_system=p.source_system AND e.stable_id=p.stable_id
 )
 SELECT e.* FROM ranked AS e CROSS JOIN scope WHERE rn=1
 AND (event_day BETWEEN day_start AND day_end OR (kind='note' AND event_day IS NULL))
 ORDER BY event_day,source_system,stable_id LIMIT 10001`;
export async function readHealthArchiveRevision(db,verifiedScope){
 const {owner,room}=scopeOf(verifiedScope);
 const row=await sql(db,REV_SQL,owner,room).first();
 return {revision:REV(row?.seq)};
}
const rank={complete:3,partial:2,unknown:1,missing:0};
const deviceZero=new Set(['restingKcal','totalExpenditureKcal','restingHR','hrv','spo2']);
const sortCandidates=(a,b)=>rank[b.quality]-rank[a.quality]||b.version_at.localeCompare(a.version_at)||b.batch_seq-a.batch_seq||a.source_system.localeCompare(b.source_system);
function empty(day){return {date:day,watchStatus:'unavailable',trainingStatus:'unknown',dietStatus:'missing',
 mealDetailsStatus:'unknown',metricCoverage:{},workouts:[],meals:[],bodyRecords:[]};}

export async function readHealthArchiveSnapshot(db,verifiedScope,options={}){
 const {owner,room}=scopeOf(verifiedScope),referenceDate=dayAt(options.now??Date.now());
 const end=date(options.end??referenceDate),start=date(options.start??dayAt(Date.parse(end+'T00:00:00+08:00')-179*DAY_MS));
 if(start>end||(Date.parse(end)-Date.parse(start))/DAY_MS>=366)bad();
 const res=await db.batch([sql(db,REV_SQL,owner,room),sql(db,META_SQL,owner,room),
   sql(db,DAY_SQL,owner,room,start,end),sql(db,EVENT_SQL,owner,room,start,end)]);
 if(res.some(x=>!x.success)||res[3].results.length>10000)throw new HealthArchiveError(503,'HEALTH_ARCHIVE_UNAVAILABLE');
 const metadata=res[1].results[0]??null, groups=new Map(), days=new Map(), notes=[];
 const getDay=day=>{if(!days.has(day))days.set(day,empty(day));return days.get(day);};
 for(const row of res[2].results){
   const {value}=JSON.parse(row.value_json);
   const fields=groups.get(row.day)??new Map();
   groups.set(row.day,fields);
   if(!fields.has(row.field))fields.set(row.field,[]);
   fields.get(row.field).push({...row,value});
 }
 for(const [day,fields] of groups){
   const d=getDay(day),choices={};
   for(const [f,rows] of fields){
     const candidates=rows.filter(r=>r.value!==null&&!(r.value===0&&deviceZero.has(f))).sort(sortCandidates);
     if(candidates.length)choices[f]=candidates[0];
     const selected=choices[f];
     if(WATCH_KEYS.includes(f)){
       d.metricCoverage[f]=selected?.quality??'missing';
       if(['complete','partial'].includes(selected?.quality))d[f]=selected.value;
     }else if(selected?.quality==='complete')d[f]=selected.value;
   }
   // Individual verified metrics remain visible even if the newest data comes
   // from a partial export. Without an explicit state never call a day synced.
   if(d.watchStatus!=='synced'&&WATCH_KEYS.some(k=>['complete','partial'].includes(d.metricCoverage[k])&&d[k]!=null))d.watchStatus='partial';
   if(d.dietStatus!=='complete'){delete d.intakeKcal;delete d.macros;}
   if(d.dietStatus!=='partial')delete d.dietEstimate;
   // An alignment attestation belongs to the exact components in the same
   // source batch and may not be used after either component has changed.
   if(d.energyProvenance&&['restingKcal','activeKcal'].some(k=>!choices[k]||choices[k].quality!=='complete'||
      choices[k].batch_seq!==choices.energyProvenance?.batch_seq))delete d.energyProvenance;
 }
 for(const e of res[3].results){
   const {record}=JSON.parse(e.record_json);
   if(record===null)continue;
   if(e.kind==='note'){notes.push({...record,date:e.event_day});continue;}
   const d=getDay(e.event_day);
   const target={workout:'workouts',meal:'meals',body:'bodyRecords'}[e.kind];
   if(target)d[target].push(record);
   else if(e.kind==='sleep'){
     // The V5 contract can display one nightly sleep record, not a sum of
     // unrelated sessions or sources. Conflicting sessions show only summary.
     d._sleepRecords=(d._sleepRecords??[]).concat(record);
   }
 }
 for(const d of days.values()){
   if(d.meals.length&&d.dietStatus==='missing')d.dietStatus='partial';
   if(d.workouts.length&&d.trainingStatus==='unknown')d.trainingStatus='partial';
   if(d._sleepRecords?.length===1){
     const [r]=d._sleepRecords;
     if(d.sleepMinutes==null||d.metricCoverage.sleepMinutes!=='complete'||Math.abs(d.sleepMinutes-r.minutes)<=1){
       d.sleep=r;
       if(d.sleepMinutes==null){d.sleepMinutes=r.minutes;d.metricCoverage.sleepMinutes='partial';if(d.watchStatus!=='synced')d.watchStatus='partial';}
     }
   }
   delete d._sleepRecords;
   // V5 disallows contradictory explicit alias groups. Do not silently drop a
   // real activity; keep separately evidenced performances separate.
   const byCanonical=new Map();
   for(const w of d.workouts){const k=w.canonicalId;if(!byCanonical.has(k))byCanonical.set(k,[]);byCanonical.get(k).push(w);}
   for(const grouped of byCanonical.values()){
     if(grouped.length<2)continue;
     const sig=new Set(grouped.map(w=>canonical([w.type,w.minutes,w.start?timeAt(Date.parse(w.start)):w.startTime])));
     const stamps=new Set(grouped.filter(w=>w.start).map(w=>w.start));
     if(sig.size>1||stamps.size>1)for(const w of grouped)w.canonicalId=w.id;
   }
 }
 return {schemaVersion:1,timeZone:ZONE,referenceDate,startDate:start,endDate:end,
   sourceLabel:'私人健康档案',syncedAt:metadata?.observed_at??null,dataThrough:metadata?.data_through??null,
   expectedSyncLocalTime:null,revision:REV(res[0].results[0]?.seq),
   syncCoverage:{watch:metadata?.coverage??'unknown'},days:[...days.values()].sort((a,b)=>a.date.localeCompare(b.date)),notes};
}

const jsonHeaders={'content-type':'application/json; charset=utf-8','cache-control':'private, no-store',
 'x-content-type-options':'nosniff','referrer-policy':'no-referrer','vary':'Cookie, Authorization'};
const respond=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:jsonHeaders});
const bodyRevision=seq=>'be:'+Number(seq??0);
function bodyDate(v,now){
 const d=date(v);
 if(d>dayAt(now))bad();
 return d;
}
function bodyFields(raw){
 const fields=obj(raw,['weightKg','waistCm']), values={};
 if(!Object.keys(fields).length)bad();
 for(const [field,v] of Object.entries(fields)){
   const [max,precision]=field==='weightKg'?[500,2]:[300,1];
   const value=num(v,max,{required:true,positive:true});
   if(Number(value.toFixed(precision))!==value)bad();
   values[field]=value;
 }
 return values;
}
async function readBodyEntry(db,scope,d){
 const row=await sql(db,`SELECT batch_seq,record_json FROM health_archive_events
 WHERE owner=? AND room=? AND source_system=? AND stable_id=? AND event_day=? AND kind='body'
 ORDER BY batch_seq DESC LIMIT 1`,scope.owner,scope.room,MANUAL_BODY_SOURCE,'body:'+d,d).first();
 const r=row?JSON.parse(row.record_json).record:null;
 return {date:d,bodyRevision:bodyRevision(row?.batch_seq),fields:{weightKg:r?.weightKg??null,waistCm:r?.waistCm??null}};
}
async function readManualBodyReceipt(db,scope,batchId){
 return sql(db,`SELECT seq,source_revision FROM health_archive_batches
 WHERE owner=? AND room=? AND batch_id=? AND source_system=?`,scope.owner,scope.room,batchId,MANUAL_BODY_SOURCE).first();
}
function manualReceipt(seq,operationId,d,duplicate){
 return {status:'committed',operationId,date:d,bodyRevision:bodyRevision(seq),archiveRevision:REV(seq),duplicate};
}
async function commitBodyEntry(db,scope,raw,now){
 const {date:rawDate,operationId,expectedRevision,fields:rawFields}=obj(raw,['date','operationId','expectedRevision','fields']);
 const d=bodyDate(rawDate,now), fields=bodyFields(rawFields);
 if(typeof operationId!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(operationId))bad();
 if(typeof expectedRevision!=='string'||!/^be:(?:0|[1-9][0-9]{0,15})$/.test(expectedRevision)
   ||!Number.isSafeInteger(Number(expectedRevision.slice(3))))bad();
 const requestHash=await hash({date:d,expectedRevision,fields});
 const sourceRevision=d+'|'+expectedRevision.slice(3).padStart(20,'0')+'|'+requestHash;
 const batchId='owner-body:'+operationId;
 const replay=async()=>{
   const old=await readManualBodyReceipt(db,scope,batchId);
   if(!old)return null;
   if(old.source_revision!==sourceRevision)throw conflict();
   return manualReceipt(old.seq,operationId,d,true);
 };
 const firstReplay=await replay();if(firstReplay)return firstReplay;
 const current=await readBodyEntry(db,scope,d);
 if(current.bodyRevision!==expectedRevision){
   const duplicate=await replay();if(duplicate)return duplicate;
   throw conflict();
 }
 if(!Object.keys(fields).some(k=>fields[k]!==current.fields[k]))bad();
 const observedAt=new Date(now).toISOString(),stableId='body:'+d;
 try{
   const result=await applyHealthArchiveBatch(db,scope,{
     batchId,sourceKind:'measurement',sourceSystem:MANUAL_BODY_SOURCE,sourceRevision,observedAt,syncStatus:'complete',
     dayPatches:[],events:[{stableId,kind:'body',date:d,sourceRef:MANUAL_BODY_SOURCE+':'+d,versionAt:observedAt,
       record:{...current.fields,...fields,source:'本人录入'}}],
   },{ownerBodyCommand:true,now});
   return manualReceipt(result.revision.slice(3),operationId,d,result.duplicate);
 }catch(err){
   // Concurrent retries may compute different real acceptance times. The
   // stable request hash, not the batch's generated timestamps, decides replay.
   const duplicate=await replay();
   if(duplicate)return duplicate;
   throw err;
 }
}
async function readBodyCommand(req){
 const len=req.headers.get('content-length');
 if(len!=null&&/^\d+$/.test(len)&&Number(len)>BODY_WRITE_MAX)
   throw new HealthArchiveError(413,'HEALTH_ARCHIVE_BODY_TOO_LARGE');
 if(!req.body)bad();
 const reader=req.body.getReader(), bytes=new Uint8Array(BODY_WRITE_MAX);
 let size=0;
 try{
   for(;;){
     const part=await reader.read();if(part.done)break;
     if(size+part.value.byteLength>BODY_WRITE_MAX){
       void reader.cancel().catch(()=>{});
       throw new HealthArchiveError(413,'HEALTH_ARCHIVE_BODY_TOO_LARGE');
     }
     bytes.set(part.value,size); size+=part.value.byteLength;
   }
   try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,size)));}
   catch{bad();}
 }finally{reader.releaseLock();}
}
// Host supplies auth from its trusted gateway only; there is deliberately no
// token or fallback identity accepted from these browser handlers.
export async function handleHealthArchiveRead(req,env,checkIdentity){
 const u=new URL(req.url);
 const manual=u.pathname===BODY_ENTRY_PATH;
 if(!manual&&!['/api/health-archive/snapshot','/api/health-archive/revision'].includes(u.pathname))return null;
 if(req.method!=='GET'&&!(manual&&req.method==='POST'))return respond({error:'METHOD_NOT_ALLOWED'},405);
 try{
   if(req.headers.get('sec-fetch-site')==='cross-site'||
     req.headers.has('origin')&&req.headers.get('origin')!==u.origin)return respond({error:'FORBIDDEN_ORIGIN'},403);
   const principal=await checkIdentity(req,env);
   if(!principal?.identity)return respond({error:'AUTH_REQUIRED'},401);
   if(!principal.ownerReady||principal.identity!==principal.owner)return respond({error:'FORBIDDEN'},403);
   const scope=scopeOf(principal);
   if(manual){
     const now=Date.now();
     if(req.method==='GET'){
       if(u.searchParams.size!==1||!u.searchParams.has('date'))bad();
       return respond(await readBodyEntry(env.DB,scope,bodyDate(u.searchParams.get('date'),now)));
     }
     if(req.headers.get('origin')!==u.origin||req.headers.get('sec-fetch-site')!=='same-origin'||
        req.headers.get('x-stark-body-write')!=='1')return respond({error:'FORBIDDEN_ORIGIN'},403);
     if(!/^application\/json(?:\s*;\s*charset\s*=\s*utf-8)?$/i.test(req.headers.get('content-type')??''))
       return respond({error:'UNSUPPORTED_MEDIA_TYPE'},415);
     if(u.searchParams.size)bad();
     return respond(await commitBodyEntry(env.DB,scope,await readBodyCommand(req),now));
   }
   if(u.pathname.endsWith('/revision')){
     if(u.searchParams.size)bad();
     return respond(await readHealthArchiveRevision(env.DB,scope));
   }
   for(const k of u.searchParams.keys())if(!['start','end'].includes(k)||u.searchParams.getAll(k).length!==1)bad();
   return respond(await readHealthArchiveSnapshot(env.DB,scope,{start:u.searchParams.get('start')??undefined,
     end:u.searchParams.get('end')??undefined}));
 }catch(err){
   return err instanceof HealthArchiveError?respond({error:err.code},err.status):respond({error:'HEALTH_ARCHIVE_UNAVAILABLE'},503);
 }
}

const asObject=(properties,required=[])=>({type:'object',properties,required,additionalProperties:false});
const asString={type:'string'}, clockStamp={type:'string',format:'date-time'};
const dietRangeSchema=unit=>asObject({min:{type:'number',minimum:0},max:{type:'number',minimum:0},unit:{enum:[unit]}},['min','max','unit']);
const patchFields={
 ...Object.fromEntries(WATCH_KEYS.map(k=>[k,{type:['number','null']} ])),
 ...Object.fromEntries(Object.entries(STATES).map(([k,v])=>[k,{enum:[...v,null]}])),
 intakeKcal:{type:['number','null']},macros:{type:['object','null']},energyProvenance:{type:['object','null']},dietEstimate:{type:['object','null'],properties:{scope:{enum:['recorded']},kcal:dietRangeSchema('kcal'),carbs:dietRangeSchema('g'),protein:dietRangeSchema('g'),fat:dietRangeSchema('g')},required:['scope'],additionalProperties:false},
};
export const healthArchiveTools=[
 {
   name:'sync_health_archive_batch',
   description:'Owner-private authorized health archive import only. No browser writes, credentials, GPS, chat transcript dumps, or features outside the archive. Submit source-backed stable records; no guessed values or zero substitutions. Body at most 128 KiB. Returns a committed, idempotent receipt.',
   inputSchema:asObject({
     batchId:asString,sourceKind:{enum:KINDS},sourceSystem:asString,sourceRevision:asString,observedAt:clockStamp,
     dataThrough:{type:['string','null'],format:'date-time'},syncStatus:{enum:['complete','partial']},
     dayPatches:{type:'array',maxItems:30,items:asObject({
       date:{type:'string',format:'date'},fields:asObject(patchFields),metricCoverage:asObject(
         Object.fromEntries(WATCH_KEYS.map(k=>[k,{enum:COVER}]))),sourceRef:asString,correctionReason:asString,
     },['date','fields'])},
     events:{type:'array',maxItems:100,items:asObject({
       stableId:asString,kind:{enum:['meal','workout','sleep','body','note']},
       date:{type:['string','null'],format:'date'},sourceRef:asString,versionAt:clockStamp,
       revision:asString,reportedAt:clockStamp,correctionReason:asString,record:{type:['object','null']},
     },['stableId','kind','date','sourceRef','versionAt','record'])},
   },['batchId','sourceKind','sourceSystem','sourceRevision','observedAt','syncStatus','dayPatches','events']),
 },{
   name:'read_health_archive_revision',
   description:'Owner-private health archive ingestion revision only. Returns no personal measurements or record contents.',
   inputSchema:asObject({}),
 },
];
export async function invokeHealthArchiveTool(req,env,name,args,checkIdentity){
 if(!healthArchiveTools.some(t=>t.name===name))return null;
 const reply=(value,isError=false)=>({content:[{type:'text',text:JSON.stringify(value)}],...(isError?{isError:true}:{})});
 try{
   if(['origin','sec-fetch-site','sec-fetch-mode','sec-fetch-dest'].some(k=>req.headers.has(k)))
     throw new HealthArchiveError(403,'HEALTH_ARCHIVE_BROWSER_MCP_FORBIDDEN');
   // The integrations router provides the trusted gateway identity and scope.
   // A CLI bearer token alone is never accepted as a verified principal.
   const principal=await checkIdentity(req,env);
   if(!principal?.identity)throw new HealthArchiveError(401,'AUTH_REQUIRED');
   if(!principal.ownerReady||principal.identity!==principal.owner)throw new HealthArchiveError(403,'FORBIDDEN');
   if(name==='read_health_archive_revision'){obj(args??{},[]);return reply(await readHealthArchiveRevision(env.DB,principal));}
   return reply(await applyHealthArchiveBatch(env.DB,principal,args));
 }catch(err){
   return reply(err instanceof HealthArchiveError?{error:err.code,status:err.status}:{error:'HEALTH_ARCHIVE_UNAVAILABLE',status:503},true);
 }
}
