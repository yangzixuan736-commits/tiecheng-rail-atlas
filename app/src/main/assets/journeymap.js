let selectedRun='',selectedStop='',selectedLocalStation='',savedMapOrigin=null,returnToRun=false;
const corridorName=n=>/京沪高铁|京沪高速|京滬高鐵/.test(n);
function runs(){
 const data=window.RAIL_SERVICES||{},all=[...(data.services||[]),...(data.datedServices||[])];
 const day=trip.day||offsetDate(0),current=all.filter(r=>r.date===day);if(current.length)return current;
 const available=[...new Set(all.map(r=>r.date))].sort(),reference=available.filter(d=>d<day).at(-1)||available[0];
 return all.filter(r=>r.date===reference);
}
function searchMapRun08(code){
 if(!code)return;
 const current=runs().find(r=>r.code===code);
 if(current)return current;
 const d=window.RAIL_SERVICES||{},day=trip.day||offsetDate(0);
 return [...(d.services||[]),...(d.datedServices||[])].filter(r=>r.code===code&&r.date<day).sort((a,b)=>b.date.localeCompare(a.date))[0];
}
function activeRun(){return searchMapRun08(selectedRun);}
function runStations(run){const byName=new Map((window.RAIL_SERVICES?.stations||[]).map(s=>[s.name,s]));return run.via.map(n=>byName.get(n)).filter(Boolean);}
function applyRun(code){selectedRun=code;selectedStop='';selectedLocalStation='';updateMapCard();const r=activeRun();if(r?.path?.length){
 const x=r.path.map(p=>p[0]),y=r.path.map(p=>p[1]);mapUI.fit([Math.min(...x)*10000,Math.min(...y)*10000,Math.max(...x)*10000,Math.max(...y)*10000]);}
 updateMapCard();mapUI.draw();}
function showJinghuOnMap(){selectedRun='';selectedStop='';go('atlas');const id=network.names.indexOf('京沪高铁');chooseRail(id>=0?id:network.names.findIndex(corridorName));}
function updateMapCard(level){refreshRailSheet(level);}
function stationInfo(run,s){const stop=run.stops.find(t=>t.name===s);return stop?'停靠　'+[stop.arr&&'到 '+stop.arr,stop.dep&&'发 '+stop.dep].filter(Boolean).join('　'):'通过 · 本车次不办理上下客';}
function sheetDateLabel(run){const day=trip.day||offsetDate(0);return run.date===day?'所选日期 '+day:(run.date<day?'历史时刻参考 ':'其他日期样本 ')+run.date+' · 所选日期 '+day;}
function serviceCard(){const r=activeRun();let content='<div class="runTitle"><strong>京沪高铁</strong><button onclick="clearRail()">取消选择</button></div><div class="runChoices"><span>运行实例</span>'+runs().map(t=>'<button class="'+(t===r?'on':'')+'" onclick="applyRun(\''+t.code+'\')">'+esc(t.code)+'</button>').join('')+'</div>';
 if(!r){
  const sample=runs()[0];
  return content+'<small>'+(sample?esc(sheetDateLabel(sample))+'。选择车次查看经停站。':'暂无车次资料。')+'</small>';
 }
 const stops=r.stops;return content+'<div class="runSummary"><b>'+esc(stops[0].name)+' → '+esc(stops[stops.length-1].name)+'</b><span>'+esc(sheetDateLabel(r))+' · '+stops.length+' 个停站</span></div><div class="runChoices"><span>● 停靠　○ 通过</span><button onclick="openRunSheet()">经停表及来源 ›</button><button onclick="planRun(true)">比较同向车次</button></div>'+(selectedStop?'<small>'+esc(selectedStop)+'　'+esc(stationInfo(r,selectedStop))+'</small>':'');}
