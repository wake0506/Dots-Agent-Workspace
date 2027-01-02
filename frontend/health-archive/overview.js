/*
 * Agent Workspace / Motion Archive: range overview + topical drilldowns.
 * Local, framework-free; consumes the public StarkData adapter only.
 */
(function (host) {
  'use strict';
  const finite = Number.isFinite;
  const num = (v, dec=0) => finite(v) ? new Intl.NumberFormat('zh-CN',{minimumFractionDigits:0,maximumFractionDigits:dec}).format(v) : '—';
  const x = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const md = d => d ? d.slice(5).replace('-','/') : '—';
  const mds = d => d ? (Number(d.slice(5,7))+'/'+Number(d.slice(8,10))) : '—';
  const avg = vs => {const a=vs.filter(finite);return a.length?a.reduce((s,v)=>s+v,0)/a.length:null;};
  const span = (a,b) => md(a)+' – '+md(b);
  const empty = v => !finite(v);
  const icons = {steps:'<path d="M8 13c-3-1-4-5-2-8s5-2 5 1c0 2-1 5-2 6M6 15l3 1-1 3c-1 2-3 1-3 0zM15 12c-1-3-1-6 1-7s5 1 5 4c0 3-2 5-4 5M16 16l3-1 1 3c0 2-2 3-3 1z"/>',training:'<path d="M4 8v8m3-10v12m10-12v12m3-10v8M7 12h10"/>',nutrition:'<path d="M5 3v6c0 2 4 2 4 0V3M7 3v18m10-18c-3 3-4 8-1 9h2m0-9v18"/>',sleep:'<path d="M19.8 13A8 8 0 0 1 10.9 3.8 8.6 8.6 0 1 0 19.8 13z"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',left:'<path d="m14 6-6 6 6 6"/>',right:'<path d="m10 6 6 6-6 6"/>',plus:'<path d="M12 5v14M5 12h14"/>',edit:'<path d="m15 5 4 4M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15z"/>',upRight:'<path d="M6 18 18 6M7 6h11v11"/>',clock:'<circle cx="12" cy="12" r="8"/><path d="M12 7v5l4 2"/>',heart:'<path d="M20.5 5.7c-3-3.2-6.6-1.7-8.5 1-2-2.7-5.6-4.2-8.4-1C-.1 10.2 6.2 16 12 20c5.8-4 12-9.8 8.5-14.3z"/>',pulse:'<path d="M2 12h5l3-7 4 14 3-7h5"/>',drop:'<path d="M12 2c-2 4-7 8-7 13a7 7 0 0 0 14 0c0-5-5-9-7-13z"/>',watch:'<rect x="5" y="6" width="14" height="12" rx="4"/><path d="m9 6 1-4h4l1 4m-6 12 1 4h4l1-4"/>',leaf:'<path d="M4 17C2 9 8 5 20 4c0 10-7 15-14 12m-2 3 11-9"/>',grain:'<path d="M6 20 18 5m-5 10c-4 0-5-2-5-5 3 1 5 2 5 5zm1-3c2-4 4-5 7-4-1 3-3 5-7 4z"/>',egg:'<path d="M19 14c0 5-3 7-7 7s-7-2-7-7c0-4 4-11 7-11s7 7 7 11Z"/>',chevron:'<path d="m6 9 6 6 6-6"/>',body:'<path d="M6 5h12l3 13-2 2H5l-2-2z"/><path d="M8 9a5 5 0 0 1 8 0m-4 1 2-2"/>'};
  function icon(k,w=18){return '<svg class="ov-icon" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[k]||'')+'</svg>';}
  function val(v,u='',dec=0){return '<span class="sf-value">'+num(v,dec)+'</span>'+(u?'<span class="sf-unit">'+x(u)+'</span>':'');}
  function sleepVal(v){if(empty(v))return val(null); const m=Math.round(v);return val(Math.floor(m/60),'时')+val(m%60,'分');}
  function signed(v,u,dec=0){return finite(v)?(v>0?'+':'')+num(v,dec)+u:'—';}
  function kpi({key,label,value,art,foot,tail,go}) {
    return '<article class="sf-kpi ov-kpi" data-kpi="'+key+'"><div class="sf-kpi-inner"><div class="ov-kpi-title">'+icon(key,18)+'<span>'+x(label)+'</span><button type="button" class="ov-kpi-link sf-iconbtn" data-tab="'+go+'" aria-label="查看'+x(label)+'详情">'+icon('upRight',15)+'</button></div><div class="ov-kpi-content"><div class="ov-kpi-number">'+value+'</div>'+art+'</div></div><div class="sf-kpi-footer"><span>'+x(foot)+'</span><strong>'+x(tail)+'</strong></div></article>';
  }
  function spark(arr,kind='line',muted=false){
    const W=94,H=36; if(!arr.length || arr.every(empty))return '<span class="ov-spark-placeholder">暂无记录</span>';
    const bins=[]; const per=Math.max(1,Math.ceil(arr.length/12));for(let i=0;i<arr.length;i+=per)bins.push(avg(arr.slice(i,i+per)));
    const raw=bins.filter(finite),lo=Math.min(...raw),hi=Math.max(...raw),n=bins.length;
    const yy=v=>hi===lo?15:H-5-((v-lo)/(hi-lo))*(H-11),xx=i=>n===1?W/2:3+i*(W-6)/(n-1);
    if(kind==='bar'){const peak=Math.max(1,...raw);return '<svg viewBox="0 0 '+W+' '+H+'" class="ov-spark ov-bars" aria-hidden="true">'+bins.map((v,i)=>finite(v)?'<rect x="'+(i*W/n+2).toFixed(2)+'" y="'+(H-(v/peak*(H-4))).toFixed(2)+'" width="'+Math.max(2,W/n-4).toFixed(2)+'" height="'+Math.max(1,(v/peak)*(H-4)).toFixed(2)+'" rx="2.5" fill="currentColor" opacity="'+(v===0?'.28':'.86')+'"/>':'').join('')+'</svg>';}
    let path='',last=false,dots='';bins.forEach((v,i)=>{if(finite(v)){let px=xx(i).toFixed(1),py=yy(v).toFixed(1);path+=(last?' L':' M')+px+' '+py; if(!last||(i===n-1)||!finite(bins[i+1]))dots+='<circle cx="'+px+'" cy="'+py+'" r="2.2" fill="currentColor"/>';last=true;}else last=false;});
    return '<svg viewBox="0 0 '+W+' '+H+'" class="ov-spark'+(muted?' ov-spark-muted':'')+'" aria-hidden="true"><path d="'+path+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>'+dots+'</svg>';
  }
  function ring(value){const pct=finite(value)?Math.min(100,Math.max(0,100*value/480)):0;return '<span class="ov-ring" aria-hidden="true"><svg width="52" height="52" viewBox="0 0 52 52"><circle cx="26" cy="26" r="20" fill="none" stroke="currentColor" stroke-opacity=".14" stroke-width="4.8"/><circle cx="26" cy="26" r="20" fill="none" stroke="currentColor" stroke-width="4.8" stroke-linecap="round" pathLength="100" stroke-dasharray="'+pct+' 100" transform="rotate(-90 26 26)"/></svg>'+icon('sleep',16)+'</span>';}
  function foodArt(){return '<span class="ov-food-art" aria-hidden="true">'+['grain','egg','leaf'].map(k=>'<i>'+icon(k,17)+'</i>').join('')+'</span>';}
  const metas={steps:{label:'步数',unit:'步',field:'steps',kind:'line'},training:{label:'训练时长',unit:'分钟',field:'trainingMinutes',kind:'bar'},energy:{label:'摄入与消耗',unit:'kcal',kind:'bar'},deficit:{label:'热量缺口',unit:'kcal',kind:'line'},strength:{label:'同动作负重',unit:'kg',kind:'scatter'},protein:{label:'蛋白摄入稳定性',unit:'g/kg',kind:'mixed'}};
  const tabs={overview:'总览',training:'训练',nutrition:'饮食',sleep:'睡眠',body:'身体指标'};
  function metricValue(day,key){return day&&finite(day[metas[key].field])?day[metas[key].field]:null;}
  function sumValid(values){const ok=values.filter(finite);return ok.length?ok.reduce((a,b)=>a+b,0):null;}
  function bounds(state){const D=state.data||host.StarkData,r=state.from&&state.to?{start:state.from,end:state.to}:D.getRange(Number(state.range)||7);const p=D.previousRange(r.start,r.end);return {D,r,cur:D.summarize(r.start,r.end),prev:D.summarize(p.start,p.end)};}
  function greeting(){const hr=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',hourCycle:'h23'}).format(new Date()));return hr<6?'夜深了':hr<11?'早上好':hr<14?'中午好':hr<18?'下午好':'晚上好';}
  function hero(cur,state){
    const g=cur.trainingVsRestSteps||{},diff=g.difference,scope=state.range==='custom'?'所选时段':'近 '+cur.dayCount+' 天';
    const days=finite(cur.trainingDays)&&(cur.coverage.training>0||cur.trainingSessions>0)?(cur.coverage.training===cur.dayCount?'训练了 ':'已记录训练 '):'';
    let insight=days?scope+days+'<strong>'+num(cur.trainingDays)+'</strong> 天。':scope+'缺少完整训练记录。';
    if(finite(diff)&&g.trainingN>0&&g.restN>0)insight+='训练日比休息日日均'+(diff<0?'少':'多')+'走 <strong>'+num(Math.abs(diff))+'</strong> 步。';
    const label=state.tab&&state.tab!=='overview'?tabs[state.tab]:null;
    const h=label?label+'档案':'健康总览';
    const note=label||!days?span(cur.start,cur.end)+' · '+cur.dayCount+' 天':insight;
    const entry=state.tab==='body'&&state.canEditBody?'<button type="button" class="sf-button ov-add" data-edit-body>'+icon('edit',16)+'编辑资料</button>':state.tab==='body'&&state.canWrite===false?'':'<button type="button" class="sf-button ov-add" data-add>'+icon('plus',16)+'添加记录</button>';
    return '<header class="ov-hero"><div class="ov-hero-copy"><h1>'+x(h)+'</h1><p class="ov-insight">'+note+'</p></div><div class="ov-tools"><div class="sf-segment ov-period" role="group" aria-label="时间范围">'+[7,30,90].map(n=>'<button type="button" data-period="'+n+'" aria-pressed="'+(state.range===n)+'" class="'+(state.range===n?'active is-active':'')+'">近 '+n+' 天</button>').join('')+'</div><button type="button" data-custom class="sf-button ov-custom" aria-label="自定义日期范围">'+icon('calendar',16)+'<span>'+span(cur.start,cur.end)+'</span>'+icon('chevron',12)+'</button>'+entry+'</div></header>';
  }
  function kpis(cur,prev,D,keys=['steps','training','nutrition','sleep']){
    const d=cur.days,cov=cur.coverage,old=prev.coverage||{},trValid=cov.training===cur.dayCount&&old.training===prev.dayCount;
    const sdiff=finite(cur.avgSteps)&&finite(prev.avgSteps)?cur.avgSteps-prev.avgSteps:null;
    const sfoot=cov.stepsPartial?'含部分记录 '+cov.stepsPartial+' 天':(cov.steps===cur.dayCount&&old.steps===prev.dayCount)?'较前 '+cur.dayCount+' 天日均':'有效日 '+cov.steps+' / '+cur.dayCount;
    const trfoot=trValid?'较前 '+cur.dayCount+' 天':'完整训练日 '+cov.training+' / '+cur.dayCount;
    const cards=[
      kpi({key:'steps',label:cov.stepsPartial?'已记录平均步数':'日均步数',value:val(cur.avgSteps,'步'),art:spark(d.map(v=>v.steps)),foot:sfoot,tail:!cov.stepsPartial&&!old.stepsPartial&&cov.steps===cur.dayCount&&old.steps===prev.dayCount?signed(sdiff,' 步'):num(cur.avgSteps)+' 步 / 有效日',go:'overview'}),
      kpi({key:'training',label:'训练时长',value:val(cur.totalTrainingMinutes,'分钟'),art:spark(d.map(v=>v.trainingMinutes),'bar'),foot:trfoot,tail:trValid&&finite(cur.totalTrainingMinutes)&&finite(prev.totalTrainingMinutes)?signed(cur.totalTrainingMinutes-prev.totalTrainingMinutes,' 分钟'):(finite(cur.trainingSessions)?num(cur.trainingSessions)+' 次已记录':'无有效记录'),go:'training'}),
      kpi({key:'nutrition',label:'日均摄入',value:val(cur.avgIntakeKcal,'kcal'),art:foodArt(),foot:'完整饮食日',tail:cov.diet+' / '+cur.dayCount+' 天',go:'nutrition'}),
      kpi({key:'sleep',label:cov.sleepPartial?'已记录平均睡眠':'平均睡眠',value:sleepVal(cur.avgSleepMinutes),art:D.isDemo?ring(cur.avgSleepMinutes):spark(d.map(v=>v.sleepMinutes)),foot:D.isDemo?'示例目标 8 小时':cov.sleepPartial?'含部分夜晚 '+cov.sleepPartial:'有效夜晚',tail:D.isDemo?(finite(cur.avgSleepMinutes)?num(100*cur.avgSleepMinutes/480)+'%':'—'):(cov.sleep+' / '+cur.dayCount+' 晚'),go:'sleep'})
     ];const lookup=Object.fromEntries(['steps','training','nutrition','sleep'].map((k,i)=>[k,cards[i]]));
    return '<section class="sf-kpis ov-kpis" aria-label="区间核心指标">'+keys.map(k=>lookup[k]).filter(Boolean).join('')+'</section>';
  }
  const seriesColors={current:'#008c8c',prior:'#b2bdbf',intake:'#a8b6ba',expenditure:'#008c8c',deficit:'#008c8c',strength:'#008c8c',protein:'#9ab9b8',median:'#008c8c',goal:'#899698',estimate:'#6a9f9b','active-observed':'#9fbdb7','partial-intake':'#a8b6ba'};
  const seriesLabels={current:'本期',prior:'上期',intake:'摄入',expenditure:'总消耗',deficit:'热量缺口',strength:'最高记录负重',protein:'单日摄入',median:'近7日中位数'};
  const readMetric=k=>metas[k]?k:k==='activity'?'energy':'steps';
  const completeIntake=d=>d&&d.dietStatus==='complete'&&finite(d.intakeKcal)?d.intakeKcal:null;
  const completeExpenditure=d=>d&&d.energyCoverage?.total==='complete'&&finite(d.totalExpenditureKcal)?d.totalExpenditureKcal:null;
  function strengthFilter(D,state,cur){
    const options=D.getExerciseOptions?.(cur.start,cur.end)||[];
    const selected=options.find(o=>o.key===state.strengthKey)||options[0]||null;
    const reps=selected?.reps?.find(r=>r.reps===Number(state.strengthReps))||selected?.reps?.[0]||null;
    const data=selected&&reps?D.exerciseLoadTrend?.(cur.start,cur.end,{exerciseKey:selected.key,reps:reps.reps}):null;
    return {options,selected,reps,data};
  }
  function buildTrendData(D,state,cur,prev){
    const metric=readMetric(state.metric),strength=metric==='strength'?strengthFilter(D,state,cur):null;
    const protein=metric==='protein'?D.proteinTrend?.(cur.start,cur.end)||null:null;
    const records=new Map((strength?.data?.points||protein?.points||[]).map(p=>[p.date,p]));
    const points=cur.days.map((d,i)=>{
      const prior=prev.days[i],p={date:d.date,priorDate:prior?.date||'',coverage:'complete',values:{}};
      if(metric==='steps'||metric==='training'){
        p.values={current:metricValue(d,metric),prior:prior?metricValue(prior,metric):null};
        const isPartial=v=>metric==='steps'?v?.metricCoverage?.steps==='partial':v?.trainingStatus==='partial';
        p.partial={current:isPartial(d),prior:isPartial(prior)};
        if(p.partial.current||p.partial.prior)p.coverage='observed-partial';
      }else if(metric==='energy'){
        p.values={intake:completeIntake(d),expenditure:completeExpenditure(d)};
        p.basis=d.expenditureBasis||null;
        if(d.dietStatus==='partial'&&finite(d.intakeKcal))p.partialIntake=d.intakeKcal;
        if(d.dietEstimate?.kcal)p.estimate=d.dietEstimate.kcal;
        if(finite(d.activeKcal))p.observedActive=d.activeKcal;
      }else if(metric==='deficit'){
        p.values={deficit:finite(completeIntake(d))&&finite(completeExpenditure(d))&&finite(d.energyDeficitKcal)?d.energyDeficitKcal:null};
        p.basis=d.expenditureBasis||null;
      }else if(metric==='strength'){
        const r=records.get(d.date);p.values={strength:finite(r?.loadKg)?r.loadKg:null};p.details=r||null;
        p.exercise=strength?.selected?.label||null;p.reps=strength?.reps?.reps??null;
        p.coverage=r?.coverage||'unknown';
      }else if(metric==='protein'){
        const r=records.get(d.date);p.values={protein:finite(r?.gPerKg)?r.gPerKg:null,median:finite(r?.rollingMedianGPerKg)?r.rollingMedianGPerKg:null};
        p.details=r||null;p.coverage=r?.status||'unknown';
      }
      return p;
    });
    return {metric,points,strength,protein};
  }
  function seriesList(metric){return metric==='steps'||metric==='training'?['prior','current']:metric==='energy'?['intake','expenditure']:metric==='protein'?['median','protein']:[metric];}
  function analyticFilter(data){
    if(data.metric!=='strength')return '';
    const {options,selected,reps}=data.strength||{};
    if(!selected||!reps)return '<p class="ov-analytics-empty">暂无含次数和负重的训练记录</p>';
    return '<div class="ov-analytics-filter"><label>动作 <select data-exercise aria-label="选择训练动作">'+options.map(o=>'<option value="'+x(o.key)+'"'+(o.key===selected.key?' selected':'')+'>'+x(o.label)+'</option>').join('')+'</select></label><label>固定次数 <select data-exercise-reps aria-label="选择固定次数">'+selected.reps.map(r=>'<option value="'+r.reps+'"'+(r.reps===reps.reps?' selected':'')+'>'+r.reps+' 次</option>').join('')+'</select></label></div>';
  }
  function countValid(vals){return vals.filter(finite).length;}
  function summaryMarkup(cur,prev,metric,points){
    const unit=metas[metric].unit,days=points.length;
    if(metric==='energy'){
      const pairs=points.filter(p=>finite(p.values.intake)&&finite(p.values.expenditure)),a=avg(pairs.map(p=>p.values.intake)),b=avg(pairs.map(p=>p.values.expenditure));
      return '<div class="ov-trend-total ov-trend-energy"><div><small>日均摄入</small>'+val(a,unit)+'</div><div><small>日均总消耗</small>'+val(b,unit)+'</div><span class="ov-coverage">配对 '+pairs.length+' / '+days+' 天</span></div>';
    }
    if(metric==='deficit'){
      const vals=points.map(p=>p.values[metric]),v=avg(vals),sign=metric==='deficit'&&finite(v)&&v>0?'+':'';
      return '<div class="ov-trend-total"><span class="ov-trend-caption">'+(metric==='deficit'?'日均缺口':'日均')+'</span><span class="sf-value">'+sign+num(v)+'</span><span class="sf-unit">'+unit+'</span><span class="ov-coverage">有效 '+countValid(vals)+' / '+days+' 天</span></div>';
    }
    if(metric==='strength'){
      const values=points.map(p=>p.values.strength).filter(finite),latest=values.at(-1);
      return '<div class="ov-trend-total"><span class="ov-trend-caption">最近记录</span>'+val(latest,unit,2)+(values.length>1?'<span class="ov-change" title="同动作、同次数，区间最近与首次记录比较">'+signed(latest-values[0],' kg',2)+'</span>':'')+'<span class="ov-coverage">'+values.length+' 个训练日</span></div>';
    }
    if(metric==='protein'){
      const values=points.map(p=>p.values.protein).filter(finite),recent=points.at(-1)?.values.median;
      return '<div class="ov-trend-total"><span class="ov-trend-caption">近7日中位数</span>'+val(recent,unit,2)+'<span class="ov-coverage">有效 '+values.length+' / '+days+' 天</span></div>';
    }
    const vals=points.map(p=>p.values.current),before=points.map(p=>p.values.prior),a=sumValid(vals),b=sumValid(before),va=countValid(vals),vb=countValid(before);
    const comp=va===days&&vb===days&&!points.some(p=>p.coverage==='observed-partial')&&finite(b)&&b>0?'<span class="ov-change" title="本期合计相对上期的变化">'+signed((a-b)/b*100,'%',1)+'</span>':'<span class="ov-coverage">有效 '+va+' / '+days+' 天</span>';
    return '<div class="ov-trend-total" title="'+(points.some(p=>p.coverage==='observed-partial')?'已记录合计（含部分）':va===days?'周期合计':'有效日合计')+'">'+val(a,unit)+comp+'</div>';
  }
  function trend(cur,prev,state,data){
    const {metric,points}=data,meta=metas[metric],keys=seriesList(metric);
    const legend=metric==='steps'||metric==='training'?[['prior',span(prev.start,prev.end)],['current',span(cur.start,cur.end)]]:metric==='deficit'?[['deficit','正值为缺口']]:metric==='protein'?[['protein','单日摄入'],['median','近7日中位数'],...(finite(data.protein?.goalGPerKg)?[['goal','个人目标 '+num(data.protein.goalGPerKg,2)]]:[])]:keys.map(k=>[k,seriesLabels[k]]);
    if(metric==='energy'&&points.some(p=>p.estimate))legend.push(['estimate','摄入估算区间']);
    if(metric==='energy'&&points.some(p=>finite(p.observedActive)&&!finite(p.values.expenditure)))legend.push(['active-observed','活动消耗（非总）']);
    if(metric==='energy'&&points.some(p=>finite(p.partialIntake)))legend.push(['partial-intake','部分摄入小计']);
    return '<section class="sf-card ov-trend" data-chart-kind="'+meta.kind+'" data-trend-metric="'+metric+'" aria-label="活动趋势"><div class="sf-card-head"><h2>活动趋势</h2><div class="sf-segment ov-metric-switch" role="group" aria-label="趋势指标">'+Object.entries(metas).map(([k,v])=>'<button type="button" data-metric="'+k+'" aria-pressed="'+(metric===k)+'" class="'+(metric===k?'active is-active':'')+'">'+v.label+'</button>').join('')+'</div></div><div class="ov-trend-meta">'+summaryMarkup(cur,prev,metric,points)+'<div class="ov-legend">'+legend.map(([k,lab])=>'<span><i style="background:'+seriesColors[k]+'"></i>'+x(lab)+'</span>').join('')+'</div></div>'+analyticFilter(data)+'<div class="ov-plot" aria-label="'+meta.label+'逐日趋势图"><svg class="ov-chart-axis" aria-hidden="true"></svg><div class="ov-chart-scroll" role="region" aria-label="逐日趋势，横向滚动查看更多日期" tabindex="0"><div class="ov-chart-stage"></div></div></div><div class="ov-window" hidden><label class="ov-window-label" aria-live="polite"></label><input class="ov-range-slider" type="range" min="0" max="0" value="0" step="1" aria-label="趋势日期窗口"/></div><div class="ov-chart-tip" hidden aria-live="polite"></div>'+(metric==='protein'?'<p class="ov-chart-note">近7日中位数 · 至少3个有效日</p>':metric==='energy'?'<p class="ov-chart-note">线段为已记录摄入估算区间，浅色为活动消耗（非全天总消耗）；均不计入完整日缺口。</p>':points.some(p=>p.coverage==='observed-partial')?'<p class="ov-chart-note">含部分已记录日，非完整日合计。</p>':'')+'</section>';
  }
  function stepFor(raw){
    if(!finite(raw)||raw<=0)return 1;
    const base=10**Math.floor(Math.log10(raw)),q=raw/base;return ([1,1.5,2,2.5,3,4,5,6,8,10].find(z=>z>=q)||10)*base;
  }
  function axisScale(points,metric,series,goal){
    const vals=points.flatMap(p=>series.map(k=>p.values[k]).concat(metric==='energy'?[p.estimate?.min,p.estimate?.max,p.partialIntake,p.observedActive]:[])).filter(finite);if(metric==='protein'&&finite(goal)&&goal>0)vals.push(goal);
    if(!vals.length)return metric==='deficit'?{low:-100,high:100,ticks:[-100,0,100]}:{low:0,high:4,ticks:[0,1,2,3,4]};
    const mn=Math.min(...vals),mx=Math.max(...vals);let low=0,high=0,step=1;
    if(metric==='deficit'){
      const a=Math.min(0,mn),b=Math.max(0,mx);
      step=stepFor(Math.max(200,b-a)/4);low=Math.floor(a/step)*step;high=Math.ceil(b/step)*step;
      if(high===low){low=-step;high=step;}
    }else if(metric==='strength'||metric==='protein'){
      const mid=(mn+mx)/2,minSpan=Math.max(metric==='strength'?5:.5,mx-mn),a=Math.max(0,mid-minSpan/2),b=mid+minSpan/2;
      step=stepFor((b-a)/4);low=Math.max(0,Math.floor(a/step)*step);high=Math.ceil(b/step)*step;
    }else{
      step=stepFor(Math.max(4,mx)/4);high=step*4;
    }
    if(!(high>low)){low=0;high=4;}
    const ticks=[];for(let v=low;v<=high+step*.01;v+=step)ticks.push(Number(v.toFixed(6)));
    return {low,high,ticks};
  }
  const fmtVal=(v,u)=>finite(v)?num(v,2)+' '+u:'缺测';
  const rangeText=r=>r&&finite(r.min)&&finite(r.max)?(r.min===r.max?'约 '+num(r.min,1):num(r.min,1)+'–'+num(r.max,1))+' '+r.unit:'—';
  function proteinInfo(p){
    const r=p.details;
    if(!r)return ['暂无记录'];
    const lines=[],reasons={'diet-incomplete':'饮食未记完整','protein-missing':'缺少蛋白质克重','weight-missing':'缺少近期体重','weight-stale':'体重记录距今超过7天'};
    if(finite(r.proteinGrams))lines.push('蛋白 '+num(r.proteinGrams,1)+' g');
    if(finite(r.weightKg)&&r.weightDate)lines.push((r.weightAgeDays>7?'过期体重 ':r.status==='valid'?'参考体重 ':'最近体重 ')+num(r.weightKg,2)+' kg · '+r.weightDate);
    if(!finite(r.gPerKg))lines.push(reasons[r.status]||'所需记录不完整');
    if(finite(r.rollingValidDays))lines.push('近7日有效 '+r.rollingValidDays+' / 7 天');
    return lines;
  }
  function pointLabel(p,metric){
    const unit=metas[metric].unit,keys=seriesList(metric),labels=keys.map(k=>{
      const suffix=k==='prior'&&p.priorDate?'（'+p.priorDate+'）':'';
      return seriesLabels[k]+suffix+' '+fmtVal(p.values[k],unit);
    });
    if(metric==='strength')labels.push((p.exercise||'暂无动作')+(finite(p.reps)?' · '+p.reps+' 次':''),p.details?.observations?'匹配记录 '+p.details.observations:'暂无匹配负重',p.coverage==='observed-partial'?'部分训练记录':'');
    if(metric==='protein')labels.push(...proteinInfo(p));
    if(p.coverage==='observed-partial')labels.push('含部分实际记录，非完整日');
    if(metric==='energy'&&p.estimate)labels.push('已记录摄入估算 '+rangeText(p.estimate)+'（非完整日）');
    if(metric==='energy'&&finite(p.observedActive))labels.push('活动消耗 '+fmtVal(p.observedActive,'kcal')+'（非总消耗）');
    if(metric==='energy'&&finite(p.partialIntake))labels.push('已记摄入 '+fmtVal(p.partialIntake,unit)+'（部分，不纳入完整日）');
    if(metric==='deficit')labels.push('正值为缺口，负值为盈余');
    return p.date+'，'+labels.filter(Boolean).join('；')+'。打开单日详情。';
  }
  function drawChart(root,cur,prev,state,initialIndex,data){
    const plot=root.querySelector('.ov-plot');if(!plot)return null;
    const scroll=plot.querySelector('.ov-chart-scroll'),stage=plot.querySelector('.ov-chart-stage'),axis=plot.querySelector('.ov-chart-axis'),windowEl=root.querySelector('.ov-window'),slider=windowEl.querySelector('.ov-range-slider'),windowLabel=windowEl.querySelector('.ov-window-label');
    const {metric,points}=data,meta=metas[metric],keys=seriesList(metric),goal=metric==='protein'?data.protein?.goalGPerKg:null,scale=axisScale(points,metric,keys,goal);
    const n=points.length;let cell=1,visible=7,maxIndex=0,index=0,lastWidth=-1,scrollFrame=0,ro=null;
    const fmtAxis=(v,small)=>small&&Math.abs(v)>=10000?num(v/10000,1)+'万':num(v,metric==='protein'?2:1);
    const writeWindow=()=>{
      if(!n)return;
      const i=Math.max(0,Math.min(maxIndex,Math.round(scroll.scrollLeft/cell)));index=i;
      slider.value=String(i);slider.setAttribute('aria-valuetext',points[i].date+' 至 '+points[Math.min(n-1,i+visible-1)].date);
      windowLabel.textContent=md(points[i].date)+' – '+md(points[Math.min(n-1,i+visible-1)].date);
    };
    const go=(value)=>{
      index=Math.max(0,Math.min(maxIndex,Math.round(value)));
      scroll.scrollLeft=index*cell;writeWindow();
      const tip=root.querySelector('.ov-chart-tip');if(tip)tip.hidden=true;
    };
    const draw=(retain)=>{
      if(!plot.isConnected||!n)return;const desired=retain==null?maxIndex:retain;
      const outer=Math.max(210,plot.clientWidth||620),small=outer<430,L=small?36:48,requestedH=parseInt(getComputedStyle(plot).getPropertyValue('--ov-chart-height'),10),H=Number.isFinite(requestedH)&&requestedH>=100?requestedH:(small?188:225),T=12,B=27,ph=H-T-B;
      const axisWidth=L;
      plot.style.gridTemplateColumns=axisWidth+'px minmax(0,1fr)';
      axis.style.width=axisWidth+'px';axis.style.flex='0 0 '+axisWidth+'px';
      axis.setAttribute('width',String(axisWidth));axis.setAttribute('height',String(H));axis.setAttribute('viewBox','0 0 '+axisWidth+' '+H);
      const viewport=Math.max(120,scroll.clientWidth||outer-axisWidth);
      visible=Math.min(n,Math.max(3,Math.min(7,Math.floor(viewport/34))));
      cell=viewport/visible;maxIndex=Math.max(0,n-visible);
      const W=cell*n,base=T+ph,
        py=v=>T+ph*(scale.high-v)/(scale.high-scale.low),px=i=>cell*(i+.5);
      axis.innerHTML=scale.ticks.map(v=>'<text x="'+(axisWidth-5)+'" y="'+(py(v)+4)+'" text-anchor="end" fill="#677478" font-size="'+(small?10:11)+'">'+fmtAxis(v,small)+'</text>').join('');
      stage.style.width=W+'px';stage.style.height=H+'px';
      const bw=Math.min(30,cell*.27),barGap=Math.max(1,Math.min(4,cell*.055));
      let s=scale.ticks.map(v=>'<line class="'+(v===0&&metric==='deficit'?'ov-zero-baseline':'ov-gridline')+'" x1="0" y1="'+py(v)+'" x2="'+W+'" y2="'+py(v)+'" stroke="'+(v===0&&metric==='deficit'?'#77868a':'#e4e9ea')+'" stroke-width="'+(v===0&&metric==='deficit'?'1.4':'1')+'" '+(v===0&&metric==='deficit'?'':'stroke-dasharray="3 5"')+' pointer-events="none"/>').join('');
      if(metric==='protein'&&finite(goal)&&goal>0)s+='<line class="ov-protein-goal" data-value="'+goal+'" x1="0" y1="'+py(goal)+'" x2="'+W+'" y2="'+py(goal)+'" stroke="#899698" stroke-width="1.5" stroke-dasharray="6 4" pointer-events="none"/>';
      if(meta.kind==='line'||meta.kind==='mixed'){
        keys.filter(key=>meta.kind!=='mixed'||key==='median').forEach(key=>{let path='',was=false;points.forEach((p,i)=>{const v=p.values[key];if(finite(v)){path+=(was?' L':' M')+px(i).toFixed(2)+' '+py(v).toFixed(2);was=true;}else was=false;});if(path)s+='<path class="ov-series-line" data-series="'+key+'" d="'+path+'" fill="none" stroke="'+seriesColors[key]+'" stroke-width="'+(key==='prior'?'1.8':'2.4')+'" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>';});
      }
      points.forEach((p,i)=>{
        const cx=px(i),label=mds(p.date),attrib=(k,v)=>' data-'+k+'="'+(finite(v)?v:'')+'"';
        s+='<g tabindex="0" role="button" data-group="'+i+'" data-date="'+p.date+'" data-prior-date="'+x(p.priorDate)+'" data-coverage="'+x(p.coverage)+'"'+attrib('current',p.values.current)+attrib('prior',p.values.prior)+attrib('intake',p.values.intake)+attrib('expenditure',p.values.expenditure)+attrib('deficit',p.values.deficit) +attrib('strength',p.values.strength)+attrib('protein',p.values.protein)+attrib('median',p.values.median)+(metric==='strength'?' data-exercise-reps="'+(p.reps??'')+'"':'')+(metric==='protein'?' data-weight-date="'+x(p.details?.weightDate||'')+'"'+attrib('weight-kg',p.details?.weightKg)+attrib('protein-grams',p.details?.proteinGrams)+attrib('rolling-valid-days',p.details?.rollingValidDays):'')+' aria-label="'+x(pointLabel(p,metric))+'"><rect class="ov-hit" x="'+(i*cell+1).toFixed(2)+'" y="0" width="'+Math.max(1,cell-2).toFixed(2)+'" height="'+(H-2)+'" rx="6" fill="transparent"/>';
        const gap=(key,xPos)=>'<text class="ov-gap" data-series="'+key+'" x="'+xPos+'" y="'+(base-5)+'" fill="#8d9a9e" text-anchor="middle" font-size="10">·<title>缺测</title></text>';
        const bar=(key,v,xPos,bw,y0,y1,partial=false)=>{
          const h=Math.max(1.5,y0-y1),yy=y0===y1?y0-1.5:y1;
          return '<rect class="ov-bar" data-series="'+key+'" data-value="'+v+'" x="'+xPos.toFixed(2)+'" y="'+yy.toFixed(2)+'" width="'+bw.toFixed(2)+'" height="'+h.toFixed(2)+'" rx="'+Math.min(3,h/2,bw/5)+'" fill="'+seriesColors[key]+'" opacity="'+(partial?'.58':'1')+'"/>';
        };
        if(meta.kind==='line'||meta.kind==='scatter'||meta.kind==='mixed'){
          keys.forEach(key=>{const v=p.values[key],r=key==='strength'?4.8:key==='protein'?4:key==='prior'||key==='median'?2.4:3.2;
            s+=finite(v)?'<circle class="ov-point" data-series="'+key+'" data-value="'+v+'" cx="'+cx.toFixed(2)+'" cy="'+py(v).toFixed(2)+'" r="'+r+'" fill="'+seriesColors[key]+'" stroke="#fff" stroke-width="1" opacity="'+(p.partial?.[key]?'.6':'1')+'"/>':(key==='median'?'':gap(key,cx));});
        }else{
          keys.forEach((key,j)=>{const v=p.values[key],pos=cx+(j===0?-bw-barGap/2:barGap/2);if(finite(v))s+=bar(key,v,pos,bw,base,py(v),p.partial?.[key]);
          else if(metric==='energy'&&key==='intake'&&p.estimate){
            const at=pos+bw/2,low=py(p.estimate.min),high=py(p.estimate.max),w=Math.max(2,bw*.32);
            s+='<g class="ov-estimate-range" data-coverage="estimate"><line x1="'+at+'" x2="'+at+'" y1="'+low+'" y2="'+high+'" stroke="#6a9f9b" stroke-width="3"/><path d="M'+(at-w)+' '+low+' H'+(at+w)+' M'+(at-w)+' '+high+' H'+(at+w)+'" stroke="#6a9f9b" stroke-width="2" fill="none"/><title>'+x(rangeText(p.estimate)+'，已记录估算')+'</title></g>';
          }else if(metric==='energy'&&key==='intake'&&finite(p.partialIntake))s+=bar('partial-intake',p.partialIntake,pos,bw,base,py(p.partialIntake),true);
          else if(metric==='energy'&&key==='expenditure'&&finite(p.observedActive))s+=bar('active-observed',p.observedActive,pos,bw,base,py(p.observedActive),true);
          else s+=gap(key,pos+bw/2);});
        }
        s+='<text class="ov-day-label" x="'+cx.toFixed(2)+'" y="'+(H-7)+'" text-anchor="middle" fill="#677478" font-size="'+(small?10:11)+'">'+label+'</text></g>';
      });
      stage.innerHTML='<svg role="group" class="ov-trend-svg" aria-label="'+x(meta.label)+'逐日趋势" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'">'+s+'</svg>';
      windowEl.hidden=maxIndex===0;slider.max=String(maxIndex);
      go(retain==null?maxIndex:desired);
    };
    draw(initialIndex);
    lastWidth=plot.clientWidth;
    const heightToken=()=>getComputedStyle(plot).getPropertyValue('--ov-chart-height');let lastHeightToken=heightToken();
    const relayout=()=>{if(!plot.isConnected){ro?.disconnect();host.removeEventListener('resize',relayout);return;}const token=heightToken();if(plot.clientWidth!==lastWidth||token!==lastHeightToken){lastWidth=plot.clientWidth;lastHeightToken=token;const wasLatest=index===maxIndex;draw(wasLatest?null:index);}};
    if(typeof ResizeObserver!=='undefined'){ro=new ResizeObserver(relayout);ro.observe(plot);}host.addEventListener('resize',relayout,{passive:true});
    const onScroll=()=>{if(scrollFrame)return;scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;writeWindow();const tip=root.querySelector('.ov-chart-tip');if(tip)tip.hidden=true;});};
    scroll.addEventListener('scroll',onScroll,{passive:true});slider.addEventListener('input',()=>go(Number(slider.value)));
    const tipHTML=p=>{
      const fmt=k=>fmtVal(p.values[k],meta.unit),subtitle=k=>k==='prior'&&p.priorDate?' · '+mds(p.priorDate):'';
      let text='<b>'+x(p.date)+'</b>'+keys.map(k=>'<span class="ov-tip-line"><i style="background:'+seriesColors[k]+'"></i>'+x(seriesLabels[k]+subtitle(k))+' <strong>'+x(fmt(k))+'</strong></span>').join('');
      if(metric==='strength')text+='<small>'+x((p.exercise||'暂无动作')+(finite(p.reps)?' · '+p.reps+' 次':''))+'</small>'+(p.details?.observations?'<small>匹配记录 '+p.details.observations+(p.details.source?' · '+x(p.details.source):'')+'</small>':'<small>暂无匹配负重</small>')+(p.coverage==='observed-partial'?'<small>部分训练记录</small>':'');
      if(metric==='protein')text+=proteinInfo(p).map(v=>'<small>'+x(v)+'</small>').join('');
      if(p.coverage==='observed-partial')text+='<small>含部分记录，非完整日</small>';
      if(metric==='energy'&&p.estimate)text+='<small>已记录摄入估算 '+x(rangeText(p.estimate))+'（非完整日）</small>';
      if(metric==='energy'&&finite(p.observedActive))text+='<small>活动消耗 '+x(fmtVal(p.observedActive,'kcal'))+'（非总消耗）</small>';
      if(metric==='energy'&&finite(p.partialIntake))text+='<small>已记摄入 '+num(p.partialIntake,2)+' kcal（部分）</small>';
      if((metric==='energy'||metric==='deficit')&&p.basis)text+='<small>消耗来源：'+(p.basis==='device-total'?'设备全天总值':'完整静息＋活动热量')+'</small>';
      return text;
    };
    return {points,meta,metric,ro,scroll,tipHTML,getIndex:()=>index,go,destroy(){ro?.disconnect();host.removeEventListener('resize',relayout);cancelAnimationFrame(scrollFrame);scroll.removeEventListener('scroll',onScroll);}};
  }
  function monthShift(month,delta){const [y,m]=month.split('-').map(Number),d=new Date(Date.UTC(y,m-1+delta,1));return d.toISOString().slice(0,7);}
  function calendar(D,state,cur){
    let date=state.date||cur.end,month=/^\d{4}-\d\d$/.test(state.calendarMonth||'')?state.calendarMonth:date.slice(0,7);
    const first=month+'-01',offset=(new Date(first+'T12:00:00Z').getUTCDay()+6)%7;
    const en=D.shiftDate(monthShift(month,1)+'-01',-1),len=Number(en.slice(8)),h=7*Math.ceil((offset+len)/7);
    let cells=['一','二','三','四','五','六','日'].map(d=>'<span class="ov-weekday" aria-hidden="true">'+d+'</span>').join('');
    for(let j=0;j<h;j++){
      const iso=D.shiftDate(first,j-offset),day=D.getDay(iso),other=iso.slice(0,7)!==month,sel=iso===date,today=iso===(D.referenceDate||D.TODAY);
      const hasTr=!!day.workouts?.length,hasFood=!!day.meals?.length,unsync=['partial','unsynced'].includes(day.watchStatus),covered=!!day.inCoverage;
      const classlist=['ov-cal-cell',other?'is-outside':'',sel?'is-selected':'',today?'is-today':'',hasTr?'is-training':'',hasFood?'is-food':'',unsync?'is-unsynced':'',!covered?'is-unavailable':''].filter(Boolean).join(' ');
      const label=[iso,...(hasTr?['有训练']:[]),...(hasFood?['已记饮食']:[]),...(unsync?['手表未同步']:[]),...(!covered?[D.isDemo?'超出示例范围':'无覆盖记录']:[])].join(' · ');
      cells+='<button type="button" data-cal-date="'+iso+'" class="'+classlist+'" aria-label="'+x(label)+'" title="'+x(label)+'"'+(today?' aria-current="date"':'')+'><span class="ov-cal-num">'+Number(iso.slice(8))+'</span><i class="ov-cal-dot" aria-hidden="true"></i></button>';
    }
    return '<section class="sf-card ov-calendar" aria-label="运动日历"><div class="sf-card-head"><h2>运动日历</h2><div class="ov-month-nav"><button type="button" class="sf-iconbtn" data-month="-1" aria-label="上个月">'+icon('left',16)+'</button><strong>'+month.slice(0,4)+' 年 '+Number(month.slice(5))+' 月</strong><button type="button" class="sf-iconbtn" data-month="1" aria-label="下个月">'+icon('right',16)+'</button></div></div><div class="ov-cal-grid">'+cells+'</div><footer class="ov-cal-foot"><div class="ov-cal-key"><span><i class="ov-ring-key"></i>训练</span><span><i class="ov-dot-key"></i>饮食</span><span><i class="ov-missing-key"></i>未同步</span></div><button class="ov-text-link" data-cal-date="'+x(date)+'">'+mds(date)+' 详情 '+icon('right',13)+'</button></footer></section>';
  }
  const colors=['#008c8c','#505e65','#a9b4b9','#d0d8db'];
  const macroList=[['carbs','碳水化合物'],['protein','蛋白质'],['fat','脂肪']];
  function stack(items){const bars=items.filter(i=>finite(i.pct)&&i.pct>0);const total=bars.reduce((s,i)=>s+i.pct,0);return '<div class="ov-stack" aria-hidden="true">'+(total?bars.map(i=>'<i style="flex:'+i.pct+';background:'+i.color+'"></i>').join(''):'<i style="flex:1;background:#d1d7d8"></i>')+'</div>';}
  function rows(items){return '<ul class="ov-stat-list">'+items.map(i=>'<li><span class="ov-row-name"><i style="background:'+i.color+'"></i>'+x(i.label)+'</span><span class="ov-row-value"><b>'+num(i.value,i.dec||0)+'</b> <small>'+x(i.unit)+'</small></span><span class="ov-row-pct">'+(finite(i.pct)?num(i.pct)+'%':'—')+'</span></li>').join('')+'</ul>';}
  function cardHead(title,subtitle,tab){return '<div class="sf-card-head"><h2>'+x(title)+'</h2>'+(tab?'<button type="button" class="ov-sub-link" data-tab="'+tab+'">'+x(subtitle)+icon('right',14)+'</button>':'<span class="ov-head-note">'+x(subtitle)+'</span>')+'</div>';}
  function foot(k,s){return '<footer class="ov-foot">'+icon(k,15)+'<span>'+x(s)+'</span></footer>';}
  function bottom(cur,D,state){
    const mix=cur.trainingMix.filter(t=>t.sessions||t.minutes).map((t,i)=>({label:t.label,color:colors[i%4],value:t.minutes,pct:t.pct,unit:'分钟'})),mac=macroList.map(([k,label],i)=>({label,color:colors[i],value:cur.macros[k],pct:cur.macroEnergyPct[k],unit:'g'}));
    const f=cur.trainingSessions?(num(cur.trainingSessions)+' 次训练 · 单次平均 '+num(cur.totalTrainingMinutes/cur.trainingSessions,1)+' 分钟'):(cur.coverage.training?'暂无训练':'缺记录');
    const dietFoot='营养完整 '+num(cur.coverage.macros??cur.coverage.diet)+' / '+cur.dayCount+' 天';
    const ws=[['restingHR','静息心率','bpm','heart'],['hrv','夜间 HRV','ms','pulse'],['spo2','血氧饱和度','%','drop']];
    const st=state.sync||D.getSyncState?.()||{},lastWatch=cur.days.filter(d=>['synced','partial'].includes(d.watchStatus)).at(-1);
    const syncedDate=st.syncedAt?new Date(st.syncedAt):null,validSync=syncedDate&&!isNaN(syncedDate.valueOf()),syncTime=validSync?new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(syncedDate):null;
    const watchLabel=D.isDemo?'待接入':st.sourceLabel||'手表记录',watchStatus=D.isDemo?'示例':st.stale?'上次 '+(syncTime||'—'):syncTime?'同步 '+syncTime:lastWatch?'截至 '+md(lastWatch.date):'待接入';
    return '<section class="ov-bottom" aria-label="区间分析"><article class="sf-card ov-analysis ov-training">'+cardHead('训练构成','时长占比','training')+stack(mix)+rows(mix)+(mix.length?'':'<p class="ov-empty">暂无训练项目</p>')+foot('clock',f)+'</article><article class="sf-card ov-analysis ov-nutrition">'+cardHead('日均营养摄入','供能占比','nutrition')+stack(mac)+rows(mac)+foot('calendar',dietFoot)+'</article><article class="sf-card ov-analysis ov-watch">'+cardHead('手表指标','已记录均值（含部分）')+'<ul class="ov-watch-list">'+ws.map(([k,label,unit,ic],i)=>'<li><span>'+icon(ic,17)+label+'</span>'+spark(cur.days.map(d=>d[k]),'line',i>0)+'<span class="ov-watch-val"><b>'+num(cur.watch[k],k==='spo2'?1:0)+'</b><small>'+unit+'</small></span></li>').join('')+'</ul><footer class="ov-foot ov-watch-foot"><span>'+icon('watch',15)+x(watchLabel)+'</span><button type="button" data-sources class="ov-sub-link">'+x(watchStatus)+'</button></footer></article></section>';
  }
  // Each concentric ring represents a measured share, on its own 0–100 scale.
  function drillCard(label,value,sub='',art=''){
    return '<article class="sf-kpi ov-drill-kpi"><div class="ov-kpi-title">'+x(label)+'</div><div class="ov-kpi-content"><div class="ov-kpi-number">'+value+'</div>'+art+'</div>'+(sub?'<small class="ov-drill-meta">'+x(sub)+'</small>':'')+'</article>';
  }
  function detailRows(items){
    return '<div class="ov-record-list" tabindex="0" aria-label="记录列表">'+(items.length?items.map(r=>'<button type="button" class="ov-record-row" data-cal-date="'+x(r.iso)+'"><span class="ov-record-name"><strong>'+x(r.name)+'</strong><small>'+x(r.caption)+'</small></span><span class="ov-record-amount">'+x(r.amount)+'</span>'+icon('right',14)+'</button>').join(''):'<p class="ov-empty">暂无记录</p>')+'</div>';
  }
  const ringColors=['#008c8c','#59b1aa','#95ceca','#425d66'];
  function rings(items,center,unit,centerLabel){
    const ringCount=Math.max(items.length,1),step=ringCount>3?29:37,stroke=ringCount>3?18:24,ringR=i=>140-i*step;
    const circles=items.length?items:[{label:'未记录',pct:null,color:ringColors[0],value:null,unit:''}];
    const label=items.map(i=>i.label+' '+(finite(i.pct)?num(i.pct,1)+'%':'缺测')).join('；');
    return '<div class="ov-rings-layout"><div class="ov-drill-chart"><svg class="ov-rings-chart" viewBox="0 0 320 320" role="img" aria-label="'+x(label||'暂无记录')+'">'+circles.map((it,i)=>{
      const r=ringR(i),pct=finite(it.pct)?Math.max(0,Math.min(100,it.pct)):null,color=it.color;
      const base='<circle class="ov-ring-track" cx="160" cy="160" r="'+r+'" fill="none" stroke="#edf1f1" stroke-width="'+stroke+'"/>';
      return base+(pct>0?'<circle class="ov-ring-share" cx="160" cy="160" r="'+r+'" fill="none" stroke="'+color+'" stroke-width="'+stroke+'" stroke-linecap="round" pathLength="100" stroke-dasharray="'+pct+' 100" transform="rotate(-90 160 160)"><title>'+x(it.label+' '+num(pct,1)+'%')+'</title></circle>':'');
    }).join('')+'<text x="160" y="143" class="ov-rings-label" text-anchor="middle" font-size="11" fill="#697579">'+x(centerLabel)+'</text><text x="160" y="167" class="ov-rings-value" text-anchor="middle" font-size="'+(String(center).length>6?'20':'26')+'" font-weight="670" fill="#1e2b30">'+x(center)+'</text><text x="160" y="184" class="ov-rings-unit" text-anchor="middle" font-size="11" fill="#697579">'+x(unit)+'</text></svg></div><div class="ov-rings-legend">'+(items.length?items.map(i=>'<div class="ov-ring-row"><span class="ov-ring-name"><i style="background:'+i.color+'"></i>'+x(i.label)+'</span><div class="ov-ring-readout"><strong>'+num(i.value,i.dec||0)+'<small> '+x(i.unit)+'</small></strong><span>'+ (finite(i.pct)?num(i.pct,1)+'%':'—')+'</span></div></div>').join(''):'<p class="ov-empty">暂无数据</p>')+'</div></div>';
  }
  function bodySeries(days,key,title,unit,color){
    const decimals=key==='weightKg'?2:1,points=days.flatMap((d,i)=>finite(d.body?.[key])?[{i,date:d.date,v:d.body[key]}]:[]);
    const mn=points.length?Math.min(...points.map(p=>p.v)):null,mx=points.length?Math.max(...points.map(p=>p.v)):null;
    const W=430,H=142,L=44,R=14,T=10,B=28,py=v=>mx===mn?(T+H-B)/2:T+(H-T-B)*(mx-v)/(mx-mn),px=i=>L+(W-L-R)*(days.length===1?.5:i/(days.length-1));
    let lines='',dots='',ticks='';
    if(points.length){
      const unique=mn===mx?[mn]:[mn,(mn+mx)/2,mx];
      ticks=unique.map(v=>'<line x1="'+L+'" x2="'+(W-R)+'" y1="'+py(v)+'" y2="'+py(v)+'" stroke="#e4e9e9"/><text x="'+(L-7)+'" y="'+(py(v)+4)+'" font-size="11" fill="#718085" text-anchor="end">'+num(v,decimals)+'</text>').join('');
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i];
        lines+='<line x1="'+px(a.i)+'" y1="'+py(a.v)+'" x2="'+px(b.i)+'" y2="'+py(b.v)+'" stroke="'+color+'" stroke-width="2" stroke-linecap="round" '+(b.i-a.i>1?'stroke-dasharray="4 5"':'')+'/>';
      }
      dots=points.map(p=>'<circle cx="'+px(p.i)+'" cy="'+py(p.v)+'" r="3.5" fill="'+color+'" stroke="white" stroke-width="1"><title>'+p.date+' · '+num(p.v,decimals)+' '+unit+'</title></circle>').join('');
    }else ticks='<text x="215" y="58" font-size="13" fill="#879294" text-anchor="middle">暂无记录</text>';
    const first=days[0]?.date,last=days.at(-1)?.date,latest=points.at(-1)?.v;
    return '<section class="ov-body-series" aria-label="'+title+'"><header><span class="ov-body-series-label">'+x(title)+'</span><strong>'+num(latest,decimals)+' <small>'+unit+'</small></strong></header><svg viewBox="0 0 '+W+' '+H+'" class="ov-body-plot" role="img" aria-label="'+title+'趋势，'+points.length+'个有效记录；单位 '+unit+'">'+ticks+lines+dots+'<text x="'+L+'" y="'+(H-4)+'" fill="#718085" font-size="11">'+mds(first)+'</text><text x="'+(W-R)+'" y="'+(H-4)+'" fill="#718085" font-size="11" text-anchor="end">'+mds(last)+'</text></svg></section>';
  }
  function drill(cur,state,D){
    const t=state.tab,d=cur.days.slice().reverse(),cov=cur.coverage,R=[];let cards=[],section='',subtitle='',chartHead='',right='',chartSub='',per=cur.dayCount+' 天';
    if(t==='training'){
      const sessions=d.flatMap(v=>v.workouts.map(w=>({day:v,w})));
      cards=[drillCard('累计训练',val(cur.totalTrainingMinutes,'分钟'),cov.training<cur.dayCount?'完整 '+cov.training+'/'+cur.dayCount+' 天':''),drillCard('训练日',val(cur.trainingDays,'天')),drillCard('训练次数',val(cur.trainingSessions,'次')),drillCard('单次平均',val(cur.trainingSessions?(cur.totalTrainingMinutes/cur.trainingSessions):null,'分钟',1))];
      sessions.forEach(({day:v,w})=>R.push({iso:v.date,name:w.name,caption:md(v.date)+' · '+w.startTime+' – '+w.endTime,amount:num(w.minutes)+' 分钟'}));section='训练记录';subtitle=R.length+' 次';chartHead='训练构成';chartSub='时长占比';
      const mix=cur.trainingMix.map((u,i)=>({label:u.label,color:ringColors[i],value:u.minutes,unit:'分钟',pct:u.pct})).filter(i=>i.value>0);right=rings(mix,num(cur.totalTrainingMinutes),'分钟','训练时长');
    }else if(t==='nutrition'){
      const full=cur.coverage.diet,partial=d.filter(v=>v.dietStatus==='partial').length;
      cards=[drillCard('日均摄入',val(cur.avgIntakeKcal,'kcal'),full+'/'+cur.dayCount+' 天'),...macroList.map(([k,l])=>drillCard('日均'+l,val(cur.macros[k],'g',1)))];
      d.filter(v=>v.meals.length||v.dietStatus!=='missing').forEach(v=>R.push({iso:v.date,name:mds(v.date)+' 饮食',caption:(v.dietStatus==='complete'?'完整':'部分')+' · '+v.meals.length+' 餐/次'+(v.dietEstimate?' · 已记录估算':''),amount:finite(v.intakeKcal)?num(v.intakeKcal)+' kcal':v.dietEstimate?.kcal?rangeText(v.dietEstimate.kcal):v.dietEstimate?.protein?'蛋白 '+rangeText(v.dietEstimate.protein):'文字记录'}));section='饮食日记';subtitle=full+' 完整 · '+partial+' 部分';chartHead='营养素供能';chartSub=(cur.coverage.macros??full)+' 个完整日';
      const macro=macroList.map(([k,label],i)=>({label,color:ringColors[i],value:cur.macros[k],unit:'g',pct:cur.macroEnergyPct[k],dec:1}));right=rings(macro,num(cur.avgIntakeKcal),'kcal','日均摄入');
    }else if(t==='sleep'){
      const nights=d.filter(v=>finite(v.sleepMinutes)),stageNights=nights.filter(v=>['deep','light','rem'].every(k=>finite(v.sleep?.stages?.[k]))),st=['deep','light','rem'].map(k=>avg(stageNights.map(n=>n.sleep.stages[k]))),total=sumValid(st);
      cards=[drillCard(cov.sleepPartial?'已记录平均睡眠':'平均睡眠',sleepVal(cur.avgSleepMinutes),cov.sleep+'/'+cur.dayCount+' 晚'+(cov.sleepPartial?' · 含部分 '+cov.sleepPartial:''),D.isDemo?ring(cur.avgSleepMinutes):spark(cur.days.map(v=>v.sleepMinutes))),drillCard('有记录夜晚',val(cov.sleep,'晚')),drillCard('最短一晚',sleepVal(nights.length?Math.min(...nights.map(v=>v.sleepMinutes)):null)),drillCard('最长一晚',sleepVal(nights.length?Math.max(...nights.map(v=>v.sleepMinutes)):null))];
      nights.forEach(v=>R.push({iso:v.date,name:mds(v.date)+' 醒来',caption:(v.sleep?.start&&v.sleep?.end?v.sleep.start.slice(11,16)+' 入睡 · '+v.sleep.end.slice(11,16)+' 醒来':'起止时间未记录')+(v.metricCoverage?.sleepMinutes==='partial'?' · 部分':''),amount:Math.floor(Math.round(v.sleepMinutes)/60)+' 时 '+Math.round(v.sleepMinutes)%60+' 分'}));section='夜间睡眠';subtitle=nights.length+' 晚';chartHead='已记录平均睡眠阶段';chartSub=stageNights.length+' 晚'+(cov.sleepPartial?' · 含部分':'');
      const stages=['深睡','浅睡','快速眼动'].map((label,i)=>({label,color:ringColors[i],value:st[i],unit:'分钟',pct:finite(st[i])&&total?st[i]/total*100:null}));const n=cur.avgSleepMinutes;right=rings(stages,finite(n)?Math.floor(Math.round(n)/60)+'时'+Math.round(n)%60+'分':'—','','平均睡眠');
    }else{
      const bd=d.filter(v=>finite(v.body?.weightKg)||finite(v.body?.waistCm)),wt=bd.filter(v=>finite(v.body?.weightKg)),waist=bd.filter(v=>finite(v.body?.waistCm));
      cards=[drillCard('最近体重',val(wt[0]?.body.weightKg,'kg',2),wt[0]?wt[0].date:'暂无记录'),drillCard('最近腰围',val(waist[0]?.body.waistCm,'cm',1),waist[0]?waist[0].date:'暂无记录'),drillCard('体重变化',val(wt.length>1?wt[0].body.weightKg-wt.at(-1).body.weightKg:null,'kg',2)),drillCard('有效记录日',val(bd.length,'天'))];
      bd.forEach(v=>R.push({iso:v.date,name:mds(v.date)+' 身体测量',caption:finite(v.body.waistCm)?'腰围 '+num(v.body.waistCm,1)+' cm':'腰围未记录',amount:finite(v.body.weightKg)?num(v.body.weightKg,2)+' kg':'体重未记录'}));section='身体测量';subtitle=bd.length+' 天';chartHead='指标趋势';chartSub=per;
      right='<div class="ov-body-series-wrap">'+bodySeries(cur.days,'weightKg','体重','kg','#008c8c')+bodySeries(cur.days,'waistCm','腰围','cm','#687e85')+'</div>';
    }
    const cal=(t==='nutrition'||t==='sleep')&&host.StarkDailyCalendar;
    const list='<article class="sf-card ov-detail-list'+(cal?' ov-calendar-records':'')+'">'+cardHead(section,subtitle)+detailRows(R)+'</article>';
    const left=cal?cal.render(D,state,cur,t):list;
    return '<section class="sf-kpis ov-kpis ov-drill-kpis">'+cards.join('')+'</section><section class="ov-main ov-drill" data-topic="'+x(t)+'">'+left+'<article class="sf-card ov-analysis ov-drill-side">'+cardHead(chartHead,chartSub)+right+'</article>'+(cal?list:'')+'</section>';
  }
  // Daylight arrangement uses the same validated public adapter and six
  // trend series. Missing energy dates break lines instead of being zero.
  function daylightEnergyGraphic(cur,W=640,H=148){
    const L=54,R=14,T=12,B=22,days=cur.days||[],points=days.map(d=>({date:d.date,values:{intake:completeIntake(d),expenditure:completeExpenditure(d)}}));
    const keys=['expenditure','intake'],palette={expenditure:'#355f82',intake:'#91561f'},freq=Math.max(1,Math.ceil(points.length/6));
    const measured=points.some(p=>keys.some(k=>finite(p.values[k])));
    if(!measured)return '<div class="ov-daylight-energy-chart ov-daylight-empty">暂无记录</div>';
    const scale=axisScale(points,'energy',keys),dx=i=>points.length===1?(W+L-R)/2:L+(W-L-R)*i/(points.length-1),dy=v=>T+(H-T-B)*(scale.high-v)/(scale.high-scale.low);
    let paths=scale.ticks.map(t=>'<line x1="'+L+'" x2="'+(W-R)+'" y1="'+dy(t)+'" y2="'+dy(t)+'" stroke="#8c9b9f" stroke-dasharray="3 4" opacity=".38"/><text x="'+(L-9)+'" y="'+(dy(t)+3)+'" text-anchor="end" class="ov-daylight-axis">'+x(num(t))+'</text>').join('');
    for(const key of keys){let d='',dots='',previous=false;for(let i=0;i<points.length;i++){const v=points[i].values[key];if(!finite(v)){previous=false;continue;}const px=dx(i),py=dy(v);d+=(previous?' L ':' M ')+px.toFixed(2)+' '+py.toFixed(2);dots+='<circle cx="'+px.toFixed(2)+'" cy="'+py.toFixed(2)+'" r="2.2" fill="'+palette[key]+'"><title>'+x(points[i].date+' · '+seriesLabels[key]+' '+num(v)+' kcal')+'</title></circle>';previous=true;}
      if(d)paths+='<path d="'+d+'" stroke="'+palette[key]+'" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" fill="none"/>'+dots;
    }
    for(let i=0;i<points.length;i++)if(i===0||i===points.length-1||i%freq===0)paths+='<text x="'+dx(i)+'" y="'+(H-6)+'" text-anchor="'+(i===0?'start':i===points.length-1?'end':'middle')+'" class="ov-daylight-axis">'+x(mds(points[i].date))+'</text>';
    return '<div class="ov-daylight-energy-chart" role="region" aria-label="每日完整摄入与总消耗趋势"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="蓝线总消耗、棕线摄入">'+paths+'</svg></div>';
  }
  function daylightEnergy(cur){
    const intake=avg(cur.days.map(completeIntake)),out=avg(cur.days.map(completeExpenditure));
    return '<section class="sf-card ov-daylight-energy">'+cardHead('热量收支','')+
      '<div class="ov-daylight-energy-summary"><div><small><i style="background:#355f82"></i>日均消耗</small>'+val(out,'kcal')+'</div><div><small><i style="background:#91561f"></i>日均摄入</small>'+val(intake,'kcal')+'</div></div>'+daylightEnergyGraphic(cur)+'</section>';
  }
  function daylightRecent(cur){
    const newest=cur.days.flatMap(day=>(day.workouts||[]).map(w=>({day,w}))).sort((a,b)=>b.day.date.localeCompare(a.day.date)||String(b.w.timestamp||b.w.start||b.w.startTime||'').localeCompare(String(a.w.timestamp||a.w.start||a.w.startTime||''))||String(a.w.id||'').localeCompare(String(b.w.id||''))).slice(0,3);
    const rec=newest.map(({day,w})=>({iso:day.date,name:w.name||'运动记录',caption:md(day.date)+(w.startTime?' · '+w.startTime:''),amount:finite(w.minutes)?num(w.minutes,1)+' 分钟':'—'}));
    return '<section class="sf-card ov-daylight-recent">'+cardHead('最近训练','全部记录','training')+detailRows(rec)+'</section>';
  }
  function daylightOverview(D,state,cur,prev,trendData){
    return '<div class="ov-daylight"><div class="ov-daylight-top">'+trend(cur,prev,state,trendData)+kpis(cur,prev,D,['sleep','training'])+'</div><div class="ov-daylight-mid">'+daylightEnergy(cur)+daylightRecent(cur)+'</div><div class="ov-daylight-lower"><div class="ov-daylight-left">'+kpis(cur,prev,D,['steps','nutrition'])+bottom(cur,D,state)+'</div>'+calendar(D,state,cur)+'</div></div>';
  }
  function fitDaylightEnergy(root,cur,signal){
    const plot=root.querySelector('.ov-daylight-energy-chart:not(.ov-daylight-empty)');
    if(!plot)return;
    let last='';
    const draw=()=>{
      if(signal.aborted||!plot.isConnected||!plot.clientWidth)return;
      const W=Math.max(300,Math.floor(plot.clientWidth)),token=parseInt(getComputedStyle(plot).getPropertyValue('--energy-chart-height'),10),H=Number.isFinite(token)&&token>=96?token:148,key=W+'x'+H;
      if(last===key)return;last=key;
      const fresh=document.createElement('div');fresh.innerHTML=daylightEnergyGraphic(cur,W,H);const svg=fresh.querySelector('svg');
      if(svg)plot.replaceChildren(svg);
    };
    draw();
    const ro=typeof ResizeObserver==='function'?new ResizeObserver(draw):null;ro?.observe(plot);
    window.addEventListener('resize',draw,{signal});
    signal.addEventListener('abort',()=>ro?.disconnect(),{once:true});
  }
  const active=new WeakMap(),pausedPosition=new WeakMap();
  function tearDown(root,old){if(old){old.abort.abort();old.chart?.destroy();active.delete(root);}}
  // A real view unmount releases observers and handlers while retaining only
  // the previous same-range chart index, not its detached DOM or listeners.
  function dispose(root,{preserve=true}={}){
    const old=active.get(root);
    if(preserve&&old?.chart&&old.rangeKey){const index=old.chart.getIndex();if(Number.isFinite(index))pausedPosition.set(root,{rangeKey:old.rangeKey,index});else pausedPosition.delete(root);}
    else if(old||!preserve)pausedPosition.delete(root);
    tearDown(root,old);
  }
  function render(root,state,actions){
    const old=active.get(root),prior=old?{rangeKey:old.rangeKey,index:old.chart?.getIndex()}:pausedPosition.get(root);pausedPosition.delete(root);tearDown(root,old);
    const ac=new AbortController(),opts={signal:ac.signal},b=bounds(state),{D,cur,prev}=b,isTop=(!state.tab||state.tab==='overview'),trendData=isTop?buildTrendData(D,state,cur,prev):null;
    if(state.hidden){root.innerHTML='<section class="sf-card ov-empty">个人健康数据已隐藏</section>';active.set(root,{abort:ac,chart:null});return;}
    root.innerHTML='<div class="ov-view">'+hero(cur,state)+(isTop?daylightOverview(D,state,cur,prev,trendData):drill(cur,state,D))+'</div>';
    const rangeKey=cur.start+'|'+cur.end,chart=isTop?drawChart(root,cur,prev,state,prior?.rangeKey===rangeKey?prior.index:null,trendData):null; active.set(root,{abort:ac,chart,rangeKey});
    if(isTop)fitDaylightEnergy(root,cur,ac.signal);
    const selG=el=>el?.closest?.('[data-group]');
    function tip(el){
      if(!chart)return;const box=root.querySelector('.ov-chart-tip');if(!box)return;
      const g=selG(el);if(!g){box.hidden=true;return;} const v=chart.points[Number(g.dataset.group)];if(!v){box.hidden=true;return;}
      box.innerHTML=chart.tipHTML(v);
      box.hidden=false;
      const section=box.closest('.ov-trend'),sr=section.getBoundingClientRect(),gr=g.getBoundingClientRect();box.style.left=Math.max(8,Math.min(sr.width-box.offsetWidth-9,gr.left-sr.left+gr.width/2-box.offsetWidth/2))+'px';box.style.top=Math.max(42,gr.top-sr.top+12)+'px';
    }
    if(chart){
      root.addEventListener('pointerover',e=>tip(e.target),opts);
      root.addEventListener('pointerout',e=>{if(selG(e.target)&&!selG(e.relatedTarget))tip(null);},opts);
      root.addEventListener('focusin',e=>tip(e.target),opts);
      root.addEventListener('focusout',e=>{if(selG(e.target)&&!selG(e.relatedTarget))tip(null);},opts);
      root.addEventListener('keydown',e=>{const g=selG(e.target);if(g&&['Enter',' '].includes(e.key)){e.preventDefault();g.dispatchEvent(new MouseEvent('click',{bubbles:true}));}else if(g&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const i=Number(g.dataset.group),j=e.key==='Home'?0:e.key==='End'?chart.points.length-1:Math.max(0,Math.min(chart.points.length-1,i+(e.key==='ArrowLeft'?-1:1)));root.querySelector('[data-group="'+j+'"]')?.focus();}if(e.key==='Escape')tip(null);},opts);
    }
    root.addEventListener('change',e=>{
      const select=e.target.closest('select');if(!select)return;
      if(select.hasAttribute('data-exercise')){
        actions.set({strengthKey:select.value,strengthReps:null});
        root.querySelector('[data-exercise]')?.focus({preventScroll:true});
      }else if(select.hasAttribute('data-exercise-reps')){
        const key=root.querySelector('[data-exercise]')?.value;
        actions.set({strengthKey:key,strengthReps:Number(select.value)});
        root.querySelector('select[data-exercise-reps]')?.focus({preventScroll:true});
      }
    },opts);
    root.addEventListener('click',e=>{
      const node=e.target.closest('button,[data-group]');if(!node||!root.contains(node)||!node.closest('.ov-view'))return;const a=node.dataset;
      if('period'in a) actions.setRange(Number(a.period));
      else if('custom'in a)actions.openRange();
      else if('editBody'in a)actions.openBodyEdit();
      else if('add'in a)actions.openAdd(state.date||cur.end,state.tab==='body'?'body':undefined);
      else if('sources'in a)actions.sources();
      else if('calDate'in a)actions.openDay(a.calDate);
      else if('dailyMonth'in a&&host.StarkDailyCalendar)actions.set(host.StarkDailyCalendar.monthPatch(D,state,cur,state.tab,Number(a.dailyMonth)));
      else if('month'in a){const m=state.calendarMonth||(state.date||cur.end).slice(0,7);actions.set({calendarMonth:monthShift(m,Number(a.month))});}
      else if('metric'in a)actions.set({metric:a.metric});
      else if('tab'in a){if(a.tab==='overview'){if(state.metric!=='steps')actions.set({metric:'steps'});root.querySelector('.ov-trend')?.scrollIntoView({block:'nearest',behavior:'smooth'});}else actions.set({tab:a.tab,view:'overview',drillExpanded:false});}
      else if('group'in a&&chart){const p=chart.points[Number(a.group)];if(p)actions.openDay(p.date);}
    },opts);
  }
  host.StarkOverview=Object.freeze({render,dispose});
})(window);
