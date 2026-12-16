// 星河领航 · 车票、站间计划和今日操作
const nova17=(()=>{
 const orbit=()=>'<svg class="orbit17" viewBox="0 0 393 220" preserveAspectRatio="none" aria-hidden="true"><path d="M4 200Q172 207 378 52M-20 203Q154 213 460 34"/><path d="M225 72l20-7 23 2 29-17 41 15" stroke-dasharray="3 3"/><g>'+[[225,72],[245,65],[268,67],[297,50],[338,65]].map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i%2?2:1)+'"/>').join('')+'</g></svg>';
 const get=id=>record.find(t=>t.id===Number(id));
 const privacy=()=>pref09('tc-mask17',false)===true;
 function toggle(b){
   const hidden=!document.body.classList.contains('mask17');
   document.body.classList.toggle('mask17',hidden);
   try{localStorage.setItem('tc-mask17',JSON.stringify(hidden));}catch{msg('仅在本次打开有效');}
   for(const el of document.querySelectorAll('[data-hide17]')){el.setAttribute('aria-pressed',String(hidden));el.textContent=hidden?'显示座席':'隐藏座席';}
 }
 document.body.classList.toggle('mask17',privacy());
 const mask=()=>'<button data-hide17 type="button" onclick="nova17.toggle(this)" aria-pressed="'+document.body.classList.contains('mask17')+'">'+(document.body.classList.contains('mask17')?'显示座席':'隐藏座席')+'</button>';
 const item=(fn,n,icon='')=>'<button type="button" onclick="'+fn+'">'+(icon?railIcon(icon):'')+n+'</button>';
 function top(t,s,today){
   const name={travel:'乘车途中',finished:'到达后',upcoming:'准备出发',departed:'已过发车时间'}[s.phase]||'待核对';
   return '<div class="todayTop"><b>'+esc(t.train||'待选车次')+'　·　'+name+'</b>'+(today!==t.day?'<span>跨日乘车 · '+esc(t.day.slice(5))+' 发</span>':'')+mask()+'</div>';
 }
 function now(t,s){
   const id=Number(t.id);
   const active=s.phase==='travel',arrived=s.phase==='finished';
   return '<div class="now17">'+(arrived?item('openKit13('+id+')','到站交通','metro')+item('explorer17.diary(nova17.get('+id+'))','车窗日记','window'):
   item('travel18.open('+id+')','出发管家','compass')+item('reliable17.live('+id+')','锁屏行程','bell14')+(active?item('explorer17.diary(nova17.get('+id+'))','写日记','window'):item('travel18.transfer('+id+')','换乘余量','swap')))+'</div>';
 }
 function board(){
   return '<section class="novaBoard17"><div><h3>旅行工具</h3>'+item('planning17.guide()','旅行顾问 ›')+'</div><section>'+[['swap','双车地图','explorer17.compare()'],['camera','今昔对照','explorer17.thenNow()'],['window','车窗日记','explorer17.diary()'],['range','探索任务','explorer17.missions()'],['compass','异常监测','reliable17.open()'],['station','换乘引导','reliable17.steps()'],['date','通勤管理','planning17.commute()'],['fleet','三维车库','openGarage16()']].map(([i,n,f])=>item(f,n,i)).join('')+'</section></section>';
 }
 function ticket(t,c){
   const id=Number(t.id),v=reliable17.info(t,c);
   return '<div class="strip17">'+item('nova17.flip('+id+')','翻面看经停','swap')+mask()+'</div>'+
    (v.late?'<p class="eta17">登记晚点 '+v.late+' 分钟 · 预计 '+esc(v.day.slice(5)+' '+v.time)+' 到</p>':v.stale?'<p class="eta17">晚点记录已过期，请重新核对</p>':'')+
    '<div class="pair18">'+item('light18.cabin('+id+')','随行菜单','bag')+item('planner18.watch(nova17.get('+id+'))','订阅车次','bell14')+'</div><details class="tools17"><summary>行程工具</summary><section class="grid08">'+(trips13.closed(t)?'':item('reliable17.open('+id+')','异常监测')+item('reliable17.steps('+id+')','换乘引导')+item('reliable17.live('+id+')','锁屏行程')+item('planning17.change('+id+')','改签决策'))+item('planning17.commute('+id+')','通勤管理')+item('explorer17.diary(nova17.get('+id+'))','车窗日记')+'</section></details>';
 }
 function segments(t,code=''){
   const {names,byName,origin,days}=planner11.lookupIndex14();
   const n=Date.parse(t.day)/86400000-origin,a=rail10.normalize(t.from),b=rail10.normalize(t.to);
   const rows=byName.get(a)||[],out=[];
   for(let k=0;k<rows.length;k+=2){
     const train=rows[k],i=rows[k+1],shift=Math.floor(train[i+2]/1440);
     if(code&&code!==train[0]||!days[train[2]].has(n-shift))continue;
     for(let j=i+3;j<train.length;j+=3){
       if(names[train[j]]===b){out.push({train,i,j,shift,names});break;}
     }
   }
   return out;
 }
 const clock=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
 function flip(id){
   const t=get(id);if(!t)return;
   const c=daybookDefaults(t),time=journeyMinute();
   const day=Date.parse(t.day)/86400000;
   const path=t.train&&segments(t,t.train).find(({train:r,i,j,shift})=>clock(r[i+2])===c.dep&&clock(r[j+1])===c.arr&&day+Math.floor(r[j+1]/1440)-shift===Date.parse(c.arrDay)/86400000);
   let rows='';
   if(path){
     const {train:r,i,j,names,shift}=path;
     for(let k=i;k<=j;k+=3){
       const d=Math.floor(r[k+(k===i?2:1)]/1440)-shift;
       const dt=(day-shift)*1440+r[k+(k===j?1:2)];
       rows+='<li class="'+(dt<=time?'passed17':'')+'"><b>'+esc(names[r[k]])+'</b><span>'+(d?'+'+d+'天 ':'')+(k===i?'':clock(r[k+1])+' 到 ')+(k===j?'':clock(r[k+2])+' 开')+'</span></li>';
     }
   }
   const d=toolDialog08('乘车卡背面','<article class="reverse17"><small>'+esc(t.day)+'　/　计划经停</small><h2>'+esc(t.train||'待选车次')+'</h2><h3>'+esc(t.from)+' → '+esc(t.to)+'</h3>'+(rows?'<ol>'+rows+'</ol><p>中国铁路 GTFS · '+esc(national10.info.version)+' 版。亮色表示已过计划时刻，实际以车内广播为准。</p>':'<p>本机没有与所选日期、车次和发到时间一致的经停资料。请核对实际车票。</p>')+'<button class="wide" data-front17>翻回正面</button></article>','ticket17');
   d.querySelector('[data-front17]').onclick=()=>closeRailDialog(d);
 }
 function coverage(){
   const base=trip.day&&Number.isFinite(Date.parse(trip.day))?trip.day:offsetDate(0);
   const from=trip.from||'',to=trip.to||'';
   const rows=Array.from({length:14},(_,i)=>{
     const day=new Date(Date.parse(base)+86400000*i).toISOString().slice(0,10);
     const n=national10.count(day),nSeg=from&&to?segments({day,from,to}).length:0;
     return {day,n,nSeg};
   });
   const peak=Math.max(1,...rows.map(x=>x.nSeg));
   const d=toolDialog08('区间资料覆盖','<section class="audit17"><small>中国铁路 GTFS　/　'+esc(national10.info.version)+' 版</small><h2>'+esc(from||'待选')+' → '+esc(to||'待选')+'</h2><p>首页 GTFS 为第三方计划数，12306 为已收录的当日站间记录数。两份资料独立统计，不代表余票。下表按上车日统计直达计划，含跨日车次。全国按始发日统计。计划缺失不能判定停运。</p><div class="line17"><b>上车日</b><b>区间计划</b><b>全国始发</b></div>'+rows.map(r=>'<button class="line17" data-day17="'+r.day+'"><span>'+r.day.slice(5)+'</span><b style="--ratio:'+Math.round(100*r.nSeg/peak)+'%">'+(r.nSeg?r.nSeg+' 趟':'未收录')+'</b><span>'+(r.n?r.n.toLocaleString('zh-CN')+(r.day>national10.info.denseLast?' · 少':''):'缺资料')+'</span></button>').join('')+'<p>点日期查全国计划。停运、售票与余票请查铁路 12306。</p><div class="grid08">'+item('light18.audit()','常用区间覆盖')+item('openSchedule11()','时刻更新')+item('booking()','铁路 12306 ↗')+'</div></section>','scope17');
   d.querySelectorAll('[data-day17]').forEach(b=>b.onclick=()=>{
     closeRailDialog(d);if(!from||!to){msg('请先填写出发站和到达站');return;}
     openPlanner11('direct',false,{day:b.dataset.day17,from,to});
   });
 }
 function coverageText(t,ev){
   const n=segments(t).length,k=new Set(ev.confirmed.map(c=>c.code)).size;
   return '<button type="button" class="auditBtn17" onclick="nova17.coverage()"><i aria-hidden="true"></i>'+(n?'GTFS '+n:'计划缺失')+(k?' · 12306 '+k+' 趟':' · 待核对')+' ›</button>';
 }
 return {orbit,board,ticket,get,mask,toggle,top,now,flip,coverage,segments,coverageText};
})();
