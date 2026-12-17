// Schedule alerts are private annotations, never edits to tickets or alarms.
const data12=(()=>{
 const MS=86400000,key='tc-notes12',commuteKey='tc-commute12';
 const shift=(day,n)=>new Date(Date.parse(day)+MS*n).toISOString().slice(0,10);
 const fmt=n=>n==null?'暂无报价':'¥'+(Math.round(n*100)/100);
 const number=n=>n.toLocaleString('zh-CN');
 const clock=n=>String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 const rightNow=()=>railCalendar().toISOString().slice(11,16);
 const date=d=>typeof d==='string'&&/^20\d\d-\d\d-\d\d$/.test(d)&&isFinite(Date.parse(d))&&shift(d,0)===d;
 const read=k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}};
 function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{return false;}}
 const indices=new WeakMap();
 function snapshot(feed,t){
   const day=t.day,code=String(t.train||'').trim().toUpperCase();
   if(!date(day)||!code)return null;
   const data=feed.data;
   if(!indices.has(feed))indices.set(feed,new Map(data.trips.map(r=>[r[0],r])));
   const row=indices.get(feed).get(code);
   if(!row)return null;
   const a=rail10.normalize(t.from),b=rail10.normalize(t.to);
   const name=i=>data.stops[row[i]][1],dates=data.calendar[row[2]];
   for(let i=3;i<row.length-3;i+=3){
     if(name(i)!==a)continue;
     const delta=Math.floor(row[i+2]/1440);
     if(!dates.includes((Date.parse(day)-Date.parse(data.first))/MS-delta))continue;
     for(let j=i+3;j<row.length;j+=3){
       if(name(j)!==b)continue;
       const stops=[];
       for(let k=i+3;k<j;k+=3)stops.push(name(k));
       return {dep:clock(row[i+2]),arr:clock(row[j+1]),arrDay:shift(day,Math.floor(row[j+1]/1440)-delta),stops};
     }
   }
   return null;
 }
 const signature=t=>JSON.stringify([t.id,t.day,t.from,t.to,t.train,t.card?.dep,t.card?.arr,t.card?.arrDay]);
 let local=read(key);
 const notes=new Map(Array.isArray(local)?local.filter(r=>Array.isArray(r)&&r.length===2&&typeof r[0]==='string'&&typeof r[1]?.text==='string'&&r[1].text.length<=4300&&typeof r[1].version==='string'&&typeof r[1].summary==='string').slice(-500):[]);
 local=null;
 let unsaved=false;
 function flush(){unsaved=!write(key,[...notes]);}
 const upcoming=()=>record.filter(t=>!window.cancelled13?.(t)&&t.train&&date(t.day)&&(t.day>=offsetDate(0)||t.card?.arrDay>=offsetDate(0))).sort((a,b)=>a.day.localeCompare(b.day));
 function prune(){
   const active=new Set(upcoming().map(signature));
   let changed=false;
   for(const id of notes.keys())if(!active.has(id)){notes.delete(id);changed=true;}
   if(changed)flush();
 }
 const describe=p=>p.dep+' → '+p.arr+(p.arrDay?'（'+p.arrDay.slice(5)+' 到）':'');
 const versionOf=f=>f.info.version+(f.data.releaseDigest?' · '+f.data.releaseDigest.slice(7,15):'');
 function difference(old,now){
   if(!old&&!now)return '';
   if(!now)return '新版未匹配原区段，请查证开行';
   if(!old)return '新版已收录该区段';
   const flags=[];
   if(old.dep!==now.dep)flags.push('发车改变');
   if(old.arr!==now.arr||old.arrDay!==now.arrDay)flags.push('到达改变');
   if(old.stops.join('/')!==now.stops.join('/'))flags.push('停站改变');
   return flags.join('、');
 }
 const listing=p=>p?describe(p)+' · '+(p.stops.join(' → ')||'中途不停'):'未匹配';
 function compareUpdate(before,after){
   prune();
   for(const t of upcoming()){
     const old=snapshot(before,t),now=snapshot(after,t),summary=difference(old,now);
     if(!summary)continue;
     const text='原计划 '+listing(old)+'\n新计划 '+listing(now);
     notes.set(signature(t),{summary,text,version:versionOf(before)+' → '+versionOf(after),seen:false});
   }
   flush();
 }
 function check(t){
   if(!t?.train)return '未填车次，无法核对时刻。';
   if(national10.failed)return '时刻加载失败，请更新资料或到铁路 12306 核对。';
    const p=snapshot(national10,t),n=notes.get(signature(t));
   const head=n&&!n.seen?n.summary+'。':'';
   if(!p)return head+'GTFS 未匹配此日区段，不能据此判断停运，请在 12306 核对。';
   const c=daybookDefaults(t);
   const changed=(c.dep&&c.dep!==p.dep)||(c.arr&&(c.arr!==p.arr||c.arrDay!==p.arrDay));
   return head+(changed?'乘车卡与计划有差异，请按票面核对。':!c.dep||!c.arr?'乘车卡时间待补。':'发到与乘车卡一致。')+'GTFS '+national10.info.version+' 计划 '+describe(p)+'。';
 }
 const unread=()=>upcoming().filter(t=>{const n=notes.get(signature(t));return n&&!n.seen;});
 function badge(){
   const items=unread(),name=items[0]?.train;
   return `<div data-badge12 role="status">${items.length?'<button class="alert12" onclick="openData12(\'changes\')"><strong>'+esc(name)+' 等 '+items.length+' 段计划有变化</strong><span>查看并核对 ›</span></button>':''}</div>`;
 }
 function repaint(){
   document.querySelectorAll('[data-badge12]').forEach(e=>e.outerHTML=badge());
 }
 function changed(){
   // IndexedDB can finish before app.js in the multi-file Android build.
   // The initial home render will use the restored feed in that case.
   if(typeof record==='undefined')return;
   repaint();
   const n=unread().length;
   if(n)setTimeout(()=>msg('有 '+n+' 段计划变化，见数据中心'),350);
 }
 // A completed request has already updated the shared price cache, even if
 // its dialog closed while awaiting the response. Refresh the underlying
 // comparison without touching the user's input or making another request.
 function refreshFares(day,fromPlanner=false){
   if(typeof document==='undefined')return;
   if(confirmed&&(!day||trip.day===day)){
     draftRevision++;reply='';compareSelection={};
     if(page==='plan'){
       const coverage=document.querySelector('#dateCoverage');
       if(coverage)coverage.innerHTML=dateEvidenceStatus();
       refreshPlanActions();
     }
   }
   if(!fromPlanner)window.dispatchEvent(new Event('fare12change'));
 }
 if(typeof window.addEventListener==='function')window.addEventListener('schedule11change',changed);
 function coverage(f,day,mode='all'){
   const span=(Date.parse(f.info.last)-Date.parse(f.info.first))/MS;
   let max=0;
   for(let k=0;k<=span;k++)max=Math.max(max,f.count(shift(f.info.first,k),mode));
   return Array.from({length:7},(_,k)=>{
     const d=shift(day,k),all=f.count(d,mode),low=all<max/2;
     return {day:d,all,ratio:max?Math.round(100*all/max):0,status:d<f.info.first||d>f.info.last?'包外':!all?'未收录':low?'较少':'已收录'};
   });
 }
 const field=(label,name,value,extra='type="text" maxlength="24"')=>`<label>${label}<input name="${name}" required value="${esc(value)}" ${extra}></label>`;
 const pick=(label,name,value,options)=>`<label>${label}<select name="${name}">${options.map(([id,n])=>'<option value="'+esc(id)+'" '+(String(value)===String(id)?'selected':'')+'>'+esc(n)+'</option>').join('')}</select></label>`;
 const seats=seat=>pick('成人席别','seat',seat,rail10.seats.map((s,i)=>[i,s]));
 function panel(title,id){
   const d=toolDialog08(title,'<div class="data12"></div>',id);
   return [d,d.querySelector('.data12')];
 }
 function centre(tab='coverage',input){
   const [d,root]=panel('铁路数据中心','centre12');
   const q=s=>root.querySelector(s);
   let day=offsetDate(0),mode='all',selected=day,seq=0;
   const sample=input||trip;
   const fare={from:sample.from,to:sample.to,day:sample.day||day,code:sample.code||sample.train||'',seat:sample.seat||0};
   function draw(){
     seq++;
     root.innerHTML=`<div class="tabs12">${[['coverage','每日覆盖'],['changes','行程变化'],['fare','票价历史']].map(([k,s])=>'<button data-page="'+k+'" aria-pressed="'+(tab===k)+'">'+s+(k==='changes'&&unread().length?' · '+unread().length:'')+'</button>').join('')}</div><div class="main12"></div>`;
     const zone=q('.main12');
     if(tab==='coverage'){
       if(national10.failed){
          zone.innerHTML=railCoverage.card(railCoverage.failed(day),{scope:'centre'});
          return;
        }
        const f=national10,{info}=f,rows=coverage(f,day,mode);
       zone.innerHTML=`<section class="head12"><div class="split12"><b>全国列车计划</b><span>${info.version} 版</span></div>
         <div class="kpis12">${[[info.count,'车次'],[f.stations.length,'站名'],[info.calls,'停站']].map(([n,s])=>'<div><strong>'+number(n)+'</strong><small>'+s+'</small></div>').join('')}</div>
         <small>${sourceLink(info.url,'中国铁路 GTFS')} · 资料更新 ${info.updated}</small>
         <small>始发日期　${info.first} 至 ${info.last}</small></section>
         <div class="grid12">${field('查看起始日','day',day,'type="date" min="2000-01-08" max="2099-12-24"')}${pick('车次类型','mode',mode,[['all','全部列车'],['GDC','G / D / C'],['G','G 字头']])}</div>
         <div class="tabs12"><button data-step="-7">前 7 天</button><button data-step="0">今天</button><button data-step="7">后 7 天</button></div>
         <div class="bars12">${rows.map(r=>`<button data-day="${r.day}" aria-pressed="${r.day===selected}"><span>${r.day.slice(5)} 周${'日一二三四五六'[new Date(r.day).getUTCDay()]}</span><i><i style="width:${r.ratio}%"></i></i><b>${number(r.all)}</b><small class="${r.status==='已收录'?'':'warnD12'}">${r.status}</small></button>`).join('')}</div>
         <section class="card12"><b>${selected} 始发</b><p>G ${number(f.count(selected,'G'))}　D / C ${number(f.count(selected,'GDC')-f.count(selected,'G'))}　其他 ${number(f.count(selected)-f.count(selected,'GDC'))}</p></section>
         <p>按始发日统计，跨夜车按实际乘车日查找。少于包内同类单日峰值一半标为「较少」。资料齐全程度以 12306 为准，缺失不代表停运。</p>
         <button class="wide primary" data-update>时刻更新与恢复</button>${typeof plan13==='object'?'<button class="wide" onclick="openCross13()">多源核对与更新记录</button>':''}`;
       zone.onchange=e=>{const x=e.target;if(!x.checkValidity())return;if(x.name==='day')day=selected=x.value;else mode=x.value;draw();};
     }else if(tab==='changes'){
       const rows=upcoming().sort((a,b)=>Number(!!notes.get(signature(b))&&!notes.get(signature(b)).seen)-Number(!!notes.get(signature(a))&&!notes.get(signature(a)).seen));
       zone.innerHTML=`<section class="head12"><b>有 ${unread().length} 段需核对</b><p>更新或恢复计划时，自动比较未结束行程。只检测乘车区间的到发和中途停站，不修改乘车卡、车票或提醒。${unsaved?'空间不足，变化仅在本次打开时保留。':''}</p></section>
       ${rows.map(t=>{
         const n=notes.get(signature(t)),c=daybookDefaults(t);
         return `<section class="card12"><div class="split12"><b>${esc(t.train)}　${esc(t.day)}</b>${n?'<span class="warnD12">'+(n.seen?'已读':'待核对')+'</span>':''}</div>
         <h3>${esc(t.from)} → ${esc(t.to)}</h3>
         <p>乘车卡　${esc(c.dep||'待填')} → ${esc(c.arr||'待填')} ${esc(c.arrDay?.slice(5))}</p>
         ${n?'<strong>'+esc(n.summary)+'</strong><small>'+esc(n.version)+'</small><p class="lines12">'+esc(n.text)+'</p>':''}
         <p>${esc(check(t))}</p><div class="grid12"><button data-card="${Number(t.id)}">查看乘车卡</button>${n&&!n.seen?'<button data-seen="'+Number(t.id)+'">标为已读</button>':'<button data-book>去 12306 ↗</button>'}</div></section>`;
       }).join('')||'<p>尚无待出行车次。保存带车次的行程后，可在这里核对。</p>'}
       <button class="wide" data-update>检查时刻更新</button>`;
     }else{
       zone.innerHTML=`<form class="grid12">${field('出发站','from',fare.from)}${field('到达站','to',fare.to)}
       ${field('乘车日期','day',fare.day,'type="date"')}${seats(fare.seat)}
       <label class="full12">车次号（可留空）<input name="code" value="${esc(fare.code)}" maxlength="6" list="codes12"></label>
       <datalist id="codes12"></datalist>
       <button>查看本机记录</button><button class="primary" data-refresh>联网重新查价</button></form>
       <p>仅向 12306 发送日期与站点电报码。按同日同车次、同站对和席别对比，超过 15 分钟标为过期供参考。</p>
       <p role="status" class="status12"></p><div class="history12"></div>
       <details><summary>本机存储与清理</summary><p>最多保留 16 组较早联网查价和 16 组最近区段记录，空间不足时可能更少。清除后可见内置资料。</p><button data-clear>清除联网查价及历史</button></details>`;
       const form=q('form'),status=q('.status12');
       function readForm(){
         for(const [k,v] of new FormData(form))fare[k]=v.trim();
         fare.seat=Number(fare.seat);fare.code=fare.code.toUpperCase();
         fare.from=rail10.normalize(fare.from);fare.to=rail10.normalize(fare.to);
       }
       function results(){
         const {day,from,to,code,seat}=fare;
         let list=rail10.history(day,from,to,code);
         const codes=[...new Set(list.flatMap(p=>p.codes))].sort();
         q('#codes12').innerHTML=codes.map(n=>'<option value="'+esc(n)+'"></option>').join('');
         if(!code&&codes.length){
           fare.code=codes[0];form.elements.code.value= fare.code;
           list=rail10.history(day,from,to,fare.code);
         }
         const box=q('.history12');
         const line=typeof plan13==='object'?plan13.trend(day,from,to,fare.code,seat,list):'';
         if(!list.length||!codes.includes(fare.code)){box.innerHTML=line+'<p>暂无匹配查价记录。仅支持含今天在内 15 天内同日始发到达的 G / D / C，实际票价请查 12306。</p>';return;}
         const top=list[0],prev=list.slice(1).find(p=>p.trainNo===top.trainNo&&p.dep===top.dep&&p.arr===top.arr&&p.price?.[seat]);
         const delta=prev&&top.price?.[seat]?(top.price[seat]-prev.price[seat])/10:null;
         box.innerHTML=`<section class="head12"><div class="split12"><b>${esc(fare.code)}　${rail10.seats[seat]}</b><strong>${fmt(rail10.fare(top,seat))}</strong></div>
          <p>${delta===null?'缺少两次可比报价':delta===0?'与上次相同':'较上次'+(delta<0?'下降 ':'上涨 ')+fmt(Math.abs(delta))}</p>
          <small>只比较同一列车编号和到发时刻。无票价不按零元计。</small></section>${line}
          ${list.map(p=>`<section class="card12"><div class="split12"><b>${fmt(rail10.fare(p,seat))}</b><span class="${rail10.stale(p.at)?'warnD12':''}">${p.snapshot?'内置 · ':''}${!p.price?.[seat]?'未取得报价':rail10.stale(p.at)?'已过期':'15 分钟内'}</span></div>
          <small>${sourceLink(p.url,'12306')} · ${new Date(p.at+28800000).toISOString().slice(0,19).replace('T',' ')}</small><small>${p.dep?p.dep+' → '+p.arr:'该次查询未返回此车次'}</small></section>`).join('')}`;
       }
       results();
       form.oninput=()=>{seq++;status.textContent='条件已改，请重新查询';q('.history12').replaceChildren();q('[data-refresh]').disabled=false;};
       form.onsubmit=async e=>{
         e.preventDefault();readForm();const token=++seq;
         if(!fare.from||!fare.to||fare.from===fare.to||!date(fare.day)){status.textContent='请核对日期并填写不同车站。';return;}
         status.textContent='';q('[data-refresh]').disabled=false;
         if(e.submitter?.hasAttribute('data-refresh')){
           status.textContent='正在重新查价…';e.submitter.disabled=true;
           try{
             const requestedDay=fare.day;
             await rail10.get(requestedDay,fare.from,fare.to);
             refreshFares(requestedDay);
             if(seq!==token||!d.open)return;
             status.textContent='已更新查询记录。票价、余票请以 12306 为准。';
           }catch(err){if(seq===token)status.textContent=err.message;}
           if(seq!==token||!d.open)return;
           e.submitter.disabled=false;
         }
         results();
       };
     }
   }
   root.onclick=e=>{
     const b=e.target.closest('button');if(!b)return;const k=b.dataset;
     if(k.page){tab=k.page;draw();d.scrollTop=0;}
     if(k.day){selected=k.day;draw();}
     if('step'in k){const n=+k.step;day=selected=n?shift(day,n):offsetDate(0);draw();}
     if('update'in k){if(document.querySelector('#schedule11[open]'))closeRailDialog(d);else openSchedule11();}
     if(k.seen){const t=record.find(t=>t.id===+k.seen),n=t&&notes.get(signature(t));if(n){n.seen=true;flush();repaint();draw();}}
     if(k.card){closeRailDialog(d);const p=document.querySelector('#schedule11[open]');if(p)closeRailDialog(p);openHomeCard(+k.card);}
     if('book'in k)booking();
     if('clear'in k){
       if(!k.confirm){k.confirm='yes';b.textContent='再次点击确认清除';return;}
       rail10.clear();refreshFares();draw();q('.status12').textContent='已清除联网查价记录和历史。';
     }
   };
   const update=()=>{if(d.open&&tab!=='fare')draw();};
   window.addEventListener('schedule11change',update);
   d.addEventListener('close',()=>{seq++;window.removeEventListener('schedule11change',update);},{once:true});
   draw();
 }
 const selectedTrip=id=>record.find(r=>r.id===Number(id)&&!window.cancelled13?.(r))||trip;
 const minute='type="number" min="0" max="600" step="1"';
 const yuan='type="number" min="0" max="100000" step="0.01" placeholder="元"';
 const loc='maxlength="24" list="loc12" autocomplete="off"';
 function locationHint(form,e){
   const el=e.target;
   if(!el.matches('input[list=loc12]'))return;
   const n=el.value.trim().replace(/站$/,'');
   form.querySelector('datalist').innerHTML=n?national10.stations.filter(s=>s.includes(n)||rail10.city(s)===n).slice(0,22).map(s=>'<option value="'+esc(s)+'"></option>').join(''):'';
 }
 function readPair(form){
   const p=Object.fromEntries(new FormData(form));
   p.from=rail10.normalize(p.from.trim());p.to=rail10.normalize(p.to.trim());
   return p.from&&p.to&&p.from!==p.to&&rail10.codeOf(p.from)&&rail10.codeOf(p.to)?p:null;
 }
 function liveDialog(d,handler){
   window.addEventListener('schedule11change',handler);
   d.addEventListener('close',()=>window.removeEventListener('schedule11change',handler),{once:true});
 }
 function carry(d,l){
   trip={day:l.day,from:l.from,to:l.to,train:l.code,deadline:'',serviceDate:l.verified?l.day:''};
   question='';needsParse=false;invalidateDraft();closeRailDialog(d);go('plan');confirmTrip();
 }
 function showLeg(l,i){
   const span=l.arrDay===l.day?'':l.arrDay.slice(5)+' ';
   return `<div class="split12"><b>${esc(l.code)} · ${l.day.slice(5)}</b><strong>${fmt(rail10.fare(l))}</strong></div>
    <p>${esc(l.from)} ${l.dep} → ${esc(l.to)} ${span}${l.arr}</p>
    <small>${planner11.sourceInfo(l)}</small>
    <button class="wide" data-leg="${i}">带入首页核对车次</button>
   <button type="button" class="wide" data-work-leg="${i}">加入工作台或存为备选</button>`;
 }
 async function alternatives(p,active){
   const shared={from:p.from,to:p.to,order:'early',wait:30};
   const options=[];
   for(const type of ['same','city','one']){
     const minimum=serviceMinutes(p.time)+Number(p.ready)+(type==='city'?Number(p.cross):0);
     let list=[];
     for(let delta=Math.floor(minimum/1440);delta<=1;delta++){
       const cutoff=minimum-1440*delta-1;
       const data=await planner11.find({...shared,day:shift(p.day,delta),cutoff,tab:type==='one'?'one':'direct',near:type==='city'},active);
       if(!data||!active())return null;
       list=data.results.filter(c=>{
         const x=c.legs[0];
         return !(x.code===p.missed&&x.day===p.missedDay)&&(type!=='city'||x.from!==p.from||x.to!==p.to);
       }).sort((a,b)=>type==='one'?a.end-b.end:a.start-b.start).slice(0,type==='same'?3:2);
       if(list.length)break;
     }
     options.push({type,list,minimum});
   }
   return options;
 }
 function rescue(id){
   const t=selectedTrip(id),day=t.day>offsetDate(0)?t.day:offsetDate(0);
   const c=daybookDefaults(t),time=day===t.day&&c.dep&&(day!==offsetDate(0)||c.dep>rightNow())?c.dep:rightNow();
   const [d,root]=panel('错过列车应急','rescue12');
   root.innerHTML=`<form class="grid12">
     ${field('当前车站','from',t.from,loc)}${field('原到达站','to',t.to,loc)}
     ${field('出行日期','day',day,'type="date" min="'+offsetDate(0)+'"')}${field('从几点开始','time',time,'type="time"')}
     ${field('进站预留（分）','ready',20,minute)}${field('换站另加（分）','cross',60,minute)}
     <datalist id="loc12"></datalist><button class="primary full12">寻找替代方案</button></form>
     <p>若已误车，请尽快联系车站或铁路 12306 核对改签资格及可用余票。这里仅查计划，不改动原票。</p>
     <button class="wide" onclick="booking()">去 12306 办理 ↗</button>
     <div class="output12" aria-live="polite"></div>`;
   const form=root.querySelector('form'),out=root.querySelector('.output12');
   let seq=0,links=[];
   form.oninput=e=>{seq++;locationHint(form,e);out.textContent='条件已改，请重新查找';};
   async function run(){
     const token=++seq,active=()=>seq===token&&d.open;
     const p=readPair(form);
     if(!p||!form.checkValidity()||!date(p.day)){out.textContent='请检查日期和站名，填写实际出发和到达车站。';return;}
     if(p.day===offsetDate(0)&&p.time<rightNow())form.elements.time.value=p.time=rightNow();
     if(p.from===rail10.normalize(t.from)&&p.to===rail10.normalize(t.to)){p.missedDay=t.day;p.missed=t.train;}
     out.textContent='正在查找下一班、同城站及换乘方案…';
     const data=await alternatives(p,active);if(!active()||!data)return;
     links=[];
     out.innerHTML='<p>直达按发车先后，一次换乘按到达先后。无结果自动查次日。二等座为参考价，未含接驳。</p>'+data.map(({type,list,minimum})=>{
       const first=shift(p.day,Math.floor(minimum/1440)).slice(5)+' '+clock(minimum);
       return `<h3>${({same:'原站直达',city:'同城其他车站',one:'一次换乘'})[type]}</h3>
       <small>最早发车　${first}${type==='one'?' · 换乘至少 30 分钟':type==='city'?' · 请核对交通时间':''}</small>
       ${list.map(c=>'<section class="card12">'+c.legs.map((l,i)=>(i?'<p class="warnD12">同站换乘 '+(l.start-c.legs[i-1].end)+' 分钟</p>':'')+showLeg(l,links.push(l)-1)).join('')+'</section>').join('')||'<p>暂未找到可用计划，建议直接查询 12306。</p>'}`;
     }).join('');
   }
   out.onclick=e=>{
   const k=e.target.closest('button')?.dataset;if(!k)return;
   if('workLeg'in k)return planner18.fromResults([links[k.workLeg]]);
   const l=links[k.leg];if(l)carry(d,l);
  };
   form.onsubmit=e=>{e.preventDefault();run();};liveDialog(d,run);run();
 }
 function expense(id){
   const [d,root]=panel('全程费用比较','cost12');
   const context=id&&Array.isArray(id.legs)?id:null,t=context||selectedTrip(id);
   const day=context?t.legs[0].day:t.day,from=context?t.legs[0].from:t.from,to=context?t.legs.at(-1).to:t.to;
   const prices=rail10.route(day,rail10.normalize(from),rail10.normalize(to)).flatMap(q=>q.price.map((n,i)=>n?{name:q.code+' '+q.dep+' '+rail10.seats[i]+' ¥'+n/10,price:n/10,source:q.asOf,code:q.code,legs:[q]}:null).filter(Boolean));
   const valid=v=>v.legs.every(l=>!rail10.expired(l)),choices=prices.filter(valid);
   if(context&&t.cost!=null&&valid(t))choices.unshift({name:t.legs.map(l=>l.code).join(' + ')+' '+rail10.seats[t.seat]+' ¥'+t.cost,price:t.cost,source:t.legs.map(l=>l.asOf).filter(Boolean).join(' / '),legs:t.legs});
   if(t.train)choices.sort((a,b)=>Number(b.code===t.train)-Number(a.code===t.train));
   const indices=[choices.length?0:-1,choices.findIndex(k=>k.code!==choices[0]?.code)],ops=[[-1,'手动填票价'],...choices.map((v,i)=>[i,v.name])];
   const labels=['火车票','地铁','公交','打车','其他'];
   root.innerHTML=`<section class="head12"><b>${esc(from)} → ${esc(to)}</b><small>${esc(day)} · 一人单程，金额单位为元</small>
    <div class="kpis12"><span>方案 A<strong>—</strong></span><span>方案 B<strong>—</strong></span></div><b role="status"></b></section>
    <form>${indices.map((i,k)=>`<section class="card12">${pick('方案 '+(k?'B':'A')+' · 车次与席别','option'+k,i,ops)}
     <small></small><div class="grid12">${labels.map((s,j)=>field(s,'v'+k+j,j?'0':choices[i]?.price??'',yuan)).join('')}</div></section>`).join('')}</form>
    <p>仅带入 15 分钟内有效成人报价。填写两端接驳合计，未使用的项目填 0。选手动可填其他区段或联程合计。费用不写入实际账本。</p>
    <details class="oldCost14"></details>`;
   const form=root.querySelector('form'),view=root.querySelectorAll('strong'),result=root.querySelector('[role=status]');
   function total(){
     const sums=indices.map((_,k)=>{
       const fields=labels.map((s,j)=>form.elements['v'+k+j]);
       const sum=fields.every(f=>f.value!==''&&f.validity.valid)?fields.reduce((n,f)=>n+Math.round(100*f.valueAsNumber),0):null;
       view[k].textContent=sum===null?'待填':fmt(sum/100);return sum;
     });
     const [a,b]=sums;
     result.textContent=a===null||b===null?'请补齐两组费用':a===b?'两种方案费用相同':'方案 '+(a<b?'A':'B')+' 省 '+fmt(Math.abs(a-b)/100);
   }
   function select(k){
     const index=Number(form.elements['option'+k].value),f=form.elements['v'+k+'0'],c=choices[index];
     f.readOnly=!!c&&valid(c);f.value=f.readOnly?c.price:'';form.querySelectorAll('.card12 small')[k].textContent=f.readOnly?'12306 · '+c.source:'按实际票面或预算填写';
   }
   form.oninput=total;form.onchange=e=>{if(e.target.matches('select'))select(+e.target.name.slice(-1));total();};
   function expire(){
     const old=prices.filter(v=>!valid(v)),box=root.querySelector('.oldCost14');
     box.hidden=!old.length;box.innerHTML='<summary>已过期参考价 · '+old.length+' 条</summary>'+old.map(v=>'<p>'+esc(v.name)+' · '+esc(v.source)+'</p>').join('');
     for(const k of [0,1]){
       const pick=form.elements['option'+k];
       for(const opt of pick.options)if(opt.value!=='-1')opt.disabled=!valid(choices[opt.value]);
       if(pick.value!=='-1'&&!valid(choices[pick.value])){
         pick.value='-1';select(k);form.querySelectorAll('.card12 small')[k].textContent='票价已过期，已移出合计。请查价或手填。';
       }
     }
     total();
   }
   form.onsubmit=e=>e.preventDefault();select(0);select(1);expire();
   window.addEventListener('fare14expired',expire);
   d.addEventListener('close',()=>window.removeEventListener('fare14expired',expire),{once:true});
 }
 function commute(id){
   const t=selectedTrip(id),prev=id==null&&read(commuteKey)||{};
   const [d,root]=panel('铁路通勤助手','commute12');
   root.innerHTML=`<form class="grid12">
    ${field('家附近的站','from',prev.from||t.from,loc)}${field('公司附近的站','to',prev.to||t.to,loc)}<datalist id="loc12"></datalist>
    ${field('上班前到站','arrival',prev.arrival||'09:00','type="time"')}${field('下班后发车','departure',prev.departure||'18:00','type="time"')}
    ${field('通勤日','day',t.day>=offsetDate(0)?t.day:offsetDate(0),'type="date" min="'+offsetDate(0)+'"')}${seats(prev.seat||0)}
    ${field('本月通勤天数','days',prev.days||22,'type="number" min="1" max="31"')}${field('每天接驳（元）','extra',prev.extra||0,yuan)}
    <button class="primary full12">查往返与月预算</button></form>
    <p>查看同站往返，月预算按所选日往返价格估算。可切换常用车次，缺价时手填单程金额。</p><div class="output12"></div>`;
   const form=root.querySelector('form'),out=root.querySelector('.output12');
   form.oninput=e=>{locationHint(form,e);out.textContent='条件已改，请重新查询。';};
   function run(){
     const p=readPair(form);
     if(!p||!date(p.day)||!form.checkValidity()||p.arrival>=p.departure){out.textContent='请核对车站、日期和通勤时段，返程发车须晚于到站时间。';return;}
     if(+p.days>new Date(Date.UTC(+p.day.slice(0,4),+p.day.slice(5,7),0)).getUTCDate()){out.textContent='通勤天数超过当月天数。';return;}
     const legs=[0,1].map(k=>planner11.search({day:p.day,from:k?p.to:p.from,to:k?p.from:p.to,deadline:k?'':p.arrival,cutoff:k?serviceMinutes(p.departure)-1:-1}).results.map(c=>c.legs[0]).filter(l=>l.arrDay===p.day).sort((a,b)=>k?a.start-b.start:b.start-a.start));
     const options=legs.map((list,k)=>{
       const idx=list.findIndex(l=>l.code===prev['train'+k]);
       const ops=list.map((l,i)=>[i,l.code+'　'+l.dep+' → '+l.arr+(p.day===offsetDate(0)&&l.dep<=rightNow()?' · 已过点':'')]);
       return `<section class="card12">${pick(k?'下班返程':'上班去程','leg'+k,idx<0?0:idx,ops.length?ops:[[-1,'暂无符合条件的直达计划']])}
       <small></small>${field('单程金额（元）','price'+k,'',yuan)}
       ${list.length?'<button class="wide" data-pick="'+k+'">带入首页核对</button>':''}</section>`;
     });
     out.innerHTML=`<section class="head12"><b>${p.day.slice(0,7)} · ${+p.days} 天</b><div class="split12"><span>月预算</span><strong></strong></div><small></small></section>
     ${options.join('')}<div class="grid12"><button data-save>保存为常用</button><button data-remove>清除常用</button></div>
     <p role="status"></p><p>最多保存一组常用站对、时段、车次和预算参数到本机。需另查每个实际出行日的时刻和票价。</p>`;
     const current=k=>legs[k][+out.querySelector('[name=leg'+k+']').value];
     const prices=[0,1].map(k=>out.querySelector('[name=price'+k+']'));
     function choose(k){
       const l=current(k),amount=rail10.fresh(l,+p.seat),old=rail10.fare(l,+p.seat);
       out.querySelectorAll('.card12 small')[k].innerHTML=l?planner11.sourceInfo(l)+(amount?'':old?' · 历史 '+fmt(old)+' 不计入预算，请手填':' · 待填票价'):'可手填费用估算预算';
       prices[k].value=amount??'';prices[k].readOnly=!!amount;
     }
     const status=out.querySelector('[role=status]');
     function total(){
       const ok=prices.every(f=>f.validity.valid&&Number.isFinite(f.valueAsNumber));
       const cash=ok?prices.reduce((a,f)=>a+Math.round(f.valueAsNumber*100),Math.round(p.extra*100)):0;
       out.querySelector('.head12 strong').textContent=ok?fmt(cash*(+p.days)/100):'待填金额';
       const a=current(0),b=current(1);
       out.querySelector('.head12 small').textContent=(ok?'每日 '+fmt(cash/100):'请核对去返金额')+(a&&b?' · 每日车上 '+serviceDuration(a.end-a.start+b.end-b.start):'');
     }
     out.oninput=()=>{total();status.textContent='';};out.onchange=e=>{if(e.target.matches('select'))choose(+e.target.name.slice(-1));total();};
     out.onclick=e=>{
       const k=e.target.closest('button')?.dataset;if(!k)return;
       if('pick'in k)carry(d,current(+k.pick));
       if('save'in k){
         Object.assign(prev,p,{train0:current(0)?.code,train1:current(1)?.code});
         status.textContent=write(commuteKey,prev)?'已保存，下一次自动带入常用通勤条件。':'设备空间不足，未保存。';
       }
       if('remove'in k){
         for(const n of Object.keys(prev))delete prev[n];
         status.textContent=write(commuteKey,null)?'已清除本机常用通勤。':'无法清除，请检查存储权限。';
       }
     };
     choose(0);choose(1);total();
     form.expire14=()=>{if(!out.contains(prices[0]))return;for(const k of [0,1])if(prices[k].readOnly&&rail10.expired(current(k)))choose(k);total();};
   }
   const expire=()=>form.expire14?.();
   window.addEventListener('fare14expired',expire);
   d.addEventListener('close',()=>window.removeEventListener('fare14expired',expire),{once:true});
   form.onsubmit=e=>{e.preventDefault();run();};liveDialog(d,run);run();
 }
 return {snapshot,difference,compareUpdate,prune,coverage,centre,badge,check,rescue,alternatives,expense,commute,refreshFares};
})();
function openData12(tab,input){data12.centre(tab,input);}
function openRescue12(id){data12.rescue(id);}
function openCost12(id){data12.expense(id);}
function openCommute12(id){data12.commute(id);}
function checkTrip12(t){return data12.check(t);}
function dataBadge12(){return data12.badge();}
