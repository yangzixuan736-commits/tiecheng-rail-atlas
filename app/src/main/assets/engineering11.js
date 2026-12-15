// Numbers refer to the scope of the CREC project report on the selected card.
// An empty field means there was no substantiated value for that scope.
const engineering11=(()=>{
 const articles='https://www.crecg.com/web/xwzx61/gsyw87/',key='tc-crec11';
 const facts={
 '兰张高铁':['约 498','','','东大山隧道约 3,996 米，属武张段控制性工程。','长度按兰州至张掖全线统计。'],
 '合武高铁':['约 360',350,'','庐安特大桥长约 33.6 公里，经肥西县。'],
 '天陇铁路':['','','','渭河特大桥全长约 2,111 米。'],
 '通苏嘉甬高铁':[300.95,350,11,'通张段先行铺轨，正线里程按新建部分计。'],
 '渝万高铁':['约 251',350,'','忠县站站西大桥长 392 米，是配套道路工程。'],
 '焦平铁路':[230.488,350,'','洛阳黄河公铁大桥约 13.36 公里。'],
 '柳梧铁路':[238.167,160,'','其中站前 3 标段有 6 座桥、4 座隧道。'],
 '兰合铁路':[183.33,200,'','其中新建正线 147.4 公里。','按 2026 年 11 月报道，计划 2027 年底具备开通运营条件，实际开通以公告为准。'],
 '津潍高铁':['',350,'','','报道预计东营至北京用时将缩短至 2 小时以内。'],
 '深江铁路':[116.12,'','','石岐河特大桥长约 888 米。'],
 '平漯周高铁':['',350,'','','报道预计平顶山、漯河、周口三市可实现 1 小时通达。'],
 '淮蚌高铁':['约 161',350],'淮阜高铁':['约 142.5',350],'巢马城际铁路':['约 61',350],
 '黄百铁路':['约 315',160,'','红水河铁路大桥主跨 570 米。'],
 '甬舟铁路':['','','','西堠门公铁两用大桥主跨 1,488 米。'],
 '西康高铁':[171,350,'','秦岭太兴山隧道约 18.83 公里。','据开通报道，西安至安康最快由约 3 小时缩短至 45 分钟。'],
 '宜兴高铁':[108.38,350,'','','报道预计兴山至宜昌约 20 分钟。'],
 '宁象市域铁路':[61.45,'',10,'象山港跨海大桥全长 8.276 公里。','最高运行时速 160 公里。'],
 '京通铁路 · 怀柔北至隆化':[187.3]
 };
 const stages=['规划','批复','开工','施工','铺轨','联调联试','试运行','已开通'];
 const phase=r=>!r.cite?(r.stage===1?'建设标注':'拟建标注'):r.stage===0?'已开通':r.stage===2?'规划':/批复/.test(r.note)?'批复':/试运行/.test(r.note)?'试运行':/联调联试/.test(r.note)?'联调联试':/铺轨/.test(r.note)?'铺轨':/动态检测/.test(r.note)?'动态检测':/开工/.test(r.note)?'开工':'施工';
 const valid=a=>Array.isArray(a)&&a.length===3&&typeof a[0]==='string'&&/^20\d{2}-\d\d-\d\d$/.test(a[0])&&typeof a[1]==='string'&&a[1].length<=130&&typeof a[2]==='string'&&/^\d{19}$/.test(a[2]);
 function read(){try{return JSON.parse(localStorage.getItem(key)||'[]').filter(valid).slice(0,100);}catch{return [];}}
 let news=read();
 function parse(html){
   if(typeof html!=='string'||html.length>1048576)throw Error();
   const matches=html.matchAll(/<a\s+href="\/web\/xwzx61\/gsyw87\/(\d{19})\/index\.html"[^>]{0,400}>([^<>]{1,130})<\/a>\s*<span>(20\d\d-\d\d-\d\d)<\/span>/gi);
   let total=0;const results=[];
   for(const [,id,title,date] of matches){
      total++;
      if(/高铁|铁路|车站|客专|城际|列车|铁路桥/.test(title))results.push([date,title.trim(),id]);
   }
   if(!total)throw Error();
   return results;
 }
 function links(items){
   return items.map(([day,title,id])=>'<p>'+esc(day)+' · '+sourceLink(articles+id+'/index.html',title)+'</p>').join('');
 }
 function panel(root,redraw){
   const area=document.createElement('details');area.className='news11';
   area.innerHTML=`<summary>工程快讯 · 中国中铁</summary><p>查看公司要闻首屏中的铁路报道。标题匹配只作线索，工程阶段按核实资料展示。</p>
    <button type="button">联网更新快讯</button><p role="status"></p><div></div>${sourceLink(articles+'index.html','全部公司要闻')}`;
   root.append(area);
   const out=area.querySelector('div'),status=area.querySelector('[role=status]');
   out.innerHTML=links(news);
   area.querySelector('button').onclick=async e=>{
     const b=e.currentTarget;b.disabled=true;status.textContent='正在查询中国中铁…';
     try{
       const url=articles+'index.html';
       const text=window.RailAndroid?.optionalData?await native08('optionalData',url):await (await fetch(url,{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(12000)})).text();
       const latest=parse(text);
       const keep=[...new Map([...latest,...news].map(a=>[a[2],a])).values()].sort((a,b)=>b[0].localeCompare(a[0])).slice(0,100);
       localStorage.setItem(key,JSON.stringify(keep));news=keep;out.innerHTML=links(news);
       status.textContent='本次匹配 '+latest.length+' 则报道 · '+offsetDate(0);
       if(root.isConnected)redraw();
     }catch{status.textContent='未取得更新，保留本机资料。可打开下方原文目录。';}
     finally{b.disabled=false;}
   };
 }
 function archive(r){
   const [km,v,count,major,impact]=facts[r.name]||[];
   const name=phase(r),article=r.cite;
   const extra=[...new Map(news.concat(press11).map(x=>[x[2],x])).values()].filter(x=>(x[1].includes(r.name.split(' · ')[0])||r.name==='通苏嘉甬高铁'&&x[1].includes('通甬高铁'))&&!(article?.[2]||'').includes(x[2]));
   const col=(n,label)=>'<span><small>'+label+'</small><b>'+esc(n||'待核实')+'</b></span>';
   const detail=(major||impact)?'<p>'+esc((major||'')+(impact||''))+'</p>':'';
   const when=article?.[0]||window.BUILD_ROUTES10.date;
   const events=extra.slice(0,10).map(([d,t])=>[d,t]);
   if(r.name==='京沪高铁')events.push(['2011-06-30','全线开通']);
   if(r.name==='西康高铁'||r.name==='雄商高铁'||r.name==='宜兴高铁'||r.name==='铁伊高铁')events.push(['2026-09-28','开通运营']);
   if(r.name==='宁象市域铁路')events.push(['2026-09-22','开通运营']);
   if(r.name==='兰合铁路')events.push(['2026-11-17','首对长轨铺设']);
   events.push([when,article?name+' · 文献发布':name+' · 地图快照']);
   events.sort((a,b)=>a[0].localeCompare(b[0]));
   const profile=profileRoutes11.some(t=>t[0]===r.name)||r.labels?.includes(' ');
   return `<section class="archive11"><div class="phase11">${name} · ${when}</div>
    ${(km||v||count)?'<div class="trio11">'+col(km,'线路长度 km')+col(v,'设计 km/h')+col(count,'车站数')+'</div>':'<small>尚无核实的线路参数</small>'}
    ${detail}<div class="timeline11" tabindex="0" aria-label="工程资料时间轴">${events.map(([t,label])=>'<span>'+esc(t)+'<b>'+esc(label)+'</b></span>').join('')}</div>
    ${extra.length?'<details><summary>相关报道 · '+extra.length+'</summary>'+links(extra)+'</details>':''}
    ${profile?'<button type="button" class="wide" onclick="openProfile11(this.dataset.profile)" data-profile="'+esc(r.name)+'">查看沿线节点与地形 ›</button>':''}</section>`;
 }
 return {phase,stages,parse,panel,archive,designSpeed:name=>facts[name]?.[1]};
})();

