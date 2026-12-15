// 0.13 local geography. Dates are railway operating dates in Beijing time.
// No fares, times, distances or earned badges are extrapolated from a missing entry.
const maps13=(()=>{
 const blue='#7eaeff',aqua='#4de8e4',amber='#ffbd68',violet='#d0a6ff',dim='#547a9a';
 const date=(d,k)=>new Date(Date.parse(d)+86400000*k).toISOString().slice(0,10);
 const clock=()=>{const t=railCalendar();return t.getUTCHours()*60+t.getUTCMinutes();};
 const stations=[
 // station bodies vs platform faces. Building-area figures keep their source scope.
 ['上海虹桥',16,30,240000,'站房总建筑面积约'],['北京南',13,24],['广州南',15,28,168000,'铁路客运设施约'],['杭州东',15,28],
 ['郑州东',16,30],['武汉',11,20,114602,'站房建筑面积'],['南京南',15,28,458000,'站房总建筑面积'],['西安北',18,34,171000,'站房建筑面积'],
 ['上海南',6,11],['北京丰台',17,32],['兰州西',13,24,117000,'站房建筑面积'],['哈尔滨西',10,18,69906,'主站房建筑面积'],['广州白云',11,21]
 ];
 const themes={night:'城市夜光',flight:'线路飞行',region:'分省加载',weather:'沿途天气',iso:'等时圈',hub:'铁路枢纽',history:'年度对比',scale:'车站规模',world:'世界铁路',explore:'探索进度'};
 const tag=(txt='',kind='')=>'<p class="'+kind+'">'+txt+'</p>';
 const btn=(action,title,cls='')=>'<button class="'+cls+'" data-k="'+action+'">'+title+'</button>';
 const select=(k,label,labels,i=0)=>'<select data-in="'+k+'" aria-label="'+label+'">'+labels.map((n,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>';
 const field=(k,label,v,attr='')=>'<label>'+label+'<input data-in="'+k+'" value="'+esc(String(v))+'" '+attr+'></label>';
 const source=()=>sourceLink(national10.info.url,'GTFS '+national10.info.version);
 const dayField=d=>field('day','出行日',d,'type="date" required');
 const box='<canvas class="m13canvas" aria-label="铁路专题地图" role="img"></canvas>';
 const duo=(...rows)=>'<div class="m13duo">'+rows.join('')+'</div>';
 function plan(t,d){
   trip={from:t.from,to:t.to,day:t.day,train:t.code||'',deadline:''};question='';needsParse=false;invalidateDraft();
   while(d?.open){closeRailDialog(d);const next=Array.from(document.querySelectorAll('dialog[open]')).at(-1);if(next===d)break;d=next;}
   go('plan');
 }
 let bg;
 function image(ready){
   if(!bg){bg=new Image();bg.src=night13.image;}
   if(bg.complete&&bg.naturalWidth)return bg;
   bg.onload=ready;return null;
 }
 const canvas=c=>{
   const w=c.clientWidth||315,h=c.clientHeight||275,d=Math.min(ecoMap11()?1.15:2,devicePixelRatio||1);
   if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d);}
   const ctx=c.getContext('2d');ctx.setTransform(d,0,0,d,0,0);ctx.fillStyle='#061529';ctx.fillRect(0,0,w,h);
   ctx.lineJoin=ctx.lineCap='round';ctx.font='bold 12px system-ui';ctx.textBaseline='middle';
   return {ctx,w,h};
 };
 function draw(c,{paths=[],pins=[],national=false,night=false,world=false,center,scope,heat=false}={}){
   const {ctx,w,h}=canvas(c);
   const pts=[...paths.flatMap(p=>p[0]),...pins.map(p=>p[0])].filter(Boolean);
   if(!pts.length&&!world&&!night)return;
   const span=world?1.12:1.25,extent=[180,90,-180,-90];
   if(!scope&&!national)for(const [x,y] of pts){extent[0]=Math.min(extent[0],x);extent[1]=Math.min(extent[1],y);extent[2]=Math.max(extent[2],x);extent[3]=Math.max(extent[3],y);}
   const [a,b,e,f]=scope||(national?[73,17,135,55]:extent);
   const z=Math.min((w-(national?14:32))/Math.max(.22,e-a),(h-42)/Math.max(.22,(f-b)*span));
   const x=n=>w/2+(n-(a+e)/2)*z,y=n=>h/2+((f+b)/2-n)*z*span;
   if(world){
     if(!worldCache)worldCache=worldImage();
     ctx.drawImage(worldCache,x(-180),y(90),360*z,180*z*span);
   }else{
     const tile=night&&image(()=>{if(c.isConnected)draw(c,{paths,pins,national,night,scope});});
     if(tile){ctx.drawImage(tile,x(69),y(56),70*z,44*z*span);}
     else{
       ctx.beginPath();
       for(const ring of network.borders){let p;
         for(const [lon,lat] of ring){const u=x(lon),v=y(lat);if(!p)ctx.moveTo(u,v);else if(Math.abs(u-p[0])+Math.abs(v-p[1])<.9)continue;else ctx.lineTo(u,v);p=[u,v];}
         ctx.closePath();}
       ctx.fillStyle='#103650';ctx.fill('evenodd');ctx.lineWidth=.7;ctx.strokeStyle='#2e5874';ctx.stroke();
     }
     if(night&&overviewImage.naturalWidth){
       const pic=overviewForLayers();if(pic){ctx.save();ctx.shadowBlur=3;ctx.shadowColor=aqua;ctx.globalAlpha=.76;ctx.drawImage(pic,x(70),y(56),pic.width*z/30,pic.height*z*span/37.5);ctx.restore();}
     }
   }
   for(const [p,col=aqua,width=2,dash=[]] of paths){
     ctx.strokeStyle=col;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();
     p.filter(Boolean).forEach(([lon,lat],i)=>ctx[i?'lineTo':'moveTo'](x(lon),y(lat)));ctx.stroke();
   }
   ctx.setLineDash([]);
   const boxes=[],hits=[];
   if(heat)for(const [p,,col,r] of pins){
     if(!p)continue;
     const u=x(p[0]),v=y(p[1]),d=4*r;
     const grad=ctx.createRadialGradient(u,v,0,u,v,d);
     grad.addColorStop(0,col+'bb');grad.addColorStop(.45,col+'55');grad.addColorStop(1,col+'00');
     ctx.fillStyle=grad;ctx.fillRect(u-d,v-d,d*2,d*2);
   }
   for(const [p,label,color=aqua,r=3] of pins){
     if(!p)continue;const u=x(p[0]),v=y(p[1]);if(u<0||u>w||v<0||v>h)continue;
     hits.push({p,u,v,label});
     ctx.fillStyle=color;ctx.beginPath();ctx.arc(u,v,r,0,7);ctx.fill();
     if(!label)continue;
     const len=ctx.measureText(label).width,l=Math.max(4,Math.min(w-len-4,u-len/2)),t=v<24?v+13:v-12;
     if(boxes.some(([a,b,c])=>Math.abs(b-t)<16&&a+c+5>l&&a<l+len+5))continue;
     ctx.strokeStyle='#041422';ctx.lineWidth=3.3;ctx.strokeText(label,l,t);ctx.fillStyle='#f5fbff';ctx.fillText(label,l,t);boxes.push([l,t,len]);
   }
   return hits;
 }
 let worldCache;
 function worldImage(){
   const c=document.createElement('canvas');c.width=1440;c.height=720;
   const g=c.getContext('2d');g.fillStyle='#07192d';g.fillRect(0,0,1440,720);
   for(const [raw,size,color] of [[night13.land,2,'#204662'],[night13.rail,1,'#568fad']]){
     const d=atob(raw),w=1440/size;g.fillStyle=color;
     for(let i=0;i<d.length;i++){
       let value=d.charCodeAt(i);if(value===0)continue;
       for(let j=0;j<8;j++)if(value&(1<<j)){const n=i*8+j;g.fillRect(n%w*size,Math.floor(n/w)*size,size,size);}
     }
   }
   return c;
 }
 const glob=[
 ['全球铁路概览',[-180,-60,180,85],[],[],'Natural Earth 10m Railroads 4.1.0，密集铁路按 0.25° 网格聚合。仅作分布示意，包含历史线路。','https://www.naturalearthdata.com/'],
 ['日本 · 东海道新干线',[130,31,143,39],['东京','横滨','静冈','名古屋','京都','新大阪'],[[139.77,35.68],[139.62,35.51],[138.39,34.97],[136.88,35.17],[135.76,34.98],[135.50,34.73]],'JR 东海 · 东京至新大阪','https://global.jr-central.co.jp/en/'],
 ['欧洲 · 法国东南高铁',[-1,41,9,51],['巴黎','勒克勒佐','马孔','里昂'],[[2.37,48.84],[4.50,46.76],[4.77,46.28],[4.86,45.76]],'法国国铁 · 巴黎至里昂方向','https://www.sncf-connect.com/'],
 ['欧洲 · 西班牙 AVE',[-10,35,4,43],['马德里','雷阿尔城','科尔多瓦','塞维利亚'],[[-3.69,40.41],[-3.93,38.99],[-4.78,37.89],[-5.98,37.39]],'Renfe · 马德里至塞维利亚方向','https://www.renfe.com/'],
 ['欧洲 · 英吉利海峡隧道',[ -4,47,8,53],['伦敦','福克斯通','加来','巴黎'],[[-.12,51.53],[1.14,51.08],[1.8,50.92],[2.36,48.88]],'Eurostar · 伦敦至巴黎方向','https://www.eurostar.com/']
 ];
 function services(day,origin,kind='GDC',ignorePast=false){
   if(!/^\d{4}-\d\d-\d\d$/.test(day))return [];
   const c=rail10.city(rail10.normalize(origin.trim().replace(/市$/,'')));
   const cut=!ignorePast&&day===offsetDate(0)?clock():-1;
   return rail10.legs(day,c,false,cut,kind,range09.dayLegs(withUpdates08(window.RAIL_SERVICES),day,c,cut)).filter(l=>l.from!==l.to);
 }
 const point=n=>atlas12.point(n);
 const cfg=()=>atlas12.coverage();
 const cta=(k,t)=>btn(k,t,'primary');
 const stationNames='<datalist id="citym13">'+places.map(([p])=>'<option>'+p+'</option>').join('')+'</datalist>';
 const cityField=c=>field('city','出发城市',c,'list="citym13" required maxlength="15"')+stationNames;
 function make(title,id){
   const d=toolDialog08(title,'<div class="m13"></div>',id),host=d.querySelector('.m13'),q=s=>host.querySelector(s);
   let request=0,paint=()=>{},dispose=()=>{};
   function redraw(){cancelAnimationFrame(request);request=requestAnimationFrame(()=>{if(!document.hidden&&d.open&&q('canvas'))paint(q('canvas'))});}
   const observer=new ResizeObserver(redraw);observer.observe(d);
   const reset=()=>{dispose();dispose=()=>{};paint=()=>{};cancelAnimationFrame(request);};
   d.addEventListener('close',()=>{reset();observer.disconnect();worldCache=null;},{once:true});
   return {d,host,q,input:k=>q('[data-in="'+k+'"]'),button:k=>q('[data-k="'+k+'"]'),reset,clear:fn=>dispose=fn,display:fn=>{paint=fn;redraw()},redraw};
 }
 function view(tab='night',origin=''){
   if(!Object.hasOwn(themes,tab))tab='night';
   const {d,host,q,input,button,reset,clear,display,redraw}=make('探索地图','maps13');
   const s={i:0,route:0,city:rail10.city(trip.from||'北京南'),day:trip.day>=offsetDate(0)?trip.day:offsetDate(0),time:3,from:2010,to:2026,region:0,stats:0};
   if(origin)s.city=rail10.city(rail10.normalize(origin));
   const scope=cfg(),opts=scope.map(r=>r.name);
   const pick=()=>select('route','铁路线路',opts,s.route);
   const nav=()=>'<div class="m13nav">'+Object.entries(themes).map(([k,title])=>btn(k,title,k===tab?'chosen':'')).join('')+'</div>';
   let page;
   function show(next=tab){
     reset();tab=next;host.innerHTML=nav()+'<section></section>';page=q('section');
     for(const b of host.querySelectorAll('.m13nav button'))b.onclick=()=>show(b.dataset.k);
     ({night,iso:()=>travel(false),hub:()=>travel(true),region,scale,history,explore,world,weather,flight})[tab]();
     page.insertAdjacentHTML('beforeend','<small class="foot13">示意地图 · '+sourceLink('https://www.openstreetmap.org/copyright','© OpenStreetMap 贡献者')+' · ODbL 1.0</small>');
     d.scrollTop=0;
   }
   function night(){
     page.innerHTML=box+'<h3>中国铁路 · 夜间灯光</h3>'+tag('夜间灯光仅表示历史卫星合成亮度，线路按本机高铁与干线图层显示。')+
       duo(cta('toggle',atlas12.config.background==='night'?'恢复深蓝底图':'应用夜光底图'),btn('old','更多专题'))+
       '<small>'+sourceLink('https://earthdata.nasa.gov/','NASA EOSDIS GIBS · VIIRS Black Marble')+' · 历史合成，放大至区域后自动使用矢量底图。</small>';
     display(c=>draw(c,{night:true,national:true,pins:places.slice(0,11).map(([n,...p])=>[p,n,amber,2])}));
     button('toggle').onclick=()=>{
       const v=atlas12.config.background==='night'?'navy':'night';
       atlas12.apply({background:v});try{localStorage.setItem('tc-map-look12',JSON.stringify(atlas12.config));}catch{msg('本次有效，无法写入本机');}
       closeRailDialog(d);if(pageName()!=='atlas')selectTab('atlas');mapHome();
     };
     button('old').onclick=()=>openAtlas12();
   }
   function travel(hub){
     const legs=services(s.day,s.city,hub?'all':'GDC',hub),bound=[60,120,240,360][s.time],best=new Map(),cityTotal=new Map();
     for(const l of legs){
       if(!point(l.to)||!hub&&l.min>bound)continue;
       if(!best.has(l.city)||l.min<best.get(l.city).min)best.set(l.city,l);
       cityTotal.set(l.city,1+(cityTotal.get(l.city)||0));
     }
     const sorted=[...best.values()].sort((a,b)=>hub?cityTotal.get(b.city)-cityTotal.get(a.city):a.min-b.min);
     const origin=sorted.length&&point(sorted[0].from);
     const cardinal=p=>['北','东北','东','东南','南','西南','西','西北'][(8+Math.round(Math.atan2((p[0]-origin[0])*.82,p[1]-origin[1])*4/Math.PI))%8];
     const list=hub?scope.filter(r=>r.names.some(n=>rail10.city(n)===rail10.city(s.city))):[];
     const colors=[aqua,blue,amber,violet],classify=n=>[60,120,240,360].findIndex(t=>n<=t);
     page.innerHTML='<form>'+duo(cityField(s.city),dayField(s.day))+cta('search',hub?'查城市连接':'按时刻计算')+'</form>'+
       (!hub?'<div class="m13switch">'+[1,2,4,6].map((v,i)=>btn(i,v+' h',s.time===i?'chosen':'')).join('')+'</div>':'')+
       (sorted.length?box+'<h3>'+esc(s.city)+' · '+sorted.length+' 个'+(hub?'直达城市':'可达城市')+'</h3>':tag('该日未匹配符合要求的停站计划，请换日期或更新资料。'))+
       (hub?tag('关联代表线路 · '+(list.map(r=>r.name).join('、')||'待补充')):tag('青 1 小时 · 蓝 2 小时 · 橙 4 小时 · 紫 6 小时。按已录 G / D / C 直达最快车上时长着色，今天排除已发车次。'))+
       tag(source()+' · 同城站合并、同日到达，连线仅表示可达方向。'+(hub?'方向和班次按当日计划汇总。':'未计市内交通、换乘和候车。'))+
       '<div class="list13"></div>';
     let count=12;
     function more(){
       q('.list13').innerHTML=sorted.slice(0,count).map((l,i)=>btn(i,'<span>'+esc(l.city)+' · '+esc(l.code)+'<small>'+esc(l.from)+' → '+esc(l.to)+'</small></span><b>'+(hub?cardinal(point(l.to))+' · '+cityTotal.get(l.city)+' 段':serviceDuration(l.min))+' ›</b>')).join('')+(count<sorted.length?btn('more','更多城市'):'');
       q('.list13').onclick=e=>{
         const k=e.target.closest('button')?.dataset.k;if(k==='more'){count+=20;more();return;}
         if(sorted[k])plan(sorted[k],d);
       };
     }
     more();
     q('form').onsubmit=e=>{e.preventDefault();s.day=input('day').value;s.city=input('city').value.trim().replace(/市$/,'');show()};
     if(!hub)for(const b of q('.m13switch').children)b.onclick=()=>{s.time=+b.dataset.k;s.day=input('day').value;s.city=input('city').value.trim().replace(/市$/,'');show()};
     if(sorted.length)display(c=>{
       const paths=sorted.map(l=>[[point(l.from),point(l.to)],(hub?blue:colors[classify(l.min)])+'60',.8]);
       const pins=[[origin,s.city,'#fff',4],...sorted.map((l,i)=>[point(l.to),i<25?l.city:'',hub?amber:colors[classify(l.min)],2.6])];
       draw(c,{paths,pins});
     });
   }
   function world(){
     const [name,scope,labels,line,note,url]=glob[s.i];
     page.innerHTML=select('world','国际线路',glob.map(v=>v[0]),s.i)+box+'<h3>'+name+'</h3>'+tag(sourceLink(url,note))+
       tag('蓝色为 Natural Earth 全球铁路历史分布，黄色仅连代表城市，不提供购票、实时车次或精确轨迹。')+btn('asia','中老铁路与中欧班列');
     display(c=>draw(c,{scope,world:true,paths:[[line,amber,2.5]],pins:line.map((p,i)=>[p,labels[i],amber])}));
     input('world').onchange=e=>{s.i=+e.target.value;show()};button('asia').onclick=()=>openAtlas12('abroad');
   }
   function scale(){
     const sorted=stations.filter(v=>!s.stats||v[3]).sort((a,b)=>b[s.stats?3:1]-a[s.stats?3:1]);
     const format=t=>s.stats?Math.round(t[3]/100)/100+' 万㎡':t[1]+' 台';
     page.innerHTML=select('stats','车站规模指标',['站台数量','公开站房面积'],s.stats)+box+
       tag('圆点大小随数值变化。'+sorted.length+' 个公开样本，站台与台面分开计。面积口径各异，仅作参考，点站名看出处。')+
       sorted.map(t=>'<details><summary>'+esc(t[0])+'站　'+format(t)+'</summary>'+tag(t[1]+' 座站台 · '+t[2]+' 个站台面'+(t[3]?'<br>'+t[4]+' '+t[3].toLocaleString('zh')+' ㎡':''))+
       sourceLink('https://zh.wikipedia.org/wiki/'+encodeURIComponent(t[0]+'站'),'维基百科 · 车站结构')+'</details>').join('');
     input('stats').onchange=e=>{s.stats=+e.target.value;show()};
     display(c=>draw(c,{pins:sorted.map(t=>[point(t[0]),t[0],aqua+'bf',s.stats?Math.sqrt(t[3]/3800):t[1]/2])}));
   }
   function history(){
     const all=atlas12.anchors.concat(scope.map(r=>[r.year,r.name,r.names.map(point)]),BUILD_ROUTES10.items.filter(r=>r.stage===0&&r.cite?.[0].startsWith('2026-09')&&!r.name.includes('京通')).map(r=>[2026,r.name,r.labels.split(' ').map(point)]));
     const render=()=>{
       const visible=all.filter(r=>r[0]<=s.to),added=visible.filter(r=>r[0]>s.from);
       q('h3').textContent=s.from+' → '+s.to+' · 新增 '+added.length+' 项';
       q('.details13').innerHTML=added.sort((a,b)=>b[0]-a[0]).map(r=>tag(r[0]+'　'+esc(r[1]))).join('')||tag('未收录此期间的贯通事件');
       display(c=>draw(c,{national:true,paths:visible.map(([t,n,p])=>[p,t>s.from?amber:dim,t>s.from?2.6:1.4])}));
     };
     page.innerHTML='<h3></h3>'+box+field('from','起点年份',s.from,'type="range" min="1881" max="2026"')+field('to','对比年份',s.to,'type="range" min="1881" max="2026"')+tag('橙色为区间新增、蓝色为此前贯通。代表线路和工程里程碑，采用当前参考节点，未覆盖所有年度。')+'<div class="details13"></div>'+btn('events','历史资料与出处');
     for(const k of ['from','to'])input(k).oninput=e=>{s[k]=+e.target.value;if(s.from>s.to){s.from=s.to=s[k];input('from').value=input('to').value=s[k]}render()};
     button('events').onclick=()=>openAtlas12('history');render();
   }
   function regions(){
     const source=refresh10.built||window.GTFS10;
     return Object.entries(night13.regions).map(([state,ids])=>[state,ids.map(i=>source.stops[i]).filter(Boolean).map(v=>v[1])]).sort((a,b)=>a[0].localeCompare(b[0],'zh'));
   }
   function region(){
     const names=[...new Set(journalRegions08.values())],r=names[s.region],points=regions().find(v=>v[0]===r)?.[1]||[];
     const pos=places.find(([n])=>journalRegions08.get(n)===r)||places[0];
     const [name,lon,lat]=pos,centers=points.map(point).filter(Boolean);
     const tiles=tileIndex11.find([(lon-1)*1e4,(lat-.8)*1e4,(lon+1)*1e4,(lat+.8)*1e4]);
     page.innerHTML=select('region','省级地区',names,s.region)+box+'<h3>'+esc(name)+' · '+tiles.length+' 个邻近轨迹块</h3>'+cta('go','定位并载入高清线路')+btn('clean','释放地图缓存')+tag('本地压缩轨迹按所在视口分块解码。定位到该省级地区主要城市，继续移动后再加载沿途区域。省份归属按 Natural Earth 近似索引，未收录的站不作推断。');
     display(c=>draw(c,{pins:[[[lon,lat],name,amber,5],...centers.map(p=>[p,'',aqua,1.8])],scope:centers.length<2?[lon-1,lat-1,lon+1,lat+1]:null}));
     input('region').onchange=e=>{s.region=+e.target.value;show()};
     const empty=()=>{for(const v of [tileCache,previewCache11,regionCache11])v.clear();worldCache=null;};
     button('clean').onclick=()=>{empty();msg('已清理轨迹缓存')};
     button('go').onclick=()=>{empty();closeRailDialog(d);if(pageName()!=='atlas')selectTab('atlas');jumpHub(lon,lat);setRailSheet(0)};
   }
   function explore(){
     const records=record.filter(r=>r.footprint&&r.day<=offsetDate(0)),seen=new Set(records.flatMap(r=>[r.footprint.from,r.footprint.to]).map(stationName));
     const rs=regions(),rows=rs.map(([n,list])=>[n,[...new Set(list)].filter(m=>!seen.has(m)),new Set(list).size]);
     const missed=rows.filter(r=>r[1].length===r[2]).map(r=>r[0]);
     const leftover=scope.filter(r=>r.count<r.total);
     page.innerHTML=box+'<h3>待探索 · '+leftover.length+' 条代表线路</h3>'+duo(cta('gap','规划补线'),btn('log','确认已乘'))+
       tag('尚无上下车记录的已索引地区 · '+(missed.join('、')||'已全部到过'))+
       rows.map(([n,list,total])=>'<details><summary>'+esc(n)+'　待访 '+list.length+' / '+total+' 站</summary>'+tag(esc(list.join(' · '))||'已全部到访')+'</details>').join('')+
       tag('按内置 GTFS 站名和 Natural Earth 近似归属比对，只计实际登记的上下车站。区域边缘可能错分，未覆盖的地区不参与统计。');
     display(c=>draw(c,{national:true,pins:[...seen].map(n=>[point(n),n,amber,4]).concat(rows.flatMap(r=>r[1].map(n=>[point(n),'',aqua+'90',.9])))}));
     button('gap').onclick=()=>gap();button('log').onclick=()=>openAtlas12();
   }
   function weather(){
     const r=scope[s.route],pins=r.names.map(n=>[point(n),n]).filter(a=>a[0]),path=pins.map(v=>v[0]);
     page.innerHTML=pick()+box+dayField(s.day)+cta('fetch','联网获取沿线天气')+tag('点击后向 Open-Meteo 提交上方线路的参考站坐标，按北京时间显示所选日期的逐日预报。蓝色为降雨，紫色为降雪。')+'<div role="status"></div>'+sourceLink('https://open-meteo.com/','Open-Meteo · CC BY 4.0');
     const output=q('[role=status]'),b=button('fetch');
     input('route').onchange=e=>{s.route=+e.target.value;show()};input('day').onchange=e=>{if(e.target.value)s.day=e.target.value;show()};
     display(c=>draw(c,{paths:[[path]],pins}));
     b.onclick=async()=>{
       if(s.day<offsetDate(0)||s.day>offsetDate(15)){output.textContent='请选择今天起 16 天内的日期。';return;}
       const day=s.day;
       b.disabled=true;output.textContent='查询中…';
       try{
         const rows=[];
         for(let i=0;i<path.length;i+=20){
           if(!output.isConnected)return;
           const a=path.slice(i,i+20);
           const url='https://api.open-meteo.com/v1/forecast?'+new URLSearchParams({latitude:a.map(p=>p[1].toFixed(4)).join(','),longitude:a.map(p=>p[0].toFixed(4)).join(','),daily:'weather_code,temperature_2m_min,temperature_2m_max,precipitation_sum,snowfall_sum',timezone:'Asia/Shanghai',forecast_days:'16'});
           const data=window.RailAndroid?.optionalData?JSON.parse(await native08('optionalData',url)):await(await fetch(url,{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(16000)})).json();
           const batch=Array.isArray(data)?data:[data];if(batch.length!==a.length)throw Error();rows.push(...batch);
         }
         if(!output.isConnected)return;
         const weatherPins=[];
         output.innerHTML=rows.map(({daily:v},i)=>{
           const j=v.time.indexOf(day),a=v.temperature_2m_min[j],b=v.temperature_2m_max[j],prec=v.precipitation_sum[j],snow=v.snowfall_sum[j],n=pins[i][1];
           if(j<0||![a,b,prec,snow].every(Number.isFinite))return tag(esc(n)+' · 缺预报');
           weatherPins.push([path[i],n+' '+Math.round(b)+'°',snow>0?violet:prec>0?blue:amber,4]);
           return tag(esc(n)+' · '+esc(weatherName08(v.weather_code[j]))+' '+Math.round(a)+'～'+Math.round(b)+'℃<br>降水 '+prec+' mm · 降雪 '+snow+' cm');
         }).join('');
         display(c=>draw(c,{paths:[[path]],pins:weatherPins}));
       }catch{output.textContent='预报暂不可用，请稍后重试。';}finally{b.disabled=false;}
     };
   }
   function flight(){
     const r=scope[s.route],names=r.names,pts=names.map(point);
     const exact=r.id==='jinghu'?footprintTrack.sections:r.id==='jingguang'?jingguangTrack08.sections:[];
     const route=[];
     for(let i=0;i<pts.length-1;i++){
       const links=exact[i]?.length?exact[i]:[pts[i],pts[i+1]];
       for(let k=1;k<links.length;k++){
         const a=links[k-1],b=links[k];if(!a||!b)continue;
         const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*20));
         for(let j=0;j<n;j++)route.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n,i]);
       }
     }
     page.innerHTML=pick()+box+'<h3></h3>'+field('step','飞行位置',0,'type="range" min="0" max="1000"')+
       duo(cta('toggle','开始飞行'),select('speed','飞行速度',['1×','2×','4×']))+
       tag('地形高程来自 Mapzen，垂直比例夸张。京沪、京广已有轨迹段沿 OSM 线形，其余按节点连线飞行。仅作地形示意。');
     let playing=false,t=0,last=0,frame;
     const b=button('toggle'),bar=input('step');
     function stop(){cancelAnimationFrame(frame);playing=false;b.textContent='开始飞行';last=0;}
     function loop(now){
       if(document.hidden||!d.open||!playing||Array.from(document.querySelectorAll('dialog[open]')).at(-1)!==d){stop();return;}
       if(!last)last=now;
       if(now-last>=(ecoMap11()?95:45)){
         t=Math.min(1000,t+Math.min(150,now-last)/60*2**Number(input('speed').value));last=now;
         bar.value=t;redraw();
       }
       if(t<1000)frame=requestAnimationFrame(loop);else stop();
     }
     const pause=()=>{if(document.hidden)stop()};
     document.addEventListener('visibilitychange',pause);
     clear(()=>{stop();document.removeEventListener('visibilitychange',pause)});
     b.onclick=()=>{if(playing){stop();return;}if(t>=1000)t=0;playing=true;b.textContent='暂停';frame=requestAnimationFrame(loop)};
     bar.oninput=()=>{t=+bar.value;redraw()};input('route').onchange=e=>{s.route=+e.target.value;show()};
     display(c=>{
       if(!route.length)return;
       const i=Math.round((route.length-1)*t/1000),[cx,cy,l]=route[i],a=route[Math.max(0,i-5)],v=route[Math.min(route.length-1,i+15)];
       q('h3').textContent=names[l]+' → '+names[l+1];
       const angle=Math.atan2(v[0]-a[0],v[1]-a[1]),co=Math.cos(angle),sn=Math.sin(angle),{ctx,w,h}=canvas(c);
       const sky=ctx.createLinearGradient(0,0,0,h*.4);sky.addColorStop(0,'#143364');sky.addColorStop(1,'#85d6d4');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
       const proj=(x,y,z)=>[w/2+x*w*.5/(1+y*.48),h*(.22+1/(1.55+y*.95))-z*h*.000034];
       const n=ecoMap11()?18:28;let prev;
       for(let j=n;j>=0;j--){
         const y=j/n*5.6-.3,row=[];
         for(let k=-n;k<=n;k++){
           const x=k/n*4,z=Math.max(0,atlas12.height(cx+x*co+y*sn,cy-x*sn+y*co));
           row.push([...proj(x,y,z),z]);
         }
         if(prev)for(let k=1;k<row.length;k++){
           const [x,b,z]=row[k],light=22+z*.005+Math.max(-10,Math.min(10,(z-prev[k-1][2])*.009));
           ctx.fillStyle=ctx.strokeStyle='hsl('+(185-z*.01)+' 46% '+light+'%)';
           ctx.beginPath();ctx.moveTo(x,b);for(const p of [row[k-1],prev[k-1],prev[k]])ctx.lineTo(p[0],p[1]);ctx.closePath();ctx.fill();ctx.stroke();
         }
         prev=row;
       }
       ctx.beginPath();
       for(let k=i;k<route.length;k++){
         const [x,y]=route[k],dx=x-cx,dy=y-cy,forward=dx*sn+dy*co;
         if(forward>5.5||forward<-.3)break;
         ctx.lineTo(...proj(dx*co-dy*sn,forward,Math.max(0,atlas12.height(x,y))));
       }
       ctx.strokeStyle='#142632';ctx.lineWidth=7;ctx.stroke();ctx.strokeStyle=amber;ctx.lineWidth=3;ctx.stroke();
       ctx.fillStyle='#e8fcff';ctx.fillText('地形漫游　/　'+r.name,11,17);
     });
   }
   show();
 }
 const pageName=()=>page;
 function pathCheck(r,l){
   const ids=[l.from,...(l.via||[]),l.to].map(n=>r.names.indexOf(n));
   if(ids.includes(-1))return false;
   const sign=Math.sign(ids.at(-1)-ids[0]);
   return sign!==0&&ids.every((id,i)=>i===0||(id-ids[i-1])*sign>0);
 }
 function direct(day,a,b){
   const cutoff=day===offsetDate(0)?clock():-1;
   const plans=national10.legs(day,[a]).filter(r=>r.to===b&&r.start>cutoff).map(l=>({...l,reference:true}));
   for(const q of rail10.route(day,a,b)){
     const l=plans.find(v=>q.code===v.code&&v.trainNo===q.trainNo&&v.dep===q.dep&&v.arr===q.arr);
     if(l)Object.assign(l,q);
   }
   return plans.sort((a,b)=>a.start-b.start);
 }
 // An ordered list of stops can hide a bypass. Compare with the reference
 // trace only when each intermediate scheduled segment has its own geometry.
 // A positive result is approximate: it is not a train's operational route.
 function checkPlans(r,day,from,to,reuse={}){
   const rows=direct(day,from,to).filter(l=>pathCheck(r,l));
   const ref=storedTrack({footprint:{from,to,line:r.id}});
   if(!rows.length||!ref?.length||!window.REPLAY_ROUTES11)return rows;
   const engine=reuse.engine??=replay11.create(national10),ids=reuse.ids??=new Map(national10.data.trips.map((t,i)=>[t[1],i]));
   return rows.filter(l=>{
     const i=ids.get(l.trainNo),t=national10.data.trips[i],m=[];
     if(!t)return true;
     let active=false,complete=false;
     for(let k=3;k<t.length-3;k+=3){
       if(engine.stops[t[k]][1]===from)active=true;
       if(!active)continue;
       const shape=engine.path({t,i},k);
       if(!shape.mapped)return true;
       for(let j=0;j<shape.points.length;j+=3)m.push([shape.points[j],shape.points[j+1]]);
       if(engine.stops[t[k+3]][1]===to){complete=true;break;}
     }
     if(!complete)return true;
     for(let k=1;k<16;k++){
       const [x,y]=ref[Math.floor(k*ref.length/16)];
       if(!m.some(([a,b],j)=>{
         if(!j)return false;
         const dx=m[j-1][0]-a,dy=m[j-1][1]-b;
         const f=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
         return (x-a-dx*f)**2+(y-b-dy*f)**2<.035**2;
       }))return false;
     }
     l.trace=true;return true;
   });
 }
 function mileage(r){
   const sections=r.id==='jinghu'?footprintTrack.sections:r.id==='jingguang'?jingguangTrack08.sections:[];
   if(!sections.length||sections.length!==r.total||sections.some(p=>p.length<2))return '';
   let done=0,total=0;
   sections.forEach((p,i)=>{const km=trackKm08(p);total+=km;if(r.done[i])done+=km;});
   return total?'<small>OSM 轨迹估算 · 已乘约 '+Math.round(done)+' / '+Math.round(total)+' km · '+Math.round(100*done/total)+'%</small>':'';
 }
 function estimate(r,a,b){
   const tracks=r.id==='jinghu'?footprintTrack.sections:r.id==='jingguang'?jingguangTrack08.sections:null;
   if(!tracks)return null;
   const sections=tracks.slice(Math.min(a,b),Math.max(a,b));
   if(!sections.length||sections.some(v=>v.length<2))return null;
   return Math.round(sections.reduce((sum,p)=>sum+trackKm08(p),0));
 }
 function gain(r,a,b){
   const n=r.done.slice(Math.min(a,b),Math.max(a,b)).filter(v=>!v).length;
   const km=estimate(r,a,b),existing=collect12.awards();
   const tags=[];
   const wins=(n,add)=>{const item=existing.find(i=>i.name===n);if(item&&!item.done&&item.value+add>=item.target)tags.push(n);};
   wins('初次启程',1);
   if(km){wins('千里铁道',km);wins('铁路旅行家',km);}
   if(r.id==='jingguang')wins('纵贯南北',n);
   if(r.id==='hukun')wins('横跨东西',n);
   if(r.id==='qingzang')wins('雪域天路',n);
   const visits=new Set(record.filter(t=>t.footprint&&t.day<=offsetDate(0)).flatMap(t=>[stationName(t.footprint.from),stationName(t.footprint.to)]));
   wins('百站收藏家',[r.names[a],r.names[b]].filter(q=>!visits.has(q)).length);
   return {km,n,tags};
 }
 function weekend(){
   const start=offsetDate(0),wd=new Date(start).getUTCDay(),delta=(6-wd+7)%7,day=date(start,delta);
   return [day,date(day,1)];
 }
 function gap(id,a,b){
   const {d,host,q,input,button,reset,display}=make('补线旅行','gap13');
   const routes=cfg(),plans=passport11.corridors;
   const modes=['补齐区段','最低参考价','周末往返','不重复','环线','八纵八横'];
   let r=routes.find(v=>v.id===id)||routes.find(r=>r.count&&r.count<r.total)||routes[0];
   let day=trip.day>=offsetDate(0)?trip.day:offsetDate(0),budget='',reverse=false,mode=0,loop=0,channel=0,request=0;
   const loops=[['南京南','杭州东','上海虹桥'],['杭州东','上海虹桥','南京南'],['上海虹桥','南京南','杭州东'],['郑州东','武汉','合肥南'],['武汉','长沙南','南昌西']];
   const cost=l=>rail10.fresh(l,0);
   const total=legs=>legs.every(cost)?Math.round(legs.reduce((n,v)=>n+cost(v),0)*10)/10:null;
   const stamp=l=>(l.trace?'简化轨迹近似吻合 · ':'仅按停站匹配 · ')+(!l.verified?'未向 12306 复核':'12306 · '+esc(l.asOf)+(rail10.expired(l)&&rail10.fare(l)?' · 历史价 ¥'+rail10.fare(l):''));
   const sign=n=>n==null?'待查':'¥'+n;
   const spend=n=>budget&&n!=null?' · '+range09.cost(budget,0,String(n)):'';
   const gaps=()=>r.gaps;
   function choose(){
     if(!gaps().some(p=>p[0]===a&&p[1]===b)){[a,b]=gaps()[0]||[0,0];}
   }
   const percent=()=>Math.round(100*r.count/r.total);
   const buttonText=t=>'<span>'+esc(t.from)+' → '+esc(t.to)+'<small>'+t.day+' · '+esc(t.code)+' · '+t.dep+' — '+t.arr+'</small></span><b>'+sign(cost(t))+' ›</b>';
   const read=()=>{if(input('day'))day=input('day').value||offsetDate(0);if(input('budget'))budget=input('budget').value;};
   function render(){
     const tick=++request;reset();choose();
     const [i,j]=reverse?[b,a]:[a,b],from=r.names[i],to=r.names[j],active=mode<4&&i!==j;
     const {n,km,tags}=gain(r,i,j);
     const channelList=plans.map(v=>v.name);
     const via=mode===4?loops[loop]:mode===5?plans[channel].labels.split(' '):null;
     const links=mode===4?[...via,via[0]]:mode===5?via:[from,to];
     const nav='<div class="m13nav">'+modes.map((m,k)=>btn(k,m,mode===k?'chosen':'')).join('')+'</div>';
     host.innerHTML=(typeof openGapAI14==='function'?cta('personal','✦ Kimi · 按我的足迹规划往返'):'')+nav+
       (mode===4?select('loop','环线方案',loops.map(v=>v.join(' · ')),loop):mode===5?select('channel','规划通道',channelList,channel):select('route','代表线路',routes.map(v=>v.name+'　'+v.count+'/'+v.total),routes.indexOf(r)))+
       (!via?'<div class="m13metric"><span>已乘参考站间</span><b>'+r.count+' / '+r.total+'　'+percent()+'%</b></div><progress value="'+r.count+'" max="'+r.total+'"></progress>':'')+
       (!via?mileage(r):'')+box+
       (active?select('interval','未乘区间',gaps().map(([l,h])=>r.names[reverse?h:l]+' → '+r.names[reverse?l:h]),gaps().findIndex(g=>g[0]===a))+
       duo(btn('reverse','反向查询'),btn('trace','查看实际足迹'))+
       tag('可补 '+n+' 个参考站间 · '+(km?'轨迹估算约 '+km+' km':'缺完整轨迹，里程待核')+'。'+(tags.length?'登记后有望达成 '+tags.join('、')+'。':''),'insight13'):
       via?tag(mode===4?'三站同站接续，换乘至少 45 分钟。仅检查停靠节点，无重边不代表物理线路不重叠。':'该规划通道按城市节点排列，未核实全程已开通。可点选相邻城市查看当日直达参考。'):'<h3>参考站间已全部点亮</h3>')+
       (active||via?'<form>'+duo(dayField(day),field('budget','铁路预算（元）',budget,'type="number" min="0" max="999999" step=".01" placeholder="不限"'))+cta('search','重新匹配')+'</form><section class="m13results"></section>':'')+
       tag('仅按用户登记点亮。进度取唯一站间数，轨迹估算不作营业里程。按 '+source()+' 同日站序匹配，无法单凭停站确认实际径路，购票前请复核。')+
       btn('all','地图专题 · 关联已乘区段');
     const pins=links.map(n=>[point(n)||point(rail10.station(n)||'')||places.find(p=>p[0]===n)?.slice(1),n,amber]);
     let paths=via?[[pins.map(v=>v[0]),aqua,2,[4,3]]]:r.done.map((v,k)=>{
       const t=r.id==='jinghu'?footprintTrack.sections[k]:r.id==='jingguang'?jingguangTrack08.sections[k]:null;
       return [t?.length?t:[point(r.names[k]),point(r.names[k+1])],v?aqua:k>=a&&k<b?amber:dim,v?2.5:3,v?[]:[5,3]];
     });
     if(mode===5){
       const v=plans[channel].places||plans[channel].paths[0];
       pins.forEach((p,i)=>{if(v[1+2*i]!=null)p[0]=[v[1+i*2]/1e5,v[2+i*2]/1e5];});paths=[[pins.map(v=>v[0]),aqua,2,[4,3]]];
     }
     display(c=>draw(c,{paths,pins}));
     q('.m13nav').onclick=e=>{
       const key=e.target.closest('button')?.dataset.k;if(key===undefined)return;
       read();mode=+key;if(mode===2)day=weekend()[0];render();
     };
     if(button('personal'))button('personal').onclick=()=>openGapAI14();
     button('all').onclick=()=>openAtlas12();
     if(input('channel'))input('channel').onchange=e=>{read();channel=+e.target.value;render()};
     if(input('loop'))input('loop').onchange=e=>{read();loop=+e.target.value;render()};
     if(input('route'))input('route').onchange=e=>{read();r=routes[+e.target.value];a=b=null;render()};
     if(!active&&!via)return;
     if(input('interval'))input('interval').onchange=e=>{read();[a,b]=gaps()[+e.target.value];render()};
     if(button('reverse'))button('reverse').onclick=()=>{read();reverse=!reverse;render()};
     if(button('trace'))button('trace').onclick=()=>openAtlas12();
     const output=q('.m13results');
     q('form').oninput=()=>{request++;output.innerHTML=tag('条件已变更，请重新匹配。')};
     q('form').onsubmit=e=>{e.preventDefault();read();render()};
     if(day<offsetDate(0)){output.innerHTML=tag('请选择今天或之后的日期。');return;}
     if(mode===2&&new Date(day).getUTCDay()!==6){output.innerHTML=tag('周末往返按周六去、周日回。请选星期六。');return;}
     if(mode===5){
       const p=plans[channel];
       output.innerHTML=sourceLink(p.cite[2],p.cite[1]+' · '+p.cite[0])+links.slice(1).map((n,i)=>btn('link'+i,esc(links[i])+' → '+esc(n)+'　查直达 ›')).join('')+'<div class="direct13"></div>';
       links.slice(1).forEach((n,i)=>button('link'+i).onclick=()=>{
         const rows=services(day,links[i],'all').filter(v=>rail10.city(v.to)===n).sort((x,y)=>x.min-y.min).slice(0,4);
         q('.direct13').innerHTML=tag(esc(links[i])+' → '+esc(n)+' · '+day)+(rows.length?rows.map((v,k)=>btn('run'+k,buttonText(v))).join(''):tag('未匹配同日直达计划。'));
         rows.forEach((v,k)=>button('run'+k).onclick=()=>plan(v,d));
       });return;
     }
     let candidates=[],note='',lookup=[];
     if(mode===4){
       const segments=via.map((n,i)=>direct(day,n,links[i+1]));
       for(const l of segments[0]){
         const m=segments[1].find(v=>v.start-l.end>=45&&v.code!==l.code);
         const t=m&&segments[2].find(v=>v.start-m.end>=45&&v.code!==m.code&&l.code!==v.code);
         if(t)candidates.push([l,m,t]);
       }
       lookup=links.slice(0,3).map((n,i)=>[day,n,links[i+1]]);note='每趟去程配最早可接续组合。';
     }else{
       const options=checkPlans(r,day,from,to);
       lookup=[[day,from,to]];
       if(mode===2){
         const next=date(day,1),returns=checkPlans(r,next,to,from).sort((x,y)=>(cost(x)??Infinity)-(cost(y)??Infinity)||y.start-x.start);
         if(returns.length)candidates=options.map(v=>[v,returns[0]]);
         lookup.push([next,to,from]);note='每趟去程配已查低价或较晚返程。';
       }else{
         candidates=options.map(l=>[l]);
         if(mode===3){
           const used=new Set(record.filter(t=>t.footprint&&t.day<=offsetDate(0)).map(t=>[t.footprint.from,t.footprint.to].map(stationName).sort().join('/')));
           candidates=candidates.filter(([l])=>!used.has([l.from,l.to].sort().join('/'))&&r.done.slice(a,b).every(v=>!v));note='排除已有上下车站对与已乘参考站间，不保证实际路径无重叠。';
         }
       }
     }
     if(mode===1||mode===2||budget)candidates.sort((x,y)=>(total(x)??Infinity)-(total(y)??Infinity)||x[0].start-y[0].start);
     const min=candidates.reduce((v,p)=>Math.min(v,total(p)??Infinity),Infinity);
     const affordable=candidates.filter(v=>total(v)!=null&&(!budget||total(v)<=Number(budget))).length;
     output.innerHTML='<h3>'+candidates.length+' 个参考方案'+(isFinite(min)?' · 已查低至 ¥'+min:'')+'</h3>'+
       tag(note+(budget?'已查价且在预算内 '+affordable+' 个。':'')+'仅用有效成人二等座报价计算，过期价格仅供参考，余票以 12306 为准。')+
       (rail10.active(day)?btn('lookup','联网查区段票价')+tag('按需向 12306 发送以上日期与站点电报码。'):'')+'<p role="status"></p>'+
       (!candidates.length?tag('两端站、日期、停站或线路未匹配同日方案。可反向查找，或直接到 12306 核对。'):'')+
       candidates.slice(0,8).map((legs,k)=>'<article><b>'+sign(total(legs))+spend(total(legs))+'</b>'+legs.map((l,j)=>btn('pick'+k+'-'+j,buttonText(l))+'<small>'+stamp(l)+'</small>').join('')+'</article>').join('')+
       btn('book','去铁路 12306 核实 ↗');
     candidates.slice(0,8).forEach((legs,k)=>legs.forEach((l,j)=>button('pick'+k+'-'+j).onclick=()=>plan(l,d)));
     button('book').onclick=()=>booking();
     if(button('lookup'))button('lookup').onclick=async e=>{
       e.currentTarget.disabled=true;const status=q('[role=status]');status.textContent='正在查价…';
       try{for(const args of lookup){if(!d.open||tick!==request)return;await rail10.get(...args);}
        if(d.open&&tick===request)render();
       }catch{if(d.open&&tick===request){status.textContent='未能查全票价，请稍后重试或去 12306 核对';button('lookup').disabled=false;}}
     };
   }
   render();
   const update=()=>{if(d.open){read();render();}};
   for(const k of ['schedule11change','fare14expired'])window.addEventListener(k,update);
   d.addEventListener('close',()=>{for(const k of ['schedule11change','fare14expired'])window.removeEventListener(k,update);},{once:true});
 }
 return {view,gap,image,services,direct,estimate,pathCheck,gain,checkPlans,plan,draw};
})();
function openMaps13(tab,origin){maps13.view(tab,origin)}
function openGap13(id,a,b){maps13.gap(id,a,b)}

