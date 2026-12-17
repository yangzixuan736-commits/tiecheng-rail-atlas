const trips13=(()=>{
 const states=['计划行程','已购票','正在乘车','已完成','已取消'],finger=t=>JSON.stringify([t.id,t.day,t.from,t.to,t.train||'']);
function read(t,all=pref09('tc-state13',{})){const r=all[t.id];return r?.key===finger(t)?r:{};}
function status(t,all){const v=read(t,all).state;return states[v===4?4:t.footprint?3:v]||states[0];}
 const closed=t=>['已取消','已完成'].includes(status(t));
 function write(t,delta,previous){
  let all;
  try{
   const raw=localStorage.getItem('tc-state13');
   all=typeof stateMap14==='function'?stateMap14(raw):JSON.parse(raw??'{}');
  }catch{msg('行程状态无法读取，已保留原记录');return false;}
  const obj={},prior=previous&&new Map(previous.map(v=>[v.id,v]));
  for(const v of record)if(all[v.id]?.key===finger(v)){
   const r=all[v.id];
   const before=prior?.get(v.id);
   if(r.sale&&(v.footprint||before?.footprint||!validSale(v,r.sale)||prior&&(!before||clockKey(before)!==clockKey(v))))obj[v.id]={...r,sale:null};
   else obj[v.id]=r;
  }
  if(t)obj[t.id]={...obj[t.id],key:finger(t),...delta};
  try{localStorage.setItem('tc-state13',JSON.stringify(checkBackupPrivacy(obj)));return true;}catch{msg('无法更新状态，请检查本机存储');return false;}
 }
 function change(id,sel){
  const t=record.find(r=>r.id===id),state=+sel.value;
  if(!t||!states[state])return;
  if(t.day>offsetDate(0)&&[2,3].includes(state)||t.footprint&&state!==3){sel.value=states.indexOf(status(t));return msg(t.footprint?'请先在乘车卡中撤销乘车确认':'还没到乘车日');}
  if(typeof stewardA11==='object'&&!stewardA11.beforeState(t,state)){sel.value=states.indexOf(status(t));return;}
  // Retry a failed cancellation cleanup while the source card is still closed.
  if(closed(t)&&state<3&&typeof purchase14==='object'&&!purchase14.prune(null,t.id)){sel.value=states.indexOf(status(t));return;}
  if(!write(t,{state,...(state?{sale:null}:{})})){sel.value=states.indexOf(status(t));return;}
  if(typeof purchase14==='object')purchase14.prune();
  if(typeof stewardA11==='object')stewardA11.afterState(t,state);
  ridesChanged09();reconcileReminders(record);render();document.getElementById('trip-card-'+id)?.scrollIntoView({block:'start'});
  msg(state===4?'本机已取消并停用提醒，退票请到 12306':state===3?'已结束提醒，请确认乘车足迹':'本机状态已更新');
 }
 const clockKey=t=>{const c=daybookDefaults(t);return JSON.stringify([c.dep,c.arr,c.arrDay]);};
 const at=(day,clock)=>Date.parse(day+'T'+clock+':00+08:00');
 // A check is a user's dated note. Following a booking link never creates one.
 function validCheck(v){
  return !!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===2&&
   Object.hasOwn(v,'source')&&Object.hasOwn(v,'at')&&['app','web'].includes(v.source)&&
   Number.isSafeInteger(v.at)&&v.at>=Date.UTC(2000,0,1)&&v.at<Date.UTC(2100,0,1);
 }
 function checkText(row){
  const c=row?.check;
  if(!validCheck(c)||c.at>Date.now())return '待核对';
  const stamp=new Date(c.at+28800000).toISOString().slice(0,16).replace('T',' ');
  return '本人已核对 · '+(c.source==='app'?'铁路 12306 App':'12306 官网')+' · '+stamp+'（北京时间）';
 }
 function checkFields(row){
  const previous=validCheck(row?.check);
  return `<small>核实记录 · ${checkText(row)}。铁程仅保存你的填写，不读取 12306 订单。</small>
   <label>本人核对来源<select name="checkSource">
    <option value="">${previous?'保留原核实记录，内容变更后需重核':'仅手填，待核对'}</option>
    <option value="app">刚在铁路 12306 App 核对</option>
    <option value="web">刚在 12306 官网核对</option>
    ${previous?'<option value="clear">撤销核实标记，保留手填内容</option>':''}</select></label>
   <label class="prefToggle09" style="display:none">我已核对本次填写，保存时记录核实时间<input type="checkbox" name="checkConfirmed"></label>`;
 }
 function bindCheck(form){
  const {checkSource,checkConfirmed}=form.elements;
  if(!checkSource||!checkConfirmed)return;
  const reset=e=>{
   if(e.target===checkConfirmed||['confirmed','lead','backup','decision'].includes(e.target.name))return;
   checkConfirmed.checked=false;
   checkConfirmed.required=['app','web'].includes(checkSource.value);
   checkConfirmed.closest('label').style.display=checkConfirmed.required?'':'none';
  };
  form.addEventListener('input',reset);
  form.addEventListener('change',reset);
 }
 function applyCheck(form,row,previous,unchanged){
  const source=form.elements.checkSource?.value||'';
  delete row.check;
  if(!source){
   if(unchanged&&validCheck(previous?.check))row.check=previous.check;
   return true;
  }
  if(source==='clear')return true;
  const check={source,at:Date.now()};
  if(!validCheck(check)||!form.elements.checkConfirmed?.checked)return false;
  row.check=check;
  return true;
 }
 function validSale(t,r){
  if(!r||typeof r.day!=='string'||!/^\d{4}-\d\d-\d\d$/.test(r.day)||!Number.isFinite(Date.parse(r.day))||
     new Date(r.day).toISOString().slice(0,10)!==r.day||r.day>t.day||
     typeof r.dep!=='string'||!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(r.dep)||
     !(r.lead===0||reminderLeads.includes(r.lead))||r.times!=null&&r.times!==clockKey(t))return false;
  const dep=daybookDefaults(t).dep;
  return !dep||at(r.day,r.dep)<at(t.day,dep);
 }
 function saleInfo(t){
  const r=read(t).sale;
  if(!r||status(t)!==states[0]||!validSale(t,r))return null;
  return {day:r.day,dep:r.dep,lead:r.lead,...(validCheck(r.check)?{check:r.check}:{})};
 }
 function saleRow(t){
  const r=saleInfo(t);
  return r?.lead?{day:r.day,dep:r.dep,lead:r.lead,id:'p'+t.id,from:t.from,train:t.train||''}:null;
 }
 const sameAlarm=(r,day,dep,lead)=>r?.day===day&&r?.dep===dep&&r?.lead===lead;
 function alarmPreview(d,previous,field){
  const form=d.querySelector('form'),note=d.querySelector('[data-alarm-preview]');
  function when(day,dep,lead){
   if(!lead)return '未开启';
   const stamp=at(day,dep)-lead*60000;
   return Number.isFinite(stamp)?new Date(stamp+28800000).toISOString().slice(0,16).replace('T',' '):'待补时间';
  }
  const old=when(previous?.day,previous?.dep,previous?.lead);
  function update(){
   const v=form.elements,day=v[field]?.value,dep=v.time?.value,lead=v.lead?.disabled?0:+v.lead?.value;
   const elapsed=field==='date'&&lead&&sameAlarm(previous,day,dep,lead)&&at(day,dep)-lead*60000<=Date.now();
   const next=elapsed?'原提醒已到期，保存将保留起售记录并关闭提醒':when(day,dep,lead);
   note.textContent='提醒计划（北京时间） · 原 '+old+' → 新 '+next;
  }
  form.addEventListener('input',update);form.addEventListener('change',update);update();
 }
 function sale(id){
  const t=record.find(r=>r.id===id);if(!t||status(t)!==states[0])return msg('仅计划行程可设置起售提醒');
  const r=saleInfo(t),b=reminderBridge(),s=reminderStatuses['p'+id],stamp=clockKey(t);
  const note=r?.lead?({exact:'已安排',approx:'系统可能延迟提醒',blocked:'请开启通知权限',late:'提醒时刻已过',sent:'已发送'})[s]||'系统尚未确认':r?'已记录，未开启通知':'未记录';
  const d=toolDialog08('车票开售提醒',`<form class="mod12"><article class="tile12"><small>出发站　/　${esc(t.day)} 乘车</small><h2>${esc(displayStation(t.from))}</h2><p>请在铁路 12306 核对该站起售日期与时间。手填记录仅保存在本机，临时调整以官方公告为准。</p><button type="button" onclick="booking()">去 12306 核实 ↗</button></article>
   <div class="grid08"><label>开售日期<input name="date" required type="date" max="${esc(t.day)}" value="${esc(r?.day||'')}"></label><label>北京时间<input required name="time" type="time" value="${esc(r?.dep||'')}"></label></div>
   <label>提前提醒<select name="lead"><option value="0">仅记录，不提醒</option>${b?reminderLeads.map(n=>`<option ${r?.lead===n?'selected':''} value="${n}">${n} 分钟</option>`).join(''):''}</select></label>
   <label class="prefToggle09">我确认手填的起售日期和时间<input name="confirmed" type="checkbox" required></label>
   ${checkFields(r)}
   <small>${note}。${r?.lead?'保存将替换原提醒，选择仅记录将停止提醒。':''}${b?'通知可能受省电限制。':'系统通知仅安卓安装版支持。'}</small>
   <small data-alarm-preview aria-live="polite"></small><p role="status"></p><button class="primary">保存起售记录</button>${r?'<button data-off type="button">移除起售记录并停止提醒</button>':''}</form>`,'sale13');
  const form=d.querySelector('form'),fail=message=>{d.querySelector('[role=status]').textContent=message;};
  bindCheck(form);alarmPreview(d,r,'date');
  function save(value){
   const current=record.find(v=>v.id===id);
   if(!current||status(current)!==states[0]||finger(current)!==finger(t)||clockKey(current)!==stamp||
      JSON.stringify(saleInfo(current))!==JSON.stringify(r))return fail('行程或起售记录已变化，请重新核对');
   if(!write(current,{sale:value}))return;
   reconcileReminders(record);
   if(b&&value?.lead&&!b.remindersAllowed())b.requestReminderPermission();
   closeRailDialog(d);render();
   msg(value?value.lead?'已记录，通知状态请在开售提醒中确认':'已记录手填起售时间，未开启提醒':'已移除起售记录');
  }
  form.onsubmit=e=>{
   e.preventDefault();
   if(!form.elements.confirmed.checked)return fail('请确认手填的起售日期和时间');
   const sale={day:form.elements.date.value,dep:form.elements.time.value,lead:b?+form.elements.lead.value:0,times:stamp};
   if(!validSale(t,sale))return fail('时间格式有误，或起售时刻未早于发车');
   if(sale.lead&&at(sale.day,sale.dep)-sale.lead*60000<=Date.now()){
    if(!sameAlarm(r,sale.day,sale.dep,sale.lead))return fail('提醒时刻已过，请调整提前量或选择仅记录');
    sale.lead=0;
   }
   if(!applyCheck(form,sale,r,r?.day===sale.day&&r.dep===sale.dep))return fail('请确认已在所选渠道核对起售信息，或选择仅手填');
   save(sale);
  };
  d.querySelector('[data-off]')?.addEventListener('click',()=>save(null));
 }
 const btn=(name,action)=>`<button onclick="${esc(action)}">${name}</button>`;
 function tools(t){
  const id=+t.id,st=status(t);
  return `<div class="life13"><div class="grid08"><button onclick="openFamily16(${id})">家庭分享</button><button onclick="openPack16(${id})">行李清单</button></div>${typeof peak15==='object'?peak15.actions(t):''}<label>本机状态<select aria-label="行程状态" onchange="trips13.change(${id},this)">${states.map((s,i)=>`<option value="${i}" ${st===s?'selected':''}>${s}</option>`).join('')}</select></label>
  ${closed(t)?'<small>'+(st===states[4]?'提醒已停。退改签须在 12306 办理。':'提醒已停。足迹按实际乘坐手动确认。')+'</small>':`<div class="grid08">${btn('核对车票','openAudit13('+id+')')}${btn('换乘倒计时','openTransfer13('+id+')')}${st===states[0]?btn(saleInfo(t)?'管理起售记录':'开售提醒','trips13.sale('+id+')'):btn('列车仪表盘','openGps13('+id+')')}${btn('出行资料','openKit13('+id+')')}${btn('购票日历','openBuy14('+id+')')}${btn('候补管理',"openBuy14("+id+",null,'wait')")}</div>`}</div>`;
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
 return {tools,closed,status,change,sale,alarmPreview,saleInfo,saleRow,validSale,validCheck,checkText,checkFields,bindCheck,applyCheck,scene,tomorrow,prune:previous=>{const saved=write(null,null,previous);if(typeof purchase14==='object')purchase14.prune(previous);return saved;},markPurchased:t=>{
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
