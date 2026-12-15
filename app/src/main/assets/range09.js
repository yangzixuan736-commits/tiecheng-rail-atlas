// Date-bound rail discovery. Only stopping stations can be starting points,
// destinations or meeting places. A plan cannot establish seat availability.
const range09=(()=>{
 const city=name=>typeof rail10==='object'?rail10.city(rail10.normalize(name)):stationBook[stationIndex.get(stationName(name))]?.[1]||stationName(name);
 function point(name){
   const station=stationBook[stationIndex.get(stationName(name))];
   if(station&&Number.isFinite(station[3])&&Number.isFinite(station[4]))return station.slice(3,5);
   const stop=window.RAIL_SERVICES?.stations?.find(s=>s.name===name);
   return stop?[stop.lon,stop.lat]:typeof national10==='object'?national10.points[name]||null:null;
 }
 function dayLegs(runs,day,from,after=-1,back=false){
   const out=[];
   for(const r of runs){
     if(r.date!==day||!/^[GDC]\d+$/.test(r.code))continue;
     for(let i=0;i<r.stops.length-1;i++){
       const a=r.stops[i],dep=serviceMinutes(a.dep);
       if(dep===null||dep<=after||(!back&&city(a.name)!==from))continue;
       for(let j=i+1;j<r.stops.length;j++){
         const b=r.stops[j],arr=serviceMinutes(b.arr);
         if(arr===null||arr<=dep||(back&&city(b.name)!==from)||city(a.name)===city(b.name))continue;
         out.push({day,code:r.code,from:a.name,to:b.name,dep:a.dep,arr:b.arr,start:dep,end:arr,
           min:arr-dep,via:r.stops.slice(i+1,j).map(s=>s.name),url:r.url,city:city(b.name)});
       }
     }
   }
   return out;
 }
 function distinct(list,key){
   const groups=new Map();
   for(const v of list)if(!groups.has(key(v)))groups.set(key(v),v);
   return Array.from(groups.values());
 }
 function reach(legs,h){
   const short=legs.filter(l=>l.min<=60*h).sort((a,b)=>a.min-b.min||a.end-b.end);
   return distinct(short,l=>l.city);
 }
 // Keep the best pair per result while scanning. Busy hubs can have hundreds
 // of departures per direction. Never materialize their Cartesian product.
 function pairs(legs,others,back,compare,rate=()=>0){
   const stops=new Map(),best=new Map();
   for(const b of others){
     const n=back?b.from:b.to;
     if(!stops.has(n))stops.set(n,[]);
     stops.get(n).push(b);
   }
   const diff=back&&legs.length&&others.length?(Date.parse(others[0].day)-Date.parse(legs[0].day))/60000:0;
   for(const a of legs)for(const b of stops.get(a.to)||[]){
     if(a.code===b.code&&a.day===b.day||back&&a.from!==b.to)continue;
     const stay=diff+b.start-a.end;
     if(back&&stay<120)continue;
     const row={a,b,stay,delta:Math.abs(a.min-b.min),gap:Math.abs(a.end-b.end),rank:rate(a,b)};
     const k=back?a.city:a.to;
     if(!best.has(k)||compare(row,best.get(k))<0)best.set(k,row);
   }
   return [...best.values()].sort(compare);
 }
 function meet(a,b,waitFirst=false){
   return pairs(a,b,false,(x,y)=>(waitFirst?x.gap-y.gap||x.delta-y.delta:x.delta-y.delta||x.gap-y.gap)||x.a.end-y.a.end);
 }
 function weekend(out,back,hours,rate){
   return pairs(out.filter(t=>t.min<=hours*60),back.filter(t=>t.min<=hours*60),true,
     (x,y)=>x.rank-y.rank||y.stay-x.stay||(x.a.min+x.b.min)-(y.a.min+y.b.min),rate);
 }
 function cost(limit,extra,fare){
   const cents=v=>/^\d{1,7}(\.\d{1,2})?$/.test(String(v))?Math.round(Number(v)*100):null;
   const cap=cents(limit),other=cents(extra||0),quoted=cents(fare);
   if(cap===null||other===null||(!quoted&&fare!==''&&quoted===null))return '请填写正确的金额';
   const diff=cap-other-(quoted??0),number=(Math.abs(diff)/100).toFixed(2).replace(/\.00$/,'');
   return diff<0?'超出预算 ¥'+number:(quoted===null?'往返票价上限 ¥':'预算还余 ¥')+number;
 }
 function heat(rows,year='',today=offsetDate(0)){
   const nodes=new Map(),tracks=new Map();let total=0;
   for(const t of rows){
     const f=t.footprint;
     if(!f||!t.day||t.day>today||!t.day.startsWith(year))continue;
     const a=stationName(f.from),b=stationName(f.to);
     if(!a||!b||a===b)continue;
     total++;
     const both=new Set();
     for(const n of [a,b]){
       const label=city(n),prev=nodes.get(label);
       if(!both.has(label)){
         nodes.set(label,{label,p:prev?.p||point(n),n:(prev?.n||0)+1});
         both.add(label);
       }
     }
     const [from,to]=[a,b].sort(),key=JSON.stringify([from,to,f.line]);
     if(!tracks.has(key))tracks.set(key,{from,to,line:f.line,n:0});
     tracks.get(key).n++;
   }
   const rank=m=>Array.from(m.values()).sort((a,b)=>b.n-a.n);
   const lines=new Map();
   for(const t of tracks.values()){
     if(['jinghu','jingguang'].includes(t.line))lines.set(t.line,(lines.get(t.line)||0)+t.n);
   }
   return {total,nodes:rank(nodes),tracks:rank(tracks),lines:[...lines].sort((a,b)=>b[1]-a[1])};
 }
 return {city,point,dayLegs,reach,meet,weekend,cost,heat};
})();

