// An occurrence belongs to one line. Walking between equal names on different
// lines costs one transfer, then paths of equal transfer count use fewer stops.
function metroRoute(city,from,to) {
  if(!from||!to)return null;
  const nodes=[],at=new Map();
  for(const [line,l] of city.lines.entries()){
    const first=nodes.length;
    for(const [name,x,y] of l.stops){
      const id=nodes.length;
      nodes.push({id,name,line,x,y,links:[],cost:Infinity,prev:null});
      if(!at.has(name))at.set(name,[]);
      at.get(name).push(nodes[id]);
      if(id>first){nodes[id].links.push(nodes[id-1]);nodes[id-1].links.push(nodes[id]);}
    }
    if(l.loop&&nodes.length-first>2){
      nodes[first].links.push(nodes.at(-1));nodes.at(-1).links.push(nodes[first]);
    }
  }
  if(!at.has(from)||!at.has(to))return null;
  const active=at.get(from).slice();
  for(const node of active)node.cost=0;
  const visited=new Set();
  while(active.length){
    active.sort((a,b)=>b.cost-a.cost);
    const n=active.pop();
    if(visited.has(n))continue;
    visited.add(n);
    if(n.name===to){
      let path=[];
      for(let step=n;step;step=step.prev)path.push(step);
      path.reverse();
      const legs=[];
      for(let i=1;i<path.length;i++){
        const a=path[i-1],b=path[i];
        if(a.line!==b.line||a.name===b.name)continue;
        if(legs.at(-1)?.line!==b.line)
          legs.push({line:b.line,from:a.name,count:0,via:[a.name]});
        const leg=legs.at(-1);
        leg.to=b.name;leg.count++;leg.via.push(b.name);
      }
      return legs;
    }
    for(const v of [...n.links,...at.get(n.name)]){
      if(visited.has(v))continue;
      const transfer=n.line!==v.line;
      if(n.name===v.name && n.x && v.x && metroDistance(n.x,n.y,v.x,v.y)>850)continue;
      const cost=n.cost+(transfer?nodes.length+1:n.name===v.name?0:1);
      if(cost<v.cost){v.cost=cost;v.prev=n;active.push(v);}
    }
  }
  return null;
}
function metroDistance(x,y,a,b){
  return Math.round(Math.hypot((x-a)*Math.cos((y+b)*Math.PI/360),y-b)*111200);
}
function metroCatalog(){return window.METRO_DATA?.cities||[];}
// Approximate WGS84 to GCJ02 correction for matching only. Never report a
// walking distance from two stations in different reference systems.
function metroOrigin(station,city){
  if(!station||station.length<5)return [];
  const [lon,lat]=station.slice(3);
  if((city?.crs||window.METRO_DATA?.crs)!=='GCJ02')return [lon,lat];
  const x=lon-105,y=lat-35,pi=Math.PI,sn=v=>Math.sin(v*pi),r=Math.sqrt(Math.abs(x));
  const common=(20*sn(6*x)+20*sn(2*x))*2/3;
  const dy=-100+2*x+3*y+.2*y*y+.1*x*y+.2*r+common+
    (20*sn(y)+40*sn(y/3)+160*sn(y/12)+320*sn(y/30))*2/3;
  const dx=300+x+2*y+.1*x*x+.1*x*y+.1*r+common+
    (20*sn(x)+40*sn(x/3)+150*sn(x/12)+300*sn(x/30))*2/3;
  const e=.006693421623,a=6378245,phi=lat*pi/180,m=1-e*Math.sin(phi)**2;
  return [lon+dx*180*Math.sqrt(m)/(pi*a*Math.cos(phi)),lat+dy*180*m**1.5/(pi*a*(1-e))];
}
function busCompass(name,rows){
  const station=stationBook[stationIndex.get(name)];
  if(!rows.length||!station?.[3]||!rows.every(b=>b.lon&&b.lat))return '';
  const scale=75/Math.max(250,...rows.map(b=>b.metres));
  const used=[[165,97]],markers=[];
  rows.forEach((b,i)=>{
    const x=165+(b.lon-station[3])*111200*Math.cos(station[4]*Math.PI/180)*scale;
    const y=97-(b.lat-station[4])*111200*scale;
    let a=x,h=y;
    for(let n=0;n<108&&used.some(([u,v])=>Math.hypot(a-u,h-v)<24);n++){
      const r=12+Math.floor(n/12)*9;
      a=Math.min(314,Math.max(16,x+r*Math.cos(n*Math.PI/6)));
      h=Math.min(174,Math.max(18,y+r*Math.sin(n*Math.PI/6)));
    }
    used.push([a,h]);
    markers.push(`<g><line x1="${x}" y1="${y}" x2="${a}" y2="${h}" stroke="#6df5ff"/>
      <circle cx="${x}" cy="${y}" r="2" fill="#fff"/><circle cx="${a}" cy="${h}" r="10" fill="#15455d" stroke="#5de4ff"/>
      <text x="${a}" y="${h+4}" font-size="12" text-anchor="middle" fill="#fff">${i+1}</text></g>`);
  });
  return `<div class="metroPlot busPlot"><svg viewBox="0 0 330 194" role="img" aria-label="公交站相对方位，铁路站居中，正上方为北">
    <g fill="none" stroke="#234968"><circle cx="165" cy="97" r="76"/><circle cx="165" cy="97" r="39"/><path d="M165 6v182M42 97h246" stroke-dasharray="3 4"/></g>
    <circle cx="165" cy="97" r="11" fill="#ffd276"/><text x="165" y="101" text-anchor="middle" fill="#09213a" font-weight="700" font-size="11">铁</text>
    <g font-size="11" fill="#abcce5"><text x="12" y="20">↑ 北</text><text x="12" y="181">铁 · 铁路站</text><text x="250" y="181">相对方位示意</text></g>
    ${markers.join('')}</svg></div>`;
}
function interchangeState(name){
  name=officialName(name||'上海虹桥');
  const station=stationBook[stationIndex.get(name)],city=station?.[1]||'';
  let cityIndex=metroCatalog().findIndex(c=>c.name===city||c.name+'市'===city);
  if(cityIndex<0&&name)cityIndex=metroCatalog().findIndex(c=>name.startsWith(c.name));
  return {name,cityIndex,city,line:-1,mode:'station',origin:'',dest:'',focus:''};
}
let hubPage=null,hubModal=null;
function hubState(){return hubModal||hubPage;}
function hubPageContent(){
  if(!hubPage)hubPage=interchangeState(trip.to);
  return '<div class="head"><div class="k">CITY TRANSIT</div><h1>城市接驳</h1></div><div class="transitRoot">'+hubContent(hubPage)+'</div>';
}
function openStationHub(name){
  const modal=railDialog('hubDialog');
  modal.setAttribute('aria-label','车站外观与城市接驳');
  const state=interchangeState(name);
  hubModal=state;
  modal.addEventListener('close',()=>{if(hubModal===state)hubModal=null;},{once:true});
  modal.innerHTML='<div class="row hubModalHead"><h2>城市接驳</h2><button aria-label="关闭" onclick="this.closest(\'dialog\').close()">'+railIcon('close')+'</button></div><div class="transitRoot">'+hubContent(state)+'</div>';
  showRailDialog(modal);
}
function redrawHub(){
  const modal=document.querySelector('#hubDialog[open]'),root=(modal||document).querySelector('.transitRoot');
  if(root)root.innerHTML=hubContent(hubState());
  if(modal)modal.scrollTop=0;else window.scrollTo(0,0);
}
function enterStation(name){
  Object.assign(hubState(),interchangeState(name));redrawHub();
}
function enterMetro(cityIndex,line=-1,origin=''){
  if(!metroCatalog()[cityIndex])return;
  const s=hubState();
  if(s.cityIndex!==cityIndex){s.origin='';s.dest='';s.focus='';}
  Object.assign(s,{cityIndex,line,mode:'metro'});
  if(origin){s.origin=origin;s.focus=origin;s.dest='';}
  redrawHub();
}
function hubMode(mode){
  const s=hubState();
  if(mode==='metro'&&s.cityIndex<0)mode='cities';
  s.mode=mode;redrawHub();
}
function transitBack(){
  const s=hubState();
  if(!s)return false;
  if(s.mode==='cities'){hubMode(s.previous==='metro'?'metro':'station');return true;}
  if(s.mode==='metro'&&s.line>=0){s.line=-1;redrawHub();return true;}
  if(s.mode==='metro'){hubMode('station');return true;}
  return false;
}
function hubContent(s){
  return `<div class="hubTabs">
    <button aria-pressed="${s.mode==='station'}" onclick="hubMode('station')">${railIcon('station')}车站周边</button>
    <button aria-pressed="${s.mode!=='station'}" onclick="hubMode('metro')">${railIcon('metro')}全国地铁</button>
    </div>`+(s.mode==='station'?stationHubContent(s):s.mode==='cities'?hubCities():metroContent(s));
}
function sourceLink(url,label,cls=''){
  if(typeof url!=='string'||!/^https:\/\//.test(url))return '';
  return `<a class="${cls}" href="${esc(url)}" rel="noreferrer noopener">${esc(label)} ↗</a>`;
}
function amapSearch(term,city){
  return 'https://uri.amap.com/search?keyword='+encodeURIComponent(term)+'&city='+encodeURIComponent(city||'全国')+'&view=map&src=tiecheng&callnative=0';
}
function hubFindStations(value){
  const box=document.querySelector('.hubSearchResults');
  const query=value.trim();
  box.innerHTML=!query?'':findStations(query).slice(0,12).map(id=>
    `<button onclick="enterStation(stationBook[${id}][0])">${esc(stationLabel(stationBook[id]))}<small>${esc(stationBook[id][1])}</small></button>`
    ).join('')||'<p class="help">未收录该站，试试其他站名或拼音电码。</p>';
}
function stationNearby(s){
  const city=metroCatalog()[s.cityIndex];
  if(!city)return [];
  const station=stationBook[stationIndex.get(s.name)];
  const points=new Map();
  const [lon,lat]=metroOrigin(station,city);
  for(const [index,line] of city.lines.entries()){
    for(const [i,[name,x,y]] of line.stops.entries()){
      const key=name.replace(/^高铁/,'').replace(/火车站$|高铁站$|站$/,'');
      const matches=(s.name===key||s.name===city.name+key) && (name.endsWith('站')||s.name!==city.name);
      const distance=lon&&x&&y?metroDistance(lon,lat,x,y):Infinity;
      if(!matches&&!(distance<1500))continue;
      if(!points.has(name))points.set(name,{name,index,i,distance,matches,lines:new Set()});
      points.get(name).lines.add(line.name.split(' · ')[0]);
    }
  }
  return [...points.values()].sort((a,b)=>Number(b.matches)-Number(a.matches)||a.distance-b.distance).slice(0,4);
}
function stationHubContent(s){
  s=interchangeState(s.name);
  const display=displayStation(s.name),city=metroCatalog()[s.cityIndex];
  const photo=Object.hasOwn(window.STATION_PHOTOS||{},s.name)?window.STATION_PHOTOS[s.name]:null;
  const nearby=stationNearby(s);
  const buses=window.BUS_DATA,rows=Object.hasOwn(buses?.byStation||{},s.name)?buses.byStation[s.name]:[];
  const imageQuery='https://www.bing.com/images/search?q='+encodeURIComponent((s.city&&!s.name.startsWith(s.city)?s.city+' ':'')+display+' 火车站 站房 正面');
  return `<div class="hubSearch">${railIcon('search')}<input type="search" aria-label="搜索铁路车站" maxlength="50" placeholder="搜索火车站，如北京南" oninput="hubFindStations(this.value)"></div>
    <div class="hubSearchResults"></div>
    <div class="hubQuick">${['from','to'].filter(k=>trip[k]).map(k=>`<button onclick="enterStation(trip['${k}'])">${k==='from'?'出发':'到达'} · ${esc(trip[k])}</button>`).join('')}</div>
    <section class="hubHero ${photo?.img?'hasImage':''}">
      ${photo?.img?`<img alt="${esc(photo.caption||display+'资料图')}" src="${esc(photo.img)}"><button aria-label="查看完整车站照片" onclick="stationPicture()">查看全图</button>`:''}
      <div><small>${esc(s.city||'铁路车站')} · ${photo?.img?'资料图片':'车站指南'}</small>
        <h2>${esc(display)}</h2>
        <div>${sourceLink(photo?.url,photo?.img?'图片来源':'查看车站相关图片')||sourceLink(imageQuery,'搜站房外观')}
        ${sourceLink(amapSearch(display,s.city),'高德地图')}</div>
      </div>
    </section>
    ${photo?`<div class="hubCredit photoCredit"><span>${esc(photo.caption||'')} · ${esc(photo.credit)} ${sourceLink(photo.licenseUrl,'许可')}</span>${sourceLink(imageQuery,'更多外观')}</div>`:'<p class="hubCredit">本机暂无站房照片。外观搜索会打开浏览器，结果请核对站名。</p>'}
    ${typeof stationDownload08==='function'?stationDownload08(s,photo):''}
    <div class="stationExtras08">
      ${typeof openInside08==='function'?'<button onclick="openInside08(hubState().name)">站内指南</button>':''}
      ${['北京南','上海虹桥','广州南'].includes(s.name)?'<button onclick="openHubModel(hubState().name)">3D 站房</button>':''}
    </div>
    <div class="hubSectionTitle"><h2>地铁接驳</h2><button onclick="hubState().previous='station';hubMode('cities')">切换城市 ${railIcon('angle')}</button></div>
    <section class="hubList">
      ${nearby.map(n=>`<button onclick="enterMetro(${s.cityIndex},${n.index},metroCatalog()[${s.cityIndex}].lines[${n.index}].stops[${n.i}][0])">
        <i style="--rail:${lineTint(city.lines[n.index])}"></i><span><b>${esc(n.name)}</b><small>${esc([...n.lines].join(' · '))}</small></span>
        <small>${n.matches?'站名匹配':'附近候选'}</small>${railIcon('angle')}</button>`).join('')||'<p>没有匹配到邻近地铁站，建议查看地图。</p>'}
      ${city?`<button class="hubMore" onclick="enterMetro(${s.cityIndex})">${esc(city.name)}轨道交通 · ${city.lines.length} 条线路记录 ${railIcon('angle')}</button>`:''}
    </section>
    <p class="hubCredit">按站名和坐标筛选。附近候选可能需要步行或换站，请核对进出口。${sourceLink(amapSearch(display+'附近地铁站',s.city),'查附近地铁')}</p>
    <div class="hubSectionTitle"><h2>周边公交</h2>${sourceLink(amapSearch(display+'附近公交站',s.city),'高德查站')}</div>
    ${busCompass(s.name,rows)}
    <section class="hubList">${rows.map((b,i)=>`<div class="busStop"><strong class="busNum">${i+1}</strong><span><b>${esc(b.name)}</b>
    <small>${Number.isFinite(b.metres)?'直线约 '+b.metres+' 米 · ':''}${sourceLink(b.url,'来源')}</small>
    ${b.routes?.length>5?`<details><summary>${b.routes.length} 条公交线路</summary><p>${esc(b.routes.join(' · '))}</p></details>`:'<small>'+esc(b.routes?.join(' · ')||'线路请查地图')+'</small>'}</span>
    ${sourceLink(amapSearch(b.name,s.city),'查站')}</div>`).join('')||'<p>本机没有该站的公交资料，可在地图核对公交站点与方向。</p>'}</section>
    <p class="hubCredit">${rows.length?'直线距离不等于步行距离。同名公交站牌的线路合并展示，请核对乘车方向。<br>'+esc(buses.source)+' · '+esc(buses.asOf)+' '+sourceLink(buses.url,'数据来源')+'<br>':''}线路和班次以当地公告为准。外部地图和图片搜索会收到对应查询词。</p>`;
}
function stationPicture(){
  const p=window.STATION_PHOTOS?.[hubState().name];
  if(!p?.img)return;
  const d=railDialog('hubPhoto');
  d.setAttribute('aria-label','完整车站资料图');
  d.innerHTML=`<div class="row hubModalHead"><h2>${esc(p.caption)}</h2><button aria-label="关闭图片" onclick="this.closest('dialog').close()">${railIcon('close')}</button></div>
    <img alt="${esc(p.caption)}" src="${esc(p.img)}">
    <p class="hubCredit">${esc(p.credit)} ${sourceLink(p.licenseUrl,'授权')} · ${sourceLink(p.url,'原图与来源')}</p>`;
  showRailDialog(d);
}
function hubCities(){
  const all=metroCatalog();
  return `<div class="hubSectionTitle"><h2>选择城市</h2><span>${all.length} 个城市网络</span></div>
    <div class="hubSearch">${railIcon('search')}<input type="search" placeholder="输入城市名" aria-label="查找地铁城市" oninput="filterHubCities(this.value)"></div>
    <div class="cityNetworks">${all.map((c,i)=>`<button onclick="enterMetro(${i})"><b>${esc(c.name)}</b><small>${c.lines.length} 条线路记录</small></button>`).join('')}</div>
    <p class="help" id="noCity" hidden>暂无匹配的离线线网，请核对城市名。</p>${metroSource()}`;
}
function filterHubCities(q){
  let count=0;
  document.querySelectorAll('.cityNetworks button').forEach((b,i)=>{
    b.hidden=!metroCatalog()[i].name.includes(q.trim().replace(/市$/,''));if(!b.hidden)count++;
  });
  document.getElementById('noCity').hidden=!!count;
}
function lineTint(line){return /^#[\da-f]{6}$/i.test(line?.color||'')?line.color:'#4dcce7';}

function metroNames(city){return Array.from(new Set(city.lines.flatMap(l=>l.stops.map(t=>t[0]))));}
function metroDiagram(city,s){
  const valid=p=>Number.isFinite(p[1])&&Number.isFinite(p[2])&&p[1]>60&&p[1]<150&&p[2]>10&&p[2]<60;
  const lines=city.lines.map((l,i)=>i===s.line||s.line<0?l.stops.filter(valid):[]);
  const points=lines.flat();
  if(points.length<2)return '';
  const xs=points.map(p=>p[1]),ys=points.map(p=>p[2]);
  const cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
  const k=Math.cos(cy*Math.PI/180);
  const scale=Math.min(312/(k*(Math.max(...xs)-Math.min(...xs))),178/(Math.max(...ys)-Math.min(...ys)));
  if(!Number.isFinite(scale))return '';
  const project=p=>[+(180+(p[1]-cx)*scale*k).toFixed(1),+(112+(cy-p[2])*scale).toFixed(1)];
  const path=[],dots=[],labels=[],placed=[],legs=[];
  const journey=s.line<0&&s.origin&&s.dest?metroRoute(city,s.origin,s.dest):null;
  for(const p of journey||[]){
    const line=city.lines[p.line],nodes=p.via.map(name=>line.stops.find(t=>t[0]===name));
    if(nodes.some(t=>!t||!valid(t)))continue;
    const d='M'+nodes.map(project).join(' ');
    legs.push(`<path stroke="#fbfdff" d="${d}" stroke-width="5.3"/><path stroke="${lineTint(line)}" d="${d}" stroke-width="3.2"/>`);
  }
  for(const [i,list] of lines.entries()){
    if(!list.length)continue;
    const pts=list.map(project),l=city.lines[i],color=lineTint(l);
    const d='M'+pts.join(' ')+(l.loop?'Z':'');
    path.push(`<path stroke="${color}" d="${d}" stroke-width="${s.line<0?2.35:4}"/>`);
    for(const [index,[x,y]] of pts.entries()){
      const name=list[index][0];
      const hot=name===s.origin||name===s.dest||name===s.focus||journey?.some(p=>p.to===name);
      if(s.line>=0||hot)dots.push(`<circle cx="${x}" cy="${y}" r="${hot?4.8:2.55}" fill="${hot?'#64ffff':'#f4fcff'}" stroke="#072542" stroke-width="1"/>`);
      if(hot||(!legs.length&&(!index||index===pts.length-1)))placed.push({hot,x,y,name});
    }
  }
  const bounds=[];
  for(const {hot,x,y,name} of placed.sort((a,b)=>Number(b.hot)-Number(a.hot))){
    const w=Math.min(148,name.length*10.2+4),left=Math.max(4,Math.min(x-w/2,356-w)),bottom=y>27?y-8:y+19;
    if(bounds.some(b=>b.left<left+w+4&&left<b.left+b.w+4&&Math.abs(b.bottom-bottom)<18))continue;
    bounds.push({left,bottom,w});
    labels.push(`<text x="${left+w/2}" y="${bottom}" fill="${hot?'#5ff8ff':'#deecfc'}">${esc(name)}</text>`);
  }
  return `<div class="metroPlot"><svg viewBox="0 0 360 224" aria-label="${esc(city.name)}地铁线路示意图" role="img">
    <g fill="none" stroke-linecap="round" stroke-linejoin="round"><g opacity="${legs.length?0.27:1}">${path.join('')}</g>${legs.join('')}</g>${dots.join('')}
    <g text-anchor="middle" font-size="10.5" font-weight="600" stroke="#07192a" stroke-width="3" paint-order="stroke">${labels.join('')}</g>
    </svg><small>线路示意</small></div>`;
}
function metroLineButton(i,line){
  return `<button class="metroLineBtn" onclick="selectMetroLine(${i})"><i style="--rail:${lineTint(line)}"></i><span>${esc(line.name)}</span></button>`;
}
function metroContent(s){
  const city=metroCatalog()[s.cityIndex];
  if(!city)return hubCities();
  const line=city.lines[s.line];
  const input=(key,title)=>`<label><small>${title}</small><input type="search" aria-label="地铁${title}" placeholder="输入地铁站" maxlength="60"
    value="${esc(s[key])}" onfocus="this.select();metroSuggest('${key}',this.value)" oninput="metroSuggest('${key}',this.value,true)"
    onkeydown="if(event.key==='Enter'&&!event.isComposing)document.querySelector('#metroSuggest button')?.click()"></label>`;
  const list=line?`<section class="metroWalk">
    <div class="hubSectionTitle"><h2><i style="--rail:${lineTint(line)}"></i>${esc(line.name)}</h2><button onclick="selectMetroLine(-1)">全部线路</button></div>
    <p class="help">${line.stops.length} 站${line.loop?' · 环线':''} · 点击站名设置起点或终点</p>
    ${line.stops.map(([name],i)=>{
      const family=line.name.split(' · ')[0];
      const other=city.lines.filter((l,k)=>k!==s.line&&l.stops.some(p=>p[0]===name))
        .map(l=>l.name.split(' · ')[0]).filter(n=>n!==family);
      return `<div class="metroStep" style="--rail:${lineTint(line)}"><button onclick="toggleMetroStop(${i})" aria-expanded="${s.focus===name}">
        <small>${String(i+1).padStart(2,'0')}</small><span><b>${esc(name)}</b>${other.length?'<small>可换乘 '+esc([...new Set(other)].join(' · '))+'</small>':''}</span>
        ${s.origin===name?'<em>起点</em>':s.dest===name?'<em>终点</em>':''}${railIcon('down')}</button>
        ${s.focus===name?`<div><button onclick="useMetroStop('origin',${i})">设为起点</button><button onclick="useMetroStop('dest',${i})">设为终点</button></div>`:''}</div>`;
    }).join('')}</section>`:`<div class="hubSectionTitle"><h2>线路目录</h2><span>${city.lines.length} 条记录</span></div>
      <div class="metroLines">${city.lines.map((l,i)=>metroLineButton(i,l)).join('')}</div>`;
  return `<div class="hubSectionTitle"><button class="citySwitch" onclick="hubState().previous='metro';hubMode('cities')">${esc(city.name)} ${railIcon('down')}</button>
    <button onclick="hubState().previous='metro';hubMode('cities')">切换城市 ${railIcon('angle')}</button></div>
    <div class="metroQuery">${input('origin','起点')}<button aria-label="交换地铁起终点" onclick="swapMetro()">${railIcon('swap')}</button>${input('dest','终点')}</div>
    <div id="metroSuggest"></div><div id="metroAnswer" aria-live="polite">${metroAnswer(city,s)}</div>
    ${metroDiagram(city,s)}${line&&typeof metroTimes08==='function'?metroTimes08(city,line):''}${list}${typeof offlineCity08==='function'?offlineCity08(city):''}${metroSource()}`;
}
function metroAnswer(city,s){
  if(!s.origin||!s.dest)return '';
  if(s.origin===s.dest)return '<p class="help">起点和终点相同，请换一个站。</p>';
  const path=metroRoute(city,s.origin,s.dest);
  if(!path?.length)return '<p class="help">本机资料未连通这两站，请核对当地线网。</p>';
  return `<section class="metroAdvice"><b>${path.length>1?'换乘 '+(path.length-1)+' 次':'直达'} · 共 ${path.reduce((sum,p)=>sum+p.count,0)} 站</b><small>优先少换乘</small>
    ${path.map((p,i)=>`<div>${metroLineButton(p.line,city.lines[p.line])}<span>${p.count} 站</span></div>
    <details><summary>${esc(p.from)} → ${esc(p.to)}</summary><p>${esc(p.via.join(' → '))}</p></details>`).join('')}
    <p class="hubCredit">同名换乘以实际通道为准。点击区段展开站序。</p></section>`;
}
function metroSuggest(key,value,edit=false){
  const s=hubState(),city=metroCatalog()[s.cityIndex];
  const box=document.getElementById('metroSuggest'),q=value.trim();
  if(edit){s[key]='';document.getElementById('metroAnswer').innerHTML='';}
  const list=metroNames(city).map((n,i)=>({n,i})).filter(row=>row.n.includes(q))
    .sort((a,b)=>Number(b.n===q)-Number(a.n===q)||Number(b.n.startsWith(q))-Number(a.n.startsWith(q))).slice(0,12);
  box.innerHTML=list.map(v=>`<button onclick="pickMetroName('${key}',${v.i})">${esc(v.n)}</button>`).join('')||
    '<p class="help">未找到该地铁站，请试试简短站名。</p>';
}
function pickMetroName(key,i){
  const s=hubState();s[key]=metroNames(metroCatalog()[s.cityIndex])[i];s.focus=s[key];s.line=-1;
  redrawHub();
}
function selectMetroLine(i){
  const s=hubState();s.line=i;s.focus='';
  redrawHub();
  if(i>=0)document.querySelector('.metroPlot,.metroWalk')?.scrollIntoView({block:'start'});
}
function useMetroStop(key,i){
  const s=hubState();s[key]=metroCatalog()[s.cityIndex].lines[s.line].stops[i][0];redrawHub();
}
function toggleMetroStop(i){
  const s=hubState(),name=metroCatalog()[s.cityIndex].lines[s.line].stops[i][0];
  const root=document.querySelector('.transitRoot');
  s.focus=s.focus===name?'':name;
  const old=root.querySelectorAll('.metroStep')[i].getBoundingClientRect().top;
  root.innerHTML=hubContent(s);
  const btn=root.querySelectorAll('.metroStep')[i],modal=document.querySelector('#hubDialog[open]');
  (modal||window).scrollBy(0,btn.getBoundingClientRect().top-old);
  if(s.focus)btn.scrollIntoView({block:'nearest'});
}
function swapMetro(){
  const s=hubState();[s.origin,s.dest]=[s.dest,s.origin];redrawHub();
}
function stationAccess(name){
  if(!name)return '';
  return `<button class="stationAccess" data-hub="${esc(name)}" onclick="openStationHub(this.dataset.hub)">${railIcon('station')}${esc(displayStation(name))} · 外观与接驳 ${railIcon('angle')}</button>`;
}
function metroSource(){
  const m=window.METRO_DATA;
  return `<p class="hubCredit">离线线路示意 · ${esc(m?.asOf)} · ${sourceLink(m?.url,m?.source)||esc(m?.source)}。含分支线及部分其他轨道交通。同名站换乘仅供参考，首末班、站内通道及临时调整请查运营公告。</p>`;
}
