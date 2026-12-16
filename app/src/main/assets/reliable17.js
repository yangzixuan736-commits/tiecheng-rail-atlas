// Manual arrival observations never overwrite published times, departure alarms or the next ticket.
const reliable17=(()=>{
 const minute=60000,lifetime=180*minute,historyKey='tc-punctual15',pairs='tc-pairs17';
 const stamp=ms=>Number.isFinite(ms)?new Date(ms+28800000).toISOString().slice(0,16).replace('T',' '):'';
 const epoch=(day,time)=>connectionMinute(day,time)===null?NaN:Date.parse(day+'T'+time+':00+08:00');
 const active=t=>t&&!trips13.closed(t);
 const trips=()=>record.filter(active).sort((a,b)=>a.day.localeCompare(b.day));
 const identity=(t,c=daybookDefaults(t))=>JSON.stringify([t.id,t.day,t.train,t.from,t.to,c.dep,c.arrDay,c.arr]);
 const rows=()=>{const r=pref09(historyKey,[]);return Array.isArray(r)?r:[];};
 const match=(t,c)=>rows().find(r=>r?.key===identity(t,c)&&Number.isSafeInteger(r.at)&&r.at<=Date.now()&&Number.isInteger(r.delay)&&r.delay>=0&&r.delay<=1440&&[0,1,2].includes(r.source));
 function info(t,c=daybookDefaults(t)){
   const raw=match(t,c),plan=epoch(c.arrDay,c.arr),depart=epoch(t.day,c.dep);
   const stale=!!raw&&raw.at+lifetime<=Date.now();
   const mark=raw&&!stale&&active(t)&&Number.isFinite(plan)?raw:null;
   const late=mark?.delay||0,eta=plan+late*minute;
   return {plan,depart,eta,mark,stale,late,expires:mark?mark.at+lifetime:0,day:stamp(eta).slice(0,10),time:stamp(eta).slice(11)};
 }
 // A per-connection override is bound to both exact legs, so rebooking cannot reuse it.
 const pairKey=(a,b)=>JSON.stringify([identity(a),identity(b)]);
 function settings(){
   const v=pref09(pairs,[]);
   return Array.isArray(v)?v.filter(x=>typeof x?.key==='string'&&Number.isSafeInteger(x.minutes)&&x.minutes>=1&&x.minutes<=1440):[];
 }
 function reserve(same,a,b){
   const key=a&&b?pairKey(a,b):'';
   return (key&&settings().find(x=>x.key===key)?.minutes)||copilot16.reserve(same);
 }
 function savedPair(a,b){return settings().find(x=>x.key===pairKey(a,b));}
 function setReserve(a,b,minutes,detail){
   if(minutes!==null&&(!Number.isInteger(minutes)||minutes<1||minutes>1440))return false;
   const key=pairKey(a,b),list=settings().filter(x=>x.key!==key);
   if(minutes!==null)list.unshift(detail?{key,minutes,gate:detail.gate,walk:detail.walk}:{key,minutes});
   try{localStorage.setItem(pairs,JSON.stringify(checkBackupPrivacy(list.slice(0,80))));}
   catch{return false;}
   window.dispatchEvent(new Event('reserve17'));
   return true;
 }
 function notifyUI(){
   if(typeof nova17==='object')for(const t of record){
     const strip=document.querySelector('#trip-card-'+Number(t.id)+' .strip17');
     if(!strip)continue;
     const mark=strip.nextElementSibling;
     if(mark?.classList.contains('eta17'))mark.remove();
     const {late,stale,day,time}=info(t);
     if(late||stale)strip.insertAdjacentHTML('afterend','<p class="eta17">'+(stale?'晚点记录已过期，请重新核对':'登记晚点 '+late+' 分钟 · 预计 '+day.slice(5)+' '+time+' 到')+'</p>');
   }
   const panel=document.getElementById('connections');
   if(panel)panel.outerHTML=connectionsPanel();
 }
 window.addEventListener('reserve17',notifyUI);
 function lateRow(t,preview=false){
   const {mark,expires,eta,day,time,depart,late}=info(t);
   const target=eta-15*minute;
   if(!late||!Number.isFinite(depart)||!preview&&!mark.adjusted||target>=expires||target<depart||target<=Date.now()&&preview||seatNext16(t))return null;
   return {id:'l'+t.id,dep:time,day,lead:15,train:t.train||'',from:t.to,expires};
 }
 function reminderPreview(t){
   const {late,stale,mark,eta,expires}=info(t);
   if(stale)return '<p>这条核对记录已超过 3 小时，已恢复计划时间。请重新核实。</p>';
   if(!late)return '';
   const base=arrivalRow08(t),proposed=lateRow(t,true),at=stamp(eta-15*minute).slice(5);
   const before=base?'原提醒 '+stamp(epoch(base.day,base.dep)-base.lead*minute).slice(5)+' 保留':'原到站提醒未设置';
   const state=reminderStatuses['l'+t.id];
   const help=seatNext16(t)?'同车分段请听广播核对换座，保留原提醒。':
    eta-15*minute>=expires?'预计提醒超出核对有效期，请临近到站时再核对。':
    eta-15*minute<=Date.now()?'可追加的提醒时间已过。':'请补齐发车时间或核对此段是否少于 15 分钟。';
   const note=mark.adjusted?({exact:'已安排',approx:'已安排，省电模式可能延迟',blocked:'通知未开启，请检查系统设置',sent:'已发送',late:'已过期',error:'安排失败'}[state]||'安卓尚未确认'):!proposed?help:!reminderBridge()?'安卓安装版可追加到站提醒。':'仅追加一次，下一段仍按原计划发车。';
   return '<div class="r17notice"><b>'+before+'</b><p>按预计到达提前 15 分钟 · '+at+'</p><small>'+note+'</small>'+
     (mark.adjusted?'<button data-adjust17="0">取消追加提醒</button>':proposed&&reminderBridge()?'<button data-adjust17="1">确认追加 '+at+' 提醒</button>':'')+
     (state==='blocked'?'<button onclick="RailAndroid.openReminderSettings()">通知设置</button>':'')+'</div>';
 }
 function adjust(t,enable,expected){
   const {mark}=info(t);
   if(!mark||mark.at!==expected?.at||mark.delay!==expected.delay||!trips().some(x=>identity(x)===mark.key)||enable&&(!lateRow(t,true)||!reminderBridge()))return false;
   try{
     const list=rows().map(r=>r?.key===mark.key?{...r,adjusted:enable}:r);
     localStorage.setItem(historyKey,JSON.stringify(checkBackupPrivacy(list)));
   }catch{return false;}
   window.dispatchEvent(new Event('delay16'));
   if(enable&&!reminderBridge().remindersAllowed())reminderBridge().requestReminderPermission();
   return true;
 }
 const bridge=()=>window.RailAndroid?.liveJourney17?window.RailAndroid:null;
 function currentLive(){
   try{return JSON.parse(bridge()?.liveJourney17('?')||'null');}catch{return null;}
 }
 function post(t,show){
   const c=daybookDefaults(t),{eta,depart,plan,expires,late}=info(t,c);
   if(!active(t)||!(plan>depart&&eta>Date.now()&&depart<=Date.now()+86400000))return 'bad';
   const payload={id:String(t.id),eta,depart,plan,expires,show};
   if(show){
     payload.train=t.train||'铁程';payload.to=displayStation(t.to);
     if(!late)payload.stops=ride15.leg(t,c).list.filter(x=>!x.last).slice(0,90).map(x=>({at:x.at,station:x.name}));
   }
   return bridge().liveJourney17(JSON.stringify(payload));
 }
 let expiry;
 function syncLive(all){
   clearTimeout(expiry);
   if(typeof travel18==='object')travel18.prune(record);
   const observations=rows(),buffers=settings();
   if(observations.length||buffers.length){
     const ids=new Set(record.map(t=>identity(t))),available=new Set(all.map(t=>identity(t)));
     let disarmed=false;
     const keep=observations.filter(r=>ids.has(r?.key)).map(r=>{
       if(!r.adjusted||available.has(r.key))return r;
       disarmed=true;
       return {...r,adjusted:false};
     });
     const valid=buffers.filter(x=>{try{return JSON.parse(x.key).every(k=>ids.has(k));}catch{return false;}});
     try{
       if(disarmed||keep.length!==observations.length)localStorage.setItem(historyKey,JSON.stringify(keep));
       if(valid.length!==buffers.length)localStorage.setItem(pairs,JSON.stringify(valid));
     }catch{}
     const now=Date.now(),end=keep.reduce((a,r)=>r.at<=now&&r.at+lifetime>now?Math.min(a,r.at+lifetime):a,Infinity);
     if(Number.isFinite(end))expiry=setTimeout(()=>window.dispatchEvent(new Event('delay16')),end-now+50);
   }
   const card=currentLive();if(!card)return;
   const t=all.find(t=>String(t.id)===card.id&&active(t)),v=t&&info(t);
   if(!t||v.depart!==card.depart||v.plan!==card.plan||v.eta<=Date.now()||card.show&&(card.to!==displayStation(t.to)||card.train!==(t.train||'铁程'))){
     bridge().liveJourney17('stop');return;
   }
   if(v.eta!==card.eta||v.expires!==card.expires)post(t,card.show);
 }
 window.addEventListener('delay16',()=>{notifyUI();refreshReminderStatus();});
 const label=t=>[t.day.slice(5),t.train||'乘车卡',t.from+' → '+t.to].join(' · ');
 const select=(list,t,k='trip')=>'<select aria-label="'+(k==='trip'?'选择乘车卡':'下一段')+'" data-'+k+'>'+list.map(x=>'<option value="'+Number(x.id)+'" '+(x.id===t?.id?'selected':'')+'>'+esc(label(x))+'</option>').join('')+'</select>';
 function panel(id,title){
   const d=toolDialog08(title,'<section class="mod12 r17"><div class="r17body"></div><small role="status"></small></section>',id);
   const q=k=>d.querySelector(k),root=q('.r17body');
   const note=s=>{q('[role=status]').textContent=s;};
   return {d,q,root,note};
 }
 const command=(action,text,on=false)=>'<button type="button" data-act="'+action+'" '+(on?'class="primary"':'')+'>'+esc(text)+'</button>';
 const pair=(a,b)=>'<div class="r17pair">'+a+b+'</div>';
 const chosen=(all,v)=>{
   const id=Number(v?.id??v)||currentJourneys().selected?.t.id;
   return all.find(t=>t.id===id)||all.find(t=>t.day>=offsetDate(0))||all[0];
 };
 function empty(root){
   root.innerHTML='<article class="tile12"><h3>先添加乘车卡</h3><p>导入车票或保存查询到的行程后，这里会根据出发日期和乘车区段进行核对。</p><button onclick="openBatch16()">批量导入车票</button></article>';
 }
 function live(v){
   const {d,root,q,note}=panel('live17','锁屏行程');
   const all=trips();let t=chosen(all,v??currentLive()?.id);
   if(!t){empty(root);return;}
   function draw(){
     const card=currentLive(),{plan,depart,eta,late}=info(t),eligible=plan>depart&&eta>Date.now()&&depart<=Date.now()+86400000;
     const on=card?.id===String(t.id);
     root.innerHTML=select(all,t)+'<article class="r17head"><small>'+esc(t.train||'铁程')+'　/　'+(on?'正在显示':'锁屏预览')+'</small><h3>'+esc(displayStation(t.to))+'</h3><strong data-counter></strong><small>'+esc(stamp(eta).slice(5))+(late?' 手动预计到达':' 计划到达')+'</small></article>'+
       '<article class="tile12"><label class="r17check"><input type="checkbox" '+(on&&card.show?'checked':'')+'>在锁屏公开车次和车站</label><small>默认只显示时间与进度。公开后，旁人也能看到车次、到达站及有时刻资料的下一站。通知不含车厢、座位或位置。</small></article>'+
       (pref09('tc-widget09',{}).lock?'<p>开启后将关闭旧版锁屏，保留桌面卡。</p>':'')+
       (bridge()&&eligible?command('enable',on?'更新锁屏显示':card?'替换当前锁屏行程':'开启锁屏倒计时',true):'<p>'+(bridge()?'请补全时刻，并在发车前 24 小时内或乘车途中开启。':'仅安卓安装版可开启。')+'</p>')+
       (card?command('stop','结束当前锁屏行程'):'')+
       '<small>按北京时间倒计时，依据计划或有效的手动核对记录。系统省电和锁屏设置可能影响进度刷新或隐藏通知。到达或取消后自动结束。</small>'+pair(command('alarm','到站提醒'),command('system','通知检测'));
     q('[data-trip]').onchange=e=>{t=chosen(all,e.target.value);note('');draw();};
     tick();
   }
   function tick(){
     const {eta}=info(t);
     q('[data-counter]').textContent=Number.isFinite(eta)?eta>Date.now()?desk14.remain(eta):'已过预计时间':'时间待补';
   }
   root.onclick=e=>{
     const k=e.target.closest('button')?.dataset.act;
     if(k==='alarm')openAlerts16(t.id);
     if(k==='system')journey12.health();
     if(k==='stop'){bridge().liveJourney17('stop');draw();note('已结束锁屏显示。');}
     if(k==='enable'){
       if(!trips().some(x=>identity(x)===identity(t)))return note('行程已经变化，请重新打开。');
       if(!bridge().remindersAllowed()){bridge().requestReminderPermission();return note('请先允许通知，再点一次开启。');}
       const pin=pref09('tc-widget09',{});
       if(pin.lock){
         try{localStorage.setItem('tc-widget09',JSON.stringify({...pin,lock:false}));}
         catch{return note('请先关闭桌面组件中的旧版锁屏。');}
         if(!syncWidget09(record))return note('旧版锁屏未确认关闭，请在桌面组件中检查。');
         const old=document.querySelector('#widget09 [name=lock]');if(old)old.checked=false;
       }
       const s=post(t,q('input').checked);draw();
       note(s==='on'?'已提交系统通知，请在通知栏核对。':s==='blocked'?'请开启系统通知中的行程倒计时频道。':'开启失败，请核实日期和时刻。');
     }
   };
   draw();const timer=setInterval(()=>{if(!d.open||!d.isConnected)clearInterval(timer);else if(!document.hidden)tick();},1000);
   d.addEventListener('close',()=>clearInterval(timer),{once:true});
 }
 function steps(v,n){
   const {d,q,root,note}=panel('steps17','换乘引导');
   const all=trips();let a=chosen(all,v);
   if(all.length<2&&typeof travel18==='object'){travel18.trial(d,a);return;}
   if(!a){empty(root);return;}
   if(all.length<2){root.innerHTML='<p>先保存下一段车票，才能比较换乘时间。</p><button onclick="openBatch16()">添加车票</button><button onclick="openCare09('+Number(a.id)+')">手动试算</button>';return;}
   const link=t=>relatedRebookLegs(all,t).next;
   if(!link(a)){
     const prev=relatedRebookLegs(all,a).previous;
     if(prev&&!n)a=prev;
     else if(!v)a=all.find(link)||a;
   }
   let b=all.find(t=>t!==a&&t.id===Number(n?.id??n))||link(a)||all.find(t=>t!==a),gap,calls,step,sync;
   function tick(){
     if(sync){sync();return;}
     const target=epoch(b.day,daybookDefaults(b).dep),{eta}=info(a);
     const mins=Math.floor((target-Math.max(Date.now(),eta))/minute);
     const rest=mins-reserve(gap.kind==='同站换乘',a,b);
     const gate=step===calls.length;
     q('[data-counter]').textContent=!Number.isFinite(target)?'时刻待补':target<=Date.now()?'已过计划时间':desk14.remain(target);
     const s=q('[data-room]');
     s.textContent=gate?'步骤已确认，请听广播核对。':gap.sameSeatLeg?'同车分段请确认是否需要换座。':
       !Number.isFinite(mins)?'请补齐两段时刻':(gap.kind==='同站换乘'||gap.kind==='同城跨站换乘'?'':'两站交通需另核对 · ')+
       (step?'已开始换乘，请核对实际停检时间':rest<0?'预留不足 '+(-rest)+' 分钟':'预计余量 '+rest+' 分钟');
     s.dataset.warn=String(!gate&&!gap.sameSeatLeg&&rest<5);
   }
   function draw(){
     gap=transferSummary(a,b);
     const same=gap.kind==='同站换乘',base=copilot16.reserve(same),custom=reserve(same,a,b);
     calls=gap.sameSeatLeg?['核对两段确属同一列车','查看后段车厢与座位','按车票换座或留在原座']:same?
       ['下车并带齐行李','确认便捷换乘通道开放','抵达候车区','核实检票口与停检时间','通过检票，核对站台']:
       ['在 '+displayStation(a.to)+' 下车','出站并确认接驳方向','抵达 '+displayStation(b.from),'完成进站和安检','核实检票口与停检时间','通过检票，核对站台'];
     try{step=+sessionStorage.getItem('r17.'+pairKey(a,b));}catch{step=0;}
     if(!Number.isInteger(step)||step<0||step>calls.length)step=0;
     root.innerHTML=select(all,a)+select(all.filter(t=>t!==a),b,'next')+
       '<article class="r17head"><small>'+esc(gap.kind+' · 距 '+b.train+' 计划发车')+'</small><strong data-counter></strong><b data-room></b><small>'+esc(gap.stations+' · '+gap.interval)+'</small></article>'+
       (gap.sameSeatLeg?'':'<article class="tile12"><label>本次换乘预留（分钟）<input type="number" inputmode="numeric" min="1" max="1440" value="'+custom+'"></label><small>偏好 '+base+' 分钟，需含停检。请按站场大小、行李、同行长辈与跨站交通调整。保存后各页面共用。</small>'+
       pair(command('save','保存本次预留',true),command('reset','恢复偏好'))+'</article>')+
       '<div class="r17steps">'+calls.map((x,i)=>'<button data-step="'+i+'" aria-current="'+(i===step?'step':'false')+'" '+(i===step?'':'disabled')+'><b>'+(i<step?'✓':i+1)+'</b>'+esc(x)+'</button>').join('')+'</div>'+
       (step?command('back','撤回上一步'):'')+
       '<small>步骤由你确认。此处为通用流程，实际路线和开放情况以现场为准。</small>'+pair(command('hub','车站指引'),command('backup','备用方案'));
     q('[data-trip]').onchange=e=>{a=chosen(all,e.target.value);b=link(a)||all.find(x=>x.id!==a.id);note('');draw();};
     q('[data-next]').onchange=e=>{b=chosen(all,e.target.value);note('');draw();};
     sync=typeof travel18==='object'&&!gap.sameSeatLeg?travel18.mount(d,a,b,step,calls.length,draw):null;
     tick();
   }
   root.onclick=e=>{
     const btn=e.target.closest('button');if(!btn||btn.disabled)return;
     const k=btn.dataset.act;
     if(k==='save'||k==='reset'){
       const ok=setReserve(a,b,k==='reset'?null:q('input').valueAsNumber);
       if(ok){draw();note(k==='reset'?'已恢复个人偏好':'已同步到本次换乘的各页面。');}
       else note('请填写 1 至 1440 的整数并检查本机存储。');
     }
     if(k==='back'||Number(btn.dataset.step)===step){
       step+=k==='back'?-1:1;
       try{sessionStorage.setItem('r17.'+pairKey(a,b),String(step));}
       catch{return note('无法记录本次进度。');}
       draw();q('[aria-current="step"]')?.focus({preventScroll:true});
     }
     if(k==='hub')openInside08(b.from);
     if(k==='backup')openRescue12(b.id);
   };
   draw();const timer=setInterval(()=>{if(!d.open||!d.isConnected)clearInterval(timer);else if(!document.hidden)tick();},1000);
   d.addEventListener('close',()=>clearInterval(timer),{once:true});
 }
 const weather=new Map();
 function cacheWeather(t,warnings,count,total){
   if(!t?.id)return;
   weather.set(identity(t),{warnings,count,total,at:Date.now()});
   window.dispatchEvent(new Event('weather17'));
 }
 function risk(t){
   const c=daybookDefaults(t),{late,eta,depart,stale}=info(t,c);
   const next=relatedRebookLegs(trips(),t).next;
   const items=[];
   const add=(title,desc,action,button,warning=false)=>items.push({title,desc,action,button,warning});
   if(stale||late||eta<depart||!Number.isFinite(eta)||!Number.isFinite(depart))
     add('正晚点',stale?'核对记录已满 3 小时，恢复按计划估算。':late?'晚点 '+late+' 分钟 · 预计 '+stamp(eta).slice(5)+' 到达':'请补齐到发时刻，核对跨日日期。',late||stale?'delay':'card',late||stale?'重新核对':'乘车卡',true);
   if(next){
     const gap=transferSummary(t,next),same=gap.kind==='同站换乘',wait=reserve(same,t,next);
     const target=epoch(next.day,daybookDefaults(next).dep);
     const extra=Math.floor((target-Math.max(eta,Date.now()))/minute)-wait;
     add(gap.kind+' · '+gap.stations,gap.sameSeatLeg?'核对车次、车厢与座位。':!Number.isFinite(extra)?'缺少到发时间。':
       '下一段 '+next.train+' · 预留 '+wait+' 分钟，'+(extra<0?'差 '+(-extra)+' 分钟':'余 '+extra+' 分钟')+(same?'。':'。跨站请核实交通。'),
       'steps',gap.sameSeatLeg?'换座指引':'换乘引导',!gap.sameSeatLeg&&(!same||!Number.isFinite(extra)||extra<5));
   }
   const check=checkTrip12(t);
   add('时刻核对',check,'verify','核对时刻',!/与乘车卡一致/.test(check)||/变化|差异/.test(check));
   let h={};try{h=JSON.parse(window.RailAndroid?.health12?.()||'{}');}catch{}
   add('通知与省电',!h.sdk?'安卓安装版可检测。':!h.allowed?'通知或提醒频道关闭。':h.restricted?'系统限制后台运行。':h.save?'省电模式可能推迟提醒。':'通知权限已开启，实际送达受系统设置影响。','health','检测通知',!!h.sdk&&(!h.allowed||h.restricted||h.save));
   const metro=Care09.schedule(gateway08(t.to)),exit=20+(typeof travel18==='object'?travel18.extra():0);
   const values=metro.map(r=>{
     const at=epoch(c.arrDay,r.last)+(Number(r.after)-Number(c.arr<'04:00'))*1440*minute;
     const margin=Math.floor((at-Math.max(eta,Date.now()))/minute)-exit;
     return {r,margin};
   }).filter(x=>Number.isFinite(x.margin)).sort((a,b)=>a.margin-b.margin);
   const first=values[0];
   add('末班地铁 · '+displayStation(t.to),first?'已收录 '+values.length+' 个方向，较早一班为 '+first.r.label+' 往'+first.r.to+' '+first.r.last+'，按出站预留 '+exit+' 分钟'+(first.margin<0?'差 '+(-first.margin):'余 '+first.margin)+' 分钟。请核对所乘方向。':'缺少常规班次或到站时刻，请手动核对末班车。','metro','核对方向',!first||first.margin<5);
   const w=weather.get(identity(t)),fresh=w&&Date.now()-w.at<1800000;
   add('沿途天气',fresh?'已核对 '+w.count+' / '+w.total+' 站。'+(w.warnings.join('、')||'查询到的预报未触发风险提示。'):'点击后按需查询各站预报。','weather','查看天气',fresh&&(w.warnings.length||w.count<w.total));
   return items.sort((a,b)=>Number(!!b.warning)-Number(!!a.warning));
 }
 function pickup(t){
   const {eta,plan,late}=info(t);
   if(!Number.isFinite(eta))return msg('请先填写到达时间。');
   const text=['接站 · '+displayStation(t.to),t.train,late?'计划 '+stamp(plan)+' 到达，手动核对晚点 '+late+' 分钟，预计 '+stamp(eta)+' 到达。':'计划 '+stamp(plan)+' 到达。','按北京时间，请以车站公告为准。'].join('\n');
   const {root,note}=panel('pickup17','接站说明');
   root.innerHTML='<article class="tile12"><p style="white-space:pre-line">'+esc(text)+'</p></article>'+command('share','分享给接站人',true);
   root.querySelector('button').onclick=async()=>{
     if(info(t).eta!==eta||!trips().some(x=>identity(x)===identity(t)))return note('记录有变化，请重新生成。');
     try{
       checkBackupPrivacy(text);
       if(window.RailAndroid?.shareCard)RailAndroid.shareCard(text);
       else if(navigator.share)await navigator.share({text});
       else{await navigator.clipboard.writeText(text);note('已复制接站说明。');}
     }catch(e){if(e.name!=='AbortError')note('分享失败，请检查信息并手动复制。');}
   };
 }
 function open(v){
   const {d,q,root}=panel('risk17','行程异常监测');
   let t=chosen(trips(),v);
   function draw(){
     const all=trips();if(!all.length){empty(root);return;}
     t=chosen(all,t);const {eta,late}=info(t),items=risk(t);
     root.innerHTML=select(all,t)+'<article class="r17head"><small>'+esc(displayStation(t.to))+'　/　'+(late?'手动预计到达':'计划到达')+'</small><strong>'+esc(stamp(eta).slice(5)||'待填时刻')+'</strong><small>'+items.filter(a=>a.warning).length+' 项需核实　·　'+stamp(Date.now()).slice(11)+' 本机检查</small></article>'+
       pair(command('delay','登记晚点',true),command('share','接站说明'))+pair(command('live','锁屏行程'),command('alarm','提醒中心'))+
       '<small>仅依据乘车卡与已查询资料。天气需手动获取，实时运行请核对 12306。按北京时间估算。</small>'+
       items.map(x=>'<article class="tile12"><b data-warn="'+!!x.warning+'">'+(x.warning?'需核实 · ':'')+esc(x.title)+'</b><p>'+esc(x.desc)+'</p>'+command(x.action,x.button+' ›')+'</article>').join('')+
       pair(command('timeline','全程时间轴'),command('rescue','应急方案'));
     q('[data-trip]').onchange=e=>{t=chosen(all,e.target.value);draw();};
   }
   root.onclick=e=>{
     const k=e.target.closest('button')?.dataset.act;if(!k)return;
     ({delay:()=>openDelay15(t.id),steps:()=>steps(t),live:()=>live(t),alarm:()=>openAlerts16(t.id),metro:()=>openCare09(t.id,'metro'),timeline:()=>openTimeline15(t.id),rescue:()=>openRescue16(t.id),weather:()=>openWeather08(t),verify:()=>sky16.verify(),health:()=>journey12.health(),card:()=>openReminderCard(t.id),share:()=>pickup(t)})[k]?.();
   };
   draw();
   const events=['reserve17','delay16','weather17','schedule11change','focus'];
   const timer=setInterval(()=>{if(!d.open||!d.isConnected)clean();else if(!document.hidden&&!d.contains(document.activeElement))draw();},60000);
   function clean(){clearInterval(timer);events.forEach(k=>window.removeEventListener(k,draw));}
   events.forEach(k=>window.addEventListener(k,draw));d.addEventListener('close',clean,{once:true});
 }
 return {open,steps,live,info,lateRow,adjust,reminderPreview,reserve,setReserve,savedPair,syncLive,cacheWeather,pickup};
})();
