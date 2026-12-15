// Only sample in the visible dashboard. Position never enters AI, trip or backup records.
const gps13=(()=>{
 const rad=Math.PI/180,num=Number.isFinite,fmt=(v,k=0)=>num(v)?v.toFixed(k):'—';
 function distance(p,q){
  const h=Math.sin((q.lat-p.lat)*rad/2)**2+Math.cos(p.lat*rad)*Math.cos(q.lat*rad)*Math.sin((q.lon-p.lon)*rad/2)**2;
  return 12742*Math.asin(Math.min(1,Math.sqrt(h)));
 }
 function sample(points,q,reset=false){
  if(!q||![q.t,q.lon,q.lat,q.acc].every(num)||Math.abs(q.lat)>90||Math.abs(q.lon)>180||q.acc<0||q.acc>50||Math.abs(Date.now()-q.t)>15000)return false;
  const p=points.at(-1),dt=p?(q.t-p.t)/1000:0,gap=reset||!p||dt>20;
  if(p&&dt<1)return false;
  const d=gap?0:distance(p,q),speed=d*3600/dt;
  if(!gap&&speed>520||num(q.speed)&&(q.speed<0||q.speed>520))return false;
  const moving=d*1000>Math.max(p?.acc||0,q.acc,5)&&(!num(q.speed)||q.speed>=2);
  points.push({t:q.t,lon:q.lon,lat:q.lat,acc:q.acc,alt:num(q.alt)?q.alt:null,bearing:num(q.bearing)?q.bearing:null,
   speed:num(q.speed)?q.speed:gap?null:moving?speed:0,calc:!num(q.speed),gap,km:(p?.km||0)+(moving?d:0),seconds:(p?.seconds||0)+(gap?0:dt),
   integrated:(p?.integrated||0)+(gap?0:num(q.speed)&&num(p.speed)?dt*(q.speed+p.speed)/7200:moving?d:0)});
  return true;
 }
 function graph(c,pts){
  if(!pts.length)return;
  c.width=700;c.height=610;const g=c.getContext('2d');
  g.fillStyle='#081c30';g.fillRect(0,0,700,610);
  g.strokeStyle='#16354b';g.lineWidth=1;
  for(let x=0;x<700;x+=44){g.beginPath();g.moveTo(x,0);g.lineTo(x,610);g.stroke();}
  for(let y=0;y<610;y+=44){g.beginPath();g.moveTo(0,y);g.lineTo(700,y);g.stroke();}
  g.font='24px sans-serif';g.lineJoin='round';g.lineCap='round';
  const bounds=a=>[Math.min(...a),Math.max(...a)];
  const [a,b]=bounds(pts.map(p=>p.lon)),[l,h]=bounds(pts.map(p=>p.lat)),scale=Math.cos((h+l)*rad/2),z=Math.min(614/Math.max((b-a)*scale,.0001),222/Math.max(h-l,.0001));
  const u=p=>350+(p.lon-(a+b)/2)*scale*z,v=p=>172-(p.lat-(h+l)/2)*z;
  function plot(x,y,color,rows){
   g.beginPath();g.strokeStyle=color;g.lineWidth=4;
   let last=false;
   for(let p of rows){if(!num(y(p))){last=false;continue;}g[last&&!p.gap?'lineTo':'moveTo'](x(p),y(p));last=true;}
   g.stroke();
  }
  g.fillStyle='#b1ddfa';g.fillText('轨迹示意　·　上北　　　断点不连线',24,36);
  plot(u,v,'#42dfde',pts);
  for(let p of [pts[0],pts.at(-1)]){g.beginPath();g.fillStyle=p===pts[0]?'#ffffff':'#ffbe70';g.arc(u(p),v(p),8,0,7);g.fill();}
  ['speed','alt'].forEach((k,i)=>{
   let y=339+i*140,color=i?'#ffbe70':'#5ce8ed',values=pts.map(p=>p[k]).filter(num),[min,max]=bounds(values);
   g.fillStyle=color;g.fillText((i?'椭球高 / m':'速度 / km/h')+'　'+(values.length?fmt(min)+' – '+fmt(max):'无读数'),24,y);
   plot(p=>24+652*(p.t-pts[0].t)/Math.max(1,pts.at(-1).t-pts[0].t),p=>num(p[k])?y+100-76*(p[k]-min)/Math.max(1,max-min):null,color,pts);
  });
 }
 function db(op,row){
  return new Promise((ok,fail)=>{
   const req=indexedDB.open('tc-local-gps13',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('routes',{keyPath:'id'});
   req.onerror=req.onblocked=()=>fail(Error());
   req.onsuccess=()=>{const d=req.result,tx=d.transaction('routes',op==='get'||op==='getAllKeys'?'readonly':'readwrite'),s=tx.objectStore('routes'),r=s[op](row);
     tx.oncomplete=()=>ok(r.result);tx.onabort=()=>fail(Error());d.close();};
  });
 }
 function metrics(p,pts){
  return [['已记录',fmt(p?.km,2)+' km'],['最高速度',fmt(Math.max(...pts.map(q=>q.speed).filter(num)))+' km/h'],['区间均速',p?.seconds?fmt(3600*(p.integrated??p.km)/p.seconds)+' km/h':'—'],['椭球高',fmt(p?.alt)+' m'],['行进方向',num(p?.bearing)?['北','东北','东','东南','南','西南','西','西北'][Math.round(p.bearing/45+8)%8]:'—'],['定位精度',p?'±'+fmt(p.acc)+' m':'—']].map(([k,val])=>`<div><small>${k}</small><b>${val}</b></div>`).join('');
 }
 function open(id){
  const t=record.find(r=>r.id===id)||currentJourneys().selected?.t,c=t&&daybookDefaults(t),route=t?footprintSegment(t.from,t.to):[];
  const km=route.reduce((s,[lon,lat],i)=>i?s+distance({lon,lat},{lon:route[i-1][0],lat:route[i-1][1]}):0,0);
  const d=toolDialog08('列车仪表盘',`<section class="mod12"><article class="dial13"><small>${esc(t?.train||'铁程')}　/　<span role="status">未开启定位</span></small><div><strong>—</strong> km/h</div><section class="nums13"></section></article>
   <div class="plan13gps"></div><div class="grid08"><button class="primary">开始定位</button><button data-save disabled>保存轨迹</button></div>
   <small>仅本页前台使用精确位置，退出或锁屏即停。默认不保存，手动保存的路径仅在本机。请勿在敏感地点记录。网页使用浏览器定位，精度取决于设备。</small>
   <canvas hidden style="width:100%;border-radius:18px"></canvas><small>按连续定位点近似累计，超过 20 秒断点、低精度或异常跳变不计。高度为设备读数，可能偏离海拔。每次最多 18,000 点。</small>
   <h3>本机轨迹</h3><div data-list class="mod12"></div></section>`,'gps13');
  const $=s=>d.querySelector(s),btn=$('.primary'),save=$('[data-save]'),cv=$('canvas'),status=$('[role=status]');
  let pts=[],live=false,reset=true,watch=null,native=window.RailAndroid?.gps13,dirty=true,started,stored=0;
  function renderGps(){
   if(!d.open)return;
   let p=pts.at(-1),good=live&&p&&!reset&&Date.now()-p.t<20000;
   if(live)status.textContent=good?(native?'GPS 实测':'设备定位')+(p.calc?' · 点间估速':''):p&&!reset?'信号中断':'等待精确定位';
   $('strong').textContent=good?fmt(p.speed):'—';
   if(dirty){$('.nums13').innerHTML=metrics(p,pts);cv.hidden=!p;if(p)graph(cv,pts);dirty=false;}
   if(t){
    const now=journeyMinute(),next=legStops08(t,c).slice(1).find(r=>connectionMinute(t.day,r.arr||r.dep)>now);
    const dep=connectionMinute(t.day,c.dep),arr=connectionMinute(c.arrDay,c.arr);
    let remain='';
    if(route.length>1&&dep!=null&&arr>dep&&now>=dep&&now<arr){
     if(km>0)remain=' · 假设经京沪高铁匀速，余约 '+fmt(km*(arr-now)/(arr-dep))+' km';
    }
    $('.plan13gps').innerHTML='<small>计划时刻估算 · 与定位无关</small><br>'+esc(next?'下一站 '+next.name+' '+(next.arr||next.dep):'目的地 '+t.to+' '+(c.arr||'时间待填'))+remain;
   }
   save.disabled=!p||stored===pts.length||live;
  }
  function stop(note){
   live=false;reset=true;
   if(native)window.RailAndroid?.gps13?.(false);
   if(watch!=null)navigator.geolocation.clearWatch(watch);
   watch=null;btn.textContent=pts.length?'继续记录':'开始定位';status.textContent=note;renderGps();
  }
  function fix(q){
   if(!live||!d.open)return;
   if(typeof q==='string')return stop(({paused:'已离开前台',denied:'需授权精确定位',disabled:'请检查定位开关或卫星信号'})[q]||'无法定位');
   if(!sample(pts,q,reset))return;
   dirty=true;reset=false;if(pts.length>=18000)return stop('已达记录上限');
   renderGps();
  }
  window.fix13=fix;
  btn.onclick=()=>{
   if(live)return stop('已暂停');
   live=true;started=started||Date.now();btn.textContent='暂停定位';renderGps();
   if(native)RailAndroid.gps13(true);
   else if(navigator.geolocation)watch=navigator.geolocation.watchPosition(({coords:q,timestamp})=>fix({lat:q.latitude,lon:q.longitude,t:timestamp,acc:q.accuracy,speed:num(q.speed)?q.speed*3.6:null,bearing:q.heading,alt:q.altitude}),e=>fix(e.code===1?'denied':'disabled'),{enableHighAccuracy:true,timeout:30000,maximumAge:0});
   else fix('disabled');
  };
  const hide=()=>{if(document.hidden&&live)stop('已离开前台');};
  document.addEventListener('visibilitychange',hide);
  const tick=setInterval(renderGps,2000);
  d.addEventListener('close',()=>{clearInterval(tick);document.removeEventListener('visibilitychange',hide);if(window.fix13===fix){stop('已停止');delete window.fix13;}pts=[];},{once:true});
  async function list(){
   const el=$('[data-list]');el.innerHTML='';
   try{
    let keys=await db('getAllKeys');if(!keys.length)el.textContent='还没有保存轨迹';
    for(const k of keys.reverse()){
     const row=document.createElement('details');row.className='tile12';row.innerHTML='<summary>'+new Date(k+28800000).toISOString().slice(0,19).replace('T',' ')+'　›</summary><section></section>';el.append(row);
     row.ontoggle=async()=>{
      let box=row.querySelector('section');box.innerHTML='';if(!row.open)return;
      try{let data=await db('get',k);if(!row.open)return;box.innerHTML='<section class="nums13"></section><canvas style="width:100%"></canvas><button>删除此轨迹</button>';
       box.querySelector('section').innerHTML=metrics(data.pts.at(-1),data.pts);graph(box.querySelector('canvas'),data.pts);
       box.querySelector('button').onclick=async e=>{if(e.target.textContent!=='确认删除'){e.target.textContent='确认删除';return;}try{await db('delete',k);if(started===k){stored=0;started=Date.now();renderGps();}list();}catch{msg('删除失败');}};
      }catch{box.textContent='读取失败';}
     };
    }
   }catch{el.textContent='此环境不支持本地轨迹存储';}
  }
  save.onclick=async()=>{if(live)return;save.disabled=true;const n=pts.length;try{await db('put',{id:started,pts});stored=n;list();status.textContent='已保存至本机';}catch{status.textContent='保存失败，请检查存储空间';}renderGps();};
  renderGps();list();
 }
 return {open,sample,distance};
})();
window.openGps13=gps13.open;
