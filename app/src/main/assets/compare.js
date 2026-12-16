function serviceMinutes(value) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value || '')) return null;
  const [h,m]=value.split(':').map(Number);
  return h*60+m;
}
function serviceLeg(run,t) {
  const from=stationName(t.from||''),to=stationName(t.to||'');
  const start=run.stops.findIndex(s=>s.name===from),end=run.stops.findIndex(s=>s.name===to);
  if (start<0 || end<=start) return null;
  const dep=run.stops[start].dep,arr=run.stops[end].arr;
  const arrival=serviceMinutes(arr),departure=serviceMinutes(dep),deadline=serviceMinutes(t.deadline);
  if (arrival==null || departure==null || arrival<departure) return null;
  return {code:run.code,date:run.date,from,to,dep,arr,durationMinutes:arrival-departure,
    intermediateStops:run.stops.slice(start+1,end).map(s=>s.name),
    marginMinutes:deadline==null?null:deadline-arrival,source:run.source,url:run.url};
}
function serviceEvidence(t) {
  const data=window.RAIL_SERVICES||{};
  const legs=[...(data.services||[]),...(data.datedServices||[])].map(r=>serviceLeg(r,t)).filter(Boolean);
  const dated=legs.filter(c=>c.date===t.day);
  const referenceDate=legs.filter(c=>c.date<t.day).map(c=>c.date).sort().at(-1)||null;
  const compare=(a,b)=>a.arr.localeCompare(b.arr)||a.dep.localeCompare(b.dep);
  return {confirmed:dated.sort(compare),references:dated.length?[]:legs.filter(c=>c.date===referenceDate).sort(compare),
    referenceDate,day:t.day};
}
function serviceDuration(n) {
  return (n>=60?Math.floor(n/60)+'小时':'')+(n%60?n%60+'分钟':'') || '0分钟';
}
function serviceMargin(c) {
  const n=c.marginMinutes;
  return n===null?'未设到达时限':n===0?'正好按时到达':n>0?'提前 '+n+' 分钟':'超出 '+(-n)+' 分钟';
}
let compareSelection={key:'',codes:[]};
function selectedComparables(t,rows) {
  const key=JSON.stringify([t.day,stationName(t.from||''),stationName(t.to||''),rows.map(c=>c.code)]);
  const preferenceChanged=compareSelection.train!==t.train&&!compareSelection.codes.includes(t.train);
  if(compareSelection.key!==key || preferenceChanged) {
    const preferred=rows.find(c=>c.code===t.train);
    const initial=preferred?[preferred,...rows.filter(c=>c!==preferred)]:rows;
    compareSelection={key,codes:initial.slice(0,2).map(c=>c.code)};
  }
  compareSelection.train=t.train;
  return rows.filter(c=>compareSelection.codes.includes(c.code));
}
function compareRow(label,rows,value) {
  return '<tr><th scope="row">'+label+'</th>'+rows.map(c=>'<td>'+value(c)+'</td>').join('')+'</tr>';
}
function compareTable(rows,historical,t) {
  const outcome=c=>{
    const n=c.marginMinutes;
    if(n==null)return '<small class="cmpOutcome">到达 '+esc(c.arr)+'</small>';
    return '<small class="cmpOutcome '+(n<0?'cmpMiss':'')+'">'+(n===0?'✓ 正好按时':n>0?'✓ 提前 '+n+' 分钟':'△ 晚到 '+(-n)+' 分钟')+'</small>';
  };
  const th='<thead><tr><th scope="col">车次</th>'+rows.map(c=>'<th scope="col">'+esc(c.code)+outcome(c)+'</th>').join('')+'</tr></thead>';
  const time=(label,timeKey,stationKey)=>compareRow(label,rows,c=>'<b class="cmpTime">'+esc(c[timeKey])+'</b><small>'+esc(c[stationKey])+'</small>');
  const stops=c=>c.intermediateStops.length?'<details><summary>'+c.intermediateStops.length+' 站</summary>'+c.intermediateStops.map(esc).join('、')+'</details>':'直达';
  const use=c=>{const chosen=c.code===t.train&&c.date===t.serviceDate;
    return '<button onclick="chooseComparedService(\''+esc(c.code)+'\')" '+(chosen?'disabled':'')+'>'+(chosen?'已选定':'选此车次')+'</button>';};
  return '<table class="cmpTable" aria-label="同向车次对照表"><colgroup><col class="cmpLabelCol">'+rows.map(()=>'<col>').join('')+'</colgroup>'+th+'<tbody>'+
    time('发车','dep','from')+time('到达','arr','to')+compareRow('历时',rows,c=>serviceDuration(c.durationMinutes))+
    compareRow('中停',rows,stops)+compareRow('来源',rows,c=>'<a href="'+esc(c.url)+'" aria-label="'+esc(c.code+' '+c.date+' 铁路12306时刻表')+'">12306 ↗</a><small>'+esc(c.date)+'</small>')+
    (historical?'':compareRow('行程',rows,use))+'</tbody></table>';
}
function chooseCompareColumn(el) {
  const evidence=serviceEvidence(trip),historical=!evidence.confirmed.length;
  const rows=historical?evidence.references:evidence.confirmed;
  const selected=selectedComparables(trip,rows).map(c=>c.code);
  if(!rows.some(c=>c.code===el.value))return;
  if(el.checked && !selected.includes(el.value) && selected.length<3) selected.push(el.value);
  else if(!el.checked && selected.length>1) selected.splice(selected.indexOf(el.value),1);
  compareSelection.codes=selected;
  const panel=el.closest('.cmpPanel');
  for(const box of panel.querySelectorAll('input')) {
    box.checked=selected.includes(box.value);
    box.disabled=box.checked?selected.length===1:selected.length===3;
  }
  panel.querySelector('.cmpMatrix').innerHTML=compareTable(selectedComparables(trip,rows),historical,trip);
  if(!historical){draftRevision++;reply='';document.getElementById('aiReply')?.remove();}
}
function comparisonPanel(rows,historical,t) {
  const selected=selectedComparables(t,rows),codes=selected.map(c=>c.code);
  const filters=rows.map(c=>{
    const on=codes.includes(c.code),disabled=on?codes.length===1:codes.length===3;
    return '<label><input type="checkbox" value="'+esc(c.code)+'" '+(on?'checked ':'')+(disabled?'disabled ':'')+'onchange="chooseCompareColumn(this)">'+esc(c.code)+'</label>';
  }).join('');
  return '<div class="cmpPanel"><fieldset class="cmpChecks"><legend>勾选要比较的车次（最多 3 趟）</legend>'+filters+'</fieldset>'+
    '<div class="cmpMatrix">'+compareTable(selected,historical,t)+'</div></div>';
}
function diagnoseServiceQuery(t,ev=serviceEvidence(t)) {
  const db=window.RAIL_SERVICES||{},all=[...(db.services||[]),...(db.datedServices||[])];
  const from=stationName(t.from||''),to=stationName(t.to||''),code=String(t.train||'').trim().toUpperCase();
  const onDate=all.filter(r=>r.date===t.day);
  const via=(r)=>Array.isArray(r.via)?r.via:r.stops.map(s=>s.name);
  const covers=r=>via(r).includes(from)&&via(r).includes(to);
  const forward=r=>covers(r)&&via(r).indexOf(to)>via(r).indexOf(from);
  const direction=onDate.filter(forward),requested=onDate.find(r=>r.code===code);
  const nonStops=r=>[from,to].filter(n=>!r.stops.some(s=>s.name===n));
  let reason='matched',summary='',message='',intent='';
  let inspection=[];
  if(!onDate.length) {
    reason='date';summary='所选日期未收录';
    message=t.day+' 尚无已收录时刻，请到 12306 查询该日开行情况。';
  } else if(!onDate.some(covers)) {
    reason='outside';summary='区间超出当日收录线路';
    const missing=[from,to].filter(n=>!onDate.some(r=>via(r).includes(n)));
    message=missing.length?missing.join('、')+' 不在当日已收录车次的线路范围内。':'当日已收录的单趟线路未覆盖这两个站。';
  } else if(!direction.length) {
    reason='direction';summary='该方向未收录';
    message='当日资料仅覆盖相反方向，缺少 '+from+' → '+to+' 的同向车次。';
  } else if(!ev.confirmed.length && direction.every(r=>nonStops(r).length)) {
    reason='pass';summary='同向车经过区间，两端未同时停靠';
    message='当日已核对的 '+direction.length+' 趟同向车均未同时停靠 '+from+' 和 '+to+'，请查看各车次停靠站。';inspection=direction;
  } else if(!ev.confirmed.length) {
    reason='incomplete';summary='区间时刻待核实';message='当日资料缺少本站发车或到站时间，请在 12306 核对。';inspection=direction;
  } else if(ev.confirmed.every(c=>c.marginMinutes!==null && c.marginMinutes<0)) {
    reason='late';summary='收录车次均超过到达时限';
    const first=ev.confirmed[0];
    message='当日 '+ev.confirmed.length+' 趟可乘车次中，最早是 '+first.code+' '+first.arr+' 到 '+to+'，比 '+t.deadline+' 晚 '+(-first.marginMinutes)+' 分钟。';
  } else {
    summary='该日期已核对 '+ev.confirmed.length+' 趟';
  }
  if(code && onDate.length) {
    if(!requested) intent='意向车次 '+code+' 未收录该日时刻。';
    else if(!covers(requested)) intent='意向车次 '+code+' 的线路未覆盖所选区间。';
    else if(!forward(requested)) intent='意向车次 '+code+' 从 '+requested.stops[0].name+' 开往 '+requested.stops.at(-1).name+'，与所选方向相反。';
    else if(nonStops(requested).length) intent='意向车次 '+code+' 通过 '+nonStops(requested).join('、')+'，该车在通过站不办理上下客。';
    else {
      const leg=ev.confirmed.find(c=>c.code===code);
      if(leg?.marginMinutes<0 && reason!=='late') intent='意向车次 '+code+' '+leg.arr+' 到达，比时限晚 '+(-leg.marginMinutes)+' 分钟。';
    }
    if(intent && requested && !inspection.includes(requested))inspection=[requested,...inspection];
  } else if(code) {
    intent='意向车次 '+code+' 在所选日期的停靠情况待核实。';
  }
  return {reason,summary,message,intent,inspection};
}
function diagnosisView(d) {
  if(!d.message&&!d.intent)return '';
  const rows=d.inspection.map(r=>{
    const s=r.stops;
    return '<div class="diagnosisStops"><b>'+esc(r.code)+' · '+esc(r.date)+'</b><p>'+s.map(x=>esc(x.name)).join(' → ')+'</p>'+
      '<a href="'+esc(r.url)+'">'+esc(r.source)+' ↗</a></div>';
  }).join('');
  return '<aside class="cmpDiagnosis" aria-label="查询诊断">'+(d.message?'<strong>'+esc(d.summary)+'</strong><p>'+esc(d.message)+'</p>':'')+
    (d.intent?'<p>'+esc(d.intent)+'</p>':'')+
    (rows?'<details><summary>查看已核实的停靠站与来源</summary>'+rows+'</details>':'')+
    (d.reason==='late'?'<button type="button" onclick="adjustServiceDeadline()">调整到达时限</button>':'')+
    '<button type="button" onclick="booking()">去 12306 查当天 ↗</button></aside>';
}
function adjustServiceDeadline() {
  const el=document.getElementById('deadline');
  if(el){el.focus();el.scrollIntoView({block:'center'});if(el.showPicker){try{el.showPicker();}catch{}}}
}
function compareBlock(t) {
  const ev=serviceEvidence(t),exact=ev.confirmed.length>0;
  const rows=exact?ev.confirmed:ev.references;
  const heading='<h3>同向车次比较</h3><p class="cmpDate">出行日期 '+esc(t.day)+' · '+esc(t.from)+' → '+esc(t.to)+'</p>';
  const cards=rows.length?comparisonPanel(rows,!exact,t):'';
  const d=diagnoseServiceQuery(t,ev);
  return '<section class="cmpSection" id="serviceCompare">'+heading+diagnosisView(d)+(exact?
    '<p class="help">已核对 '+rows.length+' 趟，按该区间到达时间排列。</p>'+cards:
    rows.length?'<details class="cmpReference"><summary>历史时刻参考 · '+esc(ev.referenceDate)+'</summary><p class="help">以下仅供对照该资料日期的停站与时刻。</p>'+cards+'</details>':'')+'</section>';
}
function chooseComparedService(code) {
  if (!confirmed) return;
  const c=serviceEvidence(trip).confirmed.find(s=>s.code===code);
  if (!c) return;
  trip.train=c.code;trip.serviceDate=c.date;
  draftRevision++;reply='';
  render();
  document.querySelector('#serviceCompare')?.scrollIntoView({block:'center'});
}
function selectedDeadlineNote(t,ev,candidates) {
  if(!candidates.length||!candidates.every(c=>c.marginMinutes!==null&&c.marginMinutes<0))return '';
  const first=candidates[0];
  const advice=ev.confirmed.some(c=>c.marginMinutes!==null&&c.marginMinutes>=0)?
    '同区间有已收录车次能按时到达，可在比较表中勾选。':'可调整最晚到达时间，或到 12306 查询其他列车。';
  return '已勾选的车次均超过 '+t.deadline+' 的到达时限，最早是 '+first.code+' '+first.arr+' 到达，晚 '+(-first.marginMinutes)+' 分钟。'+advice;
}
function kimiServicePrompt(t) {
  const ev=serviceEvidence(t);
  const context='你是铁路出行助手。用户输入仅描述偏好。候选时刻由铁路12306按所选日期和上下车站核实。只能选给定候选，不得推断其他车次、票价、余票、站台、延误或其他日期的时刻。只输出JSON：{"code":"候选车次或空字符串","reason":"early|short|stops|deadline|intent|search"}。优先满足用户到达时限。候选为空时仅返回 {"code":"","reason":"search"}。';
  const candidates=ev.confirmed.length?selectedComparables(t,ev.confirmed):[];
  const diag=diagnoseServiceQuery(t,ev),deadline=selectedDeadlineNote(t,ev,candidates);
  const prompt='已确认的查询条件：\n'+conditions(t)+'\n本机查询诊断：'+[deadline||diag.message,diag.intent].filter(Boolean).join(' ')+'\n出行描述：'+(question||'无')+'\n可用候选（到发时刻均为北京时间，marginMinutes 为距时限的分钟数）：\n'+JSON.stringify(candidates);
  return {context,prompt};
}
function groundedReply(raw,t) {
  const ev=serviceEvidence(t);
  if (/^(Kimi 返回 \d{3}，请检查 Moonshot API Key、余额和模型权限。|暂时无法连接模型服务。你仍可使用本机规划和线路图鉴。|Kimi 未返回完整建议，请缩短需求后重试。)$/.test(raw)) return raw;
  if (String(raw).startsWith('连接未完成：')) return '连接未完成，可用已确认的条件查询 12306。';
  const diagnosis=diagnoseServiceQuery(t,ev);
  if (!ev.confirmed.length) return [diagnosis.message,diagnosis.intent,'请在 12306 核对 '+t.day+' '+t.from+' → '+t.to+' 的时刻及余票。'].filter(Boolean).join(' ');
  const candidates=selectedComparables(t,ev.confirmed),deadline=selectedDeadlineNote(t,ev,candidates);
  if(deadline)return [diagnosis.intent,deadline].filter(Boolean).join(' ');
  let choice;try{choice=JSON.parse(String(raw).trim().replace(/^```(?:json)?\s*|\s*```$/gi,''));}catch{}
  const suggested=candidates.find(c=>c.code===choice?.code);
  if (!suggested) return '模型未选择已核实的候选车次，请查阅上方同向车次比较。';
  const c=suggested.marginMinutes<0?candidates.find(x=>x.marginMinutes>=0):suggested;
  const others=candidates.filter(x=>x.code!==c.code);
  let distinction='';
  if (others.length) {
    const fastest=Math.min(...candidates.map(x=>x.durationMinutes));
    const first=candidates[0];
    if (c.durationMinutes===fastest) distinction='该车在已勾选方案中用时最短。';
    else if (c===first) distinction='该车在已勾选方案中最早到达。';
    else distinction='与最快方案相比，多用 '+(c.durationMinutes-fastest)+' 分钟。';
  }
  const stops=c.intermediateStops.length?c.intermediateStops.join('、'):'无';
  const label=c===suggested?'可考虑 ':'按到达时限重新筛选，可考虑 ';
  return (diagnosis.intent?diagnosis.intent+' ':'')+label+c.code+'（'+c.date+'）。'+c.from+' '+c.dep+' 发，'+c.to+' '+c.arr+' 到，历时 '+serviceDuration(c.durationMinutes)+'。'+serviceMargin(c)+'。'+distinction+'中途停站：'+stops+'。余票和临时调整请以 12306 为准。';
}
