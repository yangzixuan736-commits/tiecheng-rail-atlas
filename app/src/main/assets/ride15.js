// Match only a saved leg's endpoints and actual travel date. GPS never drives a timetable.
const ride15=(()=>{
 const time=(d,h)=>d&&h?Date.parse(d+'T'+h+':00+08:00'):NaN;
 const clock=ms=>new Date(ms+28800000).toISOString().slice(11,16);
 const source=t=>typeof trips13!=='object'||!trips13.closed(t);
 function leg(t,c){
  const a=time(t.day,c.dep),b=time(c.arrDay,c.arr);
  let stops=[],kind='乘车卡';
  if(b>a&&t.train){
   stops=legStops08(t,c);
   if(stops.length)kind='12306 时刻记录';
   else{stops=tripStops11(t,c);if(stops.length)kind='GTFS 计划';}
  }
  const list=stops.slice(1).map((s,i)=>({name:s.name,at:time(s.arrDay||t.day,s.arr),leave:time(s.depDay||t.day,s.dep),last:i===stops.length-2})).filter(p=>p.at>a&&p.at<=b);
  if(!list.length&&b>a)list.push({at:b,name:t.to,last:true});
  return {a,b,kind,list};
 }
 function state(l,now=Date.now()){
  const {a,b,list}=l;
  if(!(b>a))return {pct:0,next:null,before:false,after:false,dwell:false,target:null,incomplete:true};
  const next=list.find(p=>p.at>=now||p.leave>now);
  const before=now<a,after=now>=b,dwell=next&&now>next.at;
  const pct=b>a?Math.max(0,Math.min(100,(now-a)*100/(b-a))):0;
  return {next,before,after,pct,dwell,target:after?null:before?a:next?(dwell?next.leave:next.at):b};
 }
 function compact(t,c){
  return `<button class="rideLive15" onclick="openRide15(${Number(t.id)})">${railIcon('range')}<span>乘车中心<small>下一站 · 速度 · 提醒</small></span>${railIcon('angle')}</button>`;
 }
 function gauge(){
  return `<article class="dial13 speed15"><div class="reading15"><svg aria-hidden="true" viewBox="-120 -114 240 207">
   <defs><linearGradient id="arc15"><stop stop-color="#678dff"/><stop offset=".58" stop-color="#44f6ee"/><stop offset="1" stop-color="#f5c66b"/></linearGradient></defs>
   <path d="M-68 68 A96 96 0 1 1 68 68" fill="none" stroke="#1f4965" stroke-width="5" stroke-linecap="round"/>
   <path class="power15" d="M-68 68 A96 96 0 1 1 68 68" pathLength="100" fill="none" stroke="url(#arc15)" stroke-dasharray="0 100" stroke-width="5" stroke-linecap="round"/>
   ${Array.from({length:61},(_,i)=>`<path transform="rotate(${i*4.5-135})" stroke="${i%5?'#50859d':'#adfaff'}" stroke-width="${i%5?1:2}" d="M0 -88v${i%5?4:8}"/>`).join('')}
   <path class="needle16" style="display:none" d="M-4 -103 L0 -76 L4 -103 Z" fill="#fc995b"/><g fill="#b9dfee" font-size="10" text-anchor="middle"><text x="-48" y="54">0</text><text x="0" y="-61">225</text><text x="48" y="54">450</text></g></svg>
   <div><strong>—</strong><span>km/h</span></div><small role="status">定位未开启</small></div><section class="nums13"></section></article>`;
 }
 function coach(t,c,l){
  if(!t)return `<div class="notrip15"><small>独立测量 · 未选择乘车卡</small><p>开启定位查看速度。选取行程后，可查看下一站与换乘时间。</p></div>`;
  const id=+t.id;
  return `<div class="coach15">
   <div class="railhead15"><b>${esc(t.train||'乘车卡')}</b><small>${t.day}　·　${esc(l.kind)}</small></div>
   <div class="railpair15"><strong>${esc(t.from)}</strong><i>→</i><strong>${esc(t.to)}</strong></div>
   <div class="railpath15"><i></i></div><div class="along15"><small>${esc(c.dep||'待填')}</small><small>${esc((c.arrDay&&c.arrDay!==t.day?c.arrDay.slice(5)+' ':'')+(c.arr||'待填'))}</small></div>
   <div class="next15"></div>
   <div class="along15 privateSeat17"><span>车厢　<b>${esc(c.carriage||'—')}</b></span><span>座位　<b>${esc(c.seat||'—')}</b></span></div>
   <small data-basis17>按计划估算 · 未接入实时调度</small></div>
   <section class="rideTools15"><button onclick="reliable17.open(${id})">异常监测</button><button onclick="reliable17.live(${id})">锁屏行程</button><button onclick="openTransfer13(${id})">换乘计时</button><button onclick="openViews09(${id})">沿途风景</button><button onclick="ride15.pack(${id})">下车提醒</button><button onclick="openTimeline15(${id})">时间轴</button></section>`;
 }
 function refresh(panel,t,c,l){
  if(!panel.isConnected||!t)return;
  const {eta,late,day,time,stale}=reliable17.info(t,c);
  const basis=panel.querySelector('[data-basis17]');
  if(basis)basis.textContent=late?'已计入晚点 '+late+' 分钟 · 估计 '+(day===t.day?'':day.slice(5)+' ')+time+' 到达，途中站时刻待核对':stale?'核对记录已过期，按计划估算':'按计划估算 · 未接入实时调度';
  if(late)l={...l,b:eta,list:[{name:t.to,last:true,at:eta}]};
  const {before,after,pct,dwell,next,target,incomplete}=state(l);
  const title=incomplete?'目的地 · 时刻待补':before?'距计划发车':after?(late?'预计已到达':'计划已到达'):dwell?'计划停站':next?.last?'目的地':'下一停靠站';
  const name=before?t.from:after?t.to:next?.name||t.to;
  const remaining=target&&Number.isFinite(target)?desk14.remain(target):'—';
  panel.querySelector('.railpath15 i').style.width=pct+'%';
  const el=panel.querySelector('.next15');
  el.innerHTML=`<div><small>${title}</small><b>${esc(name)}</b></div><div><small>${target?(late&&!before?'预计 ':dwell?'计划开车 ':'计划 ')+clock(target):after?'核对实际到达':'请补全时刻'}</small><b>${remaining}</b></div>`;
  const near=!incomplete&&!after&&!before&&l.b>Date.now()&&l.b-Date.now()<=900000;
  panel.classList.toggle('near15',!!near);
  if(near&&!el.parentNode.querySelector('.bag15'))el.insertAdjacentHTML('afterend','<div class="bag15">即将到站 · 检查行李架、座椅袋与充电器</div>');
  if(!near)el.parentNode.querySelector('.bag15')?.remove();
 }
 function pack(id){
  const t=record.find(r=>r.id===id);
  if(!t)return msg('请先保存行程');
  const d=toolDialog08('下车前检查',`<section class="mod12"><article class="tile12"><small>${esc(t.train||t.day)}</small><h2>${esc(displayStation(t.to))}</h2><p>保留计划提醒，可在正晚点页另行追加预计到站提醒。</p>${arrivalControls08(t)}</article>
  <div class="tile12 check15">${['证件、手机和钱包','行李架及大件行李处','耳机、充电线与充电宝','座椅后袋、挂钩与座位下方','随身衣物和雨伞'].map(v=>`<label><input type="checkbox"><span>${v}</span></label>`).join('')}</div>
  <button class="primary">完成检查</button></section>`,'pack15');
  d.querySelector('.primary').onclick=()=>{if(d.querySelector('input:not(:checked)'))return msg('请核对剩余物品');closeRailDialog(d);msg('检查完成，旅途愉快');};
 }
 function open(id){
  const rows=record.filter(source);
  const t=rows.find(r=>r.id===id)||currentJourneys().selected?.t;
  if(t&&source(t))return gps13.open(t.id);
  if(!rows.length)return gps13.open(0);
  const d=toolDialog08('选择乘车行程',`<section class="mod12"><button data-i="">仅开启速度仪表</button>${rows.slice().sort((a,b)=>a.day.localeCompare(b.day)).map(r=>`<button data-i="${+r.id}">${esc(r.day+'　'+(r.train||'行程')+'　'+r.from+' → '+r.to)}</button>`).join('')}</section>`,'rideChoose15');
  d.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{closeRailDialog(d);gps13.open(+b.dataset.i);});
 }
 return {open,gauge,coach,leg,refresh,state,compact,pack};
})();
function openRide15(id){ride15.open(id);}
