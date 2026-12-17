// 逐光远行 · 首页与本机数据诊断
const light18=(()=>{
 const decks=[
  ['出发管家','查换乘、行李和接站','bag','travel18.open()'],
  ['旅行工作台','排车次、算预算','ticket','planner18.open()'],
  ['铁路探索','看运行图、记旅程','atlas','explore18.open()'],
  ['资料雷达','查时刻覆盖和票价','range','light18.audit()'],
  ['换乘余量','试算晚点和步行余量','swap','travel18.transfer()'],
  ['请假旅行','假期 · 时间 · 预算','date','planner18.holiday()'],
  ['车窗日记','照片 · 文字 · 语音','window','explorer17.diary()'],
  ['数据保险箱','日记 · 计划 · 偏好','book','backup18.open()']
 ];
 const defaults=()=>({items:[0,1,2,3],contrast:false,hand:false});
 function prefs(){
  const v=pref09('tc-light18',{}),p=defaults();
  if(Array.isArray(v.items)&&v.items.length<=decks.length&&new Set(v.items).size===v.items.length&&v.items.every(i=>Number.isInteger(i)&&decks[i]))p.items=v.items;
  p.hand=v.hand===true;p.contrast=v.contrast===true;return p;
 }
 const btn=(i)=>{const [name,desc,icon,cmd]=decks[i];return '<button onclick="'+cmd+'"><span>'+railIcon(icon)+'</span><b>'+name+'</b><small>'+desc+'</small></button>';};
 function routes(){
  return '<div class="routes07" role="group" aria-label="常用出行操作">'+
   '<button data-trial07 onclick="light18.trial()">'+railIcon('swap')+'换乘试算</button>'+
   '<button data-explore07 onclick="explore18.open()">'+railIcon('atlas')+'铁路探索</button>'+
   '<button aria-label="门到门比价" onclick="openDoor16()">'+railIcon('compass')+'门到门</button>'+
   '<button aria-label="旅行工作台，安排车次和预算" onclick="planner18.open()">'+railIcon('ticket')+'工作台</button></div>';
 }
 function trial(){
  const d=toolDialog08('换乘试算','<section class="mod12 r17"><div class="r17body"></div></section>','trial18');
  travel18.trial(d);
 }
 function refreshNext(){
  const box=document.getElementById('next07');
  if(!box)return;
  const ticket=document.querySelector('#todayTrip [data-phase]');
  const html=ticket&&ticket.dataset.phase!=='finished'?'':upcoming11();
  if(box.innerHTML!==html&&!box.contains(document.activeElement))box.innerHTML=html;
 }
 function focus(selector,scroll=true){
  const el=document.querySelector(selector);if(!el)return;
  if(!el.matches('input,button,textarea,summary'))el.tabIndex=-1;
  el.focus({preventScroll:true});
  if(scroll)el.scrollIntoView({block:'start',behavior:'instant'});
 }
 function review(){
  return '<div id="review07" role="group" aria-label="核对出行条件"><div><b>2　核对条件</b><button onclick="selectTab(\'ai\')">修改需求</button></div>'+
   '<p>'+esc(trip.day||'日期待选')+' · '+esc(trip.from||'出发站待选')+' → '+esc(trip.to||'到达站待选')+
    (trip.deadline?' · '+esc(trip.deadline)+' 前到':'')+'</p></div>';
 }
 function direct(){
  question='';needsParse=false;invalidateDraft();dash12.daily();selectTab('plan');
  const other=document.querySelector('.other14');if(other)other.open=true;
  focus('.departForm');
 }
 function mode(){
  let offline=navigator.onLine===false;
  try{if(window.RailAndroid?.online15)offline=!RailAndroid.online15();}catch{}
  const label=(offline?'离线可用':'本机可用')+' · '+(key?'已填写密钥':'未配置 Kimi');
  const el=document.getElementById('localMode07');
  if(el&&el.textContent!==label)el.textContent=label;
  return label;
 }
 function board(){
  return '<section class="board18"><div><h3>随行工具</h3><button class="all07" onclick="center13()">全部服务 ›</button><button aria-label="编辑随行工具与单手菜单" onclick="light18.edit()">'+railIcon('style')+' 编辑</button></div><section>'+prefs().items.map(btn).join('')+'</section></section>';
 }
 function edit(){
  const d=toolDialog08('首页布局','<div class="edit18"><p>选择展示的工具，使用箭头调整顺序。</p><section></section><div class="grid08"><button data-reset>恢复默认</button><button class="primary" data-save>保存布局</button></div></div>','layout18');
  const out=d.querySelector('.edit18 section');let v=prefs();
  const draw=()=>{
   out.innerHTML=['contrast','hand'].map((k,i)=>'<label class="prefToggle09">'+(i?'单手操作 · 底部快捷菜单':'户外模式 · 高对比大字')+'<input type="checkbox" data-switch="'+k+'" '+(v[k]?'checked':'')+'></label>').join('')+
    [...v.items,...decks.map((_,i)=>i).filter(i=>!v.items.includes(i))].map((i,j)=>{
     const active=v.items.includes(i),n=decks[i][0];
     return '<div class="row18"><label><input type="checkbox" data-id="'+i+'" '+(active?'checked':'')+'>'+n+'</label>'+(active?[-1,1].map(k=>'<button aria-label="'+(k<0?'上移':'下移')+n+'" data-shift="'+k+'" data-i="'+j+'" '+(v.items[j+k]==null?'disabled':'')+'>'+(k<0?'↑':'↓')+'</button>').join(''):'')+'</div>';
    }).join('');
  };
  out.onchange=e=>{const t=e.target.dataset;if(t.switch)v[t.switch]=e.target.checked;else if(t.id!=null){const i=+t.id;v.items=e.target.checked?[...v.items,i]:v.items.filter(j=>j!==i);draw();out.querySelector('[data-id="'+i+'"]').focus({preventScroll:true});}};
  out.onclick=e=>{const el=e.target.closest('[data-shift]');if(!el)return;const i=+el.dataset.i,j=i+(+el.dataset.shift);[v.items[i],v.items[j]]=[v.items[j],v.items[i]];draw();const next=out.querySelector('[data-i="'+j+'"][data-shift="'+el.dataset.shift+'"]');(next.disabled?out.querySelector('[data-i="'+j+'"]:enabled'):next)?.focus();};
  d.querySelector('[data-reset]').onclick=()=>{v=defaults();draw();};
  d.querySelector('[data-save]').onclick=()=>{
   try{localStorage.setItem('tc-light18',JSON.stringify(v));}catch{return msg('存储空间不足，设置未保存');}
   closeRailDialog(d);apply();const b=document.querySelector('.board18');if(b)b.outerHTML=board();msg('首页布局已更新');
  };draw();
 }
 function apply(){
  const p=prefs(),b=document.body;
  b.classList.toggle('contrast18',p.contrast);b.classList.toggle('hand18',p.hand);
  const h=new Date(Date.now()+28800000).getUTCHours();b.dataset.hour18=h<6||h>=19?'night':h<8||h>=17?'dusk':'day';
  let el=document.querySelector('#quick18');
  if(!p.hand){el?.remove();return;}
  if(!el){el=document.createElement('button');el.id='quick18';el.setAttribute('aria-label','打开单手菜单');el.innerHTML=railIcon('compass')+'菜单';el.onclick=quick;document.querySelector('nav').append(el);}
 }
 function quick(){
  const d=toolDialog08('随行菜单','<div class="grid08"><button onclick="travel18.open()">出发管家</button><button onclick="travel18.transfer()">换乘余量</button><button onclick="travel18.offline()">离线乘车</button><button onclick="planner18.open()">旅行工作台</button><button onclick="star16.directory()">全部服务</button><button onclick="light18.edit()">首页布局</button></div>','quickMenu18');
  d.querySelector('.grid08').addEventListener('click',e=>{if(e.target.closest('button'))closeRailDialog(d);},true);
 }
 function cabin(id){
  const t=nova17.get(id);if(!t)return;
  toolDialog08(esc(t.train||'乘车卡')+' · 随行菜单','<div class="grid08">'+[['出发管家','travel18.open'],['换乘余量','travel18.transfer'],['弱网乘车','travel18.offline'],['接站会合','travel18.meet'],['改签决策','planning17.change'],['锁屏行程','reliable17.live']].map(([n,f])=>'<button onclick="'+f+'('+Number(id)+')">'+n+'</button>').join('')+'<button onclick="planner18.watch(nova17.get('+Number(id)+'))">订阅车次</button><button onclick="nova17.flip('+Number(id)+')">翻面看经停</button><button onclick="explore18.diagram(nova17.get('+Number(id)+'))">运行图与沿途探索</button></div>','cabin18');
 }
 function audit(){
  const routes=[],seen=new Set(),day=trip.day||offsetDate(0);
  for(const r of [trip,...favoriteRoutes,...record.filter(t=>t.day>=offsetDate(0))]){
   if(!r.from||!r.to)continue;const k=r.from+'~'+r.to;if(!seen.has(k)){routes.push({from:r.from,to:r.to});seen.add(k);}
  }
  const d=toolDialog08('资料雷达','<div class="radar18"><small data-version18></small><h3>常用区间覆盖</h3><p>按上车日查直达计划，含跨夜车。* 表示同日全国始发收录低于本库峰值一半。0 表示站对未收录，不能判定停运。点格子看详情。</p><label>从哪天开始<input type="date" value="'+esc(day)+'"></label><section></section><div class="grid08"><button onclick="openSchedule11()">更新时刻</button><button onclick="openData12(\'fare\')">票价与有效期</button><button onclick="light18.photos()">离线站房照片</button><button onclick="planner18.watch()">车次订阅</button><button onclick="openKit13()">随身工具箱</button><button onclick="booking()">铁路 12306 ↗</button></div></div>','radar18');
  const start=d.querySelector('input'),out=d.querySelector('.radar18 section');let limit=5,days=[];
  function draw(){
      d.querySelector('[data-version18]').textContent=railCoverage.version();
      const t=Date.parse(start.value);if(!Number.isFinite(t)){out.textContent='请选择日期';return;}
      days=Array.from({length:7},(_,i)=>railCoverage.add(start.value,i));
      out.innerHTML='<h4>'+(national10.failed?'本机时刻加载失败，请更新资料':'全国始发 · 仅供参考')+'</h4><div>'+days.map(s=>'<span>'+s.slice(5).replace('-','/')+'<br><b>'+(national10.failed?'—':national10.count(s))+'</b></span>').join('')+'</div>'+routes.slice(0,limit).map((r,i)=>{
        const rows=days.map(day=>railCoverage.read({...r,day})),peak=Math.max(1,...rows.map(s=>s.count||0));
        const short={station:'缺站',outside:'超界',error:'失败'};
        return '<h4>'+esc(r.from+' → '+r.to)+'</h4><div>'+rows.map((s,j)=>{
          const label=short[s.state]??(s.count+(s.count&&s.sparse?'*':''));
          return '<button data-r="'+i+'" data-j="'+j+'" data-state="'+s.state+'" style="--rate:'+Math.round(100*(s.count||0)/peak)+'%" aria-label="'+esc(s.day+' '+s.title)+'">'+label+'</button>';
        }).join('')+'</div>';
   }).join('')+(routes.length>limit?'<button class="wide" data-more>更多区间</button>':'')+(routes.length?'':'<p>填写站名或收藏路线后可查看。</p>');
  }
  railCoverage.watch(d,draw);
    start.onchange=draw;out.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-more')){limit+=5;draw();return;}const r=routes[+b.dataset.r];if(r)openPlanner11('direct',false,{...r,day:days[+b.dataset.j]});};draw();
 }
 // Android may resize the layout viewport, or just the visual viewport.
 // Leave the regular navigation alone until an editable field actually loses space.
 let fullHeight=window.innerHeight,viewWidth=window.innerWidth;
 function keyboard(){
  const el=document.activeElement,v=window.visualViewport;
  const editing=el?.matches?.('textarea,input:not([type=checkbox],[type=radio],[type=range],[type=button],[type=submit])');
  if(!editing||window.innerWidth!==viewWidth){
   viewWidth=window.innerWidth;fullHeight=window.innerHeight;
  }
  const raised=!!editing&&(v?.scale||1)<=1.05&&Math.max(fullHeight,window.innerHeight)-(v?.height||window.innerHeight)>100;
  document.body.classList.toggle('typing07',raised);
  if(!raised)return;
  const rect=el.getBoundingClientRect(),top=v?.offsetTop||0;
  if(rect.bottom>top+(v?.height||window.innerHeight)-8||rect.top<top)
   el.scrollIntoView({block:'center',behavior:'instant'});
 }
 window.visualViewport?.addEventListener('resize',keyboard);
 window.addEventListener('resize',keyboard);
 document.addEventListener('focusin',keyboard);
 document.addEventListener('focusout',()=>requestAnimationFrame(keyboard));
 const smooth=()=>!document.body.classList.contains('still09')&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 function animate(el,frames,duration=310){
  if(!el||!smooth()||!el.animate)return;
  el.animate(frames,{duration,easing:'cubic-bezier(.15,.78,.24,1)'});
 }
 let prev='',press=null;
 function mount(){
  apply();
  if(prev&&prev!==page)animate(document.getElementById('view'),[{opacity:.74,transform:'translateY(8px)'},{opacity:1,transform:'none'}],215);
  prev=page;
 }
 function saved(id){
  const el=document.getElementById('trip-card-'+Number(id));
  animate(el,[{transform:'perspective(550px) rotateX(-13deg) translateY(14px)',opacity:.65},{transform:'none',opacity:1}],500);
 }
 const stop=()=>{if(press)clearTimeout(press.task);press=null;};
 document.addEventListener('pointerdown',e=>{
  stop();if(!e.isPrimary||e.button!==0||!e.target.closest('.diaryTop,.diaryWhen,.diaryCard h2'))return;
  const id=Number(e.target.closest('.diaryCard')?.id.split('-').pop());if(!id)return;
  press={x:e.clientX,y:e.clientY,task:setTimeout(()=>{stop();cabin(id);},550)};
 },true);
 document.addEventListener('pointermove',e=>{if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>9)stop();},{passive:true,capture:true});
 for(const name of ['scroll','pointercancel','pointerup'])document.addEventListener(name,stop,true);
 document.addEventListener('click',e=>{
  const b=e.target.closest('.swapStations,#planActions .primary');if(!b||!smooth())return;
  if(b.matches('.swapStations'))requestAnimationFrame(()=>document.querySelectorAll('.stationField').forEach((n,i)=>animate(n,[{transform:'translateX('+(i?-20:20)+'px)',opacity:.42},{transform:'none',opacity:1}])));
  else{const x=document.createElement('div');x.className='express18';x.setAttribute('aria-hidden','true');document.body.append(x);setTimeout(()=>x.remove(),800);}
 },true);
 const clock=()=>{if(document.hidden||!document.querySelector('[data-ttl18]'))return;document.querySelectorAll('[data-ttl18]').forEach(el=>{const left=Math.ceil((Number(el.dataset.ttl18)-Date.now())/1000);el.textContent=left>0?'有效 '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'已过期 · 请重查';});};
 let ticker;function timer(){clearInterval(ticker);if(document.hidden)return;clock();if(document.querySelector('[data-ttl18]'))ticker=setInterval(clock,1000);}
 new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(el=>el.nodeType===1&&(el.matches('[data-ttl18]')||el.querySelector('[data-ttl18]')))))timer();}).observe(document.getElementById('view'),{childList:true,subtree:true});
 document.addEventListener('visibilitychange',()=>{timer();if(!document.hidden)apply();});
 function photos(t=trip){
  const all=window.STATION_PHOTOS||{},railNames=new Set([t.from,t.to].map(n=>rail10.normalize(n||'')));
  const match=t.train&&t.day?nova17.segments(t,t.train):[];
  if(match.length===1){
   const {names,train,i,j}=match[0];
   for(let k=i;k<=j;k+=3)railNames.add(names[train[k]]);
  }
  const stops=new Map(stationBook.map(([name,city])=>[name,city]));
  const d=toolDialog08('离线站房照片','<section class="archive18"><small>站房图库 · 仅保存在本机</small><p>默认列出出发和到达站，有唯一匹配的车次时包含中途停站。输入城市或站名可以按地区选择。</p><input type="search" aria-label="搜索城市或车站" placeholder="例如 南京、北京南"><div class="list18"></div><p data-summary></p><div class="grid08"><button data-all>选中可下载项</button><button class="primary" data-save>保存到本机</button></div><p role="status"></p><p>每批最多 12 张，单张不超过 1 MiB。确认后依次访问维基共享资源，网络失败时保留已下载的照片。点站名查看资料来源与许可。</p></section>','photos18');
  const q=s=>d.querySelector(s),field=q('input'),list=q('.list18'),status=q('[role=status]'),save=q('[data-save]'),batch=q('[data-all]');
  let token=0,busy=false,rows=[];
  const selected=()=>Array.from(list.querySelectorAll('input:checked'),el=>rows[+el.value]);
  function count(){
   const n=selected().length;
   save.disabled=busy||!n||n>12;batch.disabled=busy||!list.querySelector('input:not(:disabled)');
   save.textContent=busy?'正在保存…':n?'保存 '+n+' 张':'保存到本机';
  }
  async function draw(){
   const seq=++token,k=field.value.trim().replace(/站$/,'');
   const names=k?Object.keys(all).filter(n=>n.includes(k)||stops.get(n)?.includes(k)):[...railNames].filter(Boolean);
   rows=names.slice(0,40).map(n=>({n,p:all[n]}));
   q('[data-summary]').textContent=names.length>40?'仅显示前 40 站，请缩小搜索范围。':'共 '+names.length+' 个站点';
   list.innerHTML=rows.map(({n,p},i)=>'<div class="row18"><label><input type="checkbox" value="'+i+'" disabled><span>'+esc(n)+'<br><small>'+(p?.img?'已内置':p?.thumb?'检查缓存…':'暂无可下载照片')+'</small></span></label><button data-station="'+i+'">查看</button></div>').join('');
   count();
   const checked=[];
   for(const [i,r] of rows.entries()){
    if(!r.p?.thumb||r.p.img)continue;
    let state='可下载';
    try{if(validThumbnail08(await photoStorage08(r.p.thumb)))state='已缓存';}catch{state='无法读取缓存';}
    if(seq!==token||!d.open)return;
    checked.push([i,state]);
   }
   // Publish results and enable the batch action together after every cache read.
   for(const [i,state] of checked){
    const row=list.children[i];row.querySelector('small').textContent=state;
    row.querySelector('input').disabled=state!=='可下载';
   }
   count();
  }
  field.oninput=()=>{status.textContent='';draw();};list.onchange=count;
  list.onclick=e=>{const b=e.target.closest('[data-station]');if(b)openStationHub(rows[+b.dataset.station].n);};
  batch.onclick=()=>{let n=0;for(const b of list.querySelectorAll('input:not(:disabled)'))b.checked=++n<=12;count();};
  save.onclick=async()=>{
   const picked=selected();if(!picked.length||picked.length>12||busy)return;
   busy=field.disabled=true;token++;count();let done=0,failed=0;
   list.querySelectorAll('input').forEach(el=>el.disabled=true);
   for(const {p,n} of picked){
    if(!d.open)return;
    status.textContent='正在保存 '+n+' · '+(done+failed+1)+' / '+picked.length;
    try{const data=await fetchStationThumb08(p.thumb);if(!d.open)return;await photoStorage08(p.thumb,'write',data);done++;}
    catch{failed++;}
   }
   status.textContent='已保存 '+done+' 张。'+(failed?failed+' 张未完成，可联网后重试。':'可在车站资料中离线查看。');
   busy=field.disabled=false;draw();
  };
  draw();
 }
 return {edit,board,mount,audit,cabin,saved,apply,quick,photos,routes,trial,mode,review,direct,focus,refreshNext};
})();
