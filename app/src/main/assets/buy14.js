// Local ticket planning only. Never infer fulfilment from a timetable or from the clock.
const purchase14=(()=>{
 const store='tc-buy14',names=['候补中','已兑现','已取消','未兑现'];
 const decisions=['待决定','保留备用票','另查可用车次','调整出行日期','暂不另购'];
 const validDay=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
 const clock=s=>typeof s==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s);
 const abs=(d,t)=>Date.parse(d+'T'+t+':00+08:00');
 const shift=(d,k)=>new Date(Date.parse(d)+k*86400000).toISOString().slice(0,10);
 const local=ms=>new Date(ms+28800000).toISOString().slice(0,16).replace('T',' ');
 const dayText=d=>d.slice(5).replace('-','月')+'日　周'+'日一二三四五六'[new Date(d).getUTCDay()];
 const short=t=>[t.train,t.from+' → '+t.to].filter(Boolean).join('　');
 const label=t=>t.day.slice(5)+'　'+short(t);
 const btn=(kind,id,text,c='')=>`<button class="${c}" data-what="${kind}" data-key="${Number(id)}">${esc(text)}</button>`;
 function valid(r){
  const station=s=>typeof s==='string'&&s.trim().length&&s.length<=40&&!/[<>\u0000-\u001f]/.test(s);
  if(!r||!Number.isSafeInteger(r.id)||r.id<1||!validDay(r.day)||!validDay(r.end)||!clock(r.dep)||!clock(r.time)||
     abs(r.day,r.dep)<=abs(r.end,r.time)||typeof r.train!=='string'||!/^([A-Z]{1,2})?\d{1,6}$/.test(r.train)||
     !station(r.from)||!station(r.to)||stationName(r.from)===stationName(r.to)||![0,1,2,3].includes(r.state)||
     ![0,5,15,30,60].includes(r.lead??0)||r.state&&r.lead)return false;
  if(r.arr&&(!clock(r.arr)||!validDay(r.arrDay)||abs(r.arrDay,r.arr)<=abs(r.day,r.dep)))return false;
  if(r.arrDay&&!validDay(r.arrDay)||r.arr!=null&&typeof r.arr!=='string')return false;
  for(const k of ['backup','backupTimes'])if(r[k]!=null&&(typeof r[k]!=='string'||r[k].length>500))return false;
  if(r.decision!=null&&!decisions.includes(r.decision))return false;
  if(r.owner!=null||r.ownerKey!=null||r.paused!=null){
   if(!Number.isSafeInteger(r.owner)||r.owner<=0||typeof r.ownerKey!=='string'||!r.ownerKey.length||r.ownerKey.length>800)return false;
   if(r.paused!=null&&(r.paused!==true||r.lead))return false;
  }
  if(Object.hasOwn(r,'check')&&!trips13.validCheck(r.check))return false;
  return Object.keys(r).every(k=>['id','day','dep','from','to','train','arr','arrDay','end','time','backup','backupTimes','lead','state','owner','ownerKey','paused','decision','check'].includes(k));
 }
 const read=()=>{const a=pref09(store,[]);return Array.isArray(a)?a.filter(valid):[];};
 const live=r=>r.state===0&&abs(r.end,r.time)>Date.now();
 const sort=(a,b)=>Number(!!a.state)-Number(!!b.state)||Number(live(b))-Number(live(a))||abs(a.end,a.time)-abs(b.end,b.time);
 const matching=(r,t)=>t.day===r.day&&t.train?.toUpperCase()===r.train&&stationName(t.from)===stationName(r.from)&&stationName(t.to)===stationName(r.to);
 const cardTimes=t=>{const c=daybookDefaults(t);return JSON.stringify([c.dep,c.arr,c.arrDay]);};
 let timer;
 function alerts(){
  return read().filter(r=>live(r)&&!stale(r)&&[5,15,30,60].includes(r.lead)).map(r=>({id:'w'+r.id,day:r.end,dep:r.time,train:r.train,from:r.from,lead:r.lead}));
 }
 function write(rows,sync=true){
  try{
   const previous=JSON.parse(localStorage.getItem(store)||'[]');
   if(!Array.isArray(previous)||!previous.every(valid)||!rows.every(valid))return false;
   localStorage.setItem(store,JSON.stringify(checkBackupPrivacy(rows)));
  }catch{return false;}
  if(sync)try{reconcileReminders(record);}catch{}
  return true;
 }
 function conflict(r,t){
  const c=daybookDefaults(t),a=abs(r.day,r.dep),b=abs(t.day,c.dep),x=abs(r.arrDay,r.arr),y=abs(c.arrDay,c.arr);
  if(t.day===r.day&&t.train?.toUpperCase()===r.train)return '同日同车次，请核对区间';
  if(Number.isFinite(a+b)&&a<(y>b?y:b+60000)&&b<(x>a?x:a+60000))return '乘车时间重叠';
  if(t.day===r.day&&rail10.city(r.from)===rail10.city(t.from)&&rail10.city(r.to)===rail10.city(t.to))return '同日同方向，请核对备用票';
  return '';
 }
 const routes=()=>record.filter(r=>!trips13.closed(r));
 const rideKey14=t=>JSON.stringify([t.id,t.day,t.from,t.to,t.train||'']);
 function linked(r){return routes().find(t=>trips13.status(t)==='已购票'&&r.backup===rideKey14(t)&&(!r.backupTimes||r.backupTimes===cardTimes(t)));}
 // A waitlist request and an already purchased fallback have distinct identities.
 const ownerKey=t=>JSON.stringify([rideKey14(t),cardTimes(t)]);
 function stale(r,t){
  if(!r.owner)return false;
  t=t||record.find(v=>v.id===r.owner);
  return !!r.paused||!t||trips13.closed(t)||r.ownerKey!==ownerKey(t);
 }
 function prune(previous,restoring){
  const rows=read(),prior=previous&&new Map(previous.map(t=>[t.id,t]));let changed=false;
  for(const r of rows){
   if(!r.owner||r.paused||r.state||restoring&&restoring!==r.owner)continue;
   const before=prior?.get(r.owner);
   if(!stale(r)&&(!prior||before&&ownerKey(before)===r.ownerKey))continue;
   r.paused=true;r.lead=0;delete r.check;changed=true;
  }
  if(!changed||write(rows,false))return true;
  msg('候补关联无法更新，请检查本机存储并核对提醒');return false;
 }
 function forTrip(t){
  const waits=read().filter(r=>r.owner===t.id).sort(sort).map(r=>({...r,decision:r.decision||decisions[0],stale:stale(r,t)}));
  return {sale:trips13.saleInfo(t),waits};
 }
 function form14(r={},asTrip=false){
  const t=asTrip?r:null,c=t?daybookDefaults(t):r,b=reminderBridge(),back=linked(r),today=offsetDate(0);
  const cards=routes(),keys=new Map(cards.map(x=>[x.id,ownerKey(x)])),owner=t?.id||r.owner;
  const needsReview=!t&&stale(r);
  let rideDay=validDay(r.day)&&r.day>=today?r.day:today;
  const f=toolDialog08(t?'记录候补方案':r.id?'编辑候补':'添加候补',`<form class="mod12 buyForm14"><small>仅保存在本机。请对照 12306 已提交的候补订单填写。</small>
  <div class="grid08"><label>出发站<input name="from" value="${esc(r.from||trip.from)}" required maxlength="40"></label><label>到达站<input name="to" required maxlength="40" value="${esc(r.to||trip.to)}"></label>
   <label>乘车日期<input name="day" required type="date" min="${today}" value="${rideDay}"></label><label>候补车次<input name="train" required maxlength="8" placeholder="例如 G1" value="${esc(r.train||'')}"></label>
   <label>发车时间<input name="dep" type="time" required value="${esc(c.dep||'')}"></label><label>到达时间 · 选填<input type="time" name="arr" value="${esc(c.arr||'')}"></label></div>
   <label>到达日期 · 跨夜请修改<input type="date" name="arrDay" value="${esc(c.arrDay||rideDay)}"></label>
   <div class="grid08"><label>兑现截止日期<input type="date" name="end" required min="${today}" value="${esc(r.end||'')}"></label><label>截止时间<input type="time" required name="time" value="${esc(r.time||'')}"></label></div>
   <label>对应的本机行程<select name="owner" required>${needsReview?'<option value="" selected>原行程已变更，请重新选择</option>':''}<option value="0">独立登记</option>${cards.map(x=>`<option value="${x.id}" ${!needsReview&&x.id===owner?'selected':''}>${esc(x.day+' '+short(x))}</option>`).join('')}</select></label>
   <label>关联已购备用票<select name="backup"><option value="">暂不关联</option>${cards.filter(x=>trips13.status(x)==='已购票').map(v=>`<option value="${v.id}" ${v.id===back?.id?'selected':''}>${esc(label(v))}</option>`).join('')}</select></label>
   <label>未兑现时的备选决定<select name="decision">${decisions.map(x=>`<option ${r.decision===x?'selected':''}>${x}</option>`).join('')}</select></label>
   <label>截止提醒<select name="lead" ${b?'':'disabled'}><option value="0">关闭${b?'':' · 安卓安装版可用'}</option>${[5,15,30,60].map(n=>`<option value="${n}" ${!needsReview&&r.lead===n?'selected':''}>提前 ${n} 分钟</option>`).join('')}</select></label>
   <small>北京时间 · 关联行程改签或取消后需重新核对本机提醒。备选决定仅作记录。不会提交、撤销或自动退订任何订单。</small>
   <button type="button" onclick="booking()">去 12306 核对候补 ↗</button>
   ${trips13.checkFields(t||needsReview?null:r)}
   <small data-alarm-preview aria-live="polite"></small><p role="alert"></p><button class="primary">保存本机记录</button></form>`,'waitForm14');
  const el=f.querySelector('form'),err=f.querySelector('[role=alert]');
  trips13.bindCheck(el);trips13.alarmPreview(f,t||needsReview?null:{day:r.end,dep:r.time,lead:r.lead},'end');
  el.elements.day.onchange=()=>{el.elements.end.value='';el.elements.time.value='';el.elements.arrDay.value=el.elements.day.value;};
  el.onsubmit=e=>{
   e.preventDefault();
   const v=Object.fromEntries([...new FormData(el)].map(([k,s])=>[k,s.trim()]));
   delete v.checkSource;delete v.checkConfirmed;
   v.train=v.train.toUpperCase();v.lead=+v.lead||0;
   const dep=abs(v.day,v.dep),cutoff=abs(v.end,v.time),arr=abs(v.arrDay,v.arr);
   if(!v.from||!v.to||stationName(v.from)===stationName(v.to)||!/^([A-Z]{1,2})?\d{1,6}$/.test(v.train)||[v.from,v.to].some(s=>/[<>]/.test(s)))return err.textContent='请核对上下车站全名和车次号';
   if(!(dep>cutoff&&cutoff>Date.now()+v.lead*60000))return err.textContent='截止时间须早于发车，提醒时刻须在未来';
   if(v.arr&&!(arr>dep))return err.textContent='到达应晚于发车，跨夜请修改到达日期';
   const source=record.find(x=>x.id===Number(v.owner));
   if(v.owner==='0')delete v.owner;
   else{
    if(!source||trips13.closed(source)||keys.get(source.id)!==ownerKey(source))return err.textContent='对应行程已变化，请重新选择';
    v.owner=source.id;v.ownerKey=ownerKey(source);
   }
   const tr=routes().find(a=>a.id===+v.backup&&trips13.status(a)==='已购票');
   if(v.backup&&(!tr||keys.get(tr.id)!==ownerKey(tr)))return err.textContent='备用票状态已变化，请重新选择';
   if(tr&&matching(v,tr))return err.textContent='候补与备用票为同一段行程，请核对关联';
   v.backup=tr?rideKey14(tr):'';v.backupTimes=tr?cardTimes(tr):'';
   const id=t?null:r.id,all=read(),rows=all.filter(item=>item.id!==id);
   if(rows.some(o=>!o.state&&matching(v,o)))return err.textContent='该候补已保存，请编辑原记录';
   if(!t&&id&&!all.some(o=>o.id===id&&o.state===0&&JSON.stringify(o)===JSON.stringify(r)))return err.textContent='原记录已变化，请重试';
   const same=!t&&!needsReview&&['day','dep','from','to','train','arr','arrDay','end','time','owner','ownerKey'].every(k=>r[k]===v[k]);
   if(!trips13.applyCheck(el,v,r,same))return err.textContent='请确认已在所选渠道核对候补信息，或选择仅手填';
   const key=id||nextBackupID(new Set(rows.map(x=>x.id)),Date.now());
   if(!write([...rows,{...v,id:key,state:0}]))return err.textContent='无法保存，请检查存储及填写内容';
   if(b&&v.lead&&!b.remindersAllowed())b.requestReminderPermission();
   closeRailDialog(f);showWait(key);refresh();
  };
 }
 function warnings(r){
  const tickets=routes().filter(t=>['已购票','正在乘车'].includes(trips13.status(t))&&!(r.state===1&&matching(r,t))),backup=linked(r);
  return tickets.map(t=>{
   const risk=conflict(r,t);
   if(!risk&&t!==backup)return '';
   return `<div class="caution14"><b>${t===backup?'备用票 · ':''}${risk||'已关联'}</b><p>${esc(label(t))}</p>${btn('card',t.id,'查看乘车卡')}</div>`;
  }).join('')+(r.backup&&!backup?'<p>关联的备用票已变更，请重新核对。</p>':'');
 }
 function showWait(key){const d=document.querySelector('#purchase14[open]');if(d?.showWait14)d.showWait14(key);else open('w'+key,null,'wait');}
 function refresh(){
  const el=document.querySelector('[data-queue14]');if(el)el.innerHTML=summary();
  document.querySelector('#purchase14[open]')?.refreshWait14?.();
  clearTimeout(timer);
  const now=Date.now(),moments=[];
  for(const v of read().filter(live)){
    const end=abs(v.end,v.time);moments.push(end);
    const target=end-Number(v.lead)*60000;
    if(v.lead&&target>now)moments.push(target);
  }
  if(moments.length)timer=setTimeout(()=>{
    if(typeof record!=='undefined'&&reminderBridge())refreshReminderStatus();
    else refresh();
  },Math.max(20,Math.min(86400000,Math.min(...moments)-now+20)));
 }
 function summary(){
  const all=read().filter(r=>!r.state).sort(sort),r=all[0];
  return !r?'':`<button class="pending14" onclick="openBuy14('w${r.id}',null,'wait')">${railIcon('time')}<span><b>${live(r)?esc(r.train)+' · 候补中':'候补截止 · 待核对'}</b><small>${esc(r.end.slice(5))}　${r.time} 截止　/　共 ${all.length} 条待查</small></span>${railIcon('angle')}</button>`;
 }
 function waitCard(r){
  const status=reminderStatuses['w'+r.id],due=!live(r)&&!r.state;
  const past=abs(r.end,r.time)-r.lead*60000<=Date.now();
  const note=due?'请核对兑现结果':r.lead?({exact:past?'已到提醒时间，请核对':'提醒已安排',approx:'系统提醒可能延迟',blocked:'未开通知，请检查权限',sent:'已发送提醒',late:'提醒时间已过',error:'提醒设置失败'})[status]||'提醒待系统确认':'提醒关闭';
  const saved=r.state===1&&routes().find(t=>{
   if(!matching(r,t))return false;
   const c=daybookDefaults(t);
   return trips13.status(t)==='正在乘车'||trips13.status(t)==='已购票'&&r.dep===c.dep&&(!r.arr||r.arr===c.arr&&r.arrDay===c.arrDay);
  });
  return `<article class="wait14 tile12" tabindex="-1" data-wait-row="${r.id}"><div class="between14"><small>${r.day}</small><b>${due?'已截止 · 待核对':names[r.state]}</b></div><h3>${esc(r.train)}　${r.dep} 发</h3><b>${esc(r.from)} → ${esc(r.to)}</b>
   <p>${r.end}　${r.time} 截止${r.state?'':stale(r)?' · 行程变更，提醒已暂停':' · '+note}</p>
   <small>手填 · 未兑现时${r.decision==='待决定'||!r.decision?'待决定':'选择'+esc(r.decision)}。实际结果请查 12306。</small>
   <small>${r.state?'结果':'候补登记'} · ${trips13.checkText(r)}</small>
   ${r.owner&&!r.state?(stale(r)?'<p class="caution14">原行程已变更或关闭。请核对候补订单，编辑后再启用提醒。</p>':'<p>对应行程 · '+esc(label(record.find(t=>t.id===r.owner)))+'</p>'):''}
   ${r.state<=1?warnings(r):''}
   <div class="grid08">${btn('query',r.id,'核对 12306 ↗','primary') }${btn('result',r.id,r.state?'更新核实与结果':'记录结果')}</div>
   ${!r.state&&!due?btn('edit',r.id,'编辑候补'):r.state===1?`<p>请核实原票及退改规则，检查相关接驳与提醒。</p>${saved?btn('card',saved.id,'查看已购乘车卡'):btn('save',r.id,'生成已购乘车卡')}`:''}
   ${r.state<=1&&typeof openWait15==='function'?btn('compare',r.id,'比较备用票与退改费用'):''}
   ${btn('remove',r.id,'移除本机记录','quiet14')}</article>`;
 }
 function confirm(r,kind,after){
  const remove=kind==='remove',d=toolDialog08(remove?'移除本机记录':'核对候补结果',remove?
   `<section class="mod12"><h3>${esc(label(r))}</h3><p>将同步取消此条本机提醒。不会对 12306 订单进行任何操作。</p>
    ${btn('accept',r.id,'确认移除','primary')}</section>`:
   `<form class="mod12"><h3>${esc(label(r))}</h3><p>${r.end} ${r.time} 截止（北京时间）</p>
    <button type="button" onclick="booking()">去 12306 核对结果 ↗</button>
    <label>本人记录的状态<select name="state">${names.map((s,i)=>`<option value="${i}" ${i===r.state?'selected':''}>${s}</option>`).join('')}</select></label>
    ${trips13.checkFields(r)}
    <small>记录最终结果会停止本机截止提醒。改回候补中不会自动开启提醒。请另行核对已生成的乘车卡，12306 订单不会变更。</small>
    <p role="alert"></p><button class="primary">保存本机结果</button></form>`,'result14');
  const form=d.querySelector('form');
  function submit(e){
   e.preventDefault();
   const fail=text=>{if(remove)msg(text);else d.querySelector('[role=alert]').textContent=text;};
   const all=read(),old=all.find(t=>t.id===r.id);
   if(!old||JSON.stringify(old)!==JSON.stringify(r))return fail('记录已变化，请刷新');
   if(!remove){
    const state=Number(form.elements.state.value);
    if(!names[state])return fail('请选择候补结果');
    if(!state&&all.some(o=>o!==old&&!o.state&&matching(r,o)))return fail('该候补已有进行中的记录，请先核对');
    if(!trips13.applyCheck(form,old,r,state===r.state))return fail('请确认已在所选渠道核对结果，或选择仅手填');
    old.state=state;
    if(state)old.lead=0;
   }
   if(!write(remove?all.filter(t=>t!==old):all))return fail('未保存');
   closeRailDialog(d);after();refresh();
  }
  if(remove)d.querySelector('[data-what=accept]').onclick=submit;
  else{trips13.bindCheck(form);form.onsubmit=submit;}
 }
 function saveTicket(r,after){
  const matches=record.filter(t=>matching(r,t)),open=matches.filter(t=>!trips13.closed(t));
  if(open.length>1)return msg('有多张相同区段的乘车卡，请先在行程中核对');
  if(matches.some(t=>['已完成','正在乘车'].includes(trips13.status(t))))return msg('相同行程正在乘车或已完成，请核对原乘车卡');
  const old=open[0],before=old?daybookDefaults(old):{},state=old&&trips13.status(old);
  const snapshot=JSON.stringify(record),v=old?{...old,card:{...old.card}}:
    {id:nextBackupID(new Set(record.flatMap(t=>[t.id,t.connection?.id])),Date.now()),day:r.day,from:r.from,to:r.to,train:r.train,deadline:'',card:{}};
  const changed=old&&(r.dep!==before.dep||r.arr&&(r.arr!==before.arr||r.arrDay!==before.arrDay));
  v.card.dep=r.dep;
  if(r.arr){v.card.arr=r.arr;v.card.arrDay=r.arrDay;}
  else if(changed){v.card.arr='';delete v.card.arrDay;delete v.arrivalLead;}
  const info=changed?'票面时刻和原卡不一致，确认后以候补记录更新。'+(!r.arr?'新记录未填到达时间，将清除旧到达时刻及到站提醒。':''):'';
  const d=toolDialog08('核对已兑现车票',`<section class="mod12"><article class="tile12"><h3>${esc(short(r))}</h3>
   ${old?'<p>原卡 · '+esc(state)+' '+esc(before.dep||'待补')+' → '+esc(before.arrDay||'')+' '+esc(before.arr||'待补')+'</p>':''}
   <p>兑现 · ${esc(r.day)} ${esc(r.dep)} → ${r.arr?esc(r.arrDay)+' '+esc(r.arr):'到达待补'}</p>
   ${info?'<p class="caution14">'+esc(info)+'</p>':''}
   <small>${old?'复用已有乘车卡，保留联程、车厢、座位和检票口，请按实票再次核对。开售提醒将关闭，乘车提醒按卡内时刻重算。':matches.length?'已取消的乘车卡将保留，另建一张已购乘车卡。':'将新建一张本机已购乘车卡。'}不操作 12306 订单或备用票。</small>
   ${old?'<p>出发提醒 · '+esc(rebookAlarm(v))+'<br>到站提醒 · '+esc(rebookArrival08(v))+'</p>':''}
   </article><p role="alert"></p>${btn('accept',r.id,old?'确认更新为已购票':'确认生成已购乘车卡','primary')}</section>`,'fulfilled14');
  d.querySelector('[data-what=accept]').onclick=()=>{
   const fail=s=>{d.querySelector('[role=alert]').textContent=s;};
   if(JSON.stringify(record)!==snapshot||old&&trips13.status(old)!==state||
      JSON.stringify(read().find(t=>t.id===r.id))!==JSON.stringify(r))return fail('记录已变化，请关闭后重新核对。');
   try{backupTrip(v);checkBackupPrivacy(v);}catch{return fail('票面字段有误，请核对。');}
   if(!persist(old?record.map(t=>t.id===old.id?v:t):[...record,v]))return fail('本机保存失败，请检查存储和行程。');
   const purchased=trips13.markPurchased(v);
   closeRailDialog(d);render();after();
   msg(purchased?'已记录已购票，请核对票面':'乘车卡已保存，请在行程中手动核对购票状态');
  };
 }
 function open(id,initial,mode='calendar'){
  const target=/^w[1-9]\d{0,15}$/.test(String(id))?Number(String(id).slice(1)):0;
  const current=document.querySelector('#purchase14[open]');
  if(target&&current?.showWait14){current.showWait14(target);return;}
  const focus=record.find(v=>v.id===Number(id));
  let day=initial?.day||focus?.day||trip.day||offsetDate(0),month=day.slice(0,7)+'-01';
  const d=toolDialog08('购票日历',`<section class="mod12 purchase14"><div class="grid08"><button data-cal14>开售日历</button><button data-wait14>候补管理</button></div><div class="mod12" data-page14></div></section>`,'purchase14');
  const $=s=>d.querySelector(s),out=$('[data-page14]');
  function draw(){
   const wait=mode==='wait',queue=read().sort(sort);
   $('[data-wait14]').setAttribute('aria-pressed',wait);$('[data-cal14]').setAttribute('aria-pressed',!wait);
   d.querySelector('h2').textContent=wait?'候补管理':'购票日历';
   if(wait){
    if(focus)queue.sort((a,b)=>Number(b.owner===focus.id)-Number(a.owner===focus.id));
    out.innerHTML=`<button data-what="new" class="wide primary">＋ 添加候补</button><small>${focus?esc(label(focus))+' · 关联记录优先。':''}只管理本机记录。请在铁路 12306 核对兑现结果、退改签费用与余票。</small>
      ${queue.map(waitCard).join('')||'<article class="tile12"><h3>还没有记录候补</h3><p>在 12306 提交后，登记截止时间和备用票。临近截止时可收到安卓提醒。</p></article>'}`;return;
   }
   const start=new Date(month),num=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate();
   const today=offsetDate(0),list=routes(),tickets=list.filter(t=>t.day===day),ends=queue.filter(t=>!t.state&&t.end===day);
   const sales=list.map(t=>[t,trips13.saleInfo(t)]).filter(([,s])=>s);
   out.innerHTML=`<article class="tile12 calendar14"><div class="between14">${btn('prev',0,'‹')}<strong>${month.slice(0,4)} 年 ${+month.slice(5,7)} 月</strong>${btn('next',0,'›')}</div>
     <div class="month14">${[...'一二三四五六日'].map(s=>'<small>'+s+'</small>').join('')}${'<i></i>'.repeat((start.getUTCDay()+6)%7)}
     ${Array.from({length:num},(_,i)=>{const val=shift(month,i),count=list.some(t=>t.day===val),marked=sales.some(([,s])=>s.day===val)||queue.some(t=>!t.state&&t.end===val);return `<button data-day="${val}" class="${val===today?'now14':''}" aria-pressed="${day===val}">${i+1}<i>${count?'●':''}<b>${marked?'●':''}</b></i></button>`;}).join('')}</div>
     <small>● 乘车日　<span>● 手填起售或候补截止</span></small></article>
     <article class="tile12"><small>选择乘车日 · ${dayText(day)}</small>
     <p>起售日期和时间由你手填。请按具体出发站向铁路 12306 核对。</p>
     <div class="grid08">${btn('book',0,'去 12306 核实 ↗') }${btn('plan',0,'按此日查车','primary')}</div></article>
     ${sales.filter(([,s])=>s.day===day).map(([t,s])=>btn('alarm',t.id,'起售 '+s.dep+' · '+short(t)+' · '+trips13.checkText(s))).join('')}
     ${ends.map(t=>btn('queue',t.id,'候补截止 '+t.time+' · '+t.train)).join('')}
     ${tickets.map(t=>`<article class="tile12"><small>${esc(trips13.status(t))}</small><h3>${esc(short(t))}</h3><div class="grid08">${trips13.status(t)==='计划行程'?btn('alarm',t.id,trips13.saleInfo(t)?'手填起售 '+trips13.saleInfo(t).day+' '+trips13.saleInfo(t).dep:'记录起售时间'):btn('card',t.id,'查看乘车卡')}${btn('link',t.id,'登记候补')}</div></article>`).join('')}
     <small>保存计划后可登记本站起售时间。点击日历中的标记查看已记录事项。</small>`;
  }
  d.showWait14=key=>{
   mode='wait';draw();
   const row=out.querySelector('[data-wait-row="'+Number(key)+'"]');
   if(row){row.focus({preventScroll:true});row.scrollIntoView({block:'center'});}
   else if(key)msg('对应候补记录已移除。');
  };
  d.refreshWait14=()=>{
   if(mode!=='wait'||!d.open)return;
   const focused=document.activeElement?.closest?.('[data-wait-row]')?.dataset.waitRow;
   const scroll=d.scrollTop;draw();d.scrollTop=scroll;
   if(focused)out.querySelector('[data-wait-row="'+Number(focused)+'"]')?.focus({preventScroll:true});
  };
  $('[data-cal14]').onclick=()=>{mode='calendar';draw();};$('[data-wait14]').onclick=()=>{mode='wait';draw();};
  out.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const k=b.dataset.what,key=+b.dataset.key,t=record.find(t=>t.id===key),r=read().find(r=>r.id===key);
   if(b.dataset.day){day=b.dataset.day;draw();return;}
   if(k==='prev'||k==='next'){
    const target=new Date(month);target.setUTCMonth(target.getUTCMonth()+(k==='prev'?-1:1));if(target.getUTCFullYear()<2000||target.getUTCFullYear()>2099)return;
    month=day=target.toISOString().slice(0,10);draw();return;
   }
   if(k==='book'||k==='query')return booking();
   if(k==='compare'&&r)return openWait15('w'+key);
   if(k==='queue')return d.showWait14(key);
   if(k==='new')return focus&&day===focus.day?form14(focus,true):form14({...initial,day});
   if(k==='link'&&t)return form14(t,true);
   if(k==='edit'&&r)return form14(r);
   if((k==='result'||k==='remove')&&r)return confirm(r,k,k==='remove'?draw:()=>d.showWait14(key));
   if(k==='save'&&r?.state===1)return saveTicket(r,()=>d.showWait14(key));
   if(k==='alarm'&&t){trips13.sale(key);document.querySelector('#sale13')?.addEventListener('close',draw,{once:true});return;}
   if(k==='card'&&t){dismiss14();openHomeCard(key);}
   if(k==='plan'){
    if(day<offsetDate(0))return msg('请选择今天或之后的出发日期');
    dismiss14();trip={...trip,from:initial?.from||focus?.from||trip.from,to:initial?.to||focus?.to||trip.to,train:initial?.train||'',day,deadline:''};delete trip.serviceDate;question='';needsParse=false;invalidateDraft();go('plan');
   }
  };
  if(target)d.showWait14(target);else draw();
 }
 if(typeof window.addEventListener==='function'&&typeof document!=='undefined'){
  window.addEventListener('pageshow',refresh);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
 }
 return {open,alerts,summary,conflict,read,refresh,valid,linked,forTrip,prune,matching,cardTimes,ownerKey};
})();
function dismiss14(){for(const dialog of [...document.querySelectorAll('dialog[open]')].reverse())closeRailDialog(dialog);}
function openBuy14(id,initial,mode){purchase14.open(id,initial,mode);}
