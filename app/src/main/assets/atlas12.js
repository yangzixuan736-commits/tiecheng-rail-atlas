// Local atlas. Only user-confirmed rides contribute to coverage. A bare OD pair
// cannot distinguish parallel railways, so other lines require explicit assignment.
const atlas12=(()=>{
 const defaults={background:'navy',alpha:100,labels:true,speed:'#ffb861',trunk:'#51dbfa',branch:'#85a9e9',yard:'#6385a3'};
 const key='tc-map-look12',rideKey='tc-map-rides12';
 const read=(name,fallback)=>{try{return JSON.parse(localStorage.getItem(name))??fallback;}catch{return fallback;}};
 const write=(name,data)=>{try{localStorage.setItem(name,JSON.stringify(data));return true;}catch{return false;}};
 const config={...defaults},inks=['speed','trunk','branch','yard'];
 function apply(v){
  for(const n of inks)if(typeof v[n]==='string'&&/^#[0-9a-f]{6}$/i.test(v[n]))config[n]=v[n];
  if(['sat','ink','navy','night'].includes(v.background))config.background=v.background;
  if(Number.isInteger(v.alpha)&&v.alpha>=15&&v.alpha<=100)config.alpha=v.alpha;
  if(typeof v.labels==='boolean')config.labels=v.labels;
  inks.forEach((k,i)=>{railInk[i+1]=config[k]});
 }
 apply(read(key,{}));
 let image;
 function satellite(done){
   if(typeof relief12==='undefined')return null;
   if(!image){image=new Image();image.src=relief12.image;}
   if(image.complete&&image.naturalWidth)return image;
   image.onload=done;return null;
 }
 // Select reference stations along a corridor, not every service or historical station.
 const routes=[
 ['jinghu','京沪高铁',2011],['jingguang','京广高铁',2012],
 ['hukun','沪昆高铁',2016,'上海虹桥 嘉兴南 杭州东 义乌 金华 衢州 上饶 鹰潭北 进贤南 南昌西 高安 新余北 宜春 萍乡北 醴陵东 长沙南 湘潭北 娄底南 邵阳北 怀化南 铜仁南 凯里南 贵阳北 安顺西 盘州 曲靖北 昆明南'],
 ['qingzang','青藏铁路',2006,'西宁 湟源 海晏 刚察 天峻 乌兰 德令哈 格尔木 安多 那曲 当雄 拉萨'],
 ['hada','哈大高铁',2012,'哈尔滨西 双城北 扶余北 德惠西 长春西 公主岭南 四平东 铁岭西 沈阳北 沈阳 辽阳 鞍山西 海城西 营口东 鲅鱼圈 瓦房店西 大连北'],
 ['jingjin','京津城际',2008,'北京南 武清 天津'],
 ['jingzhang','京张高铁',2019,'北京北 清河 昌平 八达岭长城 东花园北 怀来 下花园北 宣化北 张家口'],
 ['jingha','京哈高铁',2021,'北京朝阳 怀柔南 密云 兴隆县西 承德南 平泉北 辽宁朝阳 阜新 沈阳北 铁岭西 四平东 长春西 哈尔滨西'],
 ['zhengxi','郑西高铁',2010,'郑州西 巩义南 洛阳龙门 渑池南 三门峡南 灵宝西 华山北 渭南北 西安北'],
 ['xicheng','西成高铁',2017,'西安北 鄠邑 佛坪 洋县西 汉中 宁强南 广元 剑门关 江油 绵阳 德阳 成都东'],
 ['xilan','宝兰高铁',2017,'宝鸡南 东岔 天水南 秦安 通渭 定西北 榆中 兰州西'],
 ['lanxin','兰新高铁',2014,'兰州西 西宁 门源 张掖西 酒泉南 嘉峪关南 柳园南 哈密 鄯善北 吐鲁番北 乌鲁木齐'],
 ['chengyu','成渝高铁',2015,'成都东 简阳南 资阳北 内江北 隆昌北 荣昌北 大足南 永川东 璧山 沙坪坝'],
 ['chenggui','成贵高铁',2019,'成都东 眉山东 乐山 犍为 宜宾西 长宁 兴文 威信 毕节 黔西 贵阳东'],
 ['guiguang','贵广高铁',2014,'贵阳北 龙里北 都匀东 榕江 从江 三江南 桂林西 阳朔 贺州 怀集 肇庆东 佛山西 广州南'],
 ['guangshen','广深港高铁',2018,'广州南 庆盛 虎门 光明城 深圳北 福田 香港西九龙'],
 ['nanguang','南广铁路',2014,'南宁东 贵港 桂平 平南南 藤县 梧州南 郁南 南江口 云浮东 肇庆东 三水南 佛山西 广州南'],
 ['fuxia','福厦高铁',2023,'福州南 福清西 莆田 泉港 泉州东 泉州南 厦门北 漳州'],
 ['huning','沪宁城际',2010,'上海 上海西 南翔北 安亭北 昆山南 阳澄湖 苏州园区 苏州 苏州新区 无锡新区 无锡 惠山 戚墅堰 常州 丹阳 镇江 宝华山 仙林 南京'],
 ['hefu','合福高铁',2015,'合肥南 巢湖东 无为 铜陵北 南陵 泾县 旌德 绩溪北 黄山北 婺源 德兴 上饶 武夷山北 南平市 建瓯西 延平 古田北 闽清北 福州'],
 ['kunmo','中老铁路 · 国内段',2021,'昆明南 玉溪 峨山 元江 墨江 宁洱 普洱 野象谷 西双版纳 橄榄坝 勐腊 磨憨'],
 ['lalin','拉林铁路',2021,'拉萨 贡嘎 扎囊 山南 桑日 加查 朗县 米林 林芝'],
 ['lari','拉日铁路',2014,'拉萨 曲水县 尼木 仁布 日喀则'],
 ['qingyan','青盐铁路',2018,'青岛西 董家口 日照西 岚山西 赣榆 连云港 响水县 滨海港 阜宁东 射阳 盐城'],
 ['hainan','海南东环铁路',2010,'海口 海口东 美兰 文昌 琼海 博鳌 万宁 陵水 亚龙湾 三亚'],
 ['daxi','大西高铁 · 太西段',2014,'太原南 晋中 太谷西 祁县东 平遥古城 介休东 灵石东 霍州东 洪洞西 临汾西 襄汾西 侯马西 闻喜西 运城北 永济北 大荔 渭南北 西安北']
 ];
 const fix={'海晏':[100.97,36.91],'刚察':[100.14,37.31],'天峻':[99.02,37.30],'乌兰':[98.47,36.93],'安多':[91.66,32.23],'当雄':[91.10,30.47],'亦庄':[116.60,39.81],'永乐':[116.80,39.69],'宝华山':[119.04,32.15],'东岔':[106.72,34.46],'尼木':[90.15,29.32],'仁布':[89.84,29.24],'曲水县':[90.73,29.34]};
 const point=n=>national10.points[n]||range09.point(n)||(n==='庆盛'?[113.49,22.865]:fix[n]);
 const full=r=>r[3]?r[3].split(' '):r[0]==='jinghu'?footprintTrack.names:jingguangTrack08.names;
 const keyFor=t=>JSON.stringify([t.id,t.day,t.footprint.from,t.footprint.to,t.train||'']);
 function bindings(){
   const raw=read(rideKey,[]);
   return new Map(Array.isArray(raw)?raw.filter(v=>Array.isArray(v)&&v.length===2&&routes.some(r=>r[0]===v[1])):[]);
 }
 function actual(rows){
return confirmedRides09(rows);
 }
 function coverage(rows=record,custom){
   const rides=actual(rows),assigned=bindings();
   return (custom?[custom]:routes).map(r=>{
     const [id,name,year]=r,names=full(r),total=names.length-1,done=Array(total).fill(false);
     for(const t of rides){
       const f=t.footprint;
       if(custom?t.train!==custom[0]||t.day!==custom[5][names.indexOf(stationName(f.from))]:((['jinghu','jingguang'].includes(f.line)?f.line:assigned.get(keyFor(t)))!==id))continue;
       const a=names.indexOf(stationName(f.from)),b=names.indexOf(stationName(f.to));
       if(a<0||b<0||a===b||custom&&a>b)continue;
       done.fill(true,Math.min(a,b),Math.max(a,b));
     }
     const gaps=[];
     for(let i=0;i<total;i++)if(!done[i]){const start=i;while(i+1<total&&!done[i+1])i++;gaps.push([start,i+1]);}
     return {id,name,year,names,done,total,count:done.filter(Boolean).length,gaps};
   });
 }
 const anchors=[
 [1881,'唐胥铁路',[[118.18,39.62],[118.12,39.54]]],[1909,'京张铁路',[[116.36,39.94],[116.02,40.35],[115.53,40.4],[114.88,40.79]]],
 [1952,'成渝铁路',[[104.07,30.67],[104.64,30.12],[105.06,29.59],[105.86,29.35],[106.53,29.56]]],
 [1957,'京广铁路',[[116.4,39.9],[114.48,38.04],[113.62,34.75],[114.28,30.55],[113,28.15],[113.26,23.13]]],
 [1968,'京沪铁路贯通',[[116.4,39.9],[117.2,39.12],[117,36.65],[117.2,34.27],[118.74,32.11],[121.47,31.23]]],
 [2003,'粤海铁路',[[110.36,21.27],[110.09,20.9],[110.16,20.03],[110.32,20.04]]]
 ];
 const globalLines=[
 ['中老铁路','昆明 玉溪 普洱 西双版纳 磨憨 磨丁 琅勃拉邦 万荣 万象',[[102.7,25.05],[102.54,24.35],[100.97,22.78],[100.77,22.01],[101.66,21.2],[101.65,21.18],[102.14,19.88],[102.45,18.93],[102.65,18.01]],'客货运输 · 2021 年全线通车'],
 ['中欧班列 · 西通道示意','重庆 西安 兰州 乌鲁木齐 阿拉山口 多斯特克 阿斯塔纳 叶卡捷琳堡 莫斯科 明斯克 布列斯特 华沙 杜伊斯堡',[[106.54,29.54],[108.95,34.28],[103.84,36.06],[87.61,43.8],[82.57,45.17],[82.49,45.24],[71.45,51.16],[60.6,56.83],[37.62,55.75],[27.57,53.9],[23.68,52.1],[21.01,52.23],[6.76,51.43]],'跨境货运 · 西通道口岸示意，班列径路随班期调整'],
 ['中蒙俄铁路','北京 张家口 大同 集宁 二连浩特 扎门乌德 乌兰巴托 苏赫巴托尔 乌兰乌德 莫斯科',[[116.37,39.91],[114.88,40.79],[113.3,40.08],[113.1,41.03],[111.98,43.65],[111.9,43.73],[106.92,47.92],[106.2,50.23],[107.59,51.83],[37.62,55.75]],'跨境通道示意 · 仅列主要节点，运行以当期公告为准']
 ];
 const p12={gold:'#ffbf72',ice:'#47e9e4',blue:'#83acfe',dim:'#597698',purple:'#c49aff'};
 function series(path,color,width=2,dash=[]){return {path:path.filter(Boolean),color,width,dash};}
 const pts=p=>Array.from({length:(p.length-1)/2},(_,i)=>[p[2*i+1]/1e5,p[2*i+2]/1e5]);
 const pointList=r=>pts(r.places||r.paths[0]);
 // Keep a journey preview independent of the main map camera, GPS and layer presets.
 function stopMap(canvas,names){
   const marks=names.map(n=>[n,national10.points[n]]);
   if(marks.length<2||marks.some(([,p])=>!p||!p.every(Number.isFinite)))return false;
   const path=series(marks.map(([,p])=>p),'#66fff0',2.6,[6,4]);
   path.reference=true;
   const ends=[['上 · '+marks[0][0],marks[0][1]],['下 · '+marks.at(-1)[0],marks.at(-1)[1]]];
   map(canvas,[path],ends.concat(marks.slice(1,-1)));
   return true;
 }
 function plot(canvas){
   const w=canvas.clientWidth||300,h=canvas.clientHeight||256,d=Math.min(ecoMap11()?1.15:2,devicePixelRatio||1);
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
   const ctx=canvas.getContext('2d');ctx.scale(d,d);
   const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#0f2844');bg.addColorStop(1,'#040f21');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
   ctx.font='bold 12px system-ui';ctx.textBaseline='middle';ctx.lineCap='round';ctx.lineJoin='round';
   return {ctx,w,h};
 }
 function map(canvas,lines,names=[],national=false,sat=false){
   const {ctx,w,h}=plot(canvas),all=lines.flatMap(l=>l.path);
   if(!all.length)return;
   const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
   const [x0,y0,x1,y1]=national?[73.3,17.5,135.4,54]:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
   const k=Math.min((w-(national?18:52))/Math.max(.12,x1-x0),(h-48)/Math.max(.15,(y1-y0)*1.25)),x=u=>w/2+(u-(x0+x1)/2)*k,y=v=>h/2+((y0+y1)/2-v)*k*1.25;
   const photo=sat&&(sat==='night'?maps13.image:satellite)(()=>{if(canvas.isConnected&&canvas.dataset.sat===String(sat))map(canvas,lines,names,national,sat)});
   canvas.dataset.sat=String(sat);
   if(photo){ctx.drawImage(photo,x(69),y(56),70*k,44*k*1.25);ctx.fillStyle='#00122933';ctx.fillRect(0,0,w,h);}
   else{
     ctx.strokeStyle='#77bfff11';ctx.lineWidth=1;ctx.beginPath();
     for(let a=0;a<w;a+=24){ctx.moveTo(a,0);ctx.lineTo(a,h);}
     for(let b=0;b<h;b+=24){ctx.moveTo(0,b);ctx.lineTo(w,b);}
     ctx.stroke();
     if(k<32){
       ctx.beginPath();for(const ring of network.borders){let last;
         for(const [u,v] of ring){const a=x(u),b=y(v);if(!last)ctx.moveTo(a,b);else if(Math.abs(a-last[0])+Math.abs(b-last[1])<1)continue;else ctx.lineTo(a,b);last=[a,b];}
         ctx.closePath();}
       ctx.fillStyle='#103353';ctx.fill('evenodd');ctx.strokeStyle='#2c526c';ctx.stroke();
     }
   }
   if(lines[0]?.reference){
     const left=(x0+x1)/2-w/2/k,right=(x0+x1)/2+w/2/k,bottom=(y0+y1)/2-h/2/(k*1.25),top=(y0+y1)/2+h/2/(k*1.25);
     ctx.save();ctx.translate(x(0),y(0));ctx.scale(k,-k*1.25);
     if(k<55&&overviewImage.naturalWidth){
       ctx.save();ctx.translate(70,56);ctx.scale(1/30,-1/37.5);
       ctx.globalAlpha=.55;ctx.drawImage(overviewImage,0,0);ctx.restore();
     }else if(k>=55){
       ctx.strokeStyle='#4c84b7';ctx.lineWidth=1.25/k;
       for(const t of tileIndex11.find([left*1e4,bottom*1e4,right*1e4,top*1e4])){
          for(const [kind,path] of visiblePaths11(t,false,true,k))if(kind===1||kind===2)ctx.stroke(path);
       }
     }
     ctx.restore();
   }
   for(const l of lines){
     ctx.strokeStyle=l.color;ctx.lineWidth=l.width;ctx.beginPath();ctx.setLineDash(l.dash);
     l.path.forEach(([u,v],i)=>ctx[i?'lineTo':'moveTo'](x(u),y(v)));ctx.stroke();
   }
   ctx.setLineDash([]);
   const taken=[];
   for(const [label,p] of names){
     if(!p)continue;
     const a=x(p[0]),b=y(p[1]);
     ctx.fillStyle='#ebf8ff';ctx.beginPath();ctx.arc(a,b,2.6,0,7);ctx.fill();
     const width=ctx.measureText(label).width,tx=Math.max(4,Math.min(w-width-4,a<w/2?a+6:a-6-width)),ty=b>h-17?b-11:b+11;
     if(taken.some(([u,v,l])=>Math.abs(ty-v)<17&&tx<u+l+5&&u<tx+width+5))continue;
     ctx.strokeStyle='#041326';ctx.lineWidth=3;ctx.strokeText(label,tx,ty);ctx.fillText(label,tx,ty);taken.push([tx,ty,width]);
   }
 }
 const tags=(p,n)=>[0,p.length-1,...p.map((_,i)=>i).slice(1,-1)].map(i=>[n[i],p[i]]).filter(([v])=>v);
 let dem;
 function height(lon,lat){
   if(!dem){const data=atob(relief12.z);dem=new DataView(Uint8Array.from(data,v=>v.charCodeAt(0)).buffer);}
   const i=Math.min(349.99999,Math.max(0,(lon-69)*5)),j=Math.min(214.99999,Math.max(0,(55-lat)*5));
   const a=Math.floor(i),b=Math.floor(j),u=i-a,v=j-b,n=(b*351+a)*2;
   const val=o=>Math.max(-120,dem.getInt16(o,true)),mix=o=>val(o)*(1-u)+val(o+2)*u;
   return mix(n)*(1-v)+mix(n+702)*v;
 }
 function terrain(canvas,points,names,angle,exag){
   const {ctx,w,h}=plot(canvas),eco=ecoMap11(),N=eco?26:43;
   const rad=angle*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
   const cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
   const latScale=Math.cos(cy*Math.PI/180),span=Math.max(3,Math.max(...ys)-Math.min(...ys),latScale*(Math.max(...xs)-Math.min(...xs)))*1.23;
   const factor=Math.min(w*.69,h*.8),lift=h*.31*exag/6200;
   const project=(a,b)=>{
     const u=(a*c-b*s)*span,v=(a*s+b*c)*span,z=height(cx+u/latScale,cy+v);
     return [w/2+a*factor,h*.59-b*factor*.62-z*lift,z];
   };
   let prior;
   for(let j=0;j<=N;j++){
     const line=Array.from({length:N+1},(_,i)=>project(i/N-.5,.5-j/N));
     if(prior)for(let i=0;i<N;i++){
       const [a,b,d,e]=[prior[i],prior[i+1],line[i+1],line[i]],z=(a[2]+b[2]+d[2]+e[2])*.25;
       const hue=z<0?205:178-z*.018,light=19+z*.006+Math.max(-12,Math.min(14,(a[2]-d[2])*.009));
       ctx.fillStyle='hsl('+hue+' 44% '+light+'%)';ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.65;
       ctx.beginPath();ctx.moveTo(a[0],a[1]);for(const p of [b,d,e])ctx.lineTo(p[0],p[1]);ctx.closePath();ctx.fill();ctx.stroke();
       if(j===N){ctx.beginPath();ctx.moveTo(e[0],e[1]);ctx.lineTo(d[0],d[1]);ctx.lineTo(d[0],h*.61+factor*.31);ctx.lineTo(e[0],h*.61+factor*.31);ctx.fillStyle='#0c434d';ctx.fill();ctx.stroke();}
     }
     prior=line;
   }
   const proj=([x,y])=>{const u=(x-cx)*latScale/span,v=(y-cy)/span;return project(u*c+v*s,-u*s+v*c);};
   ctx.beginPath();
   for(let j=0;j<points.length-1;j++)for(let m=0;m<=24;m++){
     const p=points[j].map((v,i)=>v+(points[j+1][i]-v)*m/24),[x,y]=proj(p);
     ctx.lineTo(x,y-2);
   }
   ctx.lineWidth=4;ctx.strokeStyle='#092031';ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle=p12.gold;ctx.stroke();
   const taken=[];
   for(const [name,p] of tags(points,names)){
     const [x,y]=proj(p);ctx.fillStyle='#fff2dc';ctx.beginPath();ctx.arc(x,y-2,2.7,0,7);ctx.fill();
     if(taken.some(([a,b])=>Math.abs(x-a)<67&&Math.abs(y-b)<26))continue;
     const tx=Math.min(w-ctx.measureText(name).width-4,Math.max(5,x-14)),ty=y>26?y-16:y+15;
     ctx.strokeStyle='#08172b';ctx.lineWidth=3;ctx.strokeText(name,tx,ty);ctx.fillText(name,tx,ty);taken.push([x,y]);
   }
   ctx.fillStyle='#aac8d8';ctx.font='11px system-ui';ctx.fillText('地形示意 · 高度夸张显示',10,h-13);
   ctx.save();ctx.translate(w-22,23);ctx.rotate(rad);ctx.strokeStyle=p12.ice;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-4,-5);ctx.lineTo(0,-11);ctx.lineTo(4,-5);ctx.moveTo(0,-11);ctx.lineTo(0,8);ctx.stroke();ctx.restore();
 }
 const tabs={unridden:'未乘区段',terrain:'3D 地形',satellite:'卫星',history:'变迁',speed:'速度',build:'建设',city:'城轨',abroad:'跨境',style:'自定义'};
 function open(tab='unridden'){
   let operating=tab==='operating';if(operating)tab='speed';
   if(!Object.hasOwn(tabs,tab))tab='unridden';
   const d=toolDialog08('铁路地图专题','<div class="a12tabs">'+Object.keys(tabs).map(k=>'<button data-tab12="'+k+'">'+tabs[k]+'</button>').join('')+'</div><section class="a12"></section>','atlas12');
   const panel=d.querySelector('.a12'),q=s=>panel.querySelector(s),all=s=>panel.querySelectorAll(s);
   const choices=(labels,i=0,name='选择线路',id='choice')=>'<select aria-label="'+name+'" class="'+id+'">'+labels.map((n,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>';
   const area='<canvas aria-label="地理位置示意图" role="img"></canvas>';
   const hint=t=>'<p>'+t+'</p>';
   const cta=(t,fn)=>'<button type="button" class="wide" data-link="'+fn+'">'+t+' ›</button>';
   const plan=(a,b)=>{
     trip={from:a,to:b,day:trip.day>=offsetDate(0)?trip.day:offsetDate(0),train:'',deadline:''};
     question='';needsParse=false;invalidateDraft();closeRailDialog(d);go('plan');
   };
   const jump=(lon,lat,z,metro=false)=>{
     closeRailDialog(d);if(page!=='atlas')selectTab('atlas');
     if(metro){mapLayers.metro=true;mapLayers.stations=true;refreshMapLayers();}
     clearRail();Object.assign(camera,{lon,lat,z});setRailSheet(0);mapUI?.draw();
   };
   let paint=()=>{},raf;
   const redraw=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(d.open)paint();});};
   const observe=new ResizeObserver(redraw);observe.observe(d);
   d.addEventListener('close',()=>{observe.disconnect();cancelAnimationFrame(raf);},{once:true});
   let line=0,year=2026,city=0,mode=0,az=-22,exag=1,globalId=0,custom=null,speedId=0,project=0,after=true,near=false;
   function missing(){
     const lines=coverage(),rides=actual(record),assigned=bindings();
     if(custom)lines.push(coverage(record,custom)[0]);
     const r=lines[line]||lines[0],used=lines.indexOf(r),isCustom=used===routes.length;
     const subs=rides.filter(t=>!['jinghu','jingguang'].includes(t.footprint.line)).map(t=>{
       const f=t.footprint,names=[stationName(f.from),stationName(f.to)];
       const candidates=lines.slice(2,routes.length).filter(l=>names.every(n=>l.names.includes(n)));
       return {t,candidates};
     }).filter(s=>s.candidates.length);
     const xx=r.names.map(point);
     panel.innerHTML=choices(lines.map(t=>t.name+'　'+t.count+' / '+t.total),used)+
       '<div class="a12stat"><b>'+r.count+' / '+r.total+' 段已乘</b><button data-scope>'+(near?'查看全国':'聚焦线路')+'</button></div>'+
       '<progress max="'+r.total+'" value="'+r.count+'"></progress>'+area+
       '<div class="a12legend"><b>━ 已乘</b><i>┄ 待探索</i><span>参考节点</span></div>'+
       (r.gaps.length?'<h3>尚缺 '+r.gaps.length+' 段连续区间</h3>'+r.gaps.map(([a,b],i)=>'<button data-gap="'+i+'"><span>'+esc(r.names[a]+' → '+r.names[b])+'</span><b>规划 ›</b></button>').join(''):'<h3>参考区段已全部点亮</h3>')+
       (!isCustom&&r.gaps.length?'<button class="wide primary" onclick="openGap13(\''+r.id+'\')">补线旅行 · 查看车次与预算</button>':'')+
       hint(isCustom?'按所查始发日与本人同一车次、上车日、实际上下车站匹配，仅表示相邻停靠站之间的乘车记录。':'在「我的」登记实际乘车区段。京沪、京广按已选线路匹配，其他线路请在下方关联。仅统计列出的主要节点，虚线为站间示意。')+
       (subs.length?'<details><summary>关联已乘线路 · '+subs.length+'</summary>'+subs.map(({t,candidates},i)=>'<label>'+esc(t.day+' · '+t.footprint.from+' → '+t.footprint.to)+'<select data-owner="'+i+'"><option value="">未确认线路</option>'+candidates.map(c=>'<option value="'+c.id+'" '+(assigned.get(keyFor(t))===c.id?'selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select></label>').join('')+'<p>请按实际路径选择。关联仅存本机。</p></details>':'')+
       '<details '+(isCustom?'open':'')+'><summary>按任意已收录车次查看缺口</summary><form><label>列车始发日期<input type="date" value="'+esc(custom?.[4]||offsetDate(0))+'" required></label><label>车次号<input value="'+esc(custom?.[0]||trip.train||'G1')+'" maxlength="6" required></label><button>查该车次</button></form><p role="status"></p></details>'+
       '<small>全国总览展示 '+routes.length+' 条代表线路。车次停靠计划来自中国铁路 GTFS，不能推断具体物理线路。</small>';
     q('form').onsubmit=e=>{
       e.preventDefault();
       const [day,code]=[...all('form input')].map(v=>v.value.trim().toUpperCase());
       const t=planner11.train(day,code);
       if(!t){q('[role=status]').textContent='该日尚无这趟车的计划，请核对始发日或更新资料。';return;}
       custom=[code,code+' · '+day,0,t.stops.map(p=>p.name).join(' '),day,t.stops.map(p=>p.depDay)];line=routes.length;near=true;missing();
     };
     q('.choice').onchange=e=>{line=+e.target.value;near=true;missing()};
     q('[data-scope]').onclick=()=>{near=!near;missing()};
     all('[data-gap]').forEach(b=>b.onclick=()=>{const [i,j]=r.gaps[b.dataset.gap];if(!isCustom&&typeof openGap13==='function')openGap13(r.id,i,j);else plan(r.names[i],r.names[j]);});
     all('[data-owner]').forEach(s=>s.onchange=()=>{
       const {t}=subs[s.dataset.owner];assigned.set(keyFor(t),s.value);
       const ids=new Set(rides.map(keyFor));
       if(!write(rideKey,[...assigned].filter(([k,v])=>ids.has(k)&&v)))msg('未能保存线路关联');
       if(s.value)line=lines.findIndex(r=>r.id===s.value);
       near=true;missing();
     });
     paint=()=>{
       const routes=near?[]:lines.filter(l=>l!==r&&l.id!==custom?.[0]).map(l=>series(l.names.map(point),'#4b7099',1.2));
       const segs=r.done.map((done,i)=>{let path;
         if(r.id==='jinghu')path=footprintTrack.sections[i];
         if(r.id==='jingguang')path=jingguangTrack08.sections[i];
         return series(path?.length?path:[xx[i],xx[i+1]],done?p12.ice:p12.gold,done?3.5:2.3,done?[]:[5,4]);
       });
       const labels=tags(xx,r.names);map(q('canvas'),routes.concat(segs),near?labels:labels.slice(0,2),!near);
     };
     redraw();
   }
   function relief(){
     const routes=profileRoutes11.map(([name,labels,note])=>({name,labels:labels.split(' '),note}));
     const r=routes[mode],names=r.labels.filter(n=>terrainExtras11[n]||point(n)),pts=names.map(n=>terrainExtras11[n]||point(n));
     panel.innerHTML=choices(routes.map(r=>r.name),mode)+area+
       '<label>旋转视角<input aria-label="旋转视角" type="range" min="-180" max="180" value="'+az+'"></label><label>地形起伏<input aria-label="地形起伏" type="range" min="0" max="1.65" step=".05" value="'+exag+'"></label>'+
       hint(esc(r.note))+cta('高程曲线与桥隧提示','profile')+
       '<small>Mapzen Terrain Tiles · 约 0.2° 网格，经插值和垂直放大。橙线沿节点连线投影于地表，不表示轨面、隧道深度或工程选址。'+sourceLink('https://github.com/tilezen/joerd/blob/master/docs/attribution.md','数据署名')+'</small>';
     paint=()=>terrain(q('canvas'),pts,names,az,exag);
     q('.choice').onchange=e=>{mode=+e.target.value;relief()};
     const [a,b]=all('input');a.oninput=()=>{az=+a.value;redraw()};b.oninput=()=>{exag=+b.value;redraw()};
     q('[data-link]').onclick=()=>openProfile11(r.name);redraw();
   }
   function history(){
     const lines=anchors.concat(routes.map(r=>[r[2],r[1],full(r).map(point)])).concat(
      BUILD_ROUTES10.items.filter(r=>r.stage===0&&r.cite?.[0].startsWith('2026-09')&&!r.name.includes('京通')).map(r=>[2026,r.name,pointList(r)])
     ).sort((a,b)=>a[0]-b[0]);
     const years=[...new Set(lines.map(v=>v[0]))];
     panel.innerHTML='<div class="a12stat"><b></b><span></span></div>'+area+
      '<input type="range" aria-label="历史年份" min="1881" max="2026" value="'+year+'">'+
      '<div class="a12buttons"><button data-step="-1">上一个节点</button><button data-step="1">下一个节点</button></div>'+
      '<h3></h3>'+hint('按代表性线路贯通年份累计显示，以今名和概略节点表示。包含已变更的历史线路，未复原各年全部轨道。')+
      cta('在地球上看工程故事','globe');
     const update=()=>{
       const visible=lines.filter(r=>r[0]<=year),event=visible.at(-1)[0],current=visible.filter(r=>r[0]===event);
       q('b').textContent=year+' 年';q('.a12stat span').textContent=visible.length+' 项里程碑';
       q('h3').textContent=event+' · '+current.map(r=>r[1]).join('、');
       q('[data-step="-1"]').disabled=year===years[0];q('[data-step="1"]').disabled=year===years.at(-1);
       paint=()=>map(q('canvas'),visible.map(r=>series(r[2],r[0]===event?p12.gold:p12.ice,r[0]===event?3:1.5)),current.map(r=>[r[1],r[2].find(Boolean)]),true);redraw();
     };
     q('input').oninput=e=>{year=+e.target.value;update()};
     all('[data-step]').forEach(b=>b.onclick=()=>{
       year=+b.dataset.step===1?years.find(y=>y>year)||2026:years.filter(y=>y<year).at(-1)||1881;
       q('input').value=year;update();
     });
     q('[data-link]').onclick=()=>openAtlas08('history');update();
   }
   const cite=r=>sourceLink(r.cite[2],r.cite[1]+' · '+r.cite[0]);
   function speeds(){
     const items=[...(typeof map15==='object'?map15.speedRows(operating):[]),...(operating?[]:BUILD_ROUTES10.items.filter(r=>r.cite&&engineering11.designSpeed(r.name)))];
     const val=r=>r.speed||engineering11.designSpeed(r.name);
     const ink=n=>n>=350?p12.gold:n>=250?p12.ice:n>=200?p12.purple:p12.blue;
     const selected=items[speedId-1];
     const rows=selected?[selected]:items;
     const legend=[...new Set(items.map(val))].sort((a,b)=>b-a);
     panel.innerHTML='<button data-mode15>切换至'+(operating?'设计速度':'最高运营速度')+' ›</button>'+choices(['全部 · '+items.length+' 条有资料线路',...items.map(r=>r.name+' · '+val(r)+' km/h')],speedId)+area+
      '<div class="a12legend">'+legend.map(n=>'<span style="color:'+ink(n)+'">━ '+n+'</span>').join('')+'<span>'+(operating?'最高运营':'设计')+' km/h</span></div>'+
      (selected?'<h3>'+esc(selected.name)+' · '+engineering11.phase(selected)+'</h3>'+hint(esc(selected.note))+cite(selected):'')+
      hint(operating?'按代表线路公开最高运营速度着色。不同车次与区段可能限速，未接入实时速度。':'按文献中的线路设计速度着色，含在建工程。虚线为建设期项目，不表示实际开行或列车速度。')+
      rows.map(r=>'<button data-speed="'+(items.indexOf(r)+1)+'"><span>'+esc(r.name)+'</span><b>'+val(r)+' km/h ›</b></button>').join('');
     paint=()=>map(q('canvas'),rows.flatMap(r=>r.paths.map(p=>series(pts(p),ink(val(r)),selected?3:2.6,r.stage===1?[5,3]:[]))),selected?tags(pointList(selected),selected.labels.split(' ')):[],!selected);
     q('.choice').onchange=e=>{speedId=+e.target.value;speeds()};
     q('[data-mode15]').onclick=()=>{operating=!operating;speedId=0;speeds();redraw();};
     all('[data-speed]').forEach(b=>b.onclick=()=>{speedId=+b.dataset.speed;d.scrollTop=0;speeds()});redraw();
   }
   function projects(){
     const items=BUILD_ROUTES10.items.filter(r=>r.cite&&r.stage===1).sort((a,b)=>Number(b.name==='兰合铁路')-Number(a.name==='兰合铁路'));
     const r=items[project],p=pointList(r),labels=r.labels.split(' ');
     panel.innerHTML=choices(items.map(v=>v.name),project)+area+
      '<div class="a12buttons"><button aria-pressed="'+!after+'">现有线路</button><button aria-pressed="'+after+'">叠加工程</button></div>'+
      '<h3>'+esc(r.name)+' · '+engineering11.phase(r)+'</h3>'+
      hint(esc(r.note))+
      '<p class="a12call">'+(r.name==='兰合铁路'?'目标 · 2027 年底具备开通运营条件，正式开通时间待公告。':'目前资料未确认开通年份。')+'</p>'+cite(r)+
      hint('蓝色为现有 OSM 铁路参考底图，橙色为项目线路或概略连线。对比仅展示项目叠加效果，地图标注可能滞后或包含施工段。')+
      cta('全部工程与动态','more');
     paint=()=>{
       const guide=series(p,'transparent');
       guide.reference=true;
       map(q('canvas'),[guide,...r.paths.map(a=>series(pts(a),after?p12.gold:'transparent',3,[6,4]))],tags(p,labels));
     };
     q('.choice').onchange=e=>{project=+e.target.value;projects()};
     all('.a12buttons button').forEach((b,i)=>b.onclick=()=>{after=!!i;projects()});
     q('[data-link]').onclick=()=>openRange09('build');redraw();
   }
   let metro=-1;
   function cityLines(){
     const cities=metroCatalog(),c=cities[city];
     if(!c?.lines?.length){panel.innerHTML=hint('此版本未收录本地城轨。');return;}
     const rows=metro<0?c.lines:[c.lines[metro]];
     const paths=rows.map(l=>{
       const pts=l.stops.filter(t=>Number.isFinite(t[1])&&Number.isFinite(t[2])).map(([name,x,y])=>{
         const [a,b]=metroOrigin([name,'','',x,y],c);return [2*x-a,2*y-b];
       });
       if(l.loop&&pts.length)pts.push(pts[0]);return series(pts,lineTint(l),metro<0?1.7:3);
     }).filter(l=>l.path.length>1);
     const names=rail10.names(c.name).map(n=>[n,point(n)]).filter(([n,p])=>p&&national10.telecodes[n]).map(([n,p])=>{
       let best=Infinity,hub='';const [a,b]=metroOrigin([n,'','',...p],c);
       for(const l of rows)for(const [stop,sx,sy] of l.stops){
         if(!Number.isFinite(sx)||!Number.isFinite(sy))continue;
         const dist=metroDistance(a,b,sx,sy);
         if(dist<best){best=dist;hub=l.name+' '+stop;}
       }
       return [n,p,best,hub];
     }).filter(v=>v[2]<1800).sort((a,b)=>a[2]-b[2]);
     panel.innerHTML=choices(cities.map(c=>c.name+' · '+c.lines.length+' 条记录'),city,'选择城市','cities')+
       choices(['城市轨道合并展示',...c.lines.map(l=>l.name)],metro+1,'城轨线路')+area+
       hint('彩色为已收录城市轨道站序，蓝色为铁路底图。仅按两站直线距离匹配 1.8 km 内的铁路接驳，步行路径以现场指引为准。')+
       cta('城轨站序与换乘','more')+
       (names.length?names.slice(0,12).map(([n,p,dist,hub],j)=>'<button data-metro="'+j+'"><span>'+esc(n)+'站<br><small>'+esc(hub)+'</small></span><b>约 '+Math.round(dist)+' m ›</b></button>').join(''):hint('本地未匹配邻近铁路站。'));
     if(paths.length)paths[0].reference=true;
     paint=()=>map(q('canvas'),paths,names.slice(0,15));
     q('.cities').onchange=e=>{city=+e.target.value;metro=-1;cityLines()};
     q('.choice').onchange=e=>{metro=+e.target.value-1;cityLines()};
     q('[data-link]').onclick=()=>{openStationHub(names[0]?.[0]||'北京南');enterMetro(city,metro);};
     all('[data-metro]').forEach(b=>b.onclick=()=>jump(...names[b.dataset.metro][1],145,true));redraw();
   }
   function world(){
     const [name,labels,path,description]=globalLines[globalId];
     panel.innerHTML=choices(globalLines.map(g=>g[0]),globalId)+area+'<h3>'+esc(name)+'</h3>'+hint(esc(description))+hint(labels.split(' ').join(' → '))+hint('按主要城市和口岸标记，用直线连接节点。未收录实时班期、跨境购票或口岸通行状态。')+sourceLink('https://www.china-railway.com.cn/','中国国家铁路集团');
     paint=()=>map(q('canvas'),[series(path,p12.ice,2.5,[6,4])],tags(path,labels.split(' ')));redraw();
     q('.choice').onchange=e=>{globalId=+e.target.value;world()};
   }
   function style(sat){
     const temp={...config};if(sat)temp.background='sat';
     panel.innerHTML=area+
       '<label>全国底图<select class="background">'+[['navy','深空蓝'],['ink','墨黑'],['sat','NASA 蓝色弹珠 · 卫星合成'],['night','NASA 黑色弹珠 · 夜间灯光']].map(([v,title])=>'<option value="'+v+'" '+(temp.background===v?'selected':'')+'>'+title+'</option>').join('')+'</select></label>'+
       '<div class="a12colors">'+inks.map((n,i)=>'<label>'+['高铁','干线','支线','站场'][i]+'<input type="color" data-ink="'+n+'" value="'+temp[n]+'"></label>').join('')+'</div>'+
       '<label>线路透明度<input aria-label="线路透明度" class="alpha" type="range" min="15" max="100" value="'+temp.alpha+'"></label>'+
       '<label><input type="checkbox" '+(temp.labels?'checked':'')+'> 标注城市及车站</label>'+
       '<div class="a12buttons"><button class="reset">恢复默认</button><button class="primary apply">应用到地图</button></div>'+
       '<small>'+sourceLink('https://earthobservatory.nasa.gov/features/BlueMarble','NASA · Blue Marble Next Generation')+' · EOSDIS GIBS。历史卫星合成，非实时影像。全国底图放大到区域层级后切换到矢量细节。</small>';
     function update(){
       for(const k of all('[data-ink]'))temp[k.dataset.ink]=k.value;
       temp.background=q('.background').value;temp.labels=q('[type=checkbox]').checked;temp.alpha=+q('.alpha').value;
       paint=()=>{
         map(q('canvas'),routes.map((r,i)=>series(full(r).map(point),temp[i===3||i===16?'trunk':'speed']+Math.round(temp.alpha*2.55).toString(16).padStart(2,'0'),1.4)),temp.labels?places.slice(0,10).map(([n,...p])=>[n,p]):[],true,temp.background==='night'?'night':temp.background==='sat');
       };redraw();
     }
     function save(data){
       apply(data);const ok=write(key,config);
       if(data.background==='sat'||data.background==='night')jump(104,35.5,1);
       else{closeRailDialog(d);if(page!=='atlas')selectTab('atlas');else mapUI?.draw();}
       for(const button of document.querySelectorAll('[data-map-layer]')){
         const color=railInk[railKinds.indexOf(button.dataset.mapLayer)];if(color)button.style.setProperty('--swatch',color);
       }
       if(!ok)msg('存储空间不足，设置仅在本次会话有效');
     }
     q('.apply').onclick=()=>save(temp);q('.reset').onclick=()=>save(defaults);
     all('select,input').forEach(v=>v.oninput=update);update();
   }
   function show(){
     panel.innerHTML='';paint=()=>{};
     d.querySelectorAll('[data-tab12]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab12===tab)));
     ({unridden:missing,history,speed:speeds,build:projects,city:cityLines,abroad:world,terrain:relief,style:()=>style(false),satellite:()=>style(true)})[tab]();
     panel.insertAdjacentHTML('beforeend','<small class="a12footer">线路、站点示意 · '+sourceLink('https://www.openstreetmap.org/copyright','© OpenStreetMap 贡献者')+' · ODbL 1.0</small>');
     d.scrollTop=0;
   }
   d.querySelectorAll('[data-tab12]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab12;show()});show();
 }
 return {open,stopMap,config,satellite,coverage,routes,height,point,apply,anchors,full,bindings,keyFor};
})();
function openAtlas12(tab){atlas12.open(tab);}

