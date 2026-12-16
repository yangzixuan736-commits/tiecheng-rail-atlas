// Local itinerary planner. Match known metro stations and rail gateways.
// Home addresses stay in the dialog until an external directions link is tapped.
function gateway08(name) {
  const state=interchangeState(name);
  if(!stationIndex.has(officialName(name))){state.name=officialName(name);state.city='';}
  state.near=stationNearby(state);
  state.network=metroCatalog()[state.cityIndex];
  state.bus=window.BUS_DATA?.byStation?.[state.name]||[];
  return state;
}
function transferPath08(gateway,query,inbound){
  const net=gateway.network;
  if(!net||!query||!gateway.near.length)return null;
  const all=metroNames(net);
  const station=all.find(s=>s===query)||all.find(s=>officialName(s)===officialName(query));
  if(!station)return null;
  let best=null;
  for(const n of gateway.near){
    const [start,end]=inbound?[station,n.name]:[n.name,station];
    const path=metroRoute(net,start,end);
    if(!path)continue;
    const stops=path.reduce((sum,p)=>sum+p.count,0);
    const score=(path.length||1)*10+stops*2+(Number.isFinite(n.distance)?n.distance/75:8);
    if(!best||score<best.score)best={path,stops,n,start,end,score};
  }
  return best;
}
function amapDirection08(a,b,city,mode='bus'){
  const encode=v=>encodeURIComponent((city&&!v.startsWith(city)?city:'')+v);
  return 'https://uri.amap.com/navigation?from=,,'+encode(a)+'&to=,,'+encode(b)+'&mode='+mode+'&policy=0&src=tiecheng&callnative=0';
}
function localConnection08(g,place,anchor,inbound){
  const terminal=displayStation(g.name);
  const title=inbound?'去车站':'出站后';
  const path=transferPath08(g,anchor||place,inbound);
  let body='';
  if(path){
    const {start,end,n}=path;
    const extra=place&&officialName(place)!==officialName(anchor||place)?sourceLink(
      amapDirection08(inbound?place:end,inbound?start:place,g.city,'walk'),'步行导航'):'';
    const stationWalk=`<p>步行衔接 · 地铁${esc(n.name)} 与 铁路${esc(terminal)}${Number.isFinite(n.distance)?'，直线约 '+n.distance+' 米':''}。请核对进出口。</p>`;
    if(inbound)body+=extra;else body+=stationWalk;
    body+=`<p><b>${esc(start)} → ${esc(end)}</b> · ${path.stops} 站</p>`;
    for(const leg of path.path){
      body+=`<details><summary>${esc(g.network.lines[leg.line].name)} · ${leg.count} 站</summary><p>${esc(leg.via.join(' → '))}</p></details>`;
    }
    if(inbound)body+=stationWalk;else body+=extra;
  }else{
    if(anchor)body+='<p>这两站未匹配到可连通的地铁路径，请核对站名。</p>';
    if(g.near.length)body+='<p>可查地铁站 · '+esc(g.near.map(n=>n.name).join('、'))+'</p>';
    if(!place&&!anchor)body+='<p>未填写市内地点，仅展示车站周边接驳。</p>';
  }
  const bus=g.bus.find(r=>r.name===place||r.routes.includes(place))||g.bus.find(r=>r.routes.length)||g.bus[0];
  if(bus)body+=`<details><summary>公交候选 · ${esc(bus.name)} · 直线 ${bus.metres} 米</summary>
    <p>${esc(bus.routes.join('、')||'暂无线路号')}。同名站牌合并，请核对方向及是否途经目的地。</p></details>`;
  if(place||anchor){
    const start=inbound?place||anchor:terminal,end=inbound?terminal:place||anchor;
    body+='<p>'+sourceLink(amapDirection08(start,end,g.city),'高德公交与步行方案')+'</p>';
  }
  if(!path&&!bus&&!g.near.length)body+='<p>本站暂缺离线接驳数据。</p>';
  return `<section class="step08"><small>${title}</small><h3>${esc(inbound?[place||anchor||'出发地',terminal].join(' → '):[terminal,place||anchor||'目的地'].join(' → '))}</h3>${body}</section>`;
}
function planRows08(t,reserve=0){
  const rows=serviceEvidence(t).confirmed;
  const now=railCalendar(),min=now.getUTCHours()*60+now.getUTCMinutes();
  const days=(Date.parse(t.day)-Date.parse(offsetDate(0)))/86400000;
  return rows.filter(c=>(!t.train||t.train===c.code)&&(!t.deadline||c.marginMinutes>=0)&&
    days*1440+serviceMinutes(c.dep)>min+reserve);
}
function accessMinutes08(path,place,anchor){
  if(!path)return place||anchor?30:0;
  const walk=Number.isFinite(path.n.distance)?Math.ceil(path.n.distance/65)+5:12;
  const extra=place&&anchor&&officialName(place)!==officialName(anchor)?10:0;
  return 10+path.stops*3+Math.max(0,path.path.length-1)*7+walk+extra;
}
function leaveClock08(day,dep,reserve){
  const d=new Date(Date.parse(day)+(serviceMinutes(dep)-reserve)*60000);
  return d.toISOString().slice(5,16).replace('T',' ');
}
function openDoor08(){
  const field=(k,title,val,placeholder,extra='')=>`<label>${title}<input name="${k}" value="${esc(val)}" placeholder="${placeholder}" autocomplete="off" maxlength="80" ${extra}></label>`;
  const d=toolDialog08('全程规划',`<form id="door08">
    <p class="help">填写出行地点。选填附近地铁站，可在本机拼接两端地铁与铁路路线。</p>
    ${field('home','出发地点','','家附近的地铁站或地址')}
    <div class="grid08">${field('from','出发火车站',trip.from,'北京南') }${field('to','到达火车站',trip.to,'上海虹桥')}</div>
    ${field('end','最终目的地','','地铁站、酒店或地址')}
    <div class="grid08">${field('first','出发地附近地铁站','','如 西直门','list="originMetro08"') }${field('last','目的地附近地铁站','','如 豫园','list="endMetro08"')}</div>
    <datalist id="originMetro08"></datalist><datalist id="endMetro08"></datalist>
    <div class="grid08"><label>乘车日期<input name="day" type="date" min="${offsetDate(0)}" value="${esc(trip.day||offsetDate(0))}"></label>
    <label>火车最晚到达<input name="deadline" type="time" value="${esc(trip.deadline)}"></label></div>
    <div class="grid08">
      <label>去车站（分钟）<input name="access" type="number" min="0" max="720" inputmode="numeric" placeholder="按地铁估算"></label>
      <label>安检候车（分钟）<input name="buffer" type="number" value="30" min="0" max="240" inputmode="numeric" required></label>
    </div>
    <button class="wide primary">组合出行方案</button>
    <p class="help">仅点击高德链接时向地图发送该段端点。门牌地址需在地图核对，站距不等于步行距离。</p>
    <div aria-live="polite" id="doorResult08"></div></form>`,'route08');
  const form=d.querySelector('form'),get=k=>form.elements.namedItem(k).value.trim(),out=form.querySelector('#doorResult08');
  const stations=(k,id)=>{
    const c=metroCatalog()[interchangeState(get(k)).cityIndex];
    d.querySelector(id).innerHTML=c?metroNames(c).map(n=>'<option value="'+esc(n)+'"></option>').join(''):'';
  };
  const update=()=>{stations('from','#originMetro08');stations('to','#endMetro08');};
  update();
  form.oninput=()=>out.replaceChildren();
  form.onchange=e=>{if(['from','to'].includes(e.target.name))update();};
  form.onsubmit=e=>{
    e.preventDefault();
    const t={from:get('from'),to:get('to'),day:get('day'),deadline:get('deadline'),train:''};
    if(!tripIsValid(t)){out.textContent='请核对车站与日期。';return;}
    const a=gateway08(t.from),b=gateway08(t.to);
    const path=transferPath08(a,get('first')||get('home'),true);
    const access=get('access')===''?accessMinutes08(path,get('home'),get('first')):Number(get('access'));
    const reserve=access+Number(get('buffer'));
    const estimate=get('access')!==''?'已使用自填用时':path?'粗估每站 3 分钟、换乘 7 分钟，另计候车和步行':access?'未匹配地铁，暂按 30 分钟，请按实际路程修改':'按已到火车站计算';
    const rows=planRows08(t,reserve),train=rows[0],missed=planRows08(t).length-rows.length;
    const note=train?`<h3>${esc(train.code)}　${esc(train.dep)} → ${esc(train.arr)}</h3><p>${esc(t.day)} · 可选样本中最早到达 · ${esc(serviceDuration(train.durationMinutes))}</p>`:
      '<h3>'+esc(t.from)+' → '+esc(t.to)+'</h3><p>暂无满足时限和出发余量的当日样本，请去 12306 核对。</p>';
    out.innerHTML=`<h2>分段方案</h2>
      ${train?'<h3>建议 '+leaveClock08(t.day,train.dep,reserve)+' 前出门</h3>':''}
      <p>去车站 ${access} 分钟 · 安检候车 ${Number(get('buffer'))} 分钟</p>
      <p class="help">${estimate}。${missed?'已排除 '+missed+' 趟预留时间不足的车。':''}</p>
      ${localConnection08(a,get('home'),get('first'),true)}
      <section class="step08"><small>铁路 · 以 12306 为准</small>${note}
        <button type="button">带入首页核对车次</button></section>
      ${localConnection08(b,get('end'),get('last'),false)}
      <p class="help">未核对地铁运营时段和实时拥堵。请根据出入口、行李和实际路程调整预留时间。</p>`;
    out.querySelector('button').onclick=()=>{
      if(train){t.train=train.code;t.serviceDate=t.day;}
      closeRailDialog(d);question='';needsParse=false;invalidateDraft();trip=t;go('plan');confirmTrip();
    };
    out.scrollIntoView({block:'start'});
  };
}
function coach08(kind,seat){
  const types={second:['ABC','DF'],first:['AC','DF'],business:['AC','F'],other:['A','F']};
  const match=/^0?([1-9]\d?)([ABCDF])$/.exec(seat.trim().toUpperCase());
  if(!match||!types[kind]?.join('').includes(match[2]))return null;
  const letter=match[2];
  return {row:Number(match[1]),letter,sides:types[kind],location:'AF'.includes(letter)?'靠窗':letter==='B'?'中间座':'靠过道'};
}
function openSeat08(value=''){
  const d=toolDialog08('靠窗座位查询',`<div class="grid08"><label>席别<select><option value="second">二等座 · 3+2</option>
    <option value="first">一等座 · 2+2</option><option value="business">商务座 · 2+1</option><option value="other">商务座 · 1+1</option></select></label>
    <label>座位号<input maxlength="5" placeholder="例如 05F" value="${esc(value)}"></label></div>
    <div id="seating08" aria-live="polite"></div>
    <p class="help">按中国动车组常见座位字母示意，仅展示相邻排。实际排数、朝向、车窗位置和特殊车厢布局以车内为准。</p>`,'seat08');
  const input=d.querySelector('input'),select=d.querySelector('select'),result=d.querySelector('#seating08');
  const draw=()=>{
    const example=!input.value.trim(),seat=coach08(select.value,example?'05F':input.value);
    if(!seat){result.textContent='座号与所选布局不符。请输入排号和字母，如 05F。';return;}
    result.innerHTML=`<div class="seatPreview08"><h2>${example?'示例 · ':''}${seat.row} 排 ${seat.letter}　${seat.location}</h2>
      <div class="coachRow08"><span>窗</span><small>过道</small><span>窗</span></div>
      ${[-2,-1,0,1,2].map(n=>n+seat.row>0&&n+seat.row<=99?`<div class="coachRow08">${seat.sides.map(side=>'<div>'+[...side].map(l=>`<b class="${!n&&l===seat.letter?'picked08':''}">${l}</b>`).join('')+'</div>').join('<small>'+(seat.row+n)+'</small>')}</div>`:'').join('')}</div>`;
  };
  input.oninput=select.onchange=draw;draw();
}
function weatherStops08(t){
  const card=daybookDefaults(t),stops=legStops08(t,card);
  if(!stops.length&&typeof tripStops11==='function')stops.push(...tripStops11(t,card));
  const names=stops.length?stops.map(x=>x.name):[t.from,t.to];
  return names.map((name,i)=>{
    const station=stationBook[stationIndex.get(officialName(name))];
    const loc=typeof national10==='object'?national10.points[officialName(name)]:null;
    return {name,day:i===0?t.day:stops[i]?.arrDay||(i===names.length-1?card.arrDay||t.day:t.day),x:station?.[3]||loc?.[0],y:station?.[4]||loc?.[1]};
  });
}
function weatherName08(code){
  if(code===0)return '晴';
  if([1,2,3].includes(code))return ['','晴间多云','多云','阴'][code];
  if(code==null)return '暂无天气';
  if([45,48].includes(code))return '雾';
  if(code>=95)return '雷暴';
  if([71,73,75,77,85,86].includes(code))return '降雪';
  return Number.isFinite(code)?'降雨':'暂无天气';
}
function openWeather08(t){
  const stops=weatherStops08(t),points=stops.filter(p=>p.x&&p.y&&p.day>=offsetDate(0)&&p.day<=offsetDate(15));
  const d=toolDialog08('沿途天气',`<p>${esc(t.day)} · ${esc(t.train||'出行两端')}</p>
    <p class="help">按车次停站、匹配的计划或行程两端查询。风险提示来自天气预报，不代表官方预警或停运。点击后仅发送车站坐标到 Open-Meteo，不发送车票、姓名或座位。</p>
    <button class="primary wide" ${points.length?'':'disabled'}>联网查询天气</button>
    <div id="wx08">${stops.map((p,i)=>`<div class="row item08"><b>${esc(p.name)}</b><span>${!p.x?'暂无坐标':points.includes(p)?'待查询':'不在预报范围'}</span></div>`).join('')}</div>
    <p class="help">${sourceLink('https://www.weather.com.cn/alarm/','中国天气网 · 台风与气象预警')}<br>${sourceLink('https://open-meteo.com/','Open-Meteo')} · CC BY 4.0 · 北京时间各日预报，临近出行请复核。</p>`,'weather08');
  const b=d.querySelector('button.primary');
  b.onclick=async()=>{
    b.disabled=true;b.textContent='正在查询…';
    try{
      const rows=[];
      for(let i=0;i<points.length;i+=32){
        if(!d.open)return;
        const batch=points.slice(i,i+32);
        const q=new URLSearchParams({latitude:batch.map(p=>p.y.toFixed(4)).join(','),longitude:batch.map(p=>p.x.toFixed(4)).join(','),
          daily:'weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max',wind_speed_unit:'kmh',timezone:'Asia/Shanghai',forecast_days:'16'});
        const url='https://api.open-meteo.com/v1/forecast?'+q;
        const raw=window.RailAndroid?.optionalData?JSON.parse(await native08('optionalData',url)):
          await (await fetch(url,{signal:AbortSignal.timeout(16000),redirect:'error'})).json();
        const values=Array.isArray(raw)?raw:[raw];
        if(values.length!==batch.length)throw Error('incomplete');
        rows.push(...values);
      }
      if(rows.length!==points.length||!rows[0]?.daily?.time)throw Error('no result');
      const labels=d.querySelectorAll('#wx08 span'),risks=[];
      points.forEach((p,i)=>{
        const day=rows[i].daily,n=day?.time.indexOf(p.day),a=day?.temperature_2m_min[n],z=day?.temperature_2m_max[n];
        const warning=n>=0&&typeof wxRisk11==='function'?wxRisk11(day.weather_code[n],a,z,day.wind_speed_10m_max?.[n]):'';
        if(warning)risks.push(p.day.slice(5)+' '+p.name+' · '+warning);
        labels[stops.indexOf(p)].textContent=n>=0&&Number.isFinite(a)&&Number.isFinite(z)?
          p.day.slice(5)+' '+weatherName08(day.weather_code[n])+' '+Math.round(a)+'～'+Math.round(z)+'°C':'暂无预报';
      });
      if(typeof reliable17==='object')reliable17.cacheWeather(t,risks,Array.from(labels).filter(x=>x.textContent.includes('°C')).length,stops.length);
      d.querySelector('.wx11')?.remove();
      if(risks.length)b.insertAdjacentHTML('afterend','<div class="warn11 wx11" role="alert"><b>沿途天气风险</b>'+risks.map(esc).join('、')+'。预留接驳时间，出行前查看 '+sourceLink('https://www.weather.com.cn/alarm/','中国天气网预警')+'。</div>');
      b.textContent='刷新预报';
    }catch{b.textContent='未能取得天气，点此重试';}finally{b.disabled=false;}
  };
}
function cardTools08(t){
  return `<div class="cardTools08"><button onclick="openWeather08(record.find(t=>t.id===${+t.id}))">沿途天气</button>
  <button onclick="openSeat08(this.dataset.seat)" data-seat="${esc(t.card?.seat||'')}">座位图</button>
  <button onclick="openTrainPosition08(${+t.id})">列车位置</button><button onclick="openLeave11(${+t.id})">出门时间</button></div>${expenseButton(t)}`;
}
