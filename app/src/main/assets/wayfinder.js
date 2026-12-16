const stationIndex=new Map(stationBook.map((s,i)=>[s[0],i]));
let cityPickerField='',nearbyOptions=[],nearbyStation=null,searchLeg=null;
const officialName=s=>String(s||'').trim().replace(/站$/,'');
function stationLabel(s){return s[0]===s[1]?s[0]+'站':s[0];}
function findStations(term){
 const q=officialName(term);if(!q)return [];
 return stationBook.map((s,i)=>({s,i})).filter(({s})=>s[0].includes(q)||s[1]===q||s[2]===q.toUpperCase()).sort((a,b)=>{
 const rank=s=>s[0]===q?0:s[0]===q+'虹桥'?1:s[0]===q+'南'?2:s[0].startsWith(q)?3:s[1]===q?4:5;
 return rank(a.s)-rank(b.s)||Number(b.s.length>3)-Number(a.s.length>3)||a.s[0].length-b.s[0].length;
 }).map(e=>e.i);
}
function cityPicker(field,query){
 cityPickerField=field;const el=document.getElementById('cityPicker');if(!el)return;
 const id=stationIndex.get(officialName(query)),key=id===undefined?query:stationBook[id][1],ids=findStations(key).slice(0,16);
 if(id!==undefined&&!ids.includes(id)){ids.unshift(id);ids.length=Math.min(ids.length,16);}
 if(!ids.length){el.innerHTML='';return;}
 let mapped=ids.filter(i=>stationBook[i].length>=5);const active=ids.find(i=>i===id);
 const xs=mapped.map(i=>stationBook[i][3]),ys=mapped.map(i=>stationBook[i][4]);
 const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys),midX=(xmin+xmax)/2,midY=(ymin+ymax)/2;
 const scale=Math.min(230/Math.max(.05,xmax-xmin),90/Math.max(.05,(ymax-ymin)*1.22));
 let pins=mapped.map(i=>{const s=stationBook[i],x=146+(s[3]-midX)*scale,y=60-(s[4]-midY)*scale*1.22,idx=ids.indexOf(i)+1;
 return '<g tabindex="0" role="button" aria-label="'+esc(stationLabel(s))+'" onclick="useCityStation('+i+')" onkeydown="if(event.key===\'Enter\')useCityStation('+i+')"><circle cx="'+x+'" cy="'+y+'" r="'+(i===active?9:7)+'" fill="'+(i===active?'#9b3c37':'#23594d')+'" stroke="#fff" stroke-width="1.3"/><text x="'+x+'" y="'+(y+3)+'" text-anchor="middle" font-size="8" fill="#fff">'+idx+'</text></g>';}).join('');
 el.innerHTML='<section class="cityPick"><div class="row"><b>'+esc(key)+' · 选择'+(field==='from'?'出发':'到达')+'站</b><button type="button" aria-label="收起选站" onclick="dismissCityPicker()">收起</button></div>'+(mapped.length?'<svg class="cityMap" role="group" aria-label="同城车站相对位置" viewBox="0 0 292 120"><defs><pattern id="cityGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#b5cabe" stroke-width=".6"/></pattern></defs><rect width="292" height="120" fill="url(#cityGrid)"/><text x="8" y="14" font-size="9" fill="#375f51">位置示意</text><text x="266" y="14" font-size="10" fill="#375f51">↑ 北</text>'+pins+'</svg>':'')+'<div class="cityChips">'+ids.map((i,j)=>'<button type="button" aria-pressed="'+(i===active)+'" onclick="useCityStation('+i+')"><small>'+(j+1)+'</small>'+esc(stationLabel(stationBook[i]))+'</button>').join('')+'</div><small>站名按铁路 12306 目录；位置取自已收录的 OSM 站点。</small></section>';
}
function dismissCityPicker(){cityPickerField='';const box=document.getElementById('cityPicker');if(box)box.innerHTML='';}
function useCityStation(i){const s=stationBook[i],field=cityPickerField;if(!s||!['from','to'].includes(field))return;
 editTrip(field,stationLabel(s));const input=document.getElementById(field);if(input)input.value=trip[field];dismissCityPicker();
}
function searchPair(text){const parts=text.trim().split(/\s*(?:→|➜|->|至|到|—)\s*/);if(parts.length!==2)return null;
 const ids=parts.map(v=>stationIndex.get(officialName(v)));return ids.every(Number.isInteger)&&ids[0]!==ids[1]?ids:null;
}
function segmentIsMapped(a,b){const stations=window.RAIL_SERVICES?.stations||[];return a!==b&&[a,b].every(n=>stations.some(s=>s.name===n));}
function setLeg(a,b){const f=stationBook[a],t=stationBook[b];if(!f||!t)return;clearRail();nearbyOptions=[];nearbyStation=null;searchLeg={a,b,path:segmentIsMapped(f[0],t[0])?footprintSegment(f[0],t[0]):[]};
 const pts=searchLeg.path.length?searchLeg.path:[f,t].filter(s=>s.length>3).map(s=>[s[3],s[4]]);
 if(pts.length){const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);mapUI.fit([Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)].map(x=>x*1e4));}
 railTerm='';document.querySelector('#railQuery').value='';document.querySelector('#railResults').innerHTML='';updateMapCard();mapUI.draw();
}
function legCard(){const l=searchLeg;return '<div class="runTitle"><b>'+esc(stationLabel(stationBook[l.a]))+' → '+esc(stationLabel(stationBook[l.b]))+'</b><button onclick="clearRail()">收起</button></div><div class="runChoices"><small>'+(l.path.length?'京沪高铁 · 仅高亮所选区段':'区间轨迹待收录')+'</small><button onclick="planMapLeg()">按这段行程比较车次</button></div>';}
function planMapLeg(){
 if(!searchLeg)return;
 const today=offsetDate(0),{a,b}=searchLeg;
 trip={from:stationLabel(stationBook[a]),to:stationLabel(stationBook[b]),day:trip.day>=today?trip.day:today,deadline:trip.deadline||'',train:''};
 needsParse=false;question='';invalidateDraft();savedMapOrigin='atlas';go('plan');
}
function drawSearchLeg(ctx,layer){if(!searchLeg?.path?.length)return;const s=new Path2D();searchLeg.path.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x,y));layer(s,'#2b142d',6);layer(s,selectionInk,3.3);}
function legMarks(ctx,project){
 if(!searchLeg)return;
 for(const i of [searchLeg.a,searchLeg.b]){
  const s=stationBook[i];if(s.length<5)continue;
  const [x,y]=project(s[3],s[4]),label=stationLabel(s),width=ctx.measureText(label).width;
  const labelX=x+width+9>ctx.canvas.clientWidth?x-width-8:x+8;
  ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fillStyle=selectionInk;ctx.fill();
  ctx.strokeStyle='#fff2f5';ctx.lineWidth=2;ctx.stroke();
  ctx.lineWidth=3;ctx.strokeStyle='#061326';ctx.strokeText(label,labelX,y);
  ctx.fillStyle='#fff2f5';ctx.fillText(label,labelX,y);
 }
}
function groupedSearch(){
 const q=railTerm.trim();if(!q)return '';const pair=searchPair(q);if(pair)return '<div class="queryGroup"><b>站间区段</b><button onclick="setLeg('+pair.join(',')+')">'+esc(stationLabel(stationBook[pair[0]]))+' → '+esc(stationLabel(stationBook[pair[1]]))+'　›</button></div>';
 const sid=findStations(q),rails=matches(q),service=runs().find(t=>t.code===q.toUpperCase());
 return (service?'<div class="queryGroup"><b>车次</b><button onclick="showJinghuOnMap();applyRun(\''+service.code+'\')">'+service.code+' · 查看经停 ›</button></div>':'')+
 '<div class="queryGroup"><b>车站　'+sid.length+'</b>'+sid.slice(0,18).map(i=>'<button onclick="locateStation('+i+')">'+esc(stationLabel(stationBook[i]))+'<small>'+esc(stationBook[i][1])+'</small></button>').join('')+'</div>'+
 '<div class="queryGroup"><b>线路　'+rails.length+'</b>'+rails.slice(0,25).map(([n,i])=>'<button onclick="chooseRail('+i+')">'+esc(n)+'</button>').join('')+'</div>'+(sid.length+rails.length===0&&!service?'<p class="help">可尝试完整车站名、铁路名称或两站之间的区段。</p>':'');
}
function locateStation(i){const s=stationBook[i];clearRail();selectedLocalStation=stationLabel(s);railTerm='';document.querySelector('#railQuery').value='';document.querySelector('#railResults').innerHTML='';
 if(s.length>=5){
  if(!mapLayers.stations)setMapLayer('stations',true);
  Object.assign(camera,{lon:s[3],lat:s[4],z:80});
 }else msg('该站坐标尚未收录');updateMapCard();mapUI.draw();}
