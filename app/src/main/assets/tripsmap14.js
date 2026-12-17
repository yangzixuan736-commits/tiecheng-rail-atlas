// Local travel films and gap planning. No names, coordinates, personal records
// or free-form messages go into AI requests. The model may only choose an index.
const tripsmap14=(()=>{
 const currency=n=>n==null?'待查':'¥'+Math.round(n*100)/100;
 const node=(s,t)=>s.querySelector(t), now=()=>{const t=railCalendar();return t.getUTCHours()*60+t.getUTCMinutes();};
 const line=(action,t,cls='')=>'<button type="button" class="'+cls+'" data-action="'+action+'">'+t+'</button>';
 const pair=(...s)=>'<div class="tm14pair">'+s.join('')+'</div>';
 const btn=(d,a)=>node(d,'[data-action="'+a+'"]');
 const duration=n=>Math.floor(n/60)+' 小时 '+n%60+' 分';
 const hmin=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 const dayPlus=(s,n)=>new Date(Date.parse(s)+n*86400000).toISOString().slice(0,10);
 const isDate=v=>/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&dayPlus(v,0)===v;
 const fromLastYear=()=>{const t=offsetDate(0);return dayPlus(t,-365);};
 const yearTrips=(year,rows=record)=>confirmedRides09(rows,year==='recent'?'':year)
   .filter(t=>year!=='recent'||t.day>fromLastYear()).map(t=>({t,dep:daybookDefaults(t).dep||'99:99'}))
   .sort((a,b)=>a.t.day.localeCompare(b.t.day)||a.dep.localeCompare(b.dep)||a.t.id-b.t.id).map(v=>v.t);
 function picture(w=400,h=528){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
 // GIF89a. Four palette ramps keep the map and small labels legible on a
 // 256-color display. Build a bounded dictionary; emit a clear at 4095.
 function film(c){
   const width=c.width,height=c.height,pixels=new Uint8Array(width*height),head=[],parts=[];
   const text=s=>{for(const a of s)head.push(a.charCodeAt(0));};
   const word=x=>[x&255,x>>>8];
   text('GIF89a');head.push(...word(width),...word(height),247,0,0);
   const colors=[[6,17,36],[25,74,107],[74,229,237],[255,191,109],[249,253,255]];
   for(let i=0;i<4;i++)for(let j=0;j<64;j++)for(let k=0;k<3;k++)head.push(Math.round((colors[0][k]*(63-j)+colors[i+1][k]*j)/63));
   head.push(33,255,11);text('NETSCAPE2.0');head.push(3,1,0,0,0);
   parts.push(Uint8Array.from(head));
   const lut=new Uint8Array(32768);
   for(let k=0;k<lut.length;k++){
     const r=(k>>>10)*8+4,g=((k>>>5)&31)*8+4,b=(k&31)*8+4;
     let best=Infinity;
     for(let i=0;i<256;i++){
       const j=13+i*3,err=(r-head[j])**2+(g-head[j+1])**2+(b-head[j+2])**2;
       if(err<best){best=err;lut[k]=i;}
     }
   }
   let bytes=0;
   function frame(delay){
     const data=c.getContext('2d').getImageData(0,0,width,height).data;
     for(let i=0,j=0;i<pixels.length;i++,j+=4)pixels[i]=lut[(data[j]>>3)<<10|(data[j+1]>>3)<<5|data[j+2]>>3];
     const code=new Uint8Array(width*height*2+1024);
     code.set([33,249,4,4,...word(delay),0,0,44,0,0,0,0,...word(width),...word(height),0,8]);
     let off=19,block=off++,buf=0,bits=0,size=9,next=258;
     const byte=n=>{code[off++]=n;if(off-block===256){code[block]=255;block=off++;}};
     const emit=n=>{buf|=n<<bits;bits+=size;while(bits>=8){byte(buf&255);buf>>>=8;bits-=8;}};
     const dict=new Map();emit(256);let wordCode=pixels[0];
     for(let i=1;i<pixels.length;i++){
       const v=pixels[i],k=wordCode*256+v,entry=dict.get(k);
       if(entry!==undefined){wordCode=entry;continue;}
       emit(wordCode);
       if(next===1<<size&&size<12)size++;
       if(next<4095)dict.set(k,next++);
       else{emit(256);dict.clear();next=258;size=9;}
       wordCode=v;
     }
     emit(wordCode);if(next===1<<size&&size<12)size++;emit(257);
     if(bits)byte(buf);code[block]=off-block-1;if(off>block+1)code[off++]=0;
     bytes+=off;if(bytes>2900000)throw Error('size');
     parts.push(code.slice(0,off));
   }
   function result(){
     const reader=new FileReader();
     return new Promise((resolve,reject)=>{
       reader.onload=()=>resolve(reader.result);reader.onerror=reject;
       reader.readAsDataURL(new Blob([...parts,new Uint8Array([59])],{type:'image/gif'}));
     });
   }
   return {frame,result};
 }
 function scene(rows,year){
   let x0=180,x1=-180,y0=90,y1=-90;
   const items=confirmedRides09(rows).map(t=>{
     const a=stationName(t.footprint.from),b=stationName(t.footprint.to);
     const actual=storedTrack(t),path=actual.length>1?actual:[atlas12.point(a),atlas12.point(b)];
     const points=[];
     if(path.every(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])))for(let j=0;j<path.length;j++){
       if(j%Math.ceil(path.length/600)&&j!==path.length-1)continue;
       const [x,y]=path[j];points.push([x,y]);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
     }
     return {day:t.day,a,b,actual:actual.length>1,points};
   });
   const stats=journalFacts08('',rows),title=year==='recent'?'最近 365 天':year+' 年';
   if(x1<x0){x0=74;y0=17;x1=134;y1=54;}
   const z=Math.min(323/Math.max(2,x1-x0),241/(Math.max(2,y1-y0)*1.25));
   const plot=([x,y])=>[200+(x-(x0+x1)/2)*z,218+((y1+y0)/2-y)*z*1.25];
   const base=picture(),g=base.getContext('2d'),ink='#f8fcff',soft='#a3c9e0',ice='#48e1ef',gold='#ffbf6d';
   const font=(g,t,x,y,size,col=ink,weight=600,max=350)=>{
     g.font=weight+' '+size+'px system-ui,sans-serif';g.fillStyle=col;g.fillText(t,x,y,max);
   };
   for(const p of items){
     p.points=p.points.map(plot);p.dist=[0];p.length=0;
     for(let i=1;i<p.points.length;i++){
       const [a,b]=p.points[i-1],[u,v]=p.points[i];p.length+=Math.hypot(a-u,b-v);p.dist.push(p.length);
     }
   }
   g.fillStyle='#061124';g.fillRect(0,0,400,528);
   g.save();g.beginPath();g.rect(0,81,400,278);g.clip();g.fillStyle='#091e35';g.fillRect(0,81,400,278);
   g.beginPath();for(const ring of network.borders){
     let prev=null;for(const a of ring){
       const [x,y]=plot(a);
       if(prev&&Math.abs(x-prev[0])+Math.abs(y-prev[1])<1)continue;
       g[prev?'lineTo':'moveTo'](x,y);prev=[x,y];
     }g.closePath();
   }
   g.fillStyle='#12314a';g.fill('evenodd');g.strokeStyle='#1a4b6b';g.lineWidth=1;g.stroke();
   g.fillStyle='#3a6583';for(let i=12;i<400;i+=22)for(let j=90;j<359;j+=22)g.fillRect(i,j,1.2,1.2);
   g.restore();font(g,'铁程   /   MY RAIL YEAR',21,28,13,ice,700);font(g,title+' · 我的铁路足迹',20,61,24);
   g.fillStyle=ice;g.fillRect(351,18,6,28);g.fillRect(362,18,6,28);for(let j=22;j<46;j+=9)g.fillRect(347,j,25,3);
   font(g,'━━  线路示意',21,383,13,ice);font(g,'┅┅  站间示意',141,383,13,gold);
   font(g,'铁程 · 杨子木     /     示意地图   © OpenStreetMap 贡献者',21,510,12,soft,500);
   const models=stats.withModel?stats.models.size+' 种车型'+(stats.rides>stats.withModel?'（部分未知）':''):'车型未知';
   const totals=[stats.rides+' 段旅程',stats.places.size+' 站',models].join('   ·   ');
   font(g,totals,21,479,17);
   const stages=picture(),layer=stages.getContext('2d');
   let completed=-1;
   function trace(ctx,item,f,active){
     const p=item.points;if(!p.length)return;
     const c=item.actual?ice:gold;
     ctx.save();ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=active?3.6:2.1;
     ctx.setLineDash(item.actual?[]:[6,5]);ctx.beginPath();let [x,y]=p[0];ctx.moveTo(x,y);
     for(let i=1;i<p.length;i++){
       const k=Math.min(1,Math.max(0,(item.length*f-item.dist[i-1])/(item.dist[i]-item.dist[i-1]||1)));
       x+=(p[i][0]-x)*k;y+=(p[i][1]-y)*k;ctx.lineTo(x,y);if(k<1)break;
     }ctx.stroke();ctx.setLineDash([]);
     for(const [u,v] of [p[0],[x,y]]){ctx.beginPath();ctx.arc(u,v,3.3,0,Math.PI*2);ctx.fill();}
     if(active){ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,8,0,Math.PI*2);ctx.stroke();ctx.fillStyle=ink;ctx.fill();}
     ctx.restore();
   }
   function draw(c,t,labels=true){
     if(!items.length)return {title:'暂无已确认足迹',my:-1};
     const pos=Math.min(items.length-1,Math.floor(t*items.length)),part=Math.min(1,(t*items.length-pos)*1.16);
     const q=items[pos],ctx=c.getContext('2d');
     if(completed<0||completed>pos){completed=0;layer.drawImage(base,0,0);}
     while(completed<pos)trace(layer,items[completed++],1,false);
     ctx.save();ctx.scale(c.width/400,c.height/528);ctx.drawImage(stages,0,0);trace(ctx,q,part,true);
     const status=!q.points.length?'未定位':q.actual?'线路示意':'站间示意';
     font(ctx,(pos+1)+' / '+items.length,295,383,14,soft,600,87);
     font(ctx,labels?q.a+' → '+q.b:'第 '+(pos+1)+' 段旅程',20,424,22,ink,700,233);
     font(ctx,labels?q.day.replaceAll('-','.') : status,268,424,15,soft,600,110);
     ctx.fillStyle='#19496a';ctx.fillRect(21,443,358,4);ctx.fillStyle=ice;ctx.fillRect(21,443,358*t,4);
     if(!q.points.length)font(ctx,'本段缺少车站坐标',112,214,17,gold);
     ctx.restore();
     return {title:q.day+' · '+q.a+' → '+q.b+' · '+status,my:pos};
   }
   return {draw,stats,items};
 }
 function replay(){
   const availableYears=()=>Array.from(new Set([offsetDate(0).slice(0,4),...confirmedRides09().map(t=>t.day.slice(0,4))])).sort().reverse();
   const years=availableYears();
   const d=toolDialog08('年度旅行回放','<div class="tm14"><div class="tm14pair"><select aria-label="回放年份"><option value="recent">最近 365 天</option>'+years.map(y=>'<option value="'+y+'">'+y+' 年</option>').join('')+'</select><select aria-label="速度"><option value="1">正常速度</option><option value=".5">0.5 倍慢放</option><option value="2">2 倍快放</option><option value="4">4 倍快放</option></select></div><section></section></div>','replay14');
   const [yearsBox,speed]=d.querySelectorAll('select'),host=node(d,'section');
   let frame=0,run=false,rev=0,draw=()=>{};
   function stop(){run=false;cancelAnimationFrame(frame);if(btn(d,'toggle'))btn(d,'toggle').textContent='播放';}
   const pause=()=>{if(document.hidden)stop();};
   document.addEventListener('visibilitychange',pause);
   const refresh=()=>{
     if(!d.open)return;
     const keep=yearsBox.value;
     const available=availableYears();
     yearsBox.length=1;
     for(const year of available)yearsBox.add(new Option(year+' 年',year));
     yearsBox.value=available.includes(keep)?keep:'recent';
     reload();
   };
   window.addEventListener('rideschanged09',refresh);
   d.addEventListener('close',()=>{rev++;stop();document.removeEventListener('visibilitychange',pause);window.removeEventListener('rideschanged09',refresh);},{once:true});
   function reload(){
     const version=++rev;stop();
     const y=yearsBox.value,rows=yearTrips(y);
     if(!rows.length){host.innerHTML='<article><h3>这段时间还没有足迹</h3><p>打开乘车卡，在「我已乘坐 · 登记足迹」填写上下车站，再确认本次乘车。</p>'+line('journal','我的铁路足迹')+'</article>';btn(d,'journal').onclick=()=>openJournal08('all');return;}
     const movie=scene(rows,y),count=rows.length,length=Math.max(5000,Math.min(90000,count*2000));
     host.innerHTML='<canvas width="400" height="528" aria-label="我的铁路旅行回放"></canvas><div class="tm14time"></div><input type="range" min="0" max="10000" value="0" aria-label="播放进度">'+
       '<div class="tm14tri">'+line('prev','上一段')+line('toggle','播放','primary')+line('next','下一段')+'</div>'+
       pair(line('gif','生成分享动图'),line('png','生成纪念卡'))+
       '<label class="tm14check"><input type="checkbox" autocomplete="off"> 在公开卡中显示日期与站名</label><small>默认隐藏站名和日期，不含车次、座位和定位。地图形状可能提示出行范围。实线为登记线路示意，虚线仅连接两站。未定位 '+movie.items.filter(v=>!v.points.length).length+' 段。按乘车顺序回放。</small><section class="tm14export"></section>';
     const c=node(host,'canvas'),slider=node(host,'input[type=range]'),status=node(host,'.tm14time'),out=node(host,'.tm14export'),labels=node(host,'input[type=checkbox]');
     let t=0,last=0,index=0,exportVersion=0;
     draw=()=>{const result=movie.draw(c,t);index=result.my;status.textContent=result.title;slider.value=Math.round(10000*t);};
     function loop(time){
       if(!d.open||!run||version!==rev||document.hidden||Array.from(document.querySelectorAll('dialog[open]')).at(-1)!==d){stop();return;}
       if(!last)last=time;
       if(time-last>=(ecoMap11()?83:40)){t=Math.min(1,t+(time-last)*Number(speed.value)/length);last=time;draw();}
       if(t===1){stop();btn(host,'toggle').textContent='重播';}else frame=requestAnimationFrame(loop);
     }
     btn(host,'toggle').onclick=()=>{if(run)return stop();if(t>=1)t=0;last=0;run=true;btn(host,'toggle').textContent='暂停';frame=requestAnimationFrame(loop);};
     slider.oninput=()=>{stop();t=Number(slider.value)/10000;draw();};
     for(const [action,k] of [['prev',-1],['next',1]])btn(host,action).onclick=()=>{stop();t=Math.min(count-1,Math.max(0,index+k))/count;draw();};
     labels.onchange=()=>{exportVersion++;out.replaceChildren();};
     async function exportCard(gif){
       stop();const token=++exportVersion,show=labels.checked;
       const valid=()=>d.open&&version===rev&&token===exportVersion&&labels.checked===show;
       const stage=picture(),frames=Math.min(96,Math.max(40,count*8));
       out.innerHTML='<small role="status">本机生成中…</small>';
       try{
         let url;
         if(gif){
           stage.getContext('2d',{willReadFrequently:true});
           const encoder=film(stage);
           for(let k=0;k<frames;k++){
             if(!valid())return;
             if(document.hidden)throw Error('hidden');
             movie.draw(stage,k/(frames-1),show);encoder.frame(k===frames-1?165:12);
             if(k%3===0){out.firstChild.textContent='本机生成动图　'+Math.round(k/frames*100)+'%';await new Promise(r=>setTimeout(r,1));}
           }
           url=await encoder.result();
         }else{movie.draw(stage,1,show);url=stage.toDataURL('image/png');}
         if(!valid())return;
         out.textContent=gif?'GIF · '+frames+' 帧'+(count>=frames?' · 密集行程已按进度抽帧':''):'PNG';
         publicPreview09(url,'年度足迹'+(show?'（含日期与站名）':''),
           show?'本次已选择显示日期与站名。请检查每段出行信息后再决定是否公开。':'');
       }catch{if(valid())out.textContent='生成中断或体积过大。请保持前台重试，或改用纪念卡。';}
     }
     btn(host,'png').onclick=()=>exportCard(false);btn(host,'gif').onclick=()=>exportCard(true);
     draw();
     if(!ecoMap11()&&!matchMedia('(prefers-reduced-motion: reduce)').matches)btn(host,'toggle').click();
   }
   yearsBox.onchange=reload;reload();
 }
 const sample='我想周末从南京出发，预算 600 元，想坐一款没坐过的复兴号，顺便补一段没有坐过的铁路，晚上十点前回家。';
 const models=()=>{
   const s=journalFacts08().models,manual=pref09('tc-stamps12',[]);
   if(Array.isArray(manual))for(const x of manual)if(typeof x==='string'&&x.endsWith('|2'))s.add(x.slice(0,-2).toUpperCase());
   return s;
 };
 function parse(text){
   const s=String(text||'').replace(/\s/g,''),w=weekend12.parse(s||'周末');
   const days=[...s.matchAll(/\d{4}-\d\d-\d\d/g)].map(m=>m[0]).filter(isDate);
   const day=days[0]||(/今天/.test(s)?offsetDate(0):/明天/.test(s)?offsetDate(1):w.day);
   const back=days[1]||(/当天|当日|一日|今天|明天/.test(s)||days.length?day:w.back);
   const m=s.match(/(晚上|晚|下午|傍晚|早上|上午|中午)?([零一二两三四五六七八九十]{1,3}|\d{1,2})(?:[:：](\d\d)|[时点](半)?)(?:之?前)?(?:回家|回来|到家|回到|返回|抵达|到达|到站)/);
   let home='22:00';
   if(m){
     const n=x=>'零一二三四五六七八九'.indexOf(x.replace('两','二')),x=m[2];
     let h=/^\d+$/.test(x)?+x:x.includes('十')?(n(x.split('十')[0])||1)*10+n(x.split('十')[1]):n(x);
     if(h<12&&/晚|下午|中午/.test(m[1]))h+=12;
     const v=m[4]?30:Number(m[3]||0);if(h>=0&&h<24&&v<60)home=hmin(h*60+v);
   }
   return {city:w.city||rail10.city(trip.from||'南京南'),day,back,amount:w.amount,start:s?w.start:'07:00',home,buffer:'45',extra:'0',
     order:/最低|便宜|省钱/.test(s)?'price':/游玩|逛/.test(s)?'stay':'gap',
     model:/复兴号/.test(s)?'cr':/没坐过|新车型/.test(s)?'new':'any'};
 }
 function sights(r,i,j){
   const stops=r.names.slice(Math.min(i,j),Math.max(i,j)+1);
   const heritage=[
     ['苏州','苏州古典园林','城市','苏州可安排拙政园、留园等园林。','813'],
     ['杭州','杭州西湖文化景观','城市','到杭州可沿西湖步行，观察堤、岛与周围群山。','1334'],
     ['北京','北京中轴线','城市','到北京可沿中轴线探访钟鼓楼、景山等地。','1714'],
     ['南京','明孝陵','城市','南京的明孝陵是明清皇家陵寝的一部分。','1004'],
     ['西安','秦始皇陵','城市','西安可向临潼安排兵马俑遗址行程。','441'],
     ['曲阜','曲阜孔庙、孔林和孔府','城市','曲阜可安排参观三孔。','704'],
     ['洛阳','龙门石窟','城市','洛阳可参观伊河两岸的龙门石窟。','1003'],
     ['泰安','泰山','城市','泰安可另安排泰山游览，登山需预留充足时间。','437']
   ];
   const list=r.id==='jinghu'?sights09.filter(s=>stops.includes(s[0])&&(!s[4]||stops.includes(s[4]))&&s[0]!==r.names[i]):[];
   for(const [city,name,kind,description,id] of heritage){
     const s=stops.find(v=>rail10.city(v)===city);
     if(s&&rail10.city(r.names[i])!==city)list.push([s,name,kind,description,'https://whc.unesco.org/en/list/'+id+'/']);
   }
   return list.sort((a,b)=>Math.abs(i-r.names.indexOf(a[0]))-Math.abs(i-r.names.indexOf(b[0]))).slice(0,3);
 }
 function combine(a,b,p){
   const slots=weekend12.windows(a,b),free=slots.reduce((t,v)=>t+v.to-v.from,0);
   const margin=serviceMinutes(p.home)-b.end-Number(p.buffer);
   if(free<60||margin<0)return null;
   const fare=rail10.sum(a,b,0),price=fare==null?null:Math.round(100*(fare+Number(p.extra)))/100;
   const known=(rail10.fresh(a)||0)+(rail10.fresh(b)||0)+Number(p.extra);
   const over=p.amount!==''&&Math.round(known*100)>Math.round(Number(p.amount)*100);
   return {a,b,slots,free,margin,fare,price,over};
 }
 function compare(p,x,y){
   const risk=v=>v.margin<15?1:0,price=v=>v.price??Infinity;
   return (+x.over)-(+y.over)||((p.amount!==''||p.order==='price')?Number(x.price==null)-Number(y.price==null):0)||
     risk(x)-risk(y)||(p.order==='price'?price(x)-price(y):p.order==='stay'?y.free-x.free:y.n-x.n)||
     y.free-x.free||price(x)-price(y)||y.margin-x.margin;
 }
 function options(p){
   const routes=atlas12.coverage(),input=rail10.normalize(p.city.replace(/市$/,'')),reuse={},out=[];
   const minStart=serviceMinutes(p.start),home=serviceMinutes(p.home)-Number(p.buffer);
   if(!national10.hasDay(p.day)||!national10.hasDay(p.back))return [];
   for(const r of routes){
     for(const [i,from] of r.names.entries()){
       if(from!==input&&rail10.city(from)!==input)continue;
       for(const [j,to] of r.names.entries()){
         if(i===j||rail10.city(from)===rail10.city(to))continue;
         const id=r.gaps.find(([l,h])=>l<=Math.min(i,j)&&h>=Math.max(i,j));
         if(!id)continue;
         const first=maps13.checkPlans(r,p.day,from,to,reuse).filter(l=>/^[GDC]/.test(l.code)&&l.start>=minStart);
         if(!first.length)continue;
         const second=maps13.checkPlans(r,p.back,to,from,reuse).filter(l=>/^[GDC]/.test(l.code)&&l.end<=home);
         if(!second.length)continue;
         const byStart=new Map();
         for(const a of first){
           let best;
           for(const b of second){
             if(p.day===p.back&&b.start-a.end<180)continue;
             const c=combine(a,b,p);
             if(c&&(!best||compare(p,c,best)<0))best=c;
           }
           if(best)byStart.set(a,best);
         }
         const sorted=[...byStart.values()].sort((x,y)=>compare(p,x,y));
         if(!sorted.length)continue;
         out.push({r,i,j,id,n:Math.abs(j-i),first,second,current:sorted[0],sights:sights(r,i,j)});
       }
     }
   }
   return out.sort((x,y)=>compare(p,{...x.current,n:x.n},{...y.current,n:y.n}));
 }
 function save(v){
   const used=new Set(record.flatMap(t=>[t.id,t.connection?.id]));
   const rows=[v.a,v.b].map(l=>({id:nextBackupID(used,Date.now()),from:l.from,to:l.to,train:l.code,day:l.day,deadline:'',card:{dep:l.dep,arr:l.arr,arrDay:l.day}}));
   if(rows.some(l=>record.some(t=>backupTripKey(l)===backupTripKey(t))))return '已有同一乘车段，为防重复，两程都未添加。';
   return persist([...record,...rows])?'已保存往返乘车卡。实际乘坐后请登记足迹。':'未保存，请检查行程内容和本机空间。';
 }
 function prompt(p,rows){
   return '只从给出的候选中选一个编号。优先安全返程、未超预算、符合排序目标。费用为 null 时未知，不得作为预算依据。只返回 {"index":0,"why":"gap"}。why 只能是 gap 新站间、time 游玩时间、cost 有效费用、safe 返程余量、view 沿线看点。'+JSON.stringify({
     目标:({gap:'多补线',price:'少花钱',stay:'多游玩'})[p.order],预算:p.amount||null,候选:rows.map((v,index)=>({
       index,未乘站间:v.n,返程余量分钟:v.current.margin,可游玩分钟:v.current.free,费用:v.current.price,沿线看点数:v.sights.length
     }))});
 }
 function checkAI(result,list){
   if(!Number.isInteger(result?.index)||!Object.hasOwn(list,result.index)||!['gap','time','cost','safe','view'].includes(result.why))return null;
   const v=list[result.index],x=v.current;
   if(x.over||result.why==='view'&&!v.sights.length||result.why==='cost'&&rail10.sum(x.a,x.b,0)==null||result.why==='safe'&&x.margin<15)return null;
   return v;
 }
 function open(text=''){
   const d=toolDialog08('Kimi · 补线旅行','<div class="tm14"><form></form><section class="tm14results"></section></div>','gapAI14');
   const f=node(d,'form'),out=node(d,'.tm14results');
   let p=parse(text),rows=[],limit=4,rev=0;
   const el=n=>f.elements.namedItem(n);
   function form(){
     const field=(name,label,type='text',attrs='required')=>'<label>'+label+'<input name="'+name+'" type="'+type+'" value="'+esc(String(p[name]))+'" '+attrs+'></label>';
     const choose=(name,label,data)=>'<label>'+label+'<select name="'+name+'">'+Object.entries(data).map(([k,s])=>'<option value="'+k+'" '+(p[name]===k?'selected':'')+'>'+s+'</option>').join('')+'</select></label>';
     const date='required min="'+offsetDate(0)+'"',currency='min="0" max="999999" step=".01"';
     const coverage=atlas12.coverage(),seen=models();
     f.innerHTML='<div class="tm14banner"><b>从下一段没坐过的铁路开始</b><small>已登记 '+coverage.reduce((s,r)=>s+r.count,0)+' 个参考站间　·　坐过 '+seen.size+' 种车型</small></div>'+
       '<textarea name="text" rows="3" maxlength="300" aria-label="出行愿望" placeholder="'+esc(sample)+'">'+esc(String(text).slice(0,300))+'</textarea>'+
       pair(line('sample','试用南京示例'),line('parse','提取条件 ↓'))+
       pair(field('city','城市或具体车站','text','maxlength="16" required'),choose('order','优先考虑',{gap:'多补线',stay:'多游玩',price:'票价低'}),field('day','去程日期','date',date),field('start','最早发车','time'),field('back','返程日期','date',date),field('home','最晚到家','time'),field('buffer','返程站到家（分）','number','required min="0" max="720"'),choose('model','车型愿望',{any:'不限',cr:'新体验 · 复兴号',new:'没坐过的型号'}),field('amount','总预算（元）','number',currency+' placeholder="不限"'),field('extra','食宿接驳（元）','number',currency+' required'))+
       '<small>默认返程下车至到家预留 45 分钟，其他费用请自行填入。仅查同站直达往返，日期与时间可改。</small><button class="primary" type="submit">按我的足迹查往返</button>';
   }
   const clear=t=>{rev++;out.textContent=t;rows=[];limit=4;};
   const extract=raw=>{text=raw;p=parse(text);form();clear('已提取可识别的条件，请核对日期和时间。');};
   f.onclick=e=>{const k=e.target.dataset.action;if(k==='sample')extract(sample);if(k==='parse')extract(el('text').value);};
   f.oninput=()=>clear('条件已变更，请重新匹配。');
   f.onsubmit=e=>{
     e.preventDefault();if(el('text').value!==text){extract(el('text').value);return;}
     p=Object.fromEntries(new FormData(f));p.city=p.city.trim();clear('');
     if(!/^[\u3400-\u9fff]{2,16}$/.test(p.city)||!isDate(p.day)||!isDate(p.back)||p.day<offsetDate(0)||p.back<p.day||Date.parse(p.back)-Date.parse(p.day)>3*86400000){out.textContent='请核对出发城市和日期，返程可选出发日至三天后。';return;}
     rows=options(p);render();out.scrollIntoView({block:'start'});
   };
   const label=l=>l.dep+'–'+l.arr+'  '+l.code+'  '+currency(rail10.fresh(l));
   const quote=l=>(l.trace?'简化轨迹近似吻合':'仅按停站匹配')+' · '+(l.verified?'12306 '+esc(l.asOf)+(rail10.expired(l)&&rail10.fare(l)?' · 历史 ¥'+rail10.fare(l):''):'未向 12306 复核');
   function card(v,i){
     const {r,n,current:x,first,second}=v;
     const drop=(k,title,list,l)=>'<label>'+title+' · '+l.day+'<select data-leg="'+k+'">'+list.map((t,j)=>'<option value="'+j+'" '+(t===l?'selected':'')+'>'+label(t)+'</option>').join('')+'</select><small>'+quote(l)+'</small></label>';
     const subtitle=x.over?'已知费用超预算':x.price==null?'费用待查，暂不判断预算':p.amount!==''?'预算余 '+currency(Number(p.amount)-x.price):'含已填食宿接驳';
     return '<article data-index="'+i+'"><h3>'+esc(x.a.from)+' ⇄ '+esc(x.a.to)+'</h3><b>'+r.name+' · 可新增 '+n+' 个参考站间</b>'+
       '<div class="tm14banner"><b>'+currency(x.price)+'　·　游玩 '+duration(x.free)+'</b><small>'+subtitle+'</small></div>'+
       drop('first','去程',first,x.a)+drop('second','返程',second,x.b)+
       '<p>直达往返，无站内换乘。'+x.b.arr+' 到 '+esc(x.b.to)+'，预计 '+hmin(x.b.end+Number(p.buffer))+' 到家。'+(x.margin<15?'余量紧张，建议提前返程。':'')+'余量 '+x.margin+' 分钟。</p>'+
       '<small>车型担当待确认，不按车次推断。'+(v.sights.length?'':'暂无匹配的沿线看点资料。')+'</small>'+
       '<details><summary>游玩时段'+(v.sights.length?'与沿线看点':'')+'</summary>'+x.slots.map(v=>'<p>'+v.day+'　'+hmin(v.from)+' — '+hmin(v.to)+'</p>').join('')+
       v.sights.map(s=>'<p><b>'+s[1]+'</b> · '+s[3]+' '+(sourceLink(s[4],'UNESCO')||'（京沪车窗导览）')+'</p>').join('')+(v.sights.length?'<small>按线路参考站间匹配，途经城市不一定停车。中途下车须另查票与接驳，窗外可见性受径路、天气、时段影响。</small>':'')+'</details>'+
       pair(line('fare','查往返票价'),line('book','去 12306 ↗'),line('a','查看去程'),line('b','查看返程'))+
       '<label class="tm14check"><input type="checkbox"> 我已核对两程实际车票与日期</label><button type="button" data-action="save" disabled>保存两程到行程</button><small role="status"></small></article>';
   }
   function render(note=''){
     rev++;const seen=models(),wishlist='CR300AF CR300BF CR400AF CR400BF CR400AF-A CR400BF-A CR400AF-Z CR400BF-Z'.split(' ').filter(n=>!seen.has(n));
     const why=!national10.hasDay(p.day)||!national10.hasDay(p.back)?'本机缺少去程或返程当天的时刻资料，请更新时刻或更改日期。':'未找到全段未乘且可按时回家的往返，可放宽时间、改选出发地或检查足迹关联。';
     const list=rows.slice(0,limit);
     out.innerHTML='<h3>'+esc(p.city)+' 出发 · '+rows.length+' 个往返区段</h3>'+
       '<small>'+sourceLink(national10.info.url,'GTFS 计划 '+national10.info.version)+' · '+p.day+' 至 '+p.back+'。按代表线路站序筛选 G/D/C 直达，未核实实际径路和余票。</small>'+
       (p.model==='any'?'':'<aside>已登记乘坐 '+seen.size+' 种车型。'+(p.model==='cr'&&wishlist.length?'未记录的复兴号有 '+wishlist.slice(0,4).join('、')+' 等。':'')+'当天车型待确认，未用于排名。</aside>')+
       (rows.length?'<small>游玩按每天 08–19 时、车站两端各留 60 分钟估算，未计晚点。预算只用有效成人二等座报价。查价向 12306 发送日期与站点。</small>'+
       '<details><summary>✦ 让 Kimi 比较往返方案</summary><small>仅发送偏好、预算、前八个非超支候选的新增站间数、分钟数、有效费用及看点数量到 Moonshot，可能产生费用。不上传站名、原文或乘车记录。</small>'+line('ask','同意发送，请 Kimi 选择','primary')+'</details>':'<p>'+why+'</p>'+line('map','核对未乘区段'))+
       '<p role="status">'+esc(note)+'</p>'+list.map(card).join('')+(rows.length>limit?line('more','再看四个区段'):'');
   }
   out.onchange=e=>{
     const a=e.target.closest('article');if(!a)return;
     const i=Number(a.dataset.index),v=rows[i],s=node(a,'[role=status]');
     if(e.target.type==='checkbox'){btn(a,'save').disabled=!e.target.checked;return;}
     const x=v.first[+node(a,'[data-leg=first]').value],y=v.second[+node(a,'[data-leg=second]').value];
     const c=combine(x,y,p);
     if(!c){s.textContent='游玩不足一小时或无法按时回家，已恢复原选择。';e.target.value=v[e.target.dataset.leg].indexOf(v.current[e.target.dataset.leg==='first'?'a':'b']);return;}
     rev++;node(out,'[role=status]').textContent='组合已修改，请重新核对。';v.current=c;a.outerHTML=card(v,i);
   };
   out.onclick=async e=>{
     const button=e.target.closest('[data-action]');if(!button)return;
     const k=button.dataset.action,a=button.closest('article'),v=a&&rows[+a.dataset.index],status=node(a||out,'[role=status]'),token=rev;
     if(k==='more'){limit+=4;render();return;}
     if(k==='map')return openGap13();
     if(k==='ask'){
       const list=rows.filter(v=>!v.current.over).slice(0,8);
       if(!list.length){status.textContent='所有候选均已超预算。';return;}
       if(!key){status.textContent='当前使用本机排序。可在 AI 页填写本次 Kimi 密钥。';return;}
       button.disabled=true;status.textContent='Kimi 正在比较…';
       try{
         const r=await window.reason12(prompt(p,list));if(!d.open||rev!==token)return;
         const result=checkAI(r,list);if(!result)throw Error();
         rows=[result,...rows.filter(x=>x!==result)];
         render('Kimi 推荐先看 '+result.current.a.to+' · '+({gap:'新增站间',time:'游玩时长',cost:'有效费用',safe:'返程余量',view:'沿线看点'})[r.why]);
       }catch{if(rev===token)status.textContent='没有取得有效建议，已保留本机排序。';}finally{button.disabled=false;}
       return;
     }
     if(!v)return;
     if(k==='book')return booking();
     if(k==='a'||k==='b')return maps13.plan(v.current[k],d);
     if(k==='save'&&node(a,'input').checked){status.textContent=save(v.current);return;}
     if(k==='fare'){
       button.disabled=true;status.textContent='正在核对往返日期与票价…';
       let failed=false;
       try{for(const l of [v.current.a,v.current.b]){if(rev!==token||!d.open)return;await rail10.get(l.day,l.from,l.to);}}
       catch{failed=true;}
       if(rev!==token||!d.open)return;
       rows=options(p);render(failed?'未能查全票价，请去 12306 复核。':'已重新匹配两程，缺少对应车次报价时仍显示待查。');
       out.scrollIntoView({block:'start'});
     }
   };
   const refresh=()=>clear('时刻或票价已变更，请重新匹配。');
   for(const k of ['schedule11change','fare14expired'])window.addEventListener(k,refresh);
   d.addEventListener('close',()=>{rev++;for(const k of ['schedule11change','fare14expired'])window.removeEventListener(k,refresh);},{once:true});
   form();
 }
 return {replay,scene,yearTrips,film,open,parse,options,combine,prompt,checkAI};
})();
function openReplay14(){tripsmap14.replay();}
function openGapAI14(text=''){tripsmap14.open(text);}
