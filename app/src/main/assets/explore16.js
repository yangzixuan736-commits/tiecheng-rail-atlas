// 逐光远行 · local travel replay. Times are Beijing civil time.
// GPS samples, reconstructable plans and illustrative straight lines never mix.
const explore16=(()=>{
 const ice='#63edee',gold='#ffbe77',blue='#89baff',dark='#071628';
 const numeric=Number.isFinite,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const local=t=>new Date(t+28800000).toISOString(),hm=t=>local(t).slice(11,16);
 const fmt=replay11.hhmm;
 const at=(day,m)=>Date.parse(day+'T00:00:00+08:00')+m*60000;
 const option=(title,i)=>'<option value="'+i+'">'+esc(title)+'</option>';
 const tap=(id,label,style='')=>'<button type="button" class="'+style+'" data-x16="'+id+'">'+label+'</button>';
 const duo=(...s)=>'<div class="xPair16">'+s.join('')+'</div>';
 const launch=(name,html,id)=>{
  const d=toolDialog08(name,'<section class="mod12 x16">'+html+'</section>',id);
  const q=s=>d.querySelector(s),b=id=>q('[data-x16="'+id+'"]');
  const on=(id,fn)=>{b(id).onclick=fn};
  return {d,q,b,on};
 };
 function hub(){
  const list=[
   [map15.isStars()?'退出星轨':'星轨夜航','夜间灯光 · 计划模拟',()=>{
     closeRailDialog(d);if(page!=='atlas')selectTab('atlas');
     map15.stars(!map15.isStars());if(map15.isStars()&&camera.z>=8)mapHome();
   }],
   ['跟车视角','随计划或定位记录移动',()=>viewer(null,true)],
   ['地形剖面','旋转群山与河谷',()=>openAtlas12('terrain')],
   ['摄影计划','顺逆光 · 车次 · 能见度',photo],
   ['建设进度','工程与公开节点',()=>openAtlas12('build')],
   ['探索进度','点亮与补线',()=>openExplore15('collection')],
   ['回忆地图','按年份回放 · GIF',openReplay14],
   ['沿线天气','按日期查看预报',()=>openMaps13('weather')],
   ['变迁档案','新旧线与工程',archive],
   ['更多专题','等时圈 · 地区 · 地球',()=>openExplore15('more')]
  ];
  const {d,on}=launch('星轨地图','<div class="xBrand16"><small>TIECHENG　/　JOURNEY</small><h2>逐光远行</h2><p>沿时间轴重温旅行，寻找沿途工程与照片。</p>'+tap('play','我的旅行回放　›','primary')+'</div>'+
   duo(...list.map(([n,note],i)=>tap('mode'+i,'<b>'+n+'</b><small>'+note+'</small>','xMode16')))+
   '<small>星轨仅改变当前会话的夜景与演示。列车按收录时刻抽样模拟。天气与摄影预报需手动联网。</small>','hubMap16');
  on('play',()=>viewer());list.forEach((v,i)=>on('mode'+i,()=>v[2]()));
 }
 function itinerary(t){
  const fp=t.footprint||t;
  const from=rail10.normalize(fp.from),to=rail10.normalize(fp.to);
  // Never apply the original plan's times to edited boarding/alighting stops.
  const sameStart=from===rail10.normalize(t.from),sameEnd=to===rail10.normalize(t.to);
  const c=daybookDefaults(t);
  if(!sameStart)c.dep='';
  if(!sameEnd)c.arr=c.arrDay='';
  const route=sun12.travel(t.day,t.train,from,to,c);
  if(!route?.spans?.length)return;
  const manual=route.type.includes('直线');
  const mapped=route.spans.filter(s=>route.pos(s.start)?.mapped).length;
  const direct=mapped!==route.spans.length;
  const kind=manual?(c.verified||c.arrVerified?'参考时刻':'记录时刻')+' · 上下车站直线示意':
    route.type+(direct?(mapped?' · 部分站间示意':' · 站间示意'):' · 简化轨迹');
  const pts=[],stations=[],moments=[];
  const add=(m,p)=>{
   if(!p||!numeric(p.x)||!numeric(p.y))return;
   const h=!direct&&p.x>=69&&p.x<139&&p.y>=12&&p.y<=55?atlas12.height(p.x,p.y):null;
   pts.push({lon:p.x,lat:p.y,t:at(t.day,m),alt:h,speed:direct?null:p.speed??null});
  };
  for(const s of route.spans){
   stations.push({n:s.from,t:at(t.day,s.start)});
   moments.push(...[s.start,s.end-.001]);
  }
  stations.push({n:to,t:at(t.day,route.end)});
  // Retain dwell boundaries even for long multi-night journeys.
  const count=clamp(Math.ceil((route.end-route.start)*2),80,1350);
  for(let j=0;j<count;j++)moments.push(route.start+j/count*(route.end-route.start));
  for(const m of [...new Set(moments)].sort((a,b)=>a-b))add(m,route.pos(m));
  const xy=atlas12.point(to);
  if(xy)add(route.end,{x:xy[0],y:xy[1],speed:0});
  if(pts.length<2)return;
  const marks=direct?[]:sun12.model(t.day,route).marks.map(v=>({n:v.label,note:v.side+' · 位置近似',t:at(t.day,v.minute)}));
  if(!direct&&sameStart&&sameEnd)for(const {s,minute} of scenicStops09(t).items){
   if(s[2]!=='桥梁'||marks.some(v=>v.n===s[1]))continue;
   const tmark=at(t.day,minute);
   if(tmark>=pts[0].t&&tmark<=pts.at(-1).t)marks.push({n:s[1],note:s[3],t:tmark});
  }
  return {pts,stations,marks:marks.sort((a,b)=>a.t-b.t),kind,direct,title:from+' → '+to,code:t.train||''};
 }
 function gps(row){
  if(!row?.pts?.length||row.pts.length>18000)return;
  let last;
  const pts=[];
  for(const p of row.pts){
   if(!p||![p.lon,p.lat,p.t].every(numeric)||Math.abs(p.lon)>180||Math.abs(p.lat)>90||p.t<0||p.t>864000000000000||last&&last.t>=p.t)return;
   pts.push({...p,gap:!last||p.gap||p.t-last.t>20000});
   last=p;
  }
  if(pts.length<2)return;
  const marks=[];
  for(const [n,lon,lat] of [['南京大胜关长江大桥',118.642,31.964],['钱塘江大桥',120.149,30.19],['阳澄湖',120.805,31.421],['黄鹤楼',114.302,30.544]]){
   let near=4,best;
   for(const p of pts){const km=gps13.distance(p,{lon,lat});if(km<near){near=km;best=p;}}
   if(best)marks.push({n,t:best.t,note:'靠近参考点约 '+near.toFixed(1)+' km，不能确认途经'});
  }
  return {pts,marks:marks.sort((a,b)=>a.t-b.t),stations:[],gps:true,title:'我的定位记录',kind:'本机定位 · 断点不连线'};
 }
 function position(pts,t){
  let lo=0,hi=pts.length-1;
  while(hi-lo>1){const j=(hi+lo)>>1;if(pts[j].t>t)hi=j;else lo=j}
  if(t>=pts[hi].t)return {i:hi,p:pts[hi]};
  const a=pts[lo],b=pts[hi];
  if(b.gap&&t>a.t)return {i:lo,p:null};
  const k=clamp((t-a.t)/(b.t-a.t),0,1);
  return {i:lo,p:{...a,lon:a.lon+(b.lon-a.lon)*k,lat:a.lat+(b.lat-a.lat)*k}};
 }
 function prepare(data){
  const {pts}=data,min=pts[0].t,max=pts.at(-1).t;
  const box=[180,90,-180,-90],drawPts=[],step=Math.max(1,Math.ceil(pts.length/(ecoMap11()?600:1800)));
  pts.forEach((p,i)=>{
   box[0]=Math.min(box[0],p.lon);box[1]=Math.min(box[1],p.lat);
   box[2]=Math.max(box[2],p.lon);box[3]=Math.max(box[3],p.lat);
   if(i%step===0||i===pts.length-1||p.gap||pts[i+1]?.gap)drawPts.push(p);
  });
  const profile=document.createElement('canvas');profile.width=720;profile.height=176;
  const ctx=profile.getContext('2d');
  const tx=t=>38+644*(t-min)/(max-min);
  ['speed','alt'].forEach((k,i)=>{
   let a=Infinity,b=-Infinity;
   for(const v of pts)if(numeric(v[k])){a=Math.min(a,v[k]);b=Math.max(b,v[k]);}
   const y=i*84+8;ctx.fillStyle='#173953';ctx.fillRect(38,y+68,644,1);
   ctx.fillStyle=i?gold:ice;ctx.font='22px sans-serif';
   ctx.fillText((i?(data.gps?'椭球高':'地形')+' m':'速度 km/h')+'　'+(a<=b?Math.round(a)+' – '+Math.round(b):'无数据'),38,y+17);
   let prev=false;ctx.beginPath();
   for(const p of drawPts){
    if(!numeric(p[k])){prev=false;continue;}
    ctx[p.gap||!prev?'moveTo':'lineTo'](tx(p.t),y+67-40*(p[k]-a)/Math.max(1,b-a));prev=true;
   }
   ctx.lineWidth=3;ctx.strokeStyle=ctx.fillStyle;ctx.stroke();
  });
  function paint(canvas,t,follow,poster=false,labels=false){
   const g=canvas.getContext('2d'),{p,i}=position(pts,t);
   const [a,b,e,f]=box,center=follow?(p||pts[i]):{lon:(a+e)/2,lat:(b+f)/2};
   const cos=Math.max(.05,Math.cos(center.lat*Math.PI/180));
   const z=Math.min(560/Math.max((e-a)*cos,.002),275/Math.max(f-b,.002))*(follow?3:1);
   const x=q=>360+(q.lon-center.lon)*z*cos,y=q=>243-(q.lat-center.lat)*z;
   g.fillStyle=dark;g.fillRect(0,0,720,650);
   const label=(s,x,y,size,color,width=635)=>{g.fillStyle=color;g.font='600 '+size+'px system-ui,sans-serif';g.fillText(s,x,y,width)};
   label(poster?'铁程　/　逐光远行':data.title,38,51,30,'#fff',434);
   label(poster?data.gps?'定位记录':data.direct?'站间示意':'计划示意':local(t).slice(5,16).replace('T',' '),493,51,24,ice,190);
   g.save();g.beginPath();g.rect(0,75,720,347);g.clip();
   const gradient=g.createRadialGradient(380,238,5,380,238,420);
   gradient.addColorStop(0,'#123d59');gradient.addColorStop(1,'#071c32');g.fillStyle=gradient;g.fillRect(0,75,720,347);
   g.fillStyle='#326077';for(let k=12;k<720;k+=30)for(let j=87;j<426;j+=30)g.fillRect(k,j,2,2);
   const tick=follow?8:0;
   for(const done of [false,true]){
    g.beginPath();g.lineWidth=done?5:3;g.strokeStyle=done?ice:'#7192b4';g.lineJoin=g.lineCap='round';
    g.setLineDash(data.direct?[10,10]:[]);
    for(const v of drawPts){
      if(done&&v.t>t)break;
      g[v.gap||v===drawPts[0]?'moveTo':'lineTo'](x(v),y(v));
    }
    if(done&&p)g.lineTo(x(p),y(p));
    g.stroke();g.setLineDash([]);
   }
   function orb(q,color){
    if(!q)return;g.fillStyle=color;g.beginPath();g.arc(x(q),y(q),7,0,7);g.fill();
   }
   for(const m of data.marks)orb(position(pts,m.t).p,gold);
   for(const v of data.stations)orb(position(pts,v.t).p,blue);
   if(data.stations.length&&(!poster||labels)){
    const used=[];
    const cities=[data.stations[0],data.stations.at(-1),...data.stations.slice(1,-1)];
    for(const station of cities){
     const dot=position(pts,station.t).p;
     if(!dot||x(dot)<0||x(dot)>720||y(dot)<85||y(dot)>411)continue;
     const tx=x(dot)<370?x(dot)+20:x(dot)-200,ty=y(dot)+8;
     if(used.some(([u,v])=>Math.abs(tx-u)<182&&Math.abs(ty-v)<37))continue;
     used.push([tx,ty]);
     g.textAlign=x(dot)<370?'left':'right';
     label(station.n,x(dot)<370?tx:tx+180,ty,25,'#c2e0fb',177);
     g.textAlign='left';
    }
   }
   if(!poster&&p){
     const v=pts[i+1]&&!pts[i+1].gap?pts[i+1]:null;
     g.translate(x(p),y(p));g.rotate(v?Math.atan2(y(v)-y(p),x(v)-x(p)):0);
     g.fillStyle='#64ffff35';g.beginPath();g.arc(0,0,23+tick,0,7);g.fill();
     g.fillStyle='#fff';g.beginPath();g.moveTo(-15,-9);g.lineTo(4,-9);g.quadraticCurveTo(16,-6,19,7);g.lineTo(-15,7);g.closePath();g.fill();
     g.fillStyle='#0b1d38';g.fillRect(-11,-5,10,5);g.fillRect(3,-5,6,5);
   }
   g.restore();
   if(!p&&!poster)label('信号断点 · 暂无位置',246,255,25,gold);
   else label('N ↑',35,114,22,'#b3cce6');
   label(data.gps?'GPS · '+(poster?'本机记录':p?.calc?'点间估速':'设备读数'):data.direct?'站间示意 · 未估速':'计划 · 区间估速',38,461,23,ice,293);
   if(p&&!poster)label((numeric(p.speed)?Math.round(p.speed):'—')+' km/h     '+(numeric(p.alt)?Math.round(p.alt):'—')+' m',408,461,25,'#fff',276);
   g.drawImage(profile,0,474);
   if(!poster){g.fillStyle='#f0ffffaa';g.fillRect(tx(t)-1,476,2,168);}
   return p;
  }
  return {min,max,paint};
 }
 function sample(){
   const date=national10.hasDay(offsetDate(0))?offsetDate(0):national10.info.denseLast;
   if(!date)return;
   const legs=national10.legs(date,['北京南']),v=legs.find(v=>v.code==='G1'&&v.to==='上海虹桥')||legs.find(v=>v.to==='上海虹桥')||legs.find(v=>v.min>=60);
   if(!v)return;
   return {id:-1,from:v.from,to:v.to,train:v.code,day:date,card:{arrDay:date,dep:v.dep,arr:v.arr}};
 }
 function poster(data,show,details=false,example=false){
   const c=document.createElement('canvas');c.width=720;c.height=845;
   const g=c.getContext('2d');g.fillStyle=dark;g.fillRect(0,0,720,845);
   const line=(s,y,size,color)=>{g.fillStyle=color;g.font='600 '+size+'px sans-serif';g.fillText(s,38,y,640);};
   if(data.gps&&!details){
     // Keep raw samples, location shape, landmarks and profiles off the default card.
     line('铁程　/　逐光远行',70,32,ice);
     line('旅途记录时长',263,33,blue);
     const minutes=Math.floor((show.max-show.min)/60000);
     line(minutes?minutes+' 分钟':'不足 1 分钟',384,86,'#fff');
     line('从首次到最后一次定位，含信号中断时段',455,24,blue);
     line('本机记录摘要 · 已隐藏定位轨迹',776,24,ice);
   }else{
     show.paint(c,show.max,false,true,details);
     line(details?data.title:'铁路旅行回放',707,32,'#f1f9ff');
     line(data.gps?'本机定位 · 轨迹示意':(example?'体验计划 · ':'')+(data.direct?'站间示意 · 未估速':'GTFS 计划示意 · 区间估速'),758,23,ice);
     line(data.gps?'设备椭球高 · 速度含点间估算':'示意地图 · © OpenStreetMap 贡献者',810,20,'#abc8dd');
   }
   publicPreview09(c.toDataURL('image/png'),'回放海报'+(details?data.gps?'（含定位形状）':'（含站名）':''),
     data.gps&&details?'轨迹形状可能暴露私人位置。取消并关闭轨迹选项，可只导出时长摘要。':'');
 }
 function viewer(id,follow=false){
   let rows=[],example;
   const {d,q,b,on}=launch('旅行回放','<label>轨迹来源<select name="origin" autocomplete="off"><optgroup label="已确认足迹"></optgroup>'+
    '<optgroup label="独立体验"></optgroup><optgroup label="本机定位记录"></optgroup></select></label><div class="xContent16"></div>'+
    duo(tap('watch','前台跟车定位'),tap('annual','年度回忆地图')),'replay16');
   const menu=q('select'),host=q('.xContent16');
   let epoch=0,frame=0,playing=false,phase=0,rate=1,live=false,drawTimer=0;
   const topmost=()=>d.open&&!document.hidden&&Array.from(document.querySelectorAll('dialog[open]')).at(-1)===d;
   const stop=()=>{playing=live=false;clearTimeout(frame);clearInterval(drawTimer);
    if(b('play'))b('play').textContent='播放';
    if(b('clock'))b('clock').textContent='按当前时间跟随';
   };
   const hide=()=>{if(document.hidden)stop()};
   document.addEventListener('visibilitychange',hide);
   d.addEventListener('close',()=>{
    epoch++;stop();document.removeEventListener('visibilitychange',hide);
    window.removeEventListener('rideschanged09',refresh);
    window.removeEventListener('schedule11change',refresh);
   },{once:true});
   on('watch',()=>{stop();tracker()});on('annual',()=>{stop();openReplay14()});
   async function load(){
    const token=++epoch;stop();phase=0;rate=1;
    if(!menu.value){host.textContent=rows.length?'请选择一段已确认的足迹。':'暂无已确认足迹。请先在乘车卡确认乘坐。体验计划与本机定位可单独查看，不计入足迹。';return;}
    const value=menu.value,isExample=value==='-1';
    host.textContent='正在整理行程…';
    let data;
    try{
     data=value.startsWith('gps')?gps(await gps13.db('get',Number(value.slice(3)))):itinerary(isExample?example:rows[+value]);
    }catch{}
    if(!d.open||token!==epoch)return;
    if(!data){
     const fp=rows[+value]?.footprint;
     host.textContent=fp?'上下车站 · '+fp.from+' → '+fp.to+'。当日时刻或坐标资料不足，仅列出已确认站点。':
       isExample?'体验计划资料不足，请重新选择。':'请选择至少两个有效点的定位记录。';
     return;
    }
    const show=prepare(data);
    const base=show.min,span=show.max-base;
    host.innerHTML='<small class="xBadge16">'+(isExample?'示例　':'')+esc(data.kind)+'</small><canvas width="720" height="650" aria-label="上北轨迹、速度和高度随时间变化"></canvas>'+
     '<input type="range" min="0" max="1000" value="0" aria-label="回放进度"><div class="xTriple16">'+tap('play','播放','primary')+tap('rate','1×')+tap('follow',follow?'回到全程':'跟车视角')+'</div>'+
     '<div class="xNext16" role="status"></div><div class="xStops16"></div>'+
     '<small>'+(data.gps?'仅回放已保存的定位。设备高度可能偏离海拔。速度含点间估算。':
      (data.direct?'轨迹缺失或与时刻不匹配，虚线仅作示意。':'计划速度按区间平均，地形为粗网格近似。')+'未使用实时定位。© OpenStreetMap 贡献者')+'　1× 约 30 秒播完全程。</small>'+
     '<div class="xPics16"></div><div class="tm14"><label class="tm14check"><input type="checkbox" autocomplete="off">'+
     (data.gps?'海报中保留轨迹形状，可能暴露私人位置':'海报中显示站名，默认隐藏站名')+'</label></div>'+
     duo(tap('poster','生成海报'),tap('clock','按当前时间跟随'));
    const cv=q('canvas'),slider=q('input'),info=q('.xNext16'),pics=q('.xPics16'),stops=q('.xStops16');
    const marks=data.marks.map(v=>({...v,kind:'附近'}));
    const nodes=[...marks,...data.stations.map(v=>({...v,kind:'停站'}))].sort((a,b)=>a.t-b.t);
    const atNow=Date.now();
    b('clock').hidden=!!data.gps||isExample||atNow<base||atNow>show.max;
    const setPos=t=>{stop();phase=clamp((t-base)/span,0,1);render()};
    let idx=-1;
    const render=()=>{
      const t=base+span*phase;
      const p=show.paint(cv,t,follow);
      slider.value=Math.round(phase*1000);
      slider.setAttribute('aria-valuetext',local(t).slice(0,16).replace('T',' '));
      let i=nodes.findIndex(n=>n.t>=t-20000);
      if(i===-1)i=nodes.length;
      if(!p)i=-2;
      if(i===idx)return;
      idx=i;const n=nodes[i];
      info.textContent=i===-2?'定位信号中断，跳过空白区间':n?hm(n.t)+' · '+n.kind+' · '+n.n+(n.note?'　'+n.note:''):data.gps?'本机定位轨迹 · 未匹配更多参考地标':'计划区间 · 结束';
    };
    stops.innerHTML=nodes.map((v,i)=>tap('s'+i,hm(v.t)+' '+esc(v.n))).join('');
    nodes.forEach((v,i)=>on('s'+i,()=>setPos(v.t)));
    if(!isExample)lensDB09('list').then(list=>{
      if(!d.open||token!==epoch)return;
      const photos=list.filter(r=>!r.spot&&typeof r.thumb==='string'&&/^data:image\/(jpeg|png|webp);base64,/.test(r.thumb))
        .map(r=>({...r,t:Date.parse(r.taken+'+08:00')})).filter(r=>r.t>=base&&r.t<=show.max).sort((a,b)=>a.t-b.t).slice(0,16);
      if(!photos.length)return;
      pics.innerHTML='<small>同时段作品 · 按拍摄时间匹配，未核对地点</small><div class="xStops16">'+photos.map((v,i)=>tap('photo'+i,'<img loading="lazy" alt="作品缩略图">'+hm(v.t))).join('')+'</div>';
      photos.forEach((v,i)=>{b('photo'+i).querySelector('img').src=v.thumb;on('photo'+i,()=>setPos(v.t))});
    }).catch(()=>{});
    let previous=0;
    function loop(){
     if(!playing||!topmost()){stop();return;}
     const now=performance.now();
     phase=Math.min(1,phase+(now-previous)*rate/30000);previous=now;render();
     if(phase>=1){stop();return;}
     frame=setTimeout(loop,ecoMap11()||matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('still09')?245:60);
    }
    slider.oninput=()=>setPos(base+Number(slider.value)*span/1000);
    on('play',()=>{if(playing)return stop();stop();if(phase>=1)phase=0;playing=true;b('play').textContent='暂停';previous=performance.now();loop()});
    on('rate',()=>{rate=rate>=4?.5:rate*2;b('rate').textContent=rate+'×'});
    on('follow',()=>{follow=!follow;b('follow').textContent=follow?'回到全程':'跟车视角';render()});
    on('poster',()=>{
     stop();
     try{poster(data,show,q('input[type=checkbox]').checked,isExample);}
     catch{info.textContent='海报生成失败，请释放内存后重试。';}
    });
    on('clock',()=>{
     if(live)return stop();stop();live=true;follow=true;b('follow').textContent='回到全程';b('clock').textContent='停止时间跟随';
     const tick=()=>{
      if(!topmost()||Date.now()<base||Date.now()>show.max)return stop();
      phase=(Date.now()-base)/span;render();
     };
     drawTimer=setInterval(tick,5000);tick();
    });
    render();
   }
   function refresh(){
    if(!d.open)return;
    const value=menu.value,previous=rows.length;
    const active=previous&&value?rows[+value]?.id:id;
    rows=confirmedRides09().sort((a,b)=>b.day.localeCompare(a.day));
    example=sample();
    const [rides,demo]=menu.querySelectorAll('optgroup');
    rides.innerHTML=option(rows.length?'选择已确认足迹':'暂无已确认足迹','')+
      rows.map((r,i)=>option(r.day+' '+(r.train||'')+' '+r.footprint.from+' → '+r.footprint.to,i)).join('');
    demo.innerHTML=example?option('体验计划 · '+example.day+' '+example.train+' '+example.from+' → '+example.to,-1):'';
    const index=rows.findIndex(r=>r.id===active);
    if(value.startsWith('gps')||value==='-1'&&example)menu.value=value;
    else if(index>=0)menu.value=String(index);
    else menu.value=rows.length&&!previous&&id==null?'0':'';
    load();
   }
   menu.onchange=load;refresh();
   window.addEventListener('rideschanged09',refresh);
   window.addEventListener('schedule11change',refresh);
   gps13.db('getAllKeys').then(keys=>{
    if(!d.open)return;
    q('optgroup[label="本机定位记录"]').innerHTML=keys.filter(k=>numeric(k)&&k>0&&k<864000000000000).reverse().map(k=>option('定位 · '+local(k).slice(0,19).replace('T',' '),'gps'+k)).join('');
   }).catch(()=>{});
 }
 // An ephemeral tracker. Clear the trail and release the provider on blur.
 function tracker(){
  const {d,q,b,on}=launch('前台跟车定位','<canvas width="720" height="650" aria-label="定位轨迹与读数"></canvas><p role="status">尚未定位</p><small>仅在前台获取设备位置。退出、锁屏或打开其他面板时清空，不写入行程或相册。需保存时请使用乘车中心。</small>'+
    duo(tap('start','开始定位','primary'),tap('save','去乘车中心')),'follow16');
  const cv=q('canvas'),status=q('[role=status]'),native=!!window.RailAndroid?.gps13;
  let running=false,points=[],watch=null,tick;
  const stop=note=>{
   running=false;points=[];clearInterval(tick);
   if(watch!==null)navigator.geolocation.clearWatch(watch);
   if(window.fix13===fix){delete window.fix13;if(native)RailAndroid.gps13(false)}
   watch=null;status.textContent=note;b('start').textContent='开始定位';cv.hidden=true;cv.width=720;
  };
  const active=()=>d.open&&!document.hidden&&Array.from(document.querySelectorAll('dialog[open]')).at(-1)===d;
  function fix(p){
   if(!running||!active())return;
   if(typeof p==='string')return stop(p==='denied'?'定位未获授权':'定位已暂停，请检查定位开关和卫星信号');
   if(!gps13.sample(points,p))return;
   if(points.length>900)points.shift();
   status.textContent='设备定位 · 精度约 ±'+Math.ceil(p.acc)+' m · 最近 '+points.length+' 点';
   if(points.length>1){cv.hidden=false;prepare(gps({pts:points})).paint(cv,p.t,true);}
  }
  on('start',()=>{
   if(running)return stop('已清空定位');
   if(window.fix13)return msg('请先结束其他定位任务');
   if(!confirm('允许在当前面板显示前台定位轨迹？关闭后清空。'))return;
   running=true;b('start').textContent='结束并清空';status.textContent='等待精确定位…';
   tick=setInterval(()=>{
     if(!active())return stop('已暂停并清空');
     if(points.length&&Date.now()-points.at(-1).t>20000){status.textContent='信号中断 · 等待新位置';cv.hidden=true;}
   },1000);
   try{
    window.fix13=fix;
    if(native)RailAndroid.gps13(true);
    else if(navigator.geolocation)watch=navigator.geolocation.watchPosition(({coords:c,timestamp})=>fix({lat:c.latitude,lon:c.longitude,t:timestamp,acc:c.accuracy,speed:numeric(c.speed)?c.speed*3.6:null,alt:c.altitude}),()=>stop('定位失败，请检查授权'),{enableHighAccuracy:true,maximumAge:0,timeout:25000});
    else stop('此环境不支持定位');
   }catch{stop('无法定位，请检查设备授权')}
  });
  const hide=()=>{if(document.hidden)stop('已暂停并清空')};
  document.addEventListener('visibilitychange',hide);
  d.addEventListener('close',()=>{stop('已关闭');document.removeEventListener('visibilitychange',hide)},{once:true});
  on('save',()=>{stop('已清空');closeRailDialog(d);openRide15()});
  cv.hidden=true;
 }
 function light(day,m,xy,heading){
  const p=sun12.solar(day,m,...xy),delta=Math.abs((p.az-heading+540)%360-180);
  return {...p,label:p.alt<-.833?'日落后或日出前':p.alt<0?'暮光 · 无直射':p.alt>=70?'顶光':delta<45?'逆光':delta>135?'顺光':'侧光'};
 }
 function stationCalls(name,day){
  const engine=replay11.create(national10),hits=[];
  for(const r of engine.dayRuns(day)){
   for(let i=3;i<r.t.length;i+=3){
    if(engine.stops[r.t[i]][1]!==name)continue;
    const arr=r.t[i+1]-r.off,dep=r.t[i+2]-r.off;
    if(i>3&&arr>=0&&arr<1440)hits.push({minute:arr,code:r.code,kind:'到达'});
    else if(i<r.t.length-3&&dep>=0&&dep<1440)hits.push({minute:dep,code:r.code,kind:'发车'});
   }
  }
  return hits.sort((a,b)=>a.minute-b.minute);
 }
 function photo(){
  const routes=atlas12.routes;
  const {d,q,on,b}=launch('铁路摄影计划','<label>代表线路<select name="line">'+routes.map((r,i)=>option(r[1],i)).join('')+'</select></label>'+
   duo('<label>参考站<select name="stop"></select></label>','<label>拍摄日期<input type="date" value="'+offsetDate(0)+'" min="1900-01-01" max="2100-12-31"></label>')+
   '<article class="xBrand16"><div class="xCompass16"></div><label>镜头朝向 <output></output><input type="range" name="heading" min="0" max="359" value="120"></label><label>北京时间 <output></output><input type="range" name="hour" min="0" max="1439" value="990"></label></article>'+
   duo(tap('am','晨间暖光'),tap('pm','傍晚暖光'))+'<small>正北 0°，向东顺时针增加。依据 NOAA 近似太阳方位与镜头朝向的夹角估计，未计云层与遮挡。</small>'+
   '<section class="xCalls16"></section>'+duo(tap('weather','查能见度'),tap('spots','机位地图'))+
   '<small>点击查询将该站坐标发给 Open-Meteo，未使用个人定位。仅在开放且允许拍摄的公共区域取景。</small><div class="xWeather16" role="status"></div>'+
   sourceLink('https://open-meteo.com/','Open-Meteo · CC BY 4.0'),'photo16');
  const line=q('[name=line]'),stop=q('[name=stop]'),date=q('[type=date]'),m=q('[name=hour]'),heading=q('[name=heading]'),weather=q('.xWeather16'),calls=q('.xCalls16');
  let revision=0,xy,windows,hits=[],forecast,names;
  function render(){
   if(!xy)return;
   const now=+m.value,angle=+heading.value,day=date.value;
   const {az,alt,label}=light(day,now,xy,angle);
   const bearing=angle=>['北','东北','东','东南','南','西南','西','西北'][Math.round(angle/45)%8];
   heading.previousElementSibling.textContent=angle+'° '+bearing(angle);
   m.previousElementSibling.textContent=fmt(now);
   q('.xCompass16').innerHTML='<svg viewBox="0 0 130 130" role="img" aria-label="相机视野及太阳位置"><circle cx="65" cy="65" r="48" fill="#0a2137" stroke="#426483"/><path fill="#59d9f94f" d="M65 65 32 32 A47 47 0 0 1 98 32Z" transform="rotate('+angle+' 65 65)"/><path d="M65 65V19M61 29L65 19 69 29" fill="none" stroke="#7bf4ff" stroke-width="2" transform="rotate('+angle+' 65 65)"/><circle cx="65" cy="28" r="6" transform="rotate('+az+' 65 65)" fill="'+(alt<0?'#8394a6':gold)+'"/><circle cx="65" cy="65" r="4" fill="white"/><g text-anchor="middle" font-size="11" fill="#d0eafa"><text x="65" y="12">北</text><text x="123" y="69">东</text><text x="65" y="127">南</text><text x="7" y="69">西</text></g></svg><div><small>镜头与太阳</small><h2>'+label+'</h2><p>太阳 '+Math.round(az)%360+'°<br>高度 '+alt.toFixed(1)+'°</p></div>';
   const nearby=hits.filter(t=>Math.abs(t.minute-now)<=45);
   nearby.sort((a,b)=>Math.abs(a.minute-now)-Math.abs(b.minute-now));
   calls.innerHTML='<b>本站前后 45 分钟 · '+nearby.length+' 条</b><small>GTFS 计划 '+esc(national10.info.version)+'，按参考站匹配，含其他线路。仅列最近 5 趟，请向 12306 核实。</small>'+
    nearby.slice(0,5).map((v,i)=>tap('call'+i,esc(fmt(v.minute)+' '+v.code+' '+v.kind+'　·　'+light(day,v.minute,xy,angle).label+' ›'))).join('')+
    (nearby.length?'':hits.length?tap('nearest','转到最近收录时刻'):'<small>本站未匹配当日时刻。</small>');
   if(!nearby.length&&hits.length)on('nearest',()=>{m.value=hits.reduce((a,v)=>Math.abs(v.minute-now)<Math.abs(a.minute-now)?v:a).minute;render()});
   nearby.slice(0,5).forEach((v,i)=>on('call'+i,()=>openReplay11(v.code,day,v.minute)));
   if(forecast){
    const key=day+'T'+fmt(now).slice(0,2)+':00',i=forecast.time.indexOf(key);
    const v=forecast.visibility?.[i],cloud=forecast.cloud_cover?.[i],p=forecast.precipitation?.[i];
    weather.textContent=i<0||![v,cloud,p].some(numeric)?'所选时段暂无可用预报':key.slice(11)+' 预报　能见度 '+(numeric(v)?(v/1000).toFixed(1)+' km':'缺失')+' · 云量 '+(numeric(cloud)?cloud+'%':'缺失')+' · 降水 '+(numeric(p)?p+' mm':'缺失');
   }
  }
  function update(){
   revision++;forecast=null;weather.textContent='';b('weather').disabled=false;
   const day=date.value;
   if(!day||!date.checkValidity()){xy=null;calls.textContent='请选择有效日期。';q('.xCompass16').textContent='等待日期';b('weather').disabled=true;return;}
   xy=atlas12.point(names[+stop.value]);
   if(!xy){calls.textContent='该站缺少坐标。';return;}
   windows=sun12.windows(day,...xy);
   hits=stationCalls(names[+stop.value],day);
   for(const [id,start,end] of [['am',windows.rise,windows.up],['pm',windows.down,windows.set]]){
    const valid=numeric(start)&&numeric(end);
    b(id).disabled=!valid;b(id).textContent=(id==='am'?'晨光':'暮光')+(valid?' '+fmt(start)+'–'+fmt(end):'待补');
    on(id,()=>{m.value=Math.round((start+end)/2);render()});
   }
   render();
  }
  function setLine(){
   names=atlas12.full(routes[+line.value]).filter(n=>atlas12.point(n));
   stop.innerHTML=names.map(option).join('');
   const pos=names.indexOf(officialName(selectedLocalStation||trip.from||'南京南'));
   if(pos>=0)stop.value=pos;
   update();
  }
  on('weather',async()=>{
   if(!xy||date.value<offsetDate(0)||date.value>offsetDate(15)){weather.textContent='请选择今天起 16 天内的日期。';return;}
   const ticket=++revision;
   forecast=null;weather.textContent='获取小时预报…';b('weather').disabled=true;
   try{
    const url='https://api.open-meteo.com/v1/forecast?'+new URLSearchParams({latitude:xy[1].toFixed(4),longitude:xy[0].toFixed(4),timezone:'Asia/Shanghai',hourly:'visibility,cloud_cover,precipitation',start_date:date.value,end_date:date.value});
    const data=window.RailAndroid?.optionalData?JSON.parse(await native08('optionalData',url)):await(await fetch(url,{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000)})).json();
    if(!d.open||revision!==ticket)return;
    if(!Array.isArray(data?.hourly?.time))throw Error();
    forecast=data.hourly;render();
   }catch{if(d.open&&revision===ticket)weather.textContent='获取预报失败，日照仍可离线估算。'}
   finally{if(d.open&&revision===ticket)b('weather').disabled=false;}
  });
  on('spots',()=>openExplore15('photo',names[+stop.value]));
  line.onchange=setLine;stop.onchange=update;date.oninput=update;
  heading.oninput=m.oninput=render;
  setLine();
 }
 const histories=[
  ['京沪走廊','jinghu',4,[
   [1968,'南京长江大桥通车','津浦铁路与沪宁铁路在南京过江衔接，京沪通道全线贯通。','南京长江大桥'],
   [2011,'京沪高速铁路开通','北京南至上海虹桥，动车组经南京大胜关长江大桥过江。','京沪高速铁路'],
   [2017,'复兴号提速','部分复兴号列车按时速 350 公里商业运营。','复兴号电力动车组']]],
  ['京广走廊','jingguang',3,[
   [1957,'武汉长江大桥通车','京汉与粤汉铁路衔接，形成京广铁路。','武汉长江大桥'],
   [2009,'武广客运专线开通','武汉至广州方向开行高速动车组。','武广客运专线'],
   [2012,'京广高铁贯通','京郑段开通，北京至广州高铁全线贯通。','京广高速铁路'],
   [2024,'分段提速完成','京广高铁全线具备时速 350 公里运营条件。','京广高速铁路']]],
  ['成渝走廊','chengyu',2,[
   [1952,'成渝铁路开通','普速线经内江连接成都与重庆。','成渝铁路'],
   [2015,'成渝高铁开通','高速客运通道开通，经资阳北、内江北。','成渝高速铁路'],
   [2020,'复兴号提速运营','成都东与重庆中心城区沙坪坝站间开行时速 350 公里复兴号。','成渝高速铁路']]],
  ['青藏铁路','qingzang',null,[
   [1984,'西格段投入运营','一期工程通车，西宁与格尔木之间形成铁路通道。','青藏铁路'],
   [2006,'全线通车','格拉段开通，铁路跨越唐古拉山抵达拉萨。','青藏铁路'],
   [2023,'西格段开行动车组','西宁至格尔木段开行复兴号动车组。','青藏铁路']]]
 ];
 function archive(){
  const {d,q,on}=launch('铁路变迁档案','<select aria-label="选择铁路走廊">'+histories.map(([n],i)=>option(n,i)).join('')+'</select><canvas aria-label="铁路走廊新旧路线示意" class="xMap16"></canvas>'+
   '<small class="xLegend16"></small><section class="xYear16"></section><input type="range" min="0" aria-label="切换历史节点"><article class="tile12"></article>'+
   '<small>按代表节点和今名连线示意，未复原历史精确走向。参考链接为百科资料，现行车次请另行核对。</small>'+duo(tap('all','全国铁路历史'),tap('year','年度对比')),'archive16');
  const menu=q('select'),slider=q('input'),chart=q('canvas');
  const draw=()=>{
   const [,key,old,events]=histories[+menu.value],route=atlas12.routes.find(r=>r[0]===key);
   const names=atlas12.full(route),[year,name,story,source]=events[+slider.value];
   const first=old!=null?atlas12.anchors[old][2]:names.slice(0,names.indexOf('格尔木')+1).map(atlas12.point).filter(Boolean);
   const full=names.map(atlas12.point).filter(Boolean);
   const visible=year>=route[2],paths=[[first,gold,2,[4,3]]];
   if(visible)paths.push([full,ice,2]);
   const label=old==null?'西格段':atlas12.anchors[old][1].replace('贯通','');
   q('.xLegend16').textContent='┅ '+label+(visible?'　━ '+route[1]:'');
   maps13.draw(chart,{paths,pins:[[first[0],'',gold,4],[first.at(-1),'',gold,4],...(visible?[[full[0],names[0],ice,4],[full.at(-1),names.at(-1),ice,4]]:[])]});
   const years=q('.xYear16');
   years.innerHTML=events.map(([y],i)=>tap('yr'+i,y,+slider.value===i?'primary':'')).join('');
   events.forEach((v,i)=>on('yr'+i,()=>{slider.value=i;draw()}));
   q('article').innerHTML='<h3>'+year+'　'+esc(name)+'</h3><p>'+esc(story)+'</p>'+sourceLink('https://zh.wikipedia.org/wiki/'+encodeURIComponent(source),'参考 · '+esc(source));
  };
  menu.onchange=()=>{slider.max=histories[+menu.value][3].length-1;slider.value=slider.max;draw()};
  slider.oninput=draw;menu.onchange();
  const ob=new ResizeObserver(()=>{if(d.open)draw()});ob.observe(chart);
  d.addEventListener('close',()=>ob.disconnect(),{once:true});
  on('all',()=>openAtlas12('history'));on('year',()=>openMaps13('history'));
 }
 return {hub,viewer,photo,archive,light,position,prepare,itinerary,sample,gps,stationCalls,tracker};
})();
function openExplore16(){explore16.hub()}
function openReplay16(id){explore16.viewer(id)}
function openPhoto16(){explore16.photo()}
function openArchive16(){explore16.archive()}
