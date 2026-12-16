const camera={lon:104,lat:35.5,z:1},tileCache=new Map(),overviewImage=new Image();
overviewImage.src=railLayers.overview;
const railKinds=['','highSpeed','trunks','branches','sidings'];
const mapLayerNames={
 highSpeed:'高铁与客专',trunks:'铁路干线',branches:'支线',sidings:'站场轨道',
 stations:'车站',footprints:'乘车足迹',metro:'城市轨道示意 · 放大后显示'
};
const mapLayers=Object.fromEntries(Object.keys(mapLayerNames).map(name=>[name,true]));
const mapPreferencesKey='tc-map-layers-v1';
try {
 const preferences=JSON.parse(localStorage.getItem(mapPreferencesKey));
 for(const name of Object.keys(mapLayers)){
  if(typeof preferences?.[name]==='boolean')mapLayers[name]=preferences[name];
 }
} catch {}
function railVisible(kind,zoom){
 if(!mapLayers[railKinds[kind]])return false;
 return kind<=2 || (kind===3?zoom>=8:zoom>=65);
}
function refreshMapLayers(){
 try {localStorage.setItem(mapPreferencesKey,JSON.stringify(mapLayers));} catch {}
 for(const toggle of document.querySelectorAll('[data-map-layer]')){
  toggle.setAttribute('aria-pressed',String(mapLayers[toggle.dataset.mapLayer]));
 }
 const trigger=document.querySelector('.atlasInfo');
 if(trigger)trigger.classList.toggle('filtered',Object.values(mapLayers).includes(false));
 if(nearbyOptions.length||nearbyStation){
  nearbyOptions=[];
  nearbyStation=null;
  updateMapCard(sheetDetent);
 }
 mapUI?.draw();
}
function setMapLayer(name,visible){
 if(!Object.hasOwn(mapLayers,name))return;
 mapLayers[name]=Boolean(visible);
 refreshMapLayers();
}
function resetMapLayers(){
 for(const name of Object.keys(mapLayers))mapLayers[name]=true;
 refreshMapLayers();
}
function mapScaleInfo(scale,lat){
 const kmPerPixel=111.32*Math.cos(lat*Math.PI/180)/scale;
 const target=78*kmPerPixel,power=10**Math.floor(Math.log10(target));
 const km=[5,2,1].find(n=>n*power<=target)*power;
 return {width:km/kmPerPixel,label:km>=1?km+' km':Math.round(km*1000)+' m'};
}
const railInk=['','#ffb861','#51dbfa','#85a9e9','#6385a3'];
const selectionInk='#ff7496';
let nightOverview,overviewMask;
// The offline image has two opaque rail colors. Recolor just once per filter change.
function overviewForLayers(){
 const mask=Number(mapLayers.highSpeed)+2*Number(mapLayers.trunks);
 if(!mask||!overviewImage.naturalWidth)return null;
 if(mask===overviewMask)return nightOverview;
 if(!nightOverview){
  nightOverview=document.createElement('canvas');
  nightOverview.width=overviewImage.naturalWidth;
  nightOverview.height=overviewImage.naturalHeight;
 }
 const ctx=nightOverview.getContext('2d',{willReadFrequently:true});
 const {width,height}=nightOverview;
 ctx.clearRect(0,0,width,height);
 ctx.drawImage(overviewImage,0,0);
 const colors=railInk.slice(0,3).map(hex=>parseInt(hex.slice(1),16));
 // Read narrow strips to keep temporary pixel storage small on phones.
 for(let y=0;y<height;y+=128){
  const strip=ctx.getImageData(0,y,width,Math.min(height-y,128)),data=strip.data;
  for(let i=0;i<data.length;i+=4){
   if(!data[i+3])continue;
   const kind=data[i]>data[i+1]?1:2;
   if(!(mask&kind)){data[i+3]=0;continue;}
   const color=colors[kind];
   data[i]=color>>16;
   data[i+1]=(color>>8)&255;
   data[i+2]=color&255;
  }
  ctx.putImageData(strip,0,y);
 }
 overviewMask=mask;
 return nightOverview;
}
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
  const visibility=railKinds.slice(1).map(name=>Number(mapLayers[name])).join('');
  let dx=base?(base.lon-camera.lon)*scale:0,dy=base?(camera.lat-base.lat)*scale*1.25:0;
  if(!base||base.visibility!==visibility||base.scale!==scale||base.W!==W||base.H!==H||base.d!==d||base.ready!==ready||Math.abs(dx)>pad-2||Math.abs(dy)>pad-2){
   base={lon:camera.lon,lat:camera.lat,scale,W,H,d,ready,visibility};dx=dy=0;
   buffer.width=Math.ceil((W+2*pad)*d);buffer.height=Math.ceil((H+2*pad)*d);
   ctx=buffer.getContext('2d');ctx.setTransform(d,0,0,d,0,0);
   const sea=ctx.createRadialGradient(W/2+pad,H/2+pad,0,W/2+pad,H/2+pad,Math.max(W,H)*.72);
   sea.addColorStop(0,'#102d48');sea.addColorStop(1,'#060f21');
   ctx.fillStyle=sea;ctx.fillRect(0,0,W+2*pad,H+2*pad);
   ctx.translate(W/2+pad,H/2+pad);ctx.scale(scale,-scale*1.25);ctx.translate(-camera.lon,-camera.lat);
   ctx.fillStyle='#123653';ctx.fill(outline,'evenodd');layer(outline,'#3d6483',.68);
   const left=world(-pad,H+pad),right=world(W+pad,-pad);
   const step=10*2**Math.floor(Math.log2(8/scale)),grid=new Path2D();
   for(let x=Math.ceil(left[0]/step)*step;x<=right[0];x+=step){
    grid.moveTo(x,left[1]);grid.lineTo(x,right[1]);
   }
   for(let y=Math.ceil(left[1]/step)*step;y<=right[1];y+=step){
    grid.moveTo(left[0],y);grid.lineTo(right[0],y);
   }
   layer(grid,'#5593ba30',.65);
   if(camera.z<8&&ready){
    const image=overviewForLayers();
    if(image){
     ctx.save();ctx.translate(70,56);ctx.scale(1/30,-1/37.5);
     ctx.imageSmoothingQuality='high';
     if(camera.z<2.5){
      ctx.shadowColor='#58d7ff96';
      ctx.shadowBlur=3*d;
      ctx.drawImage(image,0,0);
      ctx.shadowBlur=0;
      ctx.shadowColor='transparent';
     }
     ctx.drawImage(image,0,0);
     ctx.restore();
    }
   }
   if(camera.z>=8){
    const area=[left[0]*1e4,left[1]*1e4,right[0]*1e4,right[1]*1e4];
    for(const t of network.tiles){if(!intersects(area,t))continue;
     for(const [id,path] of chunk(t).groups){
      const k=railLayers.kinds[id];if(!railVisible(k,camera.z))continue;
      if(k<3)layer(path,railInk[k]+'25',4.2);
      layer(path,railInk[k],k===4?.85:k===3?1.15:1.8,k===3?[5,3]:k===4?[1.8,1.8]:[]);
     }
    }
   }
  }
  ctx=screen;ctx.setTransform(d,0,0,d,0,0);ctx.drawImage(buffer,dx-pad,dy-pad,buffer.width/d,buffer.height/d);
  ctx.save();ctx.translate(W/2,H/2);ctx.scale(scale,-scale*1.25);ctx.translate(-camera.lon,-camera.lat);
  ctx.save();ctx.setTransform(d,0,0,d,0,0);metroOverlay08(ctx,project,lo,hi,W,H);ctx.restore();
  const selection=picked>0?network.bounds[picked]:null;
  // Keep the footprint visible as an outer band when the selected trip follows the same rails.
  const overlap=selection||activeRun()||searchLeg;
  if(mapLayers.footprints)drawFootprints(ctx,(path,color,width,dash)=>layer(path,color==='#82529b'?'#c39afe':'#1b1c40',width+(overlap?5:0),dash));
  if((selection||activeRun()||searchLeg)&&typeof preferences09==='object'&&preferences09.glow&&!preferences09.oled){
    ctx.shadowBlur=8*d;ctx.shadowColor=selection?'#ff578e':'#35dbff';
  }
  if(selection&&!activeRun())for(const t of network.tiles){if(intersects(b,t)&&intersects(selection,t)){const p=chunk(t).groups.get(picked);if(p){layer(p,'#2b142d',5.8);layer(p,selectionInk,3.2);}}}
  drawServiceTrack(ctx,layer);drawSearchLeg(ctx,layer);
  ctx.restore();const taken=[];ctx.font='600 11px system-ui';ctx.textBaseline='middle';
  for(const [name,x,y] of (camera.z>=13||activeRun()||searchLeg?[]:places)){
   const [a,c]=project(x,y);if(a<0||a>W||c<0||c>H)continue;
   const len=ctx.measureText(name).width,labelX=a+len+7<W?a+5:a-len-5;
   const rect=[labelX-2,c-7,labelX+len+2,c+7];
   if(taken.some(r=>rect[0]<r[2]+4&&r[0]<rect[2]+4&&rect[1]<r[3]+4&&r[1]<rect[3]+4))continue;
   taken.push(rect);
   ctx.fillStyle='#ecf8ff';ctx.beginPath();ctx.arc(a,c,2.3,0,7);ctx.fill();
   ctx.strokeStyle='#061327';ctx.lineWidth=3;ctx.strokeText(name,labelX,c);ctx.fillText(name,labelX,c);
  }
  stationsOnScreen=mapLayers.stations?mapStops(ctx,project,W,H,lo,hi):[];
  legMarks(ctx,project);trainMarker08(ctx,project);
  const tier=document.querySelector('#mapLevel');
  if(tier)tier.textContent=camera.z<8?'全国':camera.z<13?'区域':camera.z<65?'城市':'站场';
  const ruler=document.querySelector('#railScale');
  if(ruler){
   const info=mapScaleInfo(scale,camera.lat);
   ruler.style.width=info.width+'px';ruler.textContent=info.label;
  }

 }
 function draw(){cancelAnimationFrame(raf);raf=requestAnimationFrame(paint);}
 function zoom(n,x=W/2,y=H/2){
  const a=world(x,y);
  camera.z=Math.min(1400,Math.max(1,camera.z*n));
  scale=Math.min(W/67,H/48)*camera.z;
  const b=world(x,y);
  camera.lon=Math.max(69,Math.min(139,camera.lon+a[0]-b[0]));
  camera.lat=Math.max(12,Math.min(56,camera.lat+a[1]-b[1]));
  draw();
 }
 function pick(x,y){const near=(mapLayers.stations?stationsOnScreen:[]).map(m=>[Math.hypot(m.x-x,m.y-y),m]).filter(([d])=>d<10).sort((a,b)=>a[0]-b[0]);if(near.length&&near[0][1].special){selectedStop=near[0][1].name;nearbyOptions=[];nearbyStation=null;updateMapCard();draw();return;}
  searchLeg=null;const minDist=new Map();
  const [a,c]=world(x,y),r=11/scale,b=[(a-r)*1e4,(c-r)*1e4,(a+r)*1e4,(c+r)*1e4];let best=r*r,hit=-1;
  for(const t of network.tiles){if(!intersects(b,t))continue;for(const [id,pts] of chunk(t).paths){if(!railVisible(railLayers.kinds[id],camera.z))continue;for(let i=2;i<pts.length;i+=2){let x1=pts[i-2]/1e4-a,y1=(pts[i-1]/1e4-c)*1.25,dx=(pts[i]-pts[i-2])/1e4,dy=(pts[i+1]-pts[i-1])/1e4*1.25;let u=Math.max(0,Math.min(1,-(x1*dx+y1*dy)/(dx*dx+dy*dy||1)));let dist=(x1+u*dx)**2+(y1+u*dy)**2;if(dist<=r*r&&dist<(minDist.get(id)??Infinity))minDist.set(id,dist);if(dist<best){best=dist;hit=id;}}}}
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
 const clock08=setInterval(()=>{if(!document.hidden&&activeRun())draw();},30000);
 const detachSheet=mountRailSheet(canvas.closest('.railFrame'));const ob=new ResizeObserver(draw);ob.observe(canvas);overviewImage.onload=draw;paint();
 return {draw,zoom,fit(b){
  if(searchLeg)setRailSheet(1);
  W=canvas.clientWidth;H=canvas.clientHeight;
  if(!W||!H)return;
  // Fit both termini into the portion of the map free of floating controls.
  const stage=canvas.parentElement;
  const bottomEdge=selector=>{
   const element=stage.querySelector(selector);
   return element.offsetTop+element.offsetHeight;
  };
  const top=Math.min(H*.3,Math.max(bottomEdge('.atlasBar'),bottomEdge('.atlasQuickLayers'))+12);
  const bottom=Math.min(H*.22,H-stage.querySelector('.atlasBottom').offsetTop+12);
  const nominal=Math.min(W/67,H/48);
  const available=Math.min((W-44)/((b[2]-b[0])/10000+.3),(H-top-bottom)/((b[3]-b[1])/8000+.3));
  camera.z=Math.max(1,Math.min(150,available/nominal));
  camera.lon=(b[0]+b[2])/20000;
  camera.lat=(b[1]+b[3])/20000+(top-bottom)/(2*nominal*camera.z*1.25);
 },dispose(){
  stale=true;
  if(overviewImage.onload===draw)overviewImage.onload=null;
  clearInterval(clock08);detachSheet();
  ob.disconnect();
  cancelAnimationFrame(raf);
  buffer.width=buffer.height=0;
 }};
}

