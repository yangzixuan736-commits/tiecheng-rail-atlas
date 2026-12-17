// Map interactions are local. The opt-in single GPS fix and the scheduled
// simulation are independent, and neither writes to a journey or a backup.
const map15=(()=>{
 const q=(s,host=document)=>host.querySelector(s);
 const opts={speed:false,trains:false,cycle:'auto',operating:false};
 let prior=null;
 function stars(enable){
   if(enable&&!prior){
     prior={trains:opts.trains,speed:opts.speed,operating:opts.operating};
     opts.trains=true;opts.speed=false;
   }else if(!enable&&prior){Object.assign(opts,prior);prior=null;grades=null;}
   mapUI?.draw();
 }
 try{const cycle=localStorage.getItem('tc-map-cycle15');if(['day','night'].includes(cycle))opts.cycle=cycle;}catch{}
 const labelDay=['自动昼夜','日间','夜间'],modes=['auto','day','night'];
 const now=()=>{const d=railCalendar();return 60*d.getUTCHours()+d.getUTCMinutes()+d.getUTCSeconds()/60;};
 const day=()=>opts.cycle==='day'||opts.cycle==='auto'&&now()>=360&&now()<1080;
 const button=(key,label,style='')=>'<button type="button" data-geo15="'+key+'" class="'+style+'">'+label+'</button>';
 const pair=(...b)=>'<div class="m13duo">'+b.join('')+'</div>';
 const field=(key,label,v,args)=>'<label>'+label+'<input name="'+key+'" value="'+esc(String(v))+'" '+args+'></label>';
 const ink=n=>n>=350?'#ffbc61':n>=250?'#55efe4':n>=200?'#c3a5ff':'#8db2ff';
 // Kept separate because design speed and line maximum have different scopes.
 const references=[
   ['jinghu','京沪高速铁路',null,350],['jingguang','京广高速铁路',null,350],
   ['jingjin','京津城际铁路',350,350],['hada','哈大高速铁路',350,300],
   ['hefu','合福客运专线',350,300],['huning','沪宁城际铁路',350,null]
 ];
 function speedRows(operating=false){
   const rows=[];
   for(const [id,name,design,limit] of references){
     const speed=operating?limit:design;if(!speed)continue;
     const line=atlas12.routes.find(r=>r[0]===id),names=atlas12.full(line);
     const nodes=names.map(n=>atlas12.point(n));
     if(nodes.some(p=>!p))continue;
     const encode=coords=>[0,...coords.flatMap(p=>[Math.round(p[0]*1e5),Math.round(p[1]*1e5)])];
     const trace=storedTrack({footprint:{line:id,from:names[0],to:names.at(-1)}}),places=encode(nodes);
     rows.push({name,speed,stage:0,places,paths:[trace.length?encode(trace):places],labels:names.join(' '),
       note:(operating?'公开资料列出的最高运营速度':'公开资料列出的设计速度')+'。'+(trace.length?'线路轨迹按 OSM 简化。':'仅连代表站示意。')+'各区段与实际车次速度可能不同。',
       cite:['线路资料','维基百科','https://zh.wikipedia.org/wiki/'+encodeURIComponent(name)]});
   }
   return rows;
 }
 let grades=null;
 function design(){
   if(grades)return grades;
   grades=[];
   for(const item of [...speedRows(opts.operating),...(opts.operating?[]:BUILD_ROUTES10.items)]){
     const n=item.speed||engineering11.designSpeed(item.name);if(!n||!item.cite)continue;
     const path=new Path2D();
     for(const p of item.paths)for(let i=1;i<p.length;i+=2)path[i===1?'moveTo':'lineTo'](p[i]/1e5,p[i+1]/1e5);
     grades.push({path,n,built:item.stage===0});
   }
   return grades;
 }
 function preset(k){
   stars(false);
   const group={fast:['highSpeed','stations'],ride:['footprints'],city:['stations','metro','highSpeed','trunks']};
   for(const name of Object.keys(mapLayers))mapLayers[name]=k==='all'||group[k]?.includes(name)||false;
   opts.speed=false;opts.trains=false;
   if(k==='city'&&camera.z<40)camera.z=40;
   refreshMapLayers();
 }
 // Explicit snapshots only. Camera coordinates and temporary GPS fixes never enter a preset.
 function snapshot(){
   return {layers:{...mapLayers},style:{...atlas12.config},...opts,stars:!!prior};
 }
 function recall(v){
   if(!v||!v.layers||!v.style)return false;
   stars(false);grades=null;
   for(const k in mapLayers)if(typeof v.layers[k]==='boolean')mapLayers[k]=v.layers[k];
   for(const k of ['speed','operating','trains'])opts[k]=v[k]===true;
   if(modes.includes(v.cycle))opts.cycle=v.cycle;
   atlas12.apply(v.style);
   try{
     localStorage.setItem('tc-map-cycle15',opts.cycle);
     localStorage.setItem('tc-map-look12',JSON.stringify(atlas12.config));
   }catch{}
   if(v.stars===true){stars(true);prior.trains=false;}
   refreshMapLayers();return true;
 }
 function actions(){
   const name=officialName(selectedLocalStation||selectedStop);
   if(name)return '<button onclick="openExplore15(\'photo\',officialName(selectedLocalStation||selectedStop))">取景与日照</button><button onclick="openMaps13(\'hub\',officialName(selectedLocalStation||selectedStop))">枢纽方向</button>';
   if(activeRun())return '<button onclick="openReplay11(selectedRun,activeRun()?.date)">在沙盘回放 '+esc(selectedRun)+'</button>';
   if(picked>0){
     const norm=s=>s.replace(/高速铁路|客运专线|高铁|铁路|线$/g,'');
     const match=atlas12.routes.find(v=>norm(v[1])===norm(network.names[picked]));
     if(match)return '<button onclick="openExplore15(\'collection\',\''+match[0]+'\')">收集进度</button><button onclick="openGap13(\''+match[0]+'\')">规划补线</button>';
   }
   return '';
 }
 function search(term){
   const raw=officialName(term).toUpperCase();
   if(!raw)return '';
   if(/^[A-Z]?\d{1,5}$/.test(raw)){
     const feed=national10.data,t=feed.trips.find(v=>v[0]===raw);
     if(!t)return '';
     const dates=feed.calendar[t[2]].map(n=>replay11.addDay(feed.first,n)).sort();
     const current=offsetDate(0),day=dates.find(v=>v>=current)||dates.at(-1);
     if(!day)return '';
     const od=feed.stops[t[3]][1]+' → '+feed.stops[t.at(-3)][1];
     return '<div class="queryGroup"><b>计划时刻 · '+day+(day<current?' 历史参考':'')+'</b><button onclick="openReplay11(\''+raw+'\',\''+day+'\')">'+raw+' · '+esc(od)+'<small>沙盘 ›</small></button></div>';
   }
   if(raw.length<2)return '';
   const rows=national10.stations.filter(n=>(n.includes(raw)||national10.telecodes[n]===raw)&&!stationBook[stationIndex.get(n)]?.[3]&&point(n)).slice(0,8);
   return rows.length?'<div class="queryGroup"><b>补充站点 · GTFS '+national10.info.version+'</b>'+rows.map(n=>'<button onclick="map15.locate(\''+n+'\')">'+esc(n)+'<small>定位 ›</small></button>').join('')+'</div>':'';
 }
 function locate(name){
   const p=point(name);if(!p)return;
   clearRail();selectedLocalStation=name;railTerm='';
   q('#railQuery').value='';q('#railResults').replaceChildren();
   Object.assign(camera,{lon:p[0],lat:p[1],z:80});
   if(!mapLayers.stations)setMapLayer('stations',true);
   updateMapCard(1);mapUI.draw();
 }
 function exitFocus(){
   if(!document.body.classList.contains('fullMap15'))return false;
   document.body.classList.remove('fullMap15');
   const b=q('[data-act15=focus]');if(b)b.setAttribute('aria-label','沉浸全屏');
   return true;
 }
 function settings(){
   const d=toolDialog08('地图视角','<section class="m13 mx15">'+
     '<div class="quad15">'+button('north','正北')+button('angle','斜视')+button('flat','俯视')+button('focus','沉浸')+'</div>'+
     field('bearing','旋转方向',Math.round(camera.bearing),'type="range" min="-180" max="180"')+
     field('tilt','俯视倾角',Math.round(camera.tilt),'type="range" min="0" max="55"')+
     '<b role="status"></b><p>双指旋转改变朝向，上下滑动调节倾角。斜视为正交投影，海拔请进入三维地形。</p>'+
     '<div class="tri15">'+modes.map((k,i)=>button(k,labelDay[i])).join('')+'</div><small>自动按北京时间 06:00 和 18:00 切换。墨黑底图保持暗色。</small>'+
     pair(button('speed','设计速度'),button('operating','最高运营速度'),button('trains','动态列车'),button('terrain','三维地形'),button('style','卫星与配色'))+
     button('ok','返回地图','primary')+'</section>','camera15');
   const a=q('[name=bearing]',d),b=q('[name=tilt]',d);
   function show(){
     for(const k of [...modes,'speed','operating','trains'])q('[data-geo15='+k+']',d).classList.toggle('chosen',k==='speed'?opts.speed&&!opts.operating:k==='operating'?opts.speed&&opts.operating:!!opts[k]||k===opts.cycle);
     q('[role=status]',d).textContent='旋转 '+a.value+'°　·　倾角 '+b.value+'°';
     camera.bearing=Number(a.value);camera.tilt=Number(b.value);mapUI?.draw();
   }
   a.oninput=show;b.oninput=show;show();
   q('section',d).onclick=e=>{
     const k=e.target.dataset.geo15;if(!k)return;
     if(k==='north')a.value=0;
     if(k==='flat')b.value=0;
     if(k==='angle'){a.value=-25;b.value=47;}
     if(modes.includes(k)){opts.cycle=k;try{localStorage.setItem('tc-map-cycle15',k);}catch{}}
     if(k==='trains')opts.trains=!opts.trains;
     if(k==='speed'||k==='operating'){
       opts.speed=!opts.speed||opts.operating!==(k==='operating');opts.operating=k==='operating';grades=null;
     }
     if(['focus','terrain','style','ok'].includes(k)){
       closeRailDialog(d);if(k==='focus')q('[data-act15=focus]')?.click();
       if(k==='terrain'||k==='style')openAtlas12(k);
     }
     show();
   };
 }
 function mount(c){
   const stage=c.parentElement,find=k=>q('[data-act15='+k+']',stage);
   const play=find('play'),speed=find('speedInfo'),focus=find('focus'),loc=find('location');
   const cv=document.createElement('canvas');cv.className='trains15';cv.setAttribute('aria-hidden','true');c.after(cv);
   const ctx=cv.getContext('2d');let stale=false,view=null,timer=0,sim=null,dots=[],marker=null,watch=null,clean=null,hold=false;
   const visible=()=>!stale&&c.isConnected&&!document.hidden&&!q('dialog[open]');
   const status=(b,s)=>{if(b.textContent!==s)b.textContent=s;};
   function cancel(){
     clearTimeout(timer);timer=0;sim=null;dots=[];
     if(cv.width)cv.width=cv.height=0;
   }
   function stopGps(){
     clean?.();clean=null;
     if(watch!==null)navigator.geolocation?.clearWatch(watch);watch=null;
     if(marker&&Math.abs(marker.lon-camera.lon)<.01&&Math.abs(marker.lat-camera.lat)<.01)Object.assign(camera,marker.before);
     marker=null;loc.setAttribute('aria-pressed','false');
   }
   function locate(){
     if(clean||marker){stopGps();mapUI?.draw();return;}
     if(window.fix13)return msg('请先结束其他定位任务');
     if(!confirm('只在前台获取一次当前位置，在本机地图标示。再次点击、离开或锁屏后清除。是否继续？'))return;
     let done=false;const native=!!window.RailAndroid?.gps13;
     const timeout=setTimeout(()=>finish('timeout'),28000);
     clean=()=>{
       done=true;clearTimeout(timeout);
       if(native&&window.fix13===finish){delete window.fix13;RailAndroid.gps13(false);}
     };
     function finish(data){
       if(done)return;
       stopGps();
       if(!visible())return;
       const {lon,lat,acc}=data||{};
       if(!Number.isFinite(lon)||!Number.isFinite(lat)||!Number.isFinite(acc))return msg(data==='denied'?'定位权限未开启':'未取得定位，请检查定位开关或搜索车站');
       if(lon<69||lon>139||lat<12||lat>56)return msg('当前位置在铁路底图范围外');
       if(acc>10000||acc<0)return msg('精度不足，建议改用车站搜索');
       clearRail();marker={lon,lat,acc,before:{...camera}};loc.setAttribute('aria-pressed','true');
       Object.assign(camera,{lon,lat,z:acc>2000?35:145});mapUI.draw();msg('设备单次定位 · 报告精度约 '+Math.ceil(acc)+' 米');
     }
     loc.setAttribute('aria-pressed','true');msg('正在定位，再点一次取消');
     try{
       if(native){window.fix13=finish;RailAndroid.gps13(true);}
       else if(navigator.geolocation)watch=navigator.geolocation.watchPosition(({coords:x})=>finish({lat:x.latitude,lon:x.longitude,acc:x.accuracy}),e=>finish(e.code===1?'denied':'disabled'),{enableHighAccuracy:true,maximumAge:0,timeout:26000});
       else finish('disabled');
     }catch{finish('disabled');}
   }
   focus.onclick=()=>{
     if(exitFocus())return;
     setRailSheet(0);document.body.classList.add('fullMap15');focus.setAttribute('aria-label','退出沉浸');
   };
   loc.onclick=locate;find('camera').onclick=settings;
   for(const k of ['speed','trains'])find(k).onclick=()=>{opts[k]=!opts[k];mapUI?.draw();};
   speed.onclick=()=>openAtlas12(opts.operating?'operating':'speed');
   play.onclick=()=>{if(sim)openReplay11('',sim.date,sim.minute);else openReplay11();};
   // Keep the large path/label canvas stationary. Only this sparse transparent
   // overlay is repainted between camera changes.
   function animate(){
     clearTimeout(timer);timer=0;
     if(!visible()||!opts.trains||!view||view.gesturing)return;
     const {W,H,d,project}=view,eco=ecoMap11(),still=eco||document.body.classList.contains('still09')||matchMedia('(prefers-reduced-motion: reduce)').matches;
     if(!sim){
       const feed=national10,date=feed.hasDay(offsetDate(0))?offsetDate(0):feed.info.denseLast;
       if(!date){status(play,'缺少计划 · 查看沙盘');return;}
       const engine=replay11.create(feed),origin=date===offsetDate(0)?now():600;
       sim={engine,all:engine.dayRuns(date),date,origin,minute:origin,stamp:performance.now(),pool:null,clip:new Map()};
     }
     const s=sim;
     const minute=still?s.origin:s.origin+(performance.now()-s.stamp)/500;
     if(minute>=1440){cancel();opts.trains=false;mapUI?.draw();return;}
     if(!s.pool||Math.floor(minute/3)!==Math.floor(s.minute/3))s.pool=s.all.filter(r=>r.start<minute+3&&r.end>minute);
     s.minute=minute;
     if(cv.width!==c.width||cv.height!==c.height){cv.width=c.width;cv.height=c.height;}
     ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,W,H);
     const cells=new Set(),spacing=eco?45:33;
     // A cell can display only one icon. Drop off-screen or already filled cells
     // before calculating orientation and avoid pathological overdraw on tablets.
     const budget=eco?55:Math.min(215,Math.ceil(W*H/1600));
     const [x0,y0]=view.lo,[x1,y1]=view.hi,border=12/view.scale;
     dots=[];
     for(const r of s.pool){
       if(minute<r.start||minute>=r.end)continue;
       // Reject whole trains well outside the viewport. Cache bounds of
       // scheduled stops only, with generous padding for curved track.
       if(camera.z>=8){
         let box=s.clip.get(r.i);
         if(!box){
           box=[180,90,-180,-90];
           for(let j=3;j<r.t.length;j+=3){
             const [, ,u,v]=s.engine.stops[r.t[j]];
             box[0]=Math.min(box[0],u);box[1]=Math.min(box[1],v);
             box[2]=Math.max(box[2],u);box[3]=Math.max(box[3],v);
           }
           s.clip.set(r.i,box);
         }
         const pad=2+border;
         if(box[0]>x1+pad||box[1]>y1+pad||box[2]<x0-pad||box[3]<y0-pad)continue;
       }
       const p=s.engine.position(r,minute);if(!p)continue;
       const [x,y]=project(p.x,p.y);
       if(x<-6||x>W+6||y<-6||y>H+6)continue;
       const key=Math.floor(x/spacing)*4096+Math.floor(y/spacing);
       if(cells.has(key))continue;
       cells.add(key);dots.push({r,x,y});
       const [a,b]=project(p.x+p.dx,p.y+p.dy);
       ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(b-y,a-x));ctx.fillStyle=['','#ffc573','#65f0ff','#96feb3','','','#d0b1ff'][r.category];ctx.lineWidth=1.3;ctx.strokeStyle='#06162b';
       ctx.beginPath();ctx.moveTo(-5,-3.5);ctx.lineTo(2,-3.5);ctx.quadraticCurveTo(6,-2,7,1.5);ctx.lineTo(7,3.5);ctx.lineTo(-5,3.5);ctx.closePath();ctx.fill();ctx.stroke();
       ctx.fillStyle='#091c30';ctx.fillRect(-3,-1.5,4,2);ctx.fillRect(2,-1,2,2);ctx.restore();
       if(dots.length>=budget)break;
     }
     status(play,'计划模拟 · '+s.date.slice(5)+' '+replay11.hhmm(minute)+(still?' 静帧':' 120×')+' · 抽样 '+dots.length+' ›');
     if(!still)timer=setTimeout(animate,115);
   }
   function display(v){
     view=v;
     const {ctx:g,project,scale}=v;
     for(const k of ['speed','trains'])find(k).setAttribute('aria-pressed',String(opts[k]));
     find('camera').firstChild.style.transform='rotate('+camera.bearing+'deg)';
     speed.hidden=!opts.speed;play.hidden=!opts.trains;
     status(find('speed'),opts.operating?'运营速度':'设计速度');
     if(opts.speed&&speed.dataset.mode!==String(opts.operating)){
       speed.dataset.mode=String(opts.operating);
       speed.innerHTML=(opts.operating?'最高运营':'设计')+' km/h　'+[...new Set(design().map(v=>v.n))].sort((a,b)=>b-a).map(n=>'<span style="color:'+ink(n)+'">━ '+n+'</span>').join('　')+(opts.operating?' · 代表线路 ›':' · 虚线在建 ›');
     }
     if(!opts.trains){if(sim||cv.width)cancel();}
     else if(v.gesturing){clearTimeout(timer);dots=[];ctx.clearRect(0,0,cv.width,cv.height);}
     else animate();
     if(marker){
       const [x,y]=project(marker.lon,marker.lat),r=Math.max(10,marker.acc*scale/111320/Math.cos(marker.lat*Math.PI/180));
       g.save();g.fillStyle='#56adff4d';g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.fillStyle='#168dff';g.lineWidth=2;g.strokeStyle='#fff';g.beginPath();g.arc(x,y,6,0,Math.PI*2);g.fill();g.stroke();
     g.font='bold 12px system-ui';g.textAlign='center';g.strokeStyle='#08172d';g.lineWidth=3;g.fillStyle='#fff';
     g.strokeText('设备单次定位',x,y-16);g.fillText('设备单次定位',x,y-16);g.restore();
     }
     const name=officialName(selectedLocalStation);
     if(name&&mapLayers.stations&&!stationBook[stationIndex.get(name)]?.[3]){
       const p=point(name);
       if(p){
         const [x,y]=project(...p);g.save();g.fillStyle='#ffcc80';g.lineWidth=2;g.strokeStyle='#0b1727';
         g.beginPath();g.arc(x,y,5,0,7);g.fill();g.stroke();g.strokeText(name,x+8,y-9);g.fillText(name,x+8,y-9);g.restore();
       }
     }
   }
   function hit(x,y){
     const t=dots.map(a=>[Math.hypot(x-a.x,y-a.y),a.r]).sort((a,b)=>a[0]-b[0])[0];
     if(!sim||!t||t[0]>12)return false;
     openReplay11(t[1].code,sim.date,sim.minute);return true;
   }
   function changed(){
     if(!visible()){cancel();if(clean)stopGps();if(document.hidden)stopGps();}
     else mapUI?.draw();
   }
   const modals=new MutationObserver(()=>{
     const blocked=!!q('dialog[open]');if(hold!==blocked){hold=blocked;changed();}
   });
   modals.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
   const refresh=()=>{cancel();changed();};
   const sundial=setInterval(()=>{if(visible()&&opts.cycle==='auto'&&day()!==last){last=day();mapUI?.draw();}},30000);
   let last=day();
   document.addEventListener('visibilitychange',changed);window.addEventListener('schedule11change',refresh);
   return {daylight:()=>!prior&&day(),stars:()=>!!prior,display,hit,exitFocus,speed:()=>opts.speed,
     paint(layer,draft){if(opts.speed&&!draft)for(const {path,n,built} of design()){layer(path,'#071931',5);layer(path,ink(n),2.8,built?[]:[5,4]);}},
     dispose(){stale=true;cancel();stopGps();exitFocus();modals.disconnect();clearInterval(sundial);document.removeEventListener('visibilitychange',changed);window.removeEventListener('schedule11change',refresh);cv.remove();}
   };
 }
 const aqua='#62eeee',hot='#ffbb62',blue='#72acfb',faint='#446d91',point=n=>atlas12.point(n);
 // Aggregate the user's boarding records. Never infer a ridden line from
 // endpoints alone, and never count intermediate stops as visits.
 function heatData(rows){
   const assigned=atlas12.bindings(),traces=new Map(),stations=new Map(),cities=new Map(),lines=new Map(),routes=new Map(atlas12.coverage([]).map(v=>[v.id,v]));
   const add=(m,k)=>m.set(k,(m.get(k)||0)+1);
   let unmatched=0;
for(const t of confirmedRides09(rows)){
const f=t.footprint;
     const a=stationName(f.from),b=stationName(f.to);
     if(!a||!b||a===b)continue;
     for(const n of [a,b]){add(stations,n);add(cities,rail10.city(n));}
     const id=['jinghu','jingguang'].includes(f.line)?f.line:assigned.get(atlas12.keyFor(t));
     const r=routes.get(id),i=r?.names.indexOf(a),j=r?.names.indexOf(b);
     if(!r||i<0||j<0){unmatched++;continue;}
     add(lines,r.name);
     for(let k=Math.min(i,j);k<Math.max(i,j);k++){
       const key=id+'.'+k;
       if(!traces.has(key)){
         const v=storedTrack({footprint:{line:id,from:r.names[k],to:r.names[k+1]}});
         const path=v.length?v:[point(r.names[k]),point(r.names[k+1])];
         if(path.every(Boolean))traces.set(key,{path,exact:!!v.length,count:0});
       }
       const path=traces.get(key);if(path)path.count++;
     }
   }
   return {stations,cities,lines,traces,unmatched};
 }
 function rank(m){return Array.from(m.entries()).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'zh'));}
 const taskKey='tc-gap-objectives15';
 function taskList(){
   try{
     const list=JSON.parse(localStorage.getItem(taskKey)||'[]');
     return Array.isArray(list)?[...new Set(list)].filter(v=>typeof v==='string'&&atlas12.routes.some(r=>r[0]===v)):[];
   }catch{return [];}
 }
 function open(tab='heat',start=''){
   const d=toolDialog08('铁路探索','<div class="m13 mx15"><div class="quad15"></div><section></section></div>','explore15');
   const nav=q('.quad15',d),host=q('.mx15 section',d),el=s=>q(s,host);
   const on=(key,fn)=>{const b=el('[data-geo15="'+key+'"]');if(b)b.onclick=fn;};
   const tabs={heat:'热力',collection:'补线',photo:'摄影',more:'图层'};
   const panel='<div class="mini15"><canvas role="img" aria-label="个人探索地图，可点选亮点"></canvas><small>示意地图 · © OpenStreetMap 贡献者</small></div>';
   const select=(key,label,options,sel)=>'<select aria-label="'+label+'" name="'+key+'">'+options.map(([k,v])=>'<option value="'+esc(String(k))+'" '+(String(k)===String(sel)?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>';
   const state={year:'',kind:'stations',route:tab==='collection'?start:'',day:offsetDate(0),station:tab==='photo'&&start?start:rail10.normalize(trip.from||'南京南'),at:Math.floor(now())};
   let revision=0,paint=()=>{},ticker=0;
   function redraw(){cancelAnimationFrame(ticker);ticker=requestAnimationFrame(()=>{if(d.open&&el('canvas'))paint();});}
   const ob=new ResizeObserver(redraw);ob.observe(d);
   d.addEventListener('close',()=>{revision++;ob.disconnect();cancelAnimationFrame(ticker);},{once:true});
   function chart(input,choose){
     const c=el('canvas');
     paint=()=>{
       const pins=maps13.draw(c,input)||[];
       if(choose)c.onclick=e=>{
         const b=c.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
         const hits=pins.map(v=>[Math.hypot(v.u-x,v.v-y),v]).sort((a,b)=>a[0]-b[0]);
         if(hits[0]?.[0]<19)choose(hits[0][1]);
       };
     };
     redraw();
   }
   function show(k=tab){
     const token=++revision;tab=k;paint=()=>{};
     nav.innerHTML=Object.keys(tabs).map(id=>button(id,tabs[id],id===tab?'chosen':'')).join('');
     ({heat,collection,photo,more})[k](token);
     d.scrollTop=0;
   }
   nav.onclick=e=>{const k=e.target.dataset.geo15;if(Object.hasOwn(tabs,k))show(k);};
   function heat(){
     const all=tripsmap14.yearTrips(''),rows=all.filter(t=>t.day.startsWith(state.year)),data=heatData(rows);
     const periods=[['','全部年份'],...Array.from(new Set(all.map(t=>t.day.slice(0,4)))).reverse().map(y=>[y,y+' 年'])];
     const types={stations:'上下车站',cities:'城市',lines:'已乘线路'},list=rank(data[state.kind]);
     const stops=rank(data.stations),max=stops[0]?.[1]||1,maxT=Math.max(1,...[...data.traces.values()].map(v=>v.count));
     const tint=v=>v>.74?hot:v>.35?aqua:blue;
     const pins=stops.flatMap(([n,count],i)=>{const p=point(n);return p?[[p,i<15?n:'',tint(count/max),2.4+4*Math.sqrt(count/max)]]:[];});
     const paths=[...data.traces.values()].map(v=>[v.path,tint(v.count/maxT),1.3+2.8*v.count/maxT,v.exact?[]:[5,4]]);
     host.innerHTML=pair(select('year','年份',periods,state.year),select('kind','频次榜单',Object.entries(types),state.kind))+
       '<div class="dash15"><b>'+rows.length+' 段乘车　'+data.stations.size+' 个车站</b><small>上车与下车各计一次 · 关联 '+data.lines.size+' 条线路</small></div>'+
       (pins.length?panel+'<small>蓝 → 青 → 金，颜色越暖频次越高。实线为线路轨迹，虚线连接参考站。点站点查摄影光线。</small>':'<p>尚无可定位的已乘足迹。完成行程后，请在乘车卡登记实际上下车区段。</p>')+
       (data.unmatched?'<small>'+data.unmatched+' 段未关联线路，仅计上下车。</small>':'')+
       pair(button('associate','关联线路'),button('film','年度回放','primary'))+
       '<h3>'+types[state.kind]+' · 次数</h3><section class="rows15"></section>';
     el('[name=kind]').onchange=e=>{state.kind=e.target.value;show();};
     el('[name=year]').onchange=e=>{state.year=e.target.value;show();};
     on('associate',()=>openAtlas12());on('film',()=>openReplay14());
     const cameraAt=n=>{state.station=n;show('photo');};
     if(pins.length)chart({paths,pins,heat:true},({p})=>{const n=stops.find(v=>point(v[0])===p||point(v[0])?.join()===p.join());if(n)cameraAt(n[0]);});
     let limit=10;const rs=el('.rows15');
     function render(){
       rs.innerHTML=list.slice(0,limit).map(([n,count],i)=>button(i,'<span>'+esc(n)+'</span><b>'+count+' 次 ›</b>')).join('')+(list.length>limit?button('next','查看更多'):'');
     }
     render();
     rs.onclick=e=>{
       const k=e.target.closest('button')?.dataset.geo15;
       if(k==='next'){limit+=15;render();return;}
       if(!list[k])return;
       const n=list[k][0];
       if(state.kind==='cities')return openMaps13('hub',n);
       if(state.kind==='lines'){state.route=atlas12.routes.find(r=>r[1]===n)?.[0];show('collection');}
       else cameraAt(n);
     };
   }
   function collection(){
     const goals=taskList(),routes=atlas12.coverage(),selected=routes.find(v=>v.id===state.route)||routes.find(v=>goals.includes(v.id)&&v.gaps.length)||routes.find(v=>v.count&&v.gaps.length)||routes[0];
     const r=selected,done=r.count,has=goals.includes(r.id),missing=r.total-done;
     const tracked=routes.filter(v=>goals.includes(v.id));
     const path=r.done.map((yes,i)=>{
       const pts=storedTrack({footprint:{line:r.id,from:r.names[i],to:r.names[i+1]}});
       return [pts.length?pts:[point(r.names[i]),point(r.names[i+1])],yes?aqua:hot,2.8,pts.length?[]:[4,3]];
     });
     const pins=r.names.map((n,i)=>[point(n),i===0||i===r.total||r.gaps.some(g=>g.includes(i))?n:'',r.done[i]||r.done[i-1]?aqua:hot,2.3]);
     const goalList=tracked.map(v=>button('goal'+v.id,'<span>'+v.name+'</span><b>'+(v.count===v.total?'已完成':v.count+' / '+v.total)+' ›</b>')).join('');
     const stat=r.gaps.map(([a,b],i)=>{
       const km=maps13.estimate(r,a,b);
       return button('gap'+i,'<span>'+esc(r.names[a])+' → '+esc(r.names[b])+'<small>'+ (b-a)+' 个未乘站间'+(km?' · 轨迹估算约 '+km+' km':'')+'</small></span><b>规划 ›</b>');
     }).join('');
     host.innerHTML=select('route','选择收集路线',routes.map(v=>[v.id,v.name+'　'+v.count+'/'+v.total]),r.id)+
       '<div class="dash15"><b>'+Math.round(done/r.total*100)+'%　'+r.name+'</b><progress value="'+done+'" max="'+r.total+'"></progress><small>已乘 '+done+' 个参考站间 · 还差 '+missing+' 个</small></div>'+
       panel+'<small>青色已乘 · 橙色未乘，虚线仅连接参考站。点站点查看名称。</small><p role="status"></p>'+
       pair(button('track',has?'移出补线清单':'加入补线清单'),button('plan','Kimi 规划往返','primary'))+
       '<h3>待补区段 · '+r.gaps.length+'</h3><div class="rows15">'+(stat||'<b>已点亮全部参考站间</b>')+'</div>'+
       '<h3>我的清单 · '+tracked.filter(v=>v.count===v.total).length+' / '+tracked.length+' 条完成</h3><div class="rows15">'+(goalList||'<small>将想坐的线路加入清单。登记乘车足迹并关联线路后自动计算进度。</small>')+'</div>'+
       pair(button('associate','关联实际线路'),button('awards','查看勋章'))+
       '<small>仅统计本人登记、已关联的唯一参考站间。按站间计数，未按全网营业里程统计。清单仅存本机。</small>';
     chart({paths:path,pins},({p})=>{const i=pins.findIndex(v=>v[0]===p);if(i>=0)el('[role=status]').textContent='第 '+(i+1)+' 站 · '+r.names[i];});
     el('[name=route]').onchange=e=>{state.route=e.target.value;show();};
     on('track',()=>{
       try{localStorage.setItem(taskKey,JSON.stringify(has?goals.filter(id=>id!==r.id):[...goals,r.id]));state.route=r.id;show();}
       catch{el('[role=status]').textContent='清单未能写入本机。';}
     });
     on('plan',()=>openGapAI14(r.gaps.length?'周末从'+r.names[r.gaps[0][0]]+'出发，想补一段'+r.name+'。':''));
     on('associate',()=>openAtlas12());on('awards',()=>collect12.badges());
     for(const v of tracked)on('goal'+v.id,()=>{state.route=v.id;show();});
     r.gaps.forEach(([a,b],i)=>on('gap'+i,()=>openGap13(r.id,a,b)));
   }
   function photo(token){
     host.innerHTML='<form>'+pair(field('station','附近车站',state.station,'maxlength="30" required list="sunStations15"'),field('day','拍摄日期',state.day,'type="date" min="1900-01-01" max="2100-12-31" required'))+
       '<datalist id="sunStations15"></datalist><button class="primary">查看日照与机位</button></form>'+
       '<section class="solarResult15"></section><section class="photoIndex15"></section>'+pair(button('spot','收藏公共机位'),button('album','摄影收藏册'))+
       '<small>机位按附近车站示意，未读取照片 GPS。仅在允许公众拍摄的开放区域取景，远离轨道和封闭设施。</small>';
     const f=el('form'),s=el('[name=station]'),weather=el('.solarResult15');
     function render(){
       const n=state.station,date=state.day,xy=point(n);
       if(!xy){weather.textContent='未匹配站点坐标，请填写完整站名。';return;}
       const [x,y]=xy,{rise,set,up,down}=sun12.windows(date,x,y);
       if([rise,set,up,down].some(m=>!Number.isFinite(m))){weather.textContent='此日缺少完整日照窗口。';return;}
       const fmt=replay11.hhmm;
       weather.innerHTML='<div class="sun15"><small>'+esc(n)+' · 北京时间</small>'+
         '<div class="m13duo"><strong>日出 '+fmt(rise)+'</strong><strong>日落 '+fmt(set)+'</strong></div>'+
         '<svg viewBox="0 0 310 96" role="img" aria-label="全天太阳高度与低角度暖光时段"></svg><small class="mapTime15"></small>'+
         '<input type="range" aria-label="拍摄时间" min="0" max="1439" value="'+state.at+'"></div>'+
         pair(button('am','晨光 '+fmt(rise)+'–'+fmt(up)),button('pm','暮光 '+fmt(down)+'–'+fmt(set)))+
         '<small>按 NOAA 近似公式，太阳高度 −0.83° 至 6° 为暖光参考，不计云层和地物遮挡。拖动选择时间或点晨暮光。</small>';
       const slider=el('input[type=range]'),graph=el('svg'),txt=el('.mapTime15');
       const z=m=>6+298*m/1440,h=a=>Math.max(5,Math.min(84,73-a*.79));
       const curve=Array.from({length:145},(_,i)=>(i?'L':'M')+z(i*10).toFixed(1)+' '+h(sun12.solar(date,i*10,x,y).alt).toFixed(1)).join('');
       graph.innerHTML='<path d="M6 73H304" stroke="#477593"/>'+[[rise,up],[down,set]].map(([a,b])=>'<rect x="'+z(a)+'" y="8" width="'+(z(b)-z(a))+'" height="76" fill="#ffbc554f"/>').join('')+
         '<path d="'+curve+'" fill="none" stroke="#ffc169" stroke-width="2"/><path stroke="#8decf9" stroke-dasharray="3 3"/><circle fill="#78eff8" r="4.5"/>';
       const move=()=>{
         state.at=+slider.value;const {az,alt}=sun12.solar(date,state.at,x,y);
         graph.lastChild.setAttribute('cx',z(state.at));graph.lastChild.setAttribute('cy',h(alt));
         graph.lastChild.previousSibling.setAttribute('d','M'+z(state.at)+' 7V89');
         const bearing=['北','东北','东','东南','南','西南','西','西北'][Math.round(az/45)%8];
         txt.textContent=fmt(state.at)+'　'+(alt<-.833?'太阳已在地平线以下':bearing+' '+Math.round(az)+'° · 高度 '+alt.toFixed(1)+'°'+(alt<=6?' · 暖光':''));
       };
       move();slider.oninput=move;
       on('am',()=>{slider.value=Math.round((rise+up)/2);move();});on('pm',()=>{slider.value=Math.round((down+set)/2);move();});
     }
     f.onsubmit=e=>{e.preventDefault();state.station=rail10.normalize(s.value.trim());state.day=el('[name=day]').value;show();};
     f.oninput=e=>{weather.textContent='条件已更改，请重新查看。';if(e.target===s)el('datalist').innerHTML=findStations(s.value.trim()).slice(0,10).map(i=>'<option>'+esc(stationBook[i][0])+'</option>').join('');};
     render();
     on('spot',()=>lensEdit09({spot:true,station:stationIndex.has(state.station)?state.station:'',place:'',taken:''},()=>{if(d.open&&token===revision)show();}));
     on('album',()=>openLens09());
     lensDB09('list').then(list=>{
       if(!d.open||token!==revision)return;
       const groups=new Map(),n=state.station;
       const add=v=>{const p=point(v);if(!p)return null;if(!groups.has(v))groups.set(v,{n:v,p,photos:0,spots:[]});return groups.get(v);};
       add(n);
       for(const r of list){
         if(!r.station)continue;
         const group=add(officialName(r.station));if(!group)continue;
         if(r.spot)group.spots.push(r.place);else group.photos++;
       }
       const rows=[...groups.values()],group=groups.get(n);
       const select=v=>{state.station=v;show();};
       el('.photoIndex15').innerHTML='<h3>摄影地图 · 本机 '+list.length+' 条记录</h3>'+
         (rows.length?panel:'')+(group?.spots.length?'<small>已收藏机位 · '+group.spots.map(esc).join('、')+'</small>':'')+
         '<div class="rows15">'+rows.slice(0,40).map((v,i)=>button('s'+i,'<span>'+esc(v.n)+'</span><b>'+v.photos+' 张 · '+v.spots.length+' 机位 ›</b>')).join('')+'</div>';
       if(rows.length)chart({pins:rows.map(v=>[v.p,v.n,v.n===n?hot:aqua,v.n===n?5.5:3.2]),national:rows.length===1},({p})=>select(rows.find(v=>v.p===p).n));
       rows.slice(0,40).forEach((v,i)=>on('s'+i,()=>select(v.n)));
     }).catch(()=>{if(d.open&&token===revision)el('.photoIndex15').textContent='无法读取本机摄影索引，日照仍可使用。';});
   }
   function more(){
     const entries=[
       ['三维地球',()=>openAtlas08()],['列车沙盘',()=>openReplay11()],['高铁出行圈',()=>openMaps13('iso')],['铁路枢纽',()=>openMaps13('hub')],
       ['工程档案',()=>openAtlas12('build')],['铁路历史',()=>openAtlas12('history')],['卫星影像',()=>openAtlas12('satellite')],['夜间灯光',()=>openMaps13('night')],
       ['天气预报',()=>openMaps13('weather')],['世界铁路',()=>openMaps13('world')],['三维地形',()=>openAtlas12('terrain')],['线路飞行',()=>openMaps13('flight')],
       ['城市轨道',()=>openAtlas12('city')],['设计速度',()=>openAtlas12('speed')],['省份探索',()=>openMaps13('explore')],['分省加载',()=>openMaps13('region')],
       ['建设前后',()=>openAtlas12('build')],['年度对比',()=>openMaps13('history')],['车站规模',()=>openMaps13('scale')],['两人会合',()=>openRange09('meet')]
     ];
     host.innerHTML=pair(...entries.map(([n],i)=>button('layer'+i,n)))+button('all','更多线路与地图设置','primary');
     entries.forEach((v,i)=>on('layer'+i,v[1]));on('all',()=>openAtlas12());
   }
   show(Object.hasOwn(tabs,tab)?tab:'heat');
 }
 return {mount,preset,snapshot,recall,settings,actions,exitFocus,open,heatData,search,locate,speedRows,stars,isStars:()=>!!prior};
})();
function openExplore15(tab='heat',start=''){map15.open(tab,start);}
