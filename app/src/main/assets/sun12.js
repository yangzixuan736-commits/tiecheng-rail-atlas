// Solar elevation and clockwise azimuth. NOAA fractional-year approximation,
// Beijing civil time, east longitude positive. Estimate direct rays only.
const sun12=(()=>{
 const rad=Math.PI/180,cos=Math.cos,sin=Math.sin;
 function solar(day,minutes,x,y){
   const epoch=Date.parse(day)+minutes*60000,year=new Date(epoch).getUTCFullYear();
   const start=Date.UTC(year,0,1),g=2*Math.PI*(epoch-start-43200000)/(Date.UTC(year+1,0,1)-start);
   const dec=.006918-.399912*cos(g)+.070257*sin(g)-.006758*cos(2*g)+.000907*sin(2*g)-.002697*cos(3*g)+.00148*sin(3*g);
   const eot=229.18*(.000075+.001868*cos(g)-.032077*sin(g)-.014615*cos(2*g)-.040849*sin(2*g));
   const hour=((minutes+eot)/4+x-300)*rad,lat=y*rad;
   const h=Math.asin(sin(lat)*sin(dec)+cos(lat)*cos(dec)*cos(hour));
   const az=(Math.atan2(-sin(hour)*cos(dec),cos(lat)*sin(dec)-sin(lat)*cos(dec)*cos(hour))/rad+360)%360;
   return {alt:h/rad,az};
 }
 function windows(day,x,y){
   let rise,set,up,down;
   for(let m=0;m<1440;m++){
     const {alt}=solar(day,m,x,y);
     if(alt>=-.833){rise??=m;set=m;}
     if(alt>=6){up??=m;down=m;}
   }
   return {rise,set,up,down};
 }
 function travel(day,train,from,to,c={}){
   const engine=replay11.create(national10),name=j=>engine.stops[j][1];
   for(const run of engine.dayRuns(day)){
     if(run.code!==train)continue;
     const t=run.t;
     for(let a=3;a<t.length-3;a+=3){
       const start=t[a+2]-run.off;
       if(name(t[a])!==from||start<0||start>=1440||c.dep&&serviceMinutes(c.dep)!==start)continue;
       for(let b=a+3;b<t.length;b+=3){
         const end=t[b+1]-run.off;
         if(name(t[b])!==to||end<=start||c.arr&&c.arr!==replay11.hhmm(end)||c.arrDay&&replay11.addDay(day,Math.floor(end/1440))!==c.arrDay)continue;
         const spans=[];
         for(let j=a;j<b;j+=3){
           const x=t[j+2]-run.off,y=t[j+4]-run.off;
           if(y>x)spans.push({start:x,end:y,from:name(t[j]),to:name(t[j+3])});
         }
         return {start,end,spans,pos:m=>engine.position(run,m),type:'GTFS 计划 '+national10.info.version};
       }
     }
   }
   const p=range09.point(from),q=range09.point(to),start=serviceMinutes(c.dep),arr=serviceMinutes(c.arr);
   if(!p||!q||start==null||arr==null)return;
   const end=arr+(Date.parse(c.arrDay||day)-Date.parse(day))/86400000*1440;
   if(!(end>start&&end-start<=5760)||p[0]===q[0]&&p[1]===q[1])return;
   const dx=q[0]-p[0],dy=q[1]-p[1];
   return {start,end,type:'填写时刻 · 两站直线粗估',spans:[{start,end,from,to}],pos:m=>({x:p[0]+(m-start)/(end-start)*dx,y:p[1]+(m-start)/(end-start)*dy,dx,dy})};
 }
 // Project sunlight onto the outward normals of the vertical windows.
 function model(day,path){
   const samples=[],intervals=[],marks=[
     ['泰山玉皇顶',117.10,36.255,27],['紫金山',118.84,32.068,20],['玄武湖',118.799,32.081,14],
     ['南京大胜关长江大桥',118.642,31.964,4,true],['阳澄湖',120.805,31.421,14],['金鸡湖',120.7,31.315,17],
     ['西湖',120.15,30.243,11],['滕王阁',115.88,28.68,9],['黄鹤楼',114.302,30.544,9],
     ['广州塔',113.3245,23.106,18],['上海中心大厦',121.505,31.234,22],['钱塘江大桥',120.149,30.19,5,true]
   ].map(([label,x,y,limit,both])=>({label,x,y,limit,both,dist:Infinity}));
   function verdict({left,right,light}){
     if(!light)return '全程无日照';
     if(Math.abs(left-right)<Math.max(1,.09*(left+right)))return '两侧接近';
     return left<right?'左侧少晒':'右侧少晒';
   }
   const overall={left:0,right:0,light:0,total:0,mapped:0};
   for(const part of path.spans){
     const span={...part,left:0,right:0,light:0};
     for(let m=part.start+.5;m<part.end;m++){
       const p=path.pos(m);if(!p||p.at||(!p.dx&&!p.dy))continue;
       const heading=Math.atan2(p.dx*cos(p.y*rad),p.dy);
       const {az,alt}=solar(day,m,p.x,p.y);
       const projection=alt>0?sin(az*rad-heading)*cos(alt*rad):0;
       const side=projection>0?'right':'left';
       span[side]+=Math.abs(projection);overall[side]+=Math.abs(projection);
       if(alt>0){span.light++;overall.light++;}
       overall.total++;if(p.mapped)overall.mapped++;
       samples.push(projection);
       if(!p.mapped)continue;
       for(const mark of marks){
         const dx=(mark.x-p.x)*cos(p.y*rad)*111,dy=(mark.y-p.y)*111,d=Math.hypot(dx,dy);
         if(d>mark.limit||d>=mark.dist)continue;
         const cross=dx*cos(heading)-dy*sin(heading);
         Object.assign(mark,{dist:d,minute:Math.floor(m),side:mark.both||Math.abs(cross)<.7?'两侧留意':cross>0?'右侧':'左侧',night:alt<=0});
       }
     }
     intervals.push({...span,label:verdict(span)});
   }
   return {...overall,label:verdict(overall),samples,intervals,marks:marks.filter(v=>isFinite(v.dist)).sort((a,b)=>a.minute-b.minute)};
 }
 function stamp(t,c){return JSON.stringify([t.day,t.train,t.from,t.to,c.dep,c.arrDay,c.arr]);}
 function alertRows(rows,preview=false){
   const saved=pref09('tc-view12',{}),keep={},output=[];
   for(const t of rows){
     const v=saved[t.id];if(!v||v.stamp!==stamp(t,daybookDefaults(t))||v.version!==national10.info.version||!Number.isInteger(v.at)||v.at<0||v.at>7200||typeof v.label!=='string'||v.label.length>24)continue;
     const day=replay11.addDay(t.day,Math.floor(v.at/1440)),dep=replay11.hhmm(v.at);
     if(Date.parse(day+'T'+dep+':00+08:00')<=Date.now())continue;
     keep[t.id]=v;output.push({id:'s'+t.id,day,dep,from:v.label,lead:5,train:t.train||''});
   }
   if(!preview&&Object.keys(saved).length!==Object.keys(keep).length)try{localStorage.setItem('tc-view12',JSON.stringify(keep));}catch{}
   return output;
 }
 function open(id){
   let row=record.find(t=>t.id===id);
   const init=row||trip,code=init.train||(!row?'G1':'');
   const d=toolDialog08('防晒与车窗风景',`<section class="mod12">
    <form class="grid08"><label>上车日期<input type="date" required name="day" value="${esc(init.day)}"></label>
    <label>车次<input name="train" maxlength="6" required value="${esc(code)}"></label>
    <label>上车站<input name="from" required maxlength="24" value="${esc(init.from)}"></label>
    <label>下车站<input name="to" required maxlength="24" value="${esc(init.to)}"></label>
    <button class="primary wide span12">分析沿途日照</button></form><div class="estimate12"></div></section>`,'sun12');
   const f=d.querySelector('form'),box=d.querySelector('.estimate12');
   f.oninput=()=>box.replaceChildren();
   function render(){
     const {day,train,from,to}=Object.fromEntries(new FormData(f)),u=train.trim().toUpperCase(),a=rail10.normalize(from.trim()),b=rail10.normalize(to.trim());
     const saved=row&&day===row.day&&u===row.train&&a===rail10.normalize(row.from)&&b===rail10.normalize(row.to),c=saved?daybookDefaults(row):{};
     const route=travel(day,u,a,b,c);
     if(!route){box.innerHTML='<p class="help">未匹配上车日、车站顺序或票面时间。请核对车次，或在已保存的乘车卡填好到发时间后重试。</p>';return;}
     const snapshot=national10,info=model(day,route),left=info.label==='左侧少晒',suggest=left||info.label==='右侧少晒';
     const clock=n=>(n>=1440?'+'+Math.floor(n/1440)+'日 ':'')+replay11.hhmm(n);
     const strip=Array.from({length:48},(_,i)=>info.samples[Math.floor(i*info.samples.length/48)]||0);
     const rem=()=>pref09('tc-view12',{})[id];
     box.innerHTML=`<article class="sunHero12"><small>${esc(u)}　${esc(a)} → ${esc(b)}</small><h2>${info.total?info.label:'方向资料不足'}</h2>
     <p>面向行驶方向　·　行驶时有日照约 ${info.light} 分钟</p>
     <svg viewBox="0 0 288 68" aria-label="向上为左窗、向下为右窗，条越高入射分量越大"><path d="M0 34H288" stroke="#6b94ba"/>${strip.map((v,i)=>'<rect x="'+i*6+'" y="'+(v<0?33+v*30:35)+'" height="'+(Math.abs(v)*30)+'" width="4" rx="2" fill="'+(v<0?'#52ecff':'#ffbc6b')+'"/>').join('')}</svg>
     <div class="row"><small>${clock(route.start)}</small><small>上 · 左窗　下 · 右窗</small><small>${clock(route.end)}</small></div></article>
     ${suggest?'<label>A / F 窗座朝向<select><option value="">尚未确认车厢方向</option><option value="L">A 座在行进方向左侧</option><option value="R">A 座在行进方向右侧</option></select></label><p class="side12"></p>':''}
     <small>${esc(route.type)}。按分钟估算窗面直射，忽略云量、遮挡与停站。约 ${Math.round(info.mapped/Math.max(1,info.total)*100)}% 的采样按简化线路，其余按站间直线估算。沿途调向时需重选。</small>
     <h3>沿途看点</h3><small>按景点坐标估算最近时刻与方向。实际视野受地形和建筑影响。</small>
     ${info.marks.map((s,i)=>`<div class="tile12"><b>${s.label}　·　${s.side}</b><p>${clock(s.minute)} 左右　约 ${s.dist.toFixed(1)} km ${s.night?'· 夜间':''}</p>
      ${saved&&window.RailAndroid?.reconcileDepartureReminders?'<button class="wide" data-scene="'+i+'">'+(rem()?.label===s.label?'取消该提醒':'提前 5 分钟提醒')+'</button>':''}</div>`).join('')||'<p>沿线暂无匹配地标。可打开车窗导览查看更多铁路工程。</p>'}
     <button class="wide" data-view>车窗导览与讲解</button><small>${!saved?'从安卓已保存乘车卡进入可设置风景提醒。':'每段仅保留一个地标提醒，时间变动或时刻版本变化后需重新设置。'}</small>
     <h3>分段建议</h3>${info.intervals.map(r=>'<div class="tile12"><b>'+esc(r.from)+' → '+esc(r.to)+'</b><p>'+clock(r.start)+' — '+clock(r.end)+'　'+r.label+'</p></div>').join('')}`;
     box.querySelector('[data-view]').onclick=()=>openViews09(saved?id:undefined);
     const pick=box.querySelector('select');
     if(pick)pick.onchange=()=>box.querySelector('.side12').textContent=pick.value?'建议优先选 '+((pick.value==='L')===left?'A':'F')+' 窗座，按实际座位图核对。':'';
     for(const btn of box.querySelectorAll('[data-scene]'))btn.onclick=()=>{
       if(snapshot!==national10){render();return msg('时刻已变化，请核对更新结果');}
       const mark=info.marks[+btn.dataset.scene],items=pref09('tc-view12',{}),remove=items[id]?.label===mark.label;
       if(remove)delete items[id];
       else{
         if(Date.parse(day+'T00:00:00+08:00')+(mark.minute-5)*60000<=Date.now())return msg('预计提醒时间已过');
         if(items[id]&&!confirm('将替换本段已有风景提醒，继续吗？'))return;
         items[id]={at:mark.minute,label:mark.label,stamp:stamp(row,c),version:national10.info.version};
       }
       try{localStorage.setItem('tc-view12',JSON.stringify(items));}catch{return msg('本机存储不可用');}
       reconcileReminders(record);
       if(!remove&&!RailAndroid.remindersAllowed())RailAndroid.requestReminderPermission();
       render();msg(remove?'已取消提醒':['exact','approx'].includes(reminderStatuses['s'+id])?'按计划提醒，节电可能延迟':'请在系统中核对通知权限');
     };
   }
   f.onsubmit=e=>{e.preventDefault();render();};if(f.checkValidity())render();
 }
 let ready=typeof refresh10!=='object'||!refresh10.ready;
 if(!ready){
   refresh10.ready.then(()=>{ready=true;if(typeof record!=='undefined')refreshReminderStatus();});
   window.addEventListener('schedule11change',()=>{
     if(ready&&typeof record!=='undefined')refreshReminderStatus();
     const dialog=document.querySelector('#sun12[open]');
     if(dialog)dialog.querySelector('.estimate12').textContent='计划时刻已切换，请重新分析。';
   });
 }
 return {open,model,travel,windows,solar,alertRows,get ready(){return ready;}};
})();