// Geographic sketch, fitted to the selected endpoints. Dots are known coordinates.
function rangePlot09(canvas,points,lines,national=false){
 const dots=points.filter(d=>d.p),ratio=Math.min(3,window.devicePixelRatio||1.5);
 const w=Math.max(230,canvas.clientWidth),h=200,c=canvas.getContext('2d');
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);c.scale(ratio,ratio);
 const coords=dots.map(d=>d.p);
 if(national||coords.length<2)coords.push([73,17],[135,55]);
 const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]);
 const l=Math.min(...xs),r=Math.max(...xs),t=Math.max(...ys),b=Math.min(...ys);
 const k=Math.min((w-72)/Math.max(1,r-l),(h-46)/Math.max(1,t-b)/1.22);
 const xy=([x,y])=>[w/2+(x-(l+r)/2)*k,h/2-(y-(t+b)/2)*k*1.22];
 function trace(arr,simplify){
   let last;
   for(const p of arr){
     const [x,y]=xy(p);
     if(last&&Math.hypot(last[0]-x,last[1]-y)<simplify)continue;
     if(!last)c.moveTo(x,y);else c.lineTo(x,y);
     last=[x,y];
   }
 }
 const light=document.body.dataset.theme==='silver';
 c.fillStyle=light?'#e6f1fc':'#061427';c.fillRect(0,0,w,h);
 c.beginPath();
 for(const ring of network.borders){trace(ring,1);c.closePath();}
 c.fillStyle=light?'#ccdfef':'#0e2d48';c.fill('evenodd');
 c.strokeStyle=light?'#8baec5':'#214e72';c.lineWidth=1;c.stroke();
 c.beginPath();
 for(let i=0;i<w;i+=24){c.moveTo(i,0);c.lineTo(i,h);}
 for(let i=0;i<h;i+=24){c.moveTo(0,i);c.lineTo(w,i);}
 c.strokeStyle=light?'#6c91ad30':'#599dc425';c.stroke();
 c.lineCap='round';c.lineJoin='round';
 const colors=light?['#0069a6','#b85200','#883bb8','#087164']:['#59e7ff','#ffb55f','#bd9bff','#45f0be'];
 for(const route of lines){
   if(!route.path?.length)continue;
   c.beginPath();trace(route.path,.75);
   c.setLineDash(route.dash||[]);c.strokeStyle=colors[route.index||0];c.lineWidth=route.width||2;
   c.globalAlpha=.78;c.stroke();
 }
 c.setLineDash([]);c.globalAlpha=1;
 const placed=[];
 const marks=dots.map(d=>({...d,xy:xy(d.p),rad:d.radius||4,tint:colors[d.index||0]}));
 for(const m of marks.slice().reverse()){
   const [x,y]=m.xy;
   const glow=c.createRadialGradient(x,y,0,x,y,m.rad*3);
   glow.addColorStop(0,m.tint+'ad');glow.addColorStop(1,m.tint+'00');
   c.fillStyle=glow;c.fillRect(x-m.rad*3,y-m.rad*3,m.rad*6,m.rad*6);
   c.beginPath();c.arc(x,y,m.rad,0,2*Math.PI);c.fillStyle=m.tint;c.fill();
   c.strokeStyle=light?'#fff':'#061427';c.lineWidth=1.2;c.stroke();
 }
 c.font='bold 11px sans-serif';c.textBaseline='middle';
 for(const mark of marks.slice(0,24)){
   const [x,y]=mark.xy,off=mark.rad+5,label=mark.label;
   const width=c.measureText(label).width;
   for(const [u,v] of [[x+off,y],[x-off-width,y],[x-width/2,y-off-6],[x-width/2,y+off+6]]){
     if(u<4||u+width>w-4||v<10||v>h-10||placed.some(([a,b,z])=>v>b-16&&v<b+16&&u<a+z+4&&u+width>a-4))continue;
     if(marks.some(({xy:[a,b],rad})=>Math.abs(v-b)<rad+6&&a>u-rad-2&&a<u+width+rad+2))continue;
     placed.push([u,v,width]);c.lineWidth=3;c.strokeStyle=light?'#e9f6ff':'#061427';
     c.strokeText(label,u,v);c.fillStyle=light?'#10334a':'#f1f9ff';c.fillText(label,u,v);break;
   }
 }
}

