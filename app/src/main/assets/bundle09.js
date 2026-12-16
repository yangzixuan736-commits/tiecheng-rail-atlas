// Standalone journey sheets are deliberately script-free; only include the requested fields.
function bundleRoute09(t,card){
 const stops=legStops08(t,card);
 const route=stops.length?stops:[{name:t.from,dep:card.dep},{name:t.to,arr:card.arr}];
 const known=scenicStops09(t).items.length>0;
 let coords=known?footprintSegment(t.from,t.to):[];
 if(!coords.length)coords=route.map(s=>stationBook[stationIndex.get(officialName(s.name))]?.slice(3,5)).filter(p=>p?.length===2&&p.every(Number.isFinite));
 let map='';
 if(coords.length>1){
  const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]),left=Math.min(...xs),top=Math.max(...ys);
  const w=Math.max(...xs)-left,h=top-Math.min(...ys),k=Math.min(310/(w||1),160/((h||1)*1.2));
  const xy=([x,y])=>[Math.round(180+(x-left-w/2)*k),Math.round(103+(top-y-h/2)*k*1.2)];
  const points=coords.filter((_,i)=>!i||i===coords.length-1||i%Math.ceil(coords.length/950)===0).map(xy);
  map=`<svg viewBox="0 0 360 210" role="img" aria-label="区段示意"><polyline points="${points.join(' ')}" fill="none" stroke="#59e5ff" stroke-width="3" ${known?'':'stroke-dasharray="5 5"'}/>
  ${[points[0],points.at(-1)].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="5" fill="${i?'#ffd490':'#6cefff'}"/><text x="${x>180?x-10:x+10}" y="${y+4}" fill="#fff" text-anchor="${x>180?'end':'start'}" font-size="12">${esc(i?t.to:t.from)}</text>`).join('')}</svg>
  <small>${known?'京沪轨迹示意 · © OpenStreetMap 贡献者':'车站连线示意 · 非实际轨迹'}</small>`;
 }
 return map+`<details open><summary>${stops.length?'当日经停时刻':'乘车卡记录 · 缺少经停表'}</summary>
 ${route.map(p=>`<p><b>${esc(p.name)}</b>　${p.arr?esc(p.arr)+' 到':''}　${p.dep?esc(p.dep)+' 开':''}</p>`).join('')}</details>`;
}
function bundleHub09(name){
 const state=interchangeState(name),near=stationNearby(state),buses=window.BUS_DATA?.byStation?.[state.name];
 const valid=Array.isArray(buses)?buses:[];
 return `<h3>车站周边</h3><p>${near.map(n=>'地铁 '+esc(n.name)+' · '+esc([...n.lines].join(' / '))).join('<br>')||'附近地铁资料缺失'}</p>
  <details><summary>附近公交 · ${valid.length} 处</summary>${valid.map(v=>`<p>${esc(v.name)} · 直线约 ${esc(v.metres)} 米<br>${esc(v.routes.join('、')||'未收录线路号')}</p>`).join('')}</details>`;
}
function bundleMetro09(city){
 return `<details><summary>${esc(city.name)}城轨 · ${city.lines.length} 条线路记录</summary>
 ${metroDiagram(city,{line:-1})}
 ${city.lines.map(l=>`<details><summary>${esc(l.name)}</summary><p>${esc(l.stops.map(x=>x[0]).join(' → '))}</p></details>`).join('')}</details>`;
}
function bundleDoc09(legs,stations,images,seats){
 const cities=new Set(stations.map(x=>interchangeState(x).cityIndex).filter(i=>i>=0));
 const metro=window.METRO_DATA,bus=window.BUS_DATA;
 const cards=legs.map(t=>{
  const c=daybookDefaults(t);
  return `<section><b>${esc(t.day)}　${esc(t.train||'待填车次')}</b>
   <h1>${esc(t.from)} → ${esc(t.to)}</h1>
   <h2>${esc(c.dep||'—')} 发　${c.arrDay&&c.arrDay!==t.day?esc(c.arrDay.slice(5))+' ':''}${esc(c.arr||'—')} 到</h2>
   ${seats?'<p>车厢 '+esc(c.carriage||'—')+' · 座位 '+esc(c.seat||'—')+'</p>':''}
   ${bundleRoute09(t,c)}</section>`;
 }).join('');
 const hubs=stations.map(name=>{
  const photo=window.STATION_PHOTOS?.[name],image=images.get(name);
  return `<section><h2>${esc(displayStation(name))}</h2>
  ${validThumbnail08(image)?`<img alt="${esc(photo.caption)}" src="${image}"><small>${esc(photo.caption)} · ${esc(photo.credit)}<br>${esc(photo.url)}<br>${esc(photo.licenseUrl||'')}</small>`:'<small>本包未包含站房照片</small>'}
  ${bundleHub09(name)}</section>`;
 }).join('');
 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>铁程 · 离线旅行包</title>
 <meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:;style-src 'unsafe-inline';base-uri 'none';form-action 'none'">
 <style>body{max-width:660px;margin:0 auto;padding:20px 15px 60px;background:#071428;color:#edf8ff;font:15px/1.65 system-ui;overflow-wrap:anywhere}section,details{border:1px solid #2c4666;background:#10243a;border-radius:16px;padding:15px;margin:10px 0}details{padding:10px;border-radius:9px}summary{cursor:pointer;color:#88dbff}h1,h2,h3,p{margin:6px 0}h1{font-size:24px}small{display:block;color:#aec5d9}b{color:#69eaff}svg,img{width:100%;border-radius:10px;max-height:50vh;object-fit:contain}</style></head>
 <body><b>铁程　/　离线旅行包</b><p>生成于 ${offsetDate(0)} · 北京时间。此文件不自动更新，票面变更请重新导出，乘车以 12306 和车站公告为准。</p>
 ${cards}<h2>沿途接驳</h2>${hubs}<h2>城市轨道交通</h2>
 ${[...cities].map(i=>bundleMetro09(metroCatalog()[i])).join('')||'<p>未收录匹配城市</p>'}
 <small>地铁含支线，站名相同不保证站内换乘。步行与实际运行请查当地公告。<br>
 ${esc(metro.source)} · ${esc(metro.asOf)} · ${esc(metro.url)}<br>${esc(bus.source)} · ${esc(bus.asOf)} · ${esc(bus.url)}
 <br>© OpenStreetMap 贡献者 · ODbL 1.0 · https://www.openstreetmap.org/copyright<br>铁程 · 杨子木 · 个人离线使用</small></body></html>`;
}
function openBundle09(id){
 const t=record.find(r=>r.id===id);if(!t)return;
 const legs=(t.connection&&groupedConnections().get(t.connection.id))||[t];
 const stations=[...new Set(legs.flatMap(x=>[officialName(x.from),officialName(x.to)]))];
 const photos=window.STATION_PHOTOS||{},available=stations.filter(n=>photos[n]?.thumb&&!photos[n]?.img);
 const d=toolDialog08('离线旅行包',`<h3>${legs.length} 段乘车 · ${stations.length} 个上下车站</h3>
 <p>${legs.map(x=>esc([x.day,x.train,x.from+' → '+x.to].filter(Boolean).join('　'))).join('<br>')}</p>
 <p class="help">导出独立 HTML 文件，含乘车时刻、区段示意、上下车站资料、周边公交和已收录城市的地铁示意与站序。无须登录，浏览器可离线查看。</p>
 <label class="prefToggle09">附上我的车厢和座位<input type="checkbox" name="seat"></label>
 ${available.length?`<label class="prefToggle09">联网补充 ${available.length} 站照片<input name="download" type="checkbox" checked></label><small>只会请求 Wikimedia 的公开缩略图，失败时仍可保存文字。</small>`:''}
 <p class="help">不含同行人、检票口、订单截图和密钥。文件含个人路线，请妥善保管。</p>
 <button class="wide primary">生成并保存旅行包</button><p role="status"></p>`,'bundle09');
 const b=d.querySelector('.primary'),status=d.querySelector('[role=status]');
 b.onclick=async()=>{
  if(b.disabled)return;
  const seats=d.querySelector('[name=seat]').checked,online=d.querySelector('[name=download]')?.checked;
  d.querySelectorAll('input,button.primary').forEach(x=>x.disabled=true);
  try{
   const images=new Map();let bytes=0;
   for(const [i,name] of stations.entries()){
    if(!d.open)return;
    status.textContent='正在整理 '+(i+1)+' / '+stations.length+' · '+name;
    const p=photos[name];if(!p)continue;
    let data=p.img;
    if(!data&&p.thumb){
     try{data=await photoStorage08(p.thumb);}catch{}
     if(!validThumbnail08(data)&&online&&d.open){
      try{data=await fetchStationThumb08(p.thumb);}catch{}
     }
    }
    if(validThumbnail08(data)&&bytes+data.length<1400000){images.set(name,data);bytes+=data.length;}
   }
   if(!d.open)return;
   let html=bundleDoc09(legs,stations,images,seats);
   while(html.length>2000000&&images.size){images.delete([...images.keys()].at(-1));html=bundleDoc09(legs,stations,images,seats);}
   if(html.length>2000000){status.textContent='联程资料超过 2 百万字符限制，请单独导出城市资料。';return;}
   const missing=stations.filter(n=>!images.has(n));
   status.textContent='已生成 '+legs.length+' 段，含 '+images.size+' 站照片。'+(missing.length?'未附图（资料缺失、下载失败或容量限制）'+missing.join('、')+'。':'');
   if(window.RailAndroid?.stationFile){RailAndroid.stationFile(html);status.textContent+='请在系统面板中选择保存位置。';}
   else{
    const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
    download08(url,'铁程-离线旅行包-'+t.day+'.html');setTimeout(()=>URL.revokeObjectURL(url),30000);
   }
  }catch{status.textContent='生成失败，请检查本机空间和车站资料后重试。';}
  finally{d.querySelectorAll('input,button.primary').forEach(x=>x.disabled=false);}
 };
}

