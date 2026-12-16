const journey12=(()=>{
 const by=id=>record.find(t=>t.id===id);
 const clock=(d,t)=>Date.parse(d+'T'+t+':00+08:00');
 const iso=n=>new Date(n).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
 function event(t){
    const c=daybookDefaults(t),start=clock(t.day,c.dep),end=clock(c.arrDay,c.arr);
    if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start||end-start>7*86400000)return null;
    return {title:(t.train||'火车')+' · '+t.from+' → '+t.to,from:t.from+'站',start,end};
 }
 function calendarFile(t,lead){
    const v=event(t);if(!v||![5,15,30,60,120].includes(lead))throw Error('event');
    const escape=s=>s.replace(/\\/g,'\\\\').replace(/[\r\n]+/g,'\\n').replace(/[,;]/g,x=>'\\'+x);
    const encoder=new TextEncoder();
    const fold=s=>{let line='',out='';for(const c of s){if(encoder.encode(line+c).length>74){out+=line+'\r\n ';line='';}line+=c;}return out+line;};
    return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Tiecheng//Journey 0.12//ZH','CALSCALE:GREGORIAN','BEGIN:VEVENT',
     'UID:'+t.id+'@tiecheng.local','DTSTAMP:'+iso(Date.now()),'DTSTART:'+iso(v.start),'DTEND:'+iso(v.end),
     'SUMMARY:'+escape(v.title),'LOCATION:'+escape(v.from),'BEGIN:VALARM','TRIGGER:-PT'+lead+'M','ACTION:DISPLAY','DESCRIPTION:铁程乘车提醒',
     'END:VALARM','END:VEVENT','END:VCALENDAR',''].map(fold).join('\r\n');
 }
 function calendar(id){
   const t=by(id),v=t&&event(t);if(!v)return msg('请先在乘车卡补齐有效的出发和到达日期、时间');
   const c=daybookDefaults(t),native=window.RailAndroid?.calendar12;
   const d=toolDialog08('加入系统日历',`<section class="mod12"><div class="tile12"><h3>${esc(v.title)}</h3><p>${t.day}　${c.dep} 出发<br>${c.arrDay}　${c.arr} 到达</p><small>北京时间　·　不含座位和同行人</small></div>
    ${native?'<button class="primary wide" data-add>系统日历中确认保存</button><small>此方式按系统默认提醒，请在日历中核对。定时提醒可用下方文件导入。</small>':''}
    <label>文件中的提醒时间<select>${[5,15,30,60,120].map(m=>'<option value="'+m+'" '+(m===60?'selected':'')+'>提前 '+m+' 分钟</option>').join('')}</select></label>
    <button class="wide" data-file>保存带提醒的 .ics 文件</button><small>以上任选一种。日历应用可能忽略文件提醒。改签或取消后请手动更新日历。系统日历可能同步至设备账户。</small></section>`,'event12');
   if(native)d.querySelector('[data-add]').onclick=()=>RailAndroid.calendar12(JSON.stringify(v));
   d.querySelector('[data-file]').onclick=()=>{
     const body=calendarFile(t,+d.querySelector('select').value);
     if(window.RailAndroid?.exportEvent12)return RailAndroid.exportEvent12(body);
     const u=URL.createObjectURL(new Blob([body],{type:'text/calendar;charset=utf-8'}));download08(u,'铁程-'+t.day+'.ics');setTimeout(()=>URL.revokeObjectURL(u),20000);
   };
 }
 function health(){
   const d=toolDialog08('安卓运行检测','<div class="mod12"></div>','health12'),box=d.querySelector('div.mod12');
   const native=window.RailAndroid;
   function refresh(){
     if(!native?.health12){box.innerHTML='<p>安卓版可检测通知权限、后台限制、系统内存和测试提醒。网页支持导出带提醒的日历文件。</p>';return;}
     const h=JSON.parse(native.health12());
     if(!h.sdk){box.textContent='系统未返回检测结果，请检查应用设置。';return;}
     box.innerHTML=`<article class="tile12"><h3>Android API ${h.sdk}</h3>${[['通知与提醒通道',h.allowed?'已开启':'受限'],['后台限制',h.sdk<28?'系统未提供':h.restricted?'受限制':'未发现限制'],['省电模式',h.save?'开启':'关闭'],['电池优化',h.optimized?'受系统管理':'已豁免'],['系统可用内存',h.available+' MB']].map(([s,v])=>'<p class="row">'+s+'<b>'+v+'</b></p>').join('')}</article>
      <button class="wide primary" data-test>${h.allowed?'10 秒后发送测试通知':'申请通知权限'}</button>
      <div class="grid08"><button onclick="RailAndroid.openReminderSettings()">通知设置</button><button data-refresh>重新检测</button></div>
      ${h.test?'<small>上次向系统提交通知　'+new Date(h.test+28800000).toISOString().slice(0,19).replace('T',' ')+'</small>':''}
      <small>可锁屏检查是否收到。安卓后台调度和厂商省电可能推迟提醒，检测结果不保证送达。${h.low?'系统可用内存偏低，建议打开低性能模式。':''}</small><button class="wide" onclick="settings09()">低性能与外观设置</button>`;
     box.querySelector('[data-test]').onclick=e=>{
       if(!h.allowed)return native.requestReminderPermission();
       e.target.textContent=native.notifyTest12()?'已安排 · 可锁屏等待':'安排失败，请检查系统设置';
     };
     box.querySelector('[data-refresh]').onclick=refresh;
   }
   refresh();
   const onFocus=()=>{if(d.open)setTimeout(refresh,300);};window.addEventListener('focus',onFocus);
   d.addEventListener('close',()=>window.removeEventListener('focus',onFocus),{once:true});
 }
 function sleep(id){
   const t=by(id),c=t&&daybookDefaults(t),arr=t&&clock(c.arrDay,c.arr);
   if(!t||!Number.isFinite(arr))return msg('请先填写到达时间和到达日期');
   if(arr<=Date.now())return msg('计划到达时间已过，请核对乘车卡');
   const d=toolDialog08('睡眠乘车',`<section class="mod12"><p>${esc(t.train)}　${esc(c.arrDay)}　${esc(c.arr)} 计划抵达</p><h2>${esc(t.to)}站</h2>
   <small>距计划到站</small><strong class="remain12"></strong>${arrivalControls08(t)}
   <small>按时刻倒计时。不会唤醒屏幕，实际晚点请自己核对。关闭页面会恢复亮度，提醒设置会保留。</small>
   <button class="wide" onclick="journey12.health()">检查后台提醒</button><button class="wide" data-end>恢复亮度并退出</button></section>`,'sleep12');
   const countdown=()=>{const v=Math.max(0,Math.ceil((arr-Date.now())/1000));d.querySelector('.remain12').textContent=v?[Math.floor(v/3600),Math.floor(v/60)%60,v%60].map(x=>(''+x).padStart(2,'0')).join(':'):'计划时间已到';};
   const timer=setInterval(countdown,1000);countdown();
   const dim=v=>window.RailAndroid?.dim12?.(v);
   d.querySelector('[data-end]').onclick=()=>closeRailDialog(d);
   d.querySelector('select').addEventListener('change',e=>{
     const target=document.getElementById('trip-card-'+id)?.querySelector('[data-arrival-status]')?.parentElement?.querySelector('select');
     if(target)target.value=e.target.value;
   });
   d.addEventListener('close',()=>{clearInterval(timer);dim(false);},{once:true});dim(true);
 }
 function elder(id){
   const t=by(id);if(!t)return;
   const c=daybookDefaults(t);
   const d=toolDialog08('长辈接送卡','<section class="mod12"><div class="grid08"><button>去送站</button><button>去接站</button></div><div class="big12"></div><small>不含座位和身份证信息。接送时间与出入口请在出发前核实。</small><button class="primary wide">分享接送说明</button></section>','family12');
   const btns=d.querySelectorAll('.grid08 button');
   function show(arr){
     const change=arr&&reliable17.info(t,c);
     const station=arr?t.to:t.from,day=arr?change.day||c.arrDay:t.day,time=arr?change.time||c.arr:c.dep,verb=arr?change.late?'按手动晚点预计到达':'计划到达':'计划出发';
     btns.forEach((b,i)=>b.setAttribute('aria-pressed',i===+arr));
     d.querySelector('.big12').innerHTML=`<div>${esc(day||'日期待核对')}<br>${esc(t.train||'车次待核对')}　${verb}</div><h2>${esc(station)}站</h2><strong>${esc(time||'时间待核对')}</strong>${stationWarning11(station)}${sourceLink(amapSearch(station+'站',rail10.city(station)),'地图找站')}`;
     const b=d.querySelector('.primary');b.disabled=!time;
     b.onclick=async()=>{
       if(arr&&change.eta!==reliable17.info(t).eta){show(true);return msg('时间已更新，请再次核对');}
       const text=[arr?'接站':'送站',station+'站',day,t.train,verb+' '+time,'请看准车站全名，临时变化以车站公告为准。'].join('\n');
       if(window.RailAndroid?.shareCard)return RailAndroid.shareCard(text);
       try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);msg('已复制');}}catch(e){if(e.name!=='AbortError')d.querySelector('small').textContent=text;}
     };
   }
   btns.forEach((b,i)=>b.onclick=()=>show(i===1));show(true);
 }
 function audit(t){
   const c=daybookDefaults(t),result=[];
   result.push(event(t)?'已填写到发时间'+(c.arrDay!==t.day?'，跨日到达':''):'先核对到发时刻与日期');
   result.push(typeof checkTrip12==='function'?checkTrip12(t):'请打开数据中心核对时刻');
   const legs=t.connection?groupedConnections().get(t.connection.id)||[]:[];
   const at=legs.findIndex(r=>r.id===t.id);
   for(const i of [at-1,at])if(i>=0&&legs[i+1]){
     const g=transferSummary(legs[i],legs[i+1]);result.push(g.kind+' · '+g.stations+' · '+g.interval+' · '+transferRisk08(g)[1]);
   }
   if(!legs.length)result.push('未关联换乘段，可在「我的」组合联程。');
   if(c.arr&&c.arrDay){
     const list=Care09.schedule(gateway08(t.to));
     for(const v of list.slice(0,5)){
       const slack=serviceMinutes(v.last)+1440*(Number(v.after)-Number(c.arr<'04:00'))-serviceMinutes(c.arr)-20-reliable17.info(t,c).late;
       result.push(v.label+' 往'+v.to+' · 常规末班 '+v.last+'，预留 20 分钟后'+(slack<0?'差 '+(-slack):'余 '+slack)+' 分钟');
     }
     if(!list.length)result.push('暂无本站对应方向的末班资料，请在末班地铁页手动核对。');
   }
   return result.filter(Boolean);
 }
 function check(id){
   const t=by(id);if(!t)return;
   toolDialog08('出行体检',`<section class="mod12"><h3>${esc(t.train)}　${esc(t.from)} → ${esc(t.to)}</h3>${stationWarning11(t.from)}${stationWarning11(t.to)}
    ${audit(t).map(v=>'<div class="tile12">'+esc(v)+'</div>').join('')}
    <small>末班按常规资料初筛，最多列五个方向。换乘时间与途经天气可能变化，点击后按需查询。</small>
    <div class="grid08"><button onclick="openWeather08(record.find(x=>x.id===${+id}))">核对沿途天气</button><button onclick="openCare09(${+id},'metro')">末班地铁</button>
    <button onclick="openCare09(${+id},'pack')">出行清单</button><button onclick="openRescue12(${+id})">错过列车</button></div>
    <button class="wide" onclick="adviser12.guide('check',${+id})">Kimi 辅助诊断</button></section>`,'audit12');
 }
 function buttons(t){
   const id=+t.id;
   return `<div class="grid08 deck12"><button onclick="sun12.open(${id})">防晒选座</button><button onclick="journey12.check(${id})">出行体检</button></div>
   <details class="diaryDetails"><summary>日历、接送、睡眠与应急</summary><div class="grid08 deck12">
    ${[['异常监测','reliable17.open'],['锁屏行程','reliable17.live'],['加入日历','journey12.calendar'],['长辈接送','journey12.elder'],['睡眠乘车','journey12.sleep'],['错过列车','openRescue12'],['全程费用','openCost12'],['通勤助手','openCommute12'],['行李寄存','openStorage12'],['车窗讲解','adviser12.scenery']].map(([s,fn])=>'<button onclick="'+fn+'('+id+')">'+s+'</button>').join('')}
   </div></details>`;
 }
 return {calendarFile,calendar,health,elder,sleep,buttons,audit,check};
})();