function chooseNearby(id){nearbyOptions=[];nearbyStation=null;searchLeg=null;selectedStop='';selectedRun='';selectedLocalStation='';picked=id;updateMapCard();mapUI.draw();}
function chooseTappedStation(){const m=nearbyStation;nearbyOptions=[];nearbyStation=null;if(!m)return;if(m.special)selectedStop=m.name;else{selectedLocalStation=m.name;selectedRun='';picked=-1;}updateMapCard();mapUI.draw();}
function nearbyCard(){return '<div class="runTitle"><b>选择附近轨道</b><button onclick="clearRail()">收起</button></div><div class="runChoices">'+(nearbyStation?'<button onclick="chooseTappedStation()">车站 · '+esc(nearbyStation.name)+'</button>':'')+nearbyOptions.map(id=>'<button onclick="chooseNearby('+id+')">'+esc(network.names[id]||'未命名轨段')+'</button>').join('')+'</div>';}


function dateEvidenceStatus(){
 if(!trip.from||!trip.to||!trip.day)return '';
 const ev=serviceEvidence(trip),d=diagnoseServiceQuery(trip,ev);
 if(typeof nova17==='object')return nova17.coverageText(trip,ev)+(d.reason==='late'?'<b>核对车次均超时</b>':'');
 const ref=!ev.confirmed.length && ev.references.length?' · 历史时刻参考 '+ev.referenceDate:'';
 return '<span>出行日 '+esc(trip.day)+'</span><b>'+esc(d.summary+ref)+'</b>'+(ev.confirmed.length?'':'<button type="button" onclick="booking()">去 12306 查当日 ↗</button>');
}
