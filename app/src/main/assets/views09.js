// Station anchors give approximate viewing windows, not bridge endpoints or GPS.
const sights09=[
 ['北京南','北京南站','站房','椭圆形屋盖把候车厅和站台连成一体。沿线可继续观察京津城际与京沪高铁的分合。'],
 ['天津南','华北平原','地貌','沿途田地、村落与河渠交织。高架桥为道路和农田灌溉留出了连续的通道。'],
 ['沧州西','沧州与大运河','城市','古城依运河发展。沿途平坦开阔，注意区分运河文化带和窗外普通灌渠。'],
 ['济南西','济南黄河铁路大桥','桥梁','京沪高铁在济南西站以北跨越黄河。留意宽阔的河滩与连续钢桁梁。','德州东',.87],
 ['泰安','泰山山麓','山景','列车从鲁西平原进入丘陵地带。天气晴朗时，可试着寻找东北方向的泰山山脊。'],
 ['曲阜东','曲阜','城市','曲阜是孔子的故乡。京沪高铁与日兰高铁在这里交会，可留意站场两侧的联络线。'],
 ['徐州东','徐州铁路枢纽','枢纽','京沪高铁与徐兰高铁在这里交会。观察多条高架线如何跨越站场。'],
 ['蚌埠南','淮河','河流','线路在蚌埠附近跨过淮河。向南行驶，农田与水面的组合逐渐变化。','宿州东',.90],
 ['南京南','南京大胜关长江大桥','桥梁','这座六线铁路桥跨过长江。连续钢桁拱与江面上的船只是醒目的观察标志。','滁州',.79],
 ['镇江南','宁镇丘陵','地貌','从南京到镇江一带，低山与丘陵起伏，沿线可观察桥梁与隧道的交替。'],
 ['丹阳北','丹昆特大桥','桥梁','全长约 164.8 公里，横跨丹阳至昆山一带的江南水网。沿线会多次经过河道、村镇和城市高架。此处以丹阳北为观察点，并非桥梁起点。'],
 ['常州北','常州北部','城市','这里仍在丹昆特大桥沿线，留意桥下的河渠、道路和工业园区。'],
 ['无锡东','太湖平原','水乡','密集的河网与湖荡塑造了太湖平原。这里的水面并非都属于太湖。'],
 ['苏州北','阳澄湖水域','湖泊','苏州北至昆山南之间可留意阳澄湖一带开阔的水面和长距离高架桥。','昆山南',.54],
 ['昆山南','昆山水乡','城市','丹昆特大桥的东端在昆山一带，沿线密集的河网与路网也是大量采用高架的原因之一。'],
 ['上海虹桥','虹桥综合交通枢纽','站房','高铁、地铁与机场在此衔接。可在车站接驳页查看站房实拍与换乘楼层。']
];
let sightAxis09;
function axis09(){
 if(sightAxis09)return sightAxis09;
 const km=[0];
 footprintTrack.sections.forEach(s=>km.push(km.at(-1)+trackKm08(s)));
 return sightAxis09=new Map(footprintTrack.names.map((n,i)=>[n,km[i]]));
}
function scenicStops09(t){
 if(!t)return {items:sights09.map((s,index)=>({s,index})),stops:[]};
 const stops=legStops08(t,daybookDefaults(t)),axis=axis09();
 const db=window.RAIL_SERVICES||{};
 const sample=[...(db.services||[]),...(db.datedServices||[])].find(r=>r.date===t.day&&r.code===t.train);
 if(!sample||stops.length<2||!stops.every(s=>sample.stops.some(a=>a.name===s.name&&s.arr===a.arr&&s.dep===a.dep)))return {items:[],stops};
 const a=axis.get(stops[0].name),b=axis.get(stops.at(-1).name),dir=Math.sign(b-a);
 if(!dir||stops.some((s,i)=>!axis.has(s.name)||(i&&dir*(axis.get(s.name)-axis.get(stops[i-1].name))<=0)))return {items:[],stops};
 const items=[];
 for(const [index,s] of sights09.entries()){
  const x=axis.get(s[0]),anchor=s[4]?x+(axis.get(s[4])-x)*s[5]:x;
  if(dir*(anchor-a)<0||dir*(b-anchor)<0)continue;
  let minute;
  for(let i=1;i<stops.length;i++){
   const prev=stops[i-1],next=stops[i],start=axis.get(prev.name),end=axis.get(next.name),q=(anchor-start)/(end-start);
   if(q<0||q>1)continue;
   const dep=serviceMinutes(prev.dep),arr=serviceMinutes(next.arr);
   minute=Math.round(dep+(arr-dep)*q);break;
  }
  if(Number.isFinite(minute))items.push({s,index,minute,anchor});
 }
 return {items:items.sort((x,y)=>dir*(x.anchor-y.anchor)),stops};
}
function sightTime09(n){return new Date(n*60000).toISOString().slice(11,16);}
function openViews09(id){
 let t=record.find(r=>r.id===id)||null;
 const d=toolDialog08('车窗导览',`<label>选择行程<select><option value="">沿线浏览 · 京沪高铁</option>
 ${record.map(x=>`<option value="${x.id}" ${x===t?'selected':''}>${esc([x.day,x.train,x.from+' → '+x.to].filter(Boolean).join(' '))}</option>`).join('')}</select></label>
 <section class="nextView09"></section>
 <p class="help">京沪高铁观察点 · 按停站间的轨迹长度均匀估时，桥梁和水域以附近地标作参考。未接入实时位置，天气和遮挡会影响视野。</p>
 <div class="actions"><button data-all>沿途风景</button><button data-favs>我的收藏</button></div><div class="sights09"></div>
 <p class="help">地理参考 © OpenStreetMap 贡献者。观察点顺序以实际所选区段为限。</p>`,'views09');
 const sel=d.querySelector('select'),intro=d.querySelector('.nextView09'),list=d.querySelector('.sights09');
 const cached=pref09('tc-sights09',[]),favs=new Set(Array.isArray(cached)?cached.filter(i=>Number.isInteger(i)&&sights09[i]):[]);
 let only=false,items=[];
 const favTitle=i=>favs.has(i)?'★ 已收藏':'☆ 收藏';
 function preview(){
  if(!t||only||!items.length){intro.hidden=true;return;}
  intro.hidden=false;
  const today=t.day===offsetDate(0),now=localMinute08();
  const spot=t.day<offsetDate(0)?null:items.find(x=>!today||x.minute>=Math.floor(now));
  if(!spot){intro.innerHTML='<small>按计划已过本段最后一个观察点</small>';return;}
  const eta=today?Math.max(0,Math.round(spot.minute-now)):null;
  intro.innerHTML=`<small>${eta===null?'首个观察点':eta<2?'即将经过':'下一处风景'}　/　${esc(t.train)}</small><h2>${esc(spot.s[1])}</h2><b>参考 ${sightTime09(spot.minute)}${eta===null?'':' · 约 '+eta+' 分钟后'}</b>`;
 }
 function draw(){
  const {items:all,stops}=scenicStops09(only?null:t);
  items=only?all.filter(x=>favs.has(x.index)):all;
  d.querySelector('[data-all]').classList.toggle('primary',!only);
  d.querySelector('[data-favs]').classList.toggle('primary',only);
  preview();
  list.innerHTML=items.map(({s,index,minute})=>`<article><small>${minute==null?'':sightTime09(minute)+' 左右　'}${esc(s[0])}附近 · ${s[2]}</small>
    <div class="row"><h3>${s[1]}</h3><button data-fav="${index}" aria-pressed="${favs.has(index)}">${favTitle(index)}</button></div>
    <details><summary>查看介绍</summary><p>${s[3]}</p>
    <button data-town="${index}">查看${esc(s[0])}站</button>
    ${sourceLink('https://baike.baidu.com/search/word?word='+encodeURIComponent(s[1]),'延伸阅读 ↗')}</details></article>`).join('')||
    (only?'<p>点风景旁的星标，收藏会保存在本机。</p>':`<p>本段缺少一致的京沪轨迹与当日经停时刻，暂不估算经过时间。</p><p>${stops.map(x=>esc(x.name)).join(' → ')}</p><button data-browse>浏览京沪高铁全线</button>`);
  list.querySelector('[data-browse]')?.addEventListener('click',()=>{sel.value='';sel.onchange();});
  for(const btn of list.querySelectorAll('[data-town]'))btn.onclick=()=>openStationHub(sights09[Number(btn.dataset.town)][0]);
  for(const btn of list.querySelectorAll('[data-fav]'))btn.onclick=()=>{
   const i=Number(btn.dataset.fav),was=favs.has(i);
   if(was)favs.delete(i);else favs.add(i);
   try{localStorage.setItem('tc-sights09',JSON.stringify([...favs]));}catch{if(was)favs.add(i);else favs.delete(i);msg('收藏未保存');return;}
   btn.textContent=favTitle(i);btn.setAttribute('aria-pressed',String(!was));if(only)draw();
  };
 }
 sel.onchange=()=>{t=record.find(x=>String(x.id)===sel.value)||null;only=false;draw();};
 d.querySelector('[data-all]').onclick=()=>{only=false;draw();};
 d.querySelector('[data-favs]').onclick=()=>{only=true;draw();};
 draw();const timer=setInterval(()=>{if(!d.open)clearInterval(timer);else if(!document.hidden)preview();},15000);
 d.addEventListener('close',()=>clearInterval(timer),{once:true});
}

