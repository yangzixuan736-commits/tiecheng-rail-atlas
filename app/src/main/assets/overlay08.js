// A timetable interpolation marker, not a device or train location.
function positionAt08(stops,minute){
  if(stops.length<2||minute<serviceMinutes(stops[0].dep)||minute>=serviceMinutes(stops.at(-1).arr))return null;
  for(let i=1;i<stops.length;i++){
    const a=stops[i-1],b=stops[i],dep=serviceMinutes(a.dep),arr=serviceMinutes(b.arr);
    if(minute>=arr)continue;
    const points=footprintSegment(a.name,b.name);
    if(!points.length)return null;
    const distance=[0];
    for(let j=1;j<points.length;j++)distance.push(distance[j-1]+metroDistance(...points[j-1],...points[j]));
    const target=distance.at(-1)*Math.max(0,(minute-dep)/(arr-dep));
    const j=Math.max(1,distance.findIndex(k=>k>=target)),q=(target-distance[j-1])/Math.max(1,distance[j]-distance[j-1]);
    return {point:points[j].map((p,k)=>points[j-1][k]+(p-points[j-1][k])*q),
      label:minute<dep?'计划停靠 '+a.name:a.name+' → '+b.name};
  }
  return null;
}
function localMinute08(){
  const now=railCalendar();return now.getUTCHours()*60+now.getUTCMinutes()+now.getUTCSeconds()/60;
}
function openTrainPosition08(id){
  const t=record.find(v=>v.id===id);if(!t)return;
  const card=daybookDefaults(t),stops=legStops08(t,card);
  const d=toolDialog08('列车位置估算',`<h3>${esc(t.train)}　${esc(t.from)} → ${esc(t.to)}</h3>
    <p class="help">${esc(t.day)} · 北京时间 · 未获取 GPS 或列车实时信息。</p>
    <div id="positionInfo08"></div>`,'position08');
  const box=d.querySelector('#positionInfo08');
  function update(){
    const route=stops.length>1?footprintSegment(stops[0].name,stops.at(-1).name):[];
    const pos=route.length>1&&t.day===offsetDate(0)&&positionAt08(stops,localMinute08());
    const state=journeyStatus(t,card,journeyMinute());
    if(!pos){
      box.innerHTML=journeyClock(t,card)+'<p class="help">'+(!stops.length?'缺少与本卡一致的当日经停表，无法估算列车坐标。':state.phase==='finished'?'计划已到达。':state.phase==='travel'?'该区段没有可核对的线路轨迹，仅展示计划进度。':'在计划行驶时段显示位置。')+'</p>';
      return;
    }
    const xs=route.map(p=>p[0]),ys=route.map(p=>p[1]);
    const left=Math.min(...xs),top=Math.max(...ys),width=Math.max(...xs)-left,height=top-Math.min(...ys);
    const k=Math.min(254/(width||.001),186/(height||.001)/1.2);
    const proj=([x,y])=>[+(150+(x-left-width/2)*k).toFixed(1),+(115+(top-y-height/2)*k*1.2).toFixed(1)];
    const [x,y]=proj(pos.point);
    box.innerHTML=`<div class="plot08"><svg viewBox="0 0 300 230" role="img" aria-label="行程区间估算位置">
      <polyline points="${route.map(proj).join(' ')}" stroke="#4dc9ff" stroke-width="3" fill="none"/>
      ${stops.map(s=>{const p=window.RAIL_SERVICES.stations.find(v=>v.name===s.name);if(!p)return '';
        const [u,v]=proj([p.lon,p.lat]);return `<circle cx="${u}" cy="${v}" r="3.5" fill="#e1faff"/>`;}).join('')}
      <circle cx="${x}" cy="${y}" r="13" fill="#ffc56155"/>
      <circle cx="${x}" cy="${y}" r="6" fill="#ffca58" stroke="#fff" stroke-width="2"/></svg>
      <b>按时刻估算 · ${esc(pos.label)}</b></div>
      ${journeyClock(t,card)}<p class="help">按本站至下一站的计划历时和沿线距离等比例推算，未计入晚点和变速。请留意车内广播。</p>`;
  }
  update();const timer=setInterval(update,15000);d.addEventListener('close',()=>clearInterval(timer),{once:true});
}
function trainMarker08(ctx,project){
  const run=activeRun();
  if(!run||run.date!==offsetDate(0))return;
  const position=positionAt08(run.stops,localMinute08());if(!position)return;
  const [x,y]=project(...position.point);
  ctx.save();ctx.fillStyle='#ffc14e';ctx.strokeStyle='#091933';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(x,y,6,0,2*Math.PI);ctx.fill();ctx.stroke();
  ctx.font='bold 11px system-ui';ctx.textBaseline='middle';ctx.lineWidth=4;
  ctx.strokeText('时刻估算',x+9,y);ctx.fillText('时刻估算',x+9,y);ctx.restore();
}
let metroGeometry08;
function geometry08(){
  if(metroGeometry08)return metroGeometry08;
  const lines=[],seen=new Set();
  for(const city of metroCatalog())for(const l of city.lines){
    const stops=l.stops.filter(t=>Number.isFinite(t[1])&&Number.isFinite(t[2]));
    if(stops.length<2)continue;
    const id=stops.map(s=>s[1]+','+s[2]).join(' ');
    if(seen.has(id))continue;seen.add(id);
    const points=stops.map(([name,x,y])=>{
      const [a,b]=metroOrigin([name,'','',x,y],city);
      return [2*x-a,2*y-b,name];
    });
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    lines.push({points,loop:l.loop,color:lineTint(l),x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)});
  }
  return metroGeometry08=lines;
}
function metroOverlay08(ctx,project,lo,hi,W,H){
  if(!mapLayers.metro||camera.z<38)return;
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.font='10px system-ui';ctx.textBaseline='middle';
  const labels=[];
  for(const l of geometry08()){
    if(lo[0]>l.x1||hi[0]<l.x0||lo[1]>l.y1||hi[1]<l.y0)continue;
    ctx.beginPath();ctx.lineWidth=camera.z>=130?2:1.25;ctx.strokeStyle=l.color;ctx.globalAlpha=.82;
    for(const [x,y] of l.points)ctx.lineTo(...project(x,y));
    if(l.loop)ctx.closePath();ctx.stroke();
    if(camera.z<100)continue;
    for(const [x,y,name] of l.points){
      const [u,v]=project(x,y);if(u<0||v<0||u>W||v>H)continue;
      ctx.beginPath();ctx.arc(u,v,2.9,0,Math.PI*2);ctx.fillStyle='#081b31';ctx.fill();ctx.stroke();
      if(camera.z>=280&&labels.every(([a,b])=>Math.abs(a-u)>86||Math.abs(b-v)>17)){
        ctx.fillStyle='#ddf5ff';ctx.fillText(name,u+6,v-6);labels.push([u,v]);
      }
    }
  }
  ctx.restore();
}
