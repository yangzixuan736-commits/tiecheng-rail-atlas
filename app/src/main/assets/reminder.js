const reminderLeads=[60,30,15,5];
let reminderStatuses={};
function reminderBridge() {
  const bridge=window.RailAndroid;
  return bridge && typeof bridge.reconcileDepartureReminders==='function'?bridge:null;
}
function reminderRow(t) {
  const lead=Number(t.reminderLead);
  if (!reminderLeads.includes(lead) || !Number.isSafeInteger(Number(t.id))) return null;
  const dep=daybookDefaults(t).dep;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t.day||'') || !/^([01]\d|2[0-3]):[0-5]\d$/.test(dep)) return null;
  return {id:String(t.id),day:t.day,dep,train:t.train||'',from:t.from,lead};
}
function reconcileReminders(trips) {
  if(typeof railStorageReady==='function'&&!railStorageReady('trips'))return;
  if(typeof trips13==='object')trips=trips.filter(t=>!trips13.closed(t));
  if(typeof reliable17==='object')reliable17.syncLive(trips);
  if(typeof panels13==='object')panels13.sync(trips);
  if(typeof syncWidget09==='function')syncWidget09(trips);
  if(typeof sun12==='object'&&!sun12.ready)return;
  const bridge=reminderBridge();
  if (bridge) {
    try {
      const rows=trips.map(reminderRow).filter(Boolean).concat(trips.map(arrivalRow08).filter(Boolean));
      if(typeof trips13==='object')rows.push(...trips.map(trips13.saleRow).filter(Boolean));
      if(typeof reliable17==='object')rows.push(...trips.map(t=>reliable17.lateRow(t)).filter(Boolean));
      if(typeof purchase14==='object')rows.push(...purchase14.alerts());
      if(typeof stewardA11==='object')rows.push(...stewardA11.rows(trips));
      if(typeof sun12==='object')rows.push(...sun12.alertRows(trips));
      reminderStatuses=JSON.parse(bridge.reconcileDepartureReminders(JSON.stringify(rows)))||{};
    } catch {reminderStatuses={};}
  }
  for(const el of document.querySelectorAll('[data-arrival-status]')){
    const t=trips.find(r=>String(r.id)===el.dataset.arrivalStatus);
    if(t)el.innerHTML=arrivalMessage08(t);
  }
  for(const el of document.querySelectorAll('[data-reminder-status]')) {
    const t=trips.find(r=>String(r.id)===el.dataset.reminderStatus);
    if(t) el.innerHTML=reminderMessage(t);
  }
  if(typeof purchase14==='object')purchase14.refresh();
  if(typeof window.dispatchEvent==='function')window.dispatchEvent(new Event('railalarm11'));
}
function refreshReminderStatus() {
  reconcileReminders(record);
  if(typeof purchase14==='object')purchase14.refresh();
}
function legStops08(t,card) {
  if(!t.train||card.arrDay!==t.day||(t.serviceDate&&t.serviceDate!==t.day))return [];
  const db=window.RAIL_SERVICES;
  const runs=typeof withUpdates08==='function'?withUpdates08(db):[...(db?.services||[]),...(db?.datedServices||[])];
  const run=runs.find(r=>r.code===t.train&&r.date===t.day);
  const leg=run&&serviceLeg(run,t);
  if(!leg||leg.dep!==card.dep||leg.arr!==card.arr)return [];
  return run.stops.slice(run.stops.findIndex(s=>s.name===leg.from),1+run.stops.findIndex(s=>s.name===leg.to));
}
function arrivalRow08(t){
  if(!t.arrivalLead)return null;
  const card=daybookDefaults(t);
  if(!card.arr||!card.arrDay)return null;
  const minute=(d,h)=>h&&d?Date.parse(d+'T'+h+':00+08:00')/60000:NaN;
  const end=minute(card.arrDay,card.arr),length=end-minute(t.day,card.dep);
  if(!(length>1))return null;
  let lead=Math.min(15,length-1);
  if(t.arrivalLead==='two'){
    let stops=legStops08(t,card);
    if(!stops.length&&typeof tripStops11==='function')stops=tripStops11(t,card);
    if(stops.length<3)return null;
    const point=stops.at(-3);
    lead=end-(point===stops[0]?minute(t.day,card.dep):minute(point.arrDay||t.day,point.arr));
    if(!(lead>0&&lead<=Math.min(length,1440)))return null;
  }
  const row={id:'a'+t.id,day:card.arrDay,dep:card.arr,from:t.to,train:t.train||'',lead};
  if(typeof seatNext16==='function'&&seatNext16(t))row.change=true;
  return row;
}
function arrivalMessage08(t){
  if(!reminderBridge())return '安卓应用中可用，按北京时间计算。';
  if(!t.arrivalLead)return '根据计划时刻提醒，不跟踪实际晚点。';
  const r=arrivalRow08(t);
  if(!r)return t.arrivalLead==='two'?'缺少当日两站前的经停时刻，请改为提前 15 分钟。':'请核对发到日期和时间，全程应超过 1 分钟。';
  const status=reminderStatuses[r.id],ms=Date.parse(r.day+'T'+r.dep+':00+08:00')-r.lead*60000;
  if(status==='blocked')return '未开启通知。<button onclick="RailAndroid.openReminderSettings()">系统设置</button>';
  if(status==='sent')return r.change?'已发出换座提醒。':'已发出到站提醒。';
  if(status==='late'||ms<=Date.now())return '提醒时刻已过。';
  if(!['approx','exact'].includes(status))return '安卓尚未确认提醒。';
  return '计划 '+new Date(ms+28800000).toISOString().slice(5,16).replace('T',' ')+(r.change?' 提醒核座，未计入晚点。':' 提醒并检查行李，未计入晚点。')+(r.lead<15&&t.arrivalLead!=='two'?'短途调整至提前 '+r.lead+' 分钟。':'')+(status==='approx'?'系统节电可能延迟。':'');
}
function arrivalControls08(t){
  const swap=typeof seatNext16==='function'&&seatNext16(t),label=swap?'换座提醒':'到站提醒';
  return '<div class="departureReminder"><label>'+label+'<select aria-label="'+label+'" onchange="arrivalChange08('+Number(t.id)+',this)" '+(reminderBridge()?'':'disabled')+'>'+
    [['','关闭'],['15',swap?'提前 15 分钟 · 核座':'提前 15 分钟 · 防遗忘'],['two','提前两站']].map(([v,n])=>'<option value="'+v+'" '+((t.arrivalLead||'')===v?'selected':'')+'>'+n+'</option>').join('')+
    '</select></label><span aria-live="polite" data-arrival-status="'+Number(t.id)+'">'+arrivalMessage08(t)+'</span></div>';
}
function arrivalChange08(id,input){
  const t=record.find(t=>t.id===id),bridge=reminderBridge();
  if(!t||!bridge)return;
  const lead=input.value;
  if(!changeDaybook(id,{arrivalLead:lead},false)){input.value=t.arrivalLead||'';return;}
  if(lead&&!bridge.remindersAllowed())bridge.requestReminderPermission();
}
function reminderMessage(t) {
  if(!reminderBridge()) return '后台出发提醒可在安卓应用中设置。';
  if(!t.reminderLead) return '按乘车卡发车时间（北京时间）计算。';
  const row=reminderRow(t);
  if(!row) return '等待填写并保存乘车卡发车时间。';
  const status=reminderStatuses[String(t.id)];
  const when=Date.parse(row.day+'T'+row.dep+':00+08:00')-row.lead*60000;
  const date=new Date(when+8*3600000);
  const time=Number.isFinite(when)?date.toISOString().slice(5,16).replace('T',' '):'';
  if(status==='approx') return '预计 '+time+' 提醒（北京时间）；系统节电可能延后送达。';
  if(status==='exact') return '已设为 '+time+' 提醒（北京时间）。';
  if(status==='sent') return '安卓已发出这次提醒。';
  if(status==='late' || (when<=Date.now()&&status!=='blocked')) return '所选提醒时间已过，可缩短提前量或修改发车时间。';
  if(status==='blocked') return '通知未开启。<button type="button" onclick="window.RailAndroid.openReminderSettings()">系统通知设置</button>';
  return '系统尚未确认提醒，可重新设置提前量。';
}
function reminderControls(t) {
  const id=Number(t.id);
  const options=[[0,'关闭'],...reminderLeads.map(v=>[v,'提前 '+v+' 分钟'])];
  return '<div class="departureReminder"><label>出发提醒<select aria-label="出发提醒提前时间" onchange="setTripReminder('+id+',this.value,this)" '+
    (reminderBridge()?'':'disabled')+'>'+options.map(([v,label])=>'<option value="'+v+'" '+(Number(t.reminderLead||0)===v?'selected':'')+'>'+label+'</option>').join('')+
    '</select></label><span aria-live="polite" data-reminder-status="'+id+'">'+reminderMessage(t)+'</span></div>';
}
function setTripReminder(id,value,input) {
  const bridge=reminderBridge(),lead=Number(value),t=record.find(r=>Number(r.id)===id);
  if(!bridge || !t || (lead!==0&&!reminderLeads.includes(lead)))return;
  // Reconciliation updates the status in place. Keep unsaved card edits intact.
  if(!changeDaybook(id,{reminderLead:lead},false)){
    const select=input||document.getElementById('trip-card-'+id)?.querySelector('.departureReminder select');
    if(select)select.value=String(t.reminderLead||0);
    return;
  }
  if(lead && !bridge.remindersAllowed())bridge.requestReminderPermission();
}
function openReminderCard(id) {
  if(typeof document.querySelectorAll==='function'){
    for(const d of Array.from(document.querySelectorAll('dialog[open]')).reverse())closeRailDialog(d);
  }
  const t=record.find(r=>String(r.id)===String(id));
  go('trips');
  if(!t){msg('这张乘车卡已移除');return;}
  const card=document.getElementById('trip-card-'+Number(t.id))||document.querySelector('[data-reminder-status="'+Number(t.id)+'"]')?.closest('article');
  if(card){card.setAttribute('tabindex','-1');card.focus({preventScroll:true});card.scrollIntoView({block:'center'});}
}
