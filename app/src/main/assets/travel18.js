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
   if(typeof transfer14==='object')transfer14.prune(rows);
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
 // Trial passes the scheduled arrival as "now". A confirmed alighting
 // timestamp supersedes ETA. Elapsed time alone never confirms gate arrival.
 function margin(plan,dep,delay,reserve,now=Date.now(),options={}){
   if(![plan,dep,now].every(finite)||dep<=plan||!min(delay)||(!options.missing&&!min(reserve,1)))return null;
   const {detail:x,progress:p={}}=options,marks=p.marks||[];
   const eta=plan+delay*M,at=x?.at,started=!!(marks.length||p.step),gate=marks.length===3;
   const deadline=options.missing?null:x?at-x.walk*M:dep-reserve*M;
   const result={eta,deadline,at,started,gate,done:!!p.done,slack:null,left:null,ready:null};
   if(result.done||options.missing||started&&!x)return result;
   let base=Math.max(now,eta);
   if(started){
     const rest=p.rest;
     const finish=rest?rest.at+rest.minutes*M:marks[0]+x.walk*M;
     if(!gate&&(!finite(finish)||finish<=now)){
       result.expired=true;
       if(now>=at)result.slack=Math.floor((at-now)/M);
       return result;
     }
     base=gate?now:finish;
     result.left=gate?0:Math.ceil((finish-now)/M);
     result.ready=base+x.cut*M;
   }else{
     result.left=x?.walk??null;
     result.ready=base+reserve*M;
   }
   result.slack=Math.floor((dep-result.ready)/M);
   return result;
 }
 function savedDetail(a,b){
   const pair=reliable17.savedPair(a,b);
   const detail=pair&&split(reliable17.info(b).depart,pair.gate,pair.walk);
   return detail&&detail.minutes===pair.minutes?detail:null;
 }
 function live(a,b,gap=transferSummary(a,b)){
   const inf=reliable17.info(a),depart=reliable17.info(b).depart;
   return margin(inf.plan,depart,inf.late,gap.reserve,Date.now(),{
     detail:savedDetail(a,b),progress:transfer14.progress(a,b),missing:gap.missingTravel
   });
 }
 const level=n=>n<0?'预留不足':n===0?'已无余量':'换乘余量';
 function summary(m,gap){
   if(m?.done)return '已通过检票，请核对站台';
   if(gap.missingTravel)return '请补齐跨站交通与到闸用时';
   if(!m)return '请核对到发日期与时刻';
   if(m.expired&&!finite(m.slack))return '请更新剩余到闸时间';
   if(!finite(m.slack))return '请核实停检时刻和剩余路程';
   const heading=finite(m.at)&&Date.now()>=m.at?(Date.now()===m.at?'已到停检':'已过停检'):level(m.slack);
   return heading+' '+m.slack+' 分钟'+(finite(m.at)?' · 停检 '+short(m.at):' · 按总预留估算，停检待核实');
 }
 function source(inf){
   return inf.mark?'手动登记 · '+['12306 正晚点','车站公告','列车工作人员'][inf.mark.source]:
     inf.stale?'记录已过期，按计划':'按计划';
 }
 function trial(d,t){
   const q=s=>d.querySelector(s),body=q('.r17body');
   const card=t?daybookDefaults(t):{},day=card.arrDay||offsetDate(0);
   const input=k=>q('[name="'+k+'"]');
   body.classList.add('t18');
   body.innerHTML='<div data-result aria-live="polite"></div>'+
     tile('<b>手动试算 · 北京时间</b>'+
      row(field('arrDay','前车到达日',day,'date'),field('arr','计划到达',card.arr||'','time'))+
      row(field('depDay','后车发车日',day,'date'),field('dep','计划发车','','time'))+
      row(field('walk','到闸总用时（分）','', 'number',1),field('gate','核实停检时刻','','time'))+
      hint('用时应含行李、步行、跨站交通和安检。停检按本次车站通知单独填写，跨午夜会标出停检日期。')+
      field('late','累计晚点（分）',t?reliable17.info(t).late:0)+
      '<div class="t18chips">'+[0,5,10,20].map(v=>'<button data-try="'+v+'">'+(v?v+' 分':'准点')+'</button>').join('')+'</div>'+
      row(btn('example','载入示例'),btn('add','添加车票',true)))+
      hint('试算以预计到达为起点，不扣当前已过去的时间，不会改动乘车卡。实际停检与通道开放以车站为准。');
   let example=false;
   function update(){
     const arr=epoch(input('arrDay').value,input('arr').value),dep=epoch(input('depDay').value,input('dep').value);
     const x=split(dep,input('gate').value,input('walk').valueAsNumber);
     const late=input('late').valueAsNumber,m=x&&margin(arr,dep,late,x.minutes,arr);
     const conflict=finite(arr)&&finite(dep)&&dep<=arr;
     const message=conflict?'后车发车必须晚于前车计划到达，请核对日期。':
       !min(late)?'累计晚点请填写 0 至 1440 的整数分钟。':
       '请填写两段日期和时刻、到闸总用时及单独核实的停检时刻。停检需在发车前 1 至 240 分钟内。';
     const title=(example?'示例':'手动试算')+' · '+(m?level(m.slack):'核对输入');
     q('[data-result]').innerHTML=!m?hero(title,conflict?'日期冲突':'待补信息',message):
       '<article class="r17head t18hero"><small>'+title+' · 北京时间</small><strong data-warn="'+(m.slack<=0)+'">'+m.slack+' 分钟</strong>'+
       item('预计到达',stamp(m.eta))+item('最迟开始换乘',stamp(m.deadline))+item('停止检票',stamp(x.at))+
       hint('累计晚点 '+late+' 分 · 到闸 '+x.walk+' 分 · 提前停检 '+x.cut+' 分。'+
         (example?'仅作演示。':'按表单输入估算。')+(m.slack<=0?'请核对现场安排或备用车次。':''))+'</article>';
   }
   body.oninput=e=>{if(e.target.name!=='late')example=false;update();};
   body.onclick=e=>{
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
   const known=savedDetail(a,b),progress=transfer14.progress(a,b);
   const arrival=daybookDefaults(a),nextCard=daybookDefaults(b);
   const shell=q('.r17body'),bar=q('.r17head'),legacy=q('.tile12');
   shell.classList.add('t18');
   const large=pref09('tc-stepview18','large')!=='steps';
   bar.outerHTML='<div class="t18tabs"><button data-large>大字倒计时</button><button data-guide>分步引导</button></div>'+
    '<article class="r17head t18hero"><small>'+text(gap.stations+' · '+gap.kind+' · '+b.train)+'</small><b data-title></b><strong data-room></strong><small data-limit></small>'+
    '<div class="t18clocks"><div data-stop><span>距停检</span><b></b></div><div><span>距发车</span><b data-counter></b></div></div><small data-note></small></article>';
   const guide=q('.r17steps');
   if(step)guide.append(q('[data-act=back]'));
   q('.t18hero').after(guide);
   if(step&&step<total-1){
     guide.insertAdjacentHTML('beforebegin','<div class="t18adjust">'+field('left18','剩余到闸用时（分）','','number',1)+
       '<button data-adjust>校正剩余时间</button><small role="status"></small></div>');
     q('[data-adjust]').onclick=()=>{
       if(!transfer14.adjust(a,b,input('left18').valueAsNumber,d)){
         q('.t18adjust small').textContent='请填 1 至 1440 的整数分钟，并确认本机可保存。';return;
       }
       redraw();
     };
   }
   legacy.outerHTML='<article class="tile12">'+
     '<div class="t18tabs"><button data-whole>总预留</button><button data-split>已知停检时刻</button></div>'+
     '<div data-total>'+field('reserve','换乘总预留 · 含停检（分）',gap.missingTravel?'':gap.reserve,'number',1)+
       hint(same?'个人偏好 '+copilot16.reserve(true)+' 分钟'+(extra()?'，含行李余量 '+extra()+' 分钟':'')+'。总预留不推算停检时刻。':'跨站需自行填写出站、交通、进站安检、步行及停检合计时间。')+'</div>'+
     '<div data-detail>'+row(field('walk',same?'到闸口用时（分）':'跨站至闸口（分）',known?known.walk:'','number',1),field('gate','停止检票时刻',known?known.gate:'','time'))+
     hint('到闸用时含行李、步行、跨站交通和安检。按车站公告核对停检，跨日会标明日期。')+'</div>'+
     '<div data-math></div>'+row('<button class="primary" data-act="save">保存本次预留</button>','<button data-act="reset">恢复偏好</button>')+
     '<div data-message role="status"></div></article>';
   // An at-a-glance trial shows preset delays beside the live margin.
   q('.t18hero').insertAdjacentHTML('afterend','<div class="t18chips" data-quick>'+[0,5,10,20].map(v=>'<button data-late="'+v+'">'+(v?'晚 '+v+' 分':'准点')+'</button>').join('')+'</div>');
   q('[data-message]').closest('article').insertAdjacentHTML('afterend',tile(
      field('delay18','试算累计晚点（分）',reliable17.info(a).late)+
      hint('试算累计晚点不修改车票。开始换乘后按实际确认的进度估算。')+row(btn('revert','结束试算'),btn('report','登记实际晚点'))+btn('manual','另做手动试算')));
   q('[data-go=manual]').onclick=()=>trial(toolDialog08('手动换乘试算','<section class="mod12 r17"><div class="r17body"></div></section>','trial18'),a);
   let advanced=!!known||gap.missingTravel,sim=false,preview=false;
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
     if(transfer14.outdated(progress)){
       redraw();q('[data-message]').textContent='换乘记录已过期或系统时间已变化，请重新核对进度。';return;
     }
     const {x,r}=values(),inf=reliable17.info(a),now=Date.now();
     if(!sim)input('delay18').value=inf.late;
     const delay=input('delay18').valueAsNumber,room=q('[data-room]');
     const missing=!same&&!min(r,1),done=step===total;
     const m=margin(inf.plan,depart,delay,r,now,{detail:x,progress,missing});
     q('[data-math]').textContent=advanced?(x?'至闸口 '+x.walk+' 分 + 提前停检 '+x.cut+' 分 = 共 '+x.minutes+' 分':'填入到闸用时和发车前 1 至 240 分钟内的停检时刻。'):'';
     q('[data-counter]').textContent=!finite(depart)?'待补':depart<=now?'已过计划发车':desk14.remain(depart);
     q('[data-stop]').hidden=!x||done;
     if(x)q('[data-stop] b').textContent=now>x.at?'已过停检':desk14.remain(x.at);
     const title=done?'步骤已确认':!m?'请核对输入':missing?'待补跨站交通':
       x&&now>=x.at?(now===x.at?'已到停检 · 已无余量':'已过停检 · 预留不足'):
       !finite(m.slack)?'换乘进行中':(m.gate?'已到检票口 · ':m.started?'途中 · ':'')+level(m.slack);
     q('[data-title]').textContent=(sim&&!step?'试算 · ':'')+title;
     room.textContent=done?'核对站台':!m?'待补信息':missing?'待补用时':finite(m.slack)?m.slack+' 分钟':x?'核对剩余路程':'核对停检';
     room.dataset.warn=String(!done&&(!finite(m?.slack)||m.slack<5));
     q('[data-limit]').textContent='发车 '+short(depart)+(done?'':x?' · 停检 '+short(x.at):' · 停检待核实');
     const basis=sim?'试算晚点 '+delay+' 分':source(inf)+(inf.mark?' · 晚点 '+delay+' 分':'');
     const lines=['北京时间 · 前车'+(arrival.arrVerified?'时刻表':'乘车卡手填')+' / 后车'+(nextCard.verified?'时刻表':'乘车卡手填')];
     if(done)lines.unshift('已确认通过检票，请听广播核对站台。');
     else if(!m)lines.unshift('请核对两段日期、先后顺序、累计晚点和到闸用时。');
     else{
       lines.unshift('预计到达 '+short(m.eta)+' · '+basis);
       if(missing)lines.push('请补齐跨站交通、出站、行李、进站安检及步行时间。');
       else if(!m.started)lines.unshift('最迟开始换乘 '+short(m.deadline)+(now>m.eta?' · 按当前时间重算':''));
       else if(m.gate)lines.unshift('已到检票口 · 只计算至停检的时间');
       else if(!x)lines.push('已下车，请核实停检并填写到闸用时。');
       else lines.unshift(m.expired?'原估时间已用尽，请补填剩余路程。':'剩余约 '+m.left+' 分钟 · '+(progress.rest?'按手填剩余时间':'按下车时间估算'));
       if(!missing)lines.push(x?(preview?'手填停检预览':'手填停检')+' · 以现场为准':
         (preview?'手填预览':saved?'已存总预留':'个人偏好')+' '+r+' 分 · 须另核实停检');
     }
     q('[data-note]').textContent=lines.join('\n');
   }
   mode(large);edit(advanced);
   for(const [sel,big] of [['large',true],['guide',false]])q('[data-'+sel+']').onclick=()=>{mode(big);save('tc-stepview18',big?'large':'steps');};
   q('[data-whole]').onclick=()=>{edit(false);preview=!!known;tick();};
   q('[data-split]').onclick=()=>{edit(true);preview=!known;tick();};
   for(const n of ['walk','gate','reserve','delay18'])input(n).oninput=()=>{
     if(n==='delay18')sim=true;
     else{preview=true;q('[data-message]').textContent='正在预览，保存后同步其他页面。';}
     tick();
   };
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
     if(options)q('[data-card]').onchange=e=>{
    const selected=active().find(r=>r.id===Number(e.target.value));
    if(!selected){q('[role=status]').textContent='这张乘车卡已变化，请重新打开。';return;}
    current=selected;draw();
   };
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
  if(id!=null&&!active().some(t=>t.id===Number(id?.id??id)))return msg('这张卡已结束或移除，请重新选行程。');
  dialog('steward18','智能出发管家',id,({d,q,t,area,input,actions})=>{
   const S=stewardA11,next=S.following(t,record),c=daybookDefaults(t),{depart}=reliable17.info(t);
   const cfg=pref09('tc-approach16',{})||{},old=pref09('tc-go18',{})?.[t.id];
   const saved=t.go11||(old?.key===goKey(t)?old:null);
   const approach=cfg.rows?.['0|'+rail10.normalize(t.from)]?.m;
   const toggle=(key,label,value)=>'<label class="toggle11"><input type="checkbox" name="'+key+'" '+(value?'checked':'')+'>'+text(label)+'</label>';
   const current=()=>record.find(r=>r.id===t.id&& !trips13.closed(r));
   const snapshot=()=>JSON.stringify([current(),current()&&S.following(current(),record)]);
   let expected=snapshot();
   area.classList.add('desk11');
   area.innerHTML='<div data-hero></div>'+
    tile('<b>从发车时间倒推</b>'+
     row(field('road','路上用时（分）',saved?.road??approach??''),field('entry','进站预留（分）',saved?.entry??cfg.buffer??'', 'number',1))+
     field('bag','另加行李预留（分）',saved?.bag??extra(),'number',0,60)+
     hint('进站含安检、步行和候车。已计入行李时间请填 0。预填来自本机，请核对后保存。')+
     '<div data-plan></div>'+toggle('leaveOn','按建议出门时间提醒',saved?.leave))+
    tile('<b>下一段换乘</b>'+(next?
     item(displayStation(next.from),next.train||'车次待补')+item('下一段发车',next.day+' '+(daybookDefaults(next).dep||'待补'))+
     field('ahead','距下一段发车提前（分）',saved?.ahead??15,'number',1,1440)+
     '<div data-link></div>'+toggle('linkOn','提醒准备换乘',saved?.link===S.identity(next)):
     hint('在「我的」组合两张相邻乘车卡后，可设置换乘提醒。')))+
    btn('save','确认时间并保存安排',true)+'<div data-saved role="status"></div><div data-notices></div>'+
    row(btn('alarm','提醒中心'),btn('setting','通知设置'))+
    tile('<b>出发前核对</b><div data-check></div>'+row(btn('care','随身清单'),btn('pack','行李建议')))+
    tile('<b>购票与候补</b><div data-booking></div>'+
     (trips13.status(t)==='计划行程'?row(btn('sale','记录起售'),btn('calendar','购票日历')):btn('calendar','购票日历'))+
     row(btn('manageWait','候补记录'),btn('wait','候补分析'))+btn('official','去铁路 12306 核对 ↗'))+
    row(btn('meet','接站卡预览'),btn('transfer',next?'换乘引导':'换乘试算'))+
    '<details><summary>车站与途中服务</summary>'+row(btn('gate','车站入口'),btn('risk','行程体检'))+
    row(btn('bags','大件行李'),btn('offline','弱网乘车卡'))+row(btn('battery','旅途续航'),btn('seat','座位舒适度'))+btn('metro','末班地铁')+'</details>';
   const note=s=>q('[data-saved]').textContent=s;
   const data=()=>({key:S.identity(t),road:input('road').valueAsNumber,entry:input('entry').valueAsNumber,
    bag:input('bag').valueAsNumber,leave:input('leaveOn').checked,
    link:next&&input('linkOn').checked?S.identity(next):'',ahead:next&&input('linkOn').checked?input('ahead').valueAsNumber:15});
   function update(){
    if(!d.open)return;
    const self=current(),stale=!self||expected!==snapshot();
    if(stale){
     note('乘车卡或联程已变化，请重新打开出发管家。');
     q('[data-go=save]').disabled=true;return;
    }
    const v=data(),entry=depart-M*(v.entry+v.bag),leave=entry-M*v.road;
    const ready=!!S.local(t,{...v,ahead:15})&&finite(depart);
    const left=Math.floor((leave-Date.now())/M);
    q('[data-hero]').innerHTML=hero('建议出门 · '+displayStation(t.from)+' · '+(t.train||'待选车次'),ready?short(leave):'待补时间',
     !finite(depart)?'请先在乘车卡补齐发车时刻':!ready?'确认路程和进站用时后计算':Date.now()>=depart?'已过计划发车':left<0?'已过建议出门时间，请核对交通':'北京时间 · 还有 '+serviceDuration(left));
    q('[data-plan]').innerHTML=(ready?item('最迟抵达站区',short(entry)):'')+item('计划发车',t.day+' '+(c.dep||'待补'));
    if(next){
     const x=S.connection(t,next,input('ahead').valueAsNumber);
     q('[data-link]').innerHTML=x.reason?hint(x.reason):item(x.gap.kind,x.gap.interval)+
      hint(summary(live(t,next,x.gap),x.gap))+item('提醒时间',S.when(x.row))+
      hint((x.early?'提醒在计划到站前。':'')+'按下一段发车时间倒推，不代表能赶上。');
    }
    const labels={approx:'系统节电可能延迟',exact:'系统已安排',blocked:'通知未开启',sent:'已发出',late:'提醒时刻已过',error:'调度失败，请重试'};
    const alarms=S.rows(record).filter(r=>r.id==='d'+t.id||r.id==='t'+t.id);
    q('[data-notices]').innerHTML=alarms.map(r=>item((r.id[0]==='d'?'出门':'换乘')+' · 已保存',S.when(r))+
      hint(reminderBridge()?labels[reminderStatuses[r.id]]||'系统尚未确认':'仅本机记录，系统通知需安卓应用')).join('')+
      hint('北京时间 · 仅按计划提醒。取消勾选并保存即可撤销，固定发车提醒在提醒中心管理。');
    q('[data-check]').innerHTML=item('检票口',c.gate||'以站内屏幕为准')+item('行李',careSummary09(t))+item('网络',online()?'系统报告联网':'离线 · 使用已存资料');
    const {sale,waits}=purchase14.forTrip(self);
    const states=['候补中','已兑现','已取消','未兑现'];
    q('[data-booking]').innerHTML=item('手填起售',sale?sale.day+' '+sale.dep:'未记录，不推算')+
     (sale?hint(trips13.checkText(sale))+hint(sale.lead?'提醒 · '+S.when(sale):'仅记录日期与时间'):'')+
     (waits.length?waits.map(w=>{
      const state=w.stale?'关联已变化 · 请复核':!w.state&&epoch(w.end,w.time)<=Date.now()?'已截止 · 待核对':states[w.state];
      const cmd='decision'+w.id;
      actions[cmd]=()=>openWait15('w'+w.id);
      return item(w.train,state)+item('手填截止',w.end+' '+w.time)+hint((w.state?'结果':'候补登记')+' · '+trips13.checkText(w))+
        (w.lead&&!w.stale&&!w.state?hint('提醒 · '+S.when({day:w.end,dep:w.time,lead:w.lead})):'')+hint('备选 · '+w.decision)+
        (!w.stale&&!w.state?btn(cmd,'比较备用票与退改费用'):'');
     }).join(''):hint('本卡还没有关联的候补记录。'))+hint('核实标记由本人填写，办理和结果以 12306 为准。');
   }
   area.oninput=()=>{note('尚未保存 · 请核对下方安排');update();};
   Object.assign(actions,{save:()=>{
    const v=data(),x=S.connection(t,next,v.ahead);
    if(!current()||expected!==snapshot())return note('记录已变化，请重新打开。');
    if(v.link&&!x.row)return note(x.reason);
    const blank=!input('road').value&&!input('entry').value;
    if(!v.leave&&blank&&(v.link||current().go11?.link)){
     v.road=null;v.entry=null;v.bag=0;
    }
    if(!S.local(t,v)||!finite(depart))return note('请填写发车、路上和进站时间，进站至少 1 分钟，预留合计不超过 2880 分钟。');
    const candidate={...current(),go11:v};
    if(v.road===null&&!v.link)delete candidate.go11;
    const nextRows=record.map(r=>r.id===t.id?candidate:r);
    if(!S.confirmChanges(nextRows))return note('已取消修改，原安排保留。');
    if(!persist(nextRows,{reviewed:true}))return note('未保存，请检查本机存储。');
    expected=snapshot();
    q('[data-go=save]').disabled=false;
    note('已保存本次安排。修改全局偏好不会改变已确认的分钟数。');
    const bridge=reminderBridge();
    if((v.leave||v.link)&&bridge&&!bridge.remindersAllowed())bridge.requestReminderPermission();
    update();
   },setting:()=>reminderBridge()?RailAndroid.openReminderSettings():note('请在安卓应用的系统通知设置中管理。'),
    sale:()=>trips13.sale(t.id),calendar:()=>openBuy14(t.id),manageWait:()=>openBuy14(t.id,null,'wait'),official:booking,
    pack:()=>openPack16(t.id),alarm:()=>openAlerts16(t.id),gate:()=>openInside08(t.from),care:()=>openCare09(t.id,'pack'),risk:()=>reliable17.open(t.id),
    bags:luggage,transfer:()=>reliable17.steps(t.id,next?.id),offline:()=>offline(t.id),battery:()=>battery(t.id),seat:()=>seat(t.id),meet:()=>meet(t.id),wait:()=>wait(t.id),metro:()=>openCare09(t.id,'metro')});
   update();
   const events=['railalarm11','care09change'];
   events.forEach(k=>window.addEventListener(k,update));
   const stop=watch(d,update);
   return ()=>{stop();events.forEach(k=>window.removeEventListener(k,update));area.oninput=null;};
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
  if(id!=null&&!active().some(t=>t.id===Number(id?.id??id)))return msg('这张卡已结束或移除，请重新选行程。');
  dialog('meet18','接站卡预览',id,({d,t,input,area,actions,note,q})=>{
   area.innerHTML='<article class="t18hero pickup11"><small>接站卡 · 分享内容预览</small><p data-preview></p></article>'+
    hint('仅分享预览文字。隐藏座位、证件、订单和定位。')+
    tile(field('place','公共会合点（选填）','','text')+field('exit','下车至会合点（分）',15,'number',0,360)+
     hint('只填简短中文公共地标，不填个人资料、住址或号码。会合点仅本次使用。'))+
    row(btn('copy','复制接站卡'),btn('send','分享接站卡',true))+row(btn('station','到达站指引'),btn('late','登记正晚点'));
   input('place').placeholder='如到达大厅服务台';
   input('place').maxLength=24;
   const initial=JSON.stringify(t);
   const message=()=>stewardA11.pickup(t,input('place').value.trim(),input('exit').valueAsNumber);
   function update(){
    q('[data-preview]').textContent=message()||'请核对到站时间、车次和站名。地标只填中文，不含个人信息。';
   }
   async function send(share){
    const s=message();
    if(!s||s!==q('[data-preview]').textContent){update();return note('请先核对最新说明。');}
    if(!railStorageReady('trips')||!active().some(v=>JSON.stringify(v)===initial))return note('行程已变化，请重新打开。');
    try{
     checkBackupPrivacy(s);
     const canShare=share&&(window.RailAndroid?.shareCard||navigator.share);
     if(!window.confirm((canShare?'确认通过系统分享这张接站卡？':'确认复制以下接站卡？')+'\n\n'+s))return;
     if(message()!==s||!railStorageReady('trips')){update();return note('信息已变化，请重新核对。');}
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
     if(k==='manage')openBuy14(id,null,'wait');
     if(k==='official')booking();
     if(k?.startsWith('cost'))openWait15('w'+k.slice(4));
   };
   update();const stop=watch(d,update,60000);d.addEventListener('close',stop,{once:true});
 }
 return {open,transfer:(a,b)=>reliable17.steps(a,b),luggage,offline,battery,seat,meet,wait,mount,trial,margin,split,savedDetail,live,summary,source,extra,prune,metroLegs,metroVerify};
})();
