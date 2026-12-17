const lines=[
 {name:'京沪高速铁路',en:'BEIJING — SHANGHAI',color:'#ac5147',cities:['北京南','济南西','徐州东','南京南','上海虹桥'],geo:[[116.38,39.86],[116.88,36.67],[117.30,34.27],[118.8,31.97],[121.32,31.20]],trains:['G1','G2'],model:'CR400AF',family:'复兴号',type:'高速动车组',facts:'京沪高铁把京津冀与长三角连在一起。沿线列车会在不同车站停靠，同一条线路上既有停站少的标杆车，也有服务沿线城市的列车。',car:'CR400AF 是复兴号电力动车组的一员，采用动力分散布局，牵引设备分布在编组中的多节车厢。流线型头部有助于降低高速行驶中的空气阻力。',spec:'350 km/h 等级 · 动力分散',q:'为什么有些车会越过中间站？',a:'车站设有正线和到发线。运行图安排不同列车停靠或通过，从而兼顾长距离速度和沿线旅客的出行。'},
 {name:'京津城际铁路',en:'BEIJING — TIANJIN',color:'#417c92',cities:['北京南','武清','天津'],geo:[[116.38,39.86],[117.02,39.37],[117.21,39.14]],trains:['C2001','C2002'],model:'CRH3C',family:'和谐号',type:'城际动车组示例',facts:'京津城际于 2008 年开通运营，是连接北京和天津的高速铁路。武清位于两地之间，部分城际列车在这里办理客运。',car:'CRH3C 曾服务于京津城际，是我国早期投入运营的高速动车组之一。它把牵引动力分散到多个车轴，适合快速加速。模型以蓝白配色和较短的头部展示其外形特点。',spec:'高速电力动车组 · 动力分散',q:'车次开头的 C 表示什么？',a:'C 是城际动车组旅客列车的车次前缀。车次表示一次列车服务，CRH3C 等型号描述承担运输任务的车辆。'},
 {name:'京沪铁路',en:'BEIJING — SHANGHAI',color:'#927139',cities:['北京','天津西','济南','徐州','南京','上海'],geo:[[116.43,39.9],[117.16,39.16],[116.99,36.67],[117.19,34.27],[118.8,32.08],[121.46,31.25]],trains:['T109','T110'],model:'HXD3D',family:'和谐型电力机车',type:'普速客运机车',facts:'京沪铁路是连接华北与华东的普速铁路干线。沿途既有客运也有货运，普速旅客列车可通过卧铺车厢服务夜间长途出行。',car:'HXD3D 是客运电力机车，通过车顶受电弓从接触网取电。机车负责牵引，后方客车承担载客任务。图中以机车和一段绿皮客车示意这种组合。',spec:'160 km/h 等级 · 机车牵引',q:'机车型号和客车型号有什么区别？',a:'HXD3D 标识提供牵引力的机车，25 系列等型号描述后面载客的车辆。一趟普速列车可以同时涉及机车和多种客车。'}];