function clearRail(){searchLeg=null;nearbyOptions=[];nearbyStation=null;selectedRun='';selectedStop='';selectedLocalStation='';picked=-1;updateMapCard(0);mapUI.draw();}
function openRunSheet(){const r=activeRun();if(!r)return;let d=document.createElement('dialog');d.className='runSheet';d.innerHTML='<div class="row"><h2>'+esc(r.code)+' 经停表</h2><button onclick="this.closest(\'dialog\').close()">关闭</button></div><p class="help">'+esc(sheetDateLabel(r))+' · '+esc(r.source)+'</p>'+r.via.map(n=>{const stop=r.stops.find(s=>s.name===n);return '<div class="stopRow '+(stop?'stopsHere':'')+'"><b>'+(stop?'●':'○')+' '+esc(n)+'</b><span>'+esc(stationInfo(r,n))+'</span></div>';}).join('')+'<p><a href="'+esc(r.url)+'">车次资料 ↗</a></p><p class="footnote"><a href="https://www.openstreetmap.org/relation/356778">京沪高铁轨迹 · OpenStreetMap</a>。图上显示线路走向，站内股道以调度为准。经停资料对应上列日期，当日开行及余票请查 12306。</p><p class="help">代表车型 · 复兴号 CR400AF。车型资料见动车组列车目录；本记录未核实当日担当编组。</p><button class="wide" onclick="openRunModel()">对照车型与实拍</button><button class="wide primary" onclick="planRun()">按此方向规划</button><button class="wide" onclick="planRun(true)">比较同向车次</button>';document.body.appendChild(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();}
function openRunModel(){document.querySelector('dialog[open]')?.close();mapBig=false;document.body.style.overflow='';returnToRun=true;openExhibit('CR400AF');}
function planRun(compare=false){
 const run=activeRun();
 if(!run)return;
 document.querySelector('dialog[open]')?.close();
 const today=offsetDate(0),day=trip.day>=today?trip.day:today;
 trip={from:run.stops[0].name,to:run.stops.at(-1).name,train:'',day,deadline:''};
 if(run.date===day){trip.train=run.code;trip.serviceDate=day;}
 needsParse=false;
 question='';
 invalidateDraft();
 confirmed=compare;
 savedMapOrigin='atlas';
 go('plan');
 if(run.date!==day)msg('车次资料与出行日不同，已仅带入起终点');
 if(compare)document.querySelector('#serviceCompare')?.scrollIntoView({block:'start'});
}
function jumpHub(lon,lat){clearRail();Object.assign(camera,{lon,lat,z:42});mapUI.draw();}
function drawServiceTrack(ctx,layer){const r=activeRun();if(!r||!r.path?.length)return;const path=new Path2D();r.path.forEach(([x,y],i)=>path[i?'lineTo':'moveTo'](x,y));layer(path,'#2b142d',5.8);layer(path,selectionInk,3.2);}
function visibleStations(lo,hi){const rows=[];for(let x=Math.floor(lo[0]);x<=hi[0];x++)for(let y=Math.floor(lo[1]);y<=hi[1];y++)for(const p of railLayers.stations[x+','+y]||[])if(p[1]>=lo[0]&&p[1]<=hi[0]&&p[2]>=lo[1]&&p[2]<=hi[1])rows.push(p);return rows;}
function mapStops(ctx,project,W,H,lo,hi){const r=activeRun(),marked=[],cells=new Map();
 const general=camera.z>=13?visibleStations(lo,hi):[];const calls=r?runStations(r).map(s=>[s.name,s.lon,s.lat]):[];
 const calling=new Set(r?r.stops.map(s=>s.name):[]);
 const ends=new Set(r?[r.stops[0].name,r.stops.at(-1).name]:[]);
 // Check only annotations in adjacent screen cells. Railway passenger
 // stations and the selected station win ties at dense metro interchanges.
 const selected=officialName(selectedLocalStation||selectedStop);
 const priority=([name])=>selected&&officialName(name)===selected?4:ends.has(name)?3:calling.has(name)?2:stationIndex.has(officialName(name))?1:0;
 const high=[],stations=[],other=[];
 for(const p of general){const rank=priority(p);(rank===4?high:rank?stations:other).push([p,false]);}
 const candidates=[...calls.sort((a,b)=>priority(b)-priority(a)).map(p=>[p,true]),...high,...stations,...other];
 function occupied(rect,store=false,labelsOnly=false){
   for(let i=Math.floor(rect[0]/32);i<=Math.floor(rect[2]/32);i++)for(let j=Math.floor(rect[1]/32);j<=Math.floor(rect[3]/32);j++){
     const key=i*65536+j;let bucket=cells.get(key);
     if(store){if(!bucket){bucket=[];cells.set(key,bucket);}bucket.push(rect);}
     else if(bucket?.some(b=>(!labelsOnly||b[4])&&rect[0]<b[2]&&rect[2]>b[0]&&rect[1]<b[3]&&rect[3]>b[1]))return true;
   }
   return false;
 }
 for(const [[name,lon,lat],special] of candidates){const [x,y]=project(lon,lat);if(x<-6||x>W+6||y<-6||y>H+6)continue;
 const stop=calling.has(name),focus=special?name===selectedStop:officialName(name)===selected;
 const pad=(camera.z<25?22:camera.z<65?16:camera.z<180?11:7)-4;
 if(!special&&occupied([x-pad,y-pad,x+pad,y+pad]))continue;
 const radius=focus?6:special?(stop?4.4:3):2.8;
 ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);
 ctx.fillStyle=focus?'#fff':special&&stop?selectionInk:'#071729';ctx.fill();
 ctx.strokeStyle=special&&!stop?selectionInk:'#d9f6ff';ctx.lineWidth=1.5;ctx.stroke();
 marked.push({name,x,y,special,stop,focus});
 occupied([x-4,y-4,x+4,y+4],true);
 }
 // Give endpoints first choice, then use either side of the remaining stops.
 for(const {name,x,y,special,stop,focus} of marked){
 if(!focus&&special&&!stop&&camera.z<10)continue;
 const width=ctx.measureText(name).width;
 const positions=[[x+8,y],[x-width-8,y]];
 if(special&&stop)positions.push([x-width/2,y-14],[x-width/2,y+14]);
 for(const [tx,ty] of positions){
  const rect=[tx-2,ty-7,tx+width+2,ty+7,true];
  if(rect[0]<1||rect[2]>W-1||rect[1]<1||rect[3]>H-1)continue;
  if(occupied(rect,false,focus||ends.has(name)))continue;
  occupied(rect,true);
  ctx.lineWidth=3;ctx.strokeStyle='#05101f';ctx.strokeText(name,tx,ty);
  ctx.fillStyle=special?'#ffd8e2':'#ecf8ff';ctx.fillText(name,tx,ty);
  break;
 }
 }
 return marked;
}

