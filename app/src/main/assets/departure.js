const favoriteStorage='tc-favorites-v1';
let favoriteRoutes=[],chosenTodayId=null,manageFavorites=false;
function favoriteIndex(from,to){return favoriteRoutes.findIndex(r=>stationName(r.from)===stationName(from)&&stationName(r.to)===stationName(to));}
function favoriteCardButton(t){
 if(!t?.from||!t.to)return '';
 const on=favoriteIndex(t.from,t.to)>=0;
 return '<button type="button" class="favToggle" data-from="'+esc(t.from)+'" data-to="'+esc(t.to)+'" aria-pressed="'+on+'" onclick="toggleFavoriteRoute(this.dataset.from,this.dataset.to)">'+(on?'★ 已收藏':'☆ 收藏路线')+'</button>';
}
function toggleFavoriteRoute(from,to){
 try{({from,to}=backupRoute({from,to}));}
 catch{msg('请核对收藏的起终点');return;}
 if(!canWriteRailList('favorites'))return;
 const i=favoriteIndex(from,to),next=i<0?[...favoriteRoutes,{from,to}]:favoriteRoutes.filter((_,j)=>i!==j);
 try{checkBackupPrivacy(next);}catch{msg('收藏内容中可能含有密钥，请移除后再保存');return;}
 try{localStorage.setItem(favoriteStorage,JSON.stringify(next));}catch{msg('本机空间不可用，收藏未保存');return;}
 favoriteRoutes=next;
 if(typeof panels13==='object')panels13.sync(record);
 rememberRailWrite('favorites',next);
 // Refresh only the controls so an open carriage or seat editor keeps its input.
 for(const btn of document.querySelectorAll('.favToggle')){const on=favoriteIndex(btn.dataset.from,btn.dataset.to)>=0;btn.setAttribute('aria-pressed',String(on));btn.textContent=on?'★ 已收藏':'☆ 收藏路线';}
 if(!next.length)manageFavorites=false;
 const list=document.querySelector('#favList');if(list)list.innerHTML=favoriteList();
 msg(i<0?'已收藏这条路线':'已移除收藏');
}
function favoriteList(){
 if(!favoriteRoutes.length)return '';

 const action=favoriteRoutes.length?'<button class="manageFav" onclick="manageFavorites=!manageFavorites;document.querySelector(\'#favList\').innerHTML=favoriteList()">'+(manageFavorites?'完成':'管理')+'</button>':'';
 return '<div class="favHead"><h2>常用路线</h2>'+action+'</div>'+
 '<div class="favRows">'+favoriteRoutes.map((r,i)=>'<div class="favRow"><button class="favRoute" onclick="selectFavorite('+i+')"><b>'+esc(r.from)+'</b><i>→</i><b>'+esc(r.to)+'</b><span>选日期 ›</span></button>'+(manageFavorites?'<button class="favRemove" onclick="toggleFavoriteRoute(favoriteRoutes['+i+'].from,favoriteRoutes['+i+'].to)">移除</button>':'')+'</div>').join('')+'</div>';
}
function selectFavorite(i){const r=favoriteRoutes[i];if(r)routeDateDialog(r.from,r.to,offsetDate(0),'常用路线');}
function returnTrip(id){
 const t=record.find(t=>t.id===id);if(!t)return;
 const arrival=daybookDefaults(t).arrDay||t.day,today=offsetDate(0);
 routeDateDialog(t.to,t.from,arrival>today?arrival:today,'规划返程');
}
function favoriteQuickDates(today=offsetDate(0)){
 const base=new Date(today+'T00:00:00Z'),untilFriday=(5-base.getUTCDay()+7)%7;
 const friday=untilFriday<=1?untilFriday+7:untilFriday;
 return [[0,'今天'],[1,'明天'],[friday,untilFriday<=1?'下周五':'周五']].map(([n,label])=>{
  const date=new Date(base.getTime()+n*86400000).toISOString().slice(0,10);
  return {date,label,short:Number(date.slice(5,7))+'月'+Number(date.slice(8))+'日'};
 });
}
function routeDateDialog(from,to,initialDay,title){
 const d=document.createElement('dialog');d.className='routeDialog';d.setAttribute('aria-label',title);
 const shortcuts=title==='常用路线'?'<div class="quickDays">'+favoriteQuickDates().map(v=>'<button type="button" data-day="'+v.date+'"><b>'+v.label+'</b><span>'+v.short+'</span></button>').join('')+'</div>':'';
 d.innerHTML='<form><div class="row"><h2>'+esc(title)+'</h2><button type="button" class="closeDate" aria-label="关闭">×</button></div><div class="returnPair"><strong>'+esc(from)+'</strong><span>→</span><strong>'+esc(to)+'</strong></div>'+shortcuts+'<label>'+(shortcuts?'自选日期':'出行日期')+'<input name="day" type="date" required min="'+offsetDate(0)+'" value="'+esc(initialDay)+'"></label><p class="routeDateInfo"></p><button class="primary wide" type="submit">按此日期查车</button></form>';
 const form=d.querySelector('form'),day=form.elements.day;
 function update(){const count=serviceEvidence({from,to,day:day.value}).confirmed.length;d.querySelector('.routeDateInfo').textContent=!day.value?'请选择出行日期':count?'已收录该日该方向 '+count+' 趟车':'该日尚无本机核实时刻，可前往 12306 核对。';}
 function search(chosen){
  if(!chosen||chosen<offsetDate(0)||connectionMinute(chosen,'00:00')===null){
   d.querySelector('.routeDateInfo').textContent='请选择今天或之后的有效日期。';return;
  }
  d.close();trip={from,to,day:chosen,deadline:'',train:''};question='';needsParse=false;invalidateDraft();confirmed=true;savedMapOrigin=null;go('plan');document.querySelector('#serviceCompare')?.scrollIntoView({block:'start'});
 }
 day.oninput=update;update();d.querySelector('.closeDate').onclick=()=>d.close();
 for(const button of d.querySelectorAll('[data-day]'))button.onclick=()=>search(button.dataset.day);
 form.onsubmit=e=>{e.preventDefault();search(day.value);};
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.appendChild(d);d.showModal();
}
function displayStation(s){return String(s||'').replace(/站$/,'')+'站';}
function nextDepartureCard(data){
 if(!record.length)return '';
 const {items,selected,today,now}=data||currentJourneys();
 if(!selected)return '';
 const {t,card}=selected;
 const eta=selected.late?new Date(selected.eta*60000).toISOString():'';
 const arrival=eta?eta.slice(11,16):card.arr;
 const caption=eta?(eta.startsWith(today)?'':eta.slice(5,10)+' ')+'预计到达':'计划到达';
 const choices=items.length>1?`<select aria-label="选择今日行程" onchange="chosenTodayId=Number(this.value);document.querySelector('#todayTrip').innerHTML=nextDepartureCard();desk14.tick()">
   ${items.map(item=>`<option value="${Number(item.t.id)}" ${item===selected?'selected':''}>${item.t.day===today?'':esc(item.t.day.slice(5))+' '}${esc(item.card.dep||'时间待填')} · ${esc(item.t.from)} → ${esc(item.t.to)}</option>`).join('')}</select>`:'';
 return `<div class="todayTicket" data-minute="${now}" data-phase="${selected.phase}" data-today-id="${Number(t.id)}">
   ${nova17.top(t,selected,today)}
   ${choices}
   ${typeof ride15==='object'&&selected.phase==='travel'?ride15.compact(t,card):''}
   <div class="todayLead"><div><small>${selected.phase==='travel'?'到达站':'出发站'}</small><strong>${esc(displayStation(selected.phase==='travel'?t.to:t.from))}</strong></div>
   <div><small>${selected.phase==='travel'?caption:'发车时间'}</small><strong>${esc((selected.phase==='travel'?arrival:card.dep)||'待填写')}</strong></div></div>
   <p>${selected.phase==='travel'?'从 '+esc(displayStation(t.from))+' 出发':'开往 '+esc(displayStation(t.to))}</p>
   ${typeof desk14==='object'?desk14.clock(t,card,selected.late):''}
   ${eta?'<p>已登记晚点 '+selected.late+' 分钟 · 原计划 '+esc(card.arrDay.slice(5)+' '+card.arr)+' 到。保留原提醒，可追加预计到站提醒。</p>':journeyClock(t,card,now)}
   ${typeof trips13==='object'?trips13.scene(t,card,now):typeof todayBar09==='function'?todayBar09(t,card):''}
   ${typeof copilot16==="object"&&selected.phase==="upcoming"?copilot16.ticketHint():""}<div class="todayBottom"><span>车厢 <b>${esc(card.carriage||'—')}</b>　座位 <b>${esc(card.seat||'—')}</b></span>
   <button onclick="openHomeCard(${Number(t.id)})">打开乘车卡 ›</button></div>${nova17.now(t,selected)}</div>`;
}
function openHomeCard(id){go('trips');document.getElementById('trip-card-'+id)?.scrollIntoView({block:'start'});}
function departureHome(){return railHome();}

