// Date-bound rail discovery. Only stopping stations can be starting points,
// destinations or meeting places. No quotes, speed-derived times or ticket stock.
const range09=(()=>{
 const city=name=>stationBook[stationIndex.get(stationName(name))]?.[1]||stationName(name);
 function point(name){
   const station=stationBook[stationIndex.get(stationName(name))];
   if(station&&Number.isFinite(station[3])&&Number.isFinite(station[4]))return station.slice(3,5);
   const stop=window.RAIL_SERVICES?.stations?.find(s=>s.name===name);
   return stop?[stop.lon,stop.lat]:null;
 }
 function dayLegs(runs,day,from,after=-1,back=false){
   const out=[];
   for(const r of runs){
     if(r.date!==day||!/^G\d+$/.test(r.code))continue;
     for(let i=0;i<r.stops.length-1;i++){
       const a=r.stops[i],dep=serviceMinutes(a.dep);
       if(dep===null||dep<=after||(!back&&city(a.name)!==from))continue;
       for(let j=i+1;j<r.stops.length;j++){
         const b=r.stops[j],arr=serviceMinutes(b.arr);
         if(arr===null||arr<=dep||(back&&city(b.name)!==from)||city(a.name)===city(b.name))continue;
         out.push({day,code:r.code,from:a.name,to:b.name,dep:a.dep,arr:b.arr,start:dep,end:arr,
           min:arr-dep,url:r.url,city:city(b.name)});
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
 function pairs(legs,others,back){
   const stops=new Map(),out=[];
   for(const b of others){
     const n=back?b.from:b.to;
     if(!stops.has(n))stops.set(n,[]);
     stops.get(n).push(b);
   }
   for(const a of legs)for(const b of stops.get(a.to)||[]){
     if(a.code===b.code&&a.day===b.day)continue;
     if(back&&a.from!==b.to)continue;
     const stay=(Date.parse(b.day)-Date.parse(a.day))/60000+b.start-a.end;
     if(back&&stay<120)continue;
     out.push({a,b,stay,delta:Math.abs(a.min-b.min),gap:Math.abs(a.end-b.end)});
   }
   return out;
 }
 function meet(a,b,waitFirst=false){
   const all=pairs(a,b,false);
   all.sort((x,y)=>(waitFirst?x.gap-y.gap||x.delta-y.delta:x.delta-y.delta||x.gap-y.gap)||x.a.end-y.a.end);
   return distinct(all,x=>x.a.to);
 }
 function weekend(out,back,hours){
   const all=pairs(out.filter(t=>t.min<=hours*60),back.filter(t=>t.min<=hours*60),true);
   all.sort((x,y)=>y.stay-x.stay||(x.a.min+x.b.min)-(y.a.min+y.b.min));
   return distinct(all,x=>x.a.city);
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
   start:first,back:new Date(Date.parse(first)+86400000).toISOString().slice(0,10),limit:'',extra:'',hours:'5',year:'',time:4,rank:'fair',build:-1};
 const runs=withUpdates08(window.RAIL_SERVICES).filter(r=>r.code.startsWith('G'));
 const cities=[...new Set(runs.flatMap(r=>r.stops.map(s=>R.city(s.name))))];
 const fees=new Map();
 let choices=[],plot;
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
     html=`<form class="raInputs">${html}<datalist id="raCities">${cities.map(x=>'<option value="'+esc(x)+'"></option>').join('')}</datalist><button class="primary">更新方案</button></form>`;
     if(tab==='circle')html+=picks('time',[[1,'1 小时'],[2,'2 小时'],[4,'4 小时']],s.time);
   }else if(tab==='build')html=picks('stage',[[-1,'全部'],[0,'已运营'],[1,'建设'],[2,'规划']],s.build);
   else{
     const years=[...new Set(record.filter(r=>r.footprint&&r.day<=today).map(r=>r.day.slice(0,4)))].sort().reverse();
     html=options('year','足迹年份',[['','所有年份'],...years.map(y=>[y,y+' 年'])]);
   }
   form.innerHTML=html;
   const f=q('form');
   if(f){
     f.onsubmit=e=>{e.preventDefault();refresh();};
     f.oninput=()=>{body.innerHTML='<p>条件已修改，请更新方案。</p>';};
     f.onchange=()=>{if(f.checkValidity())refresh();};
   }
   if(tab==='heat')q('select').onchange=e=>{s.year=e.target.value;refresh();};
   refresh();
 }
 function leg(l){
   const i=choices.push(l)-1;
   return `<div class="raLeg"><div><b>${esc(l.code)}　${l.dep} → ${l.arr}</b>
     <small>${esc(l.from)} → ${esc(l.to)} · ${serviceDuration(l.min)}</small>
     <small>${l.day}　${sourceLink(l.url,'12306 时刻')}</small></div>
     <button data-route="${i}">带入首页</button></div>`;
 }
 function refresh(){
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
     const projects=[
       ['已运营','京沪高铁','北京南','上海虹桥',[[116.37,39.86],[116.89,36.67],[117.29,34.26],[118.79,31.97],[121.32,31.2]],'2026-12-09 · 新华网','https://www.xinhuanet.com/fortune/20261209/28ae8113f2f440efb4aa8d5c58dd18ab/c.html','已通车，调图后请按出行日期核对车次。'],
       ['建设','川藏铁路雅林段','雅安','林芝',[[103,30],[101.96,30],[100.27,30],[97.17,31.14],[95.76,29.86],[94.36,29.65]],'2020-09-29 · 国家发改委批复','https://zfxxgk.ndrc.gov.cn/web/iteminfo.jsp?id=17267','雅安至林芝段于 2020 年开工。图示为主要节点，批复不代表开通。'],
       ['规划','京港（台）通道 · 规划示例','北京','香港',[[116.4,39.9],[115.98,36.46],[115.81,32.89],[116,29.7],[114.93,25.83],[114.17,22.3]],'2016 年 · 中长期铁路网规划','https://www.ndrc.gov.cn/xxgk/zcfb/ghwb/201607/t20160720_962188_ext.html','只展示规划文件中的京港方向。部分区段已经通车，各段进度不同。']
     ];
     let cards='';
     projects.forEach(([status,name,a,b,path,label,url,note],i)=>{
       if(s.build!==-1&&s.build!==i)return;
       points.push({label:a,p:path[0],index:i},{label:b,p:path.at(-1),index:i});
       lines.push({path,index:i,dash:[[],[8,5],[2,5]][i],width:3});
       cards+=`<article><b>${['实线','虚线','点线'][i]} · ${status}　${name}</b><p>${note}</p>${sourceLink(url,label)}</article>`;
     });
     return display('铁路建设 · 资料选读','仅展示三则公开资料对应的线路或通道示意。规划采用历史文件口径，未接入实时工程进度。',cards);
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
   const legs=R.dayLegs(runs,day,a,cutoff(day));
   let cards='',title='',explain='';
   if(tab==='circle'){
     const rows=R.reach(legs,s.time);
     title=s.time+' 小时内 · '+rows.length+' 个目的地';
     explain='按车上时间筛选，每城仅列最快一趟。';
     for(const l of rows){
       arc(l,0);cards+=`<article><b>${esc(l.city)}</b>${leg(l)}</article>`;
     }
   }else if(tab==='meet'){
     const rows=R.meet(legs,R.dayLegs(runs,day,b,cutoff(day)),s.rank==='near');
     title=rows.length+' 座可会合车站';
     explain='按同一到达站配对。蓝线为甲方，紫线为乙方。';
     for(const {a:x,b:y,delta,gap} of rows){
       arc(x,0);arc(y,2);
       cards+=`<article><b>${esc(x.to)} · 乘车时长差 ${delta} 分钟</b><p>${gap?(x.end<y.end?'甲':'乙')+'方先到，需等 '+gap+' 分钟':'预计同时到站'}</p>${leg(x)}${leg(y)}</article>`;
     }
   }else{
     const rows=R.weekend(legs,R.dayLegs(runs,s.back,a,cutoff(s.back),true),+s.hours);
     title=rows.length+' 个周末往返目的地';
     explain='仅列原站往返、当地停留至少两小时的组合。各城优先展示停留最久一组，停留时间含出入站。报价请手填，未接入票价。';
     for(const {a:x,b:y,stay} of rows){
       arc(x,0);
       const key=JSON.stringify([day,s.back,x.code,y.code,x.from,x.to]),price=fees.get(key)||'';
       cards+=`<article><b>${esc(x.city)} · 停留 ${serviceDuration(stay)}</b>${leg(x)}${leg(y)}
         <label>核实的往返票价（元）<input type="number" ${money} data-fee="${esc(key)}" value="${esc(price)}" placeholder="输入两张票价之和"></label>
         <strong>${s.limit?R.cost(s.limit,s.extra,price):'填写总预算可计算余额'}</strong></article>`;
     }
   }
   const absent=[...new Set(weekend?[day,s.back]:[day])].filter(date=>!runs.some(r=>r.date===date));
   if(!cards){
     title=absent.length?'未收录 '+absent.join('、')+' 的 G 字头时刻':'现有样本中没有匹配组合';
     cards='<article>请调整城市、时间或补充车次。仅使用已核实的经停站，未匹配不代表没有车。<div class="raLinks"><button data-add>查单趟车次</button><button data-book>去 12306 ↗</button></div></article>';
     if(!weekend&&day===offsetDate(0)&&runs.some(r=>r.date===offsetDate(1))){
       const later=R.dayLegs(runs,offsetDate(1),a);
       const count=tab==='circle'?R.reach(later,s.time).length:R.meet(later,R.dayLegs(runs,offsetDate(1),b),s.rank==='near').length;
       if(count)cards='<button data-tomorrow class="wide primary">查看明天 · '+offsetDate(1).slice(5)+' · '+count+' 个结果</button>'+cards;
     }
   }
   display(title,explain+' '+day+(weekend?' 至 '+s.back:'')+' · 铁路 12306 本机 G 字头样本，已排除今天已过发车时间的车。虚线仅连接端点，余票请另查。',cards);
 }
 body.oninput=e=>{
   const el=e.target;if(!el.dataset.fee)return;
   fees.set(el.dataset.fee,el.value);
   el.closest('article').querySelector('strong').textContent=s.limit?R.cost(s.limit,s.extra,el.value):'填写总预算可计算余额';
 };
 d.addEventListener('click',e=>{
   const button=e.target.closest('button');if(!button)return;
   const k=button.dataset;
   if(k.page){tab=k.page;render();d.scrollTop=0;}
   if(k.time){s.time=+k.time;render();}
   if(k.stage){s.build=+k.stage;render();}
   if('tomorrow'in k){s.day=offsetDate(1);render();d.scrollTop=0;}
   if('book'in k)booking();
   if('add'in k){closeRailDialog(d);timetableLookup08();}
   if('route'in k){
     const l=choices[Number(k.route)];if(!l)return;
     trip={from:l.from,to:l.to,day:l.day,train:l.code,serviceDate:l.day,deadline:''};
     question='';needsParse=false;invalidateDraft();closeRailDialog(d);go('plan');confirmTrip();
   }
 });
 render();
 if(window.ResizeObserver){
   const resize=new ResizeObserver(draw);resize.observe(d);
   d.addEventListener('close',()=>resize.disconnect(),{once:true});
 }
}

