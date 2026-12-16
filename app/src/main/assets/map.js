const camera={lon:104,lat:35.5,z:1,bearing:0,tilt:0},tileCache=new Map(),overviewImage=new Image();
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
 const key=mask+railInk[1]+railInk[2];
 if(key===overviewMask)return nightOverview;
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
 overviewMask=key;
 return nightOverview;
}
const places=[['北京',116.4,39.9],['上海',121.47,31.23],['广州',113.27,23.13],['武汉',114.3,30.59],['西安',108.94,34.34],['成都',104.07,30.67],['乌鲁木齐',87.62,43.83],['拉萨',91.13,29.65],['哈尔滨',126.63,45.75],['昆明',102.71,25.04],['兰州',103.83,36.06],['台北',121.52,25.05],['香港',114.17,22.3],['澳门',113.55,22.2],['海口',110.32,20.04],['沈阳',123.43,41.8],['长沙',112.98,28.2],['重庆',106.55,29.56],['郑州',113.62,34.75],['南宁',108.37,22.82],['杭州',120.16,30.25],['南京',118.8,32.06],['福州',119.3,26.07],['南昌',115.86,28.68],['西宁',101.78,36.62],['银川',106.23,38.49],['太原',112.55,37.87],['贵阳',106.63,26.65],['合肥',117.23,31.82],['济南',117,36.65],['呼和浩特',111.75,40.84],['天津',117.2,39.12],['石家庄',114.5,38.04],['长春',125.32,43.82]];
let mapUI=null,picked=-1,railTerm='',mapBig=false;
const fastName=s=>/高铁|高速|客专|客运专线/.test(s);
// Quantized tile bounds sometimes cross integer grid edges. Bucket the true
// bounds, then test each candidate exactly. Ordering stays stable on overlaps.
const tileIndex11=(()=>{
 let grid;
 function inside(b,t){return !(t[2]>b[2]||t[4]<b[0]||t[3]>b[3]||t[5]<b[1]);}
 function cells(x0,y0,x1,y1,visit){
   for(let x=Math.floor(x0/10000);x<=Math.floor(x1/10000);x++)
     for(let y=Math.floor(y0/10000);y<=Math.floor(y1/10000);y++)visit(x*128+y);
 }
 function find(b){
   const tiles=network.tiles;
   if(!grid){
     grid=new Map();
     tiles.forEach((t,i)=>cells(t[2],t[3],t[4],t[5],id=>{
       if(!grid.has(id))grid.set(id,[]);grid.get(id).push(i);
     }));
   }
   if((b[2]-b[0])*(b[3]-b[1])>4e10)return tiles.filter(t=>inside(b,t));
   const hit=new Set();
   cells(...b,id=>{for(const i of grid.get(id)||[])if(inside(b,tiles[i]))hit.add(i);});
   return [...hit].sort((a,b)=>a-b).map(i=>tiles[i]);
 }
 return {find,inside};
})();
function ecoMap11(){return document.body?.classList?.contains('eco11')||false;}
// At regional scales create just three compound paths per tile. Do not
// allocate station tracks or thousands of point arrays while panning. Exact
// polylines for tapping and selected line highlighting are decoded lazily.
function readTile11(t,exact=false,yards=false,coarse=false,highlight=-1){
 const s=atob(t[6]);let pos=0;
 function num(){let n=0,k=1,b;do{b=s.charCodeAt(pos++);n+=(b&127)*k;k*=128;}while(b&128);return n;}
 const signed=()=>{const n=num();return n%2?-(n+1)/2:n/2;},groups=new Map(),paths=[];
 while(pos<s.length){
   const id=num(),n=num(),kind=railLayers.kinds[id];
   if(highlight>=0?id!==highlight:!exact&&(!kind||!yards&&kind===4)){
     let remaining=n*2;
     while(remaining&&pos<s.length)if(s.charCodeAt(pos++)<128)remaining--;
     continue;
   }
   const key=exact||highlight>=0?id:kind;
   let shape=groups.get(key);
   if(!shape){shape=new Path2D();groups.set(key,shape);}
   let x=t[0]*10000,y=t[1]*10000,px,py;
   const points=exact?new Int32Array(n*2):null;
   for(let i=0;i<n;i++){
     x+=signed();y+=signed();
     if(exact){points[2*i]=x;points[2*i+1]=y;}
     // Regional only: merge vertices within roughly half a CSS pixel.
     // Preserve segment endpoints and full precision for hit tests.
     if(coarse&&i>0&&i<n-1&&Math.abs(x-px)<30&&Math.abs(y-py)<30)continue;
     px=x;py=y;
     if(!i)shape.moveTo(x/10000,y/10000);else shape.lineTo(x/10000,y/10000);
   }
   if(exact)paths.push([id,points]);
 }
 return {groups,paths};
}
const previewCache11=new Map(),regionCache11=new Map();
function chunk(t){
 let out=tileCache.get(t);
 if(out)tileCache.delete(t);else out=readTile11(t,true);
 tileCache.set(t,out);
 const limit=ecoMap11()?12:36;
 while(tileCache.size>limit)tileCache.delete(tileCache.keys().next().value);
 return out;
}
function visiblePaths11(t,yards,eco,scale){
 const coarse=scale<=140&&!yards,cache=coarse?regionCache11:previewCache11;
 let out=cache.get(t);
 if(out)cache.delete(t);
 if(!out||yards&&!out.yards)out={groups:readTile11(t,false,yards,coarse).groups,yards};
 cache.set(t,out);
 const limit=coarse?(eco?132:192):(eco?24:52);
 while(cache.size>limit)cache.delete(cache.keys().next().value);
 return out.groups;
}
function matches(q){const norm=s=>s.replace(/高速铁路/g,'高铁').replace(/铁路|线$/g,'');return network.names.map((n,i)=>[n,i]).filter(([n,i])=>i&&(!q||n.includes(q)||norm(q)&&norm(n).includes(norm(q)))).sort((a,b)=>a[0].length-b[0].length||a[0].localeCompare(b[0],'zh'));}
function results(){return (typeof map15==='object'?map15.search(railTerm):'')+groupedSearch();}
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
function mapHome(){searchLeg=null;nearbyOptions=[];nearbyStation=null;selectedRun='';selectedStop='';selectedLocalStation='';Object.assign(camera,{lon:104,lat:35.5,z:1,bearing:0,tilt:0});picked=-1;updateMapCard(0);mapUI.draw();}
function mountMap(canvas){
 const screen=canvas.getContext('2d'),buffer=document.createElement('canvas'),ptr=new Map();let ctx=screen,base=null;let W,H,scale,raf,stale=false,start=null,moved=false,stationsOnScreen=[];
 const stage=canvas.parentElement;
 const extra=typeof map15==='object'?map15.mount(canvas):null;
 let C=1,S=0,F=1;
 function orient(){
  const a=camera.bearing*Math.PI/180;C=Math.cos(a);S=Math.sin(a);F=Math.cos(camera.tilt*Math.PI/180);
 }
 const project=(x,y)=>{const u=(x-camera.lon)*scale,v=(camera.lat-y)*scale*1.25;return [W/2+C*u-S*v,H/2+F*(S*u+C*v)];};
 const vector=(x,y)=>[(C*x+S*y/F)/scale,(S*x-C*y/F)/(scale*1.25)];
 const world=(x,y)=>{const [u,v]=vector(x-W/2,y-H/2);return [camera.lon+u,camera.lat+v];};
 function corners(pad){
   const [x,y]=world(-pad,-pad),[a,b]=world(-pad,H+pad);
   const u=Math.max(Math.abs(x-camera.lon),Math.abs(a-camera.lon)),v=Math.max(Math.abs(y-camera.lat),Math.abs(b-camera.lat));
   return [[camera.lon-u,camera.lat-v],[camera.lon+u,camera.lat+v]];
 }
 function matrix(pad){ctx.translate(W/2+pad,H/2+pad);ctx.scale(1,F);ctx.rotate(camera.bearing*Math.PI/180);ctx.scale(scale,-scale*1.25);ctx.translate(-camera.lon,-camera.lat);}
 let selectedId=-1;const highlight=new Map();
 let settle=0,gesturing=false,wheel=false;
 function interacting(){
  gesturing=true;clearTimeout(settle);settle=setTimeout(()=>{gesturing=false;draw();},115);
 }
 const outline=new Path2D();for(const ring of network.borders){for(let i=0;i<ring.length;i++)outline[i?'lineTo':'moveTo'](...ring[i]);outline.closePath();}
 function layer(p,color,width,dash=[]){ctx.setLineDash(dash.map(n=>n/scale));ctx.strokeStyle=color;ctx.lineWidth=width/scale;ctx.stroke(p);ctx.setLineDash([]);}
 function paint(){
  raf=0;
  if(stale||!canvas.isConnected||document.hidden)return;W=canvas.clientWidth;H=canvas.clientHeight;if(!W||!H)return;
  const eco=ecoMap11(),pad=eco?54:78;
  // Budget both the visible canvas and its panning overdraw on tablets.
  const d=Math.min(window.devicePixelRatio||1,eco?1.25:2,Math.sqrt((eco?3000000:6900000)/(W*H+(W+2*pad)*(H+2*pad))));
  if(canvas.width!==Math.round(W*d)||canvas.height!==Math.round(H*d)){canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);}
  scale=Math.min(W/67,H/48)*camera.z;orient();
  const [lo,hi]=corners(0),b=[lo[0]*1e4,lo[1]*1e4,hi[0]*1e4,hi[1]*1e4];
  const ready=Boolean(overviewImage.naturalWidth);
  const cfg=typeof atlas12==='object'?atlas12.config:{labels:true,alpha:90,background:'navy'};
  const background=extra?.stars?.()?'night':cfg.background;
  const satellite=camera.z>=8?null:background==='night'&&typeof maps13==='object'?maps13.image(draw):background==='sat'?atlas12.satellite(draw):null;
  const day=extra?.daylight();
  const visibility=railKinds.slice(1).map(name=>Number(mapLayers[name])).join('')+railInk.join('')+background+cfg.alpha+Boolean(satellite)+day+eco;
  let [dx,dy]=base?project(base.lon,base.lat):[W/2,H/2];dx-=W/2;dy-=H/2;
  const factor=scale/(base?.scale||scale);
  const aligned=base&&base.tilt===camera.tilt&&base.bearing===camera.bearing;
  // During pinch/wheel gestures reuse the previous raster only while it
  // covers the viewport. A final frame always redraws the exact zoom tier.
  const reuse=gesturing&&aligned&&base.ready===ready&&base.W===W&&base.H===H&&base.d===d&&base.visibility===visibility&&
    factor>=.86&&factor<=2.6&&Math.abs(dx)+W/2+1<(W/2+pad)*factor&&Math.abs(dy)+H/2+1<(H/2+pad)*factor;
  if(!reuse&&(!aligned||base.draft&&!gesturing||base.visibility!==visibility||base.scale!==scale||base.W!==W||base.H!==H||base.d!==d||base.ready!==ready||Math.abs(dx)>pad-2||Math.abs(dy)>pad-2)){
   base={lon:camera.lon,lat:camera.lat,bearing:camera.bearing,tilt:camera.tilt,scale,W,H,d,ready,visibility,draft:gesturing};dx=dy=0;
   const bw=Math.ceil((W+2*pad)*d),bh=Math.ceil((H+2*pad)*d);
   if(buffer.width!==bw||buffer.height!==bh){buffer.width=bw;buffer.height=bh;}
   ctx=buffer.getContext('2d');ctx.save();ctx.setTransform(d,0,0,d,0,0);
   const sea=ctx.createRadialGradient(W/2+pad,H/2+pad,0,W/2+pad,H/2+pad,Math.max(W,H)*.72);
   sea.addColorStop(0,background==='night'?'#0b1730':day?'#245f79':'#102d48');sea.addColorStop(1,background==='night'?'#040913':day?'#102f4b':'#060f21');
   ctx.fillStyle=background==='ink'?'#020507':sea;ctx.fillRect(0,0,W+2*pad,H+2*pad);
   if(background==='night'&&!gesturing&&!eco&&camera.z<8){
    // Deterministic, drawn into the cached layer rather than the animation loop.
    for(let i=1;i<=180;i++){
      const x=(i*367.17)%(W+2*pad),y=(i*i*17.312)%(H+2*pad);
      ctx.fillStyle=i%5?'#659df066':'#b4eeffa3';ctx.fillRect(x,y,i%5?1:1.6,1.3);
    }
   }
   matrix(pad);
   ctx.fillStyle=background==='ink'?'#0c1619':day?'#29677b':'#123653';ctx.fill(outline,'evenodd');
   if(satellite){
    ctx.save();ctx.translate(69,56);ctx.scale(1,-1);
    ctx.globalAlpha=.84;ctx.drawImage(satellite,0,0,70,44);ctx.restore();
    ctx.save();
    // Blend both sides of the image edge into the same margin.
    const edge=background==='night'?'#071126':'#061122';
    for(const [start,end] of [[9,15],[53,59]]){
     const fade=ctx.createLinearGradient(0,start,0,end);
     fade.addColorStop(0,edge+'00');fade.addColorStop(.5,edge);fade.addColorStop(1,edge+'00');
     ctx.fillStyle=fade;ctx.fillRect(69,start,70,end-start);
    }
    ctx.restore();
   }
   layer(outline,satellite?'#c4d6bd77':'#3d6483',.68);
   const [left,right]=corners(pad);
   const step=10*2**Math.floor(Math.log2(8/scale)),grid=new Path2D();
   for(let x=Math.ceil(left[0]/step)*step;x<=right[0];x+=step){
    grid.moveTo(x,left[1]);grid.lineTo(x,right[1]);
   }
   for(let y=Math.ceil(left[1]/step)*step;y<=right[1];y+=step){
    grid.moveTo(left[0],y);grid.lineTo(right[0],y);
   }
   if(!gesturing&&!satellite)layer(grid,'#5593ba30',.65);
   ctx.globalAlpha=cfg.alpha/100;
   const draft=gesturing&&camera.z<25&&ready;
   if((camera.z<8||draft)&&ready){
    const image=overviewForLayers();
    if(image){
     ctx.save();ctx.translate(70,56);ctx.scale(1/30,-1/37.5);
     ctx.imageSmoothingQuality=gesturing?'low':'high';
     if((camera.z<2.5||background==='night')&&!eco&&!gesturing){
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
   if(camera.z>=8&&!draft&&[1,2,3,4].some(k=>railVisible(k,camera.z)&&(!gesturing||k<4))){
    const area=[left[0]*1e4,left[1]*1e4,right[0]*1e4,right[1]*1e4];
    for(const t of tileIndex11.find(area)){
     for(const [k,path] of visiblePaths11(t,!gesturing&&camera.z>=65&&mapLayers.sidings,eco,gesturing?100:scale)){
      if(!railVisible(k,camera.z)||gesturing&&k===4)continue;
      if(k<3&&!eco&&!gesturing&&scale>90)layer(path,railInk[k]+'25',4.2);
      layer(path,railInk[k],k===4?.85:k===3?1.15:1.8,k===3?[5,3]:k===4?[1.8,1.8]:[]);
     }
    }
   }
   ctx.restore();
  }
  ctx=screen;ctx.setTransform(d,0,0,d,0,0);const r=scale/base.scale;
  ctx.drawImage(buffer,W/2+dx-(W/2+pad)*r,H/2+dy-(H/2+pad)*r,buffer.width/d*r,buffer.height/d*r);
  const focus=picked>0||activeRun()||searchLeg?.path?.length;
  if(focus||extra?.speed()){ctx.fillStyle=focus?'#020b2087':'#020b20a3';ctx.fillRect(0,0,W,H);}
  ctx.save();matrix(0);
  extra?.paint(layer,gesturing);
  if(!gesturing){ctx.save();ctx.setTransform(d,0,0,d,0,0);metroOverlay08(ctx,project,lo,hi,W,H);ctx.restore();}
  const selection=picked>0?network.bounds[picked]:null;
  // Keep the footprint visible as an outer band when the selected trip follows the same rails.
  const overlap=selection||activeRun()||searchLeg;
  if(mapLayers.footprints&&(!gesturing||!mapLayers.highSpeed&&!mapLayers.trunks))drawFootprints(ctx,(path,color,width,dash)=>layer(path,color==='#82529b'?'#c39afe':'#1b1c40',width+(overlap?5:0),dash));
  if(!gesturing&&!eco&&(selection||activeRun()||searchLeg)&&typeof preferences09==='object'&&preferences09.glow&&!preferences09.oled){
    ctx.shadowBlur=8*d;ctx.shadowColor=selection?'#ff578e':'#35dbff';
  }
  if(selectedId!==picked){highlight.clear();selectedId=picked;}
  if(selection&&!activeRun()){
   const query=[Math.max(b[0],selection[0]),Math.max(b[1],selection[1]),Math.min(b[2],selection[2]),Math.min(b[3],selection[3])];
   if(query[0]<=query[2]&&query[1]<=query[3])for(const t of tileIndex11.find(query)){
    if(!highlight.has(t))highlight.set(t,(tileCache.get(t)?.groups||readTile11(t,false,false,false,picked).groups).get(picked)||null);
    const path=highlight.get(t);if(path){layer(path,'#491935',6.8);layer(path,selectionInk,3.4);}
   }
  }
  drawServiceTrack(ctx,layer);drawSearchLeg(ctx,layer);
  ctx.restore();const taken=[];ctx.font='600 11px system-ui';ctx.textBaseline='middle';
  for(const [name,x,y] of (gesturing||!cfg.labels||camera.z>=13||activeRun()||searchLeg?[]:places)){
   const [a,c]=project(x,y);if(a<0||a>W||c<0||c>H)continue;
   const len=ctx.measureText(name).width,labelX=a+len+7<W?a+5:a-len-5;
   const rect=[labelX-2,c-7,labelX+len+2,c+7];
   if(taken.some(r=>rect[0]<r[2]+4&&r[0]<rect[2]+4&&rect[1]<r[3]+4&&r[1]<rect[3]+4))continue;
   taken.push(rect);
   ctx.fillStyle='#ecf8ff';ctx.beginPath();ctx.arc(a,c,2.3,0,7);ctx.fill();
   ctx.strokeStyle='#061327';ctx.lineWidth=3;ctx.strokeText(name,labelX,c);ctx.fillText(name,labelX,c);
  }
  stationsOnScreen=!gesturing&&mapLayers.stations&&(cfg.labels||activeRun())?mapStops(ctx,project,W,H,lo,hi):[];
  if(!gesturing){legMarks(ctx,project);trainMarker08(ctx,project);}
  extra?.display({ctx,project,W,H,d,scale,gesturing,lo,hi});
  const credit=document.querySelector('#creditSat12');
  const source=satellite?(background==='night'?'NASA · Black Marble':'NASA · Blue Marble'):['sat','night'].includes(background)&&camera.z>=8?'已切换矢量细节':'';
  if(credit&&credit.textContent!==source)credit.textContent=source;
  const tier=document.querySelector('#mapLevel');
  const level=camera.z<8?'全国':camera.z<13?'区域':camera.z<65?'城市':'站场';
  if(tier&&tier.textContent!==level)tier.textContent=level;
  const ruler=document.querySelector('#railScale');
  if(ruler){
   const info=mapScaleInfo(scale,camera.lat);
   ruler.style.width=info.width+'px';if(ruler.textContent!==info.label)ruler.textContent=info.label;
  }

 }
 function draw(){if(!raf&&!stale&&!document.hidden)raf=requestAnimationFrame(paint);}
 function zoom(n,x=W/2,y=H/2,turn=0,tilt=0){
  if(ptr.size>=2||wheel){
   interacting();
  }
  const a=world(x,y);
  camera.bearing=(camera.bearing+turn+540)%360-180;camera.tilt=Math.max(0,Math.min(55,camera.tilt+tilt));orient();
  camera.z=Math.min(1400,Math.max(1,camera.z*n));
  scale=Math.min(W/67,H/48)*camera.z;
  const b=world(x,y);
  camera.lon=Math.max(69,Math.min(139,camera.lon+a[0]-b[0]));
  camera.lat=Math.max(12,Math.min(56,camera.lat+a[1]-b[1]));
  draw();
 }
 function pick(x,y){
  if(extra?.exitFocus?.())return;
  const near=(mapLayers.stations?stationsOnScreen:[]).map(m=>[Math.hypot(m.x-x,m.y-y),m]).filter(([d])=>d<10).sort((a,b)=>a[0]-b[0]);if(near.length&&near[0][1].special){selectedStop=near[0][1].name;nearbyOptions=[];nearbyStation=null;updateMapCard();draw();return;}
  if(extra?.hit(x,y))return;
  searchLeg=null;const minDist=new Map();
  const [a,c]=world(x,y),r=11/scale/F,b=[(a-r)*1e4,(c-r)*1e4,(a+r)*1e4,(c+r)*1e4];let best=121,hit=-1;
  for(const t of tileIndex11.find(b)){for(const [id,pts] of chunk(t).paths){
   if(!railVisible(railLayers.kinds[id],camera.z))continue;
   for(let i=2;i<pts.length;i+=2){
    if(Math.min(pts[i-2],pts[i])>b[2]||Math.max(pts[i-2],pts[i])<b[0]||Math.min(pts[i-1],pts[i+1])>b[3]||Math.max(pts[i-1],pts[i+1])<b[1])continue;
    const [u,v]=project(pts[i-2]/1e4,pts[i-1]/1e4),[w,h]=project(pts[i]/1e4,pts[i+1]/1e4);
    const dx=w-u,dy=h-v,k=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)));
    const dist=(u+k*dx-x)**2+(v+k*dy-y)**2;
    if(dist<=121&&dist<(minDist.get(id)??Infinity))minDist.set(id,dist);
    if(dist<best){best=dist;hit=id;}
   }
  }}
  nearbyOptions=[...minDist].filter(([id])=>id>0).sort((v,u)=>v[1]-u[1]).slice(0,3).map(([id])=>id);
  nearbyStation=near.length?near[0][1]:null;
  if(nearbyOptions.length>=2 || nearbyOptions.length&&nearbyStation){updateMapCard();draw();return;}
  nearbyOptions=[];if(nearbyStation){chooseTappedStation();return;}
  selectedRun='';selectedStop='';selectedLocalStation='';picked=hit;updateMapCard(hit<0?0:1);if(hit<0)msg('此处未命中轨道，可放大后再点选');draw();}
 function point(e){let r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);const p=point(e);ptr.set(e.pointerId,p);if(ptr.size===1){start=p;moved=false;}else moved=true;};
 canvas.onpointermove=e=>{if(!ptr.has(e.pointerId))return;const p=point(e),old=ptr.get(e.pointerId);ptr.set(e.pointerId,p);
  if(ptr.size===2){const other=[...ptr].find(([k])=>k!==e.pointerId)[1];
   const angle=a=>Math.atan2(a[1]-other[1],a[0]-other[0]),delta=angle(p)-angle(old);
   const turn=Math.atan2(Math.sin(delta),Math.cos(delta))*180/Math.PI;
   const dist=a=>Math.hypot(a[0]-other[0],a[1]-other[1]);
   if(dist(old)>10&&dist(p)>10)zoom(dist(p)/dist(old),(other[0]+p[0])/2,(other[1]+p[1])/2,turn,(old[1]-p[1])*.19);
  }
  else if(ptr.size===1){if(Math.hypot(p[0]-start[0],p[1]-start[1])>3)moved=true;if(moved)interacting();const [u,v]=vector(p[0]-old[0],p[1]-old[1]);camera.lon=Math.max(69,Math.min(139,camera.lon-u));camera.lat=Math.max(12,Math.min(56,camera.lat-v));draw();}};
 canvas.onpointerup=e=>{ptr.delete(e.pointerId);if(!moved)pick(...point(e));};canvas.onpointercancel=e=>ptr.delete(e.pointerId);
 canvas.onwheel=e=>{e.preventDefault();wheel=true;zoom(e.deltaY<0?1.4:1/1.4,...point(e));wheel=false;};
 const clock08=setInterval(()=>{if(!document.hidden&&activeRun())draw();},30000);
 function release(){
   if(document.hidden||stale){
     cancelAnimationFrame(raf);raf=0;clearTimeout(settle);gesturing=false;
     tileCache.clear();previewCache11.clear();regionCache11.clear();highlight.clear();
     buffer.width=buffer.height=0;base=null;
     nightOverview=null;overviewMask=null;
   }else draw();
 }
 document.addEventListener('visibilitychange',release);
 const detachSheet=mountRailSheet(canvas.closest('.railFrame'));const ob=new ResizeObserver(draw);ob.observe(canvas);overviewImage.onload=draw;paint();
 return {draw,zoom,fit(b){
  camera.bearing=0;camera.tilt=0;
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
  stale=true;extra?.dispose();document.removeEventListener('visibilitychange',release);release();
  if(overviewImage.onload===draw)overviewImage.onload=null;
  clearTimeout(settle);clearInterval(clock08);detachSheet();
  ob.disconnect();
  cancelAnimationFrame(raf);
  buffer.width=buffer.height=0;
 }};
}