function openRange09(tab='circle'){
 const R=range09,tabs={circle:'出行圈',meet:'会合',weekend:'周末',build:'建设',heat:'热力'};
 const d=toolDialog08('铁路探索地图','<div class="raTabs"></div><div class="raForm"></div><div class="raBody"></div>','range09');
 const q=s=>d.querySelector(s),form=q('.raForm'),body=q('.raBody');
 const today=offsetDate(0),first=offsetDate((6-new Date(today).getUTCDay()+7)%7);
 const s={a:R.city(trip.from||'北京南'),b:R.city(trip.to||'上海虹桥'),day:trip.day>=today?trip.day:today,
   start:first,back:new Date(Date.parse(first)+86400000).toISOString().slice(0,10),limit:'',extra:'',hours:'5',year:'',time:4,rank:'fair',mode:'GDC',seat:'0',target:''};
 const runs=withUpdates08(window.RAIL_SERVICES);
 const feed=national10;
 let choices=[],plot,seq=0,groups=[],size=10;
 const fees=new Map();
 const status=document.createElement('div');
 status.setAttribute('role','status');status.className='status10';body.before(status);
 const note=t=>{status.textContent=t;};
 const control=()=>q('form');
 function read(){
   if(control())for(const [key,val] of new FormData(control()))s[key]=val.trim();
 }
 const ctl=(name,label,type='text',attr='')=>`<label>${label}<input name="${name}" type="${type}" value="${esc(s[name])}" ${attr}></label>`;
 const town=(name,label)=>ctl(name,label,'text','maxlength="24" list="raCities"');
 const date=(name,label)=>ctl(name,label,'date','min="'+today+'" required');
 const money='min="0" max="9999999" step="0.01" inputmode="decimal"';
 const options=(name,label,list)=>`<label>${label}<select name="${name}">${list.map(([v,n])=>`<option value="${v}" ${String(v)===s[name]?'selected':''}>${n}</option>`).join('')}</select></label>`;
 const picks=(id,list,chosen)=>`<div class="raPicks">${list.map(([k,title])=>`<button type="button" data-${id}="${k}" aria-pressed="${k===chosen}">${title}</button>`).join('')}</div>`;
 function draw(){
   const canvas=q('canvas');if(canvas&&plot)rangePlot09(canvas,...plot);
 }
 function render(){
   if(!Object.hasOwn(tabs,tab))tab='circle';
   q('.raTabs').innerHTML=picks('page',Object.entries(tabs),tab);
   let html='';
   if(['circle','meet','weekend'].includes(tab)){
     html=town('a',tab==='meet'?'甲方城市':'出发城市');
     if(tab==='meet')html+=town('b','乙方城市');
     if(tab==='weekend'){
       html+=options('hours','单程上限',[2,3,4,5,6,8].map(v=>[v,v+' 小时']))+date('start','周末出发')+date('back','返程日')+ctl('limit','总预算（元）','number',money+' placeholder="选填"')+ctl('extra','其他开销（元）','number',money+' placeholder="住宿等"');
     }else html+=date('day','乘车日');
     if(tab==='meet')html+=options('rank','优先考虑',[['fair','乘车时长接近'],['near','到站时间接近']]);
     html+=options('mode','车次类型',[['G','高铁 G'],['GDC','G / D / C'],['all','全部计划']]);
     if(tab==='weekend')html+=options('seat','预算席别',rail10.seats.map((t,i)=>[i,t]));
     html+=ctl('target',tab==='meet'?'会合城市（选填）':'目的地（选填）','text','list="raCities" maxlength="24" placeholder="全部城市"');
     const cities=[...new Set([...stationBook.map(s=>s[1]),...national10.stations.map(rail10.city)])];
     html=`<form class="raInputs">${html}<datalist id="raCities">${cities.map(x=>'<option value="'+esc(x)+'"></option>').join('')}</datalist><div class="action10"><button class="primary">更新方案</button><button type="button" data-target10>联网查时刻与票价</button></div></form>`;
     if(tab==='circle')html+=picks('time',[[1,'1 小时'],[2,'2 小时'],[4,'4 小时'],[8,'8 小时']],s.time);
     html+='<div class="feed10"></div>';
   }else if(tab==='build')html='';
   else{
     const years=[...new Set(record.filter(r=>r.footprint&&r.day<=today).map(r=>r.day.slice(0,4)))].sort().reverse();
     html=options('year','足迹年份',[['','所有年份'],...years.map(y=>[y,y+' 年'])]);
   }
   form.innerHTML=html;
   const f=q('form');
   if(f){
     f.onsubmit=e=>{e.preventDefault();refresh();};
     f.oninput=()=>{note('');size=10;seq++;body.innerHTML='<p>条件已修改，请更新方案。</p>';};
     f.onchange=()=>{if(f.checkValidity())refresh();};
   }
   if(tab==='heat')q('select').onchange=e=>{s.year=e.target.value;refresh();};
   refresh();
 }
 function leg(l){
   const i=choices.push(l)-1;
   const price=rail10.priceText(l,tab==='weekend'?s.seat:undefined);
   return `<div class="raLeg"><div><b>${esc(l.code)}　${l.dep} → ${l.arr}</b>
     <small>${esc(l.from)} → ${esc(l.to)} · ${serviceDuration(l.min)}</small>
     <small>${l.day}　${sourceLink(l.url,l.reference?'计划时刻':'12306')}</small></div>
     <button data-route="${i}">带入首页</button></div>
     ${l.via?.length?'<details class="via10"><summary>'+(l.plannedStops?'计划':'')+'中停 '+l.via.length+' 站</summary>'+l.via.map(esc).join(' · ')+'</details>':''}
     ${price?'<strong>'+price+'</strong><small>12306 成人票 · '+l.asOf+' 查询</small>':l.asOf?'<small>该席别暂无报价</small>':''}`;
 }
 function quotes(...legs){
   if(legs.some(l=>!/^([GDC])\d+$/.test(l.code)))return '<small>保留资料中的原始车次号。此类列车暂不支持自动查价。</small><button class="quote10" data-book>去 12306 查询 ↗</button>';
   const i=groups.push(legs)-1;
   return `<button class="quote10" data-price10="${i}">${legs.every(l=>l.asOf)?'刷新':'查询'}${legs.length>1?tab==='meet'?'双方':'往返':''}时刻与票价</button>`;
 }
 function refresh(){
   seq++;
   const f=q('form');
   if(f){
     if(!f.reportValidity())return;
     for(const [k,v] of new FormData(f))s[k]=v.trim();
   }
   const points=[],lines=[];
   plot=[points,lines,['heat','build'].includes(tab)];choices=[];
   const pin=(name,index=0)=>{const p=R.point(name);if(p&&!points.some(x=>x.label===name))points.push({p,index,label:name});};
   function track(a,b,index=0,line='jinghu',width=2){
     const path=typeof footprintSegment==='function'&&['jinghu','jingguang'].includes(line)?footprintSegment(a,b,line):[];
     if(path.length)lines.push({path,index,width});
     else if(R.point(a)&&R.point(b))lines.push({path:[R.point(a),R.point(b)],index,width,dash:[3,5]});
   }
   function arc(l,i){
     pin(l.from,1);pin(l.to,i);track(l.from,l.to,i);
   }
   function display(head,hint,cards){
     body.innerHTML=`<h3>${esc(head)}</h3><canvas role="img" aria-label="${esc(head)}，详见列表"></canvas><p>${esc(hint)}</p>${cards}<small>地理示意 · 地图数据 © OpenStreetMap 贡献者</small>`;
     draw();
   }
   if(tab==='build'){
     plot=null;return renderConstruction10(body);
   }
   if(tab==='heat'){
     const stats=R.heat(record,s.year);
     const labels={jinghu:'京沪高铁',jingguang:'京广高铁'};
     for(const p of stats.nodes)points.push({...p,index:p.n===stats.nodes[0].n?1:0,radius:3+6*Math.sqrt(p.n/stats.nodes[0].n)});
     for(const t of stats.tracks)track(t.from,t.to,0,t.line,1+3*t.n/stats.tracks[0].n);
     const bars=(title,rows)=>rows.length?'<article><b>'+title+'</b>'+rows.map(([k,v])=>`<div class="raRank"><span>${esc(k)}</span><meter min="0" max="${rows[0][1]}" value="${v}"></meter><b>${v}</b></div>`).join('')+'</article>':'';
     return display(stats.total+' 段已乘 · '+stats.nodes.length+' 个城市或站点',stats.total?'每段的出发与到达城市各计一次，同城不重复。橙色为最多，虚线仅连端点。缺城市或坐标时按站名列出。':'还没有足迹。请在已完成的乘车卡里登记实际乘坐区段。',
       bars('常去城市与站点',stats.nodes.map(n=>[n.label,n.n]))+bars('已确认线路',stats.lines.map(([l,n])=>[labels[l],n]))+bars('常坐区段 · 双向合计',stats.tracks.map(t=>[t.from+' ⇄ '+t.to,t.n])));
   }
   const a=R.city(s.a).replace(/市$/,''),b=R.city(s.b).replace(/市$/,'');
   const weekend=tab==='weekend',day=weekend?s.start:s.day;
   const fail=message=>{body.innerHTML='<p role="alert">'+esc(message)+'</p>';};
   if(!a||tab==='meet'&&!b)return fail('请填出发城市。');
   if(tab==='meet'&&a===b)return fail('请选择两个不同的出发城市。');
   if(weekend&&(![0,6].includes(new Date(day).getUTCDay())||![0,6].includes(new Date(s.back).getUTCDay())||s.back<day||Date.parse(s.back)-Date.parse(day)>86400000))return fail('请选择同一个周六或周日出发、同日或本周日返回的行程。');
   const now=railCalendar(),cutoff=date=>date===offsetDate(0)?now.getUTCHours()*60+now.getUTCMinutes():-1;
   const target=R.city(s.target).replace(/市$/,'');
   if(target&&(a===target||tab==='meet'&&b===target))return fail('目的地应与出发城市不同。');
   q('.feed10').innerHTML=refresh10.summary(day,s.mode);
   const load=(from,date,back=false)=>rail10.legs(date,from,back,cutoff(date),s.mode,
       R.dayLegs(runs,date,from,cutoff(date),back)).filter(l=>!target||R.city(back?l.from:l.to)===target);
   const legs=load(a,day);
   let cards='',title='',explain='',rows;
   groups=[];
   if(tab==='circle'){
     rows=R.reach(legs,s.time);
     title=s.time+' 小时内 · '+rows.length+' 个目的地';
     explain='按车上时间筛选，每城列最快一趟。';
     for(const l of rows)arc(l,0);
     for(const l of rows.slice(0,size))cards+=`<article><b>${esc(l.city)}</b>${leg(l)}${quotes(l)}</article>`;
   }else if(tab==='meet'){
     rows=R.meet(legs,load(b,day),s.rank==='near');
     title=rows.length+' 座可会合车站';
     explain='同站会合 · 蓝线为甲方，紫线为乙方。';
     for(const r of rows){arc(r.a,0);arc(r.b,2);}
     for(const {a:x,b:y,delta,gap} of rows.slice(0,size)){
       cards+=`<article><b>${esc(x.to)} · 时长差 ${delta} 分钟</b><p>${gap?(x.end<y.end?'甲':'乙')+'方先到，需等 '+gap+' 分钟':'预计同时到站'}</p>${leg(x)}${leg(y)}${quotes(x,y)}</article>`;
     }
   }else{
     const cap=s.limit===''?Infinity:Number(s.limit)-Number(s.extra);
     const score=(l,r)=>{
       const price=rail10.sum(l,r,s.seat);
       if(price===null)return Infinity;
       return price<=cap?0:2+price;
     };
     rows=R.weekend(legs,load(a,s.back,true),+s.hours,score);
     title=rows.length+' 个周末往返目的地';
     explain='原站往返，停留至少两小时。优先列两程报价均在 15 分钟内且符合预算的组合，过期及缺价仅供参考。';
     for(const r of rows)arc(r.a,0);
     for(const {a:x,b:y,stay} of rows.slice(0,size)){
       const key=JSON.stringify([day,s.back,s.seat,x.code,y.code,x.from,x.to]);
       const total=rail10.sum(x,y,s.seat),price=total??fees.get(key)??'';
       cards+=`<article><b>${esc(x.city)} · 停留 ${serviceDuration(stay)}</b>${leg(x)}${leg(y)}
         ${total?'<strong>'+rail10.seats[s.seat]+'往返 ¥'+total+'</strong>':'<details><summary>报价不全 · 可手动补充</summary><label>两张票合计（元）<input type="number" '+money+' data-fee="'+esc(key)+'" value="'+esc(price)+'"></label></details>'}
         <strong data-cost>${s.limit?R.cost(s.limit,s.extra,price):'填写总预算可计算余额'}</strong>${quotes(x,y)}</article>`;
     }
   }
   if(rows.length>size)cards+='<button data-more10 class="wide">再看 '+Math.min(10,rows.length-size)+' 个结果</button>';
   if(!cards){
     title='当前条件下没有匹配方案';
     cards='<article>可改用 G / D / C、增大时长或指定城市联网核对。未匹配不代表没有列车。<div class="raLinks"><button data-add>查单趟车次</button><button data-book>去 12306 ↗</button></div></article>';
     if(!weekend&&day===offsetDate(0))cards='<button data-tomorrow class="wide primary">查看明天 · '+offsetDate(1).slice(5)+'</button>'+cards;
   }
   if(weekend&&s.back>national10.info.denseLast)explain+=' 返程日资料较少。';
   display(title,explain+' '+day+(weekend?' 至 '+s.back:'')+' · 仅同日上下车，已排除过点车次。虚线连接端点。票价随日期浮动，余票以 12306 为准。',cards);
 }
 async function directory10(button){
   const token=seq,from=R.city(s.a).replace(/市$/,''),other=tab==='meet'?R.city(s.b).replace(/市$/,''):'';
   const day=tab==='weekend'?s.start:s.day;
   if(!from||tab==='meet'&&(!other||other===from))return note('请核对出发城市。');
   button.disabled=true;note('正在查询 12306 始发终到目录…');
   try{
     const rows=await rail10.terminals(day,from,other,s.mode);
     if(token!==seq||!d.open)return;
     note(rows.length?(other?'双方始发车的共同终点':'出发城市始发车的终点')+' · '+rows.length+' 站。点选后查该城市的时刻和票价。这里只列 G / D / C 目录，沿途停靠另查。':'该目录没有匹配的始发终到站。可输入目的地直接联网查经停车。');
     const list=document.createElement('div');list.className='terminals10';
     for(const [name] of rows){
       const pick=document.createElement('button');pick.textContent=name;
       pick.onclick=()=>{control().elements.target.value=name;size=10;refresh();button.click();};
       list.append(pick);
     }
     status.append(list);
   }catch(e){if(token===seq)note(e.message);}
   finally{button.disabled=false;}
 }
 async function lookup(button,legs){
   if(!legs.length)return;
   const n=seq,caption=button.textContent;
   if(legs.some(l=>!l.from||!l.to))return note('未匹配城市，请输入完整车站名。');
   button.disabled=true;button.textContent='正在向 12306 查价…';note('正在向 12306 查询所选日期和区段…');
   const results=await Promise.allSettled(legs.map(l=>rail10.get(l.day,l.from,l.to)));
   button.disabled=false;button.textContent=caption;
   if(n!==seq||!d.open)return;
   const fail=results.find(r=>r.status==='rejected');
   const count=results.reduce((v,r)=>v+(r.value||0),0);
   const message=(count?'12306 返回 '+count+' 条同城站间记录，已按条件重排。':'')+
      (fail?fail.reason.message:!count?'未返回可核验的同日动车组记录，保留计划参考。':'具体票价按上下车站及席别匹配。');
   const detail=legs.filter(l=>l.code).map(l=>{
     const next=rail10.route(l.day,l.from,l.to).find(x=>x.code===l.code);
     return l.code+' '+(next?rail10.priceText(next,tab==='weekend'?s.seat:undefined)||'暂无所选席别票价':'未返回该区段票价');
   });
   note([message,...detail].join(' '));refresh();status.scrollIntoView({block:'nearest'});
 }
 async function change(kind,file){
   note(kind==='reset'?'正在恢复…':'正在更新全国铁路时刻，完成前仍可使用原版…');
   const text=await refresh10.update(kind,file);if(!d.open)return;
   read();render();note(text);
 }
 form.addEventListener('change',e=>{if(e.target.matches('[data-zip10]')&&e.target.files?.[0])change('web',e.target.files[0]);});
 body.oninput=e=>{
   const el=e.target;if(!el.dataset.fee)return;
   fees.set(el.dataset.fee,el.value);
   el.closest('article').querySelector('[data-cost]').textContent=s.limit?R.cost(s.limit,s.extra,el.value):'填写总预算可计算余额';
 };
 d.addEventListener('click',e=>{
   const button=e.target.closest('button');if(!button)return;
   const k=button.dataset;
   if(k.page){read();note('');size=10;tab=k.page;render();d.scrollTop=0;}
   if(k.time){read();note('');size=10;s.time=+k.time;render();}
   if('more10'in k){const top=d.scrollTop;size+=10;refresh();d.scrollTop=top;}
   if('price10'in k)lookup(button,groups[+k.price10]||[]);
   if('target10'in k){
     if(!control()?.reportValidity())return;
     read();
     if(!s.target){directory10(button);return;}
     const stop=v=>rail10.station(v.replace(/市$/,''));
     const a=stop(s.a),b=stop(s.b),to=stop(s.target),day=tab==='weekend'?s.start:s.day;
     if(!a||!to||tab==='meet'&&!b||R.city(a)===R.city(to)||tab==='meet'&&(R.city(a)===R.city(b)||R.city(b)===R.city(to)))return note('请核对出发和到达城市。');
     const tasks=[{day,from:a,to}];
     if(tab==='meet')tasks.push({day,from:b,to});
     if(tab==='weekend')tasks.push({day:s.back,from:to,to:a});
     lookup(button,tasks);
   }
   if('sync10'in k)change('sync');
   if('reset10'in k)change('reset');
   if('clear10'in k){rail10.clear();note('已清除本机联网查价记录。');refresh();}
   if('tomorrow'in k){s.day=offsetDate(1);render();d.scrollTop=0;}
   if('book'in k)booking();
   if('add'in k){closeRailDialog(d);timetableLookup08();}
   if('route'in k){
     const l=choices[Number(k.route)];if(!l)return;
     trip={from:l.from,to:l.to,day:l.day,train:l.code,serviceDate:l.verified?l.day:'',deadline:''};
     question='';needsParse=false;invalidateDraft();closeRailDialog(d);go('plan');confirmTrip();
   }
 });
 render();
 const initial=seq;refresh10.ready.then(()=>{if(d.open&&initial===seq&&feed!==national10)render();});
 const expire=()=>{if(d.open&&tab==='weekend')refresh();};
 window.addEventListener('fare14expired',expire);
 d.addEventListener('close',()=>window.removeEventListener('fare14expired',expire),{once:true});
 if(window.ResizeObserver){
   const resize=new ResizeObserver(draw);resize.observe(d);
   d.addEventListener('close',()=>resize.disconnect(),{once:true});
 }
}