// Refresh the date-sensitive home card after midnight or when returning to the app.
let lastHomepageDay='';
function refreshCalendarDay(){
 const day=offsetDate(0);
 if(lastHomepageDay && day!==lastHomepageDay){
  chosenTodayId=null;
  if(trip.day && trip.day<day){
   trip.day=day;
   if(trip.serviceDate){trip.train='';delete trip.serviceDate;}
   invalidateDraft();
   if(page==='plan'){
    const input=document.querySelector('#day'),intent=document.querySelector('#intentTrain');
    if(input)input.value=trip.day;
    if(intent)intent.value=trip.train||'';
    const coverage=document.querySelector('#dateCoverage');
    if(coverage)coverage.innerHTML=dateEvidenceStatus();
    refreshPlanActions();
    msg('已跨日，请重新确认出发日期');
   }
  }
  const dialog=document.querySelector('.routeDialog[open]');
  if(dialog){
   dialog.close();
   msg('已跨日，请重新打开日期选择');
  }
  if(page!=='plan'){lastHomepageDay=day;return;}
  const block=document.querySelector('#todayTrip'),stamp=document.querySelector('.departureTitle span');
  if(block){
   block.innerHTML=nextDepartureCard();
   if(typeof desk14==='object')desk14.tick();
   document.querySelector('.homeScreen')?.classList.toggle('has-ticket',Boolean(block.firstElementChild));
  }
  if(stamp)stamp.textContent=formatHeroDate(day);
  if(typeof dataBadge12==='function'){
    const badge=document.querySelector('[data-badge12]');
    if(badge)badge.outerHTML=dataBadge12();
  }
  refreshHubTitle();
  const strip=document.getElementById('dateStrip');
  if(strip)strip.innerHTML=railDateStrip();
  const date=document.querySelector('#day');if(date)date.min=day;
 }
 lastHomepageDay=day;
}
let railClockTimer;
function startRailCalendar(){
 clearTimeout(railClockTimer);
 if(document.hidden)return;
 refreshCalendarDay();
 refreshJourneyClocks();
 railClockTimer=setTimeout(startRailCalendar,60000-Date.now()%60000+50);
}
document.addEventListener('visibilitychange',startRailCalendar);
