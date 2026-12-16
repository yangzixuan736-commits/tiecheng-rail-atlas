const camera={lon:104,lat:35.5,z:1},tileCache=new Map(),overviewImage=new Image();
overviewImage.src=railLayers.overview;
const places=[['北京',116.4,39.9],['上海',121.47,31.23],['广州',113.27,23.13],['武汉',114.3,30.59],['西安',108.94,34.34],['成都',104.07,30.67],['乌鲁木齐',87.62,43.83],['拉萨',91.13,29.65],['哈尔滨',126.63,45.75],['昆明',102.71,25.04],['兰州',103.83,36.06],['台北',121.52,25.05],['香港',114.17,22.3],['澳门',113.55,22.2],['海口',110.32,20.04],['沈阳',123.43,41.8],['长沙',112.98,28.2],['重庆',106.55,29.56],['郑州',113.62,34.75],['南宁',108.37,22.82],['杭州',120.16,30.25],['南京',118.8,32.06],['福州',119.3,26.07],['南昌',115.86,28.68],['西宁',101.78,36.62],['银川',106.23,38.49],['太原',112.55,37.87],['贵阳',106.63,26.65],['合肥',117.23,31.82],['济南',117,36.65],['呼和浩特',111.75,40.84],['天津',117.2,39.12],['石家庄',114.5,38.04],['长春',125.32,43.82]];
let mapUI=null,picked=-1,railTerm='',mapBig=false;
const fastName=s=>/高铁|高速|客专|客运专线/.test(s);
function chunk(t){
 if(tileCache.has(t))return tileCache.get(t);
 const s=atob(t[6]);let pos=0;function num(){let n=0,k=1,b;do{b=s.charCodeAt(pos++);n+=(b&127)*k;k*=128;}while(b&128);return n;}
 const signed=()=>{const n=num();return n%2?-(n+1)/2:n/2;}, groups=new Map(),paths=[];
 while(pos<s.length){const id=num(),n=num();let x=t[0]*10000,y=t[1]*10000;let shape=groups.get(id);if(!shape){shape=new Path2D();groups.set(id,shape);}
 const points=new Int32Array(n*2);for(let i=0;i<n;i++){x+=signed();y+=signed();points[2*i]=x;points[2*i+1]=y;shape[i?'lineTo':'moveTo'](x/10000,y/10000);}paths.push([id,points]);}
 const out={groups,paths};tileCache.set(t,out);if(tileCache.size>75)tileCache.delete(tileCache.keys().next().value);return out;
}
function matches(q){const norm=s=>s.replace(/高速铁路/g,'高铁').replace(/铁路|线$/g,'');return network.names.map((n,i)=>[n,i]).filter(([n,i])=>i&&(!q||n.includes(q)||norm(q)&&norm(n).includes(norm(q)))).sort((a,b)=>a[0].length-b[0].length||a[0].localeCompare(b[0],'zh'));}
function results(){return groupedSearch();}
function railDescription(){
 if(nearbyOptions.length)return nearbyCard();if(searchLeg)return legCard();
 if(selectedLocalStation)return '<b>车站 · '+esc(selectedLocalStation)+'</b>　<button class="guideBtn" onclick="clearRail()">关闭</button>';
 if(picked>0&&corridorName(network.names[picked]))return serviceCard();
 if(picked<0)return '点选轨迹查看名称，也可搜索后定位。';
 if(!picked)return '未命名轨段 · 来源未记录线路名称';
 const name=network.names[picked],which=/京沪高铁|京沪高速/.test(name)?0:/京津城际/.test(name)?1:/^京沪(铁路|线)$/.test(name)?2:-1;
 return '已选线路　<strong>'+esc(name)+'</strong>'+(which<0?'':'　<button class="guideBtn" onclick="mapBig=false;document.body.style.overflow=\'\';inspectLine('+which+')">车次与车型 ›</button>');
}
function chooseRail(i){if(i<1)return;searchLeg=null;nearbyOptions=[];nearbyStation=null;selectedRun='';selectedStop='';selectedLocalStation='';picked=i;const b=network.bounds[i];railTerm='';document.querySelector('#railQuery').value='';document.querySelector('#railResults').innerHTML='';updateMapCard();mapUI.fit(b);mapUI.draw();}
function mapHome(){searchLeg=null;nearbyOptions=[];nearbyStation=null;selectedRun='';selectedStop='';selectedLocalStation='';Object.assign(camera,{lon:104,lat:35.5,z:1});picked=-1;updateMapCard(0);mapUI.draw();}
function mountMap(canvas){
 const screen=canvas.getContext('2d'),buffer=document.createElement('canvas'),ptr=new Map();let ctx=screen,base=null;let W,H,scale,raf,stale=false,start=null,moved=false,stationsOnScreen=[];
 const project=(x,y)=>[W/2+(x-camera.lon)*scale,H/2-(y-camera.lat)*scale*1.25];
 const world=(x,y)=>[camera.lon+(x-W/2)/scale,camera.lat-(y-H/2)/(scale*1.25)];
 const intersects=(b,t)=>!(t[2]>b[2]||t[4]<b[0]||t[3]>b[3]||t[5]<b[1]);
 const outline=new Path2D();for(const ring of network.borders){for(let i=0;i<ring.length;i++)outline[i?'lineTo':'moveTo'](...ring[i]);outline.closePath();}
 function layer(p,color,width,dash=[]){ctx.setLineDash(dash.map(n=>n/scale));ctx.strokeStyle=color;ctx.lineWidth=width/scale;ctx.stroke(p);ctx.setLineDash([]);}
 function paint(){
  if(stale||!canvas.isConnected)return;W=canvas.clientWidth;H=canvas.clientHeight;if(!W||!H)return;const d=Math.min(window.devicePixelRatio||1,2);
  if(canvas.width!==Math.round(W*d)||canvas.height!==Math.round(H*d)){canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);}
  scale=Math.min(W/67,H/48)*camera.z;
  const lo=world(0,H),hi=world(W,0),b=[lo[0]*1e4,lo[1]*1e4,hi[0]*1e4,hi[1]*1e4];
  const pad=96,ready=Boolean(overviewImage.naturalWidth);
  let dx=base?(base.lon-camera.lon)*scale:0,dy=base?(camera.lat-base.lat)*scale*1.25:0;
  if(!base||base.scale!==scale||base.W!==W||base.H!==H||base.d!==d||base.ready!==ready||Math.abs(dx)>pad-2||Math.abs(dy)>pad-2){
   base={lon:camera.lon,lat:camera.lat,scale,W,H,d,ready};dx=dy=0;
   buffer.width=Math.ceil((W+2*pad)*d);buffer.height=Math.ceil((H+2*pad)*d);
   ctx=buffer.getContext('2d');ctx.setTransform(d,0,0,d,0,0);ctx.fillStyle='#dae8e6';ctx.fillRect(0,0,W+2*pad,H+2*pad);
   ctx.translate(W/2+pad,H/2+pad);ctx.scale(scale,-scale*1.25);ctx.translate(-camera.lon,-camera.lat);
   ctx.fillStyle='#f4f1e4';ctx.fill(outline,'evenodd');layer(outline,'#afc1b1',.6);
   if(camera.z<8&&ready){ctx.save();ctx.translate(70,56);ctx.scale(1/30,-1/37.5);ctx.drawImage(overviewImage,0,0);ctx.restore();}
   if(camera.z>=8){
    const left=world(-pad,H+pad),right=world(W+pad,-pad),area=[left[0]*1e4,left[1]*1e4,right[0]*1e4,right[1]*1e4];
    for(const t of network.tiles){if(!intersects(area,t))continue;
     for(const [id,path] of chunk(t).groups){const k=railLayers.kinds[id];if(k===4&&camera.z<65)continue;
      layer(path,['','#ae5c3e','#35765d','#637e78','#95a19b'][k],k===4?.68:k===3?.95:1.6,k===3?[4,2]:k===4?[1,1]:[]);}
    }
   }
  }
  ctx=screen;ctx.setTransform(d,0,0,d,0,0);ctx.drawImage(buffer,dx-pad,dy-pad,buffer.width/d,buffer.height/d);
  ctx.save();ctx.translate(W/2,H/2);ctx.scale(scale,-scale*1.25);ctx.translate(-camera.lon,-camera.lat);
  const selection=picked>0?network.bounds[picked]:null;
  // Keep the footprint visible as an outer band when the selected trip follows the same rails.
  const overlap=selection||activeRun()||searchLeg;
  drawFootprints(ctx,(path,color,width,dash)=>layer(path,color,width+(overlap?5:0),dash));
  if(selection&&!activeRun())for(const t of network.tiles){if(intersects(b,t)&&intersects(selection,t)){const p=chunk(t).groups.get(picked);if(p)layer(p,'#ab3542',3);}}
  drawServiceTrack(ctx,layer);drawSearchLeg(ctx,layer);
  ctx.restore();const taken=[];ctx.font='600 11px system-ui';ctx.textBaseline='middle';
  for(const [name,x,y] of (camera.z>=13||activeRun()?[]:places)){const [a,c]=project(x,y);if(a<0||a>W||c<0||c>H)continue;let len=ctx.measureText(name).width,rect=[a,c-7,a+len+7,c+7];if(taken.some(r=>rect[0]<r[2]+4&&r[0]<rect[2]+4&&rect[1]<r[3]+4&&r[1]<rect[3]+4))continue;taken.push(rect);ctx.fillStyle='#34504a';ctx.beginPath();ctx.arc(a,c,2,0,7);ctx.fill();ctx.strokeStyle='#fafaf0';ctx.lineWidth=3;ctx.strokeText(name,a+4,c);ctx.fillText(name,a+4,c);}
  stationsOnScreen=mapStops(ctx,project,W,H,lo,hi);legMarks(ctx,project);
  const tier=document.querySelector('#mapLevel');if(tier)tier.textContent=camera.z<8?'全国 · 主要干线':camera.z<13?'区域 · 干支线':camera.z<65?'城市 · 车站与支线':'站场 · 精细轨道';

 }
 function draw(){cancelAnimationFrame(raf);raf=requestAnimationFrame(paint);}
 function zoom(n,x=W/2,y=H/2){const a=world(x,y);camera.z=Math.min(1400,Math.max(1,camera.z*n));scale=Math.min(W/67,H/48)*camera.z;const b=world(x,y);camera.lon+=a[0]-b[0];camera.lat+=a[1]-b[1];draw();}
 function pick(x,y){const near=stationsOnScreen.map(m=>[Math.hypot(m.x-x,m.y-y),m]).filter(([d])=>d<10).sort((a,b)=>a[0]-b[0]);if(near.length&&near[0][1].special){selectedStop=near[0][1].name;nearbyOptions=[];nearbyStation=null;updateMapCard();draw();return;}
  searchLeg=null;const minDist=new Map();
  const [a,c]=world(x,y),r=11/scale,b=[(a-r)*1e4,(c-r)*1e4,(a+r)*1e4,(c+r)*1e4];let best=r*r,hit=-1;
  for(const t of network.tiles){if(!intersects(b,t))continue;for(const [id,pts] of chunk(t).paths){if((camera.z<8&&railLayers.kinds[id]>2)||(camera.z<65&&railLayers.kinds[id]===4))continue;for(let i=2;i<pts.length;i+=2){let x1=pts[i-2]/1e4-a,y1=(pts[i-1]/1e4-c)*1.25,dx=(pts[i]-pts[i-2])/1e4,dy=(pts[i+1]-pts[i-1])/1e4*1.25;let u=Math.max(0,Math.min(1,-(x1*dx+y1*dy)/(dx*dx+dy*dy||1)));let dist=(x1+u*dx)**2+(y1+u*dy)**2;if(dist<=r*r&&dist<(minDist.get(id)??Infinity))minDist.set(id,dist);if(dist<best){best=dist;hit=id;}}}}
  nearbyOptions=[...minDist].filter(([id])=>id>0).sort((v,u)=>v[1]-u[1]).slice(0,3).map(([id])=>id);
  nearbyStation=near.length?near[0][1]:null;
  if(nearbyOptions.length>=2 || nearbyOptions.length&&nearbyStation){updateMapCard();draw();return;}
  nearbyOptions=[];if(nearbyStation){chooseTappedStation();return;}
  selectedRun='';selectedStop='';selectedLocalStation='';picked=hit;updateMapCard(hit<0?0:1);if(hit<0)msg('此处未命中轨道，可放大后再点选');draw();}
 function point(e){let r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);const p=point(e);ptr.set(e.pointerId,p);if(ptr.size===1){start=p;moved=false;}else moved=true;};
 canvas.onpointermove=e=>{if(!ptr.has(e.pointerId))return;const p=point(e),old=ptr.get(e.pointerId);ptr.set(e.pointerId,p);
  if(ptr.size===2){const other=[...ptr].find(([k])=>k!==e.pointerId)[1];zoom(Math.hypot(p[0]-other[0],p[1]-other[1])/Math.max(1,Math.hypot(old[0]-other[0],old[1]-other[1])),(other[0]+p[0])/2,(other[1]+p[1])/2);}
  else{if(Math.hypot(p[0]-start[0],p[1]-start[1])>3)moved=true;camera.lon=Math.max(69,Math.min(139,camera.lon-(p[0]-old[0])/scale));camera.lat=Math.max(12,Math.min(56,camera.lat+(p[1]-old[1])/scale/1.25));draw();}};
 canvas.onpointerup=e=>{ptr.delete(e.pointerId);if(!moved)pick(...point(e));};canvas.onpointercancel=e=>ptr.delete(e.pointerId);
 canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.4:1/1.4,...point(e));};
 const detachSheet=mountRailSheet(canvas.closest('.railFrame'));const ob=new ResizeObserver(draw);ob.observe(canvas);overviewImage.onload=draw;paint();
 return {draw,zoom,fit(b){
  if(searchLeg)setRailSheet(1);
  W=canvas.clientWidth;H=canvas.clientHeight;
  if(!W||!H)return;
  camera.lon=(b[0]+b[2])/20000;camera.lat=(b[1]+b[3])/20000;
  camera.z=Math.max(1,Math.min(150,Math.min(W/((b[2]-b[0])/10000+.3),H/((b[3]-b[1])/8000+.3))*.78/Math.min(W/67,H/48)));
 },dispose(){
  stale=true;
  if(overviewImage.onload===draw)overviewImage.onload=null;
  detachSheet();
  ob.disconnect();
  cancelAnimationFrame(raf);
  buffer.width=buffer.height=0;
 }};
}

