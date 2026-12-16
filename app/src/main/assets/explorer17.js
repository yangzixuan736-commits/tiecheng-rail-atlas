// Local-only exploration. Scheduled stops, mapped GTFS paths and personal
// records have separate sources and are never interchangeable.
const explorer17=(()=>{
 const ice='#6df4e4',sun='#ffc28e',white='#f4f7ff',today=()=>offsetDate(0);
 const button=(k,name,cls='')=>`<button type="button" data-ex17="${k}" class="${cls}">${name}</button>`;
 const pair=(...v)=>'<div class="pair17">'+v.join('')+'</div>';
 const option=(v,label)=>`<option value="${esc(String(v))}">${esc(label)}</option>`;
 function panel(title,id,html){
   const d=toolDialog08(title,'<section class="mod12 ex17">'+html+'</section>','ex17'+id);
   const q=s=>d.querySelector(s),b=k=>q('[data-ex17="'+k+'"]');
   return {d,q,b,on:(k,fn)=>b(k).onclick=fn};
 }
 function stopName(t){return [t.train,t.from+' → '+t.to].filter(Boolean).join('　');}
 const key='tc-layers17';
 function profiles(){
   try{const a=JSON.parse(localStorage.getItem(key));if(Array.isArray(a))return a.slice(0,3);}catch{}
   return [];
 }
 function open(){
   const here=page==='atlas'&&!!mapUI;
   const tools=[
     ['双车对照','线路 · 停站 · 用时',()=>compare()],
     ['车窗日记','照片 · 沿线见闻',()=>diary()],
     ['今昔对照','滑动看站房变化',thenNow],
     ['探索任务','足迹 · 补线推荐',missions],
     ['星轨夜航','模拟运行与回放',openExplore16],
     ['专题地图','热力 · 夜光 · 天气',()=>openExplore15()],
     ['补线旅行','规划未乘坐区段',()=>openGap13()],
     ['运行沙盘','逐站回放计划',()=>openReplay11()],
     ['列车运行图','区间 · 双向停站',()=>explore18.diagram()],
     ['逐光探索','地形 · 摄影 · 站房',()=>explore18.open()]
   ];
   const {d,on}=panel(here?'地图模式':'铁路探索','Tools',`
    <div class="mast17"><small>逐光远行　 /　地图探索</small><h3>${here?'选择地图视角':'沿铁路线出发'}</h3>
    ${here?pair(button('full','沉浸全屏'),button('layers','图层预设')):button('atlas','打开铁路地图')}</div>
    ${pair(...tools.map(([k,l],i)=>button(i,'<b>'+k+'</b><small>'+l+'</small>','launch17')))}
    <small>星轨与沙盘按时刻表演示。双车对照仅使用本机时刻与轨迹资料。</small>`);
   tools.forEach((v,i)=>on(i,v[2]));
   if(here){
     on('full',()=>{closeRailDialog(d);document.querySelector('[data-act15=focus]')?.click();});
     on('layers',()=>presets(d));
   }else on('atlas',()=>{closeRailDialog(d);selectTab('atlas');});
 }
 function presets(parent){
   const {d,q,on}=panel('图层预设','Layers',`<small>保存线路类别、配色、昼夜和模拟设置。不会记录地图中心、当前位置或搜索内容。</small>
    ${pair(...['高铁','城市','足迹','全部'].map((x,i)=>button('p'+i,x)))}
    <div class="stack17"></div><small role="status"></small>`);
   const done=()=>{closeRailDialog(d);closeRailDialog(parent);};
   ['fast','city','ride','all'].forEach((v,i)=>on('p'+i,()=>{map15.preset(v);done();}));
   function draw(){
     const a=profiles(),status=q('[role=status]');
     q('.stack17').innerHTML=[0,1,2].map(i=>{
       const p=a[i],label=!p?'尚未保存':Object.keys(mapLayerNames).filter(k=>p.layers?.[k]).map(k=>mapLayerNames[k].split(' ')[0]).join(' · ')||'无轨道图层';
       return `<div class="tile12"><b>自定义 ${i+1}</b><small>${label}</small>${p?pair(button('s'+i,'更新'),button('u'+i,'应用')):button('s'+i,'保存当前图层')}</div>`;
     }).join('');
     for(let i=0;i<3;i++){
       on('s'+i,()=>{
         if(a[i]&&!confirm('将当前图层存入自定义 '+(i+1)+' 并覆盖原设置？'))return;
         a[i]=map15.snapshot();
         try{localStorage.setItem(key,JSON.stringify(a));status.textContent='已保存自定义 '+(i+1);draw();}
         catch{status.textContent='无法保存，请检查本机存储空间。';}
       });
       if(a[i])on('u'+i,()=>map15.recall(a[i])?done():status.textContent='预设不可用，请重新保存');
     }
   } draw();
 }
 const clock=m=>replay11.hhmm(m)+(m>=1440?' +'+Math.floor(m/1440):'');
 const duration=n=>[Math.floor(n/60)?Math.floor(n/60)+'小时':'',n%60?n%60+'分':''].join('')||'0分';
 // The date is the origin operating day. If a train number is reused, the
 // traveler must pick the specific service instead of guessing by row order.
 function plans(day,code,engine){
   const {data}=national10,k=(Date.parse(day)-Date.parse(data.first))/86400000,rows=[];
   if(!Number.isInteger(k))return [];
   data.trips.forEach((t,i)=>{
     if(t[0]!==code||!data.calendar[t[2]].includes(k))return;
     const calls=[],legs=[];
     let dist=0,mapped=true;
     for(let j=3;j<t.length;j+=3){
       const [,n,x,y]=data.stops[t[j]];
       calls.push({n,xy:[x,y],arr:t[j+1],dep:t[j+2]});
       if(j+3>=t.length)continue;
       const line=engine.path({i,t},j),path=[];
       for(let q=0;q<line.points.length;q+=3)path.push([line.points[q],line.points[q+1]]);
       legs.push({mapped:line.mapped,path});
       if(!line.mapped)mapped=false;
       dist+=line.length;
     }
     const start=calls[0].dep,end=calls.at(-1).arr;
     const models=new Set();
     for(const v of record){
       const f=v.footprint;
       if(v.train!==code||!f?.model||v.day>today())continue;
       const a=calls.findIndex(c=>c.n===stationName(f.from)&&v.day===replay11.addDay(day,Math.floor(c.dep/1440)));
       if(a>=0&&calls.slice(a+1).some(c=>c.n===stationName(f.to)))models.add(f.model);
     }
     const speed=mapped&&end>start?Math.round(dist*60/(end-start)):0;
     rows.push({code,calls,legs,start,end,model:models.size===1?[...models][0]:'',speed:speed>0&&speed<=450?speed:0});
   });
   return rows;
 }
 function compare(a='G1',bCode='G3',day){
   const feed=national10,info=feed.info,engine=replay11.create(feed);
   const initial=day||((today()>=info.first&&today()<=info.denseLast)?today():info.denseLast||today());
   const {d,q,on}=panel('双车线路对照','Compare',`
     <form><label>始发日期<input type="date" required value="${esc(initial)}"></label>
      ${pair(...[a,bCode].map((v,i)=>`<label>车次 ${'AB'[i]}<input required maxlength="7" autocapitalize="characters" type="search" value="${esc(v)}" placeholder="输入车次"></label>`))}
      <button class="primary" type="submit">对照线路与停站</button>
     </form><div class="stack17" id="chooseRun17"></div><div class="stack17" role="status"></div>
     <small>按列车始发日期查询，+1 表示次日。数据来自 ${sourceLink(info.url,'中国铁路 GTFS')} · ${info.version} 版 · ${sourceLink(info.licenseUrl,'CC BY 4.0')}。底图 © OpenStreetMap 贡献者。请在 12306 核实。</small>`);
   const status=q('[role=status]'),form=q('form'),choose=q('#chooseRun17');
   let painter;
   const observer=new ResizeObserver(()=>{if(d.open&&painter)painter();});
   function reset(){
     observer.disconnect();painter=null;choose.replaceChildren();status.replaceChildren();
   }
   function stale(){reset();status.textContent='本机时刻表已变化，请重新对照。';}
   window.addEventListener('schedule11change',stale);
   d.addEventListener('close',()=>{reset();window.removeEventListener('schedule11change',stale);},{once:true});
   form.oninput=reset;
   form.onsubmit=e=>{
     e?.preventDefault();reset();
     if(national10!==feed){closeRailDialog(d);return compare(form.elements[1].value,form.elements[2].value,form.elements[0].value);}
     const [date,x,y]=Array.from(form.querySelectorAll('input'),el=>el.value.trim().toUpperCase());
     if(!date||!x||!y||x===y){status.textContent='请选择始发日期并输入两趟不同的车次。';return;}
     const sets=[x,y].map(code=>plans(date,code,engine));
     if(sets.some(r=>!r.length)){
       status.textContent=national10.hasDay(date)?sets.map((r,i)=>r.length?'':[x,y][i]).filter(Boolean).join('、')+' 当日始发资料未收录，无法由此判断停运。':'本机没有这一天的时刻资料。';
       return;
     }
     sets.forEach((rows,i)=>{
       if(rows.length<2)return;
       choose.insertAdjacentHTML('beforeend',`<label>选择 ${esc(rows[0].code)} 的运行记录<select name="run${i}">${option('','请选择')+rows.map((r,k)=>option(k,clock(r.start)+' '+r.calls[0].n+' → '+r.calls.at(-1).n)).join('')}</select></label>`);
     });
     function show(){
       status.replaceChildren();observer.disconnect();painter=null;
       const trips=sets.map((rows,i)=>rows.length===1?rows[0]:rows[q('[name=run'+i+']').value]);
       if(!trips.every(Boolean))return;
       const [a,b]=trips,common=new Set(a.calls.map(c=>c.n).filter(n=>b.calls.some(c=>c.n===n)));
       // A shared pair requires the same adjacent scheduled stops in either
       // direction. This says nothing about parallel tracks between the pair.
       const commonPairs=[],shared=[];
       for(let i=1;i<a.calls.length;i++){
         const x=a.calls[i-1].n,y=a.calls[i].n;
         const j=b.calls.findIndex((c,j)=>j&&(c.n===x&&b.calls[j-1].n===y||c.n===y&&b.calls[j-1].n===x));
         if(j>0){
           commonPairs.push(x+'—'+y);
           const u=a.legs[i-1],v=b.legs[j-1];
           if(u.mapped&&v.mapped&&u.path.length===v.path.length&&u.path.every(([x1,y1],k)=>{
             const [x2,y2]=v.path[b.calls[j].n===y?k:v.path.length-1-k];
             return x1===x2&&y1===y2;
           }))shared.push(u.path);
         }
       }
       const same=a.calls[0].n===b.calls[0].n&&a.calls.at(-1).n===b.calls.at(-1).n;
       const diff=(a.end-a.start)-(b.end-b.start);
       const heading=same?(!diff?'两趟全程用时相同':(diff<0?a:b).code+' 全程少用 '+duration(Math.abs(diff))):'起终点不同，以下均为各自全程';
       status.innerHTML=`<div class="chart17"><div class="row17">${trips.map((r,i)=>`<b style="color:${[ice,sun][i]}">● ${esc(r.code)}</b>`).join('')}<span>○ 共同停站</span></div><canvas aria-label="两车计划线路图"></canvas>
        <div class="row17">${['叠加',a.code,b.code].map((label,i)=>button('tr'+i,esc(label))).join('')}</div></div>
        <small>实线为简化计划轨迹，虚线仅连接相邻停站。${shared.length?'白色描边标记相同的站间轨迹。':''}不代表实际运行径路。${date<today()?'历史计划。':''}</small>
        <b>${esc(heading)}</b>
        ${pair(...trips.map((r,i)=>`<div class="tile12"><b>${esc(r.code)} · ${duration(r.end-r.start)}</b><small>${esc(r.calls[0].n)}　${clock(r.start)}<br>${esc(r.calls.at(-1).n)}　${clock(r.end)}</small>
          <small>${r.calls.length-2} 个中停站<br>${r.speed?'估算均速 '+r.speed+' km/h':'均速资料不足'}<br>${r.model?'本人曾记 '+esc(r.model):'车型待核实'}</small>${button('play'+i,'沙盘回放')}</div>`))}
        <small>均速按完整计划轨迹与含停车的全程用时估算。车型仅取本人同日同车次匹配区段的记录。</small>
        <div class="tile12"><b>共同停靠 ${common.size} 站</b><p>${esc([...common].join('、')||'无共同停站')}</p>
         <small>两车相邻停站均相同的区段 · ${esc(commonPairs.join('、')||'无')}。站点相同也可能分走不同线路。</small>
         ${trips.map(r=>`<p>仅 ${esc(r.code)} · ${esc(r.calls.filter(c=>!common.has(c.n)).map(c=>c.n).join('、')||'无')}</p>`).join('')}</div>
        <details><summary>完整到发时刻</summary>${trips.map(r=>`<h3>${esc(r.code)}</h3>${r.calls.map((c,j)=>`<div class="row17"><b>${esc(c.n)}</b><span>${j?clock(c.arr)+' 到':''}　${j<r.calls.length-1?clock(c.dep)+' 发':''}</span></div>`).join('')}`).join('')}</details>`;
       trips.forEach((r,i)=>on('play'+i,()=>openReplay11(r.code,date,r.start)));
       let pick=0;
       const canvas=q('canvas');
       painter=()=>{
         const paths=pick?[]:shared.map(path=>[path,white,9]),pins=[];
         trips.forEach((r,i)=>{
           if(pick&&i!==pick-1)return;
           const color=[ice,sun][i];
           for(const s of r.legs)paths.push([s.path,color,i||pick?2.6:6,s.mapped?[]:[5,5]]);
           for(const c of r.calls)pins.push([c.xy,c.n,common.has(c.n)?white:color,4]);
         });
         maps13.draw(canvas,{paths,pins});
         for(let i=0;i<3;i++)q('[data-ex17=tr'+i+']').setAttribute('aria-pressed',String(pick===i));
       };
       for(let i=0;i<3;i++)on('tr'+i,()=>{pick=i;painter();});
       observer.observe(canvas);painter();
     }
     choose.onchange=show;show();
   };
   form.onsubmit();
 }
 // Explicitly entered photos only. Process the chooser's data in memory,
 // without retaining metadata or invoking recognition or a network service.
 const picOK=s=>typeof s==='string'&&s.length<2600000&&s.startsWith('data:image/jpeg;base64,');
 const soundOK=s=>typeof s==='string'&&s.length<1400000&&/^data:audio\/(mp4|m4a|x-m4a|mpeg|ogg|webm|wav|x-wav|aac|3gpp|amr);base64,/.test(s);
 const fileInput='<input type="file" hidden accept="image/png,image/jpeg,image/webp">';
 function picker(ctx,accept,fail){
   const file=ctx.q('input[type=file]');
   let seq=0,target;
   async function load(k,read){
     const run=++seq;
     try{
       const image=await jpeg08(await read());
       if(run===seq&&ctx.d.open&&picOK(image))accept(k,image);
     }catch{if(run===seq&&ctx.d.open)fail('未取得照片。可尝试 8 MB 以内的 JPG、PNG 或 WebP。');}
   }
   file.onchange=()=>{const f=file.files[0];file.value='';if(f)load(target,()=>read08(f));};
   return (k,camera=false)=>{
     const action=camera?'takePhoto':'chooseImage';
     if(window.RailAndroid?.[action])return load(k,()=>native08(action));
     target=k;
     if(camera)file.setAttribute('capture','environment');else file.removeAttribute('capture');
     file.click();
   };
 }
 function thenNow(){
   const ctx=panel('铁路今昔对照','Times',`
     <div class="mast17"><small>同一机位　 /　时光对照</small><h3>选择两张自己的照片</h3><p>以同一站房、铁路桥或车组为参照。两图居中裁切，左右滑动查看变化。</p></div>
     ${fileInput}
     <div class="wipe17" hidden><img alt="新照片"><img alt="旧照片"><i></i><span>昔</span><span>今</span></div>
     <input hidden type="range" aria-label="调整旧照片可见比例" min="0" max="100" value="50">
     ${pair(...['昔','今'].map((v,i)=>`<div class="stack17">${button('pick'+i,v+' · 选图')}<label>本机摄影册<select></select></label><label>拍摄日期<input type="date" max="${today()}"></label></div>`))}
     <small role="status">仅本机预览，选图不会写入摄影册。</small>${button('swap','交换两张照片')+button('print','预览对照长图','primary')}
     ${pair(button('archive','铁路变迁档案'),button('build','建设档案'))}`);
   const {q,d,on,b}=ctx,selects=[...d.querySelectorAll('select')],dates=[...d.querySelectorAll('[type=date]')],images=[...d.querySelectorAll('img')];
   const frame=q('.wipe17'),slider=q('[type=range]'),info=q('[role=status]'),data=['',''],epochs=[0,0];
   const warning=s=>info.textContent=s;
   function redraw(){
     const ok=data.every(picOK);
     b('swap').disabled=b('print').disabled=slider.hidden=frame.hidden=!ok;
     q('.mast17').hidden=ok;
     if(ok){
       images[0].src=data[1];images[1].src=data[0];
       warning(dates[0].value&&dates[1].value&&dates[0].value>dates[1].value?'旧照片的日期较晚，可交换两张照片。':'拖动分界线看变化。预览长图使用完整的上下对照，不附精确地点。');
     }else if(data.some(Boolean))warning('已选好一张，请补充另一张照片。');
   }
   slider.oninput=()=>frame.style.setProperty('--split',slider.value+'%');
   frame.onpointerdown=e=>{frame.setPointerCapture(e.pointerId);move(e);};
   frame.onpointermove=e=>{if(frame.hasPointerCapture(e.pointerId))move(e);};
   function move(e){const r=frame.getBoundingClientRect();slider.value=(e.clientX-r.left)/r.width*100;slider.oninput();}
   const choose=picker(ctx,(k,photo)=>{epochs[k]++;selects[k].value='';dates[k].value='';data[k]=photo;redraw();},warning);
   selects.forEach((s,i)=>{
     s.add(new Option('从摄影册选',''));dates[i].onchange=redraw;on('pick'+i,()=>choose(i));
     s.onchange=async()=>{
       const n=++epochs[i],v=s.value;
       data[i]='';dates[i].value='';redraw();
       if(!v)return;
       try{
         const photo=await lensDB09('read',{id:Number(v)});
         if(!d.open||n!==epochs[i])return;
         if(!picOK(photo))throw Error();
         data[i]=photo;dates[i].value=s.selectedOptions[0].dataset.date;redraw();
       }catch{warning('摄影册中未找到原图，请重新选择。');}
     };
   });
   lensDB09('list').then(rows=>{
     for(const r of rows.filter(v=>!v.spot&&v.thumb).sort((a,b)=>a.taken.localeCompare(b.taken))){
       const label=[r.taken.slice(0,10),r.station||r.place,r.model,r.unit].filter(Boolean).join(' · ');
       for(const s of selects){const o=new Option(label,r.id);o.dataset.date=r.taken.slice(0,10);s.add(o);}
     }
   }).catch(()=>warning('本机摄影册不可用，仍可直接选图。'));
   on('swap',()=>{
     epochs[0]++;epochs[1]++;data.reverse();
     for(const [a,b] of [selects,dates])[a.value,b.value]=[b.value,a.value];
     redraw();
   });
   on('print',()=>poster(data.map((photo,i)=>({photo,tag:(i?'今':'昔')+'　'+(dates[i].value||'')})),'铁路今昔对照',ctx));
   on('archive',openArchive16);on('build',()=>openAtlas12('build'));redraw();
 }
 // Separate small note records from attachments so listing notes never
 // decodes previous originals. Both stores share an atomic transaction.
 function db(op,entry={},attachments={}){
   return new Promise((resolve,reject)=>{
     const req=indexedDB.open('tc-window17',1);
     req.onupgradeneeded=()=>{
       req.result.createObjectStore('notes',{keyPath:'id',autoIncrement:true});
       req.result.createObjectStore('media');
     };
     req.onblocked=req.onerror=()=>reject(Error('database'));
     req.onsuccess=()=>{
       const storage=req.result;
       try{
         const tx=storage.transaction(['notes','media'],['list','read'].includes(op)?'readonly':'readwrite');
         const notes=tx.objectStore('notes'),images=tx.objectStore('media');
         let result;
         if(op==='list')result=notes.getAll();
         if(op==='read')result=images.get(entry.id);
         if(op==='save'){
           result=notes.put(entry);
           result.onsuccess=()=>images.put(attachments,result.result);
         }
         if(op==='remove'){notes.delete(entry.id);images.delete(entry.id);}
         tx.oncomplete=()=>resolve(result?.result);
         tx.onabort=()=>reject(Error('storage full'));
       }catch(e){reject(e);}finally{storage.close();}
     };
   });
 }
 const local=(time=Date.now())=>new Date(time+28800000).toISOString().slice(0,16);
 function planHint(t,time){
   if(!t||!time)return '';
   const c=daybookDefaults(t);
   if(!c?.dep||!c.arr)return '';
   const minutes=(Date.parse(time+'+08:00')-Date.parse(t.day+'T00:00:00+08:00'))/60000;
   if(minutes<0||minutes>5760)return '';
   const route=sun12.travel(t.day,t.train,rail10.normalize(t.from),rail10.normalize(t.to),c);
   if(!route||minutes<route.start||minutes>route.end)return '';
   const span=route.spans.find(s=>s.start>minutes||s.end>=minutes);
   return span?'计划估计 · '+(span.start>minutes?span.from+' 停站':span.from+' → '+span.to):'';
 }
 const noteTime=n=>n.time.replace('T',' ');
 function diary(t){
   const trips=record.filter(v=>trips13.status(v)!=='已取消');
   const target=t?.id??currentJourneys().selected?.t?.id;
   trips.sort((a,b)=>Number(b.id===target)-Number(a.id===target)||b.day.localeCompare(a.day));
   const ctx=panel('车窗日记','Diary',`
    <div class="mast17"><small>沿线见闻　 /　仅保存在本机</small><h3>记录此刻的窗外</h3>
      ${pair(button('snap','拍照记录'),button('pick','从相册选'))}
    </div>
    ${fileInput}<img class="shot17" alt="日记配图" hidden>
    ${button('clear','移除照片')}
    <label>关联行程<select name="trip">${option(-1,'独立日记')+trips.map((r,i)=>option(i,r.day+' '+stopName(r))).join('')}</select></label>
    <label>记录时间 · 北京时间<input type="datetime-local" value="${local()}" max="${local()}"></label>
    <small id="approx17"></small>${button('gps','定位附近车站 · 仅一次')}<label>沿途见闻<textarea maxlength="180" placeholder="记下窗外的城市、桥梁或一段心情…"></textarea></label>
    <audio controls hidden></audio>${button('sound','用系统录音器添加语音')}
    <small role="status"></small>
    ${button('save','保存这一刻','primary')}
    <small>照片与日记不上传，不随行程备份。按时刻表推算的区段未考虑晚点和实际位置。</small>
    <div class="row17"><h3>时光轴</h3>${button('print','生成长图')}</div>
    <select name="filter" aria-label="筛选日记"></select>
    <div class="stack17" id="notes17"></div>`);
   const {d,q,b,on}=ctx;
   const trip=q('[name=trip]'),time=q('[type=datetime-local]'),field=q('textarea'),info=q('[role=status]'),pic=q('img'),audio=q('audio'),filter=q('[name=filter]');
   let photo='',voice='',rows=[],recent=[],viewLimit=8,near='',cancelFix=null;
   const hint=()=>{
     const plan=planHint(trips[+trip.value],time.value);
     q('#approx17').textContent=[near,plan].filter(Boolean).join('　/　')||'未匹配计划区段，仅记录所选行程与时间。';
     b('gps').textContent=near?'移除定位结果':cancelFix?'定位中 · 取消':'定位附近车站 · 仅一次';
   };
   if(trips[0]?.id===target&&trips.length)trip.value='0';
   trip.onchange=hint;
   time.onchange=()=>{cancelFix?.();near='';hint();};hint();
   const show=s=>info.textContent=s;
   function clear(){
     pic.hidden=b('clear').hidden=true;pic.removeAttribute('src');photo='';
   }
   function mute(){
     audio.pause();audio.hidden=true;audio.removeAttribute('src');voice='';b('sound').textContent='用系统录音器添加语音';
   }
   function tick(){time.max=local();}
   const update=setInterval(tick,30000);
   const hidden=()=>{if(document.hidden)cancelFix?.();};
   document.addEventListener('visibilitychange',hidden);
   d.addEventListener('close',()=>{document.removeEventListener('visibilitychange',hidden);cancelFix?.();clearInterval(update);mute();clear();},{once:true});
   b('gps').hidden=!window.RailAndroid?.gps13;
   on('gps',()=>{
     if(cancelFix)return cancelFix();
     if(near){near='';hint();return;}
     if(window.fix13)return show('请先结束其他定位任务。');
     if(!confirm('用当前时间替换记录时间，前台获取一次定位。只记录附近车站名，不保存经纬度。确认继续？'))return;
     const timeout=setTimeout(()=>{cancelFix?.();show('未取得定位，可直接记录文字。');},25000);
     const fix=p=>{
       if(!cancelFix)return;
       cancelFix();
       if(!d.open||document.hidden)return;
       if(![p?.t,p?.lon,p?.lat,p?.acc].every(Number.isFinite)||p.acc<0||p.acc>150||Math.abs(p.t-Date.now())>16000)return show('定位不可用或误差过大，请稍后重试。');
       let limit=10,name='';
       for(const [,n,lon,lat] of national10.data.stops){
         const km=gps13.distance(p,{lon,lat});
         if(km<limit){limit=km;name=n;}
       }
       if(!name)return show('附近 10 公里内没有已收录的车站。');
       time.value=local();near='GPS 附近 · '+name+'（非停站确认）';show('仅记录站名，不保留位置坐标。');hint();
     };
     cancelFix=()=>{
       clearTimeout(timeout);cancelFix=null;
       if(window.fix13===fix){delete window.fix13;RailAndroid.gps13(false);}
       hint();
     };
     window.fix13=fix;hint();
     try{RailAndroid.gps13(true);}catch{cancelFix?.();show('定位暂不可用。');}
   });
   const choose=picker(ctx,(_,data)=>{photo=data;pic.src=photo;pic.hidden=b('clear').hidden=false;show('已选好图片。导入旧照片请核对实际拍摄时间。');},show);
   on('snap',()=>{if(time.value!==local())near='';time.value=local();tick();hint();choose(0,true);});
   on('pick',()=>choose(0));on('clear',clear);clear();
   b('sound').hidden=!window.RailAndroid?.audio17;
   on('sound',async()=>{
     if(voice){mute();return;}
     if(!confirm('使用手机录音器添加 1 MB 以内的语音，建议 30 秒内。系统录音器可能另存文件。是否继续？'))return;
     b('sound').disabled=b('save').disabled=true;
     try{
       const clip=await native08('audio17');
       if(!d.open)return;
       if(!soundOK(clip))throw Error();
       voice=clip;audio.hidden=false;audio.src=voice;b('sound').textContent='移除语音';
       audio.onerror=()=>{if(voice)show('手机无法播放这种音频，可移除后换一个录音器。');};
       show('语音会留在本机，分享长图时不附语音。');
     }catch{show('已取消或录音不可用，请检查系统录音器和文件大小。');}
     finally{b('sound').disabled=b('save').disabled=false;}
   });
   on('save',async()=>{
     tick();
     const note=field.value.trim(),t=trips[+trip.value];
     if(cancelFix)return show('请等待定位完成或取消定位后再保存。');
     if(!note&&!photo&&!voice&&!near)return show('请写下见闻或添加一张照片或一段语音。');
     if(!time.value||!time.validity.valid||time.value.length!==16||time.value>local())return show('请核对记录时间，应早于或等于当前分钟。');
     const row={time:time.value,note,ride:t?t.day+' '+stopName(t):'',place:[near,planHint(t,time.value)].filter(Boolean).join('　/　'),picture:!!photo,sound:!!voice};
     try{checkBackupPrivacy(row);}catch{return show('请先移除可能包含密钥的信息。');}
     b('save').disabled=true;
     try{
       if(photo)row.thumb=await lensThumb09(photo);
       if(!d.open)return;
       await db('save',row,{photo,voice});
       clear();mute();near='';field.value='';time.value=local();hint();show('已保存至时光轴。');
       filter.value='';await refresh();
     }catch{show('写入失败，请检查本机存储空间。');}
     finally{b('save').disabled=false;}
   });
   async function focus(r){
     const view=panel('这一刻','Entry',`<h3>${esc(noteTime(r))}</h3><p>${esc(r.ride||'独立日记')}</p><small>${esc(r.place)}</small><img alt="日记配图" class="shot17" hidden><p>${esc(r.note)}</p><audio controls hidden></audio><small role="status"></small>${button('del','删除这一条')}`);
     view.on('del',async()=>{
       if(!confirm('将同时删除本条日记与附带的照片、语音。确认删除？'))return;
       try{await db('remove',r);closeRailDialog(view.d);await refresh();}catch{view.q('[role=status]').textContent='删除失败，请重试。';}
     });
     view.d.addEventListener('close',()=>view.q('audio').pause(),{once:true});
     try{
       const media=await db('read',r);
       if(!view.d.open)return;
       if(picOK(media?.photo)){view.q('img').src=media.photo;view.q('img').hidden=false;}
       if(soundOK(media?.voice)){view.q('audio').src=media.voice;view.q('audio').hidden=false;}
     }catch{view.q('[role=status]').textContent='未读取到附件。';}
   }
   function draw(){
     const visible=rows.filter(r=>!filter.value||r.ride===filter.value||filter.value==='-'&&!r.ride);
     recent=visible.filter(r=>r.picture||r.note).slice(0,5);
     b('print').disabled=!recent.length;
     q('#notes17').innerHTML=visible.length?
       '<small>共 '+visible.length+' 条 · 长图取最近五条带文字或照片的记录，按时间排列。</small>'+visible.slice(0,viewLimit).map((r,i)=>
        button('row'+i,`${picOK(r.thumb)?'<img alt="" loading="lazy" src="'+esc(r.thumb)+'">':''}<small>${esc(noteTime(r))}${r.sound?'　· 语音':''}</small><b>${esc(r.note||r.ride||'车窗印象')}</b><small>${esc(r.place)}</small>`,'entry17')).join('')+(visible.length>viewLimit?button('more','继续查看'):''):'<p>还没有日记。可以先记录文字，照片与语音均为选填。</p>';
     visible.slice(0,viewLimit).forEach((r,i)=>on('row'+i,()=>focus(r)));
     if(b('more'))on('more',()=>{viewLimit+=8;draw();});
   }
   async function refresh(){
     try{
       rows=(await db('list')).sort((a,b)=>b.time.localeCompare(a.time)||b.id-a.id);
       if(!d.open)return;
       const before=filter.value;
       filter.innerHTML=option('','所有行程')+Array.from(new Set(rows.map(r=>r.ride))).map(s=>option(s||'-',s||'独立日记')).join('');
       filter.value=before;if(filter.selectedIndex<0)filter.value='';draw();
     }catch{show('本机日记暂时无法读取。');}
   }
   filter.onchange=()=>{viewLimit=8;draw();};
   on('print',()=>poster([...recent].reverse().map((r,i)=>({...r,tag:'沿途见闻　'+String(i+1).padStart(2,'0')})),'车窗日记',ctx));
   refresh();
 }
 // Bound the number of photographs, canvas memory and encoded IPC size.
 async function poster(rows,title,ctx){
   const btn=ctx.b('print');btn.disabled=true;
   try{
     const c=document.createElement('canvas'),g=c.getContext('2d');
     const list=rows.slice(0,5);
     c.width=680;c.height=212+list.reduce((n,v)=>n+(v.photo||v.picture?400:0)+(v.note?205:0)+98,0);
     const gradient=g.createLinearGradient(0,0,c.width,c.height);
     gradient.addColorStop(0,'#123657');gradient.addColorStop(.52,'#071a33');gradient.addColorStop(1,'#102d44');
     g.fillStyle=gradient;g.fillRect(0,0,c.width,c.height);
     function write(s,x,y,size,color=white){
       g.fillStyle=color;g.font='600 '+size+'px sans-serif';g.fillText(s,x,y,588);
     }
     write('铁 程　 /　星 河 领 航',38,57,21,ice);write(title,38,124,49);
     let y=185;
     for(const entry of list){
       g.fillStyle=ice;g.beginPath();g.arc(43,y-7,6,0,7);g.fill();
       write(entry.tag,68,y,24,sun);y+=30;
       if(entry.picture||entry.photo){
         const src=entry.photo||(await db('read',entry))?.photo;
         if(!picOK(src))throw Error();
         const img=new Image();img.src=src;await img.decode();
         const z=Math.min(602/img.width,390/img.height);
         g.drawImage(img,340-z*img.width/2,y+(390-z*img.height)/2,img.width*z,img.height*z);
         img.removeAttribute('src');y+=400;
       }
       if(entry.note){
         const lines=[],chars=Array.from(entry.note.replace(/\s+/g,' '));
         for(let i=0;i<chars.length;i+=27)lines.push(chars.slice(i,i+27).join(''));
         lines.slice(0,7).forEach((line,i)=>write(line,39,y+27+28*i,21));y+=205;
       }
       y+=68;
     }
     write('TIECHENG　 /　私人旅途',38,c.height-40,18,ice);
     let data=c.toDataURL();
     if(data.length>5900000){
       const dest=document.createElement('canvas');dest.width=486;dest.height=Math.floor(c.height*486/c.width);
       dest.getContext('2d').drawImage(c,0,0,dest.width,dest.height);data=dest.toDataURL();
     }
     c.width=c.height=0;
     if(!ctx.d.open)return;
     if(data.length>5900000||!data.startsWith('data:image/png;base64,'))throw Error();
     const p=panel('预览分享长图','Poster',`<img class="preview17" alt="长图预览"><small>未附加定位、车次或音频。请检查照片、文字和手填日期，确认可以公开。</small>${button('send',window.RailAndroid?.shareCardImage?'确认并打开系统分享':'保存 PNG','primary')}`);
     p.q('img').src=data;
     p.on('send',()=>window.RailAndroid?.shareCardImage?sharePoster08(data):download08(data,'铁程-'+title+'.png'));
   }catch{ctx.q('[role=status]').textContent='长图生成失败，请检查原图和可用存储空间。';}
   finally{btn.disabled=false;}
 }
 function milestones(rows=record){
   const done=rows.filter(r=>r.footprint&&r.day<=today()&&trips13.status(r)!=='已取消');
   const routes=atlas12.coverage(done);
   const stats=journalFacts08('',done),farthest=Math.max(0,...done.map(r=>{
     const a=atlas12.point(stationName(r.footprint.from)),b=atlas12.point(stationName(r.footprint.to));
     return a&&b?Math.abs(a[0]-b[0]):0;
   }));
   const classes=new Set([...stats.models].map(s=>/^CR400[AB]F/.test(s)?350:/^CR300[AB]F/.test(s)?250:/^CR200J/.test(s)?160:0).filter(Boolean));
   const ages=[['上海','南京','天津','青岛','北京','济南','汉口'],['北京南','广州南','武汉','南京南','上海虹桥','深圳北','北京朝阳','杭州东','成都东']];
   const eras=ages.filter(q=>q.some(k=>stats.places.has(k))).length;
   const line=routes.find(r=>r.id==='jinghu');
   const crossed=[['德州东','济南西'],['南京南','滁州']].filter(([a,b])=>{
     const l=line.names.indexOf(a),r=line.names.indexOf(b);
     return Math.min(l,r)>=0&&l!==r&&line.done.slice(Math.min(l,r),Math.max(l,r)).every(Boolean);
   }).length;
   const best=routes.filter(r=>r.name.includes('高铁')).sort((a,b)=>b.count/b.total-a.count/a.total)[0];
   const cards=[
    ['横跨东西',Math.floor(farthest),15,'单次乘车的两端经度相差至少 15°，按车站坐标计算。'],
    ['速度阶梯',classes.size,3,'按车型系列收集 160、250、350 km/h 级复兴号，指 CR200J、CR300AF/BF、CR400AF/BF。'],
    ['一线贯通',best.count,best.total,best.name+' · 仅统计明确标注的参考站间，双向合并计数。',best],
    ['老站新站',eras,2,'在两组代表站各上下车一次。第一组按站点始建年代早于 2000 年，第二组按新建或改建高铁枢纽计。'+ages.map(a=>a.join('、')).join(' / ')],
    ['跨江越河',crossed,2,'京沪高铁德州东—济南西跨黄河、滁州—南京南跨长江。只认已确认的该线区段。',line]
   ];
   return {cards,routes};
 }
 function missions(){
   const {d,q,on}=panel('探索任务','Missions',`<div class="mast17"></div><div class="stack17"></div><div id="gap17" class="stack17"></div>
    ${pair(button('link','关联乘坐线路'),button('medal','我的勋章'))}
    <small>只计本人已确认的乘车区段。补线按尚未点亮的参考站间推荐，乘车前请核对经停与实际运行线路。</small>`);
   function redraw(){
     const {cards,routes}=milestones(),num=cards.filter(([,x,y])=>x>=y).length;
     q('.mast17').innerHTML=`<small>我的探索　 /　乘车足迹</small><h3>已完成 ${num} 项　·　共 ${cards.length} 项</h3>`;
     const gaps=routes.filter(r=>r.gaps.length).sort((a,b)=>b.count/b.total-a.count/a.total).slice(0,3);
     q('#gap17').innerHTML=gaps.length?'<h3>下一段补线</h3>'+gaps.map((r,i)=>{
       const [a,b]=r.gaps[0];
       return button('g'+i,'<b>'+esc(r.name)+'</b><small>'+esc(r.names[a]+' → '+r.names[b])+'　›</small>','launch17');
     }).join(''):'<small>所有已收录的参考站间均已点亮。</small>';
     gaps.forEach((r,i)=>on('g'+i,()=>openGap13(r.id,...r.gaps[0])));
     q('.stack17').innerHTML=cards.map(([title,n,k,note,r],i)=>`
       <article class="tile12"><div class="row17"><b>${title}</b><span>${n>=k?'✓ 已完成':n+' / '+k}</span></div>
        <progress max="${k}" value="${Math.min(n,k)}"></progress>
        <small>${esc(note)}</small>${r?button('r'+i,'查看'+esc(r.name)+' ›'):''}</article>`).join('');
     cards.forEach(([,n,k,s,r],i)=>{if(r)on('r'+i,()=>openExplore15('collection',r.id));});
   }
   on('link',()=>openAtlas12());on('medal',()=>collect12.badges());
   const events=new MutationObserver(()=>{if(d.open&&Array.from(document.querySelectorAll('dialog[open]')).at(-1)===d)redraw();});
   events.observe(document.body,{childList:true});
   d.addEventListener('close',()=>events.disconnect(),{once:true});redraw();
 }
 return {open,compare,diary,thenNow,missions,plans,milestones,db,planHint};
})();
