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
  const bridge=reminderBridge();
  if (bridge) {
    try {
      const rows=trips.map(reminderRow).filter(Boolean);
      reminderStatuses=JSON.parse(bridge.reconcileDepartureReminders(JSON.stringify(rows)))||{};
    } catch {reminderStatuses={};}
  }
  for(const el of document.querySelectorAll('[data-reminder-status]')) {
    const t=trips.find(r=>String(r.id)===el.dataset.reminderStatus);
    if(t) el.innerHTML=reminderMessage(t);
  }
}
function refreshReminderStatus() {reconcileReminders(record);}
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
  return '<div class="departureReminder"><label>出发提醒<select aria-label="出发提醒提前时间" onchange="setTripReminder('+id+',this.value)" '+
    (reminderBridge()?'':'disabled')+'>'+options.map(([v,label])=>'<option value="'+v+'" '+(Number(t.reminderLead||0)===v?'selected':'')+'>'+label+'</option>').join('')+
    '</select></label><span aria-live="polite" data-reminder-status="'+id+'">'+reminderMessage(t)+'</span></div>';
}
function setTripReminder(id,value) {
  const bridge=reminderBridge(),lead=Number(value),t=record.find(r=>Number(r.id)===id);
  if(!bridge || !t || (lead!==0&&!reminderLeads.includes(lead)))return;
  // Reconciliation updates the status in place. Keep unsaved card edits intact.
  if(!changeDaybook(id,{reminderLead:lead},false)){
    const select=document.getElementById('trip-card-'+id)?.querySelector('.departureReminder select');
    if(select)select.value=String(t.reminderLead||0);
    return;
  }
  if(lead && !bridge.remindersAllowed())bridge.requestReminderPermission();
}
function openReminderCard(id) {
  const t=record.find(r=>String(r.id)===String(id));
  go('trips');
  if(!t){msg('这张乘车卡已移除');return;}
  const card=document.getElementById('trip-card-'+Number(t.id))||document.querySelector('[data-reminder-status="'+Number(t.id)+'"]')?.closest('article');
  if(card){card.setAttribute('tabindex','-1');card.focus({preventScroll:true});card.scrollIntoView({block:'center'});}
}
