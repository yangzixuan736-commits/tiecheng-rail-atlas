// Utilities for Beijing-time passenger journeys. No GPS or background uploads.
function stationWarning11(value){
 const n=rail10.normalize(value||''),c=rail10.city(n);
 if(!n)return '';
 const stations=rail10.names(c).filter(s=>s!==n&&national10.telecodes[s]);
 if(!stations.length)return '';
 return `<div class="warn11"><b>核对站名 · ${esc(n)}站</b><small>${esc(c)}还有${stations.slice(0,3).map(s=>esc(s)+'站').join('、')}等，请看准票面全名。</small></div>`;
}
function source11(t,c){
 const quote=t.train&&rail10.route(t.day,rail10.normalize(t.from),rail10.normalize(t.to)).find(r=>r.code===t.train&&r.dep===c.dep&&r.arr===c.arr&&c.arrDay===t.day);
 if(quote)return '12306 区段匹配 · '+esc(quote.asOf)+' 查价';
 if(c.verified&&c.arrVerified)return '12306 时刻 · '+esc(t.day)+' 乘车日 · 查询时间未记录';
 return c.dep?'本机乘车卡 · 未自动核验，请对照票面':'待补充乘车时间';
}
function leaveBy11(day,time,mins){
 if(serviceMinutes(time)==null||!/^\d{4}-\d\d-\d\d$/.test(day)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day||
   !mins.every(m=>Number.isInteger(m)&&m>=0&&m<=1440))return null;
 const total=mins.reduce((a,b)=>a+b,0);
 return {total,when:new Date(Date.parse(day)+(serviceMinutes(time)-total)*60000).toISOString().slice(0,16).replace('T',' ')};
}
function openLeave11(id){
 const t=record.find(r=>r.id===id)||trip,c=daybookDefaults(t);
 const d=toolDialog08('最晚出门时间',`<h3>${esc(t.from)} → ${esc(t.to)}</h3>
  <form class="grid08"><label>乘车日<input name="day" type="date" required value="${esc(t.day)}"></label>
  <label>发车时刻<input name="time" type="time" required value="${esc(c.dep)}"></label>
  <label>车站规模<select name="size"><option value="10">常规站 · 10 分钟</option><option value="20" ${['北京南','上海虹桥','广州南','南京南','杭州东','深圳北','北京西','西安北','重庆北'].includes(rail10.normalize(t.from))?'selected':''}>大型站 · 20 分钟</option><option value="30">特大站 · 30 分钟</option></select></label>
  <label>入口步行距离（米）<input name="distance" type="number" required min="0" max="10000" value="300"></label>
  ${[['路上',45],['安检',15],['候车与检票',15],['机动预留',10]].map(([n,v],i)=>'<label>'+n+'（分钟）<input name="m'+i+'" type="number" required min="0" max="1440" value="'+v+'"></label>').join('')}</form>
  <section aria-live="polite" class="notice11"></section>${stationWarning11(t.from)}
  <p class="help">按每分钟步行 60 米估算，站内时间是可选的经验预留，非车站规定。请把步行、堵车和提前停止检票的时间算在内。</p>
  <button class="wide" onclick="openInside08(this.dataset.place)" data-place="${esc(t.from)}">核对进站指引</button>${stationAccess(t.from)}`,'leave11');
 const f=d.querySelector('form'),out=d.querySelector('section');
 function update(){
   const mins=[0,1,2,3].map(i=>f.elements['m'+i].valueAsNumber);
   mins.push(Number(f.elements.size.value),Math.ceil(f.elements.distance.valueAsNumber/60));
   const station=leaveBy11(f.elements.day.value,f.elements.time.value,mins.slice(1));
   const result=f.checkValidity()?leaveBy11(f.elements.day.value,f.elements.time.value,mins):null;
   out.innerHTML=result?`<small>最晚出门 · 共预留 ${result.total} 分钟</small><strong>${result.when}</strong><small>建议 ${station.when} 前抵达站区，提前 ${station.total} 分钟</small>${result.when<=railCalendar().toISOString().slice(0,16).replace('T',' ')?'预留时间已到，请重新核对。':''}`:'请填写日期、发车时间和各项分钟数。';
 }
 f.oninput=update;f.onsubmit=e=>e.preventDefault();update();
}
function openPickup11(){
 const d=toolDialog08('接站模式',`<form><div class="grid08"><label>始发日期<input name="day" type="date" value="${esc(trip.day||offsetDate(0))}" required></label>
 <label>车次<input name="code" value="${esc(trip.train||'G1')}" maxlength="6" required autocomplete="off"></label></div>
 <button class="primary wide">查询接站时间</button></form><div class="pickup11"></div>`,'pickup11');
 const f=d.querySelector('form'),box=d.querySelector('.pickup11');
 const clear=()=>box.replaceChildren();
 function show(){
   clear();
   const day=f.elements.day.value,code=f.elements.code.value.trim().toUpperCase();
   if(!day||!/^[A-Z]?\d{1,5}$/.test(code)){box.textContent='请填写列车始发日期和有效车次。';return;}
   const checked=withUpdates08(window.RAIL_SERVICES).find(t=>t.date===day&&t.code===code);
   const train=checked||planner11.train(day,code);
   if(!train){box.innerHTML='<p>该始发日暂未收录。请核对跨夜列车的始发日期。</p><button class="wide" onclick="booking()">去 12306 查询</button>';return;}
   const stops=train.stops.slice(1).filter(t=>t.arr);
   box.innerHTML=`<label>选择接站车站<select>${stops.map((s,i)=>'<option value="'+i+'">'+esc(s.name)+' · '+esc(s.arr)+'</option>').join('')}</select></label><div class="pickCard11"></div>`;
   const select=box.querySelector('select'),card=box.querySelector('.pickCard11');
   select.value=stops.length-1;
   function draw(){
     const v=stops[+select.value],n=v.name,arrDay=v.arrDay||day,p=stationBook[stationIndex.get(n)];
     const ctx={from:train.stops[0].name,to:n,day,train:code,card:{dep:train.stops[0].dep,arr:v.arr,arrDay}};
     card.innerHTML=`<section class="notice11"><small>${esc(code)} · ${esc(arrDay)}${day!==arrDay?' · 跨日到达':''}</small>
       <strong>${esc(n)}站</strong><strong>${esc(v.arr)}</strong>计划到达</section>
       ${stationWarning11(n)}
       <p>${checked?sourceLink(train.url,'12306 已查询时刻 · '+day):sourceLink(national10.info.url,'GTFS 计划 · '+national10.info.version)+' · 未向 12306 核实'}。不含实时晚点，请以车站公告为准。</p>
       <div class="grid08"><button data-go>车站接驳</button><button data-weather>天气风险</button></div>
       <button class="wide" data-meet>制作接站会合卡</button>
       <p>${sourceLink(amapSearch(n+'站',p?.[1]||''),'高德地图找车站')}</p>`;
     card.querySelector('[data-go]').onclick=()=>{if(p){closeRailDialog(d);openStationHub(n);}else msg('此站暂缺接驳资料，可用下方高德地图查询');};
     card.querySelector('[data-weather]').onclick=()=>openWeather08(ctx);
     card.querySelector('[data-meet]').onclick=()=>openMeet15(n,code,arrDay,v.arr);
   }
   select.onchange=draw;draw();
 }
 f.oninput=clear;f.onsubmit=e=>{e.preventDefault();show();};show();
}
function wxRisk11(code,low,high,wind){
 const result=[];
 if(Number.isFinite(wind)&&wind>=62)result.push('大风，预计最高风速 '+Math.round(wind)+' km/h');
 if([65,82].includes(code))result.push('强降雨');
 if([66,67,56,57].includes(code))result.push('冻雨或冻毛毛雨');
 if([75,86].includes(code))result.push('强降雪');
 if([45,48].includes(code))result.push('低能见度');
 if([95,96,99].includes(code))result.push('雷暴');
 if(Number.isFinite(low)&&low<=-10)result.push('严寒');
 if(Number.isFinite(high)&&high>=35)result.push('高温');
 return result.join('、');
}
function tripStops11(t,card){
 if(!t.train)return [];
 for(let k=0;k<=3;k++){
   const day=new Date(Date.parse(t.day)-k*86400000).toISOString().slice(0,10);
   const train=planner11.train(day,t.train);if(!train)continue;
   const a=train.stops.findIndex(s=>s.name===rail10.normalize(t.from)&&s.depDay===t.day&&(!card.dep||s.dep===card.dep));
   const b=train.stops.findIndex((s,i)=>i>a&&s.name===rail10.normalize(t.to)&&(!card.arr||s.arr===card.arr&&s.arrDay===card.arrDay));
   if(a>=0&&b>a)return train.stops.slice(a,b+1);
 }
 return [];
}
function quickLaunch11(){
 return `<section class="panel11"><div class="head11"><h2>行程工具</h2><button onclick="openSchedule11()">时刻更新 ${railIcon('angle')}</button></div>
 <div class="panelGrid11">${[['swap','智能换乘',"openPlanner11('one')"],['date','票价日历',"openPlanner11('calendar')"],['station','接站模式','openPickup11()'],['time','出门时间','openLeave11()'],['globe','运行沙盘','openReplay11()'],['atlas','工程档案',"openRange09('build')"],['window','纵断面','openProfile11()'],['book','铁路护照','passport11.open()']].map(x=>quick08(...x)).join('')}</div></section>`;
}
function upcoming11(){
 const today=offsetDate(0),now=railCalendar().toISOString().slice(0,16);
 const next=record.filter(t=>t.day>today&&!trips13.closed(t)).map(t=>({t,c:daybookDefaults(t)}))
   .sort((a,b)=>(a.t.day+(a.c.dep||'99')).localeCompare(b.t.day+(b.c.dep||'99')))[0];
 const plan=planner18.nextRail(now);
 const usePlan=plan&&(!next||plan.start<next.t.day+'T'+(next.c.dep||'00:00'));
 if(!usePlan&&!next)return '';
 const {t,c}=next||{},date=usePlan?plan.start.slice(0,10):t.day,dep=usePlan?plan.start.slice(11):c.dep;
 const from=usePlan?plan.from:t.from,to=usePlan?plan.to:t.to,train=usePlan?plan.title:t.train;
 const actions=usePlan?'<button data-work07 onclick="planner18.open()">查看工作台计划 ›</button>':
   '<button data-upcoming="'+Number(t.id)+'" onclick="openHomeCard('+Number(t.id)+')">打开乘车卡 ›</button>'+
   '<button onclick="openKit13('+Number(t.id)+')">出行检查 ›</button>';
 return '<article class="nextRide07" aria-label="下一段旅程"><div><b>'+esc(train||'车次待选')+'</b><span>'+
   esc(date)+(date===offsetDate(1)?' 明天':'')+'</span></div><div><strong>'+esc(displayStation(from))+'</strong><strong>'+
   esc(dep||'时刻待填')+'</strong></div><p>开往 '+esc(displayStation(to))+' · '+(usePlan?'工作台计划，未核票':esc(trips13.status(t)))+
   '</p><footer>'+actions+'</footer></article>';
}
function setMode11(){
 const b=document.body;
 b.classList.toggle('eco11',!!preferences09.eco);
 setTheme09(preferences09);
}
if(typeof document!=='undefined'){
 setMode11();
 if(typeof matchMedia==='function')matchMedia('(prefers-color-scheme: light)').addEventListener?.('change',setMode11);
}

