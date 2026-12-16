// User-selected, locally stored preferences. No user text is evaluated.
Object.assign(railIcons,{
 style:'<path d="M3 7h5m4 0h9M3 17h10m4 0h4"/><circle cx="10" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-3 5-5 3 3-5z"/>',
 book:'<path d="M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
 window:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M3 17l5-5 3 3 4-6 6 7"/><circle cx="8" cy="8" r="1"/>',
 buddy:'<circle cx="8" cy="8" r="3"/><path d="M2 20v-2c0-6 12-6 12 0v2M15 5a3 3 0 0 1 0 6m1 3q6 0 6 6"/>',
 bag:'<rect x="4" y="6" width="16" height="15" rx="3"/><path d="M8 6V3h8v3M8 14l3 3 5-6"/>',
 range:'<circle cx="12" cy="12" r="2"/><path d="M12 2a10 10 0 1 0 10 10m-10-6a6 6 0 1 0 6 6M12 12l9-9"/>'
});
const shortcuts09=[
 ['door','全程规划','openDoor08()'],['station','查车站','hubShortcut08(false)'],['metro','查地铁','hubShortcut08(true)'],
 ['camera','识列车',"openVision08('train')"],['range','出行圈','openRange09()'],['window','车窗导览','openViews09()'],
 ['book','知识挑战','openQuiz09()'],['compass','摄影册','openLens09()'],['ticket','导入车票',"openVision08('ticket')"],
 ['buddy','双人会合',"openRange09('meet')"],['date','周末旅行',"openRange09('weekend')"],['bag','出行检查',"openCare09(null,'pack')"],
 ['time','晚点应急','openCare09(null)'],['atlas','末班地铁',"openCare09(null,'metro')"],
 ['globe','运行沙盘','openReplay11()'],['book','铁路护照','passport11.open()'],['swap','省钱中转','openPlanner11()'],
 ['station','接站模式','openPickup11()'],['time','出门时间','openLeave11()'],['atlas','工程档案',"openRange09('build')"],
 ['date','时刻更新','openSchedule11()'],['time','夕发朝至',"openPlanner11('night')"],['fleet','查车组','trainset11.open()'],
 ['window','纵断面','openProfile11()'],['atlas','铁路地图',"selectTab('atlas')"],['search','查车次','timetableLookup08()'],
 ['window','防晒选座','sun12.open()'],['compass','驾驶室','openCab12()'],['date','数据中心','openData12()'],['bag','查寄存','openStorage12()'],['globe','专题地图','openAtlas12()'],['camera','摄影助手','openPhoto12()'],['book','收藏册','collect12.open()'],['swap','通勤助手','openCommute12()'],['bag','全程费用','openCost12()'],['date','周末规划','openWeekend12()']
];
shortcuts09.push(['date','一日往返','openDay13(question)'],['swap','换乘计时','openTransfer13()'],['ticket','核对车票','openAudit13()'],['range','实时仪表','openGps13()'],['book','全部服务','center13()'],['atlas','补线旅行','openGap13()'],['camera','作品馆','openGallery13()']);
function pref09(name,init){
 try{return JSON.parse(localStorage.getItem(name))||init;}catch{return init;}
}
const defaults09=()=>({theme:'orbital',smart16:true,eco:false,automatic:false,solar15:false,learn15:false,large:false,oled:false,glow:true,motion:true,haptic:false,slots:[25,2,1,40]});
function getSettings09(){
 const v=pref09('tc-style09',{}),p=defaults09();
 if(['blue','silver','green','purple','red','dawn','ice','neon','aurora','titan','carbon','galaxy','sundown','polar','orbital','jade18','pulse18'].includes(v.theme))p.theme=v.theme;
 for(const k of ['large','oled','glow','motion','haptic','eco','automatic','solar15','learn15','smart16'])if(typeof v[k]==='boolean')p[k]=v[k];
 if(Array.isArray(v.slots)&&v.slots.length===4&&new Set(v.slots).size===4&&v.slots.every(i=>Number.isInteger(i)&&shortcuts09[i]))p.slots=v.slots;
 return p;
}
let preferences09=getSettings09();
function setTheme09(p){
 const b=document.body;
 b.dataset.theme=p.oled?'black':p.solar15&&typeof peak15==='object'?peak15.theme(p):p.automatic&&typeof matchMedia==='function'&&matchMedia('(prefers-color-scheme: light)').matches?'silver':(p.automatic&&['silver','red','ice'].includes(p.theme)?'blue':p.theme);
 b.dataset.star=b.dataset.theme;
 if(p.automatic&&['titan','polar'].includes(p.theme)&&b.dataset.theme===p.theme)b.dataset.star='blue';
 b.dataset.theme=({aurora:'blue',titan:'silver',carbon:'blue',orbital:'blue',jade18:'blue',pulse18:'blue',galaxy:'blue',sundown:'dawn',polar:'ice'})[b.dataset.star]||b.dataset.star;
 const autoEco=p.smart16!==false&&((navigator.deviceMemory||8)<=3||(navigator.hardwareConcurrency||8)<=4||navigator.connection?.saveData===true);
 b.classList.toggle('eco11',!!p.eco||autoEco);
 b.classList.toggle('large09',p.large);
 b.classList.toggle('still09',p.oled||p.eco||autoEco||!p.motion);
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content',({blue:'#061122',purple:'#180e32',red:'#a20e26',green:'#0b2c21',silver:'#e7edf4',black:'#000000',ice:'#e7f6ff',neon:'#110826',dawn:'#351e1c'})[b.dataset.theme]);
}
function homeTools09(){
 return '<div class="shortcuts08">'+preferences09.slots.map(i=>quick08(...shortcuts09[i])).join('')+'</div>';
}
function discovery09(){
 return `<section class="feature09"><div><h2>旅行灵感</h2><button onclick="settings09()">自定义首页 ${railIcon('style')}</button></div>
 <button class="window09" onclick="openViews09()"><small>京沪高铁　/　车窗导览</small><strong>下一站，窗外有什么？</strong><span>沿途城市与桥梁　→</span></button>
 <div class="shortcuts08">${[4,9,10,6].map(i=>quick08(...shortcuts09[i])).join('')}</div></section>`;
}
function myTools09(){
 return `${typeof dash12==='object'?dash12.my():''}<div class="my09"><button onclick="passport11.open()">${railIcon('book')} 铁路电子护照</button><button onclick="openSchedule11()">${railIcon('date')} 时刻更新</button><button onclick="openLens09()">${railIcon('camera')} 铁路摄影册</button><button onclick="openQuiz09()">${railIcon('book')} 知识挑战</button>
 <button onclick="openRange09('heat')">${railIcon('atlas')} 足迹热力图</button><button onclick="settings09()">${railIcon('style')} 外观与首页</button></div>`;
}
function settings09(){
 const v={...preferences09,slots:[...preferences09.slots]};
 const d=toolDialog08('外观与首页','<div class="prefs09"></div>','settings09');
 const root=d.querySelector('.prefs09');
 function draw(){
  root.innerHTML=`${typeof optionalReady12==="function"&&optionalReady12()?'<button class="wide" onclick="openOptional12()">离线补充包 · 导入与管理</button>':""}<div class="toolsLayout18"><h3>列车主题</h3><button type="button" onclick="light18.edit()">首页布局与户外模式 ›</button></div>
  <div class="swatches09">${[['orbital','星际银蓝'],['jade18','山河青绿'],['pulse18','都市流光'],['galaxy','星河领航'],['sundown','落日远征'],['polar','极地银翼'],['blue','深空蓝 Pro'],['silver','复兴银 Pro'],['green','经典绿皮'],['purple','极光紫'],['red','中国铁路红'],['dawn','晨曦金'],['ice','冰川蓝'],['neon','赛博霓虹'],['aurora','深海极光'],['titan','钛金银翼'],['carbon','暗夜赤焰']].map(([id,name])=>`<button data-look="${id}" aria-pressed="${!v.oled&&v.theme===id}"><i></i>${name}</button>`).join('')}</div>
  ${[['solar15','日出日落主题','按所选出发站的日照时间切换，缺坐标时使用 06–18 时'],['learn15','常用工具优先','在本机统计工具使用次数，自动排列四个快捷位'],['automatic','跟随系统','浅色时用复兴银，深色时用已选深色主题'],['smart16','自动降低特效','低内存、四核及以下或系统节省流量时自动精简动画'],['eco','低性能模式','减轻地图和 3D 负担，关闭装饰动效'],['oled','OLED 纯黑','使用黑色底，关闭动效与发光'],['large','长辈模式','放大文字和常用按钮'],['haptic','轻触反馈','安卓轻振，跟随系统触觉设置'],['motion','动态效果','启动列车、流光与乘车卡翻转'],['glow','线路发光','突出地图中已选择的线路']].map(([id,title,note])=>`<label class="prefToggle09"><span>${title}<small>${note}</small></span><input type="checkbox" name="${id}" ${v[id]?'checked':''} ${v.oled&&['motion','glow'].includes(id)?'disabled':''}></label>`).join('')}
  <div class="grid08"><button onclick="openData12()">数据中心</button><button onclick="journey12.health()">安卓运行检测</button></div>
  ${typeof optionalReady12==='function'&&optionalReady12()?'<button class="wide" onclick="openOptional12()">导入离线资源</button>':''}
  <div class="grid08"><button onclick="openRelease13()">检查新版本</button><button onclick="openPanels13()">桌面组件</button></div><button class="wide" onclick="openSchedule11()">时刻更新与 Wi-Fi 设置 ›</button>
  <div class="grid08"><button onclick="openPrivacy15()">隐私与应用锁</button><button onclick="showRailInfo()">关于铁程</button></div><button class="wide" onclick="sky16.open()">出发站天气与动态背景</button><button class="wide" onclick="shield16.privacy()">备份加密与定位清理</button><h3>首页快捷入口</h3><p class="help">从左到右选择四项。重复选择会交换位置。</p>
  <div class="grid08">${v.slots.map((k,i)=>`<label>位置 ${i+1}<select data-slot="${i}">${shortcuts09.map((item,j)=>`<option value="${j}" ${k===j?'selected':''}>${item[1]}</option>`).join('')}</select></label>`).join('')}</div>
  <div class="actions"><button data-reset>恢复默认</button><button class="primary" data-save>保存设置</button></div>`;
  root.querySelectorAll('[data-look]').forEach(x=>x.onclick=()=>{v.theme=x.dataset.look;v.solar15=false;v.oled=false;v.automatic=false;setTheme09(v);draw();});
  root.querySelectorAll('input').forEach(x=>x.onchange=()=>{v[x.name]=x.checked;if(x.checked&&x.name==='solar15')v.automatic=v.oled=false;if(x.checked&&['automatic','oled'].includes(x.name))v.solar15=false;if(x.name==='automatic'&&x.checked){v.oled=false;if(['silver','red','ice'].includes(v.theme))v.theme='blue';}if(x.name==='oled'&&x.checked)v.automatic=false;setTheme09(v);if(['automatic','oled','solar15'].includes(x.name))draw();});
  root.querySelectorAll('select').forEach(x=>x.onchange=()=>{const i=Number(x.dataset.slot),k=Number(x.value),j=v.slots.indexOf(k);if(j>=0)v.slots[j]=v.slots[i];v.slots[i]=k;draw();});
  root.querySelector('[data-reset]').onclick=()=>{Object.assign(v,defaults09());setTheme09(v);draw();};
  root.querySelector('[data-save]').onclick=()=>{
   try{localStorage.setItem('tc-style09',JSON.stringify(v));}catch{msg('本机存储不足，未修改设置');return;}
   preferences09=v;setTheme09(v);closeRailDialog(d);
   const row=document.querySelector('.homeAside>.shortcuts08');
   if(row)row.outerHTML=typeof peak15==='object'?peak15.shortcuts():homeTools09();
   if(page==='atlas'&&mapUI)mapUI.draw();
   msg('外观和首页已更新');
  };
 }
 draw();d.addEventListener('close',()=>setTheme09(preferences09),{once:true});
}
function cardBar09(t){
 const id=Number(t.id);
 return `<div class="travel09"><button class="travelMain09" onclick="openCare09(${id})">${railIcon('time')} 晚点与换乘</button>
 <button onclick="openCare09(${id},'metro')">${railIcon('metro')} 末班地铁</button>
 <button onclick="openViews09(${id})">${railIcon('window')} 车窗导览</button>
 <button class="more09" onclick="flip09(${id})">翻面 · 更多 ↻</button></div>`;
}
function flip09(id){
 const t=record.find(r=>r.id===id);if(!t)return;
 const c=daybookDefaults(t);
 const d=toolDialog08('乘车工具',`<section class="ticketBack09"><small>${esc(t.day)}　${esc(t.train||'铁路出行')}</small>
  <h2>${esc(t.from)} → ${esc(t.to)}</h2><p>${esc(c.dep||'—')} 发　·　${esc(c.arr||'—')} 到</p></section>
  <div class="travel09">
  ${[['pack','出行检查','bag'],['family','同行人','buddy'],['access','无障碍出行','compass'],['delay','晚点应急','time'],['metro','末班地铁','metro']].map(([k,s,i])=>`<button onclick="openCare09(${id},'${k}')">${railIcon(i)}${s}</button>`).join('')}
  <button onclick="openViews09(${id})">${railIcon('window')}车窗导览</button>
  <button onclick="openBundle09(${id})">${railIcon('down')}离线旅行包</button>
  <button onclick="openWidget09(${id})">${railIcon('ticket')}桌面与锁屏</button></div>
  <button class="wide" onclick="closeRailDialog(this.closest('dialog'))">↻ 翻回乘车卡</button>`,'flip09');
 d.classList.add('flipping09');
}
function countdown09(t,c){
 const dep=Date.parse(t.day+'T'+c.dep+':00+08:00'),arr=Date.parse(c.arrDay+'T'+c.arr+':00+08:00');
 const now=Date.now(),target=dep>now?dep:arr;
 if(!Number.isFinite(dep)||!(target>now))return '';
 const n=Math.ceil((target-now)/1000);
 return (dep>now?'距计划发车 ':'距计划到达 ')+[Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(x=>String(x).padStart(2,'0')).join(':');
}
function todayBar09(t,c){
 return `<div class="today09"><strong id="count09">${countdown09(t,c)}</strong><button onclick="openCare09(${Number(t.id)},'pack')" id="packHint09">${esc(typeof careSummary09==='function'?careSummary09(t):'出行检查')} ›</button></div>`;
}
function updateToday09(){
 if(document.hidden||typeof page==='undefined'||page!=='plan')return;
 const future=document.querySelector('[data-upcoming] strong');
 if(future){const t=record.find(r=>r.id===Number(future.closest('[data-upcoming]').dataset.upcoming));if(t)future.textContent=countdown09(t,daybookDefaults(t));}
 const el=document.getElementById('count09');if(!el)return;
 const item=record.find(t=>t.id===Number(el.closest('[data-today-id]')?.dataset.todayId));if(!item)return;
 const c=daybookDefaults(item);
 el.textContent=countdown09(item,c);
 if(typeof careSummary09==='function')document.getElementById('packHint09').textContent=careSummary09(item)+' ›';
}
const pinKey09='tc-widget09';
function widgetRow09(t,p){
 const c=daybookDefaults(t),dep=Date.parse(t.day+'T'+c.dep+':00+08:00'),arr=Date.parse(c.arrDay+'T'+c.arr+':00+08:00');
 if(!Number.isFinite(dep))return {};
 return {id:String(t.id),train:t.train||'铁程',dep,arr:arr>dep?arr:0,route:t.from+' → '+t.to,when:t.day.slice(5)+' '+c.dep+' 发',
 seat:p.seat===true?[c.carriage&&c.carriage+' 车',c.seat].filter(Boolean).join(' '):'',lock:p.lock===true};
}
function syncWidget09(rows){
 if(!window.RailAndroid?.widgetCard)return false;
 try{
  const p=pref09(pinKey09,{}),t=rows.find(r=>r.id===p.id&&!(typeof trips13==='object'&&trips13.closed(r)));
  if(!t&&p.id)localStorage.removeItem(pinKey09);
  const row=t?widgetRow09(t,p):{};
  if(row.arr&&typeof reliable17==='object'){
    const v=reliable17.info(t);
    if(v.late){row.eta=v.eta;row.expires=v.expires;}
  }
  return RailAndroid.widgetCard(JSON.stringify(row));
 }catch{return false;}
}
function openWidget09(id){
 const t=record.find(r=>r.id===id);if(!t)return;
 const p=pref09(pinKey09,{}),here=p.id===id,ok=!!window.RailAndroid?.widgetCard,c=daybookDefaults(t);
 const d=toolDialog08('桌面与锁屏',`<div class="ticketBack09"><small>${esc(t.train||'铁程')}　·　${esc(t.day)}</small><h2>${esc(t.from)} → ${esc(t.to)}</h2><strong>${esc(c.dep||'待填写')} 发</strong></div>
 <p class="help">${ok?'设定一张乘车卡，在桌面显示车次、区间和北京时间倒计时。改签后会同步更新。':'请在安卓安装版里使用桌面小组件和锁屏通知。'}</p>
 <label class="prefToggle09">桌面显示我的车厢座位<input type="checkbox" name="seat" ${here&&p.seat===true?'checked':''}></label>
 <label class="prefToggle09">锁屏显示车次与区间<input type="checkbox" name="lock" ${here&&p.lock===true?'checked':''}></label>
 <p class="help">此处开启后将替换动态锁屏，车次与区间对他人可见，不展示座位。系统权限、节电和桌面设置可能影响刷新，请以票面时间为准。</p>
 <button class="wide primary" data-select ${!ok||!c.dep?'disabled':''}>${c.dep?(here?'更新展示':'设为展示卡'):'请先填发车时间'}</button>
 <button class="wide" onclick="reliable17.live(${Number(id)})">仅显示时间 · 动态锁屏设置</button><button class="wide" data-widget ${!ok?'disabled':''}>添加安卓桌面小组件</button>
 <button class="wide" data-clear ${here?'':'hidden'}>取消展示与锁屏通知</button><p role="status"></p>`,'widget09');
 const status=d.querySelector('[role=status]'),clear=d.querySelector('[data-clear]');
 function storePin(value){
  try{localStorage.setItem(pinKey09,JSON.stringify(value));}catch{status.textContent='设置保存失败，请检查本机存储。';return;}
  if(value.lock)RailAndroid.liveJourney17?.('stop');
  status.textContent=syncWidget09(record)?(value.id?'展示卡已更新。可添加桌面组件。':'已取消展示。'):'安卓暂未确认，请重新打开铁程。';
  clear.hidden=!value.id;
  if(value.lock){
   if(!RailAndroid.remindersAllowed()){RailAndroid.requestReminderPermission();status.textContent='请允许锁屏通知并检查系统锁屏显示设置。';}
   else if((widgetRow09(t,value).arr||widgetRow09(t,value).dep)<=Date.now())status.textContent='已过计划时间，仅更新桌面卡。';
  }
 }
 d.querySelector('[data-select]').onclick=()=>storePin({id,seat:d.querySelector('[name=seat]').checked,lock:d.querySelector('[name=lock]').checked});
 clear.onclick=()=>{storePin({});d.querySelectorAll('input').forEach(el=>el.checked=false);};
 d.querySelector('[data-widget]').onclick=()=>{
   if(pref09(pinKey09,{}).id!==id){status.textContent='请先将此行程设为展示卡。';return;}
   if(!RailAndroid.pinRailWidget?.())status.textContent='请长按安卓桌面空白处，在小组件里选「铁程 · 乘车卡」。';
 };
}
if(typeof document!=='undefined'&&document.body){
 setTheme09(preferences09);
 if(typeof setInterval==='function')setInterval(updateToday09,1000);
 if(preferences09.motion&&!preferences09.oled&&!preferences09.eco&&typeof matchMedia==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  // A single brief start animation. It never locks taps or hides the controls.
  document.body.classList.add('arrive09');setTimeout(()=>document.body.classList.remove('arrive09'),1150);
 }
}

