// Stable shortcut IDs: the stored slots of earlier versions keep their positions.
const star16=(()=>{
 const extras=[
 ['compass','出发站天气','sky16.open()'],['date','近期核对','sky16.verify()'],['door','出行助手','openTravel16()'],['ticket','联程导入','openBatch16()'],['swap','门到门比价','openDoor16()'],
 ['compass','出行应急','openRescue16()'],['bell14','提醒中心','openAlerts16()'],['buddy','家庭分享','openFamily16()'],
 ['bag','行李清单','openPack16()'],['atlas','地图模式','explorer17.open()'],['globe','旅行回放','openReplay16()'],
 ['camera','摄影计划','openPhoto16()'],['book','变迁档案','openArchive16()'],['fleet','三维车库','openGarage16()'],
 ['sparkle','连续规划','copilot16.open(question)'],['style','加密备份','shield16.privacy()'],['style','外观设置','settings09()'],
 ['date','时刻核对','openCross13()'],['compass','版本更新','openRelease13()'],['bag','收藏备份','openArchive13()'],
 ['style','桌面组件','openPanels13()'],['window','3D 博物馆','openMuseum13()'],['book','铁路百科','openWiki13()'],
 ['station','沿途变号','openNumber13(trip.train,trip.day)'],['time','票价趋势','openTrend13()'],['bag','出行资料','openKit13()'],
 ['ticket','隐私导入','openVision08("ticket")'],['globe','枢纽地图','openMaps13()'],['station','常用路线','star16.favorites()'],
 ['compass','异常监测','reliable17.open()'],['station','换乘引导','reliable17.steps()'],['bell14','锁屏行程','reliable17.live()'],
 ['ticket','改签决策','planning17.change()'],['date','通勤管理','planning17.commute()'],['sparkle','旅行顾问','planning17.guide()'],
 ['swap','双车地图','explorer17.compare()'],['camera','今昔对照','explorer17.thenNow()'],['window','车窗日记','explorer17.diary()'],
 ['range','探索任务','explorer17.missions()'],['date','区间覆盖','nova17.coverage()']];
 extras.push(...[['bag', '出发管家', 'travel18.open()'], ['swap', '换乘余量', 'travel18.transfer()'], ['bag', '大件行李', 'travel18.luggage()'], ['ticket', '弱网乘车', 'travel18.offline()'], ['time', '旅途续航', 'travel18.battery()'], ['window', '舒适选座', 'travel18.seat()'], ['buddy', '接站会合点', 'travel18.meet()'], ['range', '候补分析', 'travel18.wait()'], ['ticket', '旅行工作台', 'planner18.open()'], ['sparkle', 'Kimi 旅行规划', 'planner18.plan(question)'], ['date', '请假旅行', 'planner18.holiday()'], ['book', '报销管理', 'planner18.claims()'], ['bell14', '车次订阅', 'planner18.watch()'], ['sparkle', '旅途助手', 'planner18.assistant()'], ['atlas', '铁路探索', 'explore18.open()'], ['time', '列车运行图', 'explore18.diagram()'], ['station', '站名拼字', 'explore18.sign()'], ['book', '旅行回忆录', 'explore18.memoir()'], ['camera', '摄影测光', 'explore18.camera()'], ['fleet', '铁路博物馆', 'explore18.museum()'], ['station', '枢纽沙盘', 'explore18.hub()'], ['fleet', '车型进化', 'explore18.timeline()'], ['compass', '识车训练', 'explore18.quiz()'], ['globe', '沿线飞行', 'explore18.terrain()'], ['style', '首页布局', 'light18.edit()'], ['range', '资料雷达', 'light18.audit()'], ['book', '日记与计划备份', 'backup18.open()']]);
 extras.push(['camera','离线站房照片','light18.photos()']);
 shortcuts09.push(...extras.filter(v=>v[1]!=='隐私导入'&&!shortcuts09.some(old=>old[2]===v[2])));
 preferences09=getSettings09();
 function find(){
  return extras.map(([i,n,fn],k)=>[n,['天气 背景 雨雪','时刻核对 数据 车次','旅途','批量 车票 粘贴 分段 换座','接驳 成本 通勤 费用','误车 错过 应急','通知 换座','分享 家人 接站','行李 打包','星轨 跟车','回放 轨迹','摄影 太阳','历史 建设','模型 收藏 3D','Kimi AI 偏好','加密 轨迹 隐私','主题 星空'][k]||({'日记与计划备份':'数据保险箱 语音 加密备份 恢复 日记','识车训练':'识车挑战 猜车型','沿线飞行':'山河航线 地形','摄影测光':'摄影测光台 快门','枢纽沙盘':'立体枢纽 3D','铁路博物馆':'车型实验室','车型进化':'车型进化与编组','换乘余量':'换乘试算 换乘倒计时 赶车大字 停检','出发管家':'出发检查 行李 接站','旅行工作台':'安排行程 备选 计划 费用 预算','资料雷达':'查时刻覆盖 票价 有效期','首页布局':'单手操作 户外 高对比 大字','锁屏行程':'通知 动态岛 乘车','旅行顾问':'Kimi AI 旅行日记 摄影 复盘','改签决策':'退票 替代车次','双车地图':'车次对比 路线对比 线路对比','异常监测':'风险 变化 晚点','区间覆盖':'时刻 资料 缺失','车窗日记':'录音 照片 分享','今昔对照':'照片 摄影'}[n]||n),()=>invoke(fn)]);
 }
 function invoke(fn){
  const el=document.createElement('button');el.hidden=true;el.setAttribute('onclick',fn);document.body.append(el);try{el.click();}finally{el.remove();}
 }
 function favorites(){selectTab('plan');const f=document.getElementById('favList');if(!favoriteRoutes.length)msg('在行程卡收藏一条路线后即可重查');else f?.scrollIntoView({block:'center'});}
 function directory(){
  const order=['出行','乘车','探索','收藏','设置'];
  const titles=['查询、购票和接驳','车票、换乘与提醒','铁路地图与图鉴','足迹和个人作品','资料、设备与隐私'];
  function classify(v){
   if(/资料更新|数据中心|备份|设置|区间覆盖|隐私|应用锁|组件|时刻核对|时刻更新|版本更新/.test(v))return 4;
   if(/回忆录|站名拼字|今昔对照|摄影册|车库|回放|作品馆|我的|纪念|勋章|护照|收藏|任务|重逢/.test(v))return 3;
   if(/铁路探索|运行图|沿线飞行|车型进化|识车训练|地图|补线|拍照|图鉴|模拟|驾驶|沙盘|摄影|档案|车组|博物|百科|挑战|纵断|识列车|变迁/.test(v))return 2;
   if(/出发管家|旅途续航|舒适选座|异常监测|锁屏行程|车站服务|提醒|换座|应急|换乘|车窗|乘车|晚点|时轴|出行资料|同乘|同行|仪表|到站|接站|行李|家庭|寄存|出行检查|核对车票|变号|末班/.test(v))return 1;
   return 0;
  }
  const groups=order.map(()=>[]),used=new Set();
  for(const v of [...extras.slice(2),...extras.slice(0,2),...shortcuts09]){
   if(['全部服务','隐私导入'].includes(v[1])||used.has(v[2])||v[2]==='desk14.alerts()')continue;
   used.add(v[2]);groups[classify(v[1])].push(v);
  }
  const d=toolDialog08('全部服务',`<section class="mod12 center13 service16"><input type="search" aria-label="搜索服务" placeholder="搜索工具，如换座、摄影、备份"><div class="tabs16">${order.map((n,i)=>'<button data-i="'+i+'">'+n+'</button>').join('')}</div><div data-menu></div></section>`,'center13');
  const field=d.querySelector('input'),box=d.querySelector('[data-menu]'),buttons=[...d.querySelectorAll('[data-i]')];
  let i=0;
  const aliases=new Map(find().map(([name,words])=>[name,words]));
  function show(){
   const q=field.value.trim().toLowerCase();
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(!q&&i===j)));
   const items=q?groups.flat().filter(x=>(x[1]+' '+(aliases.get(x[1])||'')).toLowerCase().includes(q)):groups[i];
   box.innerHTML=`<p>${q?items.length+' 项匹配':titles[i]}</p><div class="panelGrid11">${items.map(v=>quick08(...v)).join('')}</div>`;
   box.querySelectorAll('button').forEach((b,j)=>{b.removeAttribute('onclick');b.onclick=()=>{closeRailDialog(d);invoke(items[j][2]);};});
  }
  field.oninput=show;buttons.forEach((b,j)=>b.onclick=()=>{i=j;field.value='';show();});show();
 }
 const btn=(s,k,id)=>`<button onclick="${k}(${Number(id)})">${s}</button>`;
 function delay(t,c){
  const key=JSON.stringify([t.id,t.day,t.train,t.from,t.to,c.dep,c.arrDay,c.arr]),r=pref09('tc-punctual15',[]);
  return Array.isArray(r)&&r.find(x=>x?.key===key&&Number.isInteger(x.delay)&&x.delay>=0&&x.delay<=1440&&x.at<=Date.now()&&x.at>Date.now()-3*3600000)?.delay||0;
 }
 function scene(t,c,now,s,st,next){
   if(st==='已取消'||st==='已完成')return '';
   let label,html,warning=false;
   const arrived=connectionMinute(c.arrDay,c.arr),late=delay(t,c),eta=arrived==null?null:arrived+late;
   if(s.phase==='finished'&&late&&eta>now)s={...s,phase:'travel',remaining:eta-now};
   if(s.phase==='upcoming'&&s.remaining<=30){
     label=st==='计划行程'?'车票待确认 · 请立即核对':s.remaining<=10?'临近发车 · 请核对是否已停检':'准备检票 · 请查看站内大屏';
     warning=s.remaining<=10;
     html=btn('核对车票','openAudit13',t.id)+btn('误车预案','openRescue16',t.id);
   }else if(eta!==null&&next&&!trips13.closed(next)&&['travel','finished'].includes(s.phase)&&eta-now<=60&&eta-now>=-120){
     const n=daybookDefaults(next),at=connectionMinute(next.day,n.dep);
     if(at==null)return '';
     const same=stationName(t.to)===stationName(next.from),change=typeof seatNext16==='function'&&seatNext16(t)?.id===next.id;
     const gap=transferSummary(t,next),m=change?null:travel18.live(t,next,gap);
     warning=!change&&!m?.done&&(!Number.isFinite(m?.slack)||m.slack<=5);
     label=change?'同车分票 · 下一段请核对座位':(same?'同站换乘':'跨站至 '+displayStation(next.from))+' · '+travel18.summary(m,gap);
     label+='\n'+(next.day===offsetDate(0)?'':next.day.slice(5)+' ')+n.dep+' 计划发车'+(change&&late?' · 实际时间请听车内广播':'');
     html=change?btn('下一段座位','openHomeCard',next.id)+btn('查看提醒','openAlerts16',t.id):btn('换乘计时','openTransfer13',t.id)+btn(warning?'备用方案':'换乘指引',warning?'openRescue16':'reliable17.steps',t.id);
   }else if(eta!=null&&s.phase==='travel'&&eta-now<=15){
     label='准备下车 · 检查行李架、随身物品';html=btn('行李清单','openPack16',t.id)+btn('到站交通','openKit13',t.id);
   }else if(eta!=null&&s.phase==='travel'&&late){
     label='手动核对 · 到达时间有变化时请更新晚点';
     html=btn('更新晚点','openDelay15',t.id)+btn('全程时间轴','openTimeline15',t.id);
   }else return '';
   return `<section class="scene13 ready16 ${warning?'warn16':''}"><b>${esc(label)}</b><div class="grid08">${html}</div></section>`;
 }
 function signal(){
   const n=navigator.connection;
   return navigator.onLine!==false&&(n?.saveData||['slow-2g','2g'].includes(n?.effectiveType))?'<button class="wide" onclick="openKit13()">弱网 · 优先使用本机乘车资料 ›</button>':'';
 }
 function refresh(){
   const t=document.querySelector('#todayTrip');if(t){t.innerHTML=nextDepartureCard();desk14.tick();}
   const s=document.getElementById('signal16');if(s)s.innerHTML=signal();
 }
 function light(){
   const h=railCalendar().getUTCHours();document.body.dataset.sky16=h<5||h>=19?'night':h<8?'dawn':h<17?'day':'dusk';
 }
 window.addEventListener('delay16',refresh);
 window.addEventListener('reserve17',refresh);
 window.addEventListener('load',light);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)light();});
 navigator.connection?.addEventListener?.('change',refresh);
 return {scene,delay,directory,signal,find,favorites,light};
})();

