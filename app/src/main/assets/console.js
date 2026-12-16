const railIcons={
  transit:'<rect x="4" y="3" width="16" height="15" rx="5"/><path d="M4 10h16M8 14.4h1m6 0h1M9 18l-4 4m10-4 4 4M8 20h8M10 6h4"/>',
  station:'<path d="M2 9 12 3l10 6M4 9v11m16-11v11M2 21h20M8 21v-7h8v7"/><circle cx="12" cy="9" r="1.6"/>',
  metro:'<circle cx="12" cy="12" r="10"/><path d="M6.5 16V8l5.5 7 5.5-7v8"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.7"/><path d="m16 16 5 5"/>',
  swap:'<path d="M3 8h17l-4-4M21 16H4l4 4"/>',
  time:'<circle cx="12" cy="12" r="9"/><path d="M12 6.8V12l3.6 2"/>',
  date:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 14h2m4 0h2M8 17h2"/>',
  ticket:'<path d="M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4zM15 5v2m0 4v2m0 4v2"/>',
  sparkle:'<path d="M10 3c1.2 6.4 2.6 7.7 8 9-5.4 1.2-6.8 2.6-8 9-1.2-6.4-2.6-7.8-8-9 5.4-1.3 6.8-2.6 8-9ZM19 2v6m-3-3h6"/>',
  angle:'<path d="m9 5 7 7-7 7"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-5m0-3.4v.1"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  plan:'<path d="m3 11 18-8-7 18-3.5-7.5L3 11Z M10.5 13.5 21 3"/>',
  atlas:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15M15 6v15"/>',
  fleet:'<rect x="4" y="3" width="16" height="15" rx="4"/><path d="M4 11h16M12 3v8M8 18l-3 3m11-3 3 3M8 14.5h1m6 0h1"/>',
  trips:'<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8.5 7V5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2M7.5 7v13m9-13v13"/>'
};
function railIcon(name) {
  return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">'+railIcons[name]+'</svg>';
}
function mountRailHeader() {
  const header=document.querySelector('main>header');
  header.innerHTML=`<div class="brand"><svg viewBox="0 0 42 32" aria-hidden="true">
    <path fill="currentColor" d="M2 22 15 8q4-4 10-4h16l-4 5H24q-3 0-5 2l-2 2h16l-4 5H13l-4 4h23l-4 5H4q-6 0-2-5Z"/>
    <path fill="#f1fbff" d="M17 13h16l-4 5H13zM30 22h8l-4 5h-8Z"/></svg>铁程</div>
    <div class="headerTools"><button class="lookupButton" onclick="openRailLookup()" aria-label="全局搜索车站、线路、车次和车型">${railIcon('search')}<span>搜索</span></button>
    <button aria-label="提醒中心" onclick="openAlerts16()">${railIcon('bell14')}</button><button aria-label="外观与首页设置"  onclick="settings09()">${railIcon("style")}</button></div>`;
}
function showRailInfo() {
  const dialog=railDialog('railInfo');
  const data=window.RAIL_SERVICES,dates=[...new Set([...data.services,...data.datedServices].map(s=>s.date))].sort();
  dialog.setAttribute('aria-label','关于铁程');
  dialog.innerHTML=`<div class="row"><h2>铁程</h2><button aria-label="关闭">${railIcon('close')}</button></div>
    <p class="help">v0.18 · 逐光远行 · 杨子木</p><h3>本机资料</h3>
    <p>线路地图收录 ${fmt(network.count)} 段轨迹，车型馆收录 ${fmt(fleet.length)} 条型号资料。</p>
    <p>${typeof national10==='object'?'全国计划 '+national10.info.version+' 版 · '+fmt(national10.info.count)+' 个车次 · '+fmt(national10.stations.length)+' 站。':''}只用于计划参考。</p>
    <p>京沪高铁时刻样本从 ${dates[0]} 至 ${dates.at(-2)} 每日 6 趟，${dates.at(-1)} 仅 G13 和 G14。均使用北京时间，余票及当天调整请在铁路 12306 核对。</p>
    <p>${metroCatalog().length} 个城市轨道网络。${Object.keys(window.STATION_PHOTOS||{}).length} 个铁路站有图片资料链接，${Object.keys(window.BUS_DATA?.byStation||{}).length} 个铁路站收录附近公交。</p>
    <h3>隐私与离线使用</h3><p>行程、收藏和足迹保存在本机。可在「我的」加密导出行程。摄影、车型、账本和单条定位轨迹请分别备份。Kimi 密钥仅在本次会话中使用，图片识别需主动发送。天气由 Open-Meteo 提供，按需查询。</p>
    <p class="help">地图数据 © OpenStreetMap 贡献者，按 ODbL 1.0 授权。车型图片的来源和许可见各车型页面。</p>`;
  dialog.querySelector('button').onclick=()=>closeRailDialog(dialog);
  showRailDialog(dialog);
}
function formatHeroDate(day) {
  const weekday='日一二三四五六'[new Date(day+'T00:00:00Z').getUTCDay()];
  return Number(day.slice(5,7))+'月'+Number(day.slice(8))+'日 · 星期'+weekday;
}
function railDateStrip() {
  const dates=[0,1,2,3].map(n=>offsetDate(n));
  const custom=trip.day&&!dates.includes(trip.day);
  const buttons=dates.map((day,i)=>{
    const title=['今天','明天','后天'][i]||'周'+'日一二三四五六'[new Date(day+'T00:00:00Z').getUTCDay()];
    return `<button type="button" aria-label="${formatHeroDate(day)}" aria-pressed="${day===trip.day}" onclick="pickRailDate('${day}')">
      <b>${title}</b><span>${day.slice(5).replace('-','.')}</span></button>`;
  });
  return buttons.join('')+`<label class="customDate ${custom?'selected':''}">
    ${railIcon('date')}<span>${custom?esc(trip.day.slice(5).replace('-','.')):'更多'}</span>
    <input id="day" aria-label="选择出发日期" type="date" min="${dates[0]}" value="${esc(trip.day)}" onchange="pickRailDate(this.value)"></label>`;
}
function pickRailDate(day) {
  if(!day || day<offsetDate(0) || connectionMinute(day,'00:00')===null){
    msg('请选择今天或之后的日期');
  }else if(day!==trip.day){
    editTrip('day',day);
    dismissCityPicker();
  }
  const strip=document.getElementById('dateStrip');
  if(strip)strip.innerHTML=railDateStrip();
}
function railTimeChanged(value) {
  editTrip('deadline',value);
  document.getElementById('deadlineLabel').textContent=value||'不限';
  document.querySelector('.clearTime').hidden=!value;
}
function railPlannerForm() {
  const station=(id,title)=>`<label class="stationField">
    <span><i></i>${title}${railIcon('down')}</span>
    <input id="${id}" aria-label="${title}" maxlength="30" autocomplete="off" placeholder="选择车站"
      onfocus="this.select();cityPicker('${id}',this.value)" value="${esc(trip[id])}"
      oninput="editTrip('${id}',this.value);cityPicker('${id}',this.value)"
      onkeydown="if(event.key==='Enter'){dismissCityPicker();this.blur()}"></label>`;
  return `<section class="field departForm">
    <div class="way17"><span aria-current="page">${railIcon("ticket")} 站到站</span><button type="button" onclick="openDoor16()">${railIcon("compass")} 门到门</button><button type="button" onclick="planner18.open()">${railIcon("bag")} 工作台</button></div><div class="stations routeFields">${station('from','出发站')}
      <button class="swapStations" aria-label="交换出发站和到达站" onclick="swap()">${railIcon('swap')}</button>
      ${station('to','到达站')}</div>
    <div id="cityPicker"></div>
    <div id="dateStrip" aria-label="出发日期">${railDateStrip()}</div>
    <div class="planOptions">
      <div class="deadlineWrap"><label class="timeOption">${railIcon('time')}最晚到站<b id="deadlineLabel">${esc(trip.deadline)||'不限'}</b>
        <input type="time" id="deadline" aria-label="火车当日最晚到站" value="${esc(trip.deadline)}" oninput="railTimeChanged(this.value)"></label>
        <button class="clearTime" aria-label="清除到达时限" ${trip.deadline?'':'hidden'} onclick="document.getElementById('deadline').value='';railTimeChanged('')">${railIcon('close')}</button></div>
      <label class="trainOption">${railIcon('ticket')}指定车次
        <input id="intentTrain" autocomplete="off" placeholder="选填" maxlength="12" value="${esc(trip.train)}" oninput="editTrip('train',this.value)"></label>
    </div>
    <div class="coverage08"><div class="dateCoverage" id="dateCoverage">${dateEvidenceStatus()}</div><button type="button" onclick="timetableLookup08()">按车次查时刻 ›</button></div>
    <div id="planActions" class="stack">${planActions()}</div></section>`;
}
function lookupMatches(term) {
  const q=term.trim().toUpperCase();
  if(!q)return [];
  const pair=searchPair(q);
  if(pair)return [{kind:'leg',label:pair.map(i=>stationLabel(stationBook[i])).join(' → '),id:pair}];
  const results=[];
  const run=searchMapRun08(q);
  if(run)results.push({kind:'run',label:run.code,id:run.code,sub:sheetDateLabel(run)});
  const models=fleet.map((item,i)=>({item,i})).filter(({item})=>item.n.toUpperCase().includes(q))
    .sort((a,b)=>a.item.n.length-b.item.n.length);
  for(const {item,i} of models.slice(0,4))results.push({kind:'model',id:i,label:item.n,sub:item.v});
  const stations=findStations(q).slice(0,6);
  for(const id of stations)results.push({kind:'station',id,label:stationLabel(stationBook[id]),sub:stationBook[id][1]});
  if(typeof metroCatalog==='function'){
    const city=q.replace(/市?(地铁|轨道交通)$/,'');
    metroCatalog().forEach((c,id)=>{
      if(c.name===city)results.push({kind:'metro',id,label:c.name+'轨道交通',sub:'地铁线路与换乘'});
    });
    const match=stations[0];
    if(match!==undefined)results.push({kind:'hub',id:match,label:displayStation(stationBook[match][0]),sub:'车站图片、公交与地铁'});
  }
  for(const [label,id] of matches(q).slice(0,6))results.push({kind:'rail',id,label});
  lines.forEach((l,i)=>{
    if(i>0&&l.trains.includes(q))results.push({kind:'guide',label:q,id:[i,l.trains.indexOf(q)],sub:l.name});
  });
  return results;
}
function openRailLookup() {
  const d=railDialog('railLookup');
  d.setAttribute('aria-label','搜索铁路资料');
  d.innerHTML=`<div class="row"><label>${railIcon('search')}<input autofocus type="search" maxlength="80" autocomplete="off"
    aria-label="搜索铁路资料" placeholder="车站、车次、线路或车型"></label><button id="cancelLookup">取消</button></div>
    <div class="lookupResults"></div>`;
  const input=d.querySelector('input'),list=d.querySelector('.lookupResults');
  const kinds={rail:'线路',run:'车次',model:'车型',leg:'区段',station:'车站',guide:'科普',metro:'地铁',hub:'接驳'};
  function open(result){
    closeRailDialog(d);
    savedMapOrigin=null;
    returnToRun=false;
    const {kind,id}=result;
    if(kind==='metro'){selectTab('transit');enterMetro(id);return;}
    if(kind==='hub'){selectTab('transit');enterStation(stationBook[id][0]);return;}
    if(kind==='model'){openModel(id);return;}
    if(kind==='guide'){inspectLine(...id);return;}
    if(kind==='run'){showJinghuOnMap();applyRun(id);return;}
    go('atlas');
    if(kind==='station')locateStation(id);
    else if(kind==='leg')setLeg(...id);
    else chooseRail(id);
  }
  function update(){
    const q=input.value.trim();
    if(!q){
      list.innerHTML='<h3>快速查找</h3>'+['京沪高铁','上海虹桥','G1','北京南 → 南京南','CR400AF'].map(v=>'<button>'+v+'</button>').join('');
      for(const btn of list.querySelectorAll('button'))btn.onclick=()=>{input.value=btn.textContent;update();};
      return;
    }
    const found=lookupMatches(q);
    list.innerHTML=found.map(row=>`<button class="lookupItem"><small>${kinds[row.kind]}</small><span>${esc(row.label)}
      ${row.sub?'<em>'+esc(row.sub)+'</em>':''}</span>${railIcon('angle')}</button>`).join('')||'<p class="help">未找到匹配资料，试试完整站名或车次号。</p>';
    list.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>open(found[i]));
  }
  d.querySelector('#cancelLookup').onclick=()=>closeRailDialog(d);
  if(typeof search14==='object')return search14.activate(d,open);
  input.oninput=update;
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&input.value.trim())list.querySelector('button')?.click();};
  update();
  showRailDialog(d);
  input.focus();
}
function refreshHubTitle(){
  const title=document.querySelector('.departureTitle h1');
  if(!title||title.closest?.('.exploreHome12'))return;
  const ticket=document.querySelector('#todayTrip .todayTicket');
  title.textContent=ticket?'今日行程':'逐光远行';
  const slot=document.querySelector('.homeAside .upcoming11');
  if(ticket)slot?.remove();
  else if(typeof upcoming11==='function'){
    const next=upcoming11();
    if(slot)slot.outerHTML=next;
    else if(next)document.querySelector('.homeAside .fast12')?.insertAdjacentHTML('beforebegin',next);
  }
}
function railHome() {
  const today=nextDepartureCard();
  if(typeof dash12==='object'&&dash12.exploring())return dash12.explore(today);
  return `<div class="homeScreen ${today?'has-ticket':''}">
    ${typeof homeSky08==='function'?homeSky08():''}${nova17.orbit()}<div class="lights18" aria-hidden="true"><i></i><i></i></div><div class="stars16" aria-hidden="true"><i></i><i></i><i></i></div><div class="departureTitle"><div class="radio11"><i></i> TIECHENG　/　0.18</div><h1>${today?'今日行程':'逐光远行'}</h1><span>${formatHeroDate(offsetDate(0))}</span></div>
    ${typeof dash12==='object'?dash12.switcher(false):''}<div id="signal16" role="status">${star16.signal()}</div><div id="todayTrip">${today}</div>${!today&&typeof trips13==='object'?trips13.tomorrow():''}${typeof dataBadge12==='function'?dataBadge12():''}
    <div data-queue14>${typeof purchase14==='object'?purchase14.summary():''}</div>
    <div class="homeGrid"><div class="homeQuery">${today&&!confirmed&&!question?'<details class="other14"><summary>规划另一段行程</summary>'+form()+'</details>':form()}</div>
    <aside class="homeAside"><details id="kimiPanel" class="kimiPanel" ${question&&!confirmed?'open':''}>
      <summary><i>${railIcon('sparkle')}</i><div><b>Kimi 智能出行助手</b><small>行程规划 · 预算比较 · 旅途助手</small></div>${typeof dash12==="object"?dash12.mic():railIcon('angle')}</summary>
      <label>出行需求<textarea rows="3" maxlength="1200" placeholder="周五从北京去上海，下午两点前到" oninput="editQuestion(this.value)">${esc(question)}</textarea></label>
      <div class="grid08"><button class="primary" onclick="planner18.plan(question)">Kimi 旅行规划</button><button onclick="planner18.assistant()">旅途助手</button></div><button type="button" class="wide" onclick="copilot16.open(question)">连续规划与出行偏好 ›</button><div class="grid08"><button onclick="localPlan()">整理出行条件</button><button onclick="openWeekend12(question)">周末智能规划</button></div>
      <div class="grid08"><button onclick="openDay13(question)">一日往返</button><button onclick="openGapAI14(question)">Kimi 补线旅行</button></div><div class="cardTools08"><button onclick="openVision08('ticket')">导入车票</button><button onclick="openVision08('train')">拍照识车</button><button onclick="planning17.guide()">旅行顾问</button></div>${kimiConfig()}</details>
      ${typeof kimiPanel11==='function'?kimiPanel11():reply?'<div id="aiReply" class="field stack" role="status"><h3>'+(hasComparisonCandidates(trip)?'AI 建议':'本机核对 · 未调用 Kimi')+'</h3><p class="answer">'+esc(reply)+'</p></div>':''}
      ${typeof peak15==='object'?peak15.shortcuts():typeof homeTools09==='function'?homeTools09():typeof homeTools08==='function'?homeTools08():''}
      ${!today&&typeof upcoming11==='function'?upcoming11():''}
      ${light18.board()}${typeof peak15==='object'?peak15.home():''}
      <details class="legacy13"><summary>接驳、费用与更多工具</summary>${typeof dash12==='object'?dash12.depart():''}${typeof quickLaunch11==='function'?quickLaunch11():''}</details>
      <section id="favList" class="favSection">${favoriteList()}</section>

      <section class="discover"><h2>铁路探索</h2><div class="exploreLinks">
        <button class="exploreMap" onclick="openAtlas08()"><img src="${railLayers.overview}" alt=""><b>铁路星球</b><span>地球与历史 ${railIcon('angle')}</span></button>
        <button class="exploreFleet" onclick="openMuseum08()"><img src="${photos.CR400AF.img}" alt=""><b>列车博物馆</b><span>3D 体验 ${railIcon('angle')}</span></button>
      </div></section>
    </aside></div></div>`;
}
