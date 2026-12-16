const desk14=(()=>{
 const extra=[
 ['date','购票日历','openBuy14()'],['ticket','候补管理',"openBuy14(null,null,'wait')"],['fleet','车组重逢','openReunion14()'],
 ['compass','年度回放','openReplay14()'],['sparkle','智能补线','openGapAI14(question)'],['time','换乘记录','openSamples14()']];
 extra.push(['station','车站服务','openGuide14()'],['search','全局搜索','openRailLookup()'],['bell14','提醒中心','desk14.alerts()']);
 shortcuts09.push(...extra);
 const action=([icon,label,fn])=>`<button onclick="${esc(fn)}"><i>${railIcon(icon)}</i><span>${label}</span></button>`;
 function bar(){return `<section class="ticketDock14">${[extra[0],extra[1],['swap','换乘计时','openTransfer13()'],['style','全部服务','center13()']].map(action).join('')}</section>`;}
 function highlights(){
  const n=record.filter(t=>t.footprint&&t.day<=offsetDate(0)).length;
  return `<div class="spot14">
    <button class="tripArt14" onclick="openReplay14()"><small>TRAVEL　/　${offsetDate(0).slice(0,4)}</small><strong>足迹回放</strong><span>${n?'累计 '+n+' 段足迹':'点亮乘车轨迹'} ›</span>
    <svg viewBox="0 0 180 76" aria-hidden="true"><path fill="#226486" d="M0 53Q60 8 85 52Q121 17 142 32Q156 4 195 20V80H0Z"/><path fill="#154165" d="M0 58Q19 45 70 63L123 40L143 53L188 31V80H0Z"/><path d="M-4 59 Q26 47 56 58T120 46T182 26" stroke="#67f6ef" stroke-width="2.5" fill="none"/><g fill="#08374c" stroke="#a4fafa" stroke-width="2"><circle cx="56" cy="58" r="4"/><circle cx="120" cy="46" r="4"/><circle cx="151" cy="28" r="5" fill="#f7be69"/></g></svg></button>
    <button class="meetArt14" onclick="openReunion14()"><small>FLEET　/　LOG</small><strong>车组重逢</strong><span>识别编号与涂装 ›</span>
    <svg viewBox="0 0 180 76" aria-hidden="true"><defs><linearGradient id="body14" x1="0" y1="0" x2=".1" y2="1"><stop stop-color="#fff"/><stop offset=".57" stop-color="#e3eaff"/><stop offset="1" stop-color="#9092c4"/></linearGradient></defs>
    <path d="M10 74 186 39M92 76 190 54" stroke="#ab94ed" stroke-width="2"/><g transform="rotate(-10 120 35)"><path d="M31 48Q60 23 87 20L193 20V61H50Q28 61 31 48Z" fill="#272440"/><path d="M33 45Q67 17 97 17H195V53H46Q16 53 33 45Z" fill="url(#body14)"/><path d="M35 48Q60 41 86 39L195 39" stroke="#ec3651" stroke-width="3.5" fill="none"/><path d="M49 34Q72 20 84 22L91 29Z" fill="#222a4d"/><path d="M99 27H193V36H99Z" fill="#353465"/><path d="M109 27V36M127 27V36M145 27V36M163 27V36M181 27V36" stroke="#c8cdee" stroke-width="4"/></g></svg></button>
    <button class="aiArt14" onclick="openGapAI14(question)">${railIcon('sparkle')}<span><b>Kimi 补线旅行</b><small>寻找没坐过的区段与往返方案</small></span>${railIcon('angle')}</button>
    </div>`;
 }
 function clock(t,c,late=0){
  const from=Date.parse(t.day+'T'+c.dep+':00+08:00'),to=Date.parse(c.arrDay+'T'+c.arr+':00+08:00');
  if(!Number.isFinite(from)||trips13.closed(t))return '';
  const now=Date.now(),next=now<from?from:to+late*60000;
  if(!Number.isFinite(next)||next<=now)return '';
  return `<div class="count14" data-till="${next}"><small>${now<from?'距计划发车':late?'距预计到达':'距计划到达'}</small><strong>${remain(next)}</strong><span>${esc(trips13.status(t))}</span></div>`;
 }
 function remain(end){const n=Math.max(0,Math.ceil((end-Date.now())/1000));return [Math.floor(n/3600),Math.floor(n%3600/60),n%60].map(v=>String(v).padStart(2,'0')).join(':');}
 let timer=null;
 function tick(){
  clearTimeout(timer);timer=null;
  if(document.hidden||page!=='plan')return;
  const panel=document.querySelector('.count14[data-till]');
  if(!panel)return;
  const n=+panel.dataset.till;
  if(Date.now()>=n){const block=document.querySelector('#todayTrip');if(block&&!block.contains(document.activeElement))block.innerHTML=nextDepartureCard();}
  else panel.querySelector('strong').textContent=remain(n);
  timer=setTimeout(tick,1000-Date.now()%1000+30);
 }
 document.addEventListener('visibilitychange',()=>tick());
 window.addEventListener('load',tick);
 function alerts(){
  const waiting=purchase14.read().filter(t=>!t.state);
  const relevant=record.filter(t=>!trips13.closed(t)&&t.day>=offsetDate(0));
  const sale=relevant.map(t=>[t,trips13.saleRow(t)]).filter(([,v])=>v);
  const future=relevant.filter(t=>t.reminderLead||t.arrivalLead);
  const d=toolDialog08('提醒中心',`<section class="mod12"><article class="tile12"><small>本机日程　/　北京时间</small><h2>${waiting.length} 个候补　${sale.length} 个开售</h2>
  <p>${reminderBridge()?(RailAndroid.remindersAllowed()?'系统通知已允许，送达受省电策略影响。':'请允许系统通知并检查省电限制。'):'安卓安装版支持系统通知。'}</p><div class="grid08"><button onclick="openBuy14()">购票日历</button><button onclick="openBuy14(null,null,'wait')">查看候补</button></div></article>
  ${sale.map(([t,v])=>`<button onclick="trips13.sale(${t.id})">${esc(t.from)} · ${esc(v.day.slice(5))}　${esc(v.dep)} 起售</button>`).join('')}
  <h3>乘车提醒 · ${future.length}</h3>${future.map(t=>`<button data-go="${t.id}">${esc(t.day.slice(5))}　${esc(t.train||t.from)}　${[t.reminderLead?'出发':'',t.arrivalLead?'到站':''].filter(Boolean).join(' / ')} ›</button>`).join('')||'<small>在已保存的乘车卡中设置发车和到站提醒。</small>'}
  <div class="grid08"><button onclick="journey12.health()">通知与后台检测</button><button onclick="openData12()">时刻与变化</button></div></section>`,'notice14');
  for(const b of d.querySelectorAll('[data-go]'))b.onclick=()=>{dismiss14();openHomeCard(+b.dataset.go);};
 }
 return {extra,bar,highlights,clock,tick,alerts,remain};
})();
railIcons.bell14='<path d="M5 10a7 7 0 0 1 14 0v3l2 4H3l2-4zm5 10q2 2 4 0"/>';
