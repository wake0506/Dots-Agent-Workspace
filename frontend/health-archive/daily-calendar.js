/* Agent Workspace 健康档案 — 饮食、睡眠的月历。依赖只读 StarkData 接口。 */
(function (host) {
  'use strict';
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const finite=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
  const format=v=>Math.round(v).toLocaleString('zh-CN');
  const left='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m14 6-6 6 6 6"/></svg>';
  const right='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m10 6 6 6-6 6"/></svg>';
  const monthValid=m=>typeof m==='string'&&/^\d{4}-(?:0[1-9]|1[0-2])$/.test(m)&&m>='1900-01'&&m<='2199-12';
  const dateMonth=date=>String(date??'').slice(0,7);
  function shiftMonth(month,delta){
    const [y,m]=month.split('-').map(Number),dt=new Date(Date.UTC(y,m-1+delta,1));
    const next=dt.toISOString().slice(0,7);return monthValid(next)?next:month;
  }
  function viewKey(cur,kind){return kind+':'+cur.start+':'+cur.end;}
  function monthOf(D,state,cur,kind){
    return state.dailyCalendarKey===viewKey(cur,kind)&&monthValid(state.dailyCalendarMonth)
      ?state.dailyCalendarMonth:dateMonth(cur.end||D.TODAY);
  }
  function monthPatch(D,state,cur,kind,delta){
    const current=monthOf(D,state,cur,kind);const change=Number(delta);
    const month=change===0?dateMonth(cur.end||D.TODAY):shiftMonth(current,change===1?1:change===-1?-1:0);
    return {dailyCalendarKey:viewKey(cur,kind),dailyCalendarMonth:month};
  }
  function metric(day,kind,future){
    const noFutureRecord=kind==='nutrition'?!finite(day?.intakeKcal)&&day?.dietStatus!=='partial':!finite(day?.sleepMinutes);
    if(future&&noFutureRecord)return {status:'future',value:'—',unit:'',badge:'未来',aria:'未来日期'};
    if(kind==='nutrition'){
      if(finite(day?.intakeKcal)&&['complete','partial'].includes(day.dietStatus)){
        const partial=day.dietStatus==='partial';
        return {status:partial?'partial':'complete',value:format(day.intakeKcal),unit:'kcal',badge:partial?'部分':'',aria:format(day.intakeKcal)+' 千卡，'+(partial?'部分记录小计':'完整记录')};
      }
      if(day?.dietStatus==='partial'){
        const e=day.dietEstimate?.kcal;
        if(e&&finite(e.min)&&finite(e.max))return {status:'partial',value:e.min===e.max?'约'+format(e.min):format(e.min)+'–'+format(e.max),unit:'kcal',badge:'估算',aria:'已记录摄入估算 '+format(e.min)+' 至 '+format(e.max)+' 千卡，非全天完整值'};
        return {status:'partial',value:day.meals?.length?'有记录':'—',unit:'',badge:'部分',aria:'部分饮食记录，热量未测'};
      }
      return {status:'missing',value:'—',unit:'',badge:'未记',aria:'未记录饮食热量'};
    }
    if(finite(day?.sleepMinutes)){
      const total=Math.round(day.sleepMinutes),h=Math.floor(total/60),m=total%60,partial=day.metricCoverage?.sleepMinutes==='partial'||(day.metricCoverage?.sleepMinutes==null&&day.watchStatus==='partial');
      return {status:partial?'partial':'complete',value:h+'<small>时</small>'+String(m).padStart(2,'0')+'<small>分</small>',unit:'',badge:partial?'部分':'',aria:h+' 小时 '+m+' 分钟，按醒来日'+(partial?'，部分同步':'')};
    }
    const unsync=['partial','unsynced'].includes(day?.watchStatus);
    return {status:unsync?'unsynced':'missing',value:'—',unit:'',badge:unsync?'未同步':'未记',aria:unsync?'手表数据未同步':'未记录睡眠时长'};
  }
  function render(D,state,cur,kind){
    if(!['nutrition','sleep'].includes(kind))throw new TypeError('Unknown calendar metric.');
    const month=monthOf(D,state,cur,kind), first=month+'-01', offset=(new Date(first+'T12:00:00Z').getUTCDay()+6)%7;
    const year=Number(month.slice(0,4)), monthNumber=Number(month.slice(5)), daysThisMonth=new Date(Date.UTC(year,monthNumber,0)).getUTCDate();
    const weeks=Math.ceil((offset+daysThisMonth)/7), cellCount=weeks*7, begin=D.shiftDate(first,-offset), end=D.shiftDate(begin,cellCount-1);
    const days=D.getDays(begin,end), today=D.referenceDate||D.TODAY, selected=state.date||cur.end;
    const title=kind==='nutrition'?'饮食日记':'夜间睡眠';
    let cells=['一','二','三','四','五','六','日'].map(w=>'<span class="daily-cal-weekday" aria-hidden="true">'+w+'</span>').join('');
    let hasPartial=false;
    for(let j=0;j<cellCount;j++){
      const date=D.shiftDate(begin,j),day=days[j],other=dateMonth(date)!==month,inRange=date>=cur.start&&date<=cur.end,future=date>today,v=metric(day,kind,future);
      const classes=['daily-cal-cell','is-'+v.status,other?'is-outside':'',inRange?'is-in-range':'',selected===date?'is-selected':'',today===date?'is-today':''].filter(Boolean).join(' ');
      const label=date+' · '+title+' · '+v.aria+(inRange?' · 当前统计区间':'');
      const incomplete=v.status==='partial',unsynced=v.status==='unsynced';hasPartial||=incomplete;
      let value;
      if(unsynced&&kind==='sleep')value='<span class="daily-cal-state">未同步</span>';
      else if(v.value==='—')value='<span class="daily-cal-dash">—</span>';
      else if(kind==='nutrition')value='<span class="daily-cal-number">'+v.value+'</span>'+(v.unit==='kcal'?'<small class="daily-cal-unit">kcal</small>':'');
      else value='<span class="daily-cal-number daily-cal-sleep-number">'+v.value.replace(/(\d+)<small>(时|分)<\/small>/g,'<span class="daily-cal-chunk">$1<small class="daily-cal-unit">$2</small></span>')+'</span>';
      // Only one quiet marker for partial data; no separate label row, corner flag, or period number.
      cells+='<button type="button" class="'+classes+'" data-cal-date="'+date+'" data-status="'+v.status+'" aria-label="'+esc(label)+'" title="'+esc(label)+'"'+(today===date?' aria-current="date"':'')+'><span class="daily-cal-day">'+Number(date.slice(8))+'</span><span class="daily-cal-value">'+value+(incomplete?'<span class="daily-cal-partial-mark" aria-hidden="true">*</span>':'')+'</span></button>';
    }
    const foot=hasPartial?'<footer class="daily-cal-foot"><span class="daily-cal-key"><span><b class="daily-cal-partial-mark" aria-hidden="true">*</b> 部分记录</span></span></footer>':'';
    const move=(delta,icon,label)=>'<button type="button" class="sf-iconbtn" data-daily-month="'+delta+'" title="'+label+'" aria-label="'+label+'"'+(shiftMonth(month,delta)===month?' disabled':'')+'>'+icon+'</button>';
    const headMonth=month.slice(0,4)+' 年 '+Number(month.slice(5))+' 月';
    return '<article class="sf-card daily-calendar daily-calendar--'+kind+'" aria-label="'+title+'月历"><div class="sf-card-head"><h2>'+title+'</h2><div class="daily-cal-nav">'+move(-1,left,'上一月')+'<button type="button" class="daily-cal-month" data-daily-month="0" title="返回所选区间末月" aria-label="'+headMonth+'，返回所选区间末月">'+headMonth+'</button>'+move(1,right,'下一月')+'</div></div><div class="daily-cal-grid" data-weeks="'+weeks+'" style="--cal-weeks:'+weeks+'" aria-label="'+headMonth+(kind==='sleep'?'，按醒来日':'')+'">'+cells+'</div>'+foot+'</article>';
  }
  const api=Object.freeze({render,monthPatch,monthOf,metric});
  if(typeof module==='object'&&module.exports)module.exports=api;else host.StarkDailyCalendar=api;
})(typeof window==='object'?window:globalThis);
