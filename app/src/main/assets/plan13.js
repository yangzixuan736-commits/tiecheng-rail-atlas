// Plan checks use local records. Every live 12306 request starts with a tap.
// No image, passenger data, route or API key enters the schedule update log.
const plan13=(()=>{
 const shift=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
 const stamp=ms=>new Date(ms+28800000).toISOString().slice(0,16).replace('T',' ');
 const now=()=>Math.floor((Date.now()+28800000)/60000);
 const pad=n=>String(n).padStart(2,'0');
 const hh=n=>pad(Math.floor(n/60)%24)+':'+pad(n%60);
 const money=n=>n==null?'待查价':'¥'+(Math.round(n*100)/100);
 const mins='type="number" min="0" max="480" step="1"';
 const amount='type="number" min="0" max="100000" step="0.01"';
 const validCode=/^[A-Z]?[0-9]{1,5}$/;
 const validName=/^[\u3400-\u9fffA-Za-z0-9·（）() -]{1,24}$/;
 const validDay=d=>/^20\d\d-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&shift(d,0)===d;
 const active=t=>t&&!window.cancelled13?.(t);
 const full=n=>stationName(n||'')+'站';
 const field=(label,name,value,attrs='maxlength="24"',req=true)=>`<label>${label}<input name="${name}" value="${esc(value??'')}" ${attrs} ${req?'required':''}></label>`;
 const select=(label,name,value,pairs)=>`<label>${label}<select name="${name}">${pairs.map(([id,text])=>'<option value="'+esc(id)+'" '+(String(id)===String(value)?'selected':'')+'>'+esc(text)+'</option>').join('')}</select></label>`;
 const read=f=>Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,v.trim()]));
 const panel=(id,title,body)=>{
   const d=toolDialog08(title,'<div class="data12 p13">'+body+'</div>',id);
   return {d,q:s=>d.querySelector(s)};
 };
 function leg(l,seat=0){
   return `<div class="p13leg"><div class="split12"><b>${esc(l.code)} · ${l.day.slice(5)}</b><strong>${money(rail10.fare(l,seat))}</strong></div>
    <div class="p13route"><span>${esc(full(l.from))}<b>${l.dep}</b></span><i>${serviceDuration(l.end-l.start)}</i><span>${esc(full(l.to))}<b>${l.arrDay!==l.day?l.arrDay.slice(5)+' ':''}${l.arr}</b></span></div>
    <small>${planner11.sourceInfo(l)}</small></div>`;
 }
 function pick(d,l){
   trip={day:l.day,from:l.from,to:l.to,train:l.code,deadline:'',serviceDate:l.verified?l.day:''};
   question='';needsParse=false;invalidateDraft();closeRailDialog(d);go('plan');confirmTrip();
 }
 function parse(text){
   const s=String(text||'').replace(/\s+/g,'');
   const p={from:'南京',to:'上海',day:offsetDate(1),by:'09:00',after:'18:00',home:'22:00',earliest:'05:00',start:20,end:20,buffer:25,local:20,budget:'',seat:0,near:1};
   const r=s.match(/(?:从|^)([\u3400-\u9fff]{1,12}?)(?:出发)?(?:到|去|前往|→)([\u3400-\u9fff]{1,12}?)(?=，|。|,|一日|当天|上午|明天|今天|预算|[0-9]|$)/);
   if(r){p.from=r[1].replace(/^.*(?:今天|明天|后天|从)/,'');p.to=r[2];}
   const d=s.match(/(20\d\d-\d\d-\d\d)/)?.[1],m=s.match(/(\d{1,2})月(\d{1,2})(日|号)/);
   if(d&&validDay(d))p.day=d;
   else if(m){const date=offsetDate(0).slice(0,4)+'-'+pad(m[1])+'-'+pad(m[2]);if(validDay(date))p.day=date;}
   else if(s.includes('今天'))p.day=offsetDate(0);else if(s.includes('后天'))p.day=offsetDate(2);
   for(const x of s.matchAll(/(上午|下午|晚上|早上|中午|凌晨)?(\d{1,2})(?:[:：点时])(\d{1,2}|半)?分?(以前|前|之后|以后|后)?(回家|到家|回来|返回|返程|回|到达|到|出门)?/g)){
     let h=Number(x[2]),min=x[3]==='半'?30:+(x[3]||0);
     if(h>23||min>59)continue;
     if(/下午|晚上/.test(x[1])&&h<12||x[1]==='中午'&&h<6)h+=12;
     const k=x[5]==='出门'?'earliest':/到家|回家/.test(x[5])?'home':/回|返/.test(x[5])||x[4]?.includes('后')?'after':'by';
     p[k]=pad(h)+':'+pad(min);
   }
   p.budget=s.match(/预算(?:不超过|为|最多)?(\d+(?:\.\d+)?)/)?.[1]||'';
   return p;
 }
 function match(p,study=false){
   const a=serviceMinutes(p.earliest),b=serviceMinutes(p.by),c=serviceMinutes(p.after),d=serviceMinutes(p.home);
   const first=!study&&p.day===offsetDate(0)?Math.max(a,now()%1440+1):a;
   const side=k=>planner11.search({from:k?p.to:p.from,to:k?p.from:p.to,day:p.day,near:+p.near===1,seat:+p.seat,
    cutoff:(k?c+(+p.end):first+(+p.start))+(+p.buffer)-1}).results.map(v=>v.legs[0])
    .filter(l=>l.arrDay===p.day&&/^[GDC]/.test(l.code)&&l.end+(k?+p.start:+p.end)<=(k?d:b));
   const outs=side(0),ins=side(1),known=[],historical=[],unknown=[];let over=0;
   for(const x of outs)for(const y of ins){
     const fare=rail10.sum(x,y,+p.seat),total=fare===null?null:Math.round((fare+(+p.local))*100)/100;
     const a=rail10.fare(x,+p.seat),b=rail10.fare(y,+p.seat);
     const reference=total===null&&a&&b?Math.round((a+b+(+p.local))*100)/100:null;
     if(p.budget!==''&&total!==null&&total>+p.budget){over++;continue;}
     const start=x.start-p.start-p.buffer,end=y.end+(+p.start),arr=x.end+(+p.end),dep=y.start-p.buffer-p.end;
     if(arr>dep)continue;
     const row={x,y,total,reference,start,end,arr,dep,stay:dep-arr,rail:x.end-x.start+y.end-y.start};
     (total!==null?known:reference!==null?historical:unknown).push(row);
   }
   return {known,historical,unknown,over,a:outs.length,b:ins.length};
 }
 const orders={price:'最低总价',rail:'乘车最短',stay:'停留最长',start:'最晚出门'};
 function rank(list,k){
   return list.slice().sort((a,b)=>(k==='price'?0:k==='rail'?a.rail-b.rail:b[k]-a[k])||(a.total??Infinity)-(b.total??Infinity)||a.rail-b.rail||b.stay-a.stay);
 }
 function savePair(r){
   const used=new Set(record.flatMap(t=>[t.id,t.connection?.id]));
   const rows=[r.x,r.y].map(l=>({id:nextBackupID(used,Date.now()),from:l.from,to:l.to,train:l.code,day:l.day,deadline:'',card:{dep:l.dep,arr:l.arr,arrDay:l.day}}));
   if(rows.some(l=>record.some(t=>active(t)&&backupTripKey(l)===backupTripKey(t))))return '已有对应区段，请在乘车卡核对，未重复保存。';
   return persist([...record,...rows])?'':'本机未能写入，原计划仍保留。';
 }
 function daily(text=''){
   const sample='明天从南京去上海，上午9点前到，下午6点以后回来，晚上10点前到家，预算400元。';
   const {q,d}=panel('day13','一日往返','<form></form><div class="p13out"></div>');
   const form=q('form'),out=q('.p13out');
   let p=parse(text),group='known',order='price',limit=3,data,rows,seq=0,study=false;
   const samples=[...new Set((window.FARE10||[]).map(v=>v.day))].filter(validDay).sort();
   const example=samples.find(day=>rail10.route(day,'南京南','上海虹桥').some(l=>l.dep>='05:45'&&l.arr<='08:40'&&rail10.fare(l))&&rail10.route(day,'上海虹桥','南京南').some(l=>l.dep>='18:45'&&l.arr<='21:40'&&rail10.fare(l)));
   function draw(){
     form.innerHTML=`<label>描述当天安排<textarea rows="2" maxlength="250" name="text" placeholder="${sample}">${esc(text)}</textarea></label>
      <div class="grid12"><button type="button" data-example>南京 → 上海示例</button><button type="button" data-read>提取条件 ↓</button>
      ${field('出发城市 / 车站','from',p.from)}${field('目的城市 / 车站','to',p.to)}
      ${field('往返日期','day',p.day,'type="date" min="'+offsetDate(0)+'"')}${field('预算上限（元）','budget',p.budget,amount+' placeholder="不限"',false)}
      ${field('最迟到目的地','by',p.by,'type="time"')}${field('最早离开目的地','after',p.after,'type="time"')}
      ${field('最早出门','earliest',p.earliest,'type="time"')}${field('最迟到家','home',p.home,'type="time"')}</div>
      <details><summary>地铁接驳 ¥${p.local} · 单程 ${p.start} / ${p.end} 分 · 进站 ${p.buffer} 分</summary>
       <div class="grid12">${field('家 ↔ 车站（分）','start',p.start,mins)}${field('目的地 ↔ 车站（分）','end',p.end,mins)}
       ${field('每次进站预留（分）','buffer',p.buffer,mins)}${field('地铁等全天合计（元）','local',p.local,amount)}
       ${select('席别','seat',p.seat,rail10.seats.map((s,i)=>[i,s]))}${select('站点范围','near',p.near,[[1,'含同城车站'],[0,'仅指定站']])}</div>
       <p>接驳时间双向相同，四段地铁费用合计。均为可改的预算值，请按实际地图核对各站交通和首末班。</p></details>
      <button class="primary wide">确认条件 · 查一日往返</button>
      <p>只查当天 G / D / C 直达计划。接驳参数为预估，未查价组合另列，不作为预算内推荐。</p>
      ${example?'<button type="button" class="wide" data-study>查看 '+example+' 南京 ⇄ 上海带价实例</button>':''}`;
   }
   function display(){
     const list=data[group],priced=group==='known';
     if(!priced&&order==='price')order='rail';
     rows=rank(list,order).slice(0,limit);
     out.innerHTML=`<section class="head12">${study?'<p class="warnD12">仅回看资料 · 按全天计划比较，不可保存或购票</p>':''}<b>${esc(p.from)} ⇄ ${esc(p.to)} · ${p.day.slice(5)}</b><p>去程 ${data.a} 段 · 返程 ${data.b} 段 · 超预算 ${data.over} 组</p>
      <div class="tabs12">${[['known','有效价'],['historical','已过期'],['unknown','缺报价']].map(([k,v])=>`<button data-group="${k}" aria-pressed="${k===group}">${v} ${data[k].length}</button>`).join('')}</div>
      ${list.length?'<div class="grid12">'+Object.entries(orders).map(([k,v])=>`<button data-order="${k}" aria-pressed="${k===order}" ${!priced&&k==='price'?'disabled':''}>${v}</button>`).join('')+'</div>':''}
      <small>${priced?'两程均为 15 分钟内成人'+esc(rail10.seats[p.seat])+'参考价，加全天接驳 '+money(+p.local)+' 排名。':group==='historical'?'至少一程已过期，旧价合计含接驳估算，不参与最低价及预算判断。':'未获完整报价，暂不能判断总价是否在预算内。'} 余票与现价请查 12306。</small></section>
      <div class="p13status" role="status"></div>
      ${rows.map((r,i)=>`<article class="card12"><div class="split12"><b>${i+1} · ${orders[order]}</b><strong>${r.reference!==null?'历史合计 '+money(r.reference):money(r.total)}</strong></div>
        <p>${hh(r.start)} 出门 → ${hh(r.arr)} 抵达目的地<br>${hh(r.dep)} 返程 → ${hh(r.end)} 到家</p>
        <b>乘车 ${serviceDuration(r.rail)}　停留 ${serviceDuration(r.stay)}</b>
        ${leg(r.x,+p.seat)}${leg(r.y,+p.seat)}
        <div class="grid12"><button data-price="${i}">重查两程价格</button><button class="primary" data-save="${i}">保存往返</button>
        <button data-sel="${i}" data-dir="x">去程查询</button><button data-sel="${i}" data-dir="y">返程查询</button></div>
        <small>查价仅发送日期及两组站点电报码给 12306，查价后自动重排。</small></article>`).join('')||'<p>未找到这类组合。请调整到达时间、站点范围或预算，并核对资料覆盖日期。</p>'}
      ${list.length>limit?'<button class="wide" data-more>再看 3 组</button>':''}${study?'<button class="wide" data-return>返回明日条件</button>':'<button class="wide" onclick="booking()">去 12306 核实 ↗</button>'}`;
     if(study)out.querySelectorAll('article .grid12, article>small').forEach(n=>n.remove());
   }
   function run(view=false){
     study=view;seq++;data=match(p,study);group=data.known.length?'known':data.historical.length?'historical':'unknown';order=group==='known'?'price':'rail';limit=3;display();
   }
   form.onclick=e=>{const k=e.target.closest('button')?.dataset;
     if(k&&'study'in k){text=sample.replace('明天',example);p=parse(sample);p.day=example;draw();run(true);out.scrollIntoView({block:'start'});return;}
     if(k&&('example'in k||'read'in k)){
     text='example'in k?sample:form.elements.text.value;p=parse(text);seq++;out.replaceChildren();draw();}};
   form.oninput=()=>{seq++;out.textContent='条件已改，请重新确认。';const v=read(form);q('summary').textContent='地铁接驳 ¥'+v.local+' · 单程 '+v.start+' / '+v.end+' 分 · 进站 '+v.buffer+' 分';};
   form.onsubmit=e=>{
     e.preventDefault();p=read(form);
     if(!validDay(p.day)||!p.from||!p.to||rail10.city(p.from)===rail10.city(p.to)||
        !(p.earliest<p.by&&p.by<=p.after&&p.after<p.home)){out.textContent='请检查不同城市、当天出门和回家时段。';return;}
     run();out.scrollIntoView({block:'start'});
   };
   out.onclick=async e=>{
     const b=e.target.closest('button'),k=b?.dataset;if(!k)return;
     if(k.group||k.order||'more'in k){seq++;group=k.group||group;order=k.order||order;limit='more'in k?limit+3:3;display();}
     if('return'in k){text=sample;p=parse(text);draw();out.replaceChildren();d.scrollTop=0;return;}
     if(study)return;
     if(k.sel)pick(d,rows[k.sel][k.dir]);
     if(k.save){const message=savePair(rows[k.save]);if(message)b.closest('article').querySelector('small:last-child').textContent=message;
       else{closeRailDialog(d);go('trips');msg('已保存往返乘车卡，请按订单核对');}}
     if(k.price){
       const r=rows[k.price],token=++seq;
       b.disabled=true;b.textContent='查询中…';
       const rs=await Promise.allSettled([r.x,r.y].map(l=>rail10.get(l.day,l.from,l.to)));
       data12.refreshFares(r.x.day);
       if(!d.open||token!==seq)return;
       run();q('.p13status').textContent='已完成 '+rs.filter(v=>v.status==='fulfilled').length+' / 2 次查价，按本机可用报价重排。未返回的席别请查 12306。';
       out.scrollIntoView({block:'start'});
     }
   };
   const stale=()=>{seq++;out.textContent='计划已更新，请重新确认条件。';};
   window.addEventListener('schedule11change',stale);
   const expire=()=>{if(d.open&&q('.p13status')){run(study);q('.p13status').textContent='部分报价已过期，已按有效期重排。';}};
   window.addEventListener('fare14expired',expire);
   d.addEventListener('close',()=>{window.removeEventListener('schedule11change',stale);window.removeEventListener('fare14expired',expire);},{once:true});draw();
 }

 const plans=()=>record.filter(active).sort((a,b)=>a.day.localeCompare(b.day));
 const label=t=>[t.day.slice(5),t.train||'待定',t.from+' → '+t.to].join(' ');
 function transfer(id){
   const list=plans(),t0=list.find(t=>t.id===+id)||list.find(t=>t.connection&&t.day>=offsetDate(0))||list[0];
   if(list.length<2){panel('transfer13','换乘倒计时','<p>需先保存两段有效行程，已取消的行程不参与计算。</p><button class="wide" onclick="openVision08()">导入车票</button>'+(typeof openSamples14==='function'?'<button class="wide" onclick="openSamples14()">查看我的换乘耗时</button>':''));return;}
   let first=t0,next=relatedRebookLegs(list,first).next;
   if(!next&&relatedRebookLegs(list,first).previous){next=first;first=relatedRebookLegs(list,first).previous;}
   next=next||list[list.indexOf(first)+1]||list.find(t=>t!==first);
   const {d,q}=panel('transfer13','换乘倒计时','<form></form><div class="p13clock"></div><div class="t14home"></div><div class="p13backup"></div>');
   const form=q('form'),hero=q('.p13clock'),back=q('.p13backup');
   let timer,alts=[],lastReady,learner,estimate,simulated=false,resume=null;
   const initialReserve=()=>stationName(first.to)===stationName(next.from)?
     reliable17.reserve(true,first,next):reliable17.savedPair(first,next)?.minutes??'';
   function draw(){
     const options=list.map(t=>[t.id,label(t)]);
     simulated=false;
     form.innerHTML=select('上一段到达','first',first.id,options)+select('下一趟发车','next',next.id,options)+
       '<div class="grid12">'+field('累计晚点（分）','delay',reliable17.info(first).late,'type="number" min="0" max="1440"')+field('总预留（分）','reserve',initialReserve(),'type="number" min="1" max="1440"')+'</div>';
     learner?.dispose();learner=null;q('.t14home').replaceChildren();
     if(first!==next&&!transferSummary(first,next).sameSeatLeg)learner=transfer14.attach(d,q('.t14home'),first,next,form,update);
     update();
   }
   function update(){
     clearInterval(timer);resume=null;hero.replaceChildren();back.replaceChildren();lastReady=null;
     if(first===next){hero.textContent='请选择两段不同行程。';return;}
     const gap=transferSummary(first,next);
     if(gap.sameSeatLeg){hero.innerHTML='<p>同车分段 · 请核实是否同一列车并按后段车票换座，无需预留换乘时间。</p><button class="wide">查看换座指引</button>';hero.querySelector('button').onclick=()=>reliable17.steps(first,next);return;}
     if(gap.mins===null||gap.mins<=0){hero.textContent='请核对到发日期与时刻，后车发车应晚于计划到达。';return;}
     const same=gap.kind==='同站换乘',missing=!same&&form.elements.reserve.value==='';
     const reserve=form.elements.reserve.valueAsNumber,depart=reliable17.info(next).depart;
     learner?.hint();
     if(!form.elements.delay.checkValidity()||!missing&&!form.elements.reserve.checkValidity()){
       hero.textContent='请补齐 0 至 1440 分钟的累计晚点，换乘预留须为 1 至 1440 整分。';return;
     }
     const lead=learner?.lead,detail=lead?travel18.split(depart,stamp(depart-lead*60000).slice(11),reserve-lead):null;
     if(!missing&&lead&&!detail){hero.textContent='总预留需大于提前停检分钟数，请核对。';return;}
     const time=m=>new Date(m*60000).toISOString().slice(5,16).replace('T',' ');
     const projection=()=>{
       const inf=reliable17.info(first);
       if(!simulated)form.elements.delay.value=inf.late;
       return travel18.margin(inf.plan,depart,form.elements.delay.valueAsNumber,reserve,Date.now(),
         {detail,progress:learner?.progress,missing});
     };
     hero.innerHTML=`<section class="head12"><div class="split12"><b>${gap.kind}</b><span>${esc(gap.stations)}</span></div>
       <small>距 ${esc(next.train)} 计划发车 · 北京时间</small><strong class="p13tick"></strong>
       <div class="split12"><span>预计到达</span><b data-eta></b></div>
       <div class="split12"><span>下一趟发车</span><b>${stamp(depart)}</b></div>
       <p data-limit></p>
       <b class="p13risk"></b><small class="p13basis"></small><small>按乘车卡和累计晚点估算。总预留含行李、步行、跨站交通、安检和提前停检。请按本站公告单独核实停检。</small></section>
       <button data-reserve17 class="wide" ${missing?'disabled':''}>将预留同步到本次换乘</button><div class="grid12"><button data-guide>换乘指引</button><button data-back>备用车次</button></div><div class="p13guide"></div>`;
     const readyMinute=m=>m?.ready==null?null:Math.ceil((m.ready+28800000)/60000);
     estimate=()=>readyMinute(projection());
     function tick(){
       if(!d.isConnected||!d.open){dispose();return;}
       if(document.hidden)return;
       learner?.refreshProgress();
       const m=projection(),ready=readyMinute(m),tight=!m?.done&&(m?.slack==null||m.slack<10);
       q('.p13tick').textContent=depart>Date.now()?desk14.remain(depart):'已过计划发车时间';
       q('[data-eta]').textContent=m?stamp(m.eta):'待补时刻';
       q('[data-limit]').textContent=m?.done?'已确认换乘步骤':missing?'请填写含跨站交通的总预留。':m?.gate?'已到检票口':
         m?.started?m.left==null?'请核对剩余路程':'剩余约 '+m.left+' 分钟':
         m?'最迟开始换乘 '+stamp(m.deadline)+' · 预留 '+reserve+' 分钟':'请核对日期';
       q('.p13risk').classList.toggle('warnD12',tight);
       q('[data-back]').classList.toggle('primary',tight);
       q('[data-back]').disabled=ready===null;
       q('.p13basis').textContent=(simulated?'手动试算':travel18.source(reliable17.info(first)))+' · '+
         (m?.started?'按已确认进度':m?.eta<Date.now()?'已按当前时间重算':'按预计到达计算');
       q('.p13risk').textContent=travel18.summary(m,{missingTravel:missing});
       if(ready===null){lastReady=null;back.replaceChildren();}
       else if((tight||lastReady!==null)&&lastReady!==ready)alternatives();
     }
     resume=tick;tick();timer=setInterval(tick,1000);
     function alternatives(){
       const ready=estimate();
       if(ready===null){back.replaceChildren();return;}
       lastReady=ready;
       const day=new Date(ready*60000).toISOString().slice(0,10);
       alts=[];
       for(let k=0;k<2&&alts.length<3;k++){
         const rows=planner11.search({day:shift(day,k),from:next.from,to:next.to,order:'early',cutoff:k?-1:ready%1440-1}).results;
         alts.push(...rows.map(r=>r.legs[0]).filter(l=>!(l.day===next.day&&l.code===next.train)).slice(0,3-alts.length));
       }
       back.innerHTML=`<h3>备用直达 · ${time(ready)} 起</h3><small>按当前换乘进度与预留估算，原站出发。仅查当天和次日计划，另请核对备用车次的检票口及步行时间。</small>
       ${alts.map((l,i)=>`<section class="card12">${leg(l)}<button class="wide" data-alt="${i}">带入查询条件</button></section>`).join('')||'<p>未找到备用直达，请查询其他车站和中转。</p>'}<button class="wide" onclick="openRescue12(${Number(next.id)})">更多应急方案</button><button class="wide" onclick="booking()">去 12306 核对 ↗</button>`;
     }
     q('[data-reserve17]').onclick=()=>{
       const ok=reliable17.setReserve(first,next,reserve,detail);
       q('[data-reserve17]').textContent=ok?'预留已同步':'无法保存，请核对预留时间';
     };
     q('[data-back]').onclick=()=>{alternatives();back.scrollIntoView({block:'start'});};
     q('[data-guide]').onclick=()=>{
       q('.p13guide').innerHTML=`<section class="card12"><b>${esc(full(first.to))} → ${esc(full(next.from))}</b>
        <p>${same?'请看站台便捷换乘标识，询问工作人员确认换乘通道是否开放。':'请先查清出站、跨站交通和下一站进站路线。'}</p><p>按站内大屏确认检票口与停止检票时间，时间紧张时联系车站人员。</p>
        <button class="wide">查看下一站进站指引</button><button data-steps17 class="wide primary">逐步确认换乘进度</button></section>`;
       q('.p13guide button').onclick=()=>openInside08(next.from);q('[data-steps17]').onclick=()=>reliable17.steps(first,next);
     };
   }
   back.onclick=e=>{
     const l=alts[e.target.closest('[data-alt]')?.dataset.alt];
     if(l&&lastReady!=null&&lastReady<estimate()){q('[data-back]').click();msg('时间已变化，已刷新可用车次');return;}
     if(l)pick(d,l);
   };
   form.oninput=e=>{
     if(e.target.matches('select')){first=list.find(t=>t.id===+form.elements.first.value);next=list.find(t=>t.id===+form.elements.next.value);draw();}
     else{if(e.target.name==='delay')simulated=true;update();}
   };
   form.onsubmit=e=>e.preventDefault();draw();
   const sync=e=>{
     if(e.type==='reserve17'){
       form.elements.reserve.value=initialReserve();
       learner?.syncLead?.();
     }
     else{simulated=false;form.elements.delay.value=reliable17.info(first).late;}
     update();
   };
   const wake=()=>resume?.();
   document.addEventListener('visibilitychange',wake);window.addEventListener('pageshow',wake);
   window.addEventListener('reserve17',sync);window.addEventListener('delay16',sync);
   window.addEventListener('fare14expired',update);window.addEventListener('schedule11change',update);
   function dispose(){
     clearInterval(timer);learner?.dispose();
     document.removeEventListener('visibilitychange',wake);window.removeEventListener('pageshow',wake);
     window.removeEventListener('reserve17',sync);window.removeEventListener('delay16',sync);
     window.removeEventListener('fare14expired',update);window.removeEventListener('schedule11change',update);
   }
   d.addEventListener('close',dispose,{once:true});
 }
 function audit(id){
   const list=plans();
   if(!list.length){panel('audit13','车票防买错检查','<p>暂时没有可核对的原计划。请先保存一张乘车卡，再与订单对照。</p><button class="wide" onclick="openVision08()">导入乘车卡</button>');return;}
   openVision08('ticket',list.find(t=>t.id===+id)?.id||list.find(t=>t.day>=offsetDate(0))?.id||list[0].id);
 }
 function diff(old,v){
   const notes=[],f=stationName(v.from),t=stationName(v.to),a=stationName(old.from),b=stationName(old.to),c=daybookDefaults(old);
   if(f&&t&&rail10.city(f)===rail10.city(b)&&rail10.city(t)===rail10.city(a)&&rail10.city(f)!==rail10.city(t))notes.push('方向与原计划相反');
   for(const [k,x,y] of [['出发',a,f],['到达',b,t]])if(x&&y&&x!==y)notes.push(k+(rail10.city(x)===rail10.city(y)?'同城不同站':'车站变化')+' · '+full(x)+' → '+full(y));
   if(v.day&&old.day!==v.day)notes.push('出发日期不同 · '+old.day+' → '+v.day);
   if(v.train&&v.train!==old.train)notes.push('车次变化 · '+(old.train||'待定')+' → '+v.train);
   if(v.dep&&v.dep<'05:00')notes.push('凌晨发车，请核对是否需前一晚出门');
   if(v.dep&&c.dep&&c.dep!==v.dep)notes.push('发车时刻变化 · '+c.dep+' → '+v.dep);
   if(v.arr&&c.arr&&c.arr!==v.arr||v.arrDay&&c.arrDay&&v.arrDay!==c.arrDay)notes.push('到达日期或时刻与原计划不同');
   if(v.arr&&v.dep&&v.arr<v.dep&&(!v.arrDay||v.arrDay<=v.day))notes.push('可能跨夜，请核对实际到达日期');
   const start=connectionMinute(v.day,v.dep),end=connectionMinute(v.arrDay,v.arr);
   for(const other of plans()){
     if(other.id===old.id)continue;
     const oc=daybookDefaults(other),s=connectionMinute(other.day,oc.dep),e=connectionMinute(oc.arrDay,oc.arr);
     if([start,end,s,e].every(n=>n!==null)&&start<e&&end>s)notes.push('时段冲突 · '+label(other));
   }
   try{
     const members=Care09.read(old,localStorage.getItem('tc-care09-'+old.id)).members;
     if(members.length){
       const count=members.filter(r=>r.train&&v.train&&r.train.toUpperCase()===v.train&&v.day===old.day).length;
       notes.push('同行 '+members.length+' 人，原计划中同日同号 '+count+' 人。请核实每人实际乘车区段。');
     }
   }catch{notes.push('同行资料暂不可用');}
   return notes;
 }
 function ticketReview(d,box,obj,id){
   const list=plans();
   if(!list.length){box.textContent='无有效乘车卡，请重新选择。';return;}
   const fields=[['from','出发站'],['to','到达站'],['train','车次'],['day','出发日','date'],['dep','发车','time'],['arr','到达','time'],['arrDay','到达日','date'],['carriage','车厢'],['seat','座位']];
   box.classList.add('data12','p13');
   box.innerHTML=`<form>${select('核对原计划','origin',id,list.map(t=>[t.id,label(t)]))}
      <div class="p13notice"></div><div class="p13diff"><b>项目</b><b>原计划</b><b>订单 · 可改</b>
      ${fields.map(([k,s,type])=>`<b>${s}</b><span data-old="${k}"></span><input aria-label="订单${s}" name="${k}" type="${type||'text'}" value="${esc(visionField08(obj[k],24))}" maxlength="24" placeholder="待补">`).join('')}</div>
      <p>缺项不判断一致。仅检查可见字段，不验证订单或余票。写入需填全起终站、车次及到发日期、时刻。</p>
      <button class="wide">预览更新与提醒</button></form><div class="p13confirm"></div>`;
   const form=box.querySelector('form'),notice=box.querySelector('.p13notice'),output=box.querySelector('.p13confirm');
   let original;
   function check(){
     output.replaceChildren();delete d.rebook;
     const v=read(form);v.train=v.train.toUpperCase();
     original=list.find(t=>t.id===+v.origin);
     const old={...original,...daybookDefaults(original)},notes=diff(original,v);
     for(const [k] of fields){
       const x=box.querySelector('[data-old="'+k+'"]');
       x.textContent=old[k]||'—';
       const a=k==='from'||k==='to'?stationName(v[k]):v[k],b=k==='from'||k==='to'?stationName(old[k]):old[k];
       x.classList.toggle('warnD12',!!a&&!!b&&a!==b);
     }
     notice.innerHTML='<section class="head12"><b>'+(notes.length?'请核对以下事项':'目前未检出站点或时间冲突')+'</b>'+
       notes.map(t=>'<p class="warnD12">'+esc(t)+'</p>').join('')+'<small>缺少 '+fields.filter(([k])=>!v[k]).length+' 项 · 空白请对照订单补齐</small></section>';
     return v;
   }
   form.oninput=check;check();
   form.onsubmit=e=>{
     e.preventDefault();
     const v=check(),old=original;
     if(old.footprint||typeof trips13==='object'&&trips13.closed(old)){output.textContent='已结束的行程仅提供对照。';return;}
     if(!validDay(v.day)||!validDay(v.arrDay)||!validCode.test(v.train)||!v.dep||!v.arr||![v.from,v.to].every(n=>validName.test(n)&&/[\u3400-\u9fff]/.test(n)&&!/\d{5}/.test(n))||stationName(v.from)===stationName(v.to)||
        !/^(?:\d{1,3}(?:车厢|车)?)?$/.test(v.carriage)||!/^(?:\d{1,3}[a-zA-Z]?(?:座|上铺|中铺|下铺)?|无座)?$/.test(v.seat)){
        output.textContent='请补齐两站、车次和到发日期与时间。车厢、座位请用 03、08A 或留空，不填个人信息。';return;
     }
     let fresh;
     const same=v.from===old.from&&v.to===old.to&&v.train===old.train&&v.day===old.day;
     try{
       if(connectionMinute(v.day,v.dep)>=connectionMinute(v.arrDay,v.arr))throw Error();
       const card={dep:v.dep,arr:v.arr,arrDay:v.arrDay,carriage:v.carriage,seat:v.seat};
       fresh={...old,...backupTrip({id:old.id,from:v.from,to:v.to,train:v.train,day:v.day,deadline:old.deadline,card})};
       delete fresh.serviceDate;
       checkBackupPrivacy(fresh);
     }catch{output.textContent='日期、到发顺序或票面字段有误，未更改乘车卡。';return;}
     if(plans().some(t=>t.id!==old.id&&backupTripKey(t)===backupTripKey(fresh))){output.textContent='已有此行程，不重复替换。';return;}
     const related=relatedRebookLegs(plans(),old);
     const rows=rebookChanges(old,fresh,related);
     rows.push(['车厢 / 座位',[old.card?.carriage,old.card?.seat].filter(Boolean).join(' ')||'无',[v.carriage,v.seat].filter(Boolean).join(' ')||'清空']);
     d.rebook={original:old,proposed:fresh,snapshot:rebookSnapshot(record,old.id)};
     output.innerHTML=`<section class="card12"><b>确认替换前</b>${rows.map(([k,x,y])=>`<p>${esc(k)}<br>${esc(x)} → <strong>${esc(y)}</strong></p>`).join('')}
       <p>只修改本机计划，不改签。保留提醒提前量，按新时刻重算，过期提醒不会补发。清除原检票口，空白车厢和座位将清空。${same?'':'请重新核对同行乘车信息与出行清单。'}</p>
       <p class="rebookError warnD12" role="alert"></p><button class="primary wide">已核对，更新本机乘车卡</button></section>`;
     output.querySelector('button').onclick=()=>{if(d.rebook?.proposed===fresh&&active(record.find(t=>t.id===old.id)))confirmRebook(d);};
     output.scrollIntoView({block:'start'});
   };
 }

 const journal='tc-updates13';
 function entries(){
   try{
     const rows=JSON.parse(localStorage.getItem(journal)||'[]');
     return Array.isArray(rows)?rows.filter(v=>Number.isSafeInteger(v?.at)&&v.at>0&&v.at<=Date.now()&&typeof v.summary==='string'&&v.summary.length<260).slice(-24):[];
   }catch{return [];}
 }
 function log(kind,before,result){
   const info=f=>f.info.version+' · '+f.info.count+' 趟';
   const mode=kind==='rollback'?'回退时刻':kind==='reset'?'恢复内置':kind==='web'?'本地导入':'在线安装';
   try{localStorage.setItem(journal,JSON.stringify([...entries(),{at:Date.now(),summary:mode+'　'+result+'\n'+info(before)+' → '+info(national10)}].slice(-24)));}catch{}
 }
 function sources(t){
   const gt=data12.snapshot(national10,t);
   const match=withUpdates08(window.RAIL_SERVICES).find(r=>r.date===t.day&&r.code===t.train);
   const run=match&&serviceLeg(match,t);
   const quote=rail10.route(t.day,t.from,t.to).find(l=>l.code===t.train);
   const rows=[
     ['全国 GTFS · '+national10.info.version,national10.info.url,gt,gt?.stops],
     ['12306 单车次 · '+t.day,run?.url,run,run?.intermediateStops],
     ['12306 站间查询'+(quote?' · '+quote.asOf:''),quote?.url,quote,null]
   ];
   const found=rows.filter(r=>r[2]);
   const times=new Set(found.map(([,u,l])=>l.dep+'/'+(l.arrDay||t.day)+'/'+l.arr));
   const stops=new Set(found.filter(r=>r[3]).map(r=>r[3].join('/')));
   const state=times.size>1?'到发时刻有差异':stops.size>1?'经停站有差异':found.length>=2?'已匹配记录到发一致':'资料不足，暂不能互证';
   return `<section class="head12"><b>${state}</b><small>${found.length} / 3 匹配 · 缺 ${3-found.length} 项</small></section>
    ${rows.map(([name,url,l,via])=>`<section class="card12"><b>${url?sourceLink(url,name):esc(name)}</b>
      ${l?`<p>${l.dep} → ${l.arrDay&&l.arrDay!==t.day?l.arrDay+' ':''}${l.arr}</p><small>${via?esc(via.join(' → ')||'中途不停'):'该来源不提供沿途停站'}</small>`:'<p>未匹配这一天、车次和区段。</p>'}</section>`).join('')}
    <p>核对同一乘车日、同车次号和精确站名。单车次和站间均来自 12306，两者非独立来源。跨夜或变号可能缺项，不据此判断停运。</p>`;
 }
 function cross(selected){
   const t=selected||plans().find(t=>t.train&&t.day>=offsetDate(0))||trip;
   const {q,d}=panel('cross13','多源时刻核对',`<details><summary>查看更新记录与资料缺口</summary><div class="p13log"></div></details>
    <form class="grid12">${field('乘车日期','day',t.day||offsetDate(0),'type="date"')}${field('车次','train',t.train||'G1','maxlength="6"')}
    ${field('出发站','from',t.train?t.from:'北京南')}${field('到达站','to',t.train?t.to:'上海虹桥')}
    <button class="primary">本机核对</button><button data-live>联网补查</button></form>
    <small>联网将向 12306 发送日期、车次和站点电报码，查询同日始发到达列车及 G/D/C 区间并在本机缓存。</small>
    <div role="status"></div><div class="p13out"></div><button class="wide" data-num>查沿途变号</button>`);
   const form=q('form'),out=q('.p13out'),status=q('[role=status]');
   let seq=0;
   function info(){
     const f=national10;
     q('.p13log').innerHTML=`<p>当前 ${sourceLink(f.info.url,'中国铁路 GTFS '+f.info.version)} · ${f.info.count} 趟。仅记录本机最近 24 次导入、安装或恢复结果。</p>
       ${data12.coverage(f,offsetDate(0)).map(v=>`<div class="split12"><span>${v.day}</span><b>${v.all} 趟 · ${v.status}</b></div>`).join('')}
       <small>按始发日计，低于包内单日峰值一半标为较少。</small>
       <button class="wide" onclick="openSchedule11()">检查并更新时刻</button>
       ${entries().reverse().map(v=>`<section class="card12"><b>${stamp(v.at)}</b><small class="lines12">${esc(v.summary)}</small></section>`).join('')||'<p>暂无本机变更记录</p>'}`;
   }
   const param=()=>{
     const p=read(form);p.train=p.train.toUpperCase();p.from=rail10.normalize(p.from);p.to=rail10.normalize(p.to);return p;
   };
   async function run(live){
     const p=param(),token=++seq;
     if(!validDay(p.day)||!validCode.test(p.train)||!p.from||!p.to||p.from===p.to){status.textContent='请检查日期、车次及不同车站。';out.replaceChildren();return;}
     status.textContent='';out.innerHTML=sources(p);
     q('[data-live]').disabled=false;
     if(!live)return;
     q('[data-live]').disabled=true;status.textContent='正在核对两类 12306 记录…';
     const results=await Promise.allSettled([getTrain08(p.day,p.train),rail10.get(p.day,p.from,p.to)]);
     if(results[1].status==='fulfilled')data12.refreshFares(p.day);
     if(!d.open||token!==seq)return;
     q('[data-live]').disabled=false;
     let ok=+(results[1].status==='fulfilled');
     if(results[0].status==='fulfilled'){try{storeTrain08(results[0].value);ok++;data12.refreshFares(p.day);}catch{}}
     status.textContent='已更新 '+ok+' / 2 类资料。失败项保留原记录，可能受网络、浏览器跨域、日期或车次变号限制。';
     out.innerHTML=sources(p);
   }
   form.oninput=()=>{seq++;out.replaceChildren();status.textContent='请重新核对。';q('[data-live]').disabled=false;};
   form.onsubmit=e=>{e.preventDefault();run(e.submitter?.hasAttribute('data-live'));};
   q('[data-num]').onclick=()=>number(param().train,param().day);
   info();run(false);
   const refresh=()=>{info();run(false);q('[data-live]').disabled=false;};
   window.addEventListener('schedule11change',refresh);d.addEventListener('close',()=>window.removeEventListener('schedule11change',refresh),{once:true});
 }
 function validate(raw,code,day){
   if(!raw||raw.day!==day||!/^[A-Za-z0-9]{5,22}$/.test(raw.number)||!Array.isArray(raw.rows)||raw.rows.length<2||raw.rows.length>160)throw Error();
   const stops=[];let prev=-1;
   for(const [i,r] of raw.rows.entries()){
     if(!/^\d{1,3}$/.test(r.station_no)||+r.station_no!==i+1||!validCode.test(r.station_train_code)||
       !validName.test(r.station_name)||!/^[0-9]$/.test(r.arrive_day_diff)||!i&&+r.arrive_day_diff!==0)throw Error();
     const dayMin=1440*(+r.arrive_day_diff),arr=i?serviceMinutes(r.arrive_time):0,dep=i===raw.rows.length-1?arr:serviceMinutes(r.start_time);
     if(arr===null||dep===null||arr+dayMin<=prev)throw Error();
     prev=dayMin+dep+(dep<arr?1440:0);
     stops.push({name:r.station_name,code:r.station_train_code,date:shift(day,r.arrive_day_diff*1),time:i?r.arrive_time:r.start_time});
   }
   if(raw.from!==stops[0].name||raw.to!==stops.at(-1).name||!stops.some(s=>s.code===code))throw Error();
   return {stops,number:raw.number};
 }
 async function fetchNumber(code,day){
   if(!validCode.test(code)||!rail10.active(day))throw Error();
   if(window.RailAndroid?.number13)return validate(JSON.parse(await native08('number13',code,day)),code,day);
   const get=async url=>{
     const r=await fetch(url,{redirect:'error',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(16000)});
     if(!r.ok)throw Error();return r.json();
   };
   const ds=day.replaceAll('-','');
   const found=await get('https://search.12306.cn/search/v1/train/search?keyword='+code+'&date='+ds);
   const hits=found.data.filter(t=>t.date===ds&&t.station_train_code===code),hit=hits[0];
   if(hits.length!==1||!/^[A-Za-z0-9]{5,22}$/.test(hit.train_no))throw Error();
   const result=await get(numberURL(day,hit.train_no)),rows=result.data.data;
   if(rows.length!==+hit.total_num)throw Error();
   return validate({day,number:hit.train_no,rows,from:hit.from_station,to:hit.to_station},code,day);
 }
 const numberURL=(day,n)=>'https://kyfw.12306.cn/otn/queryTrainInfo/query?leftTicketDTO.train_no='+n+'&leftTicketDTO.train_date='+day+'&rand_code=';
 function localNumber(code,day){
   const quotes=[...rail10.dated11(day)],q=quotes.find(r=>r.code===code);
   const row=national10.data.trips.find(t=>t[0]===code||t[1]===q?.trainNo);
   const p=row&&planner11.train(day,row[0]);
   if(!p)return '<p>此日未匹配全国计划。可联网查询始发日站序。</p>';
   const same=quotes.filter(r=>r.trainNo===p.trainNo&&r.code!==p.code).filter(r=>{
     const i=p.stops.findIndex(s=>s.name===r.from&&s.depDay===day&&s.dep===r.dep);
     return i>=0&&p.stops.some((s,j)=>j>i&&s.name===r.to&&s.arrDay===day&&s.arr===r.arr);
   });
   return `<section class="head12"><b>${same.length?'同一列车编号 · 区段异号':'仅有单号计划，变号待查'}</b>
    <p>${esc(p.trainNo)} · ${day}</p><strong>${esc(p.code)}${same.length?' → '+esc([...new Set(same.map(r=>r.code))].join(' / ')):''}</strong>
    <p>${esc(p.from)} ${p.dep} → ${esc(p.to)} ${p.arr}</p><small>${sourceLink(p.url,'GTFS 始发车次 · '+national10.info.version)}</small></section>
    ${same.slice(0,10).map(l=>`<section class="card12"><b>${esc(l.code)} · ${esc(l.from)} → ${esc(l.to)}</b><p>${l.dep} — ${l.arr}</p><small>${planner11.sourceInfo(l)}</small></section>`).join('')}
    <p>仅列同始发日、列车编号、车站与发到时刻均吻合的异号区间。具体变号位置需用逐站记录确认。</p>`;
 }
 function number(code,day){
   const {d,q}=panel('number13','沿途车次变号',`<form class="grid12">${field('列车始发日','day',day||trip.day||offsetDate(0),'type="date"')}
     ${field('车次号','code',code||trip.train||'G1202','maxlength="6"')}<button>本机核对</button><button class="primary" data-live>查询逐站车次</button></form>
     <small>联网仅向 12306 提交车次和始发日期，查询今天至 ${offsetDate(14)} 的记录。</small>
     <div role="status"></div><div class="p13out"></div>`);
   const form=q('form'),status=q('[role=status]'),out=q('.p13out');
   let seq=0;
   async function run(live){
     const p=read(form),day=p.day,code=p.code.toUpperCase(),token=++seq;
     if(!validDay(day)||!validCode.test(code)){status.textContent='请核对车次和日期。';return;}
     out.innerHTML=localNumber(code,day);status.textContent='';
     if(!live)return;
     q('[data-live]').disabled=true;status.textContent='正在查询站序…';
     try{
       const data=await fetchNumber(code,day);
       if(!d.open||seq!==token)return;
       const changes=data.stops.filter((s,i,a)=>!i||s.code!==a[i-1].code);
       out.innerHTML=`<section class="head12"><b>${changes.length>1?'逐站记录显示 '+(changes.length-1)+' 次变号':'返回站序中未见变号'}</b>
        <strong>${changes.map(s=>esc(s.code)).join(' → ')}</strong>
        <small>${sourceLink(numberURL(day,data.number),'12306 逐站查询')} · ${day} 始发</small></section>
        ${data.stops.map((s,i)=>`<div class="split12 p13station">${i&&changes.includes(s)?'<strong>新号首次出现</strong>':''}<b>${esc(s.name)}</b><span>${s.date.slice(5)} ${s.time}</span><strong>${esc(s.code)}</strong></div>`).join('')}
        <p>按车站返回车次号分段。新号首见站不一定是实际变号位置，同一列车变号不代表需要下车换乘。</p>`;
       status.textContent='已查 '+data.number+' · '+stamp(Date.now());
     }catch{if(seq===token)status.textContent='未获得完整逐站资料，保留本机信息。请核对日期、车次或网络，网页版可能受跨域限制。';}
     finally{if(seq===token)q('[data-live]').disabled=false;}
   }
   form.oninput=()=>{seq++;q('[data-live]').disabled=false;out.replaceChildren();status.textContent='';};
   form.onsubmit=e=>{e.preventDefault();q('[data-live]').disabled=false;run(e.submitter?.hasAttribute('data-live'));};run(false);
 }

 function chart(title,points){
   const values=points.filter(v=>v.n!=null),low=Math.min(...values.map(v=>v.n)),high=Math.max(...values.map(v=>v.n));
   if(!values.length)return '';
   const x=i=>points.length===1?153:40+225*i/(points.length-1),y=v=>high===low?52:86-69*(v.n-low)/(high-low);
   return `<section class="card12 p13chart"><b>${title}</b><p>最低 ${money(low)} · 最高 ${money(high)} · 相差 ${money(high-low)}</p>
   ${values.length<2?'<small>只有一次可用报价，不推断走势。</small>':`<svg viewBox="0 0 305 116" aria-label="${title}" role="img">
      <path d="M40 16H265M40 52H265M40 86H265" fill="none" stroke="var(--line)"/>
      <text x="0" y="20">${high}</text><text x="0" y="89">${low}</text>
      ${points.map((p,i)=>p.n==null?'':(i&&points[i-1].n!=null?`<path stroke="var(--accent)" stroke-width="2" d="M${x(i-1)} ${y(points[i-1])} L${x(i)} ${y(p)}"/>`:'')+`<circle cx="${x(i)}" cy="${y(p)}" r="3.5" fill="var(--accent)"/>`).join('')}
      <text x="0" y="109">${points[0].date}</text><text text-anchor="end" x="305" y="109">${points.at(-1).date}</text></svg>`}
      <details><summary>列出 ${points.length} 次记录及查询时间</summary>${points.map(v=>`<div class="split12"><span>${v.date} · ${v.snapshot?'内置':'本机'}</span><strong>${money(v.n)}</strong></div><small>${stamp(v.at)} · ${rail10.stale(v.at)?'已过期':'15 分钟内'}</small>`).join('')}</details></section>`;
 }
 function trend(day,from,to,code,seat,list){
   if(!validDay(day)||!validCode.test(code))return '';
   const top=list.find(r=>r.trainNo);
   const src=list.slice().reverse().map(r=>({...r,date:stamp(r.at).slice(5),n:r.trainNo===top?.trainNo&&r.dep===top?.dep&&r.arr===top?.arr?rail10.fare(r,seat):null}));
   const days=[];
   for(let i=-15;i<=15;i++){
     const date=shift(day,i),r=rail10.history(date,from,to,code)[0];
     if(r)days.push({...r,date:date.slice(5),n:rail10.fare(r,seat)});
   }
   return chart('同一乘车日 · 查询顺序',src)+chart('不同乘车日 · 各日末次报价',days)+
     '<small>限同站对、车次号与席别。跨日期比较所选日前后各 15 天的已有记录，按记录顺序绘制，班次时间可能不同。缺价不补零，历史报价不代表未来价格。</small>';
 }
 return {daily,parse,match,rank,audit,transfer,cross,number,validate,localNumber,ticketReview,diff,trend,log};
})();
function openDay13(text=''){plan13.daily(text);}
function openAudit13(id){plan13.audit(id);}
function openTransfer13(id){plan13.transfer(id);}
function openCross13(){plan13.cross();}
function openTrend13(){openData12('fare');}
function openNumber13(code,day){plan13.number(code,day);}

