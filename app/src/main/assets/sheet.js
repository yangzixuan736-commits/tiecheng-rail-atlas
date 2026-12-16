let sheetDetent=0;
const sheetStops=['收起','半展开','全展开'];
function mapLayerButton(name,compact=false){
 const color=railInk[railKinds.indexOf(name)]||(name==='footprints'?'#c39afe':'#d7f5ff');
 const title=compact&&name==='highSpeed'?'高铁':mapLayerNames[name];
 return `<button type="button" data-map-layer="${name}" style="--swatch:${color}" aria-pressed="${mapLayers[name]}"
   onclick="setMapLayer(this.dataset.mapLayer,this.getAttribute('aria-pressed')!=='true')">
   <i aria-hidden="true"></i>${title}${compact?'':'<span aria-hidden="true"></span>'}</button>`;
}
function railSheetTitle(){
 const run=activeRun();
 if(nearbyOptions.length)return ['附近轨道',nearbyOptions.length+' 条候选'+(nearbyStation?' · 车站':'' )];
 if(searchLeg)return ['站间区段',stationLabel(stationBook[searchLeg.a])+' → '+stationLabel(stationBook[searchLeg.b])];
 if(selectedLocalStation)return [selectedLocalStation,'车站'];
 if(run){const stops=run.stops;return [run.code+' · '+(selectedStop||'京沪高铁'),stops[0].name+' → '+stops.at(-1).name];}
 if(picked>=0)return [network.names[picked]||'未命名轨段',picked>0&&corridorName(network.names[picked])?'北京南 → 上海虹桥':'所选轨道'];
 return ['线路与车站','搜索或点选地图'];
}
function railMapScreen(){
 const [title,segment]=railSheetTitle();
 return `<div class="railFrame" data-stop="${sheetDetent}">
  <div class="atlasStage"><canvas id="national" aria-label="中国铁路地图，可拖动平移、双指缩放"></canvas>
  <div class="atlasBar">
   <button class="atlasSearch" onclick="focusRailSearch()" aria-label="搜索全国线路、车站和车次"><svg class="icon" viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg><strong>搜索线路、车站或车次</strong></button>
   <button class="atlasInfo${Object.values(mapLayers).includes(false)?' filtered':''}" onclick="openMapKey()" aria-label="地图图层、图例与来源"><svg class="icon" viewBox="0 0 24 24"><path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/></svg>图层</button>
  </div>
  <div class="atlasQuickLayers" role="group" aria-label="快速切换地图图层">${mapLayerButton('highSpeed',true)}${mapLayerButton('trunks',true)}<button data-act15="speed" aria-pressed="false">设计速度</button><button data-act15="trains" aria-pressed="false">动态列车</button><button onclick="openReplay11()" class="planet08">沙盘</button></div>
  <div class="mapNotes15"><button data-act15="speedInfo" hidden>设计 km/h</button><button data-act15="play" hidden>计划模拟</button></div>
  <div class="atlasDock12">
   <div class="side15">
    <small id="creditSat12"></small>
    <button data-act15="focus" aria-label="沉浸全屏" title="沉浸全屏"><svg class="icon" viewBox="0 0 24 24"><path d="M9 4H4v5m0 6v5h5m6 0h5v-5m0-6V4h-5"/></svg></button>
    <button data-act15="location" aria-label="定位到我的位置" title="我的位置"><svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/></svg></button>
    <button data-act15="camera" aria-label="视角和昼夜" title="视角和昼夜"><svg class="icon" viewBox="0 0 24 24"><path d="M12 2 5 22l7-5 7 5z"/><path d="M12 2v15" stroke="#ffb65f"/></svg></button>
   </div>
   <div class="m13entries"><button onclick="openGap13()">补线旅行</button><button onclick="openExplore15()">${railIcon('atlas')}探索地图</button><button onclick="openExplore16()">星轨模式</button></div>
  </div>
  <div class="atlasBottom">
   <div class="mapMeter"><small id="mapLevel">全国</small><span id="railScale" aria-label="中心区域参考比例尺"></span></div>
   <div class="atlasZoom"><button aria-label="放大地图" onclick="mapUI.zoom(1.8)">＋</button><button aria-label="缩小地图" onclick="mapUI.zoom(1/1.8)">−</button><button onclick="mapHome()">全图</button></div>
  </div></div>
  <section class="railSheet" aria-label="线路与车站面板">
   <button class="railGrip" aria-controls="railSheetBody" aria-expanded="${sheetDetent>0}" aria-label="${sheetStops[sheetDetent]}，点击切换面板高度"><i></i><span class="railSummary"><strong id="sheetName">${esc(title)}</strong><span id="sheetSegment">${esc(segment)}</span><em aria-hidden="true">${sheetDetent===2?'⌄':'⌃'}</em></span></button>
   <div class="railSheetBody" id="railSheetBody" ${sheetDetent===0?'inert':''}>
    <div id="stationAccess">${stationAccess(selectedLocalStation||selectedStop)}</div>
    <div id="railLabel">${picked<0&&!searchLeg&&!selectedLocalStation&&!nearbyOptions.length?'':railDescription()}</div>
    <div id="mapActions15">${typeof map15==='object'?map15.actions():''}</div>
    <label class="sheetSearch"><svg class="icon" viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg><input id="railQuery" type="search" autocomplete="off" aria-label="搜索线路、车站、车次或区段" placeholder="京沪高铁、车站、车次或两站区段" value="${esc(railTerm)}" oninput="sheetSearchChanged(this.value)"></label>
    <div id="railResults">${results()}</div>
    <div class="quickRail"><button onclick="hubShortcut08(true)">地铁</button><button onclick="showJinghuOnMap()">京沪高铁</button><button onclick="jumpHub(121.32,31.2)">上海虹桥</button><button onclick="jumpHub(113.27,22.99)">广州南</button></div>
    <button class="sheetMore" onclick="setRailSheet(2)">展开站序与线路资料 ↑</button><div id="sheetStops">${sheetStationRows()}</div>
    <details class="sheetGuides"><summary>车次与线路科普</summary><input aria-label="搜索科普车次" placeholder="如 T109" value="${esc(query)}" oninput="query=this.value;document.querySelector('.routes').innerHTML=lists()"><div class="routes">${lists()}</div></details>
   </div></section></div>`;
}
function sheetStationRows(){
 const r=activeRun(),key=searchLeg,all=window.RAIL_SERVICES?.stations||[];
 let names=[],title='沿线车站';
 if(r){names=r.via;title=r.code+' · 停靠与通过';}
 else if(key){const from=stationBook[key.a][0],to=stationBook[key.b][0],rows=all.map(s=>s.name),a=rows.indexOf(from),b=rows.indexOf(to);
  if(key.path.length&&a>=0&&b>=0){names=rows.slice(Math.min(a,b),Math.max(a,b)+1);if(a>b)names.reverse();}else names=[from,to];
  title=key.path.length?'区段车站':'区段端点';}
 else if(picked>0&&corridorName(network.names[picked]))names=all.map(s=>s.name);
 if(!names.length)return '<div class="sheetStationEmpty">'+(selectedLocalStation?'已定位到所选车站。':picked>=0?'该线路暂无已核实的站序。':'选择京沪高铁或车次，可查看沿线站序。')+'</div>';
 return '<div class="stopHead"><strong>'+esc(title)+'</strong><small>'+names.length+' 站</small></div>'+names.map((name,i)=>{
  const status=r?stationInfo(r,name):'',calls=r?.stops.some(s=>s.name===name);
  return '<button class="sheetStation '+(name===selectedStop?'selected':'')+'" onclick="chooseSheetStation('+i+')" data-stop-name="'+esc(name)+'"><i class="'+(calls?'calls':'')+'"></i><b>'+esc(name)+'</b><small>'+esc(status||'站点位置')+'</small></button>';
 }).join('');
}
function chooseSheetStation(i){
 const row=document.querySelectorAll('.sheetStation')[i];if(!row)return;
 const name=row.dataset.stopName,run=activeRun();
 const corridor=(window.RAIL_SERVICES?.stations||[]).find(s=>s.name===name);
 const station=stationBook[stationIndex.get(name)];
 const lon=corridor?.lon??station?.[3],lat=corridor?.lat??station?.[4];
 if(!Number.isFinite(lon)||!Number.isFinite(lat)){msg('该站坐标尚未收录');return;}
 if(typeof setMapLayer==='function'&&!mapLayers.stations)setMapLayer('stations',true);
 Object.assign(camera,{lon,lat,z:Math.max(22,camera.z||1)});
 selectedStop=name;
 refreshRailSheet(1);
 mapUI.draw();
 if(!run&&!selectedLocalStation)msg(name+' · 已定位');
}
function setRailSheet(value){
 sheetDetent=Math.max(0,Math.min(2,value));
 const f=document.querySelector('.railFrame');if(!f)return;
 f.dataset.stop=String(sheetDetent);f.style.removeProperty('--drag-height');
 const g=f.querySelector('.railGrip'),body=f.querySelector('.railSheetBody');body.inert=sheetDetent===0;
 g.setAttribute('aria-expanded',String(sheetDetent>0));g.setAttribute('aria-label',sheetStops[sheetDetent]+'，点击切换面板高度');
 g.querySelector('em').textContent=sheetDetent===2?'⌄':'⌃';
 if(sheetDetent===0){body.scrollTop=0;if(body.contains(document.activeElement))document.activeElement.blur();}
 mapUI?.draw();
}
function refreshRailSheet(level){
 const f=document.querySelector('.railFrame');if(!f)return;
 const [name,segment]=railSheetTitle();f.querySelector('#sheetName').textContent=name;f.querySelector('#sheetSegment').textContent=segment;
 const hasSelection=picked>=0||activeRun()||selectedLocalStation||nearbyOptions.length||searchLeg;
 f.querySelector('#railLabel').innerHTML=hasSelection?railDescription():'';
 if(typeof map15==='object')f.querySelector('#mapActions15').innerHTML=map15.actions();
 f.querySelector('#stationAccess').innerHTML=stationAccess(selectedLocalStation||selectedStop);
 f.querySelector('#sheetStops').innerHTML=sheetStationRows();
 f.querySelector('.railSheetBody').scrollTop=0;
 setRailSheet(level??(hasSelection?1:0));
}
function focusRailSearch(){
 setRailSheet(Math.max(1,sheetDetent));const q=document.querySelector('#railQuery');q.focus({preventScroll:true});q.scrollIntoView({block:'nearest'});
}
function sheetSearchChanged(term){
 railTerm=term;document.querySelector('#railResults').innerHTML=results();
 if(term&&sheetDetent<2)setRailSheet(2);
}
function mountRailSheet(frame){
 const sheet=frame.querySelector('.railSheet'),grip=frame.querySelector('.railGrip'),nav=document.querySelector('nav');
 let drag=null,ignoreClick=false;
 function navSize(){frame.style.setProperty('--nav-inset',nav.getBoundingClientRect().height+'px');}
 navSize();const observer=new ResizeObserver(navSize);observer.observe(nav);
 const heights=()=>{const h=frame.clientHeight;return [54,Math.max(100,Math.min(340,h*.43)),Math.max(130,Math.min(650,h*.79))];};
 // Use defined pixel snap points for both layout and drag release thresholds.
 function measure(){const [a,b,c]=heights();frame.style.setProperty('--peek',a+'px');frame.style.setProperty('--mid',b+'px');frame.style.setProperty('--full',c+'px');}
 const sizing=new ResizeObserver(measure);sizing.observe(frame);measure();
 grip.onpointerdown=e=>{if(e.button!==0)return;grip.setPointerCapture(e.pointerId);drag={id:e.pointerId,y:e.clientY,base:sheet.clientHeight,time:performance.now()};ignoreClick=false;};
 grip.onpointermove=e=>{if(!drag||e.pointerId!==drag.id)return;const dy=drag.y-e.clientY;
  if(Math.abs(dy)>5)ignoreClick=true;
  if(ignoreClick){const h=heights();frame.style.setProperty('--drag-height',Math.max(h[0],Math.min(h[2],drag.base+dy))+'px');}};
 grip.onpointerup=e=>{if(!drag||e.pointerId!==drag.id)return;
  if(ignoreClick){const dy=drag.y-e.clientY,h=heights(),v=dy/Math.max(1,performance.now()-drag.time);let target=0;
   h.forEach((x,i)=>{if(Math.abs(x-drag.base-dy)<Math.abs(h[target]-drag.base-dy))target=i;});
   if(target===sheetDetent&&Math.abs(dy)>26&&Math.abs(v)>.2)target+=Math.sign(dy);setRailSheet(target);}
  drag=null;
 };
 grip.onpointercancel=()=>{drag=null;ignoreClick=true;setRailSheet(sheetDetent);};
 grip.onclick=()=>{if(ignoreClick){ignoreClick=false;return;}setRailSheet((sheetDetent+1)%3);};
 grip.onkeydown=e=>{const dest={ArrowUp:sheetDetent+1,ArrowDown:sheetDetent-1,Home:0,End:2,Escape:0}[e.key];if(dest!==undefined){e.preventDefault();setRailSheet(dest);}};
 setRailSheet(sheetDetent);
 return ()=>{observer.disconnect();sizing.disconnect();};
}
function openMapKey(){
 const d=document.createElement('dialog');d.className='runSheet mapKey';
 d.setAttribute('aria-labelledby','mapLayerTitle');
 d.innerHTML=`<div class="row"><h2 id="mapLayerTitle">地图图层</h2><button class="keyReset" onclick="resetMapLayers()">全部开启</button></div>
   <div class="preset15"><button onclick="map15.preset('all')">全部</button><button onclick="map15.preset('fast')">仅高铁</button><button onclick="map15.preset('city')">城轨换乘</button><button onclick="map15.preset('ride')">仅足迹</button></div>
   <div class="atlasKeys">${Object.keys(mapLayerNames).map(name=>mapLayerButton(name)).join('')}</div>
   <button class="wide" onclick="this.closest('dialog').close();map15.settings()">双指视角 · 昼夜 · 动态列车 ›</button>
   <button class="wide" onclick="this.closest('dialog').close();openAtlas12('style')">卫星底图 · 线路配色 · 透明度 ›</button>
   <button class="wide" onclick="this.closest('dialog').close();openMaps13('region')">分省载入高清图层 ›</button>
   <p class="keepSelection"><i></i>已选线路和区段始终高亮</p>
   <p>放大后依次显示支线、车站和站场轨道。双指旋转地图，双指上下滑可调倾角。</p>
   <details><summary>数据来源与覆盖范围</summary><p>${fmt(network.count)} 段轨迹，${fmt(network.names.length-1)} 个线路名称。</p><p>轨迹及站点来自 © OpenStreetMap 贡献者，按 ODbL 1.0 授权。使用 HDX 的 CHN、HKG、MAC、TWN 区域快照（2026 年 10–11 月），不同区域包边缘可能重叠。线路名称按原始名称去重，可能含别名和场站线。轨道分类依据名称和地理跨度。省级轮廓来自 Natural Earth（公有领域）。</p><p><a href="https://data.humdata.org/dataset/hotosm_chn_railways">HDX 铁路数据</a> · <a href="https://www.openstreetmap.org/copyright">OSM 许可</a> · <a href="https://www.naturalearthdata.com/about/terms-of-use/">底图来源</a></p></details>
   <button class="wide primary" onclick="this.closest('dialog').close()">完成</button>`;
 document.body.appendChild(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();
}
