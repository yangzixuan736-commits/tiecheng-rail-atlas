// 逐光远行 · 日期和截止均按北京时间。保存的预留只计一次。
const travel18=(()=>{
 const M=60000,finite=Number.isFinite;
 const stamp=x=>finite(x)?new Date(x+480*M).toISOString().slice(0,16).replace('T',' '):'';
 const short=x=>stamp(x).slice(5)||'待补';
 const epoch=(d,t)=>connectionMinute(d,t)===null?NaN:Date.parse(d+'T'+t+':00+08:00');
 const min=(x,lo=0,hi=1440)=>Number.isInteger(x)&&x>=lo&&x<=hi;
 const text=x=>esc(String(x??''));
 const btn=(k,t,on=false)=>'<button type="button" data-go="'+k+'" '+(on?'class="primary"':'')+'>'+text(t)+'</button>';
 const row=(a,b)=>'<div class="r17pair">'+a+b+'</div>';
 const tile=s=>'<article class="tile12">'+s+'</article>';
 const hint=s=>'<small>'+text(s)+'</small>';
 const field=(n,label,v,type='number',lo=0,hi=1440)=>'<label>'+text(label)+'<input autocomplete="off" name="'+n+'" value="'+text(v)+'" type="'+type+'" '+(type==='number'?'inputmode="numeric" min="'+lo+'" max="'+hi+'"':type==='text'?'maxlength="60"':'')+'></label>';
 const item=(k,v)=>'<div class="t18line"><span>'+text(k)+'</span><b>'+text(v)+'</b></div>';
 const hero=(a,b,c)=>'<article class="r17head t18hero"><small>'+text(a)+'</small><strong>'+text(b)+'</strong><small>'+text(c)+'</small></article>';
 const active=()=>record.filter(t=>!trips13.closed(t)).sort((a,b)=>a.day.localeCompare(b.day)||reliable17.info(a).depart-reliable17.info(b).depart);
 const choose=(id,list=active())=>list.find(t=>+t.id===+(id?.id??id??currentJourneys().selected?.t.id))||list.find(t=>t.day>=offsetDate(0))||list[0];
 const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(checkBackupPrivacy(v)));return true;}catch{return false;}};
 const online=()=>{try{return window.RailAndroid?.online15?.()??navigator.onLine;}catch{return navigator.onLine;}};
 const extra=()=>{const v=pref09('tc-luggage18',null);return v?.on===true&&min(v.extra,1,60)?v.extra:0;};
 const goKey=t=>JSON.stringify([t.day,t.train,t.from,t.to,daybookDefaults(t).dep]);
 function prune(rows){
   const old=pref09('tc-go18',null);
   if(!old||typeof old!=='object')return;
   const next=Object.fromEntries(rows.filter(t=>old[t.id]?.key===goKey(t)).map(t=>[t.id,old[t.id]]));
   if(Object.keys(next).length!==Object.keys(old).length)save('tc-go18',next);
 }
 // Absolute deadline selected on the departure date or the prior night. A
 // gate later on the clock is only meaningful for an overnight connection.
 function split(dep,gate,walk){
   if(!finite(dep)||!min(walk,1)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(gate))return null;
   let at=epoch(stamp(dep).slice(0,10),gate);
   if(at>dep)at-=1440*M;
   const cut=(dep-at)/M;
   return min(cut,1,240)&&min(cut+walk,1)?{gate,at,walk,cut,minutes:cut+walk}:null;
 }
 // Late values are absolute relative to the plan, never cumulative. Always
 // compare against now if the arrival has already passed.
 function margin(plan,dep,delay,reserve,now=Date.now()){
   if(!finite(plan)||!finite(dep)||!min(delay)||!min(reserve,1))return null;
   const eta=plan+delay*M,deadline=dep-reserve*M;
   return {eta,deadline,slack:Math.floor((deadline-Math.max(now,eta))/M),cap:(deadline-plan)/M};
 }
 // Manual mode does not create, change or link tickets. It also works with an
 // empty trip list so a connection can be evaluated before buying either leg.
 function trial(d,t){
   const q=s=>d.querySelector(s),body=q('.r17body');
   const card=t?daybookDefaults(t):{},day=card.arrDay||offsetDate(0);
   const input=k=>q('[name="'+k+'"]');
   body.classList.add('t18');
   body.innerHTML='<div data-result aria-live="polite"></div>'+
     tile('<b>手动试算 · 北京时间</b>'+
      row(field('arrDay','前车到达日',day,'date'),field('arr','计划到达',card.arr||'','time'))+
      row(field('depDay','后车发车日',day,'date'),field('dep','计划发车','','time'))+
      row(field('walk','到闸口用时（分）','', 'number',1),field('gate','停止检票','','time'))+
      field('late','试算累计晚点（分）',t?reliable17.info(t).late:0)+
      '<div class="t18chips">'+[0,5,10,20].map(v=>'<button data-try="'+v+'">'+(v?v+' 分':'准点')+'</button>').join('')+'</div>'+
      hint('到闸口用时包含行李、步行、跨站交通与安检。停检按现场核对的时刻单独计入。')+
      row(btn('example','载入示例'),btn('add','添加车票',true)))+
      hint('试算只比较填写的时刻，未扣除当前已流逝的时间。保存两段车票后自动启用倒计时和分步引导。');
   let example=false;
   function update(){
     const arr=epoch(input('arrDay').value,input('arr').value),dep=epoch(input('depDay').value,input('dep').value);
     const x=split(dep,input('gate').value,input('walk').valueAsNumber);
     const m=x&&margin(arr,dep,input('late').valueAsNumber,x.minutes,arr);
     q('[data-result]').innerHTML=hero((example?'示例 · ':'')+(m?m.slack>0?'预留后还剩':m.slack===0?'刚好用完预留':'预留不足':'换乘余量'),
       m?m.slack+' 分钟':'待填时刻',m?'预计到站 '+short(m.eta)+' · 停检 '+short(x.at)+' · 合计预留 '+x.minutes+' 分钟':'请填写到发时刻、用时和发车前 1 至 240 分钟的实际停检时刻。');
   }
   body.oninput=update;body.onclick=e=>{
     const b=e.target.closest('button');if(!b)return;
     if(b.dataset.go==='add')return openBatch16();
     if(b.dataset.go==='example'){
       example=true;
       const values={arrDay:day,depDay:day,arr:'10:13',dep:'10:45',walk:15,gate:'10:40',late:0};
       for(const [key,v] of Object.entries(values))input(key).value=v;
     }else if(b.dataset.try!=null)input('late').value=b.dataset.try;
     update();
   };
   update();
 }
 function mount(d,a,b,step,total,redraw){
   const q=s=>d.querySelector(s),gap=transferSummary(a,b),same=gap.kind==='同站换乘';
   const {depart}=reliable17.info(b),saved=reliable17.savedPair(a,b);
   const detail=saved&&split(depart,saved.gate,saved.walk);
   const known=detail?.minutes===saved?.minutes&&detail;
   const shell=q('.r17body'),bar=q('.r17head'),legacy=q('.tile12');
   shell.classList.add('t18');
   const large=pref09('tc-stepview18','large')!=='steps';
   bar.outerHTML='<div class="t18tabs"><button data-large>大字倒计时</button><button data-guide>分步引导</button></div>'+
    '<article class="r17head t18hero"><small>'+text(gap.stations+' · '+gap.kind+' · '+b.train)+'</small><b data-title></b><strong data-room></strong><small data-limit></small>'+
    '<div class="t18line"><span>距发车</span><b data-counter></b></div><small data-note></small></article>';
   const guide=q('.r17steps');
   if(step)guide.append(q('[data-act=back]'));
   q('.t18hero').after(guide);
   legacy.outerHTML='<article class="tile12">'+
     '<div class="t18tabs"><button data-whole>总预留</button><button data-split>已知停检时刻</button></div>'+
     '<div data-total>'+field('reserve','换乘预留 · 已含停检（分）',gap.reserve,'number',1)+hint('含下车、步行、安检、跨站交通及停检。默认 '+copilot16.reserve(same)+' 分钟'+(extra()?'，含行李余量 '+extra()+' 分钟':'')+'。')+'</div>'+
     '<div data-detail>'+row(field('walk',same?'到闸口用时（分）':'跨站至闸口（分）',known?known.walk:'','number',1),field('gate','停止检票时刻',known?known.gate:'','time'))+
     hint('按现场核对的时间填写。用时请含行李、出站、安检与步行，系统单独计入停检。')+'</div>'+
     '<div data-math></div>'+row('<button class="primary" data-act="save">保存本次预留</button>','<button data-act="reset">恢复偏好</button>')+
     '<div data-message role="status"></div></article>';
   // An at-a-glance trial shows preset delays beside the live margin.
   q('.t18hero').insertAdjacentHTML('afterend','<div class="t18chips" data-quick>'+[0,5,10,20].map(v=>'<button data-late="'+v+'">'+(v?'晚 '+v+' 分':'准点')+'</button>').join('')+'</div>');
   q('[data-message]').closest('article').insertAdjacentHTML('afterend',tile(
      field('delay18','试算累计晚点（分）',reliable17.info(a).late)+
      hint('试算按计划到站起算，实际晚点请单独登记。')+row(btn('revert','结束试算'),btn('report','登记实际晚点'))));
   let advanced=!!known,sim=false;
   function mode(big){
     q('[data-large]').setAttribute('aria-pressed',String(big));
     q('[data-guide]').setAttribute('aria-pressed',String(!big));
     guide.hidden=big;
     q('.t18hero').classList.toggle('t18large',big);
     q('[data-quick]').hidden=!big||!!step;
   }
   function edit(v){
     advanced=v;
     q('[data-whole]').setAttribute('aria-pressed',String(!v));
     q('[data-split]').setAttribute('aria-pressed',String(v));
     q('[data-total]').hidden=v;q('[data-detail]').hidden=!v;
   }
   const input=k=>q('[name="'+k+'"]');
   const values=()=>{
     const x=advanced?split(depart,input('gate').value,input('walk').valueAsNumber):null;
     const r=advanced?x?.minutes:input('reserve').valueAsNumber;
     return {x,r};
   };
   function tick(){
     const {x,r}=values(),inf=reliable17.info(a);
     if(!sim&&document.activeElement!==input('delay18'))input('delay18').value=inf.late;
     const delay=input('delay18').valueAsNumber,room=q('[data-room]');
     const m=margin(inf.plan,depart,delay,r);
     q('[data-math]').textContent=advanced?(x?'至闸口 '+x.walk+' 分 + 提前停检 '+x.cut+' 分 = 共 '+x.minutes+' 分':'填写 1 分钟以上的用时和发车前 1 至 240 分钟的停检时刻。'):'';
     q('[data-counter]').textContent=!finite(depart)?'待补':depart<=Date.now()?'已过计划发车':desk14.remain(depart);
     const done=step===total;
     q('[data-title]').textContent=done?'步骤已确认':step?'换乘进行中':!m?'待核对':(sim?'试算晚点 '+delay+' 分 · ':'')+(m.slack>0?'预留后还剩':m.slack===0?'没有机动余量':'预留不足');
     room.textContent=done?'核对站台':step?(x?'停检 '+x.gate:'核对停检') :!m?'请补齐时间':m.slack+' 分钟';
     room.dataset.warn=String(!done&&(!m||m.slack<5));
     q('[data-limit]').textContent='发车 '+short(depart)+(x?' · 停检 '+short(x.at):' · 停检待核实');
     q('[data-note]').textContent=m?(sim?'试算':inf.mark?'手动预计':'计划')+'到站 '+short(m.eta)+(step?' · 以现场广播为准':' · 最迟 '+short(m.deadline)+' 开始换乘'+(m.eta<Date.now()?' · 已按当前时间重算':'')+'。'+(m.cap>=0?'相对计划最多可晚 '+m.cap+' 分钟。':'准点也不足。'))+(same?'':'请核对跨站交通。')+(inf.stale?'晚点记录已过期。':''):'请检查两段时刻、晚点与预留。';
   }
   mode(large);edit(advanced);
   for(const [sel,big] of [['large',true],['guide',false]])q('[data-'+sel+']').onclick=()=>{mode(big);save('tc-stepview18',big?'large':'steps');};
   q('[data-whole]').onclick=()=>{edit(false);tick();};
   q('[data-split]').onclick=()=>{edit(true);tick();};
   for(const n of ['walk','gate','reserve','delay18'])input(n).oninput=()=>{if(n==='delay18')sim=true;else q('[data-message]').textContent='正在预览，保存后同步其他页面。';tick();};
   d.querySelectorAll('[data-late]').forEach(el=>el.onclick=()=>{input('delay18').value=el.dataset.late;sim=true;tick();});
   q('[data-go=report]').onclick=()=>{sim=false;openDelay15(a.id);};
   q('[data-go=revert]').onclick=()=>{sim=false;tick();q('.t18hero').scrollIntoView({block:'center'});};
   for(const k of ['save','reset'])q('[data-act='+k+']').onclick=e=>{
     e.stopPropagation();const {x,r}=values();
     const ok=reliable17.setReserve(a,b,k==='reset'?null:r,x);
     if(!ok){q('[data-message]').textContent='请检查预留（1 至 1440 整分）、停检时刻与本机存储。';return;}
     redraw();q('[data-message]').textContent=k==='reset'?'已恢复个人偏好。':'已同步本次换乘，其他页面使用合计预留。';
   };
   return tick;
 }

 // Match operator data on the boarding station, branch and direction. Never
 // apply a terminal's last train to another station on the same line.
 function metroLegs(g,path){
   return path.map(p=>{
     const l=g.network.lines[p.line],label=l.name.split(' · ')[0],names=l.stops.map(s=>s[0]);
     const idx=names.indexOf(p.from),to=names.indexOf(p.to);
     const candidates=(metroBase08[g.network.name+label.replace('/','')]||[]).filter(([start,end])=>{
       const terminal=names.indexOf(end);
       if(start!==p.from||idx<0||to<0||terminal<0||l.loop||idx===to)return false;
       return to>idx?terminal>=to:terminal<=to;
     });
     const [,end,first,last]=candidates.length===1?candidates[0]:[];
     return {label,p,first,last,end};
   });
 }
 function metroVerify(side,start,tag){
   if(!side.auto?.legs?.length||!finite(start))return side;
   const {legs,inbound,w,t,walkChange}=side.auto;
   let ready=start+(inbound?0:w-t*walkChange);
   const alerts=[],notes=[];
   for(const [i,{label,p,first,last,end}] of legs.entries()){
     if(i)ready+=walkChange;
     const depart=ready+10;
     const line=p.from+' '+label+' 往'+(end||p.to);
     const clock=m=>new Date(m*M).toISOString().slice(11,16);
     if(!first||!last){
       notes.push(line+' · 预计 '+clock(ready)+' 到站台，首末班待核。');
       alerts.push({tag:tag+'第 '+(i+1)+' 段首末班'});
     }else{
       const base=Math.floor(ready/1440)*1440;
       let open=base+serviceMinutes(first),close=base+serviceMinutes(last);
       if(close<open)close+=1440;
       if(ready<base+240&&ready<open){open-=1440;close-=1440;}
       let warn='';
       if(ready>close)warn='晚于末班';
       else if(depart<open)warn='早于首班';
       else if(depart>=close)warn='末班余量不足';
       if(warn)alerts.push({tag:tag+'第 '+(i+1)+' 段'+warn,fail:warn!=='末班余量不足'});
       notes.push(line+' · 预计 '+clock(ready)+' 到站台，常规 '+first+'–'+(last<first?'次日 ':'')+last+'。'+warn);
     }
     ready=depart+p.count*3;
   }
   return {...side,alerts,note:(side.note||'')+notes.join(' ')+' 查阅于 2026-12-15，临时调整以运营方为准。'};
 }
 function dialog(id,title,t,fn,optional=false){
   const list=active(),a=choose(t,list);
   const d=toolDialog08(title,'<section class="mod12 r17 t18"><div class="r17body"></div></section>',id);
   const q=s=>d.querySelector(s),body=q('.r17body');
   if(!a&&!optional){
     body.innerHTML=tile('<b>还没有可用的乘车卡</b>'+hint('手动添加日期、车次和到发站，就能在本机使用这项功能。')+btn('add','添加车票',true));
     if(id==='steward18'){
       body.insertAdjacentHTML('beforeend',row(btn('trial','换乘试算'),btn('bag','大件行李'))+row(btn('seat','舒适选座'),btn('power','旅途续航'))+btn('wait','候补分析'));
       body.onclick=e=>({trial:()=>reliable17.steps(),bag:luggage,seat,power:battery,wait})[e.target.closest('button')?.dataset.go]?.();
     }
     q('[data-go=add]').onclick=()=>openBatch16();return;
   }
   let current=a,clean=()=>{};
   function draw(){
     clean();
     const options=list.map(t=>'<option value="'+Number(t.id)+'" '+(t.id===current?.id?'selected':'')+'>'+text(t.day.slice(5)+' '+t.train+' · '+t.from+' → '+t.to)+'</option>').join('');
     body.innerHTML=(options?'<select aria-label="选择乘车卡" data-card>'+options+'</select>':'')+'<div class="t18body"></div><div role="status"></div>';
     if(options)q('[data-card]').onchange=e=>{current=choose(e.target.value,list);draw();};
     const area=q('.t18body'),note=s=>q('[role=status]').textContent=s;
     const actions={};
     area.onclick=e=>actions[e.target.closest('button')?.dataset.go]?.();
     const input=n=>q('[name="'+n+'"]');
     clean=fn({d,q,t:current,area,actions,note,input,draw})||(()=>{});
   }
   d.addEventListener('close',()=>clean(),{once:true});draw();
 }
 function watch(d,fn,ms=30000){
   const refresh=()=>{if(!d.open||!d.isConnected)stop();else if(!document.hidden)fn();};
   const events=['reserve17','delay16','online','offline','focus'];
   const timer=setInterval(refresh,ms);
   function stop(){clearInterval(timer);events.forEach(k=>window.removeEventListener(k,refresh));document.removeEventListener('visibilitychange',refresh);}
   events.forEach(k=>window.addEventListener(k,refresh));document.addEventListener('visibilitychange',refresh);
   return stop;
 }
 function luggage(){
   const d=toolDialog08('大件行李模式','<section class="mod12 r17 t18">'+
      hero('换乘 · 进站','多留一点时间','启用后同步更新默认预留，已单独保存的换乘保持原值。')+
      tile(field('extra','额外预留（分钟）',extra()||10,'number',1,60)+'<div data-preview></div>'+
      hint('出发管家和门到门规划各在进站时多留一次，换乘使用加长后的默认时长。地铁换线按每次 10 分钟估计。已自填的预留请自行核对。')+
      row(btn('save','启用并保存',true),btn('off','关闭模式')))+
      hint('优先核实无障碍通道和电梯位置，核对行李尺寸、重量及携带要求。')+
      row(btn('care','少走路路线'),btn('book','12306 规定 ↗'))+'<div role="status"></div></section>','bags18');
   const input=d.querySelector('input'),status=d.querySelector('[role=status]');
   function update(){
     const n=input.valueAsNumber,p=copilot16.read();
     d.querySelector('[data-preview]').innerHTML=hint(extra()?'已启用 · 当前额外 '+extra()+' 分钟':'当前关闭')+(min(n,1,60)?item('保存后同站预留',Math.min(360,p.reserve+n)+' 分钟')+item('保存后跨站预留',Math.min(360,p.cross+n)+' 分钟'):'');
   }
   input.oninput=update;update();
   d.querySelector('section').onclick=e=>{
     const k=e.target.closest('button')?.dataset.go;
     if(k==='book')booking();
     if(k==='care')openCare09(choose()?.id,'access');
     if(k!=='save'&&k!=='off')return;
     const n=input.valueAsNumber;
     if(k==='save'&&!min(n,1,60)){status.textContent='请填 1 至 60 的整数。';return;}
     if(!save('tc-luggage18',{on:k==='save',extra:k==='save'?n:10})){status.textContent='未能保存，请检查本机存储。';return;}
     window.dispatchEvent(new Event('reserve17'));update();status.textContent=extra()?'已启用。请重新查询接驳方案。':'已恢复原预留。';
   };
 }
 function open(id){
   dialog('steward18','智能出发管家',id,({d,q,t,area,input,note,actions})=>{
     const c=daybookDefaults(t),{depart}=reliable17.info(t);
     const next=relatedRebookLegs(active(),t).next;
     const cfg=pref09('tc-approach16',{})||{},key='tc-go18',all=pref09(key,{})||{};
     const saved=all[t.id],match=saved?.key===JSON.stringify([t.day,t.train,t.from,t.to,c.dep]);
     const approach=cfg.rows?.['0|'+rail10.normalize(t.from)]?.m;
     area.innerHTML='<div data-hero></div>'+
      tile(row(field('road','路上用时（分）',match?saved.road:approach??45),field('entry','进站预留（分）',match?saved.entry:cfg.buffer??40, 'number',1))+
       hint('进站请含步行、安检、候车和提前停检。路上用时优先采用本机接驳，未填按 45 分钟起算。')+
       '<div data-plan></div>'+btn('save','保存出门安排',true))+
      row(btn('alarm','出发提醒'),btn('gate','车站入口'))+
      tile('<b>出发前核对</b><div data-check></div>'+row(btn('care','随身清单'),btn('risk','行程体检')))+
      row(btn('bags','大件行李'),btn('transfer',next?'下一段换乘':'换乘引导'))+
      row(btn('offline','弱网乘车卡'),btn('battery','旅途续航'))+
      row(btn('seat','座位舒适度'),btn('meet','接站会合点'))+
      row(btn('wait','候补分析'),btn('metro','末班地铁'));
     const data=()=>({key:JSON.stringify([t.day,t.train,t.from,t.to,c.dep]),road:input('road').valueAsNumber,entry:input('entry').valueAsNumber});
     const good=v=>min(v.road)&&min(v.entry,1);
     function update(){
       const v=data(),bag=extra(),entry=depart-M*(v.entry+bag),leave=entry-M*v.road;
       const ready=good(v)&&finite(depart);
       const left=Math.floor((leave-Date.now())/M);
       q('[data-hero]').innerHTML=hero(displayStation(t.from)+' · '+t.train,ready?short(leave):'待补时刻',!ready?'补齐发车与交通时间':Date.now()>=depart?'已过计划发车':left<0?'已过建议出门时间，请核对交通':'建议出门 · 还有 '+serviceDuration(left));
       q('[data-plan]').innerHTML=ready?item('最迟抵达站区',short(entry))+item('计划发车',short(depart))+(bag?item('已另计行李余量',bag+' 分钟'):''):'';
       q('[data-check]').innerHTML=item('检票口',c.gate||'以站内屏幕为准')+item('行李',careSummary09(t))+item('网络',online()?'系统报告联网':'离线 · 使用已存资料');
     }
     area.oninput=update;update();
     Object.assign(actions,{save:()=>{
       const v=data();if(!good(v)||!finite(depart))return note('请补齐发车时间与有效整数分钟数。');
       const next=Object.fromEntries(active().filter(a=>all[a.id]).map(a=>[a.id,all[a.id]]));next[t.id]=v;
       note(save(key,next)?'已保存本次出门安排。提醒请单独设置。':'未能保存。');
     },alarm:()=>openAlerts16(t.id),gate:()=>openInside08(t.from),care:()=>openCare09(t.id,'pack'),risk:()=>reliable17.open(t.id),
       bags:luggage,transfer:()=>reliable17.steps(t.id,next?.id),offline:()=>offline(t.id),battery:()=>battery(t.id),seat:()=>seat(t.id),meet:()=>meet(t.id),wait:()=>wait(t.id),metro:()=>openCare09(t.id,'metro')});
     return watch(d,update);
   });
 }
 function offline(id){
   dialog('offline18','弱网乘车卡',id,({d,q,t,area,actions})=>{
     const c=daybookDefaults(t);
     area.innerHTML='<div data-live></div>'+tile(item('车厢 / 座位',document.body.classList.contains('mask17')?'已隐藏':[c.carriage||'待核',c.seat||'待核'].join(' / '))+item('检票口',c.gate||'待核')+
      hint('以车站大屏和正式车票为准。以下资料已在本机，无需联网。'))+
      row(btn('kit','随身工具箱',true),btn('pack','离线旅行包'))+
      row(btn('from','出发站指引'),btn('to','到达站指引'))+
      row(btn('transfer','换乘引导'),btn('battery','旅途续航'))+
      btn('pictures','保存沿途站房照片')+btn('verify','联网后去 12306 核对 ↗');
     const update=()=>{
       const {eta,late,stale}=reliable17.info(t);
       q('[data-live]').innerHTML=hero(t.day+'　'+t.train,displayStation(t.from)+' '+(c.dep||'待补'),(online()?'系统报告联网':'当前离线')+' · 本机乘车卡')+
       tile(item(displayStation(t.to),short(eta))+hint(late?'手动登记晚点 '+late+' 分钟后的预计到达':stale?'登记已过期，恢复计划到站':'计划到站，未查询实时运行'));
     };
     Object.assign(actions,{pictures:()=>light18.photos(t),kit:()=>openKit13(t.id),pack:()=>openBundle09(t.id),from:()=>openInside08(t.from),to:()=>openInside08(t.to),transfer:()=>reliable17.steps(t.id),battery:()=>battery(t.id),verify:()=>booking()});
     update();return watch(d,update);
   });
 }

 function battery(id){
   dialog('battery18','旅途续航',id,({d,t,q,input,area,actions})=>{
     const level=()=>{try{return window.RailAndroid?.battery18?.();}catch{return null;}};
     const n=level();
     area.innerHTML='<div data-energy></div>'+tile(
       row(field('charge','当前电量（%）',min(n,0,100)?n:'','number',0,100),field('rate','每小时耗电（%）',10,'number',1,100))+
       row(field('reserve','到站留电（%）',20,'number',0,100),field('duration','预计用时（分）','','number',1,10080))+
       hint('未输入用时则按现在至预计到站计算。每小时 10% 是试算初值，按自己的使用习惯修改。未计充电和低温。')+
       btn('refresh','重新读取系统电量'))+
       row(btn('sleep','睡眠乘车'),btn('power','系统与提醒'))+'<div data-sample></div>';
     function update(){
       const v=k=>input(k).valueAsNumber,rate=v('rate'),charge=v('charge'),reserve=v('reserve');
       const eta=t?reliable17.info(t).eta:NaN;
       const minutes=input('duration').value?v('duration'):Math.ceil((eta-Date.now())/M);
       const valid=min(rate,1,100)&&min(charge,0,100)&&min(reserve,0,100)&&min(minutes,1,10080);
       const left=charge-Math.ceil(rate*minutes/60),budget=Math.floor(Math.max(0,charge-reserve)*60/rate);
       q('[data-energy]').innerHTML=hero(valid?'估计到站剩余 · 约 '+serviceDuration(minutes):'本机试算',valid?Math.max(0,left)+'%':'请补齐电量与用时',valid?(left<reserve?'比目标少 '+(reserve-left)+' 个百分点，建议提前充电。':'高于或达到留电目标。')+' 按所填耗电率可用约 '+serviceDuration(budget)+' 后需预留电量。':'可手动填写 1 至 10080 分钟。');
     }
     function read(){
       const value=level(),ok=min(value,0,100);
       if(ok)input('charge').value=value;
       q('[data-sample]').textContent=ok?'系统读数 '+value+'% · '+stamp(Date.now()).slice(11):'系统读数不可用，可手填当前电量。';
       update();
     }
     area.oninput=update;Object.assign(actions,{refresh:read,sleep:()=>t?journey12.sleep(t.id):openBatch16(),power:()=>journey12.health()});
     read();return watch(d,update,60000);
   },true);
 }
 function seat(id){
   dialog('comfort18','座位舒适度',id,({t,input,area,q,actions})=>{
     const c=t?daybookDefaults(t):{};
     area.innerHTML=tile(row(field('seat','票面座号',document.body.classList.contains('mask17')?'':c.seat||'','text'),'<label>布局<select name="layout"><option value="">核对后选择</option><option value="second">二等 3+2</option><option value="first">一等 2+2</option><option value="business">商务 2+1</option><option value="other">商务 1+1</option></select></label>')+
       row(field('door','车门相邻排','','number',1,99),field('wc','卫生间相邻排','','number',1,99))+
       hint('选填实际车厢中离你最近的设施相邻排号。未核对或排号不连续请留空。'))+
       '<div data-seat aria-live="polite"></div>'+row(btn('sun','沿途防晒'),btn('layout','座位示意'))+
       hint('按常见动车组字母布局分析。窗框、朝向、插座和隔断可能有差异，以实际车厢为准。');
     input('seat').placeholder='如 05F';
     function update(){
       const seat=coach08(input('layout').value,input('seat').value);
       const target=q('[data-seat]');
       if(!seat){target.textContent='请填写排号与字母，并选择匹配的实际布局。';return;}
       const pick=seat.letter,side=seat.sides.find(x=>x.includes(pick));
       const info=side.length===1?'单人侧，临窗且靠过道':seat.location;
       const tip=side.length===1?'出入方便，留意日照。':seat.location==='靠窗'?'适合赏景，起身需经过邻座。':seat.location==='中间座'?'两侧均有邻座，注意扶手空间。':'起身方便，过道可能有人走动。';
       const blocks=seat.sides.map(s=>'<div>'+Array.from(s).map(k=>'<b data-pick="'+(k===pick)+'">'+k+'</b>').join('')+'</div>').join('<small>过道</small>');
       const dist=(k,label)=>{
         if(!input(k).value)return item(label,'位置待核');
         const n=input(k).valueAsNumber,delta=Math.abs(n-seat.row);
         return item(label,!min(n,1,99)?'请输入有效排号':delta<=1?'较近，留意人流与噪声':'距相邻排 '+delta+' 排');
       };
       target.innerHTML=hero(seat.row+' 排 '+pick+' · '+side.length+' 人侧',info,tip)+tile('<div class="t18seats">'+blocks+'</div>'+dist('door','车门')+dist('wc','卫生间'));
     }
     area.oninput=update;update();
     Object.assign(actions,{sun:()=>t?sun12.open(t.id):openBatch16(),layout:()=>openSeat08(input('seat').value)});
   },true);
 }
 function meet(id){
   dialog('meet18','接站会合点',id,({d,t,input,area,actions,note,q})=>{
     area.innerHTML=tile(field('place','约定会合点','','text')+field('exit','下车至会合点（分）',15,'number',0,360)+
       hint('请自行核对开放的出口和地标。会合点仅本次使用，避免填写证件和隐私信息。'))+
       '<div class="shareImage"><article class="r17head"><small>给接站人的说明</small><p data-preview></p></article></div>'+
       row(btn('copy','复制'),btn('send','分享接站说明',true))+row(btn('station','到达站指引'),btn('late','登记正晚点'));
     input('place').placeholder='如出站大厅服务台旁';
     const message=()=>{
       const {eta,late,plan}=reliable17.info(t),place=input('place').value.trim(),exit=input('exit').valueAsNumber;
       if(!place||!finite(eta)||!min(exit,0,360))return '';
       return ['接站 · '+displayStation(t.to)+'　'+t.train,'计划到达 '+stamp(plan),late?'手动登记晚点 '+late+' 分钟，预计 '+short(eta)+' 到站。':'', '预计 '+stamp(eta+exit*M)+' 在'+place+'会合。','北京时间，具体出口及到站时刻以车站公告为准。'].filter(Boolean).join('\n');
     };
     function update(){q('[data-preview]').textContent=message()||'请核对乘车卡到站时间并填写会合点与步行分钟数。';}
     async function send(share){
       const s=message();
       if(!s||s!==q('[data-preview]').textContent){update();return note('请先核对最新说明。');}
       if(!active().includes(t))return note('行程已变化，请重新打开。');
       try{
         checkBackupPrivacy(s);
         if(share&&window.RailAndroid?.shareCard)RailAndroid.shareCard(s);
         else if(share&&navigator.share)await navigator.share({text:s});
         else await copyShareText(s,d);
       }catch(e){if(e.name!=='AbortError')note('未能分享，请移除敏感信息或手动复制。');}
     }
     area.oninput=update;update();
     Object.assign(actions,{send:()=>send(true),copy:()=>send(false),station:()=>openInside08(t.to),late:()=>openDelay15(t.id)});
     return watch(d,update,60000);
   });
 }
 function wait(id){
   const d=toolDialog08('候补分析','<section class="mod12 r17 t18"><div class="r17body"></div></section>','wait18');
   const q=s=>d.querySelector(s),body=q('.r17body');
   function update(){
     const rows=purchase14.read(),pending=rows.filter(r=>!r.state);
     const t=choose(id),key=r=>epoch(r.end,r.time),now=Date.now();
     const related=r=>t&&r.day===t.day&&stationName(r.from)===stationName(t.from)&&stationName(r.to)===stationName(t.to);
     pending.sort((a,b)=>Number(related(b))-Number(related(a))||key(a)-key(b));
     const valid=pending.filter(r=>key(r)>now);
     body.innerHTML=hero('本机记录 · '+rows.length+' 条',valid.length+' 条待兑现','已到期未确认 '+(pending.length-valid.length)+' 条 · 手动确认兑现 '+rows.filter(r=>r.state===1).length+' 条')+
       hint('优先显示所选行程同日同区间的记录。只分析截止时间、备用票和冲突，实际兑现结果请查 12306。')+
       row(btn('manage','管理候补',true),btn('official','去 12306 ↗'))+
       (pending.length?pending.map(r=>{
         const b=purchase14.linked(r),diff=Math.floor((key(r)-now)/M),remain=Math.floor((epoch(r.day,r.dep)-key(r))/M);
         const duplicates=valid.filter(v=>v.id!==r.id&&v.day===r.day&&v.from===r.from&&v.to===r.to).length;
         const backup=b?reliable17.info(b).depart:NaN;
         return tile('<b>'+text([r.day,r.train,r.from+' → '+r.to].join('　'))+'</b>'+
           item('截止',short(key(r)))+item('剩余',key(r)<=now?'已截止，请确认结果':serviceDuration(diff))+
           item('截止至发车',remain+' 分钟')+item('备用票',b?b.train:'尚未关联')+
           (finite(backup)?item('截止至备用票发车',backup<=key(r)?'有冲突 · 发车不晚于截止':serviceDuration((backup-key(r))/M)):'')+
           (duplicates&&key(r)>now?hint('同日同区间另有 '+duplicates+' 条有效候补，注意核对。'):'')+
           btn('cost'+r.id,'比较备用票与退票费'));
       }).join(''):tile('<b>暂无待核对的候补</b>'+hint('在 12306 提交候补后，记录截止时间和关联的备用票。')));
   }
   body.onclick=e=>{
     const k=e.target.closest('button')?.dataset.go;
     if(k==='manage')openBuy14(id);
     if(k==='official')booking();
     if(k?.startsWith('cost'))openWait15('w'+k.slice(4));
   };
   update();const stop=watch(d,update,60000);d.addEventListener('close',stop,{once:true});
 }
 return {open,transfer:(a,b)=>reliable17.steps(a,b),luggage,offline,battery,seat,meet,wait,mount,trial,margin,split,extra,prune,metroLegs,metroVerify};
})();
