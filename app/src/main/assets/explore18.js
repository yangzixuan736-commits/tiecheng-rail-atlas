// 逐光远行 · Local railway lab. Every chart is computed from the active feed.
const explore18=(()=>{
 const str=v=>esc(String(v??'')),now=()=>offsetDate(0);
 const tap=(id,title,cls='')=>'<button type="button" data-rail18="'+id+'" class="'+cls+'">'+title+'</button>';
 const pair=(...a)=>'<div class="rPair18">'+a.join('')+'</div>';
 const opt=(v,t=v)=>'<option value="'+str(v)+'">'+str(t)+'</option>';
 const lineOptions=()=>atlas12.routes.map((r,i)=>opt(i,r[1])).join('');
 const row=(label,body)=>'<label>'+label+body+'</label>';
 const fmt=m=>replay11.hhmm(m)+(m>=1440?'+'+Math.floor(m/1440):'');
 const tone=['#5ae8dd','#fdb766','#8faaff','#fd89b4','#b3e864','#81dcff','#cb9dff','#ff9b6d'];
 function panel(title,id,content){
   const d=toolDialog08(title,'<section class="mod12 rLab18">'+content+'</section>','rl18'+id);
   const q=s=>d.querySelector(s),b=k=>q('[data-rail18="'+k+'"]');
   return {d,q,b,on:(k,fn)=>b(k).onclick=fn};
 }
 function open(){
   const entries=[['列车运行图','区间 · 时间 · 停站',diagram],['山河航线','地势 · 走向 · 车站',terrain],
    ['站名拼字','用站名拼出一句话',sign],['旅行回忆录','封存每年的足迹',memoir],
    ['摄影测光台','光线 · 快门 · 选车',camera],['立体枢纽','透视四座车站',hub],
    ['车型实验室','编组 · 内饰 · 演化',museum],['识车挑战','多角度辨认车头',quiz]];
   const {on}=panel('铁路探索','Open','<header><small>逐光远行　 /　 18</small><h2>沿着铁轨读中国</h2><p>在运行图里看懂车次，沿途收集你的车站。</p></header>'+
    pair(...entries.map(([t,v],i)=>tap(i,'<b>'+t+'</b><small>'+v+'</small>','rLaunch18')))+tap('more','地图模式与沿线工具　›'));
   entries.forEach((a,i)=>on(i,()=>a[2]()));on('more',()=>explorer17.open());
 }

 // Calendar dates apply at the originating station. Rebase minutes at the
 // selected boarding station, including trains originating on earlier days.
 function runs(day,names,reverse=false,index=planner11.lookupIndex14()){
   const {byName,days,origin,names:labels}=index;
   const first=reverse?names.at(-1):names[0],last=reverse?names[0]:names.at(-1);
   if(!day||!first||!last||first===last)return [];
   const rows=[],at=byName.get(first)||[],epoch=Date.parse(day)/86400000-origin;
   const positions=new Map(names.map((n,i)=>[n,i]));
   for(let a=0;a<at.length;a+=2){
     const t=at[a],j=at[a+1],shift=Math.floor(t[j+2]/1440),off=1440*shift;
     if(!days[t[2]].has(epoch-shift))continue;
     const calls=[];
     for(let k=j;k<t.length;k+=3){
       const name=labels[t[k]],p=positions.get(name);
       const arr=(k===j?t[k+2]:t[k+1])-off,dep=(name===last?t[k+1]:t[k+2])-off;
       if(!Number.isFinite(arr)||!Number.isFinite(dep)||dep<arr||(calls.length&&arr<calls.at(-1).dep))break;
       calls.push({name,p,arr,dep});
       if(name===last){
         rows.push({code:t[0],start:calls[0].dep,end:arr,reverse,calls,origin:replay11.addDay(day,-shift)});
         break;
       }
     }
   }
   return rows.sort((a,b)=>a.start-b.start||a.end-b.end);
 }
 // Store only the four lookup fields and an optional departure for disambiguation.
 // The origin date is derived from the timetable, never from the ticket's serviceDate.
 function context(t){
   if(!t)return null;
   const station=v=>rail10.normalize(String(v||'').trim());
   const from=station(t.from),to=station(t.to);
   const options=[];
   if(from&&to&&from!==to)atlas12.routes.forEach((route,k)=>{
     const list=atlas12.full(route),i=list.indexOf(from),j=list.indexOf(to);
     if(i>=0&&j>=0)options.push({key:String(k),i:Math.min(i,j),j:Math.max(i,j),dir:i<j?'out':'in'});
   });
   // Do not guess a line when multiple reference corridors include both stops.
   return {from,to,code:String(t.train||'').trim().toUpperCase(),day:String(t.day||''),
     dep:t.card?.dep||'',ambiguous:options.length>1,
     axis:options.length===1?options[0]:{key:'segment',i:0,j:1,dir:'out'}};
 }
 function credit(){
   const info=national10.info;
   return sourceLink(info.url,railCoverage.version())+' · wensimehrp (Jeremy Gao) · '+sourceLink(info.licenseUrl,'CC BY 4.0')+'。时刻经整理，开行与到发请向铁路 12306 核对。';
 }
 function diagram(t){
   const original=context(t),info=national10.info;
   const day0=original?original.day:now()>=info.first&&now()<=info.denseLast?now():(info.denseLast||now());
   const custom=original?.axis.key==='segment';
   const intro=original?'<div class="rTrip18"><b>'+str(original.code||'车次待选')+' · '+str(original.from||'起点待填')+' → '+str(original.to||'终点待填')+'</b>'+
     '<small>原行程 · '+str(original.day||'日期待填')+' 上车'+(original.dep?' '+str(original.dep):'')+'</small>'+tap('reset','还原筛选')+'</div>':'';
   const {d,q,b,on}=panel('列车运行图','Chart',intro+
     pair(row('参考站序','<select name="route">'+(custom?opt('segment','仅按区间'):'')+lineOptions()+'</select>'),row('上车日期','<input type="date" value="'+str(day0)+'">'))+
     pair(row('区间 A','<select name="from"></select>'),row('区间 B','<select name="to"></select>'))+
     '<div class="rAxes18"><select name="dir" aria-label="行车方向">'+opt('all','双向叠加')+opt('out','A → B')+opt('in','B → A')+'</select>'+
     '<select name="zoom" aria-label="时间轴缩放">'+[1,2,4,8].map(n=>opt(n,'时间 ×'+n)).join('')+'</select>'+
     '<select name="space" aria-label="站序轴缩放">'+[1,1.5,2].map(n=>opt(n,'站序 ×'+n)).join('')+'</select></div>'+
     '<div role="status"></div>'+tap('browse','浏览区间其他计划')+'<div class="rChart18"><div class="rLabels18"></div><div class="rScroll18" tabindex="0" aria-label="计划运行图，可横向与纵向滚动"></div></div>'+
     '<div data-cursor18 aria-live="polite"></div>'+
     '<div class="rTabs18"></div><div class="rPages18">'+tap('prev','上一组')+'<output></output>'+tap('next','下一组')+'</div>'+
     '<article></article><small>计划运行图 · 圆点为计划停站，横线为停留。斜线仅连接已知时刻，交点不能证明现场交会。站序等距，不代表实际径路、通过时刻或设备定位。+1 表示次日。</small>'+
     '<small data-credit18></small>');
   const route=q('[name=route]'),from=q('[name=from]'),to=q('[name=to]'),date=q('input'),dir=q('[name=dir]'),zoom=q('[name=zoom]'),scroll=q('.rScroll18');
   const status=q('[role=status]'),detail=q('article'),labels=q('.rLabels18'),tabs=q('.rTabs18');
   const space=q('[name=space]'),cursor=q('[data-cursor18]'),chart=q('.rChart18');
   let names=[],rows=[],batch=[],n=0,chosen=0,minute,axis,match=null,width=0;
   const canCompare=typeof ResizeObserver==='function'&&!!graphics();
   const stations=()=>route.value==='segment'?[original.from,original.to]:atlas12.full(atlas12.routes[+route.value]);
   function change(restore=false){
     const list=stations();
     from.innerHTML=to.innerHTML=list.map((v,i)=>opt(i,v||'待填')).join('');
     from.selectedIndex=restore?original.axis.i:0;
     to.selectedIndex=restore?original.axis.j:list.length-1;
     refresh();
   }
   function reset(){
     route.value=original.axis.key;dir.value=original.axis.dir;date.value=original.day;
     change(true);
   }
   function refresh(reason){
     if(!d.open)return;
     const before=batch[chosen],switching=reason?.type==='schedule11change';
     const keep=switching?[d.scrollTop,scroll.scrollLeft,scroll.scrollTop]:null;
     const i=+from.value,j=+to.value,day=date.value;
     names=stations().slice(Math.min(i,j),Math.max(i,j)+1);if(i>j)names.reverse();
     const notes=[];
     if(switching)notes.push('时刻资料已切换，已按当前筛选重新核对。');
     if(route.value==='segment')notes.push(original.ambiguous?'有多条参考线路，暂按两端绘制。':'参考线路未收录这一区间，暂按两端绘制。');
     const forward=original&&names[0]===original.from&&names.at(-1)===original.to;
     const reverse=original&&names[0]===original.to&&names.at(-1)===original.from;
     const same=original&&day===original.day&&((forward&&dir.value!=='in')||(reverse&&dir.value!=='out'));
     const {first,lastBoard}=national10.info;
     rows=[];match=null;b('browse').hidden=true;
     q('[data-credit18]').innerHTML=credit();
     let problem=national10.failed?'本机时刻加载失败，请重新加载或更新资料。':
       !day?'请选择有效的上车日期。':!names[0]||!names.at(-1)?'原行程缺少完整车站，请先核对。':
       names[0]===names.at(-1)?'请选两个不同车站。':
       day<first||day>lastBoard?'上车日超出本机资料范围（'+first+' 至 '+lastBoard+'）。':'';
     if(!problem){
       try{
         const index=planner11.lookupIndex14();
         const out=dir.value==='in'?[]:runs(day,names,false,index),back=dir.value==='out'?[]:runs(day,names,true,index);
         rows=out.concat(back).sort((a,b)=>a.start-b.start);
         if(!rows.length)problem='该上车日、方向和区间未收录直达计划，请核对完整站名或在 12306 查询。';
         else{
           const found=same?rows.filter(r=>r.code===original.code&&r.reverse===reverse):[];
           const timed=found.length>1?found.filter(r=>fmt(r.start)===original.dep):found;
           if(timed.length===1)match=timed[0];
           if(original&&!match){
             if(same&&reason!=='browse'){
               problem=!original.code?'原行程未指定车次。':found.length?'同号记录不唯一，请核对发车时间。':'未收录原车次在该上车日及区间的计划，不能据此判断停运。';
               b('browse').hidden=false;rows=[];
             }else notes.push('正在浏览其他计划。');
           }
           if(rows.length)notes.push((dir.value==='all'?'':rows[0].calls[0].name+' → '+rows[0].calls.at(-1).name+' · ')+rows.length+' 趟计划'+(dir.value==='all'?' · 正向 '+out.length+' / 反向 '+back.length:'')+
             (national10.count(day)<national10.info.dailyPeak/2?' · 资料较少':''));
         }
       }catch{rows=[];problem='本机时刻索引不可用，请重新加载或更新资料。';}
     }
     if(problem)notes.push(problem);
     status.textContent=notes.join(' ');
     const previous=switching&&before&&rows.find(r=>r.code===before.code&&r.reverse===before.reverse&&r.start===before.start);
     const pos=Math.max(0,rows.indexOf(previous||match));
     n=pos-pos%8;page(pos-n);
     if(keep&&previous){d.scrollTop=keep[0];scroll.scrollLeft=keep[1];scroll.scrollTop=keep[2];}
   }
   function page(index=0){
     batch=rows.slice(n,n+8);chosen=index;minute=null;axis=null;
     cursor.hidden=!batch.length;cursor.textContent='';
     for(const el of [q('.rChart18'),q('.rPages18'),detail,tabs])el.hidden=!batch.length;
     scroll.replaceChildren();tabs.replaceChildren();labels.replaceChildren();detail.replaceChildren();
     if(!batch.length)return;
     b('prev').disabled=n===0;b('next').disabled=n+8>=rows.length;
     q('output').textContent=(n+1)+'–'+(n+batch.length)+' / '+rows.length;
     tabs.innerHTML=batch.map((r,i)=>tap('r'+i,'<i style="background:'+tone[i]+'"></i>'+str(r.code)+(r===match?'<small>原行程</small>':''))).join('');
     batch.forEach((r,i)=>on('r'+i,()=>{minute=null;choose(i);frameStart()}));
     draw();frameStart();
   }
   function frameStart(){
     const r=batch[chosen];if(!r||!axis)return;
     scroll.scrollLeft=axis.left(r.start)-30;
     scroll.scrollTop=r.reverse?scroll.scrollHeight:0;
     labels.scrollTop=scroll.scrollTop;
   }
   function read(){
     if(!axis||!batch.length)return;
     const marker=q('.rMarker18'),r=batch[chosen];
     marker.hidden=minute==null;
     if(minute==null){cursor.textContent='点击图面，查看所选列车在该时刻的计划。';return;}
     marker.style.left=axis.left(minute)+'px';
     const call=r.calls.find(c=>c.arr<=minute&&c.dep>=minute);
     const next=r.calls.findIndex(c=>c.arr>minute);
     const message=minute<r.start?'区间尚未发车':minute>r.end?'区间已到达':
      call?call.name+' · '+(call===r.calls[0]?'发车':call===r.calls.at(-1)?'到达':'停站'):
      next>0?r.calls[next-1].name+' → '+r.calls[next].name+' · 距计划到站 '+(r.calls[next].arr-minute)+' 分钟':'';
     cursor.textContent=fmt(minute)+' · '+r.code+'　'+message;
   }
   function choose(i){
     chosen=i;
     batch.forEach((r,j)=>{b('r'+j).setAttribute('aria-pressed',String(j===i));});
     scroll.querySelectorAll('g[data-run]').forEach(g=>g.style.opacity=+g.dataset.run===i?'1':'.47');
     const g=q('g[data-run="'+i+'"]');if(g)g.parentNode.append(g);
     const r=batch[i];
     const first=r.calls[0],last=r.calls.at(-1);
     labels.querySelectorAll('[data-end]').forEach(el=>el.removeAttribute('data-end'));
     for(const [p,text] of [[first.p,'上'],[last.p,'下']])labels.children[p+1]?.setAttribute('data-end',text);
     read();
     const heading=r.code+' · '+first.name+' → '+last.name,day=date.value;
     detail.innerHTML='<b>'+str(heading)+'</b><small>'+str(day)+' 上车 · 计划 '+(r.end-r.start)+' 分钟'+(day===r.origin?'':'<br>始发日 '+str(r.origin))+'</small>'+
       (original?'<strong>'+(r===match?'原行程'+(original.dep&&original.dep!==fmt(r.start)?' · 发车时刻有差异，请核对':''):'浏览其他计划')+'</strong>':'')+
       pair(tap('map','区间地图'),tap('models','车型图鉴'))+
       '<small>计划停站 · 点站名看站房与教学模型</small>'+callsHTML(r,true)+
       (r.calls.some(c=>c.p==null)?'<small>* 不在参考站序内，仍计入计划停站。</small>':'')+tap('compare','双车线路对照');
     const description=heading+' · '+day;
     on('map',()=>segmentMap(r,description));
     on('models',()=>modelSearch(description));
     r.calls.forEach((c,j)=>on('call'+j,()=>hub(c.name,description+' · '+callTime(r,j))));
     b('compare').hidden=!canCompare;
     on('compare',()=>explorer17.compare(r.code,batch.find(a=>a.origin===r.origin&&a.code!==r.code)?.code||'',r.origin));
   }
   function draw(){
     if(!batch.length)return;
     try{
       if(typeof SVGSVGElement!=='function')throw Error('SVG');
       chart.hidden=false;width=scroll.clientWidth;
       plot();
       if(!scroll.querySelector('svg')?.createSVGPoint)throw Error('SVG');
     }catch{
       axis=null;chart.hidden=true;scroll.replaceChildren();labels.replaceChildren();
       cursor.textContent='运行图绘制不可用，请查看下方计划停站。';
     }
     choose(chosen);
   }
   function plot(){
     const lo=Math.floor(Math.min(...batch.map(r=>r.start))/30)*30,hi=Math.max(lo+60,Math.ceil(Math.max(...batch.map(r=>r.end))/30)*30);
     const pitch=22*Number(space.value);
     const w=Math.max(180,scroll.clientWidth)*Number(zoom.value),h=pitch*names.length+42;
     const left=m=>18+(w-42)*(m-lo)/(hi-lo),top=i=>26+(i+.5)*pitch;
     axis={left,minuteAt:x=>Math.min(hi,Math.max(lo,Math.round(lo+(x-18)*(hi-lo)/(w-42))))};
     labels.style.setProperty('--pitch18',pitch+'px');
     const step=[5,10,15,30,60,120,180,240,360,480,720,1440].find(k=>left(lo+k)-18>=49)||1440;
     labels.innerHTML='<span>北京时间</span>'+names.map(n=>'<span>'+str(n)+'</span>').join('');
     let ticks='',svg='';
     for(let t=Math.ceil(lo/step)*step;t<=hi;t+=step){
       const x=left(t);ticks+='<span style="left:'+x+'px">'+fmt(t)+'</span>';
       svg+='<path d="M'+x+' 24V'+(h-13)+'" stroke="#35546f"/>';
     }
     names.forEach((_,i)=>svg+='<path d="M0 '+top(i)+'H'+w+'" stroke="#24445f"/>');
     batch.forEach((r,i)=>{
       const visible=r.calls.filter(c=>c.p!=null);
       const path=visible.map(c=>left(c.arr)+','+top(c.p)+' '+left(c.dep)+','+top(c.p)).join(' ');
       svg+='<g data-run="'+i+'" stroke="'+tone[i]+'"><polyline points="'+path+'" fill="none" stroke-width="2"/><polyline points="'+path+'" fill="none" stroke="transparent" stroke-width="13"/>'+
        visible.map(c=>'<circle cx="'+left(c.arr)+'" cy="'+top(c.p)+'" r="3.3" fill="#082039" stroke-width="2"/>').join('')+'</g>';
     });
     scroll.innerHTML='<div style="width:'+w+'px;height:'+h+'px"><div class="rTicks18">'+ticks+'</div><svg width="'+w+'" height="'+h+'" role="img" aria-label="双轴列车计划运行图">'+svg+'</svg><i hidden class="rMarker18"></i></div>';
   }
   scroll.onclick=e=>{
     if(!axis)return;
     minute=axis.minuteAt(e.clientX-scroll.firstElementChild.getBoundingClientRect().left);
     const g=e.target.closest('[data-run]');if(g)choose(+g.dataset.run);else read();
   };
   scroll.onscroll=()=>labels.scrollTop=scroll.scrollTop;
   if(original)on('reset',reset);
   on('browse',()=>refresh('browse'));
   route.onchange=()=>change();from.onchange=to.onchange=dir.onchange=date.onchange=refresh;
   zoom.onchange=space.onchange=()=>{minute=null;draw();frameStart()};
   on('prev',()=>{n-=8;page()});on('next',()=>{n+=8;page()});
   const watch=typeof ResizeObserver==='function'?new ResizeObserver(()=>{
     if(!d.open||!axis||scroll.clientWidth===width)return;
     const x=scroll.scrollLeft/Math.max(1,width),y=scroll.scrollTop;
     draw();scroll.scrollLeft=x*width;scroll.scrollTop=y;labels.scrollTop=scroll.scrollTop;
   }):null;
   watch?.observe(scroll);
   window.addEventListener('schedule11change',refresh);
   d.addEventListener('close',()=>{watch?.disconnect();window.removeEventListener('schedule11change',refresh)},{once:true});
   if(original)reset();else change();
 }

 function graphics(canvas){
   try{return (canvas||document.createElement('canvas')).getContext('2d');}catch{return null;}
 }
 function callTime(r,j){
   const {arr,dep}=r.calls[j];
   return j===0?'上车 '+fmt(dep)+' 发':j===r.calls.length-1?'下车 '+fmt(arr)+' 到':fmt(arr)+(arr!==dep?'–'+fmt(dep):'');
 }
 function callsHTML(r,buttons=false){
   return '<div class="rCalls18">'+r.calls.map(({name,p},j)=>{
     const label='<b>'+str(name)+(buttons&&p==null?' *':'')+'</b><small>'+callTime(r,j)+'</small>';
     return buttons?tap('call'+j,label,j===0||j===r.calls.length-1?'rEnd18':''):'<span>'+label+'</span>';
   }).join('')+'</div>';
 }
 function segmentMap(r,description){
   const {d,q}=panel('铁路地图 · 计划停站','Segment',
     '<b>'+str(description)+'</b><small>站点位置示意 · 虚线按计划停站顺序连接，不代表实际径路。未使用设备定位。</small>'+
     '<canvas class="rSegment18" role="img" aria-label="区间停站分布示意"></canvas><div role="status"></div>'+
     '<small>铁路底图 © '+sourceLink('https://www.openstreetmap.org/copyright','OpenStreetMap 贡献者')+' · '+
     sourceLink('https://opendatacommons.org/licenses/odbl/1-0/','ODbL 1.0')+' · 轮廓 '+sourceLink('https://www.naturalearthdata.com/about/terms-of-use/','Natural Earth 公有领域')+'</small>'+
     callsHTML(r)+'<small>站点与计划 · '+credit()+'</small>');
   const canvas=q('canvas'),points=r.calls.map(c=>c.name);
   let width=0;
   function draw(){
     if(!d.open||canvas.hidden||width===canvas.clientWidth)return;
     width=canvas.clientWidth;
     try{if(graphics(canvas)&&atlas12.stopMap(canvas,points))return;}catch{}
     canvas.hidden=true;
     q('[role=status]').textContent='底图、坐标或绘图能力不足，请查看下方停站。';
   }
   draw();
   const observer=typeof ResizeObserver==='function'?new ResizeObserver(draw):null;
   observer?.observe(canvas);
   // A new feed can change the coordinates as well as the stop list.
   function stale(){
     observer?.disconnect();
     q('.rLab18').textContent='时刻资料已切换，请返回运行图，按新计划重新打开地图。';
   }
   window.addEventListener('schedule11change',stale,{once:true});
   d.addEventListener('close',()=>{observer?.disconnect();window.removeEventListener('schedule11change',stale)},{once:true});
 }
 function localPhoto(box,markup){
   const fallback=()=>{box.textContent='本机暂无可用照片，可查看文字资料。';};
   if(!markup)return fallback();
   box.innerHTML=markup;
   const img=box.querySelector('img');
   if(!img||img.complete&&!img.naturalWidth)return fallback();
   img.onerror=fallback;
 }
 function stationPhoto(box,name){
   const photo=window.STATION_PHOTOS?.[name];
   localPhoto(box,photo?.img?.startsWith('data:image/')&&photo.credit&&photo.url&&
     '<figure class="photo"><img src="'+str(photo.img)+'" alt="'+str(photo.caption||name+'站资料照')+'"><figcaption>'+
     str(photo.caption||name+'站资料照')+' · '+str(photo.credit)+' '+sourceLink(photo.url,'原图')+' '+sourceLink(photo.licenseUrl,'许可')+'</figcaption></figure>');
 }
 function modelSearch(description){
   const {q,on}=panel('车型图鉴 · 检索','Models','<b>'+str(description)+'</b>'+
     '<small>没有当日配属依据。请按观察到的型号或系列检索，图鉴实拍和模型仅供识别。</small>'+
     row('搜索全部车型','<input type="search" maxlength="60" placeholder="输入型号或系列">')+
     '<div role="status"></div><div class="rPair18"></div>'+tap('more','显示更多')+'<article hidden></article>');
   const input=q('input'),list=q('.rPair18'),card=q('article'),more=q('[data-rail18="more"]'),status=q('[role=status]');
   let limit=8;
   function select({i,f}){
     const key=typeof photos==='object'&&photos?familyKey(f):null,photo=key&&photos[key];
     const model=typeof fleet15==='object'&&typeof openGarage16==='function'&&fleet15.profile(i);
     const canShow=model&&graphics();
     card.hidden=false;
     card.innerHTML='<b>'+str(f.n)+(f.n===f.g?'':' · '+str(f.g))+'</b><small>目录标注速度 '+str(f.v||'暂无资料')+' · 编组 '+str(f.c||'暂无资料')+'</small>'+
       sourceLink(f.u,'车型资料依据')+'<div data-photo></div>'+
       (canShow?tap('garage','在三维车库查看 · 系列示意'):'<small>本机暂无可用三维模型，保留目录参数。</small>');
     localPhoto(q('[data-photo]'),photo?.img?.startsWith('data:image/')&&photoBlock(key));
     if(canShow)on('garage',()=>openGarage16(i));
     card.scrollIntoView({block:'nearest'});
   }
   function search(){
     card.hidden=true;card.replaceChildren();
     const rows=modelMatches(input.value);
     list.innerHTML=rows.slice(0,limit).map(({f},j)=>tap('model'+j,str(f.n))).join('');
     rows.slice(0,limit).forEach((v,j)=>on('model'+j,()=>select(v)));
     more.hidden=rows.length<=limit;
     status.textContent=rows.length?rows.length+' 条图鉴记录 · 请选择型号':'没有匹配的车型，请尝试其他关键词。';
   }
   input.oninput=()=>{limit=8;search()};
   on('more',()=>{limit+=16;search()});search();
 }

const finished=()=>confirmedRides09().sort((a,b)=>a.day.localeCompare(b.day)||(a.card?.dep||'').localeCompare(b.card?.dep||''));
 function postcard(canvas,title,tag,theme=0){
   canvas.width=900;canvas.height=600;
   const c=canvas.getContext('2d'),g=c.createLinearGradient(0,0,900,600);
   g.addColorStop(0,'#102f51');g.addColorStop(.6,'#071935');g.addColorStop(1,theme?'#19365b':'#0a5562');
   c.fillStyle=g;c.fillRect(0,0,900,600);
   const paint=(s,x,y,px=28,color='#eaf7ff',align='left',max=770)=>{
     c.fillStyle=color;c.font='600 '+px+'px sans-serif';c.textAlign=align;c.fillText(s,x,y,max);
   };
   for(let i=0;i<14;i++){
     c.beginPath();c.moveTo(0,450+i*25);c.bezierCurveTo(440,570+i*10,490,350+i*40,900,186+i*18);
     c.strokeStyle=i===1?'#66ffedaa':'#6bcbff35';c.lineWidth=2;c.stroke();
   }
   paint('铁程　 /　 逐光远行',52,65,24,'#75ecdd');paint(tag,848,65,24,'#ffc692','right');
   paint(title,52,152,50);paint('T I E C H E N G　　•　　R A I L   D I A R Y',52,550,19,'#98cfe2');
   return paint;
 }
 function share(canvas,name){
try{publicPreview09(canvas.toDataURL('image/png'),name);}
catch{msg('无法生成图片，请检查可用空间后重试');}
 }
 function sign(){
   const visits=journalFacts08().places,picks=[];
const names=new Set(stationBook.map(v=>v[0]));
for(const [,name] of national10.data.stops)if(name)names.add(name);
   const {q,on,b}=panel('站名拼字','Sign','<small>每个字选一座含有这个字的车站。已乘区段的上下车站优先，其他车站仅用于拼字，不会点亮足迹。</small>'+
    pair(row('输入 1–8 个汉字','<input type="text" maxlength="8" value="山河" autocomplete="off">'),tap('seed','从足迹取字'))+
    '<canvas class="rPoster18" aria-label="站名拼字明信片"></canvas><div role="status"></div><div class="rPair18" data-picks></div>'+tap('share','预览明信片','primary'));
   const input=q('input'),canvas=q('canvas'),status=q('[role=status]'),box=q('[data-picks]');
   function draw(){
     const count=picks.filter(v=>visits.has(v.n)).length,missing=picks.filter(v=>!v.n);
     const paint=postcard(canvas,'我的站名明信片','已到访 '+count+' / '+picks.length);
     picks.forEach(({char,n},i)=>{
       const columns=picks.length>4?4:picks.length,cols=Math.min(columns,picks.length-Math.floor(i/4)*4);
       const x=50+800*(.5+i%4)/cols,y=(picks.length>4?253:313)+162*Math.floor(i/4);
       paint(char,x,y,74,n?visits.has(n)?'#70f4db':'#ffd2a2':'#819bb0','center');
       paint(n||'未匹配',x,y+39,26,'#ebfaff','center',182);
if(n)paint(visits.has(n)?'已到访':'仅拼字',x,y+68,20,visits.has(n)?'#70f4db':'#ffd2a2','center',175);
     });
     b('share').disabled=!!missing.length||!picks.length;
     status.textContent=!picks.length?'请输入汉字':missing.length?'本机站名未收录「'+missing.map(v=>v.char).join('、')+'」，请换字。':'已到访 '+count+' 字 · 仅拼字 '+(picks.length-count)+' 字。可更换对应车站。';
   }
   function rebuild(){
     box.replaceChildren();picks.length=0;
const chars=[...input.value.trim()];
if(!chars.length||chars.length>8||chars.some(c=>!/^\p{Script=Han}$/u.test(c))){
draw();status.textContent='请输入 1–8 个汉字。';return;
}
for(const char of chars){
       const a=[...names].filter(n=>n.includes(char)).sort((x,y)=>Number(visits.has(y))-Number(visits.has(x)));
       const item={char,n:a[0]};picks.push(item);
       if(!a.length)continue;
       const label=document.createElement('label');label.innerHTML=str(char)+'<select>'+a.map(n=>opt(n,(visits.has(n)?'到过 · ':'仅拼字 · ')+n)).join('')+'</select>';
       label.querySelector('select').onchange=e=>{item.n=e.target.value;draw()};box.append(label);
     }
     draw();
   }
   on('seed',()=>{input.value=Array.from(visits).filter(n=>names.has(n)).slice(0,8).map(n=>Array.from(n)[0]).join('');rebuild()});
   b('seed').disabled=![...visits].some(n=>names.has(n));on('share',()=>share(canvas,'站名拼字'));input.oninput=rebuild;rebuild();
 }
 function memoir(){
   const rows=finished(),years=Array.from(new Set(rows.map(t=>t.day.slice(0,4)))).reverse();
   const {q,on,b}=panel('旅行回忆录','Memoir',row('回顾时段','<select>'+opt('','全部年份')+years.map(y=>opt(y,y+' 年')).join('')+'</select>')+
    '<canvas class="rPoster18" aria-label="足迹年度纪念卡"></canvas><section data-story></section>'+
    pair(tap('share','预览纪念卡','primary'),tap('journal','足迹地图'))+pair(tap('replay','年度回放'),tap('sign','站名明信片'))+tap('notes','查看车窗日记')+
    '<small>仅统计已标记乘坐且未取消的区段。里程含手填及轨迹估算，缺失不补算。纪念卡不含具体日期、站名、车次、座位和照片。</small>');
   const box=q('[data-story]'),canvas=q('canvas'),year=q('select');
   function refresh(){
     const a=rows.filter(t=>t.day.startsWith(year.value)),s=journalFacts08('',a);
     const paint=postcard(canvas,(year.value||'历年')+' · 铁路记忆',s.rides+' 段旅途',1);
     paint(s.withKm?journalNum08(s.km)+' km':s.rides?'里程未知':'下一站，远方',55,301,76,'#8df2df');
     paint((s.cities.size||'待核')+' 座城市　 /　 '+s.places.size+' 座车站　 /　 '+(s.withModel?s.models.size+' 款车型':'车型未知'),55,389,32);
paint(s.rides?['参考里程覆盖 '+s.withKm+' 段',s.rides>s.withKm&&(s.rides-s.withKm)+' 段里程未知',s.rides>s.withModel&&(s.rides-s.withModel)+' 段车型未知'].filter(Boolean).join('　/　'):'从确认第一次乘车开始',55,451,24,'#aacce2');
     b('share').disabled=!s.rides;
     if(!s.rides){box.textContent='在乘车卡中点「我已乘坐 · 登记足迹」，这里就会出现你的第一篇回忆。';return;}
     const count=new Map(),month=Array(12).fill(0);
     let longest=0,best;
     for(const t of a){
       const meters=t.footprint.km||trackKm08(storedTrack(t));
       if(meters>longest){longest=meters;best=t}
       const n=stationName(t.footprint.to);count.set(n,(count.get(n)||0)+1);
       month[Number(t.day.slice(5,7))-1]++;
     }
     const [top,times]=Array.from(count).sort((x,y)=>y[1]-x[1])[0];
     const trace=t=>str(t.day)+' · '+str(t.train)+'<br>'+str(t.footprint.from)+' → '+str(t.footprint.to);
     box.innerHTML='<article><b>最初一程</b><p>'+trace(a[0])+'</p>'+
       (best?'<b>最长一段 · '+journalNum08(longest)+' km</b><p>'+trace(best)+'</p>':'')+
       '<b>最常抵达 · '+str(top)+'</b><p>共 '+times+' 次 · 本期累计乘车 '+journalTime08(s)+'</p></article>'+
       '<article><b>每月出行次数</b><div class="rMonths18">'+month.map((v,i)=>'<span>'+v+'<i style="height:'+Math.round(62*v/Math.max(1,...month))+'px"></i>'+(i+1)+'</span>').join('')+'</div><small>横轴为月份，柱上方为乘坐段数。</small></article>';
   }
   on('replay',()=>openReplay14());on('sign',sign);
on('journal',()=>openJournal08());on('notes',()=>explorer17.diary());on('share',()=>share(canvas,'铁路记忆'));
   year.onchange=refresh;refresh();
 }

 // Small-angle approximation of perpendicular motion on a 35 mm-equivalent
 // image. The calculation assumes a fixed camera and two pixels of blur.
 function shutter(kmh,dist,lens,angle,px=4000){
   const motion=kmh/3.6*Math.abs(Math.sin(angle*Math.PI/180))*lens*px/(36*dist);
   const speed=[30,60,125,250,500,1000,2000,4000,8000,16000,32000].find(n=>motion/n<=2);
   return {motion,speed};
 }
 function camera(){
   const {d,q,on}=panel('摄影测光台','Camera',
    pair(row('车站全名','<input name="name" value="北京南" maxlength="15">'),row('拍摄日期','<input type="date" min="1900-01-01" max="2100-12-31" value="'+now()+'">'))+
    '<section data-matches></section><article><b data-sun></b><canvas class="rSky18" aria-label="本站全天太阳高度及计划时刻"></canvas>'+
    row('拍摄时刻 · 北京时间','<input aria-label="拍摄时刻" type="range" name="minute" min="0" max="1439" value="420">')+
    '<div data-light></div>'+pair(tap('rise','跳到晨光'),tap('set','跳到暮光'))+'</article>'+
    pair(row('镜头方向 · 北为 0°','<input type="number" name="heading" value="90" min="0" max="359">'),row('侧拍夹角 °','<input type="number" name="angle" value="90" min="0" max="90">'))+
    pair(row('假设车速 km/h','<input type="number" name="speed" value="120" min="1" max="500">'),row('拍摄距离 m','<input type="number" name="dist" value="200" min="5" max="5000">'))+
    pair(row('等效焦距 mm','<input type="number" name="focal" value="70" min="8" max="1200">'),row('横向像素','<input type="number" name="px" value="4000" min="300" max="30000">'))+
    '<article data-speed></article><small>固定机位下以横向拖影不超过 2 像素估算。夹角按行驶方向和镜头光轴的锐角计算。忽略机身抖动、亮度和对焦误差，自行调整感光度与光圈。</small>'+
    '<section data-calls></section>'+pair(tap('plan','机位与天气'),tap('photos','铁路摄影册'))+
    '<small>NOAA 近似太阳位置，无天气、地形遮挡修正。车次取自本机 GTFS，仅供参考。只在允许拍摄的公共区域取景，遵守现场规定。</small>');
   const field=n=>q('[name="'+n+'"]'),station=field('name'),date=q('[type=date]'),m=field('minute'),heading=field('heading'),sky=q('canvas');
   const num=n=>Number(field(n).value),calls=q('[data-calls]'),sun=q('[data-sun]'),light=q('[data-light]'),speed=q('[data-speed]');
   let xy,day,skyline,hits,windows;
   function exposure(){
     if(['angle','dist','speed','px','focal'].some(n=>!field(n).value||!field(n).validity.valid)){
       speed.textContent='请检查车速、距离、等效焦距、角度与画幅像素。';return;
     }
     const s=shutter(num('speed'),num('dist'),num('focal'),num('angle'),num('px'));
     speed.innerHTML='<small>冻结运动 · 快门参考</small><h2>'+(s.motion<1?'正向拍摄，不适用':s.speed?'1 / '+s.speed+' s 或更快':'建议缩短焦距或增加距离')+'</h2><small>预估横向移动 '+Math.round(s.motion)+' 像素 / 秒，非实际测速。</small>';
   }
   function paint(){
     if(!xy)return;
     const v=+m.value,az=+heading.value,x=v/1440*700+10,p=explore16.light(day,v,xy,az);
     light.textContent=fmt(v)+'　太阳高度 '+p.alt.toFixed(1)+'° · 方位 '+Math.round(p.az)%360+'°'+(heading.value&&heading.validity.valid?' · '+p.label:'');
     const ctx=sky.getContext('2d');sky.width=720;sky.height=226;
     ctx.fillStyle='#0b1d37';ctx.fillRect(0,0,720,226);
     const pos=h=>164-h*1.65;
     ctx.lineWidth=2;
     for(const r of hits){ctx.fillStyle='#6bddd588';ctx.fillRect(10+r.minute*700/1440,168,2,17);}
     ctx.fillStyle='#345779';ctx.fillRect(0,164,720,2);
     ctx.font='22px sans-serif';ctx.fillStyle='#c6d7ec';ctx.textAlign='center';
     for(const h of [1,6,12,18,23])ctx.fillText(h+':00',10+h*700/24,216);
     ctx.beginPath();skyline.forEach((h,i)=>ctx.lineTo(10+i*700/144,pos(h)));
     ctx.strokeStyle='#ffd9a5';ctx.lineWidth=4;ctx.stroke();
     ctx.fillStyle='#6ef0f5';ctx.fillRect(x-1,0,2,185);ctx.beginPath();ctx.arc(x,Math.min(164,pos(p.alt)),9,0,Math.PI*2);ctx.fillStyle=p.alt>=0?'#ffb559':'#869bae';ctx.fill();
     const closest=[...hits].sort((a,b)=>Math.abs(v-a.minute)-Math.abs(v-b.minute)).slice(0,4);
     calls.innerHTML='<b>'+str(station.value)+' · 最近的站内计划</b><small>青色刻度为当日计划到发，非通过预测。'+str(national10.info.version)+' 版</small>'+
      (closest.length?pair(...closest.map((r,i)=>tap('h'+i,str(r.code)+' · '+fmt(r.minute)+'<small>'+r.kind+'</small>'))):'<small>无匹配时刻。</small>');
     closest.forEach((r,i)=>on('h'+i,()=>{m.value=r.minute;paint()}));
   }
   function refresh(){
     const name=stationName(station.value),s=q('[data-matches]');
     day=date.value;
     const known=stationIndex.has(name);xy=known&&day&&date.validity.valid?atlas12.point(name):null;
     s.innerHTML=!known&&name?pair(...stationBook.filter(a=>a[0].includes(name)).slice(0,4).map((r,i)=>tap('match'+i,str(r[0])))):'';
     s.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{station.value=btn.textContent;refresh()});
     sky.hidden=!xy;light.textContent=calls.textContent='';windows=null;
     if(!xy){sun.textContent=known?'暂无坐标或日期不正确':'请选择已收录车站';return;}
     windows=sun12.windows(day,...xy);hits=explore16.stationCalls(name,day);
     sun.textContent='日出 '+(windows.rise==null?'—':fmt(windows.rise))+'　 /　日落 '+(windows.set==null?'—':fmt(windows.set));
     skyline=Array.from({length:145},(_,i)=>sun12.solar(day,i*10,...xy).alt);paint();
   }
   on('rise',()=>{if(windows?.rise!=null){m.value=Math.min(1439,windows.rise+15);paint()}});
   on('set',()=>{if(windows?.set!=null){m.value=Math.max(0,windows.set-15);paint()}});
   on('photos',()=>openLens09());on('plan',()=>openPhoto16());
   q('.rLab18').oninput=e=>{if(e.target===station||e.target===date)refresh();else if(e.target===heading||e.target===m)paint();else exposure()};
   sky.onclick=e=>{m.value=Math.round(e.offsetX/sky.clientWidth*1440);paint()};
   window.addEventListener('schedule11change',refresh);
   d.addEventListener('close',()=>window.removeEventListener('schedule11change',refresh),{once:true});
   refresh();exposure();
 }

 const eco=()=>document.body.classList.contains('eco11');
 function terrain(){
   const {d,q,on,b}=panel('山河航线','Flight',
    pair(row('参考线路','<select name="route">'+lineOptions()+'</select>'),row('视角','<select name="mode">'+opt('fly','沿线飞行')+opt('north','正北朝上')+opt('night','夜色等高带')+'</select>'))+
    '<canvas class="rRelief18" width="700" height="520" aria-label="沿线地形及车站方向"></canvas>'+
    '<div data-bearing></div><input name="along" aria-label="沿站序移动" type="range" min="0" step="0.001">'+
    '<div class="rPages18">'+tap('back','上一站')+tap('play','飞行','primary')+tap('forward','下一站')+'</div>'+
    pair(row('视野宽度','<select name="scale">'+[120,260,480,900].map(k=>opt(k,k+' km')).join('')+'</select>'),row('行进方向','<select name="direction">'+opt('a','正向')+opt('b','反向')+'</select>'))+
    pair(tap('relief','地形总览'),tap('custom','地图配色'))+
    '<small>沿参考站点直线插值，航速按站序演示。方向以正北为 0°，地势按约 0.2° 网格插值并垂直放大。仅作地理科普，非实际轨道或海拔实测。</small>'+
    sourceLink('https://github.com/tilezen/joerd/blob/master/docs/attribution.md','Mapzen Terrain Tiles · 数据署名'));
   const item=n=>q('[name="'+n+'"]'),cv=q('canvas'),c=cv.getContext('2d'),progress=item('along'),scale=item('scale'),route=item('route'),mode=item('mode');
   let names=[],path=[],raf=0,last=0,play=false;
   route.value=String(atlas12.routes.findIndex(a=>a[0]==='qingzang'));scale.value='480';
   function refresh(){
     pause();names=atlas12.full(atlas12.routes[+route.value]).filter(n=>atlas12.point(n));
     if(item('direction').value==='b')names.reverse();
     path=names.map(n=>atlas12.point(n));progress.max=String(path.length-1);progress.value='0';draw();
   }
   function draw(){
     const t=+progress.value,i=Math.min(path.length-2,Math.floor(t)),a=path[i],z=path[i+1],p=t-i;
     const lon=a[0]+(z[0]-a[0])*p,lat=a[1]+(z[1]-a[1])*p,k=Math.cos(lat*Math.PI/180);
     const bearing=Math.atan2((z[0]-a[0])*k,z[1]-a[1]);
     const lead=mode.value==='north'?0:bearing,f=Math.cos(lead),s=Math.sin(lead),night=mode.value==='night';
     const span=+scale.value/111.2,alt=atlas12.height(lon,lat),N=eco()?17:31;
     const project=(x,y)=>{
       const u=lon+(x*f+y*s)*span/k,v=lat+(y*f-x*s)*span;
       const h=atlas12.height(u,v);
       return [350+700*x,330-445*y-(h-alt)*.034,h];
     };
     const projectGPS=([x,y])=>{
       const u=(x-lon)*k/span,v=(y-lat)/span;
       return project(u*f-v*s,u*s+v*f);
     };
     c.fillStyle='#071530';c.fillRect(0,0,700,520);
     let prev;
     for(let j=0;j<=N;j++){
       const next=Array.from({length:N+1},(_,m)=>project(m/N-.5,1.1-j*1.95/N));
       if(prev)for(let m=0;m<N;m++){
         const a=prev[m],b=prev[m+1],d=next[m+1],e=next[m];
         const h=(a[2]+d[2])*.5,light=Math.min(18,Math.max(-8,(a[2]-d[2])*.009));
         c.beginPath();c.moveTo(a[0],a[1]);for(const v of [b,d,e])c.lineTo(v[0],v[1]);c.closePath();
         c.fillStyle=night?'hsl(215,56%,'+(13+Math.floor(h/500)*2+light*.7)+'%)':
           'hsl('+(182-h*.015)+',40%,'+(24+h*.004+light)+'%)';
         c.strokeStyle=night?'#23708f':c.fillStyle;c.lineWidth=1;c.fill();c.stroke();
       }
       prev=next;
     }
     c.beginPath();for(const pt of path){const [x,y]=projectGPS(pt);c.lineTo(x,y)}
     c.strokeStyle='#08162f';c.lineWidth=11;c.stroke();c.strokeStyle='#fbb871';c.lineWidth=5;c.stroke();
     const seen=[];
     for(const m of [i+1,i,...path.map((_,j)=>j).filter(j=>j!==i&&j!==i+1)]){
       const [x,y]=projectGPS(path[m]);if(x<0||x>700||y<0||y>510)continue;
       c.beginPath();c.arc(x,y,6,0,Math.PI*2);c.fillStyle='#fff';c.fill();
       const label=names[m],tx=Math.max(12,Math.min(x+18,682-label.length*26)),ty=Math.max(36,y);
       if(seen.some(([u,v])=>Math.abs(u-tx)<130&&Math.abs(v-ty)<36))continue;
       c.font='bold 25px sans-serif';c.lineWidth=6;c.strokeStyle='#0a2037';c.strokeText(label,tx,ty);c.fillText(label,tx,ty);seen.push([tx,ty]);
     }
     c.save();c.translate(350,330);c.rotate(bearing-lead);c.fillStyle='#92fff7';c.strokeStyle='#075e74';c.lineWidth=3;
     c.beginPath();c.moveTo(0,-21);c.lineTo(-15,16);c.lineTo(0,9);c.lineTo(15,16);c.closePath();c.fill();c.stroke();c.restore();
     c.save();c.translate(56,64);c.rotate(-lead);c.fillStyle='#fff';c.textAlign='center';c.font='bold 23px sans-serif';c.fillText('N',0,-22);
     c.beginPath();c.moveTo(0,-18);c.lineTo(8,13);c.lineTo(-8,13);c.fill();c.restore();
     const heading=(Math.round(bearing*180/Math.PI)+360)%360;
     q('[data-bearing]').textContent=names[i]+' → '+names[i+1]+'　'+heading+'°　地表约 '+Math.round(alt)+' m';
     b('back').disabled=t===0;b('forward').disabled=t>=path.length-1;
   }
   function pause(){cancelAnimationFrame(raf);play=false;last=0;b('play').textContent='飞行'}
   function move(t){
     if(!play||document.hidden||!d.open){pause();return;}
     if(!last)last=t;
     if(t-last>(eco()?155:60)){
       progress.value=String(+progress.value+Math.min(250,t-last)/3400);draw();last=t;
       if(+progress.value>=path.length-1){pause();return;}
     }
     raf=requestAnimationFrame(move);
   }
   on('play',()=>{
     if(play){pause();return;}
     if(+progress.value>=path.length-1)progress.value='0';
     play=true;b('play').textContent='暂停';raf=requestAnimationFrame(move);
   });
   on('back',()=>{pause();progress.value=Math.ceil(+progress.value)-1;draw()});
   on('forward',()=>{pause();progress.value=Math.floor(+progress.value)+1;draw()});
   on('relief',()=>{pause();openAtlas12('terrain')});on('custom',()=>{pause();openAtlas12('style')});
   mode.onchange=scale.onchange=draw;route.onchange=item('direction').onchange=refresh;
   progress.oninput=()=>{pause();draw()};
   document.addEventListener('visibilitychange',pause);
   d.addEventListener('close',()=>{pause();document.removeEventListener('visibilitychange',pause)},{once:true});
   refresh();
 }

 // Isometric assembly: all quantities and dimensions are illustrative.
 function hub(name='',description=''){
   const places=[['北京南','椭圆形屋盖围合候车厅，中央采光带引入天光。',1],['上海虹桥','铁路与航空、城市轨道交通共同组成综合枢纽，站厅采用大跨度屋盖。',2],['南京南','层叠屋面和出檐营造开阔的站厅空间。',0],['广州南','弧形屋盖与通长采光带覆盖站厅，形成大跨度空间。',null]];
   const index=name?places.findIndex(p=>p[0]===name):0;
   const notice='<small>车站教学示意 · 站台、股道与楼层均为抽象表达。现场路线以车站指引为准。</small>';
   const {d,q,on,b}=panel('立体枢纽','Hub',
     (name?'<b>'+str(name)+'站</b><div data-visit18>'+str(description)+'</div>':'')+notice+
     (index<0?'':pair('<select aria-label="选择车站"'+(name?' hidden disabled':'')+'>'+places.map(([n],i)=>opt(i,n)).join('')+'</select>',
     '<select aria-label="分层查看" name="layers">'+['完整外观','拆分楼层','候车层以下','站台层'].map((a,i)=>opt(i,a)).join('')+'</select>')+
     '<canvas class="rHubs18" width="700" height="548" aria-label="拖动旋转站房教学示意"></canvas>'+
     row('环绕视角','<input type="range" min="-180" max="180" value="-33">')+
     pair(tap('hall','进入站厅'),tap('light','夜景灯光')))+
     '<article></article><div data-photo></div>');
   if(name){
     const stale=()=>{q('[data-visit18]').textContent='时刻资料已切换，请返回运行图核对停站。'};
     window.addEventListener('schedule11change',stale,{once:true});
     d.addEventListener('close',()=>window.removeEventListener('schedule11change',stale),{once:true});
     stationPhoto(q('[data-photo]'),name);
   }
   if(index<0){
     q('article').textContent='本站暂未收录教学模型。可返回查看该区间的计划停站。';
     return;
   }
   const cv=q('canvas'),c=graphics(cv),station=q('select'),layer=q('[name=layers]'),angle=q('input');
   station.value=String(index);
   let dark=false,drag=null,available=!!c;
   function describe(){
     const place=places[+station.value];
     q('article').textContent=place[1]+(available?'':' 当前设备无法绘制教学模型，请查看文字资料。');
     b('hall').disabled=!available||place[2]==null;
     b('hall').textContent=b('hall').disabled?'暂无室内模型':'进入站厅';
     if(!name)stationPhoto(q('[data-photo]'),place[0]);
     if(!available){
       cv.hidden=angle.parentElement.hidden=b('light').parentElement.hidden=true;
       layer.disabled=true;
     }
   }
   function draw(){
     if(!available)return;
     try{paint();}catch{available=false;describe();}
   }
   function paint(){
     const k=+station.value,m=+layer.value,a=+angle.value*Math.PI/180,co=Math.cos(a),si=Math.sin(a);
     const background=c.createLinearGradient(0,0,0,548);
     background.addColorStop(0,dark?'#081327':'#214166');background.addColorStop(1,dark?'#07243c':'#10223b');
     c.fillStyle=background;c.fillRect(0,0,700,548);
     const size=m===1?23:26;
     const proj=([x,y,z])=>[350+size*(x*co-y*si),(m===1?382:338)+size*(.5*(x*si+y*co)-z*.866),.866*(x*si+y*co)+.5*z];
     const faces=[];
     function quad(col,...args){
       const p=args.map(proj);faces.push({p,col,z:p.reduce((sum,a)=>sum+a[2],0)/4});
     }
     function box(x,y,z,w,h,l,top,front='#385675',side='#294363'){
       const rect=[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
       const lower=rect.map(a=>a.concat(z)),upper=rect.map(a=>a.concat(z+l));
       for(let i=0;i<4;i++){const j=(i+1)%4;quad(i%2?side:front,lower[i],lower[j],upper[j],upper[i]);}
       quad(top,...upper);
     }
     function flush(){
       faces.sort((x,y)=>x.z-y.z);
       for(const {p,col} of faces){c.beginPath();p.forEach(([x,y])=>c.lineTo(x,y));c.closePath();
         c.fillStyle=col;c.fill();c.lineWidth=.75;c.strokeStyle='#143554aa';c.stroke();}
       faces.length=0;
     }
     const light=dark?'#ffd891':'#b5f8ff',roof=dark?'#466688':'#d8eaf5',glass=dark?'#18537f':'#4ba4bd';
     box(0,0,-.3,21,13,.3,'#1b334d');flush();
     for(let j=-2;j<=2;j++){
       const y=j*2.5;
       for(const d of [-.25,.25])box(0,y+d,0,20,.08,.08,'#7db0cc');
       if(j<2)box(0,y+1.25,.02,18,1,.23,'#8fa7ba');
     }
     flush();
     for(let j=0;j<4;j++)box(-8.4+j*3.5,-2.5,.1,3.4,.72,.68,'#ecf3fc','#d1ebff');
     flush();
     for(let j=0;j<4;j++)for(let i=0;i<6;i++)for(const side of [-.365,.365])box(-9.6+j*3.5+i*.45,-2.5+side,.45,.33,.02,.22,light,dark?light:'#133a54');
     flush();
     if(m!==3){
       const base=m===1?3.7:1.9;
       for(const x of [-5,0,5])for(const y of [-4,4])box(x,y,.24,.35,.35,1.6,roof,'#a8c6db');
       flush();box(0,0,base,13,12,.3,roof);flush();
       for(let j=0;j<14;j++)for(const sign of [-1,1]){
         box(-6+j*.92,5.8*sign,base+.31,.89,.13,1.6,glass,j%4===0?light:glass);
         box(6.4*sign,-5.4+j*.83,base+.31,.15,.8,1.6,glass,glass,j%3===2?light:glass);
       }
       for(let j=-2;j<=2;j++)for(const sign of [-1,1])box(j*2,2*sign,base+.34,1.35,.52,.32,light);
       flush();
       if(m<2){
         const top=base+(m===1?4.2:2.1);
         if(k===0){
           for(let j=0;j<8;j++)for(let i=0;i<40;i++){
             const at=(s,t)=>[8*s/8*Math.cos(t*Math.PI/20),7.8*s/8*Math.sin(t*Math.PI/20),top+1.3*(1-s*s/64)];
             quad(j===2||j===3?glass:roof,at(j,i),at(j+1,i),at(j+1,i+1),at(j,i+1));
           }
         }else if(k===2){
           for(let j=0;j<3;j++){box(0,0,top+.32*j,16-j*3,14-j*3,.32,j===1?glass:roof);flush();}
         }else for(let j=0;j<24;j++){
           const at=(c,r)=>[c,r,top+(k===1?0:1.6*Math.cos(r/7*Math.PI*.5))];
           const y=(j-12)*7/12;
           quad(k===1?(j%4===2?glass:roof):Math.abs(j-11.5)<2?glass:roof,at(-8,y),at(8,y),at(8,y+7/12),at(-8,y+7/12));
         }
         flush();
       }
     }
     c.font='bold 25px sans-serif';c.fillStyle='#dbf7ff';c.fillText(places[k][0]+'　 /　空间示意',26,43);
   }
   cv.onpointerdown=e=>{drag={x:e.clientX,a:+angle.value};cv.setPointerCapture(e.pointerId)};
   cv.onpointermove=e=>{if(drag){angle.value=((drag.a+(e.clientX-drag.x)*1.2+900)%360)-180;draw()}};
   cv.onpointercancel=cv.onlostpointercapture=cv.onpointerup=()=>drag=null;
   describe();station.onchange=()=>{describe();draw()};layer.onchange=angle.oninput=draw;
   on('hall',()=>museum13.walk(places[+station.value][2],true));on('light',()=>{dark=!dark;b('light').textContent=dark?'日间灯光':'夜景灯光';draw()});draw();
 }

 function museum(){
   const {on}=panel('车型实验室','Museum','<header><small>铁程　 /　 3D</small><h2>从车头到整列</h2><p>看轮廓、辨涂装，再看看动车组如何编组。</p></header>'+
    pair(tap('line','车型进化与编组','primary'),tap('quiz','识车挑战'),tap('gallery','三维车库'),tap('inside','车厢漫游'),tap('desk','桌面列车'),tap('hub','立体枢纽'),tap('size','同比例对照'),tap('hall','铁路博物馆'))+
    '<small>车体、车厢及车站为科普模型。桌面列车支持本机照片合成，没有空间锚定或实物测量。</small>');
   on('line',timeline);on('quiz',quiz);on('gallery',()=>openGarage16());on('inside',()=>museum13.walk());
   on('desk',()=>museum13.desk());on('hub',()=>hub());on('size',()=>museum13.compare());on('hall',()=>openMuseum13());
 }
 function timeline(){
   const data=fleet.map((f,i)=>({f,i,m:fleet15.byId(i)})).filter(r=>/^\d{4}年/.test(r.m[8]||'')).sort((a,b)=>a.m[8].localeCompare(b.m[8]));
   const {q,on,b}=panel('车型进化与编组','Evolution',
    pair(row('车型家族','<select name="family">'+['全部','复兴号','和谐号','其他'].map((v,i)=>opt(i,v)).join('')+'</select>'),
     row('选择年代','<select name="year"></select>'))+
    '<input type="range" aria-label="按年代翻阅" min="0"><select name="model" aria-label="选择车型"></select>'+
    '<canvas class="rTrain18" aria-label="所选车型三维示意"></canvas><article></article>'+
    pair(tap('fleet','技术档案'),tap('garage','车库对比'))+
    '<small>按资料所列问世时间排序，不代表开通日期或技术继承关系。M 为动车，T 为拖车，数量图不代表实际排列或乘车时的重联情况。</small>');
   const item=n=>q('[name="'+n+'"]'),family=item('family'),year=item('year'),model=item('model'),slider=q('input'),cv=q('canvas');
   let selected=[],filtered=[],selectedIndex;
   function list(){
     const test=n=>/^CR\d/.test(n)?1:n.startsWith('CRH')?2:3;
     filtered=data.filter(r=>!+family.value||test(r.f.n)===+family.value);
     year.innerHTML=opt('','全部')+Array.from(new Set(filtered.map(r=>r.m[8].slice(0,4)))).map(y=>opt(y,y+' 年')).join('');
     select();
   }
   function select(){
     selected=filtered.filter(r=>r.m[8].startsWith(year.value));
     model.innerHTML=selected.map((r,i)=>opt(i,r.m[8]+' · '+r.f.n)).join('');
     slider.max=String(Math.max(0,selected.length-1));slider.value=0;
     slider.disabled=selected.length<=1;draw();
   }
   function draw(){
     const r=selected[+slider.value],box=q('article');
     if(!r){box.textContent='本组暂无已标注问世日期的车型';cv.hidden=true;b('garage').disabled=b('fleet').disabled=true;return;}
     const {f,i,m}=r,p=fleet15.profile(i);
     model.value=slider.value;selectedIndex=i;cv.hidden=!p;b('garage').disabled=!p;b('fleet').disabled=false;
     if(p)openMuseum08(fleet15.types[p.id],{canvas:cv,profile:p,factor:eco()?1:2,reflect:!eco(),yaw:-.77,pitch:.19,zoom:.95,fast:eco(),lamp:.26});
     const comp=/^(\d+)M(?:(\d+)T)?$/.exec(f.c);
     const carriage=(n,key)=>'<div class="rCars18">'+Array.from({length:Math.min(30,n)},()=>'<i class="r'+key+'">'+key+'</i>').join('')+'</div>';
     box.innerHTML='<small>'+str(m[8])+'　 /　 '+str(f.g)+'</small><h2>'+str(f.n)+'</h2><p>'+str(f.v)+' · '+str(f.c||'编组待补')+
      (m[0]?' · '+str(m[0])+' m':'')+'</p>'+
      (comp?carriage(+comp[1],'M')+carriage(Number(comp[2]||0),'T'):'')+
      (p?'<p>'+str(p.note)+'</p>':'<small>此型暂无立体模型。</small>')+sourceLink(f.u,'查看车型资料来源');
   }
   family.onchange=list;year.onchange=select;slider.oninput=draw;model.onchange=()=>{slider.value=model.value;draw()};
   on('fleet',()=>openFleet15(selectedIndex));on('garage',()=>openGarage16(selectedIndex));list();
 }
 function quiz(){
   const stock=[
    ['CR400AF','银白车身配红色腰线，车头较修长。'],['CR400BF','金色腰线，前窗向两侧延伸。'],
    ['CRH380A','蓝色腰线，鼻尖低，前端轮廓修长。'],['CR300AF','蓝色涂装包围车窗，车头较短。'],
    ['前进型','留意圆筒锅炉、烟囱和大直径动轮。'],['东风4B','长方形机体和侧面散热格栅，车顶没有受电弓。'],
    ['韶山8','电力机车，车顶有受电弓。'],['25B 型','绿底黄线与成排方窗，无司机室。']
   ];
   const {q,on,b}=panel('识车挑战','Quiz','<div role="status"></div>'+
    '<canvas class="rTrain18" aria-label="本题三维模型"></canvas>'+
    '<div class="rPages18">'+tap('front','正面')+tap('nose','斜前方')+tap('side','侧面')+'</div>'+
    '<div data-options class="rPair18"></div><article aria-live="polite"></article>'+
    tap('next','下一题','primary')+'<small>共 8 题，可切换视角观察。根据示意模型匹配车型，实际列车可能有多种涂装。</small>');
   const cv=q('canvas'),answers=q('[data-options]'),msg=q('article'),score=q('[role=status]');
   const shuffle=a=>{for(let j=a.length-1;j>0;j--){const i=Math.floor(Math.random()*(j+1));[a[i],a[j]]=[a[j],a[i]];}return a};
   let deck=[],i=0,won=0,locked=false;
   function render(yaw){
     museum13.preview(cv,stock[deck[i]][0],{yaw,pitch:.16,factor:eco()?1:2,fast:eco(),reflect:!eco(),single:false});
   }
   function ask(){
     if(i>=deck.length){deck=shuffle(stock.map((_,j)=>j));won=i=0;}
     const correct=deck[i],choices=shuffle(stock.map((_,j)=>j).filter(j=>Math.floor(j/4)===Math.floor(correct/4)));
     locked=false;b('next').disabled=true;b('next').textContent='下一题';render(-.85);
     score.textContent='第 '+(i+1)+' / 8 题 · 已答对 '+won+' 题';msg.textContent='观察车头、窗带和车顶，选出对应车型。';
     answers.innerHTML=choices.map(j=>tap('a'+j,stock[j][0])).join('');
     choices.forEach(j=>on('a'+j,()=>{
       if(locked)return;
       locked=true;won+=Number(j===correct);b('next').disabled=false;
       choices.forEach(n=>b('a'+n).setAttribute('aria-pressed',String(n===correct)));
       msg.textContent=(j===correct?'答对了！':'答案是 ')+stock[correct][0]+'　'+stock[correct][1];
       score.textContent='完成 '+(i+1)+' / 8 · 答对 '+won+' 题';
       if(i===7)b('next').textContent='再试一次';
     }));
   }
   on('front',()=>render(-Math.PI/2));on('nose',()=>render(-.85));on('side',()=>render(0));
   on('next',()=>{i++;ask()});ask();
 }
 return {open,diagram,sign,memoir,camera,museum,hub,timeline,quiz,terrain,runs,shutter};
})();
