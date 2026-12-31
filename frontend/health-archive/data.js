/* Agent Workspace · 健康档案 | v5.0 | Offline synthetic fixture & owner-injected snapshot provider.
 * Script tag: window.StarkData. Node tests: require('./data.js').
 * Adapter contract and aggregation rules: docs/DATA_CONTRACT.md.
 */
(function (root, make) {
  'use strict';
  const api = make();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.StarkData = api;
})(typeof window === 'object' ? window : null, function () {
  'use strict';
  const TODAY = '2026-12-30', DAY_MS = 86400000, ZONE = 'Asia/Shanghai';
  const WATCH = '模拟手表', FOOD = '示例饮食日志', SCALE = '模拟体测', MANUAL = '本次演示补录';
  const TYPES = Object.freeze({strength:'力量训练',run:'跑步',ride:'骑行',other:'其他运动'});
  const macroKeys = ['carbs','protein','fat'];
  const finite = x => typeof x === 'number' && Number.isFinite(x);
  const known = xs => xs.filter(finite);
  const sum = xs => xs.reduce((a,b) => a+b,0);
  const nullableSum = xs => {const v=known(xs);return v.length?sum(v):null;};
  const mean = xs => {const v=known(xs);return v.length?sum(v)/v.length:null;};
  const copy = x => (x==null?x:JSON.parse(JSON.stringify(x)));
  const two = n => String(n).padStart(2,'0');
  function dateNum(s) {
    if (typeof s!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new Error('日期需为 YYYY-MM-DD。');
    const ms=Date.parse(s+'T00:00:00Z'); if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0,10)!==s) throw new Error('日期不存在。');
    return Math.floor(ms/DAY_MS);
  }
  function iso(day) { return new Date(day*DAY_MS).toISOString().slice(0,10); }
  function shiftDate(s,n){if(!Number.isInteger(n))throw new Error('偏移天数应为整数。');return iso(dateNum(s)+n);}
  function length(start,end){const n=dateNum(end)-dateNum(start)+1;if(n<=0||n>366)throw new Error('日期范围需为连续的 1–366 天。');return n;}
  function getRange(n,end=referenceDate()){if(!Number.isInteger(n)||n<1||n>366)throw new Error('区间应为 1–366 天。');return {start:shiftDate(end,1-n),end};}
  function previousRange(start,end){const n=length(start,end);return getRange(n,shiftDate(start,-1));}
  const START=shiftDate(TODAY,-179);
  const hm = m => two(Math.floor(((m%1440)+1440)%1440/60))+':'+two(((m%60)+60)%60);
  const minuteOfDay = s => {if(typeof s!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(s))throw new Error('时间需为 HH:mm。');return Number(s.slice(0,2))*60+Number(s.slice(3));};
  function localStamp(date,minute){return shiftDate(date,Math.floor(minute/1440))+'T'+hm(minute)+':00+08:00';}
  const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  function noise(day,seed) { const x=Math.sin((day+1991)*83.793 + seed*117.347)*10000; return x-Math.floor(x); }
  const intNoise=(d,k,a,b)=>a+Math.floor(noise(d,k)*(b-a+1));
  // Partition a total, preserving exact sums even if independent rounding would change them.
  function allocate(total,weights){const W=sum(weights),p=weights.map(w=>total*w/W),out=p.map(Math.floor),left=total-sum(out);
    const priority=p.map((x,i)=>({i,r:x-out[i]})).sort((a,b)=>b.r-a.r||a.i-b.i);for(let n=0;n<left;n++)out[priority[n].i]++;return out;}
  function macrosForKcal(kcal,day){
    let fat=clamp(Math.round(kcal*.28/9+intNoise(day,1,-4,4)),45,95);
    fat+=((kcal-9*fat)%4+4)%4;const protein=intNoise(day,2,114,142);
    return {carbs:(kcal-9*fat)/4-protein,protein,fat};
  }
  function energyPct(m){const empty={carbs:null,protein:null,fat:null};if(macroKeys.some(k=>!finite(m[k])))return empty;
    const kcal=m.carbs*4+m.protein*4+m.fat*9;if(kcal<=0)return empty;
    return {carbs:400*m.carbs/kcal,protein:400*m.protein/kcal,fat:900*m.fat/kcal};}
  const mealsTemplate=[
    ['早餐','07:50',['燕麦、牛奶与鸡蛋','全麦面包、酸奶与蓝莓','小米粥、豆腐与鸡蛋']],
    ['午餐','12:10',['米饭、牛肉与西兰花','荞麦面、鸡肉与蔬菜','米饭、番茄鱼与青菜']],
    ['加餐','16:20',['酸奶与香蕉','苹果、牛奶与坚果','蓝莓与原味酸奶']],
    ['晚餐','19:50',['米饭、烤鱼与时蔬','杂粮饭、鸡肉与青豆','牛肉面与拌蔬菜']]
  ];
  function makeMeals(date,idx,target,status){
    if(status==='missing')return [];
    const mac=macrosForKcal(target,idx),pp=allocate(mac.protein,[22,32,12,34]),ff=allocate(mac.fat,[20,36,10,34]),cc=allocate(mac.carbs,[24,35,12,29]);
    return mealsTemplate.map(([name,time,desc],i)=>({id:'sample:'+date+':meal:'+i,name,time,description:desc[(idx+i)%3],kcal:pp[i]*4+cc[i]*4+ff[i]*9,carbs:cc[i],protein:pp[i],fat:ff[i],source:FOOD})).slice(0,status==='partial'?2:4);
  }
  function makeSleep(date,idx,minutes){if(minutes==null)return null;const wake=422+intNoise(idx,5,-25,32),[deep,light,rem]=allocate(minutes,[21,56,23]);
    return {id:'sample:'+date+':sleep',start:localStamp(date,wake-minutes),end:localStamp(date,wake),minutes,stages:{deep,light,rem},source:WATCH};}
  function makeWorkout(date,idx,type,minutes,startTime,idSuffix='0'){
    const t=minuteOfDay(startTime), baseHR={strength:122,run:147,ride:137,other:109}[type];
    const hrSeries=Array.from({length:minutes+1},(_,i)=>{const phase=i/minutes;const ramp=Math.min(1,(.15+phase)/.28,Math.max(.0,(1.08-phase)/.17)); const v=74+(baseHR-71)*ramp+6*Math.sin(i*.24)+9*Math.sin(i*.57)+intNoise(idx,i+29,-5,5);return {minute:i,bpm:Math.round(v)};});
    const exercises=type==='strength'?[
      {name:'哑铃卧推',sets:4,reps:8,weightKg:20},{name:'坐姿划船',sets:3,reps:10,weightKg:40},{name:'绳索下压',sets:3,reps:12,weightKg:18}]:[];
    const id='sample:'+date+':session:'+idSuffix;
    return {id,canonicalId:id,type,name:({strength:'力量训练',run:'户外跑步',ride:'户外骑行',other:'快走'})[type],startTime,endTime:hm(t+minutes),
      start:localStamp(date,t),end:localStamp(date,t+minutes),minutes,avgHR:Math.round(mean(hrSeries.map(p=>p.bpm))),maxHR:Math.max(...hrSeries.map(p=>p.bpm)),
      activeKcal:Math.round(minutes*({strength:4.5,run:7.3,ride:6.1,other:3.4})[type]),source:WATCH,hrSeries,exercises};
  }
  const overlays=new Map(), inputIds=new Map();let nextId=1;const sampleDays=new Map();
  const weekSteps=[10840,6470,8190,6985,10060,6999,10950],weekSleep=[427,449,463,426,440,455,448],weekDiet=[2140,2040,2310,2100,2230,2050,2190];
  const weekW=[['run',42],null,['ride',56],null,['strength',64],null,['strength',60]];
  const orderedTime=(a,b)=>{const ta=a.timestamp?Date.parse(a.timestamp):NaN,tb=b.timestamp?Date.parse(b.timestamp):NaN;
    if(Number.isFinite(ta)&&Number.isFinite(tb))return ta-tb||String(a.id).localeCompare(String(b.id));
    if(Number.isFinite(ta))return -1;if(Number.isFinite(tb))return 1;
    const at=a.time||a.startTime,bt=b.time||b.startTime;
    if(at&&bt)return at.localeCompare(bt)||String(a.id).localeCompare(String(b.id));if(at)return -1;if(bt)return 1;
    return String(a.id).localeCompare(String(b.id));
  };
  // A mirrored manual record is linked only via explicit canonical id. Coincidental times/names never merge.
  function dedupeWorkouts(rows){const index=new Map();for(const rec of rows){const k=rec.canonicalId||rec.id;const current=index.get(k);
    if(!current)index.set(k,Object.assign({},rec,{sources:[rec.source],sourceRecordIds:[rec.id],exerciseSource:rec.source}));else {if(!current.sources.includes(rec.source))current.sources.push(rec.source);if(!current.sourceRecordIds.includes(rec.id))current.sourceRecordIds.push(rec.id);
      // Explicitly linked receipts may have different precision. Preserve all provenance and prefer the known/precise timestamp.
      if((!current.start&&rec.start)||(current.timePrecision==='minute'&&rec.timePrecision==='timestamp')){
        for(const f of ['start','end','startTime','endTime','timestamp','timePrecision'])current[f]=rec[f];
      }
      // Prefer an explicitly linked receipt's actual exercise rows if the first source has no set details.
      if(!(current.exercises||[]).length&&(rec.exercises||[]).length){current.exercises=rec.exercises;current.exerciseSource=rec.source;}
      }}
    return [...index.values()].sort(orderedTime);}
  function baseDay(date){
    const idx=dateNum(date)-dateNum(START); const inCoverage=idx>=0&&idx<180;
    if(!inCoverage)return {date,inCoverage:false,watchStatus:'unavailable',trainingStatus:'unknown',dietStatus:'missing',steps:null,activeKcal:null,restingHR:null,hrv:null,spo2:null,bodyRecords:[],meals:[],sleep:null,rawWorkouts:[]};
    const d=idx-173,latest=d>=0;const synced=latest||idx%29!==7;
    const dietStatus=latest?(d===3?'partial':'complete'):(idx%19===9?'missing':idx%9===4?'partial':'complete');
    const trainingStatus=synced?'complete':'unknown';
    let session=latest?weekW[d]:idx%7===0?['run',intNoise(idx,3,28,48)]:idx%7===2?['strength',intNoise(idx,4,40,67)]:idx%7===4?['ride',intNoise(idx,6,38,75)]:idx%7===6&&idx%3!==1?['other',intNoise(idx,8,23,44)]:null;
    const wd=synced&&session?makeWorkout(date,idx,session[0],session[1],latest&&d===6?'18:20':session[0]==='run'?'07:25':'17:40'):null;
    const rawWorkouts=wd?[wd]:[];if(wd&&(idx%8===0||d===6))rawWorkouts.push({...wd,id:wd.id+':mirror',source:'手动映射 · 模拟',hrSeries:[],exercises:[]});
    const steps=synced?(latest?weekSteps[d]:intNoise(idx,13,4300,8800)+(wd?intNoise(idx,16,100,3300):0)):null;
    const sleepMinutes=synced&&(latest||idx%11!==5)?(latest?weekSleep[d]:intNoise(idx,21,370,500)):null;
    const sleep=makeSleep(date,idx,sleepMinutes),meals=makeMeals(date,idx,latest?weekDiet[d]:intNoise(idx,17,1860,2470),dietStatus);
    const bodyRecords=idx%4===1?[{id:'sample:'+date+':body',time:'07:35',weightKg:+(73.6-idx*.008+noise(idx,22)*.8).toFixed(1),bodyFatPct:+(18.6-idx*.006+noise(idx,18)*.7).toFixed(1),source:SCALE}]:[];
    return {date,inCoverage:true,watchStatus:synced?'synced':'unsynced',trainingStatus,dietStatus,steps,
      // Simulated daily aggregate inclusive of workout, not a second sum of a watch record and an event total.
      activeKcal:synced?Math.max(wd?.activeKcal||0, Math.round(steps*.045+(wd?wd.minutes*2.2:0))):null,
      // Synthetic resting expenditure, independent of logged intake, with matched local-day coverage.
      // No individual basal-energy estimate is made in live mode.
      restingKcal:synced?(latest?[1791,1705,1728,1786,1721,1683,1824][d]:intNoise(idx,45,1690,1830)):null,
      energyProvenance:synced?{date,timeZone:ZONE,source:'模拟手表日能量分项',componentsAligned:true}:null,
      restingHR:synced?intNoise(idx,11,50,58):null,hrv:sleep?intNoise(idx,19,48,67):null,spo2:sleep?intNoise(idx,30,96,99):null,
      bodyRecords,meals,sleep,rawWorkouts};
  }
  // Normalized daily total preferred. A component sum is valid only when explicitly aligned:
  // same source/definition, same full Beijing calendar day, no coverage gap or overlap.
  function dailyEnergy(b,dietStatus,intakeKcal){
    const validActive=finite(b.activeKcal)&&b.activeKcal>=0;
    const validResting=finite(b.restingKcal)&&b.restingKcal>0;
    const full=k=>!b.metricCoverage||b.metricCoverage[k]==='complete';
    const hasTotal=finite(b.totalExpenditureKcal)&&b.totalExpenditureKcal>0;
    const explicitTotal=hasTotal&&full('totalExpenditureKcal');
    const p=b.energyProvenance||null;
    const aligned=!!p&&p.componentsAligned===true&&p.date===b.date&&p.timeZone===ZONE&&!!p.source;
    const validDirect=explicitTotal&&(!p||(p.date===b.date&&p.timeZone===ZONE))
      &&(!validActive||b.totalExpenditureKcal>=b.activeKcal)
      &&(!validResting||b.totalExpenditureKcal>=b.restingKcal);
    // Prefer the device's reported total, never add active or workout calories to it. If complete
    // components contradict an explicitly supplied total, expose unknown rather than silently substituting.
    const derived=!hasTotal&&aligned&&validActive&&validResting&&full('activeKcal')&&full('restingKcal');
    const totalExpenditureKcal=validDirect?b.totalExpenditureKcal:derived?b.restingKcal+b.activeKcal:null;
    const expenditureBasis=validDirect?'device-total':derived?'resting-plus-active':null;
    const intakeComplete=dietStatus==='complete'&&finite(intakeKcal);
    const energyDeficitKcal=finite(totalExpenditureKcal)&&intakeComplete?totalExpenditureKcal-intakeKcal:null;
    const statusFor=(value,key)=>finite(value)?(b.metricCoverage?.[key]==='partial'?'partial':'complete'):b.metricCoverage?.[key]==='partial'||b.watchStatus==='partial'?'partial':
      b.metricCoverage?.[key]==='missing'||b.watchStatus==='unavailable'?'missing':'unknown';
    return {restingKcal:validResting?b.restingKcal:null,totalExpenditureKcal,energyDeficitKcal,expenditureBasis,
      energyProvenance:p,
      energyCoverage:{active:statusFor(validActive?b.activeKcal:null,'activeKcal'),resting:statusFor(validResting?b.restingKcal:null,'restingKcal'),
        total:derived?'complete':statusFor(totalExpenditureKcal,'totalExpenditureKcal'),balance:finite(energyDeficitKcal)?'complete':
          dietStatus==='partial'||statusFor(totalExpenditureKcal,'totalExpenditureKcal')==='partial'?'partial':dietStatus==='missing'?'missing':'unknown'}};
  }
  // A manual correction takes priority for the field it actually contains.
  // Imports remain separately visible; no input or fallback invents a missing field.
  const ownerBodySource='owner-body-entry';
  const ownerBodyId=date=>ownerBodySource.length+':'+ownerBodySource+':body:'+date;
  function chooseBodyField(rows,date,key){
    const valid=rows.filter(r=>finite(r[key])&&r[key]>0);
    const manual=valid.find(r=>r.id===ownerBodyId(date));
    if(manual)return manual;
    const timed=valid.filter(r=>r.timestamp||r.time).sort(orderedTime);
    if(timed.length){
      const last=timed.at(-1);
      const latest=timed.filter(r=>(r.timestamp||r.time)===(last.timestamp||last.time));
      return latest.every(r=>r[key]===last[key])?last:null;
    }
    return valid.length&&valid.every(r=>r[key]===valid[0][key])?valid[0]:null;
  }
  function getDay(date=referenceDate()) {
    dateNum(date);let b; if(provider){b=liveSnapshot?.byDate.get(date)||emptyDay(date);}else{if(!sampleDays.has(date)&&date>=START&&date<=TODAY)sampleDays.set(date,baseDay(date));b=sampleDays.get(date)||baseDay(date);}
    const extra=provider?[]:(overlays.get(date)||[]),workouts=dedupeWorkouts(b.rawWorkouts.concat(extra.filter(x=>x.kind==='workout').map(x=>x.record)));
    const meals=b.meals.concat(extra.filter(x=>x.kind==='meal').map(x=>x.record)).sort(orderedTime);
    const bodyRecords=b.bodyRecords.concat(extra.filter(x=>x.kind==='body').map(x=>x.record)).sort(orderedTime);
    let dietStatus=b.dietStatus;if(meals.length&&dietStatus==='missing')dietStatus='partial';let trainingStatus=b.trainingStatus;if(workouts.length&&trainingStatus==='unknown')trainingStatus='partial';
    const mealSubtotalKcal=meals.length&&meals.every(m=>finite(m.kcal))?sum(meals.map(m=>m.kcal)):null;
    const authoritativeIntake=finite(b.intakeKcal)&&dietStatus!=='missing';
    const intakeKcal=authoritativeIntake?b.intakeKcal:mealSubtotalKcal;
    const intakeBasis=authoritativeIntake?'daily-total':finite(mealSubtotalKcal)?'meal-sum':null;
    // A verified host daily total may be delivered without all meal-detail rows. Do not use the
    // detail subset's macros as the whole day's nutrition or add the detail subtotal again.
    const mealDetailsMatch=!authoritativeIntake||(finite(mealSubtotalKcal)&&Math.abs(mealSubtotalKcal-intakeKcal)<=.01);
    const mealDetailsStatus=mealDetailsMatch&&meals.length&&b.detailCoverage!=='partial'&&b.detailCoverage!=='missing'?(dietStatus==='complete'?'complete':'partial'):
      meals.length?'partial':'missing';
    const energy=dailyEnergy(b,dietStatus,intakeKcal);
    const macros=b.dailyMacros??Object.fromEntries(macroKeys.map(k=>[k,mealDetailsMatch&&b.detailCoverage!=='partial'&&b.detailCoverage!=='missing'&&meals.length&&meals.every(m=>finite(m[k]))?sum(meals.map(m=>m[k])):null]));
    // A protein-only statistic must cover the whole food day and all recorded protein, but does
    // not require unrelated carbohydrate/fat/calorie fields. An authoritative partial-detail
    // daily energy total requires an authoritative protein total, rather than assuming all meals here.
    const proteinMealRosterKnown=b.detailCoverage!=='partial'&&b.detailCoverage!=='missing'&&
      (!authoritativeIntake||!finite(mealSubtotalKcal)||Math.abs(mealSubtotalKcal-intakeKcal)<=.01);
    const proteinForTrend=dietStatus!=='complete'?null:finite(b.dailyProteinG)?b.dailyProteinG:
      proteinMealRosterKnown&&meals.length&&meals.every(m=>finite(m.protein))?sum(meals.map(m=>m.protein)):null;
    const timeline=[];
    const eventClock=(r,field='time',stampField='timestamp')=>{const time=r[field]??null,stamp=r[stampField]??(time?localStamp(date,minuteOfDay(time)):null);
      return {time,timestamp:stamp,timePrecision:r.timePrecision||(stamp?(r[stampField]?'timestamp':'minute'):'unknown')};};
    if(b.sleep)timeline.push({id:b.sleep.id,type:'sleep',time:b.sleep.end?.slice(11,16)??null,timestamp:b.sleep.end??null,timePrecision:b.sleep.end?'timestamp':'unknown',title:'夜间睡眠',summary:'按醒来日归档'+(b.sleep.partial?' · 部分覆盖':''),source:b.sleep.source,record:b.sleep});
    for(const m of meals)timeline.push({id:m.id,type:'meal',...eventClock(m),title:m.name,summary:m.description,source:m.source,record:m});
    for(const w of workouts)timeline.push({id:w.id,type:'workout',...eventClock(w,'startTime','start'),title:w.name,summary:w.startTime?(w.startTime+(w.endTime?'–'+w.endTime:'')):'开始时间未记录',source:w.source,record:w});
    for(const r of bodyRecords)if(r.weightKg>0||r.waistCm>0){const {bodyFatPct,...visible}=r;timeline.push({id:r.id,type:'body',...eventClock(r),title:'身体测量',summary:r.weightKg>0?(r.waistCm>0?'体重 · 腰围':'体重记录'):'腰围记录',source:r.source,record:visible});}
    timeline.sort(orderedTime);
    const body={weightKg:chooseBodyField(bodyRecords,date,'weightKg')?.weightKg??null,waistCm:chooseBodyField(bodyRecords,date,'waistCm')?.waistCm??null};
    return copy({date,isDemo:!provider,inCoverage:b.inCoverage,watchStatus:b.watchStatus,trainingStatus,dietStatus,metricCoverage:b.metricCoverage||null,
      steps:b.steps,activeKcal:b.activeKcal,...energy,trainingMinutes:workouts.length?sum(workouts.map(w=>w.minutes)):(trainingStatus==='complete'?0:null),
      sleepMinutes:provider?b.sleepMinutes??null:b.sleep?.minutes??null,intakeKcal,intakeBasis,mealSubtotalKcal,dietEstimate:b.dietEstimate??null,mealDetailsStatus,restingHR:b.restingHR,hrv:b.hrv,spo2:b.spo2,body,
      workouts,meals,sleep:b.sleep,macros,proteinForTrend,macroEnergyPct:energyPct(macros),timeline});
  }
  function getDays(start,end){const n=length(start,end);return Array.from({length:n},(_,i)=>getDay(shiftDate(start,i)));}
  function summarize(start,end){const days=getDays(start,end),comp=days.filter(d=>d.dietStatus==='complete'&&finite(d.intakeKcal)),macroDays=comp.filter(d=>macroKeys.every(k=>finite(d.macros[k]))),
      eligible=days.filter(d=>d.trainingStatus==='complete'&&finite(d.steps)&&d.metricCoverage?.steps!=='partial'),exDays=eligible.filter(d=>d.trainingMinutes>0),restDays=eligible.filter(d=>d.trainingMinutes===0),
      sessions=days.flatMap(d=>d.workouts),trainTotal=nullableSum(days.map(d=>d.trainingMinutes)),
      macros=Object.fromEntries(macroKeys.map(k=>[k,mean(macroDays.map(d=>d.macros[k]))]));
    const trainingMix=Object.entries(TYPES).map(([type,label])=>{const rows=sessions.filter(w=>w.type===type),mins=sum(rows.map(w=>w.minutes));return {type,label,minutes:trainTotal===null?null:mins,sessions:trainTotal===null?null:rows.length,pct:trainTotal>0?100*mins/trainTotal:null,avgMinutes:mean(rows.map(w=>w.minutes))};});
    const trainingMean=mean(exDays.map(d=>d.steps)),restMean=mean(restDays.map(d=>d.steps)),hasTraining=days.some(d=>d.trainingStatus==='complete'||d.workouts.length);
    return {start,end,days,dayCount:days.length,avgSteps:mean(days.map(d=>d.steps)),totalTrainingMinutes:trainTotal,
      trainingDays:hasTraining?days.filter(d=>d.workouts.length).length:null,trainingSessions:hasTraining?sessions.length:null,
      avgIntakeKcal:mean(comp.map(d=>d.intakeKcal)),avgTotalExpenditureKcal:mean(days.map(d=>d.totalExpenditureKcal)),
      avgEnergyDeficitKcal:mean(days.map(d=>d.energyDeficitKcal)),avgSleepMinutes:mean(days.map(d=>d.sleepMinutes)),
      coverage:{steps:days.filter(d=>finite(d.steps)).length,stepsPartial:days.filter(d=>finite(d.steps)&&d.metricCoverage?.steps==='partial').length,sleepPartial:days.filter(d=>finite(d.sleepMinutes)&&d.metricCoverage?.sleepMinutes==='partial').length,training:days.filter(d=>d.trainingStatus==='complete').length,diet:comp.length,macros:macroDays.length,sleep:days.filter(d=>finite(d.sleepMinutes)).length,
        expenditure:days.filter(d=>finite(d.totalExpenditureKcal)).length,balance:days.filter(d=>finite(d.energyDeficitKcal)).length},
      trainingMix,macros,macroEnergyPct:energyPct(macros),watch:Object.fromEntries(['restingHR','hrv','spo2'].map(k=>[k,mean(days.map(d=>d[k]))])),
      trainingVsRestSteps:{training:trainingMean,rest:restMean,difference:finite(trainingMean)&&finite(restMean)?trainingMean-restMean:null,trainingN:exDays.length,restN:restDays.length}};
  }

  // Exact recorded repetitions and positive external load; never estimate 1RM, or infer unlogged sets.
  const positiveInteger=v=>Number.isInteger(v)&&v>0;
  function exerciseIdentity(x,convention){
    const exerciseId=x.exerciseId||null,name=x.name||null;
    if(!exerciseId&&(!name||name==='动作未命名'))return null;
    const loadConvention=convention||null,key=JSON.stringify([exerciseId?'id':'name',exerciseId||name,loadConvention]);
    const label=(name||exerciseId)+(exerciseId?'':' · 同名记录')+(loadConvention?' · '+loadConvention:' · 口径未注明');
    return {key,label,exerciseId,exerciseName:name||exerciseId,loadConvention};
  }
  function exerciseObservations(day){
    const out=[],uniqueSets=new Map(),ambiguous=new Set();
    const performed=x=>x.completion==null||x.completion==='performed';
    for(const w of day.workouts){
      if(w.type!=='strength')continue;
      for(const x of w.exercises||[]){
        if(!performed(x))continue;
        const actual=Array.isArray(x.setRecords)&&x.setRecords.length;
        const rows=actual?x.setRecords:[x];
        for(const set of rows){
          if(!performed(set)||!positiveInteger(set.reps)||!finite(set.weightKg)||set.weightKg<=0)continue;
          if(!actual&&!positiveInteger(x.sets))continue;
          const ident=exerciseIdentity(x,set.loadConvention||x.loadConvention);
          if(!ident)continue;
          const observation={...ident,reps:set.reps,loadKg:set.weightKg,observations:actual?1:x.sets,
            workoutId:w.id,source:set.source||x.source||w.exerciseSource||w.source};
          if(actual&&set.id){
            const k=JSON.stringify([w.canonicalId||w.id,set.id]),prev=uniqueSets.get(k);
            if(prev&&(prev.key!==observation.key||prev.reps!==observation.reps||prev.loadKg!==observation.loadKg))ambiguous.add(k);
            else if(!prev)uniqueSets.set(k,observation);
          }else out.push(observation);
        }
      }
    }
    // Explicit repeated IDs collapse; contradictory copies are omitted rather than cherry-picking load.
    for(const [k,row] of uniqueSets)if(!ambiguous.has(k))out.push(row);
    return out;
  }
  function getExerciseOptions(start,end){
    const choices=new Map();
    for(const day of getDays(start,end))for(const a of exerciseObservations(day)){
      let opt=choices.get(a.key);if(!opt){opt={key:a.key,label:a.label,exerciseId:a.exerciseId,exerciseName:a.exerciseName,loadConvention:a.loadConvention,repMap:new Map()};choices.set(a.key,opt);}
      let rp=opt.repMap.get(a.reps);if(!rp){rp={dates:new Set(),observations:0};opt.repMap.set(a.reps,rp);}rp.dates.add(day.date);rp.observations+=a.observations;
    }
    return [...choices.values()].sort((a,b)=>a.label.localeCompare(b.label)||a.key.localeCompare(b.key)).map(({repMap,...a})=>({...a,reps:[...repMap.entries()].sort((a,b)=>a[0]-b[0]).map(([reps,o])=>({reps,days:o.dates.size,observations:o.observations}))}));
  }
  function exerciseLoadTrend(start,end,{exerciseKey=null,reps=null}={}){
    const days=getDays(start,end);let chosen=null;const points=days.map(day=>{
      const rows=exerciseObservations(day).filter(r=>r.key===exerciseKey&&r.reps===reps);
      if(rows.length&&!chosen)chosen=rows[0];
      rows.sort((a,b)=>b.loadKg-a.loadKg||a.workoutId.localeCompare(b.workoutId));
      const best=rows[0]||null;
      return {date:day.date,loadKg:best?.loadKg??null,observations:sum(rows.map(r=>r.observations)),trainingStatus:day.trainingStatus,
        coverage:best?(day.trainingStatus==='complete'?'observed':'observed-partial'):day.trainingStatus==='complete'?'no-record':'unknown',
        source:best?.source??null,workoutId:best?.workoutId??null,exerciseName:best?.exerciseName??null,loadConvention:best?.loadConvention??null};
    });
    return {exerciseKey,label:chosen?.label??null,reps,exerciseName:chosen?.exerciseName??null,loadConvention:chosen?.loadConvention??null,points,
      coverage:{validDays:points.filter(p=>finite(p.loadKg)).length,totalDays:points.length,observations:sum(points.map(p=>p.observations))}};
  }
  function median(xs){
    const v=known(xs).sort((a,b)=>a-b),n=v.length;if(!n)return null;return n%2?v[(n-1)/2]:(v[n/2-1]+v[n/2])/2;
  }
  function measuredWeight(d){
    const chosen=chooseBodyField(d.timeline.filter(r=>r.type==='body').map(r=>r.record),d.date,'weightKg');
    return chosen?{date:d.date,kg:chosen.weightKg,source:chosen.source,recordId:chosen.id}:null;
  }
  function proteinTrend(start,end,options={}){
    // Need up to six prior days for each trailing 7-day window plus seven more for weight lookup.
    // All reads are in-memory normalized snapshot; outside archive coverage remains blank.
    const visible=getDays(start,end),history=getDays(shiftDate(start,-13),shiftDate(start,-1)),sequence=history.concat(visible),computed=[];
    const explicitGoal=Object.prototype.hasOwnProperty.call(options,'goalGPerKg')?options.goalGPerKg:liveSnapshot?.goals?.proteinGPerKg??null;
    const goalGPerKg=explicitGoal==null?null:(finite(explicitGoal)&&explicitGoal>0?explicitGoal:null);
    // Preserve a stale prior reference (for explanation only) if one exists outside the calculation
    // lookback within the already-loaded archive. Never use any measurement from the future.
    let weight=null;const archiveStart=provider?liveSnapshot?.startDate:START,archiveEnd=provider?liveSnapshot?.endDate:TODAY;
    if(archiveStart&&archiveEnd){const preEnd=archiveEnd<shiftDate(start,-14)?archiveEnd:shiftDate(start,-14);
      if(archiveStart<=preEnd)for(const d of getDays(archiveStart,preEnd)){const w=measuredWeight(d);if(w)weight=w;}}
    for(const d of sequence){
      const measured=measuredWeight(d);if(measured)weight=measured;
      const weightAgeDays=weight?dateNum(d.date)-dateNum(weight.date):null;
      const proteinGrams=d.dietStatus==='complete'?d.proteinForTrend:null;
      const status=d.dietStatus!=='complete'?'diet-incomplete':!finite(proteinGrams)?'protein-missing':
        !weight?'weight-missing':weightAgeDays>7?'weight-stale':'valid';
      const gPerKg=status==='valid'?proteinGrams/weight.kg:null;
      const prior=computed.slice(-6).map(p=>p.gPerKg),windowValues=known(prior.concat(gPerKg));
      const rollingValidDays=windowValues.length;
      computed.push({date:d.date,proteinGrams,weightKg:weight?.kg??null,weightDate:weight?.date??null,weightAgeDays,weightSource:weight?.source??null,weightRecordId:weight?.recordId??null,gPerKg,
        rollingMedianGPerKg:rollingValidDays>=3?median(windowValues):null,rollingValidDays,rollingWindowDays:7,status});
    }
    const points=computed.slice(history.length),valid=known(points.map(p=>p.gPerKg));
    return {points,goalGPerKg,rollingWindowDays:7,minRollingValidDays:3,
      coverage:{validDays:valid.length,totalDays:points.length,medianGPerKg:median(valid),minGPerKg:valid.length?Math.min(...valid):null,maxGPerKg:valid.length?Math.max(...valid):null}};
  }
  function nonneg(v,field,max,required=true){if(v==null||v===''){if(!required)return null;throw new Error('请填写'+field+'。');}
    if(typeof v==='string'&& !v.trim())throw new Error(field+'格式错误。');if(typeof v!=='number'&&typeof v!=='string')throw new Error(field+'格式错误。');
    const x=Number(v);if(!finite(x)||x<0||x>max)throw new Error(field+'应为 0–'+max+' 之间的数值。');return x;}
  function textField(value,def,max=80){if(value==null)return def;const v=String(value).trim();if(v.length>max)throw new Error('文字过长。');return v||def;}
  function addRecord(input) {
    if(provider){if(typeof provider.addRecord!=='function')throw new Error('宿主尚未开放真实记录写入。');return writeLive(input);}
    if(!input||typeof input!=='object')throw new Error('记录格式错误。');const {kind,date,time}=input;dateNum(date);const tm=minuteOfDay(time);
    let rec;
    if(kind==='meal'){const c=nonneg(input.carbs,'碳水克数',1000,false),p=nonneg(input.protein,'蛋白质克数',1000,false),f=nonneg(input.fat,'脂肪克数',1000,false);
      let kcal=nonneg(input.kcal,'摄入热量',20000,false);if(kcal==null){if([c,p,f].some(v=>v===null))throw new Error('请填写热量或三种营养素。');kcal=c*4+p*4+f*9;}
      rec={name:textField(input.name,'演示加餐'),time,description:textField(input.description,'手动添加的演示餐次',220),kcal,carbs:c,protein:p,fat:f,source:MANUAL};
    } else if(kind==='workout'){const minutes=nonneg(input.minutes,'训练时长',1440);if(!Number.isInteger(minutes)||minutes<1)throw new Error('训练时长需为 1–1440 分钟的整数。');
      const type=input.type||'other';if(!Object.prototype.hasOwnProperty.call(TYPES,type))throw new Error('未知训练类型。');
      rec={type,name:textField(input.name,TYPES[type]),startTime:time,endTime:hm(tm+minutes),start:localStamp(date,tm),end:localStamp(date,tm+minutes),minutes,avgHR:null,maxHR:null,activeKcal:nonneg(input.activeKcal,'训练活动热量',15000,false),source:MANUAL,hrSeries:[],exercises:[]};
    } else if(kind==='body'){const weightKg=nonneg(input.weightKg,'体重',500);if(!weightKg)throw new Error('体重需大于 0。');rec={time,weightKg,bodyFatPct:nonneg(input.bodyFatPct,'体脂率',100,false),waistCm:nonneg(input.waistCm,'腰围',300,false),source:MANUAL};
    } else throw new Error('仅支持饮食、运动或身体记录。');
    let link=null;if(kind==='workout'&&input.linkedWorkoutId!=null){
      const w=getDay(date).workouts.find(w=>w.id===input.linkedWorkoutId||w.sourceRecordIds.includes(input.linkedWorkoutId));if(!w)throw new Error('找不到同日的关联训练。');
      if(w.startTime!==time||w.minutes!==rec.minutes||w.type!==rec.type)throw new Error('关联训练的时间、时长或类型不一致，请先核对。');link=w.canonicalId||w.id;
    }
    while(inputIds.has('demo:local:'+nextId))nextId++;const id=input.id==null?'demo:local:'+nextId++:textField(input.id,'',160);if(!id||id.startsWith('sample:'))throw new Error('该记录编号无效或已保留。');
    const sig=JSON.stringify([kind,date,rec,link]);if(inputIds.has(id)){if(inputIds.get(id)!==sig)throw new Error('编号已用于内容不同的记录。');return {id,date,kind,duplicate:true};}
    inputIds.set(id,sig);rec.id=id;if(kind==='workout')rec.canonicalId=link||id;
    if(!overlays.has(date))overlays.set(date,[]);overlays.get(date).push({kind,record:rec});return {id,date,kind,duplicate:false};
  }

  // Host bridge: no default endpoint, credential, fetch, polling timer, filesystem access or localStorage.
  // The host owns authentication, the existing daily update, normalization, persistence and authorization.
  let provider=null,liveSnapshot=null,providerEpoch=0,requestSeq=0,phase='demo',lastAttemptAt=null,loadError=null;
  const observers=new Set();
  function currentBeijingDate(){return new Date(Date.now()+8*3600000).toISOString().slice(0,10);}
  function referenceDate(){return provider?(liveSnapshot?.referenceDate||currentBeijingDate()):TODAY;}
  function emptyDay(date){return {date,inCoverage:false,watchStatus:'unavailable',trainingStatus:'unknown',dietStatus:'missing',
    steps:null,activeKcal:null,restingKcal:null,totalExpenditureKcal:null,intakeKcal:null,energyProvenance:null,restingHR:null,hrv:null,spo2:null,sleepMinutes:null,bodyRecords:[],meals:[],sleep:null,rawWorkouts:[]};}
  function optionalNumber(x,name,max=1e9){if(x==null)return null;if(!finite(x)||x<0||x>max)throw new Error('快照数值非法：'+name);return x;}
  function safeLabel(x,fallback,max=120){if(x==null)return fallback;if(typeof x!=='string'||x.length>max||/[\u0000-\u001f\u007f]/.test(x))throw new Error('快照文本格式非法。');return x.trim()||fallback;}
  function requiredId(x){const id=safeLabel(x,null,200);if(!id||id.startsWith('sample:')||id.startsWith('demo:local:'))throw new Error('真实记录须有稳定的非演示编号。');return id;}
  function realList(xs,field,max=1000){if(xs==null)return [];if(!Array.isArray(xs)||xs.length>max)throw new Error('快照列表非法：'+field);return xs;}
  function instant(x,field){if(x==null)return null;if(typeof x!=='string'||!(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(x))||!Number.isFinite(Date.parse(x)))throw new Error('快照时间须含时区：'+field);
    dateNum(x.slice(0,10));minuteOfDay(x.slice(11,16));
    return new Date(Date.parse(x)+8*3600000).toISOString().slice(0,-1)+'+08:00';}
  function realRecord(x){if(!x||typeof x!=='object'||Array.isArray(x))throw new Error('快照记录格式非法。');return x;}
  const enumOr=(x,options,def)=>{if(x==null)return def;if(!options.includes(x))throw new Error('覆盖状态未知。');return x;};
  function knownClock(timestamp,time,date){
    const stamp=instant(timestamp,'事件时间');
    if(time!=null)minuteOfDay(time);
    if(stamp){if(stamp.slice(0,10)!==date)throw new Error('事件须按北京时间实际日期归档。');
      if(time!=null&&time!==stamp.slice(11,16))throw new Error('显式时间与事件时间戳不一致。');
      return {time:stamp.slice(11,16),timestamp:stamp,timePrecision:'timestamp'};}
    return time==null?{time:null,timestamp:null,timePrecision:'unknown'}:
      {time,timestamp:localStamp(date,minuteOfDay(time)),timePrecision:'minute'};
  }
  function normalizeExercise(x){
    realRecord(x);
    const completion=enumOr(x.completion,['performed','planned','unknown'],'performed');
    const result={name:safeLabel(x.name,'动作未命名',100),exerciseId:safeLabel(x.exerciseId,null,150),
      loadConvention:safeLabel(x.loadConvention,null,100),completion,source:safeLabel(x.source,null,120),
      sets:optionalNumber(x.sets,'组数',1000),reps:optionalNumber(x.reps,'次数',10000),weightKg:optionalNumber(x.weightKg,'重量',2000)};
    if(x.setRecords!=null)result.setRecords=realList(x.setRecords,'每组实际记录',1500).map(v=>{const r=realRecord(v);return {
      id:safeLabel(r.id,null,120),reps:optionalNumber(r.reps,'次数',10000),weightKg:optionalNumber(r.weightKg,'重量',2000),
      loadConvention:safeLabel(r.loadConvention,null,100),source:safeLabel(r.source,null,120),
      completion:enumOr(r.completion,['performed','planned','unknown'],'performed')};});
    return result;
  }
  function normalizeWorkout(v,date,source){
    const w=realRecord(v),id=requiredId(w.id),canonicalId=w.canonicalId==null?id:requiredId(w.canonicalId);
    const type=enumOr(w.type,Object.keys(TYPES),'other'),minutes=optionalNumber(w.minutes,'训练分钟',1440);
    if(minutes==null||!Number.isInteger(minutes)||minutes<1)throw new Error('训练记录需要有效分钟。');
    const clock=knownClock(w.start??w.timestamp,w.startTime,date),start=clock.timestamp,startTime=clock.time;
    const end=instant(w.end,'训练结束')||(start?new Date(Date.parse(start)+minutes*60000+8*3600000).toISOString().slice(0,-1)+'+08:00':null);
    if(w.endTime!=null)minuteOfDay(w.endTime);
    if(end&&w.endTime!=null&&w.endTime!==end.slice(11,16))throw new Error('训练结束时间不一致。');
    if(start&&end&&(Date.parse(end)<=Date.parse(start)||Math.abs((Date.parse(end)-Date.parse(start))/60000-minutes)>1))throw new Error('训练起止时间与时长不一致。');
    const sr=realList(w.hrSeries,'心率',10000).map(x=>{realRecord(x);const minute=optionalNumber(x.minute,'心率时间',minutes),bpm=optionalNumber(x.bpm,'心率',300);
      if(minute==null||!bpm)throw new Error('无效心率样本。');return {minute,bpm};}).sort((a,b)=>a.minute-b.minute);
    return {id,canonicalId,type,name:safeLabel(w.name,TYPES[type],100),start,end,startTime,endTime:end?.slice(11,16)??w.endTime??null,timestamp:start,timePrecision:clock.timePrecision,minutes,
      avgHR:optionalNumber(w.avgHR,'平均心率',300),maxHR:optionalNumber(w.maxHR,'最高心率',300),
      activeKcal:optionalNumber(w.activeKcal,'训练活动热量',15000),source:safeLabel(w.source,source),hrSeries:sr,
      exercises:realList(w.exercises,'训练动作',300).map(normalizeExercise)};
  }
  function normalizeMeal(v,date){const m=realRecord(v);const result={id:requiredId(m.id),name:safeLabel(m.name,'饮食记录',100),...knownClock(m.timestamp,m.time,date),
    description:safeLabel(m.description,'',220),source:safeLabel(m.source,'宿主饮食记录'),kcal:optionalNumber(m.kcal,'摄入热量',20000)};
    for(const k of macroKeys)result[k]=optionalNumber(m[k],k,1000);
    if(result.kcal==null&&macroKeys.every(k=>finite(result[k])))result.kcal=result.carbs*4+result.protein*4+result.fat*9;
    return result;}
  function normalizeSleep(v,date,source){if(v==null)return null;const r=realRecord(v),start=instant(r.start,'入睡'),end=instant(r.end,'醒来'),minutes=optionalNumber(r.minutes,'睡眠分钟',1440);
    if((end&&end.slice(0,10)!==date)||minutes==null||minutes<=0||(start&&end&&(Date.parse(end)<=Date.parse(start)||minutes>(Date.parse(end)-Date.parse(start))/60000+1)))throw new Error('睡眠须按北京时间醒来日归档，分钟及起止时间有效。');
    return {id:requiredId(r.id),start,end,minutes,source:safeLabel(r.source,source),stages:Object.fromEntries(['deep','light','rem'].map(k=>[k,optionalNumber(r.stages?.[k],k,1440)]))};}
  function normalizeBody(v,date){const r=realRecord(v);return {id:requiredId(r.id),...knownClock(r.timestamp,r.time,date),weightKg:optionalNumber(r.weightKg,'体重',500),bodyFatPct:optionalNumber(r.bodyFatPct,'体脂率',100),waistCm:optionalNumber(r.waistCm,'腰围',300),source:safeLabel(r.source,'宿主体测记录')};}
  function normalizeDay(x,source){
    realRecord(x);const date=x.date;dateNum(date);const watchStatus=enumOr(x.watchStatus,['synced','partial','unsynced','unavailable'],'unavailable'),
      trainingStatus=enumOr(x.trainingStatus,['complete','partial','unknown'],'unknown'),dietStatus=enumOr(x.dietStatus,['complete','partial','missing'],'missing');
    const b={...emptyDay(date),inCoverage:true,watchStatus,trainingStatus,dietStatus};
    // A successful request or an incomplete day's zero is not a complete measurement. A per-metric
    // known/complete declaration is required for watchStatus=partial. For other missing states, no metric.
    b.metricCoverage={};
    for(const k of ['steps','activeKcal','restingKcal','totalExpenditureKcal','restingHR','hrv','spo2','sleepMinutes']){
      const declared=enumOr(x.metricCoverage?.[k],['complete','partial','missing','unknown'],watchStatus==='synced'?'complete':'unknown');
      b.metricCoverage[k]=declared;
      const valid=(watchStatus==='synced'||watchStatus==='partial')&&['complete','partial'].includes(declared);
      b[k]=valid?optionalNumber(x[k],k,k==='spo2'?100:k==='sleepMinutes'?1440:1e9):null;
      if(['restingKcal','totalExpenditureKcal','restingHR','hrv','spo2'].includes(k)&&b[k]===0)b[k]=null; // device sentinel, not physiology
    }
    // Explicit host attestation needed to derive total from components. Invalid alignment is merely
    // unavailable energy, not a reason to erase valid steps, sleep or other records in this snapshot.
    if(x.energyProvenance!=null){
      const e=realRecord(x.energyProvenance);b.energyProvenance={date:safeLabel(e.date,null,10),timeZone:safeLabel(e.timeZone,null,80),
        source:safeLabel(e.source,null,120),componentsAligned:e.componentsAligned===true};
    }
    b.intakeKcal=dietStatus==='missing'?null:optionalNumber(x.intakeKcal,'日摄入热量',30000);
    if(x.dietEstimate!=null&&dietStatus==='partial'){
      const v=realRecord(x.dietEstimate);
      if(v.scope!=='recorded')throw new Error('估算仅适用于已记录摄入。');
      const ranges={scope:'recorded'};
      for(const k of ['kcal',...macroKeys]){
        if(v[k]==null)continue;
        const r=realRecord(v[k]),unit=k==='kcal'?'kcal':'g',lim=k==='kcal'?30000:4000;
        const min=optionalNumber(r.min,k,lim),max=optionalNumber(r.max,k,lim);
        if(min==null||max==null||max<min||r.unit!==unit)throw new Error('摄入估算区间非法。');
        ranges[k]={min,max,unit};
      }
      if(Object.keys(ranges).length>1)b.dietEstimate=ranges;
    }
    b.detailCoverage=enumOr(x.mealDetailsStatus,['complete','partial','missing','unknown'],'unknown');
    if(x.macros!=null){realRecord(x.macros);const dm=Object.fromEntries(macroKeys.map(k=>[k,optionalNumber(x.macros[k],k,4000)]));
      if(dietStatus==='complete'&&finite(dm.protein))b.dailyProteinG=dm.protein;
      if(dietStatus==='complete'&&macroKeys.every(k=>finite(dm[k])))b.dailyMacros=dm;
    }
    b.rawWorkouts=realList(x.workouts,'训练').map(w=>normalizeWorkout(w,date,source));
    b.meals=realList(x.meals,'饮食').map(v=>normalizeMeal(v,date));b.bodyRecords=realList(x.bodyRecords,'体测').map(v=>normalizeBody(v,date));
    b.sleep=normalizeSleep(x.sleep,date,source);
    if(b.sleep&&b.metricCoverage.sleepMinutes==='complete'){
      if(b.sleepMinutes!=null&&Math.abs(b.sleepMinutes-b.sleep.minutes)>1)throw new Error('睡眠摘要与归档记录不一致。');
      b.sleepMinutes=b.sleep.minutes;
    }
    // getDay must not use an observed partial sleep session as a verified daily KPI.
    if(b.sleep&&b.metricCoverage.sleepMinutes!=='complete'){
      b.sleep={...b.sleep,partial:true};
      if(b.sleepMinutes==null){b.sleepMinutes=b.sleep.minutes;b.metricCoverage.sleepMinutes='partial';}
    }
    const ids=new Map();
    for(const row of [...b.rawWorkouts,...b.meals,...b.bodyRecords,...(b.sleep?[b.sleep]:[])]){
      const old=ids.get(row.id);if(old)throw new Error('快照中记录编号重复。');ids.set(row.id,row);}
    const canonical=new Map();
    for(const w of b.rawWorkouts){const prev=canonical.get(w.canonicalId);if(prev&&((prev.start&&w.start&&((prev.timePrecision==='minute'||w.timePrecision==='minute')?prev.start.slice(0,16)!==w.start.slice(0,16):Date.parse(prev.start)!==Date.parse(w.start)))||prev.minutes!==w.minutes||prev.type!==w.type))throw new Error('重复训练关联存在冲突。');canonical.set(w.canonicalId,w);}
    return b;
  }
  function coverageCopy(x,depth=0){
    if(depth>4)throw new Error('syncCoverage 层级过深。');if(x==null||typeof x==='boolean')return x;
    if(typeof x==='string')return safeLabel(x,'',250);if(typeof x==='number'){if(!finite(x))throw new Error('覆盖统计非法。');return x;}
    if(Array.isArray(x))return realList(x,'同步覆盖',300).map(v=>coverageCopy(v,depth+1));if(typeof x==='object'){return Object.fromEntries(Object.entries(x).slice(0,100).map(([k,v])=>[safeLabel(k,'field',100),coverageCopy(v,depth+1)]));}throw new Error('同步覆盖格式非法。');
  }
  function validateSnapshot(raw){
    realRecord(raw);if(raw.schemaVersion!==1||raw.timeZone!==ZONE||raw.isDemo===true)throw new Error('宿主快照 schemaVersion=1 且 timeZone=Asia/Shanghai，禁止使用演示数据。');
    const sourceLabel=safeLabel(raw.sourceLabel,provider?.sourceLabel||'宿主健康记录');
    const startDate=raw.startDate,endDate=raw.endDate;length(startDate,endDate);
    const byDate=new Map();
    for(const row of realList(raw.days,'日记录',366)){const d=normalizeDay(row,sourceLabel);if(d.date<startDate||d.date>endDate||byDate.has(d.date))throw new Error('快照日期重复或超出声明区间。');byDate.set(d.date,d);}
    const dataThrough=instant(raw.dataThrough,'采样截止'),syncedAt=instant(raw.syncedAt,'同步完成');
    if(dataThrough&&syncedAt&&Date.parse(dataThrough)>Date.parse(syncedAt))throw new Error('采样截止不得晚于同步完成。');
    const referenceDate=raw.referenceDate??null;if(referenceDate)dateNum(referenceDate);
    const expectedSyncLocalTime=raw.expectedSyncLocalTime??null;if(expectedSyncLocalTime)minuteOfDay(expectedSyncLocalTime);
    return {byDate,startDate,endDate,sourceLabel,referenceDate,dataThrough,syncedAt,syncCoverage:coverageCopy(raw.syncCoverage??null),expectedSyncLocalTime,
      revision:safeLabel(raw.revision,null,160),goals:raw.goals&&finite(raw.goals.proteinGPerKg)&&raw.goals.proteinGPerKg>0?{proteinGPerKg:raw.goals.proteinGPerKg}:null};
  }
  function getSyncState(){
    const now=Date.now();const expected=liveSnapshot?.expectedSyncLocalTime||null;let overdue=false;
    if(expected&&liveSnapshot?.syncedAt){const local=new Date(now+8*3600000).toISOString(),day=local.slice(0,10),time=local.slice(11,16),due=localStamp(time>=expected?day:shiftDate(day,-1),minuteOfDay(expected));
      overdue=Date.parse(liveSnapshot.syncedAt)<Date.parse(due);}
    return {mode:provider?'live':'demo',phase,sourceLabel:liveSnapshot?.sourceLabel||provider?.sourceLabel||(provider?'宿主健康记录':'模拟记录'),
      dataThrough:liveSnapshot?.dataThrough??null,syncedAt:liveSnapshot?.syncedAt??null,lastAttemptAt,syncCoverage:copy(liveSnapshot?.syncCoverage??null),error:loadError,
      hasSnapshot:!!liveSnapshot,stale:!!liveSnapshot&&(phase==='error'||overdue),canWrite:provider?typeof provider.addRecord==='function':true,canUpload:!!provider&&typeof provider.uploadFiles==='function',
      expectedSyncLocalTime:expected,revision:liveSnapshot?.revision??null,startDate:liveSnapshot?.startDate??null,endDate:liveSnapshot?.endDate??null};
  }
  function notify(){const stat=getSyncState();for(const observer of [...observers])try{observer(copy(stat));}catch{/* one consumer cannot block other consumers */}}
  function subscribe(fn){if(typeof fn!=='function')throw new Error('订阅器需要函数。');observers.add(fn);return ()=>observers.delete(fn);}
  function installProvider(p){if(p!=null&&(typeof p!=='object'||Array.isArray(p)))throw new Error('宿主数据提供器格式非法。');
    if(p?.loadSnapshot!=null&&typeof p.loadSnapshot!=='function')throw new Error('loadSnapshot 需要函数。');
    if(p?.addRecord!=null&&typeof p.addRecord!=='function')throw new Error('addRecord 需要函数。');
    if(p?.uploadFiles!=null&&typeof p.uploadFiles!=='function')throw new Error('uploadFiles 需要函数。');
    provider=p==null?null:{sourceLabel:safeLabel(p.sourceLabel,'宿主健康记录'),loadSnapshot:p.loadSnapshot?.bind(p),addRecord:p.addRecord?.bind(p),uploadFiles:p.uploadFiles?.bind(p),expectedSyncLocalTime:p.expectedSyncLocalTime??null};
    providerEpoch++;requestSeq++;liveSnapshot=null;lastAttemptAt=null;loadError=null;phase=provider?'idle':'demo';notify();return getSyncState();
  }
  async function refresh({reason='manual'}={}){
    if(!provider||typeof provider.loadSnapshot!=='function')return getSyncState();
    const thisProvider=provider,epoch=providerEpoch,seq=++requestSeq;
    phase='loading';loadError=null;lastAttemptAt=new Date().toISOString();notify();
    try{const raw=await thisProvider.loadSnapshot({reason,timeZone:ZONE});if(epoch!==providerEpoch||seq!==requestSeq)return getSyncState();
      const next=validateSnapshot(raw);liveSnapshot=next;loadError=null;phase='ready';
    }catch(_){if(epoch!==providerEpoch||seq!==requestSeq)return getSyncState();phase='error';loadError='读取宿主数据失败或快照校验未通过。';}
    notify();return getSyncState();
  }
  async function writeLive(input){const p=provider,epoch=providerEpoch;const result=await p.addRecord(copy(input));if(epoch!==providerEpoch)throw new Error('宿主连接已切换，无法确认当前页面的写入状态。');
    if(!result||typeof result!=='object'||!result.id)throw new Error('宿主未返回有效写入回执。');
    await refresh({reason:'record-write'});return result;}
  async function uploadFiles(files){
    if(!provider||typeof provider.uploadFiles!=='function')throw new Error('宿主尚未开放真实数据上传。');
    if(files==null||typeof files==='string'||typeof files.length!=='number'||!Number.isInteger(files.length)||files.length<1||files.length>20)throw new Error('请选择 1–20 个数据文件。');
    const rows=Array.from(files);
    for(const f of rows){if(!f||typeof f.name!=='string'||!f.name||f.name.length>255||/[\\/\u0000-\u001f\u007f]/.test(f.name)||
      !Number.isSafeInteger(f.size)||f.size<0||typeof f.type!=='string'||typeof f.arrayBuffer!=='function')throw new Error('上传列表含无效文件。');}
    const p=provider,epoch=providerEpoch,raw=await p.uploadFiles(rows);
    if(epoch!==providerEpoch)throw new Error('宿主连接已切换，当前页面无法确认原上传回执。');
    if(!raw||typeof raw!=='object'||!['received','processing','completed','failed'].includes(raw.status))throw new Error('宿主未返回有效上传回执。');
    const receiptId=safeLabel(raw.receiptId,null,160);if(!receiptId)throw new Error('宿主未返回有效上传编号。');
    return {status:raw.status,receiptId,message:safeLabel(raw.message,null,220)};
  }
  return Object.freeze({version:'5.0.0',get isDemo(){return !provider;},get TODAY(){return referenceDate();},get referenceDate(){return referenceDate();},
    get START(){return provider?liveSnapshot?.startDate??null:START;},timeZone:ZONE,trainingTypes:TYPES,getDay,getDays,getRange,previousRange,shiftDate,summarize,addRecord,
    installProvider,refresh,getSyncState,subscribe,uploadFiles,getExerciseOptions,exerciseLoadTrend,proteinTrend});

});
