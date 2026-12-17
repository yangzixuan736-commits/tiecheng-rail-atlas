function relatedRebookLegs(rows,t) {
  if (!t?.connection) return {};
  const legs=rows.filter(r=>r.connection?.id===t.connection.id).sort((a,b)=>a.connection.order-b.connection.order);
  const i=legs.findIndex(r=>r.id===t.id);
  return {previous:legs[i-1],next:legs[i+1]};
}
function rebookSnapshot(rows,id) {
  const leg=rows.find(t=>t.id===id);
  return JSON.stringify([leg,relatedRebookLegs(rows,leg)]);
}
function openRebook(id) {
  const original=record.find(r=>r.id===id);
  if (!original) return;
  const dialog=railDialog('rebookDialog');
  dialog.setAttribute('aria-label','替换已改签的车次');
  dialog.rebook={
    original,related:relatedRebookLegs(record,original),snapshot:rebookSnapshot(record,id),
    draft:{day:original.day,from:original.from,to:original.to,code:'',manual:false,train:'',dep:'',arr:'',arrDay:original.day}
  };
  rebookForm(dialog);
  showRailDialog(dialog);
}
function rebookForm(d) {
  const {draft}=d.rebook;
  d.innerHTML=`<div class="row"><h2>改签替换</h2><button type="button" onclick="closeRailDialog(this.closest('dialog'))">取消</button></div>
    <p class="help">按已改签的新票更新本机乘车卡。</p>
    <form class="rebookForm"><label>新票出发日期<input type="date" name="day" value="${esc(draft.day)}" required></label>
    <div class="diaryGrid"><label>新票出发站<input name="from" maxlength="40" list="rebookStations" value="${esc(draft.from)}" required></label>
    <label>新票到达站<input name="to" maxlength="40" list="rebookStations" value="${esc(draft.to)}" required></label></div>
    <datalist id="rebookStations"></datalist>
    <div data-candidates></div>
    <div data-manual class="rebookManual"><label>新车次<input name="train" maxlength="12" placeholder="如 G123" value="${esc(draft.train)}"></label>
    <div class="diaryGrid"><label>发车时间<input type="time" name="dep" value="${esc(draft.dep)}"></label>
    <label>到达时间<input type="time" name="arr" value="${esc(draft.arr)}"></label></div>
    <label>到达日期<input type="date" name="arrDay" min="${esc(draft.day)}" value="${esc(draft.arrDay)}" data-explicit="${draft.fixedDay?'yes':''}"></label>
    <small>暂未确定的时刻可留空。</small></div>
    <p class="rebookError" role="alert"></p>
    <button class="primary wide" type="submit">预览改签影响</button></form>`;
  const form=d.querySelector('form');
  for (const key of ['day','from','to']) {
    form.elements[key].oninput=()=>{
      draft[key]=fieldValue(form,key);
      draft.code='';draft.manual=false;draft.arrDay=draft.day;draft.fixedDay=false;
      draft.train='';draft.dep='';draft.arr='';
      for (const field of ['train','dep','arr','arrDay']) form.elements[field].value=draft[field];
      form.elements.arrDay.min=draft.day;form.elements.arrDay.dataset.explicit='';
      if (key!=='day') rebookStationHints(form,key);
      updateRebookCandidates(d);
    };
  }
  for (const key of ['train','dep','arr','arrDay']) form.elements[key].oninput=()=>{
    draft[key]=fieldValue(form,key);
    if (key==='arrDay') {draft.fixedDay=true;form.elements.arrDay.dataset.explicit='yes';}
    if ((key==='dep'||key==='arr')&&form.elements.arrDay.dataset.explicit!=='yes') {
      const date=connectionMinute(draft.day,'00:00');
      if (date!==null) {
        const nextDay=draft.arr&&draft.dep&&draft.arr<draft.dep;
        draft.arrDay=new Date((date+(nextDay?1440:0))*60000).toISOString().slice(0,10);
        form.elements.arrDay.value=draft.arrDay;
      }
    }
  };
  form.onsubmit=e=>{e.preventDefault();previewRebook(d);};
  updateRebookCandidates(d);
}
function rebookStationHints(form,key) {
  if(typeof stationBook==='undefined') return;
  const q=stationName(fieldValue(form,key));
  const names=q?stationBook.filter(s=>s[0].includes(q)||s[1]===q).slice(0,14):[];
  form.querySelector('datalist').innerHTML=names.map(s=>'<option value="'+esc(s[0])+'"></option>').join('');
}
function rebookCandidates(q) {
  if (!q.from||!q.to||connectionMinute(q.day,'00:00')===null) return [];
  return serviceEvidence(q).confirmed.filter(c=>c.date===q.day && c.from===stationName(q.from) && c.to===stationName(q.to));
}
function updateRebookCandidates(d) {
  const {draft}=d.rebook, all=rebookCandidates(draft);
  const el=d.querySelector('[data-candidates]');
  el.innerHTML=`<label>新车次<select name="candidate"><option value="">选择车次</option>
    ${all.map(c=>'<option value="'+esc(c.code)+'">'+esc(c.code+'　'+c.dep+' → '+c.arr)+'</option>').join('')}
    <option value="manual">手动填写新票</option></select></label>
    <small>${all.length?'以上为所选日期和站间的 12306 离线时刻。':'当前日期及站间缺少已核对的时刻，可手动填写新票。'}</small>`;
  const select=el.querySelector('select');
  if (!all.length) draft.manual=true;
  select.value=draft.manual?'manual':draft.code;
  const manualFields=d.querySelector('[data-manual]');
  function refreshManualFields(){
    manualFields.hidden=!draft.manual;
    for(const field of manualFields.querySelectorAll('input'))field.disabled=!draft.manual;
  }
  refreshManualFields();
  select.onchange=()=>{
    draft.manual=select.value==='manual';
    draft.code=draft.manual?'':select.value;
    refreshManualFields();
    d.querySelector('.rebookError').textContent='';
  };
}
function replacementRecord(t,q) {
  if (!stationName(q.from)||!stationName(q.to)||stationName(q.from)===stationName(q.to)||connectionMinute(q.day,'00:00')===null)
    throw Error('请核对新票的出发日期和不同的起终站。');
  const fresh={...t,day:q.day,from:q.from.trim(),to:q.to.trim(),card:{}};
  delete fresh.serviceDate;
  delete fresh.go11;
  if (q.manual) {
    const train=q.train.trim().toUpperCase();
    if (!/^[A-Z0-9]{1,12}$/.test(train)||!/[0-9]/.test(train)) throw Error('请输入新票上的有效车次。');
    fresh.train=train;
    if (q.dep&&connectionMinute(q.day,q.dep)===null) throw Error('请核对发车时间。');
    if (q.arr) {
      const end=connectionMinute(q.arrDay,q.arr),start=connectionMinute(q.day,q.dep||'00:00');
      if (end===null || end<start) throw Error('请核对到达日期，到达不能早于发车。');
    }
    fresh.card={dep:q.dep,arr:q.arr,arrDay:q.arr?q.arrDay:''};
  } else {
    const selected=rebookCandidates(q).find(c=>c.code===q.code);
    if (!selected) throw Error('请选择已核对的车次，或手动填写新票。');
    fresh.train=selected.code;fresh.serviceDate=selected.date;
    if(typeof pinTrain08==='function')pinTrain08(fresh);
  }
  const before=daybookDefaults(t),after=daybookDefaults(fresh);
  if (stationName(t.from)===stationName(fresh.from)&&stationName(t.to)===stationName(fresh.to)&&
      t.train===fresh.train&&t.day===fresh.day&&(!after.dep||before.dep===after.dep)&&
      (!after.arr || (before.arr===after.arr && before.arrDay===after.arrDay)))
    throw Error('新旧车次、车站和时刻相同，请核对改签内容。');
  return fresh;
}
function rebookAlarm(t) {
  if (![5,15,30,60].includes(Number(t.reminderLead))) return '未设置';
  const clock=connectionMinute(t.day,daybookDefaults(t).dep);
  if (clock===null) return '待补发车时间（提前 '+Number(t.reminderLead)+' 分钟）';
  const when=new Date((clock-Number(t.reminderLead))*60000).toISOString().slice(0,16).replace('T',' ');
  return when+'（提前 '+Number(t.reminderLead)+' 分钟）';
}
function rebookInterval(a,b) {
  const gap=transferSummary(a,b);
  return gap.kind+' · '+gap.stations+' · '+gap.interval+'。'+transferRisk08(gap)[1];
}
function rebookArrival08(t){
  if(!t.arrivalLead)return '未设置';
  const r=arrivalRow08(t);
  if(!r)return t.arrivalLead==='two'?'缺少经停时刻，请改为提前 15 分钟':'请补录到达时间';
  const clock=connectionMinute(r.day,r.dep);
  if(clock===null)return '请核对到达日期';
  return new Date((clock-r.lead)*60000).toISOString().slice(0,16).replace('T',' ')+(t.arrivalLead==='two'?'（提前两站）':'（提前 15 分钟）');
}
function rebookChanges(old,fresh,{previous,next}) {
  const a=daybookDefaults(old),b=daybookDefaults(fresh);
  const rows=[
    ['车次',old.train||'待确认',fresh.train],['车站',old.from+' → '+old.to,fresh.from+' → '+fresh.to],
    ['出发',old.day+' '+(a.dep||'时刻待补'),fresh.day+' '+(b.dep||'时刻待补')],
    ['到达',a.arr?a.arrDay+' '+a.arr:'时刻待补',b.arr?b.arrDay+' '+b.arr:'时刻待补'],
    ['出发提醒（北京时间）',rebookAlarm(old),rebookAlarm(fresh)]
  ];
  if(old.arrivalLead)rows.push(['到站提醒（北京时间）',rebookArrival08(old),rebookArrival08(fresh)]);
  if(typeof reliable17==='object'&&reliable17.lateRow(old))rows.push(['追加提醒','按核对晚点估算','取消，按新票重新核对']);
  if(previous) rows.push(['上一段换乘',rebookInterval(previous,old),rebookInterval(previous,fresh)]);
  if(next) rows.push(['下一段换乘',rebookInterval(old,next),rebookInterval(fresh,next)]);
  if(typeof stewardA11==='object'){
    const proposed=record.map(t=>t.id===old.id?fresh:t);
    rows.push(...stewardA11.impacts(proposed).filter(([label])=>!/^(发车|到站|预计到站) ·/.test(label)));
  }
  if(old.footprint) rows.push(['已登记足迹',old.footprint.from+' → '+old.footprint.to,'保留实际乘坐记录，可在乘车卡中移除']);
  return rows;
}
function previewRebook(d) {
  const {original,draft,related}=d.rebook;
  let fresh;
  try {fresh=replacementRecord(original,draft);}
  catch(err) {d.querySelector('.rebookError').textContent=err.message;return;}
  d.rebook.proposed=fresh;
  const rows=rebookChanges(original,fresh,related);
  d.innerHTML=`<div class="row"><h2>改签前后对照</h2><button onclick="closeRailDialog(this.closest('dialog'))">取消</button></div>
    <table class="rebookDiff"><thead><tr><th>项目</th><th>原票</th><th>新票</th></tr></thead><tbody>
    ${rows.map(([k,v,w])=>'<tr><th scope="row">'+esc(k)+'</th><td>'+esc(v)+'</td><td>'+esc(w)+'</td></tr>').join('')}</tbody></table>
    <p class="help">确认后将清空原票的车厢、座位和检票口，请按新票补录。</p>
    <p class="rebookError" role="alert"></p><div class="actions"><button onclick="rebookForm(this.closest('dialog'))">返回修改</button>
    <button class="primary" onclick="confirmRebook(this.closest('dialog'))">确认替换</button></div>`;
}
function confirmRebook(d) {
  const {original,proposed,snapshot}=d.rebook;
  if (!proposed) return;
  const fail=message=>{d.querySelector('.rebookError').textContent=message;};
  if(!railStorageReady('trips')) {
    fail('无法核对本机行程，或记录已在其他窗口变更，请刷新后重新选择车次。');return;
  }
  if (rebookSnapshot(record,original.id)!==snapshot) {
    fail('这张乘车卡或相邻行程已变更，请取消后重新预览。');return;
  }
  if (!persist(record.map(t=>t.id===original.id?proposed:t))) {fail('本机保存失败，原行程仍可查看。');return;}
  closeRailDialog(d);render();
  document.getElementById('trip-card-'+original.id)?.scrollIntoView({block:'center'});
  msg('已按新票更新乘车卡');
}