const view=document.querySelector('#view'), nav=document.querySelector('nav');
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function railCalendar(n=0){return new Date(Date.now()+8*3600000+n*86400000);}
function offsetDate(n){return railCalendar(n).toISOString().slice(0,10);}
let page='plan',detail=-1,chosen=0,renderer,query='',key='',reply='',busy=false,question='',trip={from:'北京南',to:'上海虹桥',day:offsetDate(0),train:'',deadline:''},record=[];
// Only replace a list if this view still represents the stored data.
const railSnapshots=new Map();
function loadRailList(kind) {
  try {
    const raw=localStorage.getItem(backupKeys[kind]);
    const rows=readLocalRailRows(kind,raw);
    if(!backupRecoveryFailed)railSnapshots.set(kind,raw);
    return rows;
  } catch(error) {
    return error.validRows||[];
  }
}
function railStorageReady(kind) {
  try {
    return !backupRecoveryFailed && railSnapshots.has(kind) &&
      localStorage.getItem(backupKeys.journal)===null &&
      localStorage.getItem(backupKeys[kind])===railSnapshots.get(kind);
  } catch {return false;}
}
function canWriteRailList(kind) {
  if(railStorageReady(kind))return true;
  msg(railSnapshots.has(kind)?'本机记录已变化，请重新打开后再编辑':'本机记录读取异常，已暂停写入以保护原数据');
  return false;
}
function rememberRailWrite(kind,rows) {
  // A merge can leave one list untouched, including its legacy JSON formatting.
  const written=JSON.stringify(rows);
  railSnapshots.set(kind,written);
  try {
    const raw=localStorage.getItem(backupKeys[kind]);
    if(raw!==written && JSON.stringify(readLocalRailRows(kind,raw))===written)railSnapshots.set(kind,raw);
  } catch {railSnapshots.delete(kind);}
}
record=loadRailList('trips');
favoriteRoutes=loadRailList('favorites');
function navDraw(){
  const tabs=[['plan','首页'],['atlas','地图'],['ai','AI'],['fleet','图鉴'],['trips','我的']];
  nav.innerHTML=tabs.map(([id,title])=>
    `<button class="${page===id?'active':''}" aria-current="${page===id?'page':'false'}" onclick="selectTab('${id}')">${railIcon(id==='plan'?'home':id)}${title}</button>`
  ).join('');
}
function selectTab(id){if(id==='transit'&&page!=='transit')hubPage=null;savedMapOrigin=null;returnToRun=false;go(id);if(page==='ai'||page==='plan')light18.focus('#view h1',false);}
function go(p){if(p!=='plan'&&typeof dash12==='object')dash12.leave();modelIndex=-1;mapBig=false;document.body.style.overflow='';page=p;detail=-1;render();window.scrollTo(0,0);}
function inspectLine(i,t=0){if(i===0&&runs().length){showJinghuOnMap();applyRun(lines[0].trains[t%2]);return;}detail=i;chosen=t;page='atlas';render();window.scrollTo(0,0);}
window.backToHome=()=>{const dialog=Array.from(document.querySelectorAll('dialog[open]')).at(-1);
if((dialog?.id==='hubDialog'||(!dialog&&page==='transit'))&&transitBack())return true;
if(dialog){closeRailDialog(dialog);return true;}if(page==='plan'&&document.querySelector('#cityPicker button')){dismissCityPicker();document.activeElement?.blur();return true;}if(typeof map15==='object'&&map15.exitFocus())return true;if(page==='plan'&&savedMapOrigin!==null){const origin=savedMapOrigin;savedMapOrigin=null;if(typeof origin==='number')inspectLine(origin,chosen);else go('atlas');return true;}if(page==='fleet'&&returnToRun){returnToRun=false;go('atlas');return true;}if(mapBig){toggleMap();return true;}if(page==='fleet'&&modelIndex>=0){modelBack();return true;}if(page==='atlas'&&detail<0&&typeof sheetDetent!=='undefined'&&sheetDetent>0){setRailSheet(sheetDetent-1);return true;}if(detail>=0){go('atlas');return true;}if(page!=='plan'){go('plan');return true;}return false;};
let toastTimer;function msg(s){const t=document.querySelector('#toast');t.textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.textContent='',2400);}
function plate(i,full){const l=lines[i];return '<div class="plate '+(full?'modelview':'')+'"><div class="plateTitle"><div class="k">ROLLING STOCK　/　'+String(i+1).padStart(2,'0')+'</div><h2>'+l.family+' · '+l.model+'</h2></div><canvas id="train" aria-label="'+l.model+' 三维外形示意"></canvas><div class="plateFoot">'+(full?'<span>拖动旋转 · 外形示意</span><div class="controls"><button aria-label="缩小" onclick="renderer.zoom(-.15)">−</button><button aria-label="放大" onclick="renderer.zoom(.15)">＋</button><button onclick="renderer.reset()">复位</button></div>':'<span>动力分散式高速动车组</span><button onclick="inspectLine(0);document.querySelector(\'.modelview\').scrollIntoView()">探索 3D 车型 ↗</button>')+'</div></div>';}
function lists(){
  const term=query.trim().toUpperCase();
  return lines.map((line,i)=>{
    if(![line.name,line.model,...line.cities,...line.trains].some(s=>s.toUpperCase().includes(term)))return '';
    const reverse=line.trains[1].includes(term)&&!line.trains[0].includes(term);
    const direction=Number(reverse),from=line.cities[0],to=line.cities.at(-1);
    return `<button class="route" style="--rail:${line.color}" onclick="inspectLine(${i},${direction})"><i></i>
      <span><strong>${esc(line.name)}</strong><small>${esc(reverse?to:from)} → ${esc(reverse?from:to)}</small></span><b>${line.trains[direction]}</b>　›</button>`;
  }).join('')||'<p class="empty">图鉴尚未收录这项内容，可在 12306 查询更多车次。</p>';
}
function atlas(){return '<div class="head"><div class="k">中国铁路 / FIELD GUIDE</div><h1>线路图鉴</h1></div>'+plate(0,false)+'<div class="sectionTitle"><h2>探索线路</h2><small class="k">03 条精选</small></div><input aria-label="搜索线路、车次或车型" placeholder="搜索线路、车次或车型，如 T109" value="'+esc(query)+'" oninput="query=this.value;document.querySelector(\'.routes\').innerHTML=lists()"><div class="routes" style="margin-top:10px">'+lists()+'</div>';}
function diagram(l){
 const cities=chosen?[...l.cities].reverse():l.cities;
 const coords=chosen?[...l.geo].reverse():l.geo;
 const xs=coords.map(c=>c[0]),ys=coords.map(c=>c[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 const pts=coords.map(([x,y])=>[35+(x-minX)/(maxX-minX)*183,22+(maxY-y)/(maxY-minY)*143]);
 const labels=pts.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#fafbf4" stroke="'+l.color+'" stroke-width="2.4"/><text x="'+(x+9)+'" y="'+(y+3)+'" font-size="9" fill="#193b35">'+cities[i]+'</text>').join('');
 return '<div class="map"><svg role="img" aria-label="沿线主要节点位置示意" viewBox="0 0 280 188"><defs><pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#ccd6c3" stroke-width=".7"/></pattern></defs><rect width="280" height="188" fill="url(#grid)"/><text x="243" y="18" font-size="10" fill="#486257">↑ 北</text><polyline fill="none" stroke="'+l.color+'" stroke-width="3" points="'+pts.map(p=>p.join(',')).join(' ')+'"/>'+labels+'</svg></div>';
}
function lineDetail(){const l=lines[detail],a=chosen?l.cities[l.cities.length-1]:l.cities[0],b=chosen?l.cities[0]:l.cities[l.cities.length-1];
return '<button class="back" onclick="go(\'atlas\')">‹ 全部线路</button><div class="head"><div class="k">'+l.en+'</div><h1>'+l.name+'</h1></div><div class="field"><h3>车次与线路</h3><div class="tabs">'+l.trains.map((n,i)=>'<button class="'+(i===chosen?'on':'')+'" onclick="chosen='+i+';render()">'+n+'</button>').join('')+'</div><strong>'+a+' → '+b+'</strong>'+diagram(l)+'<p class="footnote">连线为线路走向示意，标注沿线主要节点。所选车次的经停站和运行日期请以 12306 为准。</p><button class="primary wide" onclick="useRoute()">用 '+l.trains[chosen]+' 规划行程</button></div><div class="sectionTitle"><h2>认识这条线</h2></div><p>'+l.facts+'</p><div class="sectionTitle"><h2>代表车型</h2></div>'+photoBlock(l.model)+plate(detail,true)+'<p class="tag">'+l.spec+'</p><p>'+l.car+'</p><p class="footnote">车型用于线路科普，实际担当车型可能随交路调整。</p><details class="field"><summary>'+l.q+'</summary>'+l.a+'</details>';}
let confirmed = false, needsParse = false, draftRevision = 0, pendingRevision = -1;
const stationSuggestions = {
  '北京':'北京南','上海':'上海虹桥','南京':'南京南','徐州':'徐州东','济南':'济南西'
};
function invalidateDraft() {
  confirmed = false;
  draftRevision++;
  reply = '';
}
function refreshPlanActions() {
  const present=document.getElementById('review07');
  if(present){if(question.trim()&&!needsParse)present.outerHTML=light18.review();else present.remove();}
  const actions = document.getElementById('planActions');
  if (actions) actions.innerHTML = planActions();
  const result = document.getElementById('aiReply');
  if (result) result.remove();
}
window.addEventListener('schedule11change',()=>{
  draftRevision++;reply='';compareSelection={};
  document.getElementById('aiProgress11')?.remove();
  const cover=document.getElementById('dateCoverage');
  if(cover)cover.innerHTML=dateEvidenceStatus();
  if(page==='plan'){refreshPlanActions();light18.refreshNext();}
});
function editTrip(field, value) {
  if(field==='train' && value.trim().toUpperCase()!==trip.train)delete trip.serviceDate;
  if(['from','to','day'].includes(field) && trip[field]!==value && trip.serviceDate){trip.train='';delete trip.serviceDate;const el=document.querySelector('#intentTrain');if(el)el.value='';}
  trip[field] = field === 'train' ? value.trim().toUpperCase() : value;
  if(field==='from'&&typeof sky16==='object')sky16.sync();
  const cover=document.getElementById('dateCoverage');if(cover)cover.innerHTML=dateEvidenceStatus();
  if (confirmed || reply || document.getElementById('review07')) {
    invalidateDraft();
    refreshPlanActions();
  }
}
function editQuestion(value) {
  question = value;
  const dirty = Boolean(value.trim());
  if (needsParse !== dirty || confirmed || reply) {
    needsParse = dirty;
    invalidateDraft();
    refreshPlanActions();
  }
}
function useRoute() {
  savedMapOrigin=detail;
  const l = lines[detail];
  trip = {from:chosen ? l.cities.at(-1) : l.cities[0],to:chosen ? l.cities[0] : l.cities.at(-1),
    train:l.trains[chosen],day:offsetDate(0),deadline:''};
  needsParse = false;
  question = '';
  invalidateDraft();
  go('plan');
}
function form() {return railPlannerForm();}
function plan(){return departureHome();}
function kimiConfig() {
  return `<details id="config"><summary>连接 Kimi <span id="keyState">${key?'· 本次已填写':''}</span></summary>
    <label>Kimi API Key（中国区）<input type="password" autocomplete="off" spellcheck="false"
      placeholder="${key?'已填写，输入可替换':'sk-…'}" oninput="changeKimiKey(this.value)" onblur="this.value=''"></label>
    <button id="clearKey" type="button" ${key?'':'hidden'} onclick="changeKimiKey('')">清除本次密钥</button>
    <p class="footnote">密钥仅在本次打开期间使用。点击「问 AI」会向 Kimi 发送已确认的条件和出行描述，费用由你的账户承担。</p>
    <a href="https://platform.moonshot.cn/console/api-keys" target="_blank" rel="noopener">获取 Kimi API Key ↗</a></details>`;
}
function changeKimiKey(value) {
  key=value.trim();
  const input=document.querySelector('#config input');
  if(input){
    input.placeholder=key?'已填写，输入可替换':'sk-…';
    if(!key)input.value='';
    document.getElementById('keyState').textContent=key?'· 本次已填写':'';
    document.getElementById('clearKey').hidden=!key;
  }
  if(!key && busy)draftRevision++;
  if(page==='ai')light18.mode();
}
function stationName(s) { return s.trim().replace(/站$/,''); }
function plannerStations(line) {
  if (line!==lines[0] || !window.RAIL_SERVICES?.stations?.length) return line.cities;
  return window.RAIL_SERVICES.stations.map(s=>s.name);
}
function matchingLines() {
  return lines.filter(l => {
    const stations=plannerStations(l);
    return stations.includes(stationName(trip.from)) && stations.includes(stationName(trip.to));
  });
}
function conditions(t) {
  return ['出发日期：'+(t.day||'待确认'),'出发站：'+t.from,'到达站：'+t.to,
    '当日最晚到达：'+(t.deadline||'不限'), t.train && '意向车次：'+t.train].filter(Boolean).join('\n');
}
function planActions() {
  if(!confirmed){
    if(needsParse)return '<p class="footnote">有一条待整理的出行需求。</p><div class="grid08"><button class="primary" onclick="localPlan()">整理需求</button><button onclick="light18.direct()">只查当前条件</button></div>';
    return `<button class="primary searchTrains" onclick="confirmTrip()">${railIcon('search')}${question?'确认条件并查车':'查询车次'}</button>`;
  }
  const found = matchingLines();
  return compareBlock(trip)+(trip.train?'<button class="wide" onclick="if(currentConfirmation())explore18.diagram(trip)">运行图与沿途探索 · '+esc(trip.train)+'</button>':'')+favoriteCardButton(trip)+'<h3>已确认 · 相关线路</h3>' + (found.length ? found.map(l => {
    const i=lines.indexOf(l);
    const reverse=Number(l.cities.indexOf(stationName(trip.from))>l.cities.indexOf(stationName(trip.to)));
    return '<button onclick="'+(i===0?'showJinghuOnMap()':'inspectLine('+i+','+reverse+')')+'">'+esc(l.name)+(i===0?' · 在地图查看 ↗':' · 查看线路 ↗')+'</button>';
  }).join('') : '<p>线路图鉴暂未匹配到这对车站。</p>')+
    '<p class="footnote">在 12306 按出发日期和车站查询，再核对到达时间、经停站和余票。</p>'+
    '<div class="actions"><button onclick="copyConditions()">复制查询条件</button><button class="primary" onclick="booking()">去 12306 ↗</button></div>'+
    '<div class="actions"><button onclick="openWeather08(trip)">沿途天气</button><button onclick="openDoor08()">全程规划</button></div>'+
    '<div class="actions"><button onclick="saveTrip()">保存行程</button><button '+(busy?'disabled':'')+' onclick="askAI()">'+(busy?(pendingRevision===draftRevision?'正在获取建议…':'等待上次请求结束'):hasComparisonCandidates(trip)?'问 AI ✦':'核对查询条件')+'</button></div>';
}
function tripIsValid(t) {
  try {
    backupRoute(t);
    backupTime(t.deadline);
    backupText(t.train,24);
    checkBackupPrivacy(t);
    return backupDate(t.day)>=offsetDate(0);
  } catch {return false;}
}
function currentConfirmation() {
  if(confirmed && !needsParse && tripIsValid(trip))return true;
  invalidateDraft();
  refreshPlanActions();
  msg('请先核对日期和车站，重新确认出行条件');
  return false;
}
function confirmTrip() {
  if (needsParse) {msg('请先整理出行需求');return;}
  trip.from=trip.from.trim(); trip.to=trip.to.trim();
  if (!tripIsValid(trip)) {
    invalidateDraft();
    refreshPlanActions();
    msg('请核对起终点、出发日期和到达时限'); return;
  }
  confirmed = true;
  render();
  if(typeof autoFare11==='function')autoFare11();
  document.querySelector('.departForm')?.classList.add('checking16');
  light18.focus('#serviceCompare');
}
function swap() {
  [trip.from,trip.to]=[trip.to,trip.from];
  trip.train='';
  delete trip.serviceDate;
  invalidateDraft();
  render();
  document.querySelector('.swapStations')?.focus({preventScroll:true});
  if(document.body&&typeof matchMedia==='function'&&!document.body.classList.contains('still09')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    for(const id of ['from','to'])document.getElementById(id)?.animate?.([{transform:'translateX('+(id==='from'?64:-64)+'%)',opacity:.2},{transform:'none',opacity:1}],{duration:290,easing:'ease-out'});
  }
}
function chineseNumber(s) {
  if (/^\d+$/.test(s)) return Number(s);
  const digits='零一二三四五六七八九';
  s=s.replace(/两/g,'二').replace(/〇/g,'零');
  if (s.includes('十')) {
    const [tens,ones]=s.split('十');
    return (tens?digits.indexOf(tens):1)*10+(ones?digits.indexOf(ones):0);
  }
  return Number([...s].map(c=>digits.indexOf(c)).join(''));
}
function arrivalDeadline(q) {
  const time=q.match(/(凌晨|早上|早晨|上午|中午|下午|傍晚|晚上)?\s*([\d零〇一二两三四五六七八九十]{1,3})\s*(?:[:：]([0-5]\d)|[点时](?:钟)?(半|[\d零〇一二三四五六七八九十]{1,3}分?)?)\s*(?:(?:以|之)?前\s*)?(?:到达?|抵达)/);
  if (!time) return '';
  let hour=chineseNumber(time[2]);
  const min=time[3]?Number(time[3]):time[4]==='半'?30:time[4]?chineseNumber(time[4].replace('分','')):0;
  if (time[1]==='凌晨'&&hour===12) hour=0;
  else if ((['下午','傍晚','晚上'].includes(time[1])||(time[1]==='中午'&&hour<=5))&&hour<12) hour+=12;
  return hour<=23 && min<=59 ? String(hour).padStart(2,'0')+':'+String(min).padStart(2,'0') : '';
}
function parseLocal(sourceText=question) {
  const q=sourceText.trim();
  const leg=q.match(/(?:从|由)([\u3400-\u9fff]{1,20}?)(?:出发)?(?:前往|去往|到达|至|到|去)([\u3400-\u9fff]{1,20})/)
    ||q.match(/([\u3400-\u9fff]{1,20}?)(?:前往|去往|至|到|去)([\u3400-\u9fff]{1,20})/);
  let from='',to='';
  if (leg) {
    from=leg[1].replace(/^.*(?:今天|明天|后天|(?:周|星期)[一二三四五六日天])/,'');
    to=leg[2].split(/希望|想要|最晚|上午|下午|晚上|中午|尽量|需要|出发|当天|当日/)[0];
  }
  let day='';
  const date=q.match(/(?:(\d{4})[-年/])?(\d{1,2})(?:月|[-/])(\d{1,2})(?:日|号)?(?!\d)/);
  const week=q.match(/(下周|本周|这周|周|星期)([一二三四五六日天])/);
  if (date) {
    const today=offsetDate(0), md=date[2].padStart(2,'0')+'-'+date[3].padStart(2,'0');
    const year=date[1]||Number(today.slice(0,4))+Number(md<today.slice(5));
    try {day=backupDate(year+'-'+md);} catch {day='';}
  }
  else if (/后天|明天|今天/.test(q)) day=offsetDate(q.includes('后天')?2:q.includes('明天')?1:0);
  else if (week) {
    const target='一二三四五六日'.indexOf(week[2].replace('天','日')), now=(railCalendar().getUTCDay()+6)%7;
    let delta=target-now;
    if (week[1]==='下周') delta+=7;
    else if (delta<0&&!['本周','这周'].includes(week[1])) delta+=7;
    day=offsetDate(delta);
  }
  const train=q.match(/\b([GCDZTKSY]\d{1,5})\b/i);
  return {from:stationSuggestions[from]||from,to:stationSuggestions[to]||to,day,deadline:arrivalDeadline(q),train:train?train[1].toUpperCase():''};
}
function localPlan() {
  if (!question.trim()) {msg('请先写下出行需求');return;}
  trip=parseLocal();
  needsParse=false;
  invalidateDraft();
  render();
  light18.focus('#review07');
  msg('已整理，请核对具体车站和日期');
}
async function askAI() {
  if (busy||!currentConfirmation()) return;
  // With no dated options the answer is fully determined by the local timetable.
  if(!hasComparisonCandidates(trip)){
    reply=conditions(trip)+'\n\n'+groundedReply('',trip);
    render();
    document.getElementById('aiReply')?.scrollIntoView({block:'nearest'});
    return;
  }
  try {checkBackupPrivacy(question);}
  catch {msg('出行描述中可能含有密钥，请移除后再发送');return;}
  if (!key) {const panel=document.getElementById('kimiPanel');if(panel)panel.open=true;const config=document.querySelector('#config');config.open=true;config.querySelector('input').focus();msg('请输入 Kimi 密钥');return;}
  const {context,prompt}=kimiServicePrompt(trip);
  pendingRevision=draftRevision;
  busy=true; reply=''; render();
  try {
    if (window.RailAndroid) {RailAndroid.ask(key,prompt,context);return;}
    const r=await fetch('https://api.moonshot.cn/v1/chat/completions',{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({model:'kimi-k3.1-pro',stream:true,messages:[{role:'system',content:context},{role:'user',content:prompt}],reasoning_effort:'low',max_completion_tokens:2048}),signal:AbortSignal.timeout(65000)});
    if (!r.ok) {receiveAI('Kimi 返回 '+r.status+'，请检查 Moonshot API Key、余额和模型权限。');return;}
    const answer=await readKimi11(r);
    receiveAI(typeof answer==='string'&&answer.trim()?answer:'Kimi 未返回完整建议，请缩短需求后重试。');
  } catch {receiveAI('暂时无法连接模型服务。你仍可使用本机规划和线路图鉴。');}
}
window.receiveAI=s=>{
  busy=false;
  if (pendingRevision!==draftRevision){
    document.getElementById('aiProgress11')?.remove();
    const button=document.querySelector('#planActions button[onclick="askAI()"]');
    if(button){button.disabled=false;button.textContent=hasComparisonCandidates(trip)?'问 AI ✦':'核对查询条件';}
    return;
  }
  if (confirmed) reply=groundedReply(s,trip);
  if (page==='plan') {
    if (confirmed) {render();document.getElementById('aiReply')?.scrollIntoView({block:'nearest'});}
    else refreshPlanActions();
  }
};
async function copyConditions(id) {
  if(id==null&&!currentConfirmation())return;
  const t=id==null?(confirmed&&trip):record.find(r=>r.id===id);
  if (!t) return;
  const value=conditions(t);
  try {checkBackupPrivacy(value);}
  catch {msg('查询条件中可能含有密钥，请移除后再复制');return;}
  try {
    if (window.RailAndroid?.copyConditions) {RailAndroid.copyConditions(value);msg('已复制查询条件');return;}
    if (navigator.clipboard?.writeText) {await navigator.clipboard.writeText(value);msg('已复制查询条件');return;}
  } catch {}
  const area=document.createElement('textarea');
  area.value=value;
  area.setAttribute('aria-label','查询条件');
  area.style.cssText='position:fixed;top:0;left:0;opacity:0';
  document.body.appendChild(area);
  area.select();
  let copied=false;
  try {copied=document.execCommand('copy');} catch {}
  area.remove();
  if (copied) msg('已复制查询条件');
  else window.prompt('请长按复制查询条件',value);
}

function booking(){if(window.RailAndroid)RailAndroid.book();else window.open('https://www.12306.cn/','_blank','noopener');}
function persist(rows,options={}) {
  const previous=record;
  if(!canWriteRailList('trips'))return false;
  let next;
  try {
    next=normalizeConnectionRecords(normalizeLocalRailList('trips',rows));
    if(typeof stewardA11==='object'){
      stewardA11.clean(next);
      if(!options.reviewed&&!stewardA11.confirmChanges(next))return false;
    }
  } catch {msg('行程内容有误，请核对站名、日期和乘车卡');return false;}
  try {checkBackupPrivacy(next);}
  catch {msg('行程内容中可能含有密钥，请移除后再保存');return false;}
  try {localStorage.setItem(backupKeys.trips,JSON.stringify(next));}
  catch {msg('本机存储不可用，未保存更改');return false;}
  record=next;
ridesChanged09();
  if(typeof trips13==='object')trips13.prune(previous);
  if(typeof data12==='object')data12.prune();
  if(typeof carePrune09==='function')carePrune09(record);
  if(typeof passport11==='object')passport11.prune(record);
  rememberRailWrite('trips',next);
  try{reconcileReminders(record);}catch{msg('行程已保存，系统提醒尚未同步');}
  return true;
}
function saveTrip() {
  if (!currentConfirmation())return;
  const identity=backupTripKey(trip);
  if (record.some(t=>backupTripKey(t)===identity)) {msg('这段行程已经保存');return;}
  const id=nextBackupID(new Set(record.map(t=>t.id)),Date.now());
  const saved={...trip,id};
  if(typeof pinTrain08==='function')pinTrain08(saved);
  if (persist([...record,saved])) {go('trips');light18.saved(id);msg('已保存到本机');}
}
function trips() {
  if(typeof peak15==='object')return peak15.my();
  const head='<div class="head"><div class="k">MY JOURNEYS</div><h1>我的行程</h1></div>'+(typeof personalTools08==='function'?personalTools08():'');
  if (!record.length) return head+backupControls()+'<div class="field empty"><h3>还没有保存的行程</h3><p class="help">选一条想坐的线路，或从出发地开始规划。</p><button class="primary" onclick="go(\'plan\')">规划第一次出行</button></div>';
  return head+(typeof center13==='function'?'<button class="wide" onclick="center13()">全部服务 · 车票核对与换乘 ›</button>':'')+daybookTrips()+backupControls();
}

function removeTrip(id){if(persist(record.filter(t=>t.id!==id))){render();msg('已移除行程');}}
function render(){if(typeof peak15==='object')peak15.frame();if(typeof desk14==='object')requestAnimationFrame(desk14.tick);document.body.dataset.page=page;document.body.classList.toggle('map-mode',page==='atlas'&&detail<0);if(mapUI){mapUI.dispose();mapUI=null;}if(renderer)renderer.dispose();renderer=null;navDraw();view.innerHTML=page==='atlas'?(detail<0?mapContent():lineDetail()):page==='fleet'?(modelIndex<0?museum():specimen()):page==='plan'?plan():page==='transit'?hubPageContent():page==='ai'?aiPage08():trips();light18.mount();const map=document.querySelector('#national');if(map)mapUI=mountMap(map);const model=document.querySelector('#specimen3d');if(model){const f=fleet[modelIndex];renderer=drawTrain(model,/^CR(300|400|450)AF/.test(f.n)?0:1,true,f.n);}const c=document.querySelector('#train');if(c)renderer=drawTrain(c,Math.max(detail,0),detail>=0);}
render();
mountRailHeader();
if(railSnapshots.size<2)msg('部分本机记录读取异常，已暂停写入并保留原数据');
reconcileReminders(record);
startRailCalendar();
