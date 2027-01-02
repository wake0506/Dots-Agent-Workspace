/* Agent Workspace · 健康档案 · 单日 | zero-dependency view, no network or storage. */
(function (global) {
  'use strict';
  const binding = new WeakMap();
  const num = value => typeof value === 'number' && Number.isFinite(value);
  const fmt = (value, dp = 0) => num(value) ? value.toLocaleString('zh-CN',{minimumFractionDigits:dp, maximumFractionDigits:dp}) : '—';
  const E = value => String(value == null ? '' : value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const attr = E;
  const paths = {
    back:'<path d="M19 12H5m6 6-6-6 6-6"/>', prev:'<path d="m14.5 6-6 6 6 6"/>', next:'<path d="m9.5 6 6 6-6 6"/>', plus:'<path d="M12 5v14m-7-7h14"/>',
    steps:'<ellipse cx="8" cy="8" rx="2.7" ry="5" transform="rotate(-15 8 8)"/><path d="m7.8 14 .2 2.4a1.6 1.6 0 0 0 3.2-.3l-.2-1.8"/><ellipse cx="16.2" cy="13.7" rx="2.5" ry="4.6" transform="rotate(12 16.2 13.7)"/><path d="m14 19-.2 1a1.4 1.4 0 0 0 2.7.5l.3-1.2"/>',
    strength:'<path d="m8 16 8-8m-9 2 7 7m-4-10 7 7"/><rect x="2" y="12" width="4" height="8" rx="1.3" transform="rotate(-45 4 16)"/><rect x="16" y="4" width="4" height="8" rx="1.3" transform="rotate(-45 18 8)"/>',
    food:'<path d="M5 3v5c0 2 1.1 3 3 3s3-1 3-3V3M8 3v18m11 0V3c-3 1-4.4 5.5-4.2 9.2H19"/>',
    meal:'<path d="M3 11h18c-.5 5-3.6 8-9 8s-8.5-3-9-8zm6 10h6M9 7c1-2-1-2.6 0-4m4 4c1-2-1-2.6 0-4"/>',
    sleep:'<path d="M19.9 14.3A8.6 8.6 0 0 1 9.7 4.1a8.4 8.4 0 1 0 10.2 10.2z"/>',
    watch:'<rect x="6" y="6" width="12" height="12" rx="4"/><path d="m8 6 1-4h6l1 4m-8 12 1 4h6l1-4m-4-10v4l2 1"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', check:'<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    edit:'<path d="m14.5 5.3 4.2 4.2m-12 8 1-4L16.9 4a1.8 1.8 0 0 1 2.5 0l.6.6a1.8 1.8 0 0 1 0 2.5l-9.6 9.2-3.7 1.2zM4 6v13a1 1 0 0 0 1 1h13"/>',
    body:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 9a6 6 0 0 1 10 0l-5 4-5-4zm5 1.5 1.5-2"/>',
    run:'<circle cx="15" cy="4" r="2"/><path d="m8 11 4-4 3 2 4 1m-7-3-2 6 4 3 1 5m-5-8-3 5H3"/>',
    ride:'<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="m6 16 4-7 4 7H6m7-10h3l2 10M8 8h4"/>',
    pulse:'<path d="M2 12h4l3-7 4 14 3-9 2 2h4"/>', list:'<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r=".5"/><circle cx="4" cy="12" r=".5"/><circle cx="4" cy="18" r=".5"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>', arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>', lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'
  };
  function icon(name,size=18){return '<svg class="day-icon" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.list)+'</svg>';}
  const estRange=r=>r&&num(r.min)&&num(r.max)?(r.min===r.max?'约 '+fmt(r.min,r.unit==='kcal'?0:1):fmt(r.min,r.unit==='kcal'?0:1)+'–'+fmt(r.max,r.unit==='kcal'?0:1))+' '+r.unit:'—';
  const minuteLabel = n => num(n)?String(Math.floor(n/60))+' 小时 '+String(Math.round(n%60)).padStart(2,'0')+' 分':'—';
  const isoDay = s => String(s).slice(0,10);
  const hhmm = s => { const x=String(s||'').match(/(?:T|^)(\d{2}:\d{2})/);return x?x[1]:'—'; };
  function deadlineClock(s,delta){const m=String(s||'').match(/^(\d\d):(\d\d)/);if(!m||!num(delta))return null;const v=((+m[1]*60 + +m[2] + Math.round(delta))%1440+1440)%1440;return String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0');}
  const tone = ['#008C8C','#58636B','#ADB8BF','#7CA7A6','#717D80','#B5CAC9'];
  const valUnit = (v,u) => '<strong>'+fmt(v)+'</strong>'+(num(v)?' <small>'+E(u)+'</small>':'');
  function button(action,label,content,cls='',opts=''){return '<button type="button" class="'+cls+'" data-day-action="'+attr(action)+'" aria-label="'+attr(label)+'" '+opts+'>'+content+'</button>';}
  function segment(items,key,action,label){return '<div class="sf-segment day-segment" role="group" aria-label="'+E(label)+'">'+items.map(([v,n])=>button(action,n,E(n),'', 'data-value="'+attr(v)+'" aria-pressed="'+(v===key)+'"')).join('')+'</div>';}
  function microSeries(values,bar=false){
    // Calendar spacing is preserved, and null observations break the line.
    const valid=values.filter(num);if(!valid.length)return '';
    const W=86,H=34,p=3, min=bar?0:Math.min(...valid),max=Math.max(...valid);
    const Y=n=>H-p-(max===min ? (bar?(max>0?1:0):.5) : (n-min)/(max-min))*(H-2*p);
    const X=i=>p+(W-p*2)*i/Math.max(values.length-1,1);
    let art='';
    if(bar) {art=values.map((n,i)=>num(n)?'<rect x="'+(4+i*11.5)+'" y="'+Y(n).toFixed(1)+'" width="7" height="'+Math.max(1,H-p-Y(n)).toFixed(1)+'" rx="3.5" fill="'+(i===values.length-1?'#008C8C':'#ADB8BF')+'"/>':'').join('');}
    else {let lines=[],s=[];for(let i=0;i<values.length;i++){if(!num(values[i])){if(s.length)lines.push(s);s=[];continue;}s.push([X(i),Y(values[i])]);}if(s.length)lines.push(s);art=lines.map(a=>'<polyline points="'+a.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')+'" fill="none" stroke="#008C8C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'+ (a.length===1?'<circle cx="'+a[0][0]+'" cy="'+a[0][1]+'" r="2" fill="#008C8C"/>':'')).join('');const last=values.length-1;if(num(values[last]))art+='<circle cx="'+X(last)+'" cy="'+Y(values[last])+'" r="3.2" fill="#008C8C" stroke="#fff" stroke-width="1.2"/>';}
    return '<svg class="day-spark" viewBox="0 0 86 34" width="86" height="34" aria-hidden="true">'+art+'</svg>';
  }
  function sleepRing(n,goal){if(!num(n)||!num(goal)||goal<=0)return '';const pct=Math.min(1,Math.max(0,n/goal))*100;return '<svg class="day-sleep-ring" width="49" height="49" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="23" fill="none" stroke="#DCE4E4" stroke-width="5"/><circle cx="28" cy="28" r="23" fill="none" stroke="#008C8C" stroke-width="5" stroke-linecap="round" pathLength="100" stroke-dasharray="'+pct.toFixed(1)+' 100" transform="rotate(-90 28 28)"/><g transform="translate(17 17)" fill="none" stroke="#156D70" stroke-width="1.7">'+paths.sleep+'</g></svg>';}
  function kpi(ico,label,main,graphic,foot,value){return '<article class="sf-kpi day-kpi"><div class="sf-kpi-inner"><div class="day-kpi-label">'+icon(ico,19)+'<span>'+E(label)+'</span></div><div class="day-kpi-row"><div class="sf-value day-kpi-value">'+main+'</div><div class="day-kpi-art">'+graphic+'</div></div></div><div class="sf-kpi-footer"><span>'+E(foot)+'</span><span class="day-kpi-trail">'+E(value)+'</span></div></article>';}
  function kpis(day,D,mode){
    const prev=D.summarize(D.shiftDate(day.date,-7),D.shiftDate(day.date,-1));const week=D.getDays(D.shiftDate(day.date,-6),day.date);
    const delta=num(prev.avgSteps)&&num(day.steps)?Math.round(day.steps-prev.avgSteps):null;
    const short=(v,u)=>fmt(v)+(num(v)?' <small class="sf-unit">'+u+'</small>':'');
    const s=day.sleepMinutes, goal=mode==='demo'?480:D.sleepGoalMinutes;
    const miniMacro=macroRings(day.macroEnergyPct||{},[['carbs','碳水化合物'],['protein','蛋白质'],['fat','脂肪']],true);

    return '<section class="sf-kpis day-kpis" aria-label="单日核心指标">'+[
      kpi('steps',day.metricCoverage?.steps==='partial'?'已记录步数（部分）':'当日步数',short(day.steps,'步'),microSeries(week.map(d=>d.steps)),'较此前 7 日均值',day.metricCoverage?.steps!=='partial'&&!prev.coverage.stepsPartial&&num(delta)?(delta>0?'+':'')+fmt(delta)+' 步':(day.watchStatus==='unsynced'?'未同步':'无可比')),
      kpi('strength',day.trainingStatus==='partial'?'已记训练':'当日训练',short(day.trainingMinutes,'分钟'),microSeries(week.map(d=>d.trainingMinutes),true),day.workouts.length===1?(day.workouts[0].name||'运动记录'):'训练记录',day.workouts.length===1?readTime(day.workouts[0]):(day.workouts.length?day.workouts.length+' 次'+(day.trainingStatus==='complete'?'':' · 已记录'):(day.trainingStatus==='complete'?'已确认无训练':'记录未齐'))),
      kpi('food',day.dietEstimate?.kcal&&!num(day.intakeKcal)?'已记摄入估算':day.dietStatus==='partial'?'已记饮食摄入':'饮食摄入',num(day.intakeKcal)?short(day.intakeKcal,'kcal'):day.dietEstimate?.kcal?'<span class="day-estimate-value">'+E(estRange(day.dietEstimate.kcal))+'</span>':'—',miniMacro,day.meals.length?day.meals.length+' 条餐次记录':'饮食记录',({complete:'已记完整',partial:'部分记录',missing:'未记录'})[day.dietStatus]||'未记录'),
      kpi('sleep',day.metricCoverage?.sleepMinutes==='partial'?'已记录睡眠（部分）':'昨夜睡眠',num(s)?Math.floor(s/60)+'<small class="sf-unit">小时</small> '+fmt(s%60)+'<small class="sf-unit">分</small>':'—',sleepRing(s,goal),num(goal)?'目标 '+fmt(goal/60,goal%60?1:0)+' 小时':'睡眠记录',num(s)?(num(goal)&&goal>0?fmt(s/goal*100)+'%':'已记录'):(day.watchStatus==='unsynced'?'未同步':'未记录'))
    ].join('')+'</section>';
  }
  // Timeline ordering follows the timestamp returned by the data adapter. Explicit HH:mm
  // values have known minute precision; unknown time entries remain unknown and sort last.
  function chronology(row,date){
    const stamp=row.timestamp||(row.type==='sleep'?row.record?.end:row.type==='workout'?row.record?.start:row.record?.timestamp);
    if(typeof stamp==='string'&&/T.*(?:Z|[+-]\d{2}:\d{2})$/.test(stamp)){
      const ms=Date.parse(stamp);if(Number.isFinite(ms))return ms;
    }
    if(typeof row.time==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(row.time))return Date.parse(date+'T'+row.time+(row.time.length===5?':00':'')+'+08:00');
    return Infinity;
  }
  function sortTimeline(list,date){return [...list].sort((a,b)=>{const delta=chronology(a,date)-chronology(b,date);return delta||String(a.id).localeCompare(String(b.id));});}
  function timelineTime(row,date){
    const stamp=chronology(row,date);if(!Number.isFinite(stamp))return '—';
    return new Date(stamp+8*3600000).toISOString().slice(11,16);
  }
  function eventIcon(row){if(row.type==='workout')return ({run:'run',ride:'ride',strength:'strength'})[row.record?.type]||'pulse';return ({meal:'meal',sleep:'sleep',body:'body'})[row.type]||'list';}
  function eventValue(row){const r=row.record||{};switch(row.type){case 'workout':return valUnit(r.minutes,'分钟');case 'meal':return valUnit(r.kcal,'kcal');case 'sleep':return num(r.minutes)?'<strong>'+Math.floor(r.minutes/60)+'</strong><small> 小时 </small><strong>'+fmt(r.minutes%60)+'</strong><small> 分</small>':'—';case 'body':return num(r.weightKg)?'<strong>'+fmt(r.weightKg,2)+'</strong><small> kg</small>':num(r.waistCm)?'<strong>'+fmt(r.waistCm,1)+'</strong><small> cm</small>':'—';default:return '';}}
  function timeline(day,rows,filter,selected,canWrite){
    const sourceCounts=new Map();for(const e of day.timeline){const source=e.source||'来源未标注';sourceCounts.set(source,(sourceCounts.get(source)||0)+1);}
    const sourceSummary=[...sourceCounts].map(([n,c])=>n+' '+c+' 条').join(' · ');
    const html=rows.map(row=> '<button type="button" class="day-event" data-day-action="pick" data-value="'+attr(row.id)+'" title="'+attr(row.source||'来源未标注')+'" aria-pressed="'+(row.id===selected?.id)+'"><time class="day-time"'+(!Number.isFinite(chronology(row,day.date))?' title="时间未记录"':'')+'>'+E(timelineTime(row,day.date))+'</time><span class="day-event-icon">'+icon(eventIcon(row),19)+'</span><span class="day-event-info"><b>'+E(row.title)+'</b><span>'+E(row.summary||row.source||'')+'</span></span><span class="day-event-value">'+eventValue(row)+'</span><span class="day-chevron">'+icon('next',14)+'</span></button>').join('');
    const empty=day.watchStatus==='unsynced'?'手表未同步':(filter==='meal'?'无饮食记录':filter==='workout'?'无运动记录':'暂无记录');
    return '<section class="sf-card day-timeline" aria-label="当日记录"><div class="sf-card-head day-timeline-head"><div class="day-title-line"><h2>当日记录</h2><span class="day-count">'+rows.length+' 条</span></div>'+segment([['all','全部'],['meal','饮食'],['workout','运动']],filter,'filter','记录类型')+'</div><div class="day-events"'+(rows.length>6?' data-long tabindex="0" aria-label="当日记录列表"':'')+'>'+(html||'<div class="day-empty">'+icon('calendar',25)+'<p>'+E(empty)+'</p></div>')+'</div><div class="day-foot day-timeline-foot"><span class="day-source" title="'+attr(sourceSummary)+'">'+icon('list',15)+E(sourceSummary||'暂无来源')+'</span>'+(canWrite?button('addMeal','补记饮食',icon('plus',14)+' 补记饮食','day-link'):'')+'</div></section>';
  }
  const stat=(label,n,u,dec=0)=>'<div class="day-stat"><span>'+E(label)+'</span><b>'+fmt(n,dec)+(num(n)?' <small>'+E(u)+'</small>':'')+'</b></div>';
  const readTime=r=>{const start=hhmm(r.startTime),end=hhmm(r.endTime);return start==='—'&&end==='—'?'时间未记录':start+' – '+(r.start&&r.end&&isoDay(r.start)!==isoDay(r.end)?'次日 ':'')+end;};
  function hrGraphic(w){
    const data=(Array.isArray(w.hrSeries)?w.hrSeries:[]).filter(p=>num(p.minute)&&num(p.bpm)&&p.bpm>0).sort((a,b)=>a.minute-b.minute);
    if(data.length<2)return '<div class="day-empty day-empty-short">'+icon('pulse',24)+'<p>无心率数据</p></div>';
    const plot={x:43,y:25,r:690,b:166}, W=707,H=198;const minMinute=data[0].minute,maxMinute=data[data.length-1].minute;const [minB,maxB]=data.reduce(([lo,hi],p)=>[Math.min(lo,p.bpm),Math.max(hi,p.bpm)],[Infinity,-Infinity]);const lo=Math.max(0,Math.floor((minB-3)/20)*20),hi=Math.max(lo+20,Math.ceil((maxB+3)/20)*20);
    const X=t=>plot.x+(t-minMinute)/Math.max(1,maxMinute-minMinute)*(plot.r-plot.x);
    const Y=b=>plot.b-(b-lo)/(hi-lo)*(plot.b-plot.y);
    const pts=data.map(p=>({x:X(p.minute),y:Y(p.bpm),bpm:p.bpm,stamp:deadlineClock(w.startTime,p.minute)||'第 '+fmt(p.minute)+' 分钟'}));
    const path=pts.map((p,i)=>(i?'L':'M')+p.x.toFixed(2)+' '+p.y.toFixed(2)).join(' ');
    const yt=Array.from({length:5},(_,i)=>{const v=lo+(hi-lo)*i/4;const y=Y(v);return '<line class="day-hr-gridline" x1="'+plot.x+'" x2="'+plot.r+'" y1="'+y+'" y2="'+y+'" stroke="#B8C5C7" stroke-opacity=".48" stroke-dasharray="3 4"/><text x="'+(plot.x-10)+'" y="'+(y+4)+'" text-anchor="end">'+fmt(v)+'</text>';}).join('');
    const xt=Array.from({length:7},(_,i)=>{const m=minMinute+(maxMinute-minMinute)*i/6;return '<text x="'+X(m).toFixed(2)+'" y="190" text-anchor="'+(i===0?'start':i===6?'end':'middle')+'">'+E(deadlineClock(w.startTime,m)||fmt(m)+'′')+'</text>';}).join('');
    const peak=pts.findIndex(p=>p.bpm===maxB);
    const pointAttr=attr(JSON.stringify(pts));const clockLabel=attr(readTime(w));
    return '<div class="day-hr" role="group" tabindex="0" aria-label="心率随时间变化，'+clockLabel+'。用左右方向键查看各采样点。" data-hr-points="'+pointAttr+'" data-peak="'+peak+'"><svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" role="img" aria-label="运动心率折线图，纵轴每分钟心跳数，横轴时间"><defs><linearGradient id="stark-day-hr-wash" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#008C8C" stop-opacity=".23"/><stop offset="1" stop-color="#008C8C" stop-opacity=".025"/></linearGradient></defs><g class="day-hr-axis" fill="#53646C" font-size="12" font-family="ui-monospace, monospace">'+yt+xt+'</g><path d="'+path+' L'+pts.at(-1).x.toFixed(2)+' '+plot.b+' L'+pts[0].x.toFixed(2)+' '+plot.b+' Z" fill="url(#stark-day-hr-wash)"/><path class="day-hr-trace" d="'+path+'" fill="none" stroke="#008C8C" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><g data-hr-focus aria-hidden="true"><line data-hr-guide y2="'+plot.b+'" stroke="#008C8C" stroke-dasharray="3 3" opacity=".65"/><circle data-hr-dot r="4.5" stroke="#fff" stroke-width="2" fill="#008C8C"/><g data-hr-tag><rect rx="6" width="74" height="24" fill="#273336"/><text data-hr-label x="37" y="16.5" text-anchor="middle" fill="white" font-size="12.5" font-family="ui-monospace, monospace"></text></g></g></svg><span class="day-sr" data-hr-readout aria-live="polite"></span></div>';
  }
  function liftTable(w){
    const rows=Array.isArray(w.exercises)?w.exercises:[];
    if(!rows.length)return '<div class="day-empty day-empty-short">'+icon('strength',24)+'<p>无动作明细</p></div>';
    return '<div class="day-lifts"><table><caption class="day-sr">本次力量训练的动作明细</caption><thead><tr><th scope="col">动作</th><th scope="col">组数</th><th scope="col">次数 / 组</th><th scope="col">记录重量</th></tr></thead><tbody>'+rows.map(x=>'<tr><th scope="row">'+E(x.name)+'</th><td>'+fmt(x.sets)+'</td><td>'+fmt(x.reps)+'</td><td>'+fmt(x.weightKg,num(x.weightKg)&&x.weightKg%1?1:0)+(num(x.weightKg)?' kg':'')+'</td></tr>').join('')+'</tbody></table></div>';
  }
  function workoutPanel(row,mode){
    const w=row.record, sourceText=Array.isArray(w.sources)&&w.sources.length?w.sources.join(' / '):(row.source||w.source||'来源未标注');
    return '<section class="sf-card day-inspector" aria-label="运动训练详情"><div class="sf-card-head day-inspector-head"><div class="day-title-line"><h2>'+E(w.name||row.title)+'</h2><span class="day-inspector-period">'+E(readTime(w))+'</span></div>'+segment([['heart','心率'],['sets','训练动作']],mode,'workout-tab','训练详情')+'</div><div class="day-stats">'+stat('平均心率',w.avgHR,'bpm')+stat('最高心率',w.maxHR,'bpm')+stat('活动热量',w.activeKcal,'kcal')+'</div>'+(mode==='sets'?liftTable(w):hrGraphic(w))+'<div class="day-inspector-meta" title="'+attr(sourceText)+'"><span>'+E(sourceText)+'</span></div></section>';
  }
  const note=(text)=>'<p class="day-detail-note">'+E(text)+'</p>';
  const detailHead=(row)=>'<div class="sf-card-head"><div class="day-title-line"><h2>'+E(row.title)+'</h2><time class="day-inspector-period">'+E(row.time||'—')+'</time></div><span class="day-kind-glyph">'+icon(eventIcon(row),22)+'</span></div>';
  function anyPanel(row,mode){
    if(!row)return '<section class="sf-card day-inspector day-empty-panel"><h2>记录详情</h2><div class="day-empty">'+icon('list',26)+'<p>暂无记录</p></div></section>';
    if(row.type==='workout')return workoutPanel(row,mode);
    const r=row.record||{}, stamp='<div class="day-inspector-meta">'+icon(row.type==='sleep'?'watch':'edit',14)+'<span>'+E(row.source||r.source||'来源未标注')+'</span></div>';
    if(row.type==='meal')return '<section class="sf-card day-inspector day-record-detail" aria-label="餐次详情">'+detailHead(row)+'<div class="day-record-hero"><strong>'+fmt(r.kcal)+'</strong> <span>kcal</span></div>'+((r.description||row.summary)?note(r.description||row.summary):'')+'<div class="day-stats">'+stat('碳水化合物',r.carbs,'g')+stat('蛋白质',r.protein,'g')+stat('脂肪',r.fat,'g')+'</div>'+stamp+'</section>';
    if(row.type==='sleep'){const same=isoDay(r.start)===isoDay(r.end);return '<section class="sf-card day-inspector day-record-detail" aria-label="睡眠详情">'+detailHead(row)+'<div class="day-record-hero"><strong>'+E(minuteLabel(r.minutes))+'</strong></div>'+note((r.start&&r.end?(same?'当日 ':'前一晚 ')+hhmm(r.start)+' 入睡，'+hhmm(r.end)+' 醒来':'起止时间未记录')+' · 按醒来日'+(r.partial?' · 部分覆盖':''))+'<div class="day-stats">'+stat('深睡',r.stages?.deep,'分钟')+stat('浅睡',r.stages?.light,'分钟')+stat('快速眼动',r.stages?.rem,'分钟')+'</div>'+stamp+'</section>';}
    return '<section class="sf-card day-inspector day-record-detail" aria-label="身体记录详情">'+detailHead(row)+'<div class="day-stats">'+stat('体重',r.weightKg,'kg',2)+stat('腰围',r.waistCm,'cm',1)+'</div>'+(row.summary?note(row.summary):'')+stamp+'</section>';
  }
  const macroColors=['#008c8c','#59b1aa','#95ceca'];
  function macroRings(pct,macro,compact=false){
    if(!macro.every(([k])=>num(pct[k])))return '';
    const geometry=[49,36,23], stroke=9;
    const arcs=macro.map(([k,label],i)=>{
      const p=Math.max(0,Math.min(100,pct[k])),r=geometry[i], c=2*Math.PI*r;
      return '<g data-macro-ring="'+k+'" aria-label="'+E(label)+' '+fmt(p,1)+'%"><circle cx="60" cy="60" r="'+r+'" fill="none" stroke="'+macroColors[i]+'" stroke-opacity=".13" stroke-width="'+stroke+'"/>'+(p>0?'<circle cx="60" cy="60" r="'+r+'" fill="none" stroke="'+macroColors[i]+'" stroke-width="'+stroke+'" stroke-linecap="round" stroke-dasharray="'+(c*p/100).toFixed(3)+' '+c.toFixed(3)+'" transform="rotate(-90 60 60)"/>':'')+'</g>';}).join('');
    return '<svg class="'+(compact?'day-macro-mini':'day-macro-rings')+'" width="'+(compact?'49':'120')+'" height="'+(compact?'49':'120')+'" viewBox="0 0 120 120" role="img" aria-label="三大营养素供能比例">'+arcs+'</svg>';
  }
  function nutrition(day,D,mode){
    const nums=day.macros||{}, pct=day.macroEnergyPct||{}, macro=[['carbs','碳水化合物'],['protein','蛋白质'],['fat','脂肪']], meals=day.meals;
    let viz='',legend='',bars='';
    if(mode==='macro'){
      const rings=macroRings(pct,macro);
      for(const [i,[k,n]] of macro.entries())legend+='<div class="day-macro"><span><i style="background:'+macroColors[i]+'"></i>'+n+'</span><div><b>'+(num(nums[k])?fmt(nums[k],nums[k]%1?1:0):day.dietEstimate?.[k]?E(estRange(day.dietEstimate[k])):'—')+'<small>'+(num(nums[k])?' g':'')+'</small></b><em>'+(num(pct[k])?fmt(pct[k],1)+'%':'—')+'</em></div></div>';
      viz=rings?'<div class="day-macro-layout">'+rings+'<div class="day-macros day-ring-legend">'+legend+'</div></div>':'<div class="day-no-distribution">暂无可计算的供能占比</div><div class="day-macros">'+legend+'</div>';
    }else{
      const measured=meals.filter(m=>num(m.kcal));const total=measured.reduce((a,r)=>a+r.kcal,0);for(const [i,m] of meals.entries()){const p=total&&num(m.kcal)?100*m.kcal/total:null,col=tone[i%tone.length];if(p>0)bars+='<span style="flex:'+p+';background:'+col+'" title="'+attr(m.name)+' '+fmt(m.kcal)+' kcal"></span>';legend+='<div class="day-macro day-meal-item"><span><i style="background:'+col+'"></i>'+E(m.name)+'</span><div><b>'+(num(m.kcal)?fmt(m.kcal)+'<small> kcal</small>':'热量未记录')+'</b><em>'+(num(p)?fmt(p)+'%':'—')+'</em></div></div>';}
      viz=(day.mealDetailsStatus==='partial'&&day.dietStatus==='complete'?'<p class="day-detail-note">已记录餐次占比</p>':'')+(bars?'<div class="day-stack" aria-hidden="true">'+bars+'</div>':'<div class="day-no-distribution">暂无分餐占比</div>')+(legend?'<div class="day-macros day-macros-meals">'+legend+'</div>':'');
    }
    const prev=D.summarize(D.shiftDate(day.date,-7),D.shiftDate(day.date,-1));let line='暂无饮食记录';
    if(num(day.intakeKcal)){line=(day.dietStatus==='complete'?'全天摄入 ':'已记录小计 ')+fmt(day.intakeKcal)+' kcal';if(day.dietStatus==='complete'&&num(prev.avgIntakeKcal)){const delta=Math.round(day.intakeKcal-prev.avgIntakeKcal);line+=' · 较前 7 日完整日均 '+(delta>0?'+':'')+fmt(delta)+' kcal';}else if(day.dietStatus==='partial')line+=' · 部分记录';}
    else if(day.dietEstimate)line='已记录摄入估算 · 非完整日'+(day.dietEstimate.kcal?' · '+estRange(day.dietEstimate.kcal):'');
    else if(day.meals.length)line='已记录 '+day.meals.length+' 餐，热量未测';
    return '<section class="sf-card day-nutrition" aria-label="饮食与营养"><div class="sf-card-head"><h2>饮食与营养</h2>'+segment([['macro','营养素供能'],['meals','分餐热量']],mode,'nutrition-tab','营养分布视图')+'</div>'+viz+'<div class="day-foot day-nutrition-foot"><span>'+E(line)+'</span>'+(day.meals.length?button('showMeals','在时间线查看饮食','查看饮食 '+icon('arrow',14),'day-link'):'')+'</div></section>';
  }
  function chartBinding(el,sig){
    if(!el)return;
    const points=JSON.parse(el.getAttribute('data-hr-points')),peak=Number(el.dataset.peak);
    const svg=el.querySelector('svg'),guide=el.querySelector('[data-hr-guide]'),dot=el.querySelector('[data-hr-dot]'),tag=el.querySelector('[data-hr-tag]'),label=el.querySelector('[data-hr-label]'),out=el.querySelector('[data-hr-readout]');
    let at=peak;function pick(i){if(!points[i])return;at=i;const p=points[i];guide.setAttribute('x1',p.x);guide.setAttribute('x2',p.x);guide.setAttribute('y1',p.y);dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y);tag.setAttribute('transform','translate('+Math.max(4,Math.min(629,p.x-37))+','+Math.max(0,p.y-31)+')');label.textContent=p.bpm+' bpm';out.textContent=p.stamp+'，'+p.bpm+' 次/分';}
    pick(peak);el.addEventListener('pointermove',e=>{let box=svg.getBoundingClientRect();if(!box.width)return;const t=(e.clientX-box.left)/box.width*707;let k=0;for(let i=1;i<points.length;i++)if(Math.abs(points[i].x-t)<Math.abs(points[k].x-t))k=i;if(k!==at)pick(k);},{signal:sig});
    el.addEventListener('pointerleave',()=>pick(peak),{signal:sig});el.addEventListener('keydown',e=>{const x=({'ArrowLeft':Math.max(0,at-1),'ArrowRight':Math.min(points.length-1,at+1),'Home':0,'End':points.length-1})[e.key];if(x!==undefined){e.preventDefault();pick(x);}},{signal:sig});
  }
  function dispose(root){const old=binding.get(root);if(old){old.abort();binding.delete(root);}}
  function render(root,state,actions){
    dispose(root);const ctl=new AbortController();binding.set(root,ctl);
    if(state.hidden){root.innerHTML='<section class="sf-card day-empty-panel">'+icon('lock',24)+'<p>健康数据已隐藏</p></section>';return;}
    const D=state.data||global.StarkData;const date=/^\d{4}-\d{2}-\d{2}$/.test(state.date||'')?state.date:D.TODAY;const day=D.getDay(date);const filter=['meal','workout'].includes(state.detailFilter)?state.detailFilter:'all';
    const chronologyRows=sortTimeline(day.timeline,day.date), rows=chronologyRows.filter(x=>filter==='all'||x.type===filter);const selected=rows.find(x=>x.id===state.detailSelectedId)||rows.find(x=>x.type==='workout')||rows[0]||null;
    const workoutMode=state.detailWorkoutTab==='sets'?'sets':'heart',nutritionMode=state.detailNutritionTab==='meals'?'meals':'macro';
    const d=new Date(date+'T12:00:00Z'),yr=d.getUTCFullYear(),mo=d.getUTCMonth()+1,dd=d.getUTCDate(),wd='日一二三四五六'[d.getUTCDay()];const isLast=date>=D.TODAY;
    const mode=state.mode||(day.isDemo?'demo':'host'),canWrite=state.canWrite!==false;const nextOpts=isLast?'disabled':'';
    root.innerHTML='<div class="day-view"><div class="day-toolbar"><div class="day-date-heading"><h1>'+mo+' 月 '+dd+' 日</h1><span class="day-weekday">星期'+wd+'</span><span class="day-year">'+yr+'</span></div><div class="day-controls"><div class="sf-segment day-date-nav">'+button('prev','前一天',icon('prev',14)+' 前一天','')+button('today','今天','今天','', 'title="'+E(D.TODAY)+'"')+button('next','后一天','后一天 '+icon('next',14),'',nextOpts)+'</div>'+(canWrite?button('add','添加记录',icon('plus',16)+' 添加记录','sf-button day-add'):'')+'</div></div>'+kpis(day,D,mode)+'<div class="day-grid">'+timeline(day,rows,filter,selected,canWrite)+'<div class="day-aside">'+anyPanel(selected,workoutMode)+nutrition(day,D,nutritionMode)+'</div></div></div>';
    chartBinding(root.querySelector('.day-hr'),ctl.signal);
    root.addEventListener('click',e=>{const el=e.target.closest('[data-day-action]');if(!el||!root.contains(el)||el.disabled)return;const k=el.dataset.dayAction,v=el.dataset.value;
      switch(k){case'back':actions.openOverview();break;case'prev':actions.openDay(D.shiftDate(date,-1));break;case'next':if(!isLast)actions.openDay(D.shiftDate(date,1));break;case'today':if(typeof actions.openToday==='function')actions.openToday();else actions.openDay(D.TODAY);break;case'add':if(canWrite)actions.openAdd(date);break;case'addMeal':if(canWrite)actions.openAdd(date,'meal');break;
      case'pick':actions.set({detailSelectedId:v,detailWorkoutTab:'heart'});break;case'filter':actions.set({detailFilter:v,detailSelectedId:null});break;case'workout-tab':actions.set({detailWorkoutTab:v});break;case'nutrition-tab':actions.set({detailNutritionTab:v});break;case'showMeals':actions.set({detailFilter:'meal',detailSelectedId:chronologyRows.find(x=>x.type==='meal')?.id||null});break;}
      // Keep local keyboard navigation continuous after a state-driven rerender.
      if(e.detail===0&&['pick','filter','workout-tab','nutrition-tab'].includes(k))queueMicrotask(()=>{[...root.querySelectorAll('[data-day-action]')].find(n=>n.dataset.dayAction===k&&n.dataset.value===v)?.focus({preventScroll:true});});
    },{signal:ctl.signal});
  }
  global.StarkDay={render,dispose};
})(window);
