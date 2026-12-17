// Scheduled movement only. Neither the phone's location nor train telemetry is used.
// The shape snapshot belongs to the bundled feed, not later schedule downloads.
const replay11=(()=>{
 const bundled=typeof refresh10==='object'&&refresh10.built||window.GTFS10;
 const ms=86400000;
 const addDay=(day,n)=>new Date(Date.parse(day)+n*ms).toISOString().slice(0,10);
 const hhmm=n=>{n=Math.floor((n%1440+1440)%1440);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');};
 const kinds=['全部','高铁 G','动车 D / C','普速','复兴号','和谐号','其他字头'];
 // Unknown service prefixes remain outside the conventional train filter.
 const type=code=>/^G/.test(code)?1:/^[DC]/.test(code)?2:/^[ZTKY0-9]/.test(code)?3:6;
 const family=m=>/^(CR(?:200J|300[AB]F|400[AB]F|450[AB]F)|复兴号)/i.test(m)?4:/^(CRH|和谐号)/i.test(m)?5:0;
 const matches=(r,k)=>!k||r.category===k||r.brand===k;
 const km=(x,y,u,v)=>111.2*Math.hypot(v-y,(u-x)*Math.cos((y+v)*Math.PI/360));
 function create(feed,rows=[],geo=window.REPLAY_ROUTES11,original=bundled){
   const data=feed.data||window.GTFS10;
   const {first,calendar,trips,stops}=data;
   const originalIds=new Map(),owners=new Map(),paths=new Map(),fifo=new Int32Array(9600);
   let slot=0;
   // Different releases can share a calendar date. A downloaded archive of
   // uncertain provenance must never inherit the built-in geometry.
   const shapeOK=!!geo&&!feed.failed&&!!geo.version&&original?.version===geo.version&&original.trips?.length===geo.count&&
     data.version===original.version&&first===original.first&&data.last===original.last&&data.url===original.url&&
     data.releaseDigest===original.releaseDigest&&(!geo.releaseDigest||geo.releaseDigest===data.releaseDigest)&&
     Array.isArray(geo.refs)&&geo.refs.length===geo.count&&Array.isArray(geo.parts);
   if(shapeOK&&original!==data)original.trips.forEach((t,i)=>originalIds.set(t[1],i));
   const matched=new Map();
   function shapeIndex(t,i){
     if(!shapeOK||t!==trips[i])return -1;
     if(original===data)return i;
     if(matched.has(i))return matched.get(i);
     // IDs and stop pairs can survive a timetable revision. Bind the whole
     // itinerary, including operating days and coordinates, before reusing it.
     const id=originalIds.get(t[1]),old=original.trips[id];
     const same=(a,b)=>a.length===b.length&&a.every((v,k)=>v===b[k]);
     let ok=old&&old[0]===t[0]&&old.length===t.length&&same(original.calendar[old[2]],calendar[t[2]]);
     for(let k=3;ok&&k<t.length;k+=3){
       ok=old[k+1]===t[k+1]&&old[k+2]===t[k+2]&&same(original.stops[old[k]],stops[t[k]]);
     }
     matched.set(i,ok?id:-1);
     return matched.get(i);
   }
   const serviceDays=calendar.map(c=>new Set(c));
   for(const row of rows.length?confirmedRides09(rows):[]){
     const model=row.footprint?.model?.trim();
     if(!row.train||!model||!family(model)||typeof offsetDate==='function'&&row.day>offsetDate(0))continue;
     if(!owners.has(row.train))owners.set(row.train,[]);
     owners.get(row.train).push(row);
   }
   function dayRuns(day){
     const today=(Date.parse(day)-Date.parse(first))/ms,runs=[];
     if(!Number.isInteger(today)||addDay(first,today)!==day)return runs;
     for(let i=0;i<trips.length;i++){
       const t=trips[i],arr=t[t.length-2],days=serviceDays[t[2]];
       for(let n=0;n<=Math.floor(arr/1440);n++){
         if(!days.has(today-n)||arr<=n*1440)continue;
         const off=n*1440;
         const r={t,i,key:i+'/'+(today-n),code:t[0],category:type(t[0]),start:t[5]-off,end:arr-off,off,brand:0,model:''};
         // A personal model entry is evidence only for a matching date,
         // train number and a pair of stops in the recorded order.
         const models=new Set();
         for(const row of owners.get(t[0])||[]){
           const fp=row.footprint;
           let a=false;
           for(let j=3;j<t.length;j+=3){
             const name=stops[t[j]][1];
             if(a&&name===fp.to.replace(/站$/,''))models.add(fp.model.trim().toUpperCase());
             if(name===fp.from.replace(/站$/,'')&&row.day===addDay(first,today-n+Math.floor(t[j+2]/1440)))a=true;
           }
         }
         if(models.size===1){r.model=[...models][0];r.brand=family(r.model);}
         runs.push(r);
       }
     }
     return runs;
   }
   function path(r,j){
     const key=r.i*400+j;
     if(r.t===trips[r.i]&&paths.has(key))return paths.get(key);
     const t=r.t,from=stops[t[j]],to=stops[t[j+3]];
     let ref=0;
     if(shapeOK){
       const i=shapeIndex(t,r.i);
       const refs=i>=0&&geo.refs[i];
       if(Array.isArray(refs)&&refs.length===t.length/3-2)ref=refs[j/3-1];
     }
     let mid=Number.isInteger(ref)&&ref?geo.parts[Math.abs(ref)-1]:null;
     // Missing, empty or malformed pairs are straight diagram lines.
     if(!Array.isArray(mid)||!mid.length||mid.length%2||
        !mid.every((v,k)=>Number.isInteger(v)&&(k%2?v>=5000&&v<=60000:v>=60000&&v<=150000)))mid=[];
     const points=[from[2],from[3],0];let length=0;
     function push(x,y){
       const prev=points.length-3;
       length+=km(points[prev],points[prev+1],x,y);
       points.push(x,y,length);
     }
     for(let k=0;k<mid.length;k+=2){
       const off=ref<0?mid.length-k-2:k;
       push(mid[off]/1000,mid[off+1]/1000);
     }
     push(to[2],to[3]);
     const shape={points,length,mapped:mid.length>0};
     if(r.t!==trips[r.i])return shape;
     if(paths.size>=fifo.length)paths.delete(fifo[slot]);
     fifo[slot]=key;slot=(slot+1)%fifo.length;
     paths.set(key,shape);return shape;
   }
   // Stop on platforms through the published dwell window. Interpolate by
   // distance, not by index, only between departure and the next arrival.
   function position(r,minute){
     if(minute<r.start||minute>=r.end)return null;
     const t=r.t,now=minute+r.off;
     let j=3;
     while(j<t.length-6&&now>=t[j+4])j+=3;
     const dep=t[j+2],arr=t[j+4],at=now<dep;
     const p=path(r,j),points=p.points;
     const d=p.length*Math.max(0,(now-dep)/(arr-dep));
     let a=1,b=points.length/3-1;
     while(a<b){const m=(a+b)>>1;if(points[3*m+2]<d)a=m+1;else b=m;}
     const i=3*a;
     const u=(d-points[i-1])/Math.max(.000001,points[i+2]-points[i-1]);
     const dx=points[i]-points[i-3],dy=points[i+1]-points[i-2];
     const speed=at?0:Math.round(p.length*60/(arr-dep));
     return {x:points[i-3]+u*dx,y:points[i-2]+u*dy,dx,dy,j,at,dep:dep-r.off,arr:arr-r.off,
       from:stops[t[j]][1],to:stops[t[j+3]][1],mapped:p.mapped,speed:speed>450?null:speed};
   }
   return {dayRuns,path,position,stops,feed};
 }
 return {create,matches,kinds,hhmm,addDay};
})();

function openReplay11(initialCode='',initialDate='',initialMinute=null){
 if(typeof initialCode!=='string')initialCode='';
 const R=replay11,eco=ecoMap11(),info=national10.info;
 const createEngine=()=>R.create(national10,typeof record==='undefined'?[]:record);
 let engine=createEngine();
 const d=toolDialog08('列车运行沙盘',`
  <div class="rpRow"><input type="date" aria-label="回放日期" min="${info.first}" max="${info.last}">
  <select aria-label="车次分类" id="rpKind">${R.kinds.map((c,i)=>'<option value="'+i+'">'+c+'</option>').join('')}</select></div>
  <div class="rpMap"><canvas role="img" aria-label="按计划模拟的列车位置，点选图标查看区段，或下方按车次查找"></canvas>
  <div class="rpHud"><span>计划模拟</span><b></b></div>
  <div class="rpZoom"><button data-z="1.7" aria-label="放大">＋</button><button data-z="0.59" aria-label="缩小">−</button><button data-z="0">全国</button></div>
  <div class="rpCount"></div></div>
  <div class="rpTime"><output></output><button data-play>播放</button><select aria-label="播放速度" id="rpRate">
  <option value="1">1×</option><option value="60">60×</option><option value="180" selected>180×</option><option value="600">600×</option></select><button data-now>当前</button></div>
  <input type="range" aria-label="模拟时刻" min="0" max="1439" step="1">
  <form class="rpRow"><input type="search" maxlength="6" aria-label="车次号" placeholder="按车次找车，如 G1" autocapitalize="characters"><button>定位车次</button></form>
  <div class="rpNotice" role="status"></div>
  <div class="rpDetail"></div><section class="rpSchedule15"></section>
  <div class="rpList"></div>
  <div class="rpKey"><span>● 高铁 G</span><span>● 动车 D / C</span><span>● 普速</span><span>● 其他</span></div>
  <details class="rpAbout"><summary>模拟方法与数据来源</summary>
  <p>按北京时间和始发运行日回放，含跨日列车。地图用简化的 GTFS 路径按计划时长匀速插值，缺少路径时按两站直线估算。站点坐标可能有偏差，估算速度不代表实际车速。无定位、晚点或车组调度数据。白昼和夜间配色按北京时间 06:00 与 18:00 切换。</p>
  <p>复兴号与和谐号筛选只采用本人已登记且匹配日期、车次和站序的足迹。普速按 Z / T / K / Y 和纯数字编号筛选，资料中的其他字头保留原样。</p>
  <p>${sourceLink(info.url,'Jeremy Gao · 中国铁路 GTFS')} · ${sourceLink(info.licenseUrl,'CC BY 4.0')} · 时刻 ${info.version} 版。轨迹经简化，底图 © OpenStreetMap 贡献者。</p></details>`,'replay11');
 const q=s=>d.querySelector(s),date=q('[type=date]'),range=q('[type=range]'),play=q('[data-play]'),kind=q('#rpKind');
 const canvas=q('canvas'),ctx=canvas.getContext('2d'),base=document.createElement('canvas');
 const dpr=Math.min(devicePixelRatio||1,eco?1.25:2),minuteNow=()=>{const n=railCalendar();return n.getUTCHours()*60+n.getUTCMinutes()+n.getUTCSeconds()/60;};
 const camera={x:104,y:35.5,z:1},colors=['','#ffbf66','#54f2ff','#91fdab','','','#b4a8ff'];
 const now=offsetDate(0);
 let day=now>=info.first&&now<=info.denseLast?now:info.denseLast,minute=day===now?minuteNow():600;
 let running=!eco&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.body.classList.contains('still09');
 let W=0,H=0,K=1,bgKey='',rows=[],all=[],selected=null,dots=[],last=0,frame=0,pending=0,minuteKey='',nearby=null,detailsKey='';
 let following=false,scheduleKey='',pool=[],poolKey=-1;
 const rowStation=(r,j)=>engine.stops[r.t[j]][1];
 if(initialDate>=info.first&&initialDate<=info.last&&national10.hasDay(initialDate)){
   day=initialDate;minute=Number.isFinite(initialMinute)?Math.max(0,Math.min(1439.99,initialMinute)):day===now?minuteNow():600;
   running=false;
 }
 const px=x=>W/2+(x-camera.x)*K,py=y=>H/2-(y-camera.y)*K*1.23;
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const route=r=>engine.stops[r.t[3]][1]+' → '+engine.stops[r.t.at(-3)][1];
 const active=r=>minute>=r.start&&minute<r.end;
 function setRunning(v){
   running=v;play.textContent=running?'暂停':'播放';
   play.setAttribute('aria-pressed',String(v));last=0;
   if(pending)cancelAnimationFrame(pending);pending=0;
   if(running&&!document.hidden)pending=requestAnimationFrame(loop);
 }
 function loadDay(){
   date.value=day;all=engine.dayRuns(day);filter();
 }
 function filter(){
   const k=Number(kind.value);
   rows=all.filter(r=>R.matches(r,k));
   selected=null;nearby=null;minuteKey='';detailsKey='';q('.rpList').replaceChildren();poolKey=-1;following=false;
   q('.rpNotice').textContent=!rows.length&&[4,5].includes(k)?'暂无匹配车型的足迹。可在已完成行程登记实际车型。':
      !rows.length?'所选日期或分类无计划资料。':day>info.denseLast?'当日计划资料较少，请更新时刻。':'';
 }
 function paintBase(night){
   const key=[W,H,camera.x,camera.y,camera.z,night,overviewImage.naturalWidth].join('/');
   if(key===bgKey)return;
   bgKey=key;if(base.width!==canvas.width||base.height!==canvas.height){base.width=canvas.width;base.height=canvas.height;}
   const c=base.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
   const gradient=c.createRadialGradient(W*.6,H*.5,0,W*.5,H*.5,Math.max(W,H)*.7);
   gradient.addColorStop(0,night?'#112d4e':'#1c526a');gradient.addColorStop(1,night?'#030a18':'#0a203b');
   c.fillStyle=gradient;c.fillRect(0,0,W,H);
   c.fillStyle=night?'#0d253d':'#20526b';c.strokeStyle=night?'#305374':'#40738c';c.lineWidth=.8;
   c.beginPath();
   for(const ring of network.borders){
     let u,v;
     for(const [x,y] of ring){
       const a=px(x),b=py(y);
       if(u===undefined)c.moveTo(a,b);else if(Math.abs(a-u)+Math.abs(b-v)<1)continue;else c.lineTo(a,b);
       u=a;v=b;
     }
     c.closePath();
   }
   c.fill('evenodd');c.stroke();
   c.strokeStyle='#92d3ff14';c.beginPath();
   for(let x=0;x<W;x+=25){c.moveTo(x,0);c.lineTo(x,H);}
   for(let y=0;y<H;y+=25){c.moveTo(0,y);c.lineTo(W,y);}c.stroke();
   if(camera.z<8){
     const img=overviewForLayers();
     if(img){c.globalAlpha=.34;c.drawImage(img,px(70),py(56),img.width*K/30,img.height*K*1.23/37.5);c.globalAlpha=1;}
   }else{
     const a=W/2/K,b=H/2/(K*1.23),box=[camera.x-a,camera.y-b,camera.x+a,camera.y+b].map(n=>n*10000);
     c.save();c.translate(W/2,H/2);c.scale(K,-K*1.23);c.translate(-camera.x,-camera.y);c.globalAlpha=.46;
     for(const tile of tileIndex11.find(box)){
       for(const [k,p] of visiblePaths11(tile,false,eco,K)){
         if(k>=4||!railVisible(k,camera.z))continue;
         c.strokeStyle=railInk[k];c.lineWidth=(k===3?.8:1.2)/K;c.stroke(p);
       }
     }
     c.restore();
   }
   c.font='600 10px system-ui';c.lineWidth=3;c.fillStyle='#d0e5f6';c.strokeStyle='#071b2e';
   const taken=[];
   for(const [label,x,y] of places){
     const u=px(x),v=py(y);
     if(u<0||u>W-26||v<40||v>H-20||taken.some(([x,y])=>Math.abs(x-u)<39&&Math.abs(y-v)<17))continue;
     taken.push([u,v]);c.strokeText(label,u,v);c.fillText(label,u,v);
   }
 }
 function track(r){
   const t=r.t;
   ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=2;ctx.strokeStyle='#fff5c4';
   for(let j=3;j<t.length-3;j+=3){
     const p=engine.path(r,j);
     ctx.strokeStyle=minute+r.off>=t[j+4]?'#61edee':'#ffdb92';
     ctx.setLineDash(p.mapped?[]:[4,4]);ctx.beginPath();
     for(let i=0;i<p.points.length;i+=3)ctx[i?'lineTo':'moveTo'](px(p.points[i]),py(p.points[i+1]));
     ctx.stroke();
   }
   ctx.setLineDash([]);
   const labels=[];
   for(let j=3;j<t.length;j+=3){
     const [,,x,y]=engine.stops[t[j]];
     const a=px(x),b=py(y);ctx.strokeStyle=minute+r.off>=t[j+1]?'#61edee':'#ffdb92';
     ctx.beginPath();ctx.fillStyle='#0b192c';ctx.lineWidth=1.5;ctx.arc(a,b,3,0,7);ctx.fill();ctx.stroke();
     if(a<5||a>W-55||b<42||b>H-35||labels.some(([u,v])=>Math.abs(u-a)<53&&Math.abs(v-b)<16))continue;
     const name=rowStation(r,j);
     labels.push([a,b]);ctx.font='600 11px system-ui';ctx.lineWidth=3;ctx.strokeStyle='#05152b';ctx.strokeText(name,a+6,b+3);
     ctx.fillStyle='#d9f4ff';ctx.fillText(name,a+6,b+3);
   }
 }
 function marker(m,focus){
   const {x,y,p,r}=m;
   const size=focus?7:camera.z>=4?4:2.6;
   const tint=focus?'#fff3bc':colors[r.category];
   ctx.save();ctx.translate(x,y);
   if(focus){ctx.fillStyle='#ffb34a53';ctx.beginPath();ctx.arc(0,0,14,0,7);ctx.fill();}
   ctx.fillStyle=tint;ctx.strokeStyle='#0c2134';ctx.lineWidth=1;
   ctx.beginPath();
   if(p.at||(!focus&&camera.z<2))ctx.arc(0,0,size,0,7);
   else{
     ctx.rotate(Math.atan2(-p.dy*1.23,p.dx));
     ctx.moveTo(size*1.7,0);ctx.lineTo(-size,size*.96);ctx.lineTo(-size*.48,0);ctx.lineTo(-size,-size*.96);ctx.closePath();
   }
   ctx.fill();ctx.stroke();ctx.restore();
   if(!focus)return;
   ctx.font='bold 12px system-ui';ctx.fillStyle='#ffdf92';ctx.lineWidth=4;ctx.strokeStyle='#071729';
   const left=clamp(x-12,5,W-ctx.measureText(r.code).width-4),top=y<53?y+22:y-15;
   ctx.strokeText(r.code,left,top);ctx.fillText(r.code,left,top);
 }
 function describe(selectedDot){
   const text=R.hhmm(minute);
   if(minuteKey!==text){
     minuteKey=text;q('output').textContent=text;range.value=Math.floor(minute);
     range.setAttribute('aria-valuetext',text);
   }
   const r=selected,p=selectedDot?.p;
   const key=[r?.key,p?.j,p?.at,r&&minute<r.start,following].join('/');
   const schedule=q('.rpSchedule15');
   if(scheduleKey!==(r?.key||'')){
     scheduleKey=r?.key||'';schedule.replaceChildren();
     if(r){
       const stops=[];
       for(let j=3;j<r.t.length;j+=3){
         const time=r.t[j+1]-r.off,date=R.addDay(day,Math.floor(time/1440)),dep=r.t[j+2]-r.off;
         const last=j===r.t.length-3;
         const display=j===3?R.hhmm(dep)+' 发':last?R.hhmm(time)+' 到':R.hhmm(time)+' → '+(Math.floor(dep/1440)!==Math.floor(time/1440)?'次日 ':'')+R.hhmm(dep);
         const target=j===3?dep:time,valid=R.addDay(day,Math.floor(target/1440))<=info.last;
         stops.push('<button data-seek="'+j+'" '+(valid?'':'disabled')+'><span>'+esc(rowStation(r,j))+'</span><small>'+date.slice(5)+'　'+display+'</small></button>');
       }
       schedule.innerHTML='<details><summary>沿途 '+stops.length+' 站 · 点站名回放</summary><small>按计划到发时刻跳转。蓝线已过，黄线待行，虚线为站间直连示意。</small>'+stops.join('')+'</details>';
     }
   }
   if(r){
     const prog=q('.rpDetail progress');
     if(prog)prog.value=clamp((minute-r.start)/(r.end-r.start),0,1);
   }
   if(key===detailsKey)return;
   detailsKey=key;
   if(!r){q('.rpDetail').innerHTML='';return;}
   const start=R.addDay(day,-r.off/1440),end=R.addDay(day,Math.floor(r.end/1440));
   const shift=start===end?'':' · '+end.slice(5)+' 到';
   const movement=p?(p.at?esc(p.from)+' 停靠 · '+R.hhmm(p.dep)+' 发':esc(p.from)+' → '+esc(p.to)):(minute<r.start?'该时刻尚未发车':'该时刻已结束运行');
   const speed=p?(p.speed===null?'速度待核对':p.at?'停站中':(p.mapped?'估算均速 ':'直线折算 ')+p.speed+' km/h'):'';
   const section=p?'下一站 '+p.to+' · '+(p.arr>=1440?R.addDay(day,Math.floor(p.arr/1440)).slice(5)+' ':'')+R.hhmm(p.arr):'';
   for(const b of schedule.querySelectorAll('button'))b.classList.toggle('current15',Number(b.dataset.seek)===(p?p.j+(p.at?0:3):minute<r.start?3:r.t.length-3));
   q('.rpDetail').innerHTML=`<div class="rpCard">
    <div><strong>${r.code}</strong><b>${esc(route(r))}</b><button data-follow>居中</button></div>
    <small>${start}　${R.hhmm(r.start)} → ${R.hhmm(r.end)}${shift}</small>
    <div><b>${movement}</b><span>${speed}</span></div>
    <small>${esc(section)}${p?' · '+(p.mapped?'简化轨迹 '+window.REPLAY_ROUTES11.version:'站间直线示意'):''}</small>
    <small>${r.model?'车型 · '+esc(r.model)+'（本人足迹）':'担当车型未核实'} · GTFS ${info.version} 计划</small>
    <progress aria-label="全程预计时间进度" value="${clamp((minute-r.start)/(r.end-r.start),0,1)}" max="1"></progress>
    <div class="actions15"><button data-whole>全程</button><button data-start>从头回放</button><button data-auto aria-pressed="${following}">${following?'取消跟随':'跟随列车'}</button></div></div>`;
 }
 function paint(){
   if(!d.open||!d.isConnected||document.hidden||!canvas.clientWidth||!canvas.clientHeight)return;
   W=canvas.clientWidth;H=canvas.clientHeight;K=Math.min(W/67,H/49)*camera.z;
   if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)){
     canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
   }
   const night=minute<360||minute>=1080;
   if(following&&selected){
     const p=engine.position(selected,minute);
     if(p&&(Math.abs(px(p.x)-W/2)>W*.18||Math.abs(py(p.y)-H/2)>H*.16)){
       camera.x=p.x;camera.y=p.y;nearby=null;
     }
   }
   paintBase(night);
   ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(base,0,0);
   ctx.setTransform(dpr,0,0,dpr,0,0);
   const seen=new Set(),spacing=eco?19:camera.z<2?11:17;
   let activeCount=0,hit=null;
   dots=[];
   const block=Math.floor(minute/5);
   if(block!==poolKey){poolKey=block;pool=rows.filter(r=>r.start<(block+1)*5&&r.end>block*5);}
   for(const r of pool){
     if(!active(r))continue;
     activeCount++;
     const p=engine.position(r,minute);
     const x=px(p.x),y=py(p.y);
     if(r===selected){hit={x,y,p,r};continue;}
     if(x<0||x>W||y<0||y>H)continue;
     const cell=Math.floor(x/spacing)+Math.floor(y/spacing)*4096;
     if(seen.has(cell))continue;
     seen.add(cell);dots.push({x,y,p,r});
   }
   if(selected)ctx.globalAlpha=.28;
   for(const m of dots)marker(m,false);
   if(selected){ctx.globalAlpha=1;track(selected);}
   if(hit){marker(hit,true);if(hit.x>=0&&hit.x<=W&&hit.y>=0&&hit.y<=H)dots.push(hit);}
   const hud=(night?'夜间':'白昼')+' · '+activeCount+' 趟在途';
   if(q('.rpHud b').textContent!==hud)q('.rpHud b').textContent=hud;
   const caption='密集处抽样 · 图示 '+dots.length+' 趟';
   if(q('.rpCount').textContent!==caption)q('.rpCount').textContent=caption;
   describe(hit);
   if(!nearby||nearby.some(r=>r.end<=minute)||!nearby.length&&dots.length){
     const samples=dots.slice().sort((a,b)=>Math.hypot(a.x-W/2,a.y-H/2)-Math.hypot(b.x-W/2,b.y-H/2));
     nearby=samples.slice(0,4).map(m=>m.r);
     if(!nearby.length)nearby=rows.filter(r=>r.start>minute).sort((a,b)=>a.start-b.start).slice(0,3);
     q('.rpList').innerHTML=nearby.length?'<small>点选列车，暂停并查看计划</small>'+nearby.map((v,i)=>`<button data-run="${i}"><b>${v.code}</b><span>${esc(route(v))}</span><span>${active(v)?'在途':R.hhmm(v.start)+' 发'}</span></button>`).join(''):'';
   }else if(nearby.some(active)){
     nearby.forEach((r,i)=>{if(active(r)){
       const label=q('[data-run="'+i+'"] span:last-child');if(label&&label.textContent!=='在途')label.textContent='在途';
     }});
   }
 }
 function draw(){
   if(frame)return;
   frame=requestAnimationFrame(()=>{frame=0;paint();});
 }
 function loop(ts){
   pending=0;
   if(!d.open||!d.isConnected||!running||document.hidden)return;
   if(Array.from(document.querySelectorAll('dialog[open]')).at(-1)!==d){setRunning(false);return;}
   if(last){
     const elapsed=ts-last;
     if(elapsed<(eco?160:72)){pending=requestAnimationFrame(loop);return;}
     minute+=Math.min(elapsed,2000)*Number(q('#rpRate').value)/60000;
     if(minute>=1440){
       if(day===info.last){minute=1439;setRunning(false);}
       else{
         const key=selected?.key,keep=following;
         day=R.addDay(day,1);minute-=1440;loadDay();
         selected=rows.find(r=>r.key===key)||null;following=keep&&!!selected;
       }
     }
   }
   last=ts;paint();
   if(running)pending=requestAnimationFrame(loop);
 }
 function center(r){
   const p=engine.position(r,minute);
   if(!p)return;
   camera.x=p.x;camera.y=p.y;
   camera.z=Math.max(4,camera.z);nearby=null;
 }
 function choose(r,recenter){
   if(!r)return;
   setRunning(false);
   if(!active(r))minute=Math.max(0,r.start);
   selected=r;detailsKey='';following=false;
   if(recenter)center(r);
   q('.rpNotice').textContent=day>info.denseLast?'当日计划资料较少，请更新时刻。':'';
   draw();
 }
 function seek(j,start=false){
   const r=selected;if(!r||j<3||j>=r.t.length||j%3)return;
   const target=r.t[j+(j===3?2:1)]-r.off,delta=Math.floor(target/1440),next=R.addDay(day,delta);
   if(next<info.first||next>info.last){q('.rpNotice').textContent='此站当日超出当前时刻资料范围。';return;}
   setRunning(false);const keep=following;
   if(delta){
     day=next;loadDay();selected=rows.find(v=>v.key===r.key)||null;
     if(!selected){q('.rpNotice').textContent='该日期未匹配同一班列车。';draw();return;}
   }
   minute=target-delta*1440;nearby=null;following=start||keep;
   const [,,x,y]=engine.stops[r.t[j]];camera.x=x;camera.y=y;camera.z=Math.max(camera.z,4);
   draw();if(start)setRunning(true);
 }
 function whole(r){
   if(!r)return;
   let left=180,right=-180,low=90,high=-90;
   for(let j=3;j<r.t.length-3;j+=3){
     const p=engine.path(r,j).points;
     for(let i=0;i<p.length;i+=3){left=Math.min(left,p[i]);right=Math.max(right,p[i]);low=Math.min(low,p[i+1]);high=Math.max(high,p[i+1]);}
   }
   camera.x=(left+right)/2;camera.y=(low+high)/2;
   camera.z=clamp(Math.min((W-88)/(right-left+.04),(H-104)/(1.23*(high-low+.04)))/Math.min(W/67,H/49),1,36);
   following=false;nearby=null;draw();
 }
 function zoom(by,x=W/2,y=H/2){
   if(!K)return;
   const z=camera.z;
   camera.z=by?clamp(z*by,1,36):1;
   if(camera.z===1){camera.x=104;camera.y=35.5;}
   else{
     const delta=(1-z/camera.z)/K;
     camera.x=clamp(camera.x+(x-W/2)*delta,69,139);
     camera.y=clamp(camera.y-(y-H/2)*delta/1.23,12,56);
   }
   nearby=null;draw();
 }
 d.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   const k=b.dataset;
   if('play'in k)setRunning(!running);
   if('now'in k){
     if(offsetDate(0)<info.first||offsetDate(0)>info.last){q('.rpNotice').textContent='无今日计划，请更新时刻。';return;}
     day=offsetDate(0);minute=minuteNow();loadDay();draw();
   }
   if('follow'in k)choose(selected,true);
   if('auto'in k&&selected){following=!following;if(following){center(selected);setRunning(true);}draw();}
   if('whole'in k)whole(selected);
   if('seek'in k)seek(+k.seek);
   if('start'in k)seek(3,true);
   if('run'in k)choose(nearby?.[+k.run],true);
   if('z'in k)zoom(+k.z);
 });
 date.onchange=()=>{
   if(!date.value||!date.validity.valid){date.value=day;return;}
   day=date.value;loadDay();setRunning(false);draw();
 };
 kind.onchange=()=>{filter();draw();};
 range.oninput=()=>{setRunning(false);minute=Number(range.value);nearby=null;draw();};
 q('form').onsubmit=e=>{
   e.preventDefault();
   const code=q('[type=search]').value.trim().toUpperCase(),runs=all.filter(r=>r.code===code);
   const r=runs.find(active)||runs.find(r=>r.start>=minute)||runs[0];
   if(!r){q('.rpNotice').textContent='当日未匹配该车次，请核对日期和车次号。';return;}
   if(!rows.includes(r)){kind.value='0';filter();}
   choose(r,true);
 };
 const ptr=new Map();
 let dragged=false,start;
 function point(e){const box=canvas.getBoundingClientRect();return [e.clientX-box.left,e.clientY-box.top];}
 canvas.onpointerdown=e=>{
   canvas.setPointerCapture(e.pointerId);start=point(e);ptr.set(e.pointerId,start);dragged=ptr.size>1;
 };
 canvas.onpointermove=e=>{
   const old=ptr.get(e.pointerId);if(!old||!K)return;
   const p=point(e);ptr.set(e.pointerId,p);following=false;
   if(ptr.size===2){
     const other=[...ptr].find(([id])=>id!==e.pointerId)[1];
     zoom(Math.hypot(p[0]-other[0],p[1]-other[1])/Math.max(1,Math.hypot(old[0]-other[0],old[1]-other[1])),(p[0]+other[0])/2,(p[1]+other[1])/2);
   }else if(dragged||Math.hypot(p[0]-start[0],p[1]-start[1])>4){
     dragged=true;
     camera.x=clamp(camera.x-(p[0]-old[0])/K,69,139);
     camera.y=clamp(camera.y+(p[1]-old[1])/K/1.23,12,56);
     nearby=null;draw();
   }
 };
 canvas.onpointerup=e=>{
   if(!ptr.delete(e.pointerId)||dragged)return;
   const [x,y]=point(e);
   const near=dots.map(m=>[Math.hypot(x-m.x,y-m.y),m.r]).filter(([d])=>d<18).sort((a,b)=>a[0]-b[0]);
   if(near.length)choose(near[0][1],false);
   else if(selected){selected=null;draw();}
 };
 canvas.onpointercancel=e=>ptr.delete(e.pointerId);
 canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.5:1/1.5,...point(e));};
 const resize=new ResizeObserver(draw);resize.observe(canvas);
 const visible=()=>{if(document.hidden){cancelAnimationFrame(pending);cancelAnimationFrame(frame);frame=pending=0;last=0;}else if(running)setRunning(true);else draw();};
 const fresh=()=>{if(!d.open)return;closeRailDialog(d);openReplay11();};
 const refreshRides=()=>{if(d.open){engine=createEngine();loadDay();draw();}};
 document.addEventListener('visibilitychange',visible);
 window.addEventListener('schedule11change',fresh);
 window.addEventListener('rideschanged09',refreshRides);
 overviewImage.addEventListener('load',draw);
 d.addEventListener('close',()=>{
   setRunning(false);cancelAnimationFrame(frame);resize.disconnect();base.width=base.height=0;
   document.removeEventListener('visibilitychange',visible);
   window.removeEventListener('schedule11change',fresh);
   window.removeEventListener('rideschanged09',refreshRides);
   overviewImage.removeEventListener('load',draw);
 },{once:true});
 loadDay();
 if(initialCode){
   const runs=all.filter(r=>r.code===initialCode);
   const r=runs.find(active)||runs.find(r=>r.start>=minute)||runs[0];
   q('[type=search]').value=initialCode;
   if(r&&(!initialDate||initialDate===day))choose(r,true);
   else q('.rpNotice').textContent='所选车次或运行日期不在本机时刻资料中。';
 }
 paint();setRunning(running);
}

