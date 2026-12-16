const trips13=(()=>{
 const states=['计划行程','已购票','正在乘车','已完成','已取消'],finger=t=>JSON.stringify([t.id,t.day,t.from,t.to,t.train||'']);
 function read(t){const r=pref09('tc-state13',{})[t.id];return r?.key===finger(t)?r:{};}
 function status(t){return states[read(t).state]||states[t.footprint?3:0];}
 const closed=t=>['已取消','已完成'].includes(status(t));
 function write(t,delta){
  const all=pref09('tc-state13',{}),obj={};
  for(const v of record)if(all[v.id]?.key===finger(v))obj[v.id]=all[v.id];
  if(t)obj[t.id]={...read(t),key:finger(t),...delta};
  try{localStorage.setItem('tc-state13',JSON.stringify(checkBackupPrivacy(obj)));return true;}catch{msg('无法更新状态，请检查本机存储');return false;}
 }
 function change(id,sel){
  const t=record.find(r=>r.id===id),state=+sel.value;
  if(!t||!states[state])return;
  if(t.day>offsetDate(0)&&[2,3].includes(state)||t.footprint&&state===4){sel.value=states.indexOf(status(t));return msg(t.footprint?'请先核对已乘足迹，移除后再取消':'还没到乘车日');}
  if(!write(t,{state,...(state?{sale:null}:{})})){sel.value=states.indexOf(status(t));return;}
  reconcileReminders(record);render();document.getElementById('trip-card-'+id)?.scrollIntoView({block:'start'});
  msg(state===4?'本机已取消并停用提醒，退票请到 12306':state===3?'已结束提醒，请确认乘车足迹':'本机状态已更新');
 }
 function saleRow(t){
  const r=read(t).sale;
  if(!r||status(t)!==states[0]||r.day>t.day||!reminderLeads.includes(r.lead)||!Number.isFinite(Date.parse(r.day+'T'+r.dep+':00+08:00')))return null;
  return {...r,id:'p'+t.id,from:t.from,train:t.train||''};
 }
 function sale(id){
  const t=record.find(r=>r.id===id);if(!t||status(t)!==states[0])return msg('仅计划行程可设置起售提醒');
  const r=saleRow(t),b=reminderBridge(),s=reminderStatuses['p'+id];
  const d=toolDialog08('车票开售提醒',`<form class="mod12"><article class="tile12"><small>出发站　/　${esc(t.day)} 乘车</small><h2>${esc(displayStation(t.from))}</h2><p>请在铁路 12306「起售时间」核对车站，并在购票日历确认开售日期。临时调整以公告为准。</p><button type="button" onclick="booking()">去 12306 核实 ↗</button></article>
   <div class="grid08"><label>开售日期<input name="date" required type="date" min="${offsetDate(0)}" max="${esc(t.day)}" value="${esc(r?.day||'')}"></label><label>北京时间<input required name="time" type="time" value="${esc(r?.dep||'')}"></label></div>
   <label>提前提醒<select name="lead">${reminderLeads.map(n=>`<option ${(r?.lead||5)===n?'selected':''} value="${n}">${n} 分钟</option>`).join('')}</select></label>
   <label class="prefToggle09">我已核实该站起售日期和时间<input type="checkbox" required></label>
   <p role="status">${b?r?(({exact:'已安排',approx:'系统可能延迟提醒',blocked:'请开启通知权限',late:'提醒时刻已过',sent:'已发送'})[s]||'系统尚未确认'):'通知可能受省电限制。购票后请将状态改为已购票。':'系统通知在安卓安装版中可用'}</p>
   <button class="primary" ${b?'':'disabled'}>开启本机提醒</button>${r?'<button data-off type="button">关闭起售提醒</button>':''}</form>`,'sale13');
  const form=d.querySelector('form');
  form.onsubmit=e=>{
   e.preventDefault();if(!b)return;
   const sale={day:form.elements.date.value,dep:form.elements.time.value,lead:+form.elements.lead.value};
   if(!(Date.parse(sale.day+'T'+sale.dep+':00+08:00')-sale.lead*60000>Date.now())){d.querySelector('[role=status]').textContent='提醒时刻已过，请调整提前量或日期';return;}
   const dep=daybookDefaults(t).dep;
   if(dep&&Date.parse(sale.day+'T'+sale.dep+':00+08:00')>=Date.parse(t.day+'T'+dep+':00+08:00')){d.querySelector('[role=status]').textContent='起售时刻必须早于发车，请核对日期和车站';return;}
   if(write(t,{sale})){reconcileReminders(record);if(!b.remindersAllowed())b.requestReminderPermission();closeRailDialog(d);render();msg('已记录，通知状态请在开售提醒中确认');}
  };
  d.querySelector('[data-off]')?.addEventListener('click',()=>{if(write(t,{sale:null})){reconcileReminders(record);closeRailDialog(d);render();}});
 }
 const btn=(name,action)=>`<button onclick="${esc(action)}">${name}</button>`;
 function tools(t){
  const id=+t.id,st=status(t);
  return `<div class="life13"><div class="grid08"><button onclick="openFamily16(${id})">家庭分享</button><button onclick="openPack16(${id})">行李清单</button></div>${typeof peak15==='object'?peak15.actions(t):''}<label>本机状态<select aria-label="行程状态" onchange="trips13.change(${id},this)">${states.map((s,i)=>`<option value="${i}" ${st===s?'selected':''}>${s}</option>`).join('')}</select></label>
  ${closed(t)?'<small>'+(st===states[4]?'提醒已停。退改签须在 12306 办理。':'提醒已停。足迹按实际乘坐手动确认。')+'</small>':`<div class="grid08">${btn('核对车票','openAudit13('+id+')')}${btn('换乘倒计时','openTransfer13('+id+')')}${st===states[0]?btn(saleRow(t)?'管理起售提醒':'开售提醒','trips13.sale('+id+')'):btn('列车仪表盘','openGps13('+id+')')}${btn('出行资料','openKit13('+id+')')}${btn('购票日历','openBuy14('+id+')')}${btn('候补管理',"openBuy14("+id+",null,'wait')")}</div>`}</div>`;
 }
 function scene(t,c,now){
  const st=status(t),id=t.id,statusNow=journeyStatus(t,c,now),group=t.connection&&groupedConnections().get(t.connection.id),next=group?.[group.findIndex(x=>x.id===t.id)+1],n=next&&!closed(next)?connectionMinute(next.day,daybookDefaults(next).dep):null;
  if(typeof star16==='object'){
   const custom=star16.scene(t,c,now,statusNow,st,next);
   if(custom)return custom;
  }
  let note,actions;
  if(st===states[3]||statusNow.phase==='finished'){
   note=st===states[3]?'旅程回顾':'计划到达时间已过';
   actions=[[st===states[0]?'核对车票':'确认足迹',st===states[0]?'openAudit13':'openHomeCard'],['到站交通','openKit13']];
   if(n!=null&&n>now&&st!==states[3]){note='换乘中 · '+(n-now)+' 分钟后发车';actions=[['换乘计时','openTransfer13'],['车站指引','openKit13']];}
  }else if(n!=null&&n>now&&statusNow.phase==='travel'&&statusNow.remaining<=60){
   note='准备换乘 · '+(n-now)+' 分钟后下一段发车';actions=[['换乘计时','openTransfer13'],['车站指引','openKit13']];
  }else if(statusNow.phase==='travel'||st===states[2]){
   note=st===states[2]?'旅途中':'计划运行时段';actions=[[statusNow.phase==='travel'?'正晚点核对':'乘车中心',statusNow.phase==='travel'?'openDelay15':'openRide15'],['车窗导览','openViews09']];
   if(next&&!closed(next))actions[1]=['换乘计时','openTransfer13'];
  }else if(st===states[0]){
   note='尚未标记购票';actions=[['核对车票','openAudit13'],['出行资料','openKit13']];
  }else{
   note=statusNow.remaining<=120?'出发前 · 核对车站':'准备出行';actions=[['出门时间','openLeave11'],['站房与交通','openKit13']];
  }
  return `<section class="scene13"><small>${esc(st)}　·　${esc(note)}</small><div class="grid08">${actions.map(([s,k])=>btn(s,k+'('+id+')')).join('')}</div></section>`;
 }
 function tomorrow(){
  const t=record.filter(t=>t.day===offsetDate(1)&&!closed(t)).sort((a,b)=>(daybookDefaults(a).dep||'99').localeCompare(daybookDefaults(b).dep||'99'))[0];
  if(!t)return '';
  return `<button class="tomorrow13" onclick="openKit13(${t.id})"><span>明日 · ${esc(displayStation(t.from))}　${esc(daybookDefaults(t).dep||'时间待填')}</span>出行检查 ›</button>`;
 }
 return {tools,closed,status,change,sale,saleRow,scene,tomorrow,prune:()=>write(null),markPurchased:t=>{
  const current=record.find(v=>finger(v)===finger(t));
  if(!current||closed(current)||!write(current,{state:1,sale:null}))return false;
  reconcileReminders(record);return true;
 }};
})();
window.cancelled13=t=>trips13.status(t)==='已取消';
window.tripsInMotion13=t=>trips13.status(t)==='正在乘车';
function center13(){if(typeof star16==='object')return star16.directory();
 const sections=[
  ['纵横山河',peak15.items],['轨迹与重逢',desk14.extra],
  ['出行规划',[['date','一日往返','openDay13(question)'],['swap','换乘倒计时','openTransfer13()'],['ticket','防买错检查','openAudit13()'],['time','票价趋势','openTrend13()'],['bag','出行资料','openKit13()'],['station','沿途变号','openNumber13(trip.train,trip.day)']]],
  ['铁路探索',[['globe','专题地图','openMaps13()'],['atlas','补线旅行','openGap13()'],['range','实时仪表','openGps13()'],['window','3D 博物馆','openMuseum13()'],['camera','作品馆','openGallery13()'],['book','铁路百科','openWiki13()']]],
  ['资料与设备',[['date','时刻核对','openCross13()'],['style','桌面组件','openPanels13()'],['bag','收藏备份','openArchive13()'],['compass','版本更新','openRelease13()']]]];
 toolDialog08('全部服务',`<section class="mod12 center13">${sections.map(([name,list])=>`<article class="tile12"><h3>${name}</h3><div class="panelGrid11">${list.map(v=>quick08(...v)).join('')}</div></article>`).join('')}</section>`,'center13');
}
document.addEventListener('click',e=>{
 if(e.isTrusted&&e.target.closest?.('button')&&preferences09.haptic)window.RailAndroid?.haptic13?.();
},true);