// A terrain profile samples ground at reference points. It is not the track bed.
const profileRoutes11=[
 ['青藏铁路','西宁 德令哈 格尔木 昆仑山口 沱沱河 唐古拉山口 那曲 拉萨','昆仑山隧道、清水河特大桥。唐古拉山口铁路最高点约 5,072 米，与地形采样点不同。'],
 ['川藏铁路 · 雅林段','雅安 康定 新都桥 理塘 巴塘 左贡 八宿 波密 林芝','批复区段的沿途城镇参照。经横断山区，节点连线不代表工程选址或已开通车站。'],
 ['成昆铁路 · 既有线','成都南 眉山 峨眉 汉源 甘洛 普雄 西昌 攀枝花 元谋 广通 昆明','大渡河峡谷、沙马拉达隧道与多处展线。展示历史线路沿途节点。'],
 ['新成昆铁路','成都南 眉山 峨眉 甘洛南 越西 西昌西 攀枝花南 永仁 元谋西 广通北 昆明','经小相岭隧道穿越横断山区。'],
 ['京沪高铁','北京南 天津南 沧州西 济南西 泰安 曲阜东 枣庄 徐州东 蚌埠南 滁州 南京南 镇江南 常州北 无锡东 苏州北 昆山南 上海虹桥','济南黄河大桥、南京大胜关长江大桥、丹昆特大桥。'],
 ['拉林铁路','拉萨 贡嘎 扎囊 山南 桑日 加查 朗县 米林 林芝','穿越雅鲁藏布江河谷，沿途多次跨江。']
];
const terrainExtras11={'康定':[101.96,30.05],'昌都':[97.17,31.14],'波密':[95.76,29.86],'唐古拉山口':[91.94,32.88],'新都桥':[101.49,30.04],'理塘':[100.27,30],'巴塘':[99.1,30],'左贡':[97.84,29.67],'八宿':[96.92,30.05],'昆仑山口':[94.06,35.67],'沱沱河':[92.44,34.22]};
function altitude11(name){return typeof terrain11==='object'&&Object.hasOwn(terrain11,name)&&Number.isFinite(terrain11[name])?terrain11[name]:null;}
const landmarks11={
 '青藏铁路':{'昆仑山口':'昆仑山隧道附近','沱沱河':'沱沱河大桥附近','唐古拉山口':'铁路最高点附近'},
 '成昆铁路 · 既有线':{'汉源':'大渡河峡谷沿线','普雄':'往西昌方向经沙马拉达隧道'},
 '新成昆铁路':{'越西':'往西昌西方向经小相岭隧道'},
 '京沪高铁':{'济南西':'北京方向跨黄河','南京南':'北京方向经大胜关长江大桥','镇江南':'往上海方向经丹昆特大桥'},
 '拉林铁路':{'山南':'雅鲁藏布江河谷'}
};
function openProfile11(initial){
 const published=window.BUILD_ROUTES10.items.filter(r=>r.labels&&r.labels.split(' ').length>=2&&!profileRoutes11.some(t=>t[0]===r.name));
 const routes=profileRoutes11.concat(published.map(r=>[r.name,r.labels,r.note||'资料节点']));
 const d=toolDialog08('线路纵断面',`<select aria-label="切换线路">${routes.map(([name],i)=>'<option value="'+i+'">'+esc(name)+'</option>').join('')}</select><div class="profile11"></div>`,'profile11');
 const select=d.querySelector('select'),out=d.querySelector('.profile11');
 select.value=Math.max(0,routes.findIndex(r=>r[0]===initial));
 function draw(){
   const [name,labels,note]=routes[+select.value],r=window.BUILD_ROUTES10.items.find(t=>t.name===name);
   const names=labels.split(' '),xy=names.map(n=>terrainExtras11[n]||national10.points[n]||range09.point(n));
   const sites=landmarks11[name]||{},speed=engineering11.designSpeed(name);
   const elevations=names.map(altitude11),zs=elevations.filter(Number.isFinite);
   const spread=Math.max(1,Math.max(...zs)-Math.min(...zs));
   const x=i=>16+i*284/(names.length-1);
   const y=z=>122-(z-Math.min(...zs))/spread*96;
   let path='',dots='';
   elevations.forEach((z,i)=>{
     if(z===null)return;
     if(i&&elevations[i-1]!==null)path+='M'+x(i-1)+','+y(elevations[i-1])+' L'+x(i)+','+y(z);
     dots+=`<circle cx="${x(i)}" cy="${y(z)}" r="3" fill="currentColor"/>`;
   });
   out.innerHTML=`<h3>${esc(name)}</h3><p>${speed?'设计时速 '+esc(String(speed))+' km/h。':''}${esc(note)}</p>
     ${zs.length>1?`<svg viewBox="0 0 316 150" role="img" aria-label="节点地形海拔，数据见下表"><path d="M16 26H300M16 74H300M16 122H300" stroke="currentColor" opacity=".25" stroke-dasharray="4 4"/><path d="${path}" fill="none" stroke="currentColor" stroke-width="2.5"/>${dots}<text x="12" y="15">${Math.max(...zs)} m</text><text x="12" y="143">${Math.min(...zs)} m</text></svg>`:'<p>该区段的高程采样不足，暂不绘制曲线。</p>'}
     <p>节点等距排列，海拔取附近地形，隧道与桥面高度可能差异很大。间距为与前一点的直线距离。</p>
     <div class="row11"><b>参照点</b><b>地形海拔</b><b>间距</b></div>
     ${names.map((n,i)=>'<div class="row11"><span>'+esc(n)+'</span><span>'+(elevations[i]===null?'—':elevations[i]+' m')+'</span><span>'+(i&&xy[i-1]&&xy[i]?trackKm08([xy[i-1],xy[i]]).toFixed(1)+' km':'—')+'</span></div>'+(Object.hasOwn(sites,n)?'<div class="feature11">◆　'+esc(sites[n])+'</div>':'')).join('')}
     ${r?.cite?sourceLink(r.cite[2],r.cite[1]):''}
     <p>${sourceLink('https://open-meteo.com/en/docs/elevation-api','Open-Meteo · Copernicus DEM')} · CC BY 4.0<br>站点 © OpenStreetMap 贡献者 · 中国铁路 GTFS</p>`;
 }
 select.onchange=draw;draw();
}

