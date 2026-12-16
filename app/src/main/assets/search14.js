// Local-only lookup. Match station day, not just the service's date at origin.
const search14=(()=>{
 const shift=(day,n)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
 const hm=n=>String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 function index(){
  const {byName,byCode}=planner11.lookupIndex14();
  return {raw:national10.data,codes:byCode,points:byName};
 }
 function calls(name,day){
  const {raw,points}=index(),offset=(Date.parse(day)-Date.parse(raw.first))/86400000,list=points.get(name)||[],out=[];
  for(let k=0;k<list.length;k+=2){
   const t=list[k],i=list[k+1],terminal=i===t.length-3,time=t[i+(terminal?1:2)],delta=Math.floor(time/1440);
   if(!raw.calendar[t[2]].includes(offset-delta))continue;
   out.push({code:t[0],clock:hm(time),terminal,from:raw.stops[t[3]][1],to:raw.stops[t[t.length-3]][1],origin:shift(day,-delta)});
  }
  return out.sort((a,b)=>a.clock.localeCompare(b.clock));
 }
 function run(day,code,name=''){
  const service=planner11.train(day,code);
  if(!service){msg('该始发日没有匹配的计划，请前往 12306 核对');return;}
  const {from,to,stops}=service;
  const d=toolDialog08(code+' · 列车时刻',`<section class="mod12"><article class="tile12"><small>${day} 始发　/　GTFS 计划</small><h2>${esc(from)} → ${esc(to)}</h2>
   <p>资料日期 ${esc(national10.info.version)} · 开行及停靠请向 12306 确认。</p><div class="grid08"><button data-check>多源核对</button><button data-buy>购票日历</button></div></article>
   <div class="timeTable14">${stops.map((p,i)=>`<button data-n="${i}" class="${name===p.name?'focus14':''}"><small>${i+1}</small><b>${esc(p.name)}</b><span>${p.arr&&p.arrDay!==day?p.arrDay.slice(5)+' ':''}${p.arr||'始发'}</span><span>${p.dep&&p.depDay!==day?p.depDay.slice(5)+' ':''}${p.dep||'终到'}</span></button>`).join('')}</div></section>`,'timeTable14');
  d.querySelector('[data-check]').onclick=()=>plan13.cross({day,train:code,from,to});
  d.querySelector('[data-buy]').onclick=()=>openBuy14(null,{from,to,day,train:code,dep:service.dep});
  d.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>openStationHub(stops[+b.dataset.n].name));
  d.querySelector('.focus14')?.scrollIntoView({block:'nearest'});
 }
 function activate(d,open){
  const input=d.querySelector('input'),list=d.querySelector('.lookupResults');
  d.classList.add('search14');
  input.placeholder='搜车站、G1、车型或功能';input.setAttribute('aria-label','搜索铁路资料和我的行程');
  let album=[],day=trip.day||offsetDate(0),seq=0,limit=6,tab='',rows=[],timer;
  const choose=k=>{input.value=k;tab='';limit=6;update();};
  const tools=[['候补管理','候补 备用 截止 退票',()=>openBuy14(null,null,'wait')],['购票日历','车票 开售 预售 放票 节假日',()=>openBuy14()],['车组重逢','涂装 车组 编号 拍摄',()=>openReunion14()],['年度回放','足迹 旅行地图 动图',()=>openReplay14()],['Kimi 补线规划','AI 补线 周末 预算 新车型',()=>openGapAI14()],['全部服务','工具 功能',()=>center13()],['软件更新','GitHub 升级 下载',()=>openRelease13()]];
  tools.push(['车站服务','行李寄存 无障碍 站房',()=>openGuide14()],['提醒中心','通知 开售 候补',()=>desk14.alerts()],['换乘计时','换乘时间 晚点',()=>openTransfer13()],['换乘记录','个人耗时',()=>openSamples14()]);
  if(typeof peak15==='object')tools.push(...peak15.matches());if(typeof star16==='object')tools.unshift(...star16.find());
  function update(){
   const raw=input.value.trim(),q=raw.toUpperCase(),name=stationName(q);rows=[];
   const button=(text,fn,cls='',sub='',icon='')=>{
    const n=rows.push(fn)-1;
    return `<button class="${cls}" data-find="${n}">${icon?'<i>'+railIcon(icon)+'</i>':''}<span>${esc(text)}${sub?'<em>'+esc(sub)+'</em>':''}</span>${cls.includes('entry14')?railIcon('angle'):''}</button>`;
   };
   const jump=f=>()=>{closeRailDialog(d);f();};
   if(!q){
    list.innerHTML=`<div class="findStart14"><h3>快速查找</h3><div>${[trip.from,trip.to,'南京南','京沪高铁','G1','CR400AF'].filter((v,i,a)=>v&&a.indexOf(v)===i).map(x=>button(x,()=>choose(x),'chip14')).join('')}</div>
     <h3>区间搜索</h3>${button('北京南 → 南京南',()=>choose('北京南 → 南京南'),'entry14','支持输入中间站区段','swap')}
     <h3>常用工具</h3><div>${tools.slice(0,6).map(([v,,f])=>button(v,jump(f),'chip14')).join('')}</div></div>`;return;
   }
   const matches=lookupMatches(q),groups=new Map();
   function add(key,html){if(!groups.has(key))groups.set(key,[]);groups.get(key).push(html);}
   const sidx=stationIndex.get(name),exact=sidx!=null||index().points.has(name);
   const panel=exact?`<article class="hub14"><small>铁路枢纽　/　${esc(stationBook[sidx]?.[1]||'站点资料')}</small><h2>${esc(displayStation(name))}</h2><div>
    ${button('站房与交通',()=>openStationHub(name),'chip14') }
    ${button('站内服务',()=>openGuide14(name),'chip14')}
    ${sidx!=null?button('地图定位',()=>open({kind:'station',id:sidx}),'chip14'):''}
    ${['北京南','上海虹桥','南京南'].includes(name)?button('3D 漫游',()=>openHub13(name),'chip14'):''}
    ${button('从此站出发',jump(()=>{trip.from=name;if(trip.to===name)trip.to='';trip.day=day;trip.train='';delete trip.serviceDate;invalidateDraft();go('plan');}),'chip14')}
   </div></article>`:'';
   for(const r of matches){
    if(exact&&['hub','station'].includes(r.kind)&&r.id===sidx)continue;
    const kind=({station:'车站',rail:'线路',hub:'接驳',run:'图鉴',leg:'区段',guide:'图鉴',model:'车型',metro:'地铁'})[r.kind];
    add(kind,button(r.label,()=>open(r),'entry14',r.sub||'',({station:'station',rail:'atlas',leg:'swap',metro:'metro',model:'fleet'})[r.kind]||'compass'));
   }
   const dated=index().codes.has(q);
   if(dated){
    const r=planner11.train(day,q);
    if(r)add('车次',button(q+' · '+r.from+' → '+r.to,()=>run(day,q),'entry14',day+' 始发 · '+r.dep+' – '+r.arr+' · GTFS 计划','time'));
   }
   if(exact){
    const services=calls(name,day);
    for(const l of services)add('列车',l);
    for(const r of atlas12.routes.filter(x=>atlas12.full(x).includes(name))){
     const path=atlas12.full(r);
     add('线路',button(r[1],()=>openGap13(r[0]),'entry14',path[0]+' → '+path.at(-1)+' · 参考站序','atlas'));
    }
   }
   const hit=v=>String(v||'').toUpperCase().includes(name||q);
   for(const t of record.filter(t=>[t.from,t.to,t.train,t.footprint?.model].some(hit)).sort((a,b)=>b.day.localeCompare(a.day)))
    add('我的行程',button((t.train||'行程')+' · '+t.from+' → '+t.to,jump(()=>openHomeCard(t.id)),'entry14',t.day+' · '+trips13.status(t),'ticket'));
   for(const pic of album.filter(r=>[r.model,r.station,r.unit,r.place,r.line].some(hit)))
    add('我的摄影',button([pic.model,pic.unit].filter(Boolean).join(' · ')||'铁路摄影',()=>lensView09(pic,readPhotos),'entry14',pic.taken.slice(0,10)+' · '+(pic.station||pic.place||''),'camera'));
   for(const [title,keywords,f] of tools)if(hit(title+' '+keywords))add('工具',button(title,jump(f),'entry14','','compass'));
   if(reunion14.unit(q))add('工具',button('查看车组 '+q,()=>openReunion14(q),'entry14','在重逢馆登记','fleet'));
   if(!groups.has(tab))tab='';
   const rank=k=>['车次','列车','我的行程','工具'].indexOf(k);
   const names=[...groups.keys()].sort((a,b)=>(rank(a)<0?5:rank(a))-(rank(b)<0?5:rank(b)));
   let html=panel;
   if(exact||dated)html+=`<label class="d14">${dated?'列车始发日期':'本站到发日期'}<input type="date" value="${esc(day)}"></label><small>GTFS 计划 · ${esc(national10.info.version)}${groups.has('列车')||groups.has('车次')?' · 开行请核实':' · 当天未匹配，请更换日期或到 12306 核对'}</small>`;
   if(names.length>1)html+='<div class="tabs14">'+['',...names].map(k=>button((k||'全部')+(k?' '+groups.get(k).length:''),()=>{tab=k;limit=18;update();},k===tab?'chosen14':'chip14')).join('')+'</div>';
   for(const k of tab?[tab]:names){
    const items=groups.get(k),take=tab?limit:k==='列车'?3:4;
    html+='<h3>'+k+'　'+items.length+'</h3>'+items.slice(0,take).map(l=>k!=='列车'?l:button(l.clock+'　'+l.code+(l.terminal?' 到达':' 发车'),()=>run(l.origin,l.code,name),'entry14',l.from+' → '+l.to+(l.origin!==day?' · '+l.origin.slice(5)+' 始发':''),'time')).join('');
    if(items.length>take)html+=button('查看更多'+k+' ›',()=>{tab=k;limit=take+18;update();},'more14');
   }
   list.innerHTML=html||'<p class="help">没有匹配结果，试试站名、完整车次或车型。</p>';
   const date=list.querySelector('[type=date]');if(date)date.onchange=()=>{if(/^\d{4}-\d\d-\d\d$/.test(date.value)){day=date.value;update();}};
  }
  async function readPhotos(){
   const revision=++seq;try{const data=await lensDB09('list');if(d.open&&revision===seq){album=data.filter(r=>!r.spot);if(input.value&&document.activeElement===input)update();}}catch{}
  }
  list.onclick=e=>{const b=e.target.closest('[data-find]');if(b)rows[+b.dataset.find]?.();};
  input.oninput=()=>{clearTimeout(timer);tab='';limit=6;timer=setTimeout(()=>{update();d.scrollTop=0;},100);};
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){clearTimeout(timer);update();input.blur();}};
  d.addEventListener('close',()=>{clearTimeout(timer);album=[];rows=[];});
  update();showRailDialog(d);input.focus();readPhotos();
 }
 return {activate,calls,run};
})();
