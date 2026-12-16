// Advice only. No ticket operations. Prices in calculations use integer fen.
// No home locations, companions, refund amounts or API credentials are persisted.
const plan15=(()=>{
 const dayMs=86400000,minute=60000,monthKey='tc-month15';
 const pad=n=>String(n).padStart(2,'0'),fmt=n=>n==null?'待核价':'¥'+(Math.round(n*100)/100);
 const cash=n=>fmt(n==null?null:n/100),fen=v=>v!=null&&v!==''&&Number.isFinite(+v)?Math.round(100*Number(v)):null;
 const local=ms=>new Date(ms+28800000).toISOString().slice(0,16).replace('T',' ');
 const shift=(d,k)=>new Date(Date.parse(d)+k*dayMs).toISOString().slice(0,10);
 const validDay=d=>typeof d==='string'&&/^20\d\d-\d\d-\d\d$/.test(d)&&isFinite(Date.parse(d))&&shift(d,0)===d;
 const validTime=v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
 const validStation=n=>typeof n==='string'&&/^[\u3400-\u9fffA-Za-z0-9·（）() -]{1,24}$/.test(n)&&/[\u3400-\u9fff]/.test(n)&&!/\d{5}/.test(n);
 const at=(d,v)=>validDay(d)&&validTime(v)?Date.parse(d+'T'+v+':00+08:00'):NaN;
 const active=t=>!window.cancelled13?.(t);
 const labels=t=>[t.day.slice(5),t.train||'待选车次',t.from+' → '+t.to].join(' ');
 const choices=()=>record.filter(active).sort((a,b)=>a.day.localeCompare(b.day));
 const current=id=>id==='0'?trip:choices().find(v=>v.id===Number(id))||choices().find(v=>v.day>=offsetDate(0)&&!trips13.closed(v))||trip;
 const name=n=>stationName(String(n||''))+'站';
 const input=(title,k,v='',attrs='maxlength="24"',optional=false)=>`<label>${title}<input name="${k}" value="${esc(v??'')}" ${attrs} ${optional?'':'required'}></label>`;
 const select=(title,k,v,rows)=>`<label>${title}<select name="${k}">${rows.map(([x,s])=>`<option value="${esc(x)}" ${String(x)===String(v)?'selected':''}>${esc(s)}</option>`).join('')}</select></label>`;
 const button=(action,title,value=0,strong=false)=>`<button type="button" data-op="${action}" data-row="${value}" class="${strong?'primary':''}">${esc(title)}</button>`;
 const number='type="number" inputmode="decimal" min="0" max="99999" step="0.01"';
 const mins='type="number" inputmode="numeric" min="0" max="1440" step="1"';
 const date='type="date"',time='type="time"',money=number.replace('min="0"','min="0.01"');
 const fields=form=>Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
 const item=(s,v,warn=false)=>`<div class="split12 p15item"><span>${esc(s)}</span><b class="${warn?'warnD12':''}">${esc(v)}</b></div>`;
 const grid=(...parts)=>'<div class="grid12">'+parts.join('')+'</div>';
 const block=(title,content,hero=false)=>`<section class="${hero?'head12':'card12'}"><b>${esc(title)}</b>${content}</section>`;
 const pick=t=>select('已保存区段','saved',t.id||0,[[0,'当前查询'],...choices().map(v=>[v.id,labels(v)])]);
 const panel=(id,title)=>{
   const d=toolDialog08(title,'<div class="data12 p15"><div class="p15form"></div><div class="p15result"></div></div>',id);
   const q=s=>d.querySelector(s),form=q('.p15form'),out=q('.p15result');
   function action(fn){d.addEventListener('click',e=>{const k=e.target.closest('[data-op]')?.dataset;if(k)fn(k.op,+k.row);});}
   function listen(key,fn){window.addEventListener(key,fn);d.addEventListener('close',()=>window.removeEventListener(key,fn),{once:true});}
   return {d,q,form,out,action,listen};
 };
 const quote=(leg,seat)=>rail10.fresh(leg,seat);
 const feeDoc='https://kyfw.12306.cn/otn/gonggao/';
 const sources=()=>`<p>${sourceLink(feeDoc+'windowRefund.html','12306 退票规则')}　${sourceLink(feeDoc+'windowEndorse.html','12306 改签规则')}</p>`;
 const eligible=`<label class="consent15"><input type="checkbox" name="allowed"><span>已核对适用规则，按境内普通单张原票、自愿办理试算。改签限未改签过且上下车站相同的车票。</span></label>
   <small>不含误购限时免费退、停运、联程特殊政策、跨境、已改签后退票等情形。操作资格、时间和收费以 12306 订单为准。</small>`;
 const percentFee=(base,rate,min=0)=>rate&&base?Math.max(min,Math.floor((base*rate+2500)/5000)*50):0;
 function refundRate(remaining){
   return remaining>=8*dayMs?0:remaining>=48*3600000?5:remaining>=24*3600000?10:20;
 }
 // dep, when and proposed are Beijing instants. New ticket is optional.
 function estimate(dep,when,amount,proposed=null,newAmount=null){
   if(!Number.isSafeInteger(amount)||amount<=0||!Number.isFinite(dep)||!Number.isFinite(when))return {error:'请填写原票金额、发车时刻和办理时间。'};
   const left=dep-when,rate=refundRate(left),rebook=proposed!==null;
   if(!rebook&&left<=0)return {error:'已到或超过发车时刻，普通退票不适用，请向车站核实。'};
   if(rebook&&(!Number.isFinite(proposed)||proposed<=when||!Number.isSafeInteger(newAmount)||newAmount<=0))return {error:'请填写晚于办理时刻的新车次发车时间与票价。'};
   const day=local(dep).slice(0,10);
   if(rebook&&local(when).slice(0,10)>day)return {error:'原票乘车日已结束，请向车站核对处理办法。'};
   if(rebook&&left===0)return {error:'正值发车时刻，请以 12306 实际订单状态为准。'};
   const later=rebook&&local(proposed).slice(0,10)>day;
   const changeRate=later&&left<2*dayMs?(left>=dayMs?5:left>0?15:40):0;
   const diff=rebook?newAmount-amount:-amount,part=Math.max(-diff,0);
   const refund=percentFee(part,rate,200),change=percentFee(Math.min(newAmount||amount,amount),changeRate);
   if(refund>part)return {error:'差额小于最低退票费，请在订单中核实实际费用。'};
   return {rate,changeRate,refund,change,part,diff,net:diff+refund+change,fee:refund+change};
 }
 function nodes(dep,amount){
   if(!Number.isFinite(dep))return '';
   return '<div class="p15nodes">'+[[192,0,5],[48,5,10],[24,10,20]].map(([h,b,a])=>{
     const t=dep-h*3600000;
     return `<div><small>${local(t)} 之后</small><b>${b}% → ${a}%</b>${amount?'<span>约 '+cash(percentFee(amount,a,200))+'</span>':''}</div>`;
   }).join('')+'</div><small>上列为原票退票费率，整点边界按较低一档，超过后进入下一档。费用按 0.5 元舍入，退票费有收费时最低 2 元。</small>';
 }
 function feeResult(value,change){
   if(value.error)return '<p class="warnD12">'+esc(value.error)+'</p>';
   const v=value;
   return block(change?'改签试算':'退票试算',`<strong>${v.net>0?'净补款 ':v.net<0?'净退回 ':'无净补退 '}${cash(Math.abs(v.net))}</strong>
    ${change?item('新旧票价差',cash(v.diff))+item('改签费 · 低票价 × '+v.changeRate+'%',cash(v.change)):''}
    ${item((change?'差额退票费':'退票费')+(v.part?' · '+v.rate+'%':''),cash(v.refund))}
    <small>仅估算最终净额，线上改签可能先收新票全款再退原票。部分优惠、特殊票种的结算不同。</small>`,true);
 }
 function refund(id={},given){
   let t=current(id);
   const {form,out,action}=panel('refund15','退改签试算');
   function draw(){
     const c=daybookDefaults(t),when=local(given?.when||Date.now());
     form.innerHTML=`<form>${pick(t)}${grid(select('办理业务','kind',0,[[0,'普通退票'],[1,'同站改签']]),input('原票实付（元）','amount',given?.amount||'',money),
        input('原票乘车日','day',t.day,date),input('原票发车','dep',c.dep,time),input('拟办理日期','date',when.slice(0,10),date),input('拟办理时间','time',when.slice(11),time))}
        <div class="p15change" hidden>${grid(input('新票乘车日','next',t.day,date),input('新票发车','clock','',time),input('新票价（元）','price','',money))}</div>
        <p>北京时间，按票面乘车站计算。填入要比较的实际办理时间。</p>${eligible}${sources()}
        <button class="primary wide">按以上条件试算</button></form>`;
     out.replaceChildren();const f=form.querySelector('form'),extra=form.querySelector('.p15change');
     const toggle=()=>{extra.hidden=f.elements.kind.value==='0';for(const x of extra.querySelectorAll('input'))x.disabled=extra.hidden;};
     toggle();f.oninput=()=>{out.replaceChildren();toggle();};
     f.onchange=e=>{if(e.target.name==='saved'){t=current(e.target.value);given=null;draw();}};
     f.onsubmit=e=>{
       e.preventDefault();const v=fields(f),dep=at(v.day,v.dep),amount=fen(v.amount),change=+v.kind===1;
       if(!v.allowed){out.innerHTML='<p>请核实是否适用普通规则，再勾选确认。</p>';return;}
       const result=estimate(dep,at(v.date,v.time),amount,change?at(v.next,v.clock):null,change?fen(v.price):null);
       out.innerHTML=feeResult(result,change)+block('退票费率变化时间',nodes(dep,amount))+button('book','去 12306 核对实际费用 ↗');
       out.scrollIntoView({block:'start'});
     };
   }
   draw();action(k=>{if(k==='book')booking();});
 }
 function waiting(id){
   const {form,out,action,listen,d}=panel('wait15','候补与备用票');
   let selected=String(id||'').startsWith('w')?Number(String(id).slice(1)):0,backup=null,waiting=null;
   function draw(){
     const rows=purchase14.read().filter(r=>r.state<2).sort((a,b)=>Number(!!a.state)-Number(!!b.state)||at(a.end,a.time)-at(b.end,b.time));
     const tickets=record.filter(t=>trips13.status(t)==='已购票');
     waiting=rows.find(r=>r.id===selected)||rows.find(r=>purchase14.linked(r)?.id===+id)||rows.find(r=>!r.state&&at(r.end,r.time)>Date.now())||rows[0];
     if(!waiting){
       out.replaceChildren();backup=null;
       form.innerHTML=block('先记录已提交的候补','<p>在 12306 提交后，填写候补截止时刻，并可关联一张已购备用票。</p>'+button('manage','打开候补管理',0,true),true);return;
     }
     selected=waiting.id;
     const t=purchase14.linked(waiting);
     form.innerHTML=`<form>${select('候补车次','wait',waiting.id,rows.map(v=>[v.id,labels(v)]))}
       ${select('比较的已购备用票','backup',t?.id||0,[[0,'选择已购乘车卡'],...tickets.map(v=>[v.id,labels(v)])])}
       ${grid(input('备用票实付（元）','amount','',money,true),input('候补票价（选填）','candidate','',money,true))}
       ${eligible}</form>`;
     const f=form.querySelector('form');
     f.oninput=update;f.onchange=e=>{if(e.target.name==='wait'){selected=+e.target.value;draw();}else if(e.target.name==='backup'){f.elements.amount.value='';f.elements.allowed.checked=false;update();}};
     update();
   }
   function update(){
     const f=form.querySelector('form');if(!f)return;
     const v=fields(f),r=purchase14.read().find(x=>x.id===selected),now=Date.now();
     if(!r||r.state>1){out.textContent='候补记录已变化，请重新选择。';return;}
     const end=at(r.end,r.time),past=end<=now;
     backup=record.find(t=>t.id===+v.backup&&trips13.status(t)==='已购票');
     let html=block(r.train+' · '+(r.state?'已手动确认兑现':past?'已截止，待查实际结果':'等待核对'),item('兑现截止',local(end))+
       '<small>不会推断兑现概率，不会自动退票、改签或更改候补。</small>',true);
     if(backup){
       const c=daybookDefaults(backup),dep=at(backup.day,c.dep),amount=fen(v.amount),candidate=fen(v.candidate);
       const later=Math.max(now,end),warning=purchase14.conflict(r,backup);
       html+=block('两张票如何衔接',item('备用票发车',Number.isFinite(dep)?local(dep):'待补')+
         item('区段核对',warning||'暂未发现明显重叠，需自行核对',!!warning)+
         (Number.isFinite(dep)?item('截止至备用票发车',dep<=end?'截止时已到开车点或更晚':serviceDuration(Math.floor((dep-end)/minute)),dep<=end):''));
       if(!v.allowed||!amount||!f.checkValidity())html+='<p>填写备用票实付并确认适用范围后，可比较现在与候补截止时的退票损失。</p>';
       else{
         const a=estimate(dep,now,amount),b=estimate(dep,later,amount);
         const delta=a.error||b.error?null:b.refund-a.refund;
         html+=block('备用票退票费',item('现在 · '+local(now).slice(5),a.error||cash(a.refund),!!a.error)+
           (!past&&!r.state?item('若等到截止时',b.error||cash(b.refund),!!b.error)+
            (delta==null?'':item('等到截止增加',cash(delta),delta>0)):'')+
           (candidate&&!a.error?item('若现在兑现并退备用票，合计',cash(candidate+a.refund)):'')+
           nodes(dep,amount)+'<p>若提前退掉备用票而候补未兑现，可能失去原行程。请以 12306 实际出票为准，另查最晚办理时限。</p>');
       }
       html+=grid(button('refund','另选时间试算'),button('route','查看备用票接驳'));
     }else html+='<p>选择一张已购备用票以对比时刻。没有已购票时可先到「我的」核对状态。</p>';
     out.innerHTML=html+grid(button('manage','管理候补'),button('book','核对 12306 ↗',0,true))+sources();
   }
   action(k=>{
     if(k==='manage'){
       if(document.querySelector('#purchase14[open]')){closeRailDialog(d);return;}
       openBuy14(waiting?'w'+waiting.id:null,null,'wait');
       document.querySelector('#purchase14')?.addEventListener('close',draw,{once:true});
     }
     if(k==='book')booking();
     if(backup&&k==='route')timeline(backup.id);
     if(backup&&k==='refund')refund(backup.id,{amount:form.querySelector('[name=amount]').value});
   });
   draw();const timer=setInterval(()=>{if(!d.isConnected||!d.open)clearInterval(timer);else update();},30000);
   d.addEventListener('close',()=>clearInterval(timer),{once:true});listen('pageshow',update);
 }

 function resolve(t){
   if(!validDay(t.day)||!t.train||!t.from||!t.to)return null;
   const l=planner11.search({from:t.from,to:t.to,day:t.day,trainCode:t.train.toUpperCase()}).results[0]?.legs[0];
   if(!l?.t||l.conflict)return null;
   const profile=planner11.train(l.originDay,l.originCode||l.code);
   if(!profile||profile.trainNo!==l.trainNo)return null;
   const c=t.card;
   if(c&&(c.dep&&c.dep!==l.dep||c.arr&&(c.arr!==l.arr||(c.arrDay||t.day)!==l.arrDay)))return null;
   return {l,profile,i:(l.i-3)/3,j:(l.j-3)/3};
 }
 function overlap(x,y){
   const a=resolve(x),b=resolve(y);
   if(!a||!b)return {error:'至少一段缺少同日站序或原卡与计划有差异，请核对日期、上下车站和车次。'};
   if(a.l.trainNo!==b.l.trainNo||a.l.originDay!==b.l.originDay)return {error:'未匹配到同一始发日、同一列车编号的运行计划。'};
   const i=Math.max(a.i,b.i),j=Math.min(a.j,b.j);
   if(i>=j)return {error:i===j?'两人在同一站交接，车上没有重合区段。':'同一趟列车，但乘车区间没有重叠。'};
   const stops=a.profile.stops.slice(i,j+1),f=stops[0],t=stops.at(-1),duration=(at(t.arrDay,t.arr)-at(f.depDay,f.dep))/minute;
   return {from:f.name,to:t.name,day:f.depDay,arrDay:t.arrDay,dep:f.dep,arr:t.arr,duration,stops,code:a.profile.code,no:a.l.trainNo,origin:a.l.originDay};
 }
 function together(id){
   const {form,out,action,listen}=panel('together15','同乘区段匹配');
   const a=current(id),b=choices().find(t=>t.id!==a.id&&t.train===a.train)||choices().find(t=>t.id!==a.id);
   const list=choices(),options=[['','手动填写'],...list.map(t=>[t.id,labels(t)])];
   function side(t,i){
     return block(i?'同行人':'我的区段',select('从乘车卡带入','ref'+i,t?.id||'',options)+
       grid(input('实际上车日期','day'+i,t?.day||a.day,date),input('票面车次','train'+i,t?.train||a.train,'maxlength="6"'),
         input('上车站','from'+i,t?.from||''),input('下车站','to'+i,t?.to||'')));
   }
   form.innerHTML=`<form>${side(a,0)}${side(b,1)}
    <small>本机按车站顺序和同一始发日列车编号计算，支持跨日和有依据的变号。无需填写姓名、证件或座位。</small>
    ${grid(button('example','填入京沪示例'),'<button class="primary">匹配同乘区段</button>')}</form>`;
   const f=form.querySelector('form');
   function fill(i,t){for(const k of ['from','to','train','day'])f.elements[k+i].value=t[k]||'';}
   f.oninput=e=>{
     out.replaceChildren();
     if(!e.target.name.startsWith('ref'))f.elements['ref'+e.target.name.slice(-1)].value='';
   };
   f.onchange=e=>{
     if(e.target.name.startsWith('ref')&&e.target.value)fill(e.target.name.slice(-1),list.find(t=>t.id===+e.target.value));
   };
   action(k=>{
     if(k==='example'){
       const day=offsetDate(0),p=planner11.train(day,'G1');
       if(!p||p.stops.length<3){out.textContent='今天未收录 G1 的完整站序，建议选择乘车卡或手填。';return;}
       const mid=p.stops[1];
       fill(0,{day,train:'G1',from:p.from,to:p.to});fill(1,{day:mid.depDay,train:'G1',from:mid.name,to:p.to});
       f.elements.ref0.value=f.elements.ref1.value='';out.textContent='已带入 G1 今日计划示例，请确认并匹配。';
     }
     if(k==='cross')openCross13();
   });
   f.onsubmit=e=>{
     e.preventDefault();const v=fields(f);
     const [x,y]=[0,1].map(i=>({day:v['day'+i],train:v['train'+i].toUpperCase(),from:v['from'+i],to:v['to'+i],card:list.find(t=>t.id===+v['ref'+i])?.card}));
     const r=overlap(x,y);
     out.innerHTML=r.error?block('暂未匹配','<p>'+esc(r.error)+'</p>'+button('cross','核对时刻资料')):block('同乘 '+serviceDuration(r.duration),
       `<strong>${esc(r.from)} → ${esc(r.to)}</strong>${item('开始同乘',r.day+' '+r.dep)}${item('结束同乘',r.arrDay+' '+r.arr)}
        <p>${esc(r.stops.map(v=>v.name).join(' → '))}</p><small>${r.origin} 始发 · ${esc(r.code)} · ${esc(r.no)}</small>
        <small>${sourceLink(national10.info.url,'GTFS '+national10.info.version)} · 仅核对计划区间，不核实购票、车厢或重联车组是否互通。</small>`,true);
     out.scrollIntoView({block:'start'});
   };
   listen('schedule11change',()=>{out.textContent='资料已更新，请重新匹配。';});
 }
 function ranked(p){
   const cutoff=p.day===offsetDate(0)?serviceMinutes(local(Date.now()).slice(11)):-1;
   const rows=planner11.search({day:p.day,from:p.from,to:p.to,deadline:p.by||'',cutoff}).results.map(r=>r.legs[0]);
   const live=[],old=[],missing=[];
   for(const l of rows){
     const fare=quote(l,+p.seat),ref=rail10.fare(l,+p.seat),duration=l.end-l.start;
     const row={l,fare,ref,duration,total:fare===null?null:Math.round(100*fare)+fen(p.extra)};
     (fare!==null?live:ref!==null?old:missing).push(row);
   }
   const score=r=>p.order==='fast'?r.duration:p.order==='arr'?r.l.end:p.order==='value'?r.total+r.duration*(+p.value)*100/60:r.total;
   live.sort((a,b)=>score(a)-score(b)||a.duration-b.duration||a.l.end-b.l.end);
   const low=live.reduce((a,r)=>Math.min(a,r.total),Infinity);
   return {live,old,missing,low};
 }
 function price(id){
   const t=current(id),{d,q,form,out,action,listen}=panel('price15','票价与用时对比');
   form.innerHTML=`<form>
    ${grid(input('出发站','from',t.from),input('到达站','to',t.to),input('乘车日','day',t.day>=offsetDate(0)?t.day:offsetDate(0),date+' min="'+offsetDate(0)+'"'),
       select('成人席别','seat',0,rail10.seats.map((s,i)=>[i,s])),input('全程接驳（元）','extra',0,number),input('最迟当日到达（选填）','by','',time,true),
       select('有效报价排序','order','low',[['low','总价最低'],['fast','乘车最短'],['arr','最早到达'],['value','性价比']]),input('时间价值（元/小时）','value',30,number))}
    <small>性价比按票价、接驳与乘车时间成本之和排序。联网只提交站点电报码及日期至 12306，按指定站对查询。</small>
    ${grid('<button>比较本机记录</button>','<button class="primary" data-live>联网查价</button>')}</form>`;
   const f=form.querySelector('form');let p,view,tab='live',limit=5,key=0;
   function render(note=''){
     const list=view[tab],valid=tab==='live',head=valid?'有效价格':tab==='old'?'历史价格':'未返回选定席别报价';
     out.innerHTML=block(p.day+' · '+p.from+' → '+p.to,
       `<div class="tabs12">${[['live','有效'],['old','过期'],['missing','缺价']].map(([k,s],i)=>`<button data-op="tab" data-row="${i}" aria-pressed="${k===tab}">${s} ${view[k].length}</button>`).join('')}</div>
       ${Number.isFinite(view.low)?'<strong>有效最低总价 '+cash(view.low)+'</strong>':'<b>暂无可比有效价</b>'}
       <small>${esc(note)} ${head} · 仅 15 分钟内有效票价参加比价。过期及缺价按用时展示，不能判断实时余票。</small>`,true)+list.slice(0,limit).map(({l,ref,fare,duration,total},i)=>{
       const seats=rail10.seats.map((s,k)=>{const n=rail10.fare(l,k);return `<span class="${k===+p.seat?'chosen15':''}">${s}<b>${n?fmt(n):'—'}</b></span>`;}).join('');
       return block(l.code+'　'+l.dep+' → '+(l.arrDay!==l.day?l.arrDay.slice(5)+' ':'')+l.arr,
         item('乘车 '+serviceDuration(duration),valid?'全程 '+cash(total):ref?'历史 '+fmt(ref):'待核价')+
         (valid?item('与最低总价相差',cash(total-view.low))+(p.order==='value'?item('含时间成本',fmt(total/100+duration*p.value/60)):''):'')+
         `<div class="p15prices">${seats}</div><small>${planner11.sourceInfo(l)}</small>
         ${grid(button('history','历史与变化',i),button('official','核对 12306 ↗',i))}`);
     }).join('')+(list.length>limit?button('more','再看 5 趟'):'')+(!list.length?'<p>这个分组没有车次，请更换日期、站点或席别。</p>':'');
   }
   function calculate(note){
     view=ranked(p);tab=view.live.length?'live':view.old.length?'old':'missing';limit=5;render(note);
   }
   f.oninput=()=>{key++;p=null;out.textContent='条件已改，请重新比较。';q('[data-live]').disabled=false;};
   f.onsubmit=async e=>{
     e.preventDefault();const v=fields(f),n=++key;
     v.from=rail10.normalize(v.from);v.to=rail10.normalize(v.to);
     if(!v.from||!v.to||v.from===v.to||!validDay(v.day)){out.textContent='请选择日期与不同的完整站名。';return;}
     let note='';
     if(e.submitter?.hasAttribute('data-live')){
       q('[data-live]').disabled=true;out.textContent='正在查询 12306…';
       try{await rail10.get(v.day,v.from,v.to);data12.refreshFares(v.day);note='已更新。';}
       catch{note='未取得新报价，保留本机记录。';}
       if(n!==key||!d.open)return;
     }
     q('[data-live]').disabled=false;p=v;calculate(note);out.scrollIntoView({block:'start'});
   };
   action((k,i)=>{
     if(k==='tab'){tab=['live','old','missing'][i];limit=5;render();}
     if(k==='more'){limit+=5;render();}
     if(k==='history'){const l=view[tab][i].l;openData12('fare',{...l,seat:+p.seat});}
     if(k==='official')booking();
   });
   for(const event of ['fare14expired','fare12change','schedule11change'])listen(event,()=>{if(p&&f.checkValidity())calculate('本机记录已刷新。');});
   if(f.checkValidity())f.requestSubmit();
 }

 const stationRoutes=t=>t.connection?(groupedConnections().get(t.connection.id)||[t]).filter(active):[t];
 function accessQuote(t,c){
   if(c.arrDay!==t.day)return null;
   const r=rail10.route(t.day,rail10.normalize(t.from),rail10.normalize(t.to)).find(r=>r.code===t.train&&r.dep===c.dep&&r.arr===c.arr);
   return quote(r,0);
 }
 function journey(legs,v){
   const records=[],errors=[];
   const run=legs.map((t,i)=>{
     const c=daybookDefaults(t);
     const start=at(t.day,c.dep),end=at(c.arrDay,c.arr),eta=end+Number(v['delay'+i])*minute;
     if(!Number.isFinite(start)||!Number.isFinite(end)||start>=end)errors.push(labels(t));
     return {kind:'rail',t,c,start,end,eta,title:t.train||'铁路区段',from:name(t.from),to:name(t.to),cost:fen(v['ticket'+i]),i};
   });
   if(errors.length)return {errors};
   const first=run[0],last=run.at(-1),take=first.start-v.reserve*minute;
   records.push({kind:'access',title:'出门 · 前往车站',start:take-v.access*minute,end:take,from:v.origin||'出发地',to:first.from,
     t:first.t,cost:fen(v.outCost),note:'预留进站、安检和候车 '+v.reserve+' 分钟'});
   for(const [i,r] of run.entries()){
     if(i){
       const prev=run[i-1],interval=(r.start-prev.eta)/minute,room=interval-v['change'+i];
       const kind=transferSummary(prev.t,r.t).kind;
       if(kind==='同车分段'){
         records.push({kind:'seat',title:'同车分段',from:prev.to,to:r.from,start:prev.eta,end:Math.max(prev.eta,r.start),t:prev.t,other:r.t,
          cost:0,note:'核对后段车厢、座位和运行情况，无需另计换乘时间。'});
         records.push(r);
         continue;
       }
       records.push({kind:'transfer',title:kind,from:prev.to,to:r.from,start:prev.eta,end:r.start,t:prev.t,other:r.t,
        room,cost:fen(v['transfer'+i]),note:'预留 '+v['change'+i]+' 分钟 · '+(room<0?'差 '+(-room)+' 分钟':room===0?'没有余量':'还余 '+room+' 分钟')});
     }
     records.push(r);
   }
   const ready=last.eta+Number(v.walk)*minute;
   records.push({kind:'final',title:'出站 · 前往目的地',start:last.eta,end:ready+Number(v.accessBack)*minute,from:last.to,to:v.dest||'目的地',
     t:last.t,cost:fen(v.inCost),note:'计入出站步行 '+v.walk+' 分钟 · '+local(ready).slice(5)+' 可到接驳点'});
   const unknown=records.filter(r=>r.cost===null).length;
   return {records,unknown,total:records.reduce((a,r)=>a+(r.cost||0),0),ready,eta:last.eta};
 }
 const timeString=t=>local(t).slice(5);
 function lastDay(eta,after){
   const base=local(eta);
   return shift(base.slice(0,10),(base.slice(11)<='03:59'?-1:0)+(after?1:0));
 }
 function metroRisk(ready,day,time,buffer,now){
   const last=at(day,time),base=Math.max(ready,now||0);
   if(!Number.isFinite(last)||!Number.isFinite(base))return null;
   const minutes=Math.floor((last-base)/minute),room=minutes-buffer;
   return {minutes,room,last,base};
 }
 function saveCalendar(r){
   const station=r.kind==='access'?r.to:r.from;
   const begin=r.start,end=r.end;
   if(end<=begin||!Number.isFinite(end))return msg('请先核对这一段的时间');
   const t={id:'access-'+begin+'-'+r.kind,day:local(begin).slice(0,10),train:'接驳',from:stationName(station),
     to:r.kind==='transfer'?stationName(r.to):r.kind==='access'?'进站':'前往目的地',
     card:{dep:local(begin).slice(11),arr:local(end).slice(11),arrDay:local(end).slice(0,10)}};
   const d=toolDialog08('接驳日历提醒',`<div class="data12 p15"><p>${esc(station)} · ${local(begin)} 开始</p>
    ${select('提前提醒','lead',15,[5,15,30,60].map(n=>[n,n+' 分钟']))}
    <p>导出的日历只含车站和时间，不写入接驳地址。请导入系统日历确认通知，改签后需手动更新。系统日历可能同步到账号。</p>
    <button class="wide primary" data-ics>保存 .ics 提醒</button><p role="status"></p></div>`,'access15');
   d.querySelector('[data-ics]').onclick=()=>{
     const lead=Number(d.querySelector('select').value),status=d.querySelector('[role=status]');
     if(begin-lead*minute<=Date.now()){status.textContent='提醒时间已过，请调整提前量或核对行程。';return;}
     try{
       const body=journey12.calendarFile(t,lead);
       if(window.RailAndroid?.exportEvent12)RailAndroid.exportEvent12(body);
       else{const url=URL.createObjectURL(new Blob([body],{type:'text/calendar;charset=utf-8'}));download08(url,'铁程-接驳.ics');setTimeout(()=>URL.revokeObjectURL(url),20000);}
     }catch{status.textContent='无法生成日历文件，请核对时间或保存权限。';}
   };
 }
 function timeline(id){
   const {form,out,q,action,listen,d}=panel('timeline15','全程交通时间轴');
   let t=current(id),legs,data,metro,params;
   function draw(){
     legs=stationRoutes(t);
     const gateway=gateway08(legs.at(-1).to);metro=Care09.schedule(gateway);
     const options=[['','不乘地铁或暂不核对'],['manual','按自己核实的末班车核对'],...metro.map((r,i)=>[i,r.label+' · '+r.from+' → '+r.to+' '+(r.after?'次日 ':'')+r.last])];
     form.innerHTML=pick(t)+`<form>
       ${grid(input('出发地点（选填）','origin','','maxlength="70" placeholder="仅留在此页"',true),input('目的地（选填）','dest','','maxlength="70" placeholder="仅留在此页"',true))}
       <details><summary>去程接驳、安检与费用</summary>
       ${grid(input('到车站（分）','access',30,mins),input('进站候车（分）','reserve',35,mins),input('去车站费用（元）','outCost','',number,true))}</details>
       ${legs.map((v,i)=>{
        const c=daybookDefaults(v),price=accessQuote(v,c),same=i&&stationName(legs[i-1].to)===stationName(v.from);
        return `<details><summary>${esc(labels(v))}</summary>
         ${i&&transferSummary(legs[i-1],v).sameSeatLeg?'<small>同车分段，核对本段车厢与座位</small>':i?grid(input('换乘预留（分）','change'+i,reliable17.reserve(same,legs[i-1],v),mins),input('换乘费用（元）','transfer'+i,same?0:'',number,true)):''}
         ${grid(input('火车票（元）','ticket'+i,price??'',number,true),input('预计到站晚点（分）','delay'+i,reliable17.info(v,c).late,mins))}
         <small data-price="${i}">${price?'已带入 15 分钟内二等座报价 · 可按票面改填':'票价需按实际票面填写'}</small>
        </details>`;
       }).join('')}
       <details open><summary>出站接驳与末班车</summary>
       ${grid(input('出站步行（分）','walk',15,mins),input('后续乘车（分）','accessBack',30,mins),input('接驳费用（元）','inCost','',number,true),input('上车预留（分）','safe',5,mins))}
       ${select('首段地铁 · 核对实际方向','metro','',options)}
       <div class="p15last" hidden>${grid(input('末班发车日期','endDay','',date,false),input('末班时间','last','',time,false))}
       <small>建议日期按凌晨 4 点前归前一运营日推算，可手动更正。首段之外的换乘末班需另查运营方。</small></div>
       </details>
       <small>接驳时长均为可改的初始估计，换乘预留须含停检时间。费用空白标为待补。仅点击导航时向高德发送相应地点。</small>
       <button class="wide primary">更新时间轴</button></form>`;
     form.querySelector('[name=saved]').onchange=e=>{t=current(e.target.value);draw();};
     const f=form.querySelector('form');
     f.elements.last.disabled=f.elements.endDay.disabled=true;
     f.onsubmit=e=>{e.preventDefault();calc();out.scrollIntoView({block:'start'});};
     f.oninput=e=>{
       const target=e.target;
       if(/^ticket\d/.test(target.name)){
         target.dataset.manual='true';
         form.querySelector('[data-price="'+target.name.slice(6)+'"]').textContent='按手动金额计算';
       }
       if(target.name==='metro'){
         const m=metro[target.value],w=journey(legs,fields(f));
         q('.p15last').hidden=!target.value;
         f.elements.last.disabled=f.elements.endDay.disabled=!target.value;
         f.elements.last.value=m?.last||'';
         f.elements.endDay.value=w.eta?lastDay(w.eta,!!m?.after):'';
       }
       calc();
     };
     calc();
   }
   function route(r){
     const city=rail10.city(r.kind==='access'?r.t.from:r.t.to);
     if(r.kind==='rail'||r.from===r.to)return sourceLink(amapSearch(r.from,city),'车站位置');
     if(r.kind==='access'&&!params.origin||r.kind==='final'&&!params.dest)return sourceLink(amapSearch(r.kind==='access'?r.to:r.from,city),'站点地图');
     return sourceLink(amapDirection08(r.from,r.to,r.kind==='transfer'?'':city),'接驳导航');
   }
   function calc(){
     const f=form.querySelector('form');
     if(!f.checkValidity()){out.textContent='请检查时间、费用和预留分钟数。';return;}
     params=fields(f);data=journey(legs,params);
     if(data.errors){
       out.innerHTML=block('请补齐乘车时刻',`<p>${esc(data.errors.join('、'))} 缺少有效到发时间或跨夜日期。</p>
        ${t.id?button('ticket','打开乘车卡'):button('plan','先查询并保存行程')}`);return;
     }
     const {records,unknown,total}=data;
     out.innerHTML=block('北京时间 · '+legs.length+' 段铁路',
       `<strong>${timeString(records[0].start)} 出门</strong>
       ${item('预计抵达目的地',timeString(records.at(-1).end))}${item(unknown?'已填费用 · 还缺 '+unknown+' 段':'预计全程',unknown===records.length?'待补金额':cash(total))}
       ${records.some(r=>r.room<0)?'<p class="warnD12">存在换乘冲突，请先核对备用方案。末段时间按衔接成功估算。</p>':''}`,true)+
       '<div class="p15emergency"></div><div class="p15line">'+records.map((r,i)=>`<article class="card12">
          <div class="split12"><b>${esc(r.title)}</b><strong>${cash(r.cost)}</strong></div>
          <p>${esc(r.from)} → ${esc(r.to)}</p><b>${timeString(r.start)} → ${local(r.eta||r.end).slice(local(r.start).slice(0,10)===local(r.eta||r.end).slice(0,10)?11:5)}</b>
          <small class="${r.room<=0?'warnD12':''}">${esc(r.note||('乘车卡 · 计划到达 '+timeString(r.end)+(r.eta!==r.end?'，已计入手填晚点':'')))}</small>
         <div class="p15ops">${r.kind==='seat'?button('seat','核座提醒',i):route(r)+button('weather','沿线天气',i)+button('alarm','日历提醒',i)+button('alt','备用方案',i)}</div>
          <div data-emergency="${i}"></div></article>`).join('')+'</div>';
     risk();
   }
   function risk(){
     const root=q('.p15emergency');if(!root||!params.metro)return;
     const v=params,last=legs.at(-1),m=metro[v.metro],g=gateway08(last.to);
     const check=metroRisk(data.ready,v.endDay,v.last,+v.safe,Date.now());
     const op=m&&g.network?.lines.find(l=>l.name.split(' · ')[0]===m.label&&l.stops.some(([n])=>n===m.from));
     const display=check?check.room<0?'晚 '+(-check.room)+' 分钟 · 需备用方案':check.room===0?'无余量 · 请准备替代方案':'按预留还剩 '+check.room+' 分钟':'请核对末班时间';
     const warning=check&&check.room<10;
     root.innerHTML=block('末班地铁 · 首段',`<p>${m?esc(m.label+'　'+m.from+' → '+m.to):'手动核实方向与车站'}</p>
       ${check?item('到接驳点 / 当前较晚者',timeString(check.base))+item('末班发车',timeString(check.last)):''}
       <b class="${warning?'warnD12':''}">${display}</b>
       <small>${m&&m.last===v.last?'运营时刻资料 2026-12-15，仅供参考':'手动填写'} · 预留 ${v.safe} 分钟，不含换线候车。请核对延时运营和临时调整。</small>
       ${warning?backup(data.records.at(-1)):''}${op?metroTimes08(g.network,op):''}`);
   }
   function backup(r){
     const dest=r.kind==='access'?r.to:r.from,city=rail10.city(r.kind==='access'?r.t.from:r.t.to);
     return `<p>可另查夜间公交、出租车或住宿，未核实夜间班次。</p><div class="p15ops">${sourceLink(amapSearch(dest+' 夜班公交',city),'夜班公交')}
      ${sourceLink(amapSearch(dest+' 出租车上客点',city),'出租上客点')}${sourceLink(amapSearch(dest+' 酒店',city),'附近住宿')}
      ${button(r.kind==='access'?'inHub':'hub','地铁与公交')}</div>`;
   }
   function refresh(){
     if(!d.open||!d.isConnected)return;
     const f=form.querySelector('form');if(!f)return;
     legs.forEach((v,i)=>{
       const x=f.elements['ticket'+i];if(x.dataset.manual)return;
       const price=accessQuote(v,daybookDefaults(v));
       x.value=price??'';form.querySelector('[data-price="'+i+'"]').textContent=price?'已更新有效二等座报价':'暂无有效报价，请核实票面';
     });calc();
   }
   action((k,i)=>{
     if(k==='ticket'){closeRailDialog(d);openHomeCard(t.id);return;}
     if(k==='plan'){closeRailDialog(d);go('plan');return;}
     if(k==='hub'||k==='inHub'){openStationHub(k==='hub'?legs.at(-1).to:legs[0].from);return;}
     const r=data.records[i];if(!r)return;
     if(k==='weather')openWeather08(r.t);
     if(k==='alarm'){
       if(r.kind==='rail'&&r.t.id)journey12.calendar(r.t.id);
       else if(r.kind==='rail')msg('先保存为乘车卡再添加日历提醒。');
       else saveCalendar(r);
     }
     if(k==='seat'&&r?.kind==='seat')openAlerts16(r.t.id);
     if(k==='alt'){
       if(r.kind==='rail')openRescue12(r.t.id);
       else if(r.kind==='transfer')openTransfer13(r.t.id);
       else q('[data-emergency="'+i+'"]').innerHTML=backup(r);
     }
   });
   draw();
   for(const event of ['fare14expired','fare12change','schedule11change'])listen(event,refresh);
   for(const event of ['delay16','reserve17'])listen(event,()=>{
     const f=form.querySelector('form');
     legs.forEach((v,i)=>{
       if(event==='delay16')f.elements['delay'+i].value=reliable17.info(v).late;
       if(event==='reserve17'&&i&&f.elements['change'+i])f.elements['change'+i].value=reliable17.reserve(stationName(legs[i-1].to)===stationName(v.from),legs[i-1],v);
     });calc();
   });
   const timer=setInterval(()=>{if(!d.open||!d.isConnected)clearInterval(timer);else risk();},30000);
   d.addEventListener('close',()=>clearInterval(timer),{once:true});
 }

 function validMonth(p){
   return !!p&&typeof p==='object'&&!Array.isArray(p)&&typeof p.month==='string'&&typeof p.extra==='string'&&typeof p.estimate==='string'&&
    /^(20\d\d)-(0[1-9]|1[0-2])$/.test(p.month)&&
    validStation(p.from)&&validStation(p.to)&&stationName(p.from)!==stationName(p.to)&&
    validTime(p.by)&&validTime(p.after)&&p.after>p.by&&/^\d{1,5}(\.\d{1,2})?$/.test(p.extra)&&
    (p.estimate===''||/^\d{1,5}(\.\d{1,2})?$/.test(p.estimate)&&+p.estimate>0)&&
    Array.isArray(p.days)&&p.days.length<=31&&new Set(p.days).size===p.days.length&&p.days.every(n=>Number.isInteger(n)&&validDay(p.month+'-'+pad(n)))&&
    Object.keys(p).every(k=>['from','to','month','by','after','extra','estimate','days'].includes(k));
 }
 function weekdays(month){
   const days=[];
   for(let n=1;n<=31;n++){
     const d=month+'-'+pad(n);if(!validDay(d))break;
     const weekday=new Date(d).getUTCDay();
     if(weekday!==0&&weekday!==6)days.push(n);
   }
   return days;
 }
 function pair(p,n){
   const day=p.month+'-'+pad(n);
   const route=back=>planner11.search({day,from:back?p.to:p.from,to:back?p.from:p.to,deadline:back?'':p.by,
     cutoff:back?serviceMinutes(p.after)-1:-1,order:'early'}).results.map(v=>v.legs[0]).filter(l=>l.arrDay===day&&/^[GDC]/.test(l.code));
   const out=route(false).sort((a,b)=>b.start-a.start||a.end-b.end)[0],ret=route(true)[0];
   if(!out||!ret)return {day,n,out,ret,missing:true};
   const fare=rail10.sum(out,ret,0);
   return {day,n,out,ret,fare,minutes:out.end-out.start+ret.end-ret.start};
 }
 function month(id){
   const {d,form,out,q,action,listen}=panel('commute15','通勤月历');
   const saved=pref09(monthKey,null),t=current(id),prior=pref09('tc-commute12',null);
   const r=id==null&&validMonth(saved)?saved:null;
   const month=t.day&&validDay(t.day)&&t.day>=offsetDate(0)?t.day.slice(0,7):offsetDate(0).slice(0,7);
   let p=r||{month,from:id==null&&prior?.from||t.from,to:id==null&&prior?.to||t.to,by:prior?.arrival||'09:00',after:prior?.departure||'18:00',
     days:weekdays(month),extra:String(prior?.extra||0),estimate:''};
   let picked=p.days.slice(),serial=0,results=[],selected=null,original=p.month;
   form.innerHTML=`<form>${grid(input('家附近车站','from',p.from),input('工作地车站','to',p.to),
     input('通勤月份','month',p.month,'type="month" min="2000-01" max="2099-12"'),input('每天接驳（元）','extra',p.extra,number),
     input('去程最晚到站','by',p.by,time),input('返程最早发车','after',p.after,time))}
     ${input('无有效报价时每个往返估算（元，选填）','estimate',p.estimate,money,true)}
     <div class="p15dates"></div>
     <small>默认周一至周五，节假日和调休请点日期调整。仅匹配当日两站间 G / D / C 直达计划。</small>
     ${grid(button('weekdays','重选工作日'),button('none','清空日期'))}
     <button class="wide primary">按日匹配通勤车次</button>
     ${grid(button('remember','保存本月设置'),button('clear','删除本月设置'))}
     <small role="status">本机保留一组月份和站对，不创建车票或批量联网查价。</small></form>`;
   const f=form.querySelector('form'),status=q('[role=status]');
   function dates(){
     const m=f.elements.month.value;
     if(!validDay(m+'-01')){q('.p15dates').textContent='请选择有效月份。';return;}
     const offset=(new Date(m+'-01').getUTCDay()+6)%7;
     let html=[...'一二三四五六日'].map(s=>'<span>'+s+'</span>').join('')+'<i></i>'.repeat(offset);
     for(let n=1;n<=31&&validDay(m+'-'+pad(n));n++){
       const row=results.find(r=>r.n===n);
       html+=`<button type="button" data-op="pick" data-row="${n}" aria-pressed="${picked.includes(n)}" aria-label="${n}日${picked.includes(n)?'已选':'未选'}">${n}${row?'<small>'+(row.missing?'缺':row.fare==null?'✓':'¥')+'</small>':''}</button>`;
     }
     q('.p15dates').innerHTML=html;
   }
   function invalidate(){
     serial++;results=[];selected=null;out.textContent='已选择 '+picked.length+' 天，请重新匹配。';status.textContent='';dates();
   }
   f.oninput=e=>{
     if(e.target.name==='month'&&original!==e.target.value){original=e.target.value;picked=weekdays(original);}
     invalidate();
   };
   const capture=()=>({...fields(f),days:picked.slice().sort((a,b)=>a-b)});
   async function compute(scroll){
     const token=++serial;p=capture();
     if(!f.checkValidity()||!validMonth(p)||!picked.length){out.textContent='请检查月份、车站、金额与上下班时间，并至少选一天。';return;}
     const rows=[];results=[];out.textContent='正在逐日匹配…';
     for(const n of p.days){
       if(token!==serial||!d.open)return;
       rows.push(pair(p,n));
       if(rows.length%4===0)await new Promise(ok=>setTimeout(ok,0));
     }
     if(token!==serial||!d.open)return;
     results=rows;dates();
     const good=rows.filter(r=>!r.missing),quoted=good.filter(r=>r.fare!=null);
     const unknown=good.length-quoted.length,minutes=good.reduce((n,r)=>n+r.minutes,0);
     const cost=quoted.reduce((n,r)=>n+fen(r.fare),0)+good.length*fen(p.extra);
     const estimate=unknown&&p.estimate?unknown*fen(p.estimate):0;
     out.innerHTML=block(p.month+' · '+rows.length+' 个通勤日',
       item('已匹配往返',good.length+' 天')+item('缺少去程或返程',rows.length-good.length+' 天',good.length<rows.length)+
       item('车上时间',Math.floor(minutes/60)+' 小时 '+minutes%60+' 分钟')+item('有效往返价',quoted.length+' 天')+
       item('待查价',unknown+' 天',unknown>0)+
       (good.length&&(!unknown||estimate)?'<strong>预计 '+cash(cost+estimate)+'</strong>':'<p>报价不完整，暂不合计。</p>')+
       '<small>✓ 表示有往返计划，¥ 表示有两程有效报价，缺表示未配齐。优先去程最晚出发、回程最早到站，按二等座和每天接驳计算；仅计已配齐的日期，过期和缺价用手填往返估算或留空。</small>',true)+
       select('核对某一天','inspect',selected||rows[0]?.n,rows.map(r=>[r.n,r.day+' · '+(r.missing?'未配齐':r.out.code+' / '+r.ret.code)]))+
       '<div class="p15inspect"></div>';
     q('[name=inspect]').onchange=e=>inspect(+e.target.value);
     inspect(+q('[name=inspect]').value);
     if(scroll)out.scrollIntoView({block:'start'});
   }
   function inspect(n){
     const row=results.find(r=>r.n===n);if(!row)return;
     selected=n;
     const legs=[row.out,row.ret];
     q('.p15inspect').innerHTML=legs.map((l,i)=>block(i?'下班返程':'上班去程',l?
       `<p>${esc(l.code)}　${l.dep} → ${l.arr}</p><small>${planner11.sourceInfo(l)} · ${quote(l,0)==null?(rail10.fare(l)?'历史 '+fmt(rail10.fare(l)):'待查价'):fmt(quote(l,0))}</small>`:'<p>未找到符合要求的计划。</p>')).join('')+
      grid(button('price','核对票价'),button('book','去 12306 ↗'))+
      (!row.missing&&at(row.day,row.out.dep)>Date.now()?button('save','保存这一天的往返计划',0,true):'')+
      '<small class="p15save"></small>';
   }
   action((k,n)=>{
     if(k==='pick'){picked=picked.includes(n)?picked.filter(v=>v!==n):[...picked,n];invalidate();}
     if(k==='none'||k==='weekdays'){picked=k==='none'?[]:weekdays(f.elements.month.value);invalidate();}
     if(k==='remember'||k==='clear'){
       try{
         if(k==='clear'){localStorage.removeItem(monthKey);status.textContent='本月设置已删除。';}
         else{const v=capture();if(!validMonth(v)||!v.days.length){status.textContent='请核对车站、时间、金额和日期。';return;}
           localStorage.setItem(monthKey,JSON.stringify(checkBackupPrivacy(v)));status.textContent='已保存本月设置，不会自动出票。';}
       }catch{status.textContent='保存失败，请检查输入和存储权限。';}
     }
     if(k==='book')booking();
     const row=results.find(v=>v.n===selected);
     if(!row)return;
     if(k==='price')openData12('fare',{from:p.from,to:p.to,day:row.day,code:row.out?.code||''});
     if(k==='save'){
       const status=q('.p15save');
       const used=new Set(record.flatMap(t=>[t.id,t.connection?.id]));
       const entries=[row.out,row.ret].map(l=>({id:nextBackupID(used,Date.now()),day:row.day,train:l.code,from:l.from,to:l.to,deadline:'',card:{dep:l.dep,arr:l.arr,arrDay:l.arrDay}}));
       if(at(row.day,row.out.dep)<=Date.now())return status.textContent='去程已过点，请重新选择。';
       if(entries.some(t=>record.some(v=>active(v)&&backupTripKey(t)===backupTripKey(v))))return status.textContent='已有对应行程，未重复保存。';
       status.textContent=persist([...record,...entries])?'已保存两段计划，请按实票核对。':'保存失败，请检查本机存储。';
       render();
     }
   });
   f.onsubmit=e=>{e.preventDefault();compute(true);};
   for(const key of ['schedule11change','fare12change','fare14expired'])listen(key,()=>{if(results.length)compute(false);else invalidate();});
   dates();compute(false);
 }
 return {waiting,refund,together,timeline,month,price,validMonth,estimate,overlap,ranked,pair,journey,metroRisk,lastDay};
})();
function openWait15(id){plan15.waiting(id);}
function openRefund15(id){plan15.refund(id);}
function openTogether15(id){plan15.together(id);}
function openTimeline15(id){plan15.timeline(id);}
function openCommute15(id){plan15.month(id);}
function openPrice15(id){plan15.price(id);}

