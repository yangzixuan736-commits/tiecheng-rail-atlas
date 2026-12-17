// Shared data is deliberately limited to the editable travel ledger. No AI chat,
// credentials, seat numbers, GPS traces, order numbers or images are copied.
const planner18=(()=>{
 'use strict';
 const KEY='tc-planner18',DAY=86400000,types=['铁路','公交','地铁','酒店','景点','步行','餐饮','其他'],states=['待取票据','待提交','已提交','已到账','退回'];
 const seed=()=>({v:1,plans:[],active:'',claims:[],watch:[]});
 const uid=()=>Date.now().toString(36)+'-'+Array.from(crypto.getRandomValues(new Uint32Array(2)),n=>n.toString(36)).join('');
 const text=(s,n=64,z=false)=>typeof s==='string'&&s.length<=n&&(z||!!s.trim())&&!/[\x00-\x1f\x7f]/.test(s);
 const number=n=>Number.isInteger(n)&&n>=0&&n<=999999999;
 const date=s=>typeof s==='string'&&/^20\d\d-\d\d-\d\d$/.test(s)&&isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
 const time=s=>typeof s==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s);
 const when=s=>typeof s==='string'&&s.length===16&&s[10]==='T'&&date(s.slice(0,10))&&time(s.slice(11));
 const plus=(d,n)=>new Date(Date.parse(d)+DAY*n).toISOString().slice(0,10),diff=(a,b)=>(Date.parse(b)-Date.parse(a))/DAY;
 const shift=(s,n)=>new Date(Date.parse(s+'Z')+n*60000).toISOString().slice(0,16);
 const unique=(a,max,fn)=>Array.isArray(a)&&a.length<=max&&a.every(x=>x&&typeof x.id==='string'&&/^[a-z0-9-]{1,44}$/.test(x.id)&&fn(x))&&new Set(a.map(x=>x.id)).size===a.length;
 const shape=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join(' ')===keys.split(' ').sort().join(' ');
 const validCore=i=>(shape(i,'id kind title start end from to cost')||
  (shape(i,'id kind title start end from to cost source asOf')&&i.kind==='铁路'&&['GTFS','12306','乘车卡'].includes(i.source)&&text(i.asOf,60)))&&
  types.includes(i.kind)&&text(i.title)&&when(i.start)&&when(i.end)&&i.start<i.end&&text(i.from,40,true)&&text(i.to,40,true)&&(i.cost===null||number(i.cost));
 const validSnap=s=>s===null||shape(s,'dep arr arrDay stops')&&time(s.dep)&&time(s.arr)&&date(s.arrDay)&&Array.isArray(s.stops)&&s.stops.length<200&&s.stops.every(v=>text(v,40));
 const trainCode=s=>typeof s==='string'&&/^[A-Z0-9][A-Z0-9/-]{0,19}$/.test(s);
 // An option is a rail snapshot, never another plan or a purchased ride.
 const railKey=i=>JSON.stringify([i.start.slice(0,10),i.title.trim().toUpperCase(),stationName(i.from),stationName(i.to)]);
 const transport=i=>['铁路','地铁','公交','步行'].includes(i.kind);
 const endpoints=i=>!!stationName(i.from)&&!!stationName(i.to);
 const plain=({options,previous,...i})=>i;
 function validItem(i){
  if(!Object.hasOwn(i,'options'))return validCore(i);
  return validCore(plain(i))&&i.kind==='铁路'&&unique(i.options,12,r=>validCore(r)&&r.kind==='铁路'&&endpoints(r))&&
   i.options.length>0&&(!Object.hasOwn(i,'previous')||i.options.some(r=>r.id===i.previous));
 }
 function validList(rows){
  if(!unique(rows,200,validItem))return false;
  const ids=new Set(rows.map(i=>i.id)),keys=new Set(rows.filter(i=>i.kind==='铁路').map(railKey));
  for(const item of rows)for(const r of item.options||[]){
   const k=railKey(r);
   if(ids.has(r.id)||keys.has(k))return false;
   ids.add(r.id);keys.add(k);
  }
  return true;
 }
 function valid(x){
  try{
   return !!(shape(x,'v plans active claims watch')&&x.v===1&&
    unique(x.plans,80,p=>shape(p,'id title budget items')&&text(p.title,40)&&(p.budget===null||number(p.budget))&&validList(p.items))&&
    (x.plans.length?x.plans.some(p=>p.id===x.active):x.active==='')&&
    unique(x.claims,1000,c=>shape(c,'id title day cost state')&&text(c.title)&&date(c.day)&&number(c.cost)&&c.cost>0&&states.includes(c.state))&&
    unique(x.watch,120,w=>shape(w,'id train day from to base version')&&trainCode(w.train)&&date(w.day)&&text(w.from,40)&&text(w.to,40)&&w.from!==w.to&&validSnap(w.base)&&text(w.version,64,true))&&checkBackupPrivacy(x));
  }catch{return false;}
 }
 // Keep the exact source text out of the record and backup. A form, drag or
 // comparison must never overwrite a newer edit or a just-imported plan.
 const snapshots=new WeakMap();
 function load(){
  try{
   const raw=localStorage.getItem(KEY),x=raw===null?seed():JSON.parse(raw);
   if(!valid(x))return null;
   snapshots.set(x,raw);return x;
  }catch{return null;}
 }
 const active=x=>x?.plans.find(p=>p.id===x.active);
 const h=s=>esc(String(s??'')),yen=c=>c==null?'待核价':'¥'+(c/100).toFixed(2).replace(/\.00$/,'');
 function cents(s){
  const v=s.trim();if(!v)return null;
  if(!/^\d{1,7}(\.\d{1,2})?$/.test(v))return NaN;
  const [whole,fraction='']=v.split('.');
  return Number(whole)*100+Number(fraction.padEnd(2,'0'));
 }
 const short=s=>s.slice(5).replace('T',' '),span=i=>short(i.start)+' – '+(i.start.slice(0,10)===i.end.slice(0,10)?i.end.slice(11):short(i.end));
 const field=(k,label,v='',type='text',max=64)=>'<label>'+h(label)+'<input name="'+k+'" type="'+type+'" maxlength="'+max+'" value="'+h(v)+'"'+(type==='number'?' inputmode="decimal" min="0" max="9999999.99" step=".01"':'')+'></label>';
 const money=(k,label,v)=>field(k,label+'（元）',v==null?'':v/100,'number');
 const select=(k,label,opts,v)=>'<label>'+h(label)+'<select name="'+k+'">'+opts.map(o=>{const [key,name]=Array.isArray(o)?o:[o,o];return '<option value="'+h(key)+'"'+(String(v)===String(key)?' selected':'')+'>'+h(name)+'</option>';}).join('')+'</select></label>';
 const pair=(...a)=>'<div class="w18pair">'+a.join('')+'</div>';
 const btn=(act,label,main=false,more='')=>'<button type="button" data-x18="'+act+'"'+(main?' class="w18primary"':'')+more+'>'+h(label)+'</button>';
 const muted=s=>'<small>'+h(s)+'</small>';
 const hero=(cap,title,detail='')=>'<div class="w18hero"><small>'+h(cap)+'</small><strong>'+h(title)+'</strong>'+muted(detail)+'</div>';
 function panel(id,title,html=''){
  const d=toolDialog08(title,'<section class="w18">'+html+'</section>',id);
  const q=s=>d.querySelector(s),box=q('.w18');
  const on=(k,fn)=>{const b=q('[data-x18="'+k+'"]');if(b)b.onclick=fn;};
  const error=s=>{const el=q('[data-err18]');if(el){el.textContent=s;el.scrollIntoView({block:'nearest'});}else msg(s);};
  return {d,box,q,on,error,close:()=>closeRailDialog(d)};
 }
 const err='<div data-err18 role="status"></div>';
 const invalid=()=>msg('旅行数据无法读取，请先核对本地备份。未覆盖原资料。');
 const staleMessage='本机工作台已变化，请重新打开核对，未覆盖新记录。';
 function save(x,error=msg){
  const fail=s=>{refresh();error(s);return false;};
  if(!valid(x))return fail('未保存，请核对时间、金额及文本，勿填密钥。每份方案最多 200 项，最多 80 份。');
  try{
   if(snapshots.get(x)!==localStorage.getItem(KEY))return fail(staleMessage);
   localStorage.setItem(KEY,JSON.stringify(x));
  }catch{return fail('本机存储不可用或空间不足，修改未保存。');}
  refresh();return true;
 }
 const screens=new Map();
 function mount(id,title,render){
  const p=panel(id,title);
  function draw(){
   if(!p.d.open||!p.d.isConnected){if(screens.get(id)===draw)screens.delete(id);return;}
   const x=load();
   if(!x){p.box.textContent='旅行数据无法读取，已保留原资料。请核对本地备份。';return;}
   const top=p.d.scrollTop;render(p,x);p.d.scrollTop=top;
  }
  screens.set(id,draw);
  p.d.addEventListener('close',()=>{if(screens.get(id)===draw)screens.delete(id);},{once:true});
  draw();
 }
 function refresh(){
  for(const fn of screens.values())fn();
  if(typeof light18==='object')light18.refreshNext();
 }
 // Only the active plan's primary segments are eligible. No alternatives or receipts.
 function nextRail(now){
  const rows=active(load())?.items||[];
  return rows.filter(r=>r.kind==='铁路'&&r.start>=now&&endpoints(r)).sort(chronological)[0];
 }
 function form(id,title,fields,accept,remove=null,after=null){
  const initial=load();if(!initial)return invalid();
  const p=panel(id,title,'<form>'+fields+err+'<button type="submit" class="w18primary">确认保存</button>'+(remove?btn('remove','删除'):'')+'</form>');
  function submit(deleting){
   if(!p.d.open||!p.d.isConnected)return;
   const x=load();
   if(!x||snapshots.get(initial)!==snapshots.get(x))return p.error(staleMessage);
   const values=Object.fromEntries(new FormData(p.q('form')));
   let ok;
   try{ok=deleting?remove(x):accept(x,values,p.error);}
   catch(e){return p.error(e.message||'未保存，请检查安排。');}
   if(ok&&save(x,p.error)){p.close();if(after)after(x,deleting);}
  }
  p.q('form').onsubmit=e=>{e.preventDefault();submit(false);};
  p.on('remove',()=>{if(confirm('确认删除？此操作不可撤销。'))submit(true);});
  return p;
 }
 function totals(items){
  let known=0,unknown=0;
  for(const i of items)if(i.cost==null)unknown++;else known+=i.cost;
  return {known,unknown};
 }
 const costOf=items=>totals(items).known;
 const chronological=(a,b)=>a.start.localeCompare(b.start);
 const railRows=items=>items.flatMap(i=>i.kind==='铁路'?[i,...(i.options||[])]:[]);
 function railItem(leg,seat=0){
  const day=leg.day||leg.date,at=leg.at;
  const asOf=leg.verified?(Number.isSafeInteger(at)?new Date(at+28800000).toISOString().slice(0,16).replace('T',' '):leg.asOf||day):currentVersion();
  const price=leg.price?.[seat];
  const cost=!leg.conflict&&Number.isInteger(price)&&price>0&&!rail10.expired(leg)?price*10:null;
  const r={id:uid(),kind:'铁路',title:leg.code,from:leg.from,to:leg.to,start:day+'T'+leg.dep,end:(leg.arrDay||day)+'T'+leg.arr,
   cost,source:leg.verified?'12306':'GTFS',asOf:String(asOf).slice(0,60)};
  if(!validCore(r)||!endpoints(r)||!trainCode(r.title))throw Error('缺少车次、车站或有效到发日期，请重新核对。');
  return r;
 }
 function appendRows(p,rows,target=''){
  if(!p||!rows.length||rows.some(i=>!validCore(i)))throw Error('请检查原方案、日期和费用。');
  const keys=new Set(railRows(p.items).map(railKey));
  for(const row of rows)if(row.kind==='铁路'){
   const k=railKey(row);
   if(keys.has(k))throw Error('该日期、车次和区间已在主行程或备选中，本次未重复添加。');
   keys.add(k);
  }
  let next;
  if(target){
   const parent=p.items.find(i=>i.id===target);
   if(parent?.kind!=='铁路'||rows.length!==1||rows[0].kind!=='铁路'||!endpoints(rows[0]))throw Error('备选须对应一段铁路，请补齐两站。');
   if(parent.options?.length>=12)throw Error('每段最多保留 12 趟备选，请先整理。');
   next=p.items.map(i=>i===parent?{...i,options:[...(i.options||[]),rows[0]]}:i);
  }else next=[...p.items,...rows].sort(chronological);
  if(!validList(next))throw Error('请检查重复记录及容量，每份方案最多 200 项。');
  p.items=next;
 }
 // Preview and confirmation use the same immutable proposed list. Keep the
 // former primary in the same option slot so an undo also survives a restart.
 function swap(items,id,choice,undo=false){
  const a=items.find(i=>i.id===id),b=a?.options?.find(i=>i.id===choice);
  if(!b||undo&&a.previous!==choice)throw Error('备选已变化，请重新打开。');
  const next={...b,options:a.options.map(o=>o===b?plain(a):o)};
  if(!undo)next.previous=a.id;
  return items.map(i=>i===a?next:i);
 }
 function link(a,b){
  const gap=(Date.parse(b.start+'Z')-Date.parse(a.end+'Z'))/60000;
  const rail=a.kind==='铁路'&&b.kind==='铁路';
  const at=stationName(a.to),from=stationName(b.from),same=at===from;
  if(!at||!from)return {warn:true,note:'衔接地点待补 · '+a.title+' → '+b.title};
  const line=at+(same?'':' → '+from);
  if(gap<0)return {warn:true,note:'时间重叠 · '+line+' · 前段到达比后段出发晚 '+(-gap)+' 分钟'};
  if(rail&&same&&a.title===b.title&&trainCode(a.title)&&gap<=60)
   return {warn:false,note:'同车分段 · '+line+' 停站 '+gap+' 分钟，请核对车次和座位'};
  if(rail){
   if(!same)return {warn:true,note:'跨站衔接 '+gap+' 分钟 · '+line+'，请补核交通和安检用时'};
   const reserve=copilot16.reserve(true);
   return {warn:gap<reserve,note:'同站衔接 '+gap+' 分钟 · '+line+(gap<reserve?'，低于个人预留 '+reserve+' 分钟':'，停检待核实')};
  }
  const kind=a.kind+' → '+b.kind;
  return {warn:!same||gap===0,note:kind+' · 间隔 '+gap+' 分钟 · '+line+(!same?'，请核对接驳距离':gap===0?'，未留接驳时间':'，请核对步行用时')};
 }
 const linkNote=(a,b)=>link(a,b).note;
 function connections(items){
  const list=items.filter(transport).sort(chronological);
  return list.slice(1).map((b,n)=>({a:list[n],b,...link(list[n],b)}));
 }
 function issues(items){
  const result=[];
  for(let j=0;j<items.length;j++){
   const i=items[j],prev=items[j-1];
   if(prev&&prev.start>i.start)result.push('第 '+(j+1)+' 项顺序与日期不符，请按时间排序');
   if(transport(i)&&!endpoints(i))result.push(i.title+' · 缺少出发地或目的地');
   for(let k=0;k<j;k++){
    const v=items[k];
    if(v.start<i.end&&i.start<v.end&&((v.kind==='酒店')===(i.kind==='酒店')))result.push('时间重叠 · '+v.title+' / '+i.title);
   }
  }
  for(const r of connections(items))if(r.warn&&!r.note.startsWith('时间重叠')&&!r.note.includes('待补'))result.push(r.note);
  return result;
 }
 function editPlan(p){
  form('w18meta',p?'调整方案':'新建旅行',field('title','旅行名称',p?.title||'我的旅行','text',40)+money('budget','总预算，可留空',p?.budget),(x,v,fail)=>{
   const data={title:v.title.trim(),budget:cents(v.budget)};
   if(!text(data.title,40))return fail('请填写旅行名称');
   if(p){const a=x.plans.find(a=>a.id===p.id);if(!a)return fail('原方案已更改，请重新打开');Object.assign(a,data);}
   else{x.active=uid();x.plans.unshift({...data,id:x.active,items:[]});}
   return true;
  },p?x=>{x.plans=x.plans.filter(a=>a.id!==p.id);x.active=x.plans[0]?.id||'';return true;}:null);
 }
 function newPlan(x,title){
  const p={id:uid(),title,budget:null,items:[]};
  x.plans.unshift(p);x.active=p.id;return p;
 }
 // Explicit copy only. Keep the experimental evidence outside the v1 ledger.
 function addExperiment(s,canSave,after){
  const {row:r,q}=s,rows=[];
  const at=m=>compareA10.stamp(q.day,m);
  const other=(title,from,to,start,end,cost)=>{
   if(end<=start)return cost===0;
   rows.push({id:uid(),kind:'其他',title,from,to,start:at(start),end:at(end),cost});
   return true;
  };
  try{
   if(r.status!=='plan'||!canSave())return msg('请先重新核对实验方案。');
   if(q.door&&!other('首段接驳与进站',q.first.place||'出发地',r.legs[0].from,r.out,r.legs[0].start,q.first.c))
    return msg('首段用时为零，请补充用时或明确填写免费。');
   r.legs.forEach((leg,i)=>{
    if(i&&r.cross)other('跨站衔接窗口',r.legs[0].to,leg.from,r.legs[0].end,leg.start,r.crossFee);
    rows.push({...railItem(leg),cost:r.fares[i].c});
   });
   if(q.door&&!other('末段接驳',r.legs.at(-1).to,q.last.place||'目的地',r.legs.at(-1).end,r.home,q.last.c))
    return msg('末段用时为零，请补充用时或明确填写免费。');
  }catch{return msg('依据不可用，请重新比较。');}
  const name=(r.legs[0].from+' → '+r.legs.at(-1).to).slice(0,40);
  form('w18experiment','新建工作台方案',field('title','方案名称',name,'text',40)+
   muted('复制为独立计划，不代表已购票。接驳列为其他安排，跨站窗口包含候车，工作台仍按原有预留提示。修改计划不会改动保存时的依据。')+
   rows.map(i=>'<article><b>'+h(i.title)+' · '+yen(i.cost)+'</b>'+muted(route(i))+muted(i.start.replace('T',' ')+' → '+i.end.replace('T',' '))+'</article>').join(''),(x,v,fail)=>{
    if(!canSave())return fail('计算依据已变化，请重新比较。');
    if(x.plans.some(p=>p.id===s.id))return fail('这份计算依据已经加入工作台，请查看原方案。');
    if(!text(v.title.trim(),40))return fail('请填写方案名称。');
    const p=newPlan(x,v.title.trim());p.id=x.active=s.id;p.budget=q.budget;
    appendRows(p,rows);return true;
   },null,after);
 }
 function showBoard(){
  const d=document.getElementById('planner18');
  if(d?.open&&d===Array.from(document.querySelectorAll('dialog[open]')).at(-1)){d.scrollTop=0;return;}
  open();
 }
 function edit(p,i=null,parent=null,initial=null){
  const seedRow=i||initial||parent;
  const start=seedRow?.start||p?.items.slice().sort(chronological).at(-1)?.end||offsetDate(0)+'T09:00';
  const end=seedRow?.end||shift(start,60);
  const row=(name,label,s)=>pair(field(name,label+'日期',s.slice(0,10),'date'),field(name+'T',label+'时刻',s.slice(11),'time'));
  const option=!!parent,locked=option||i?.options;
  const title=option?(i?'编辑备选车次':'手动添加备选'):i?'编辑安排':initial?'手动补录跨夜列车':'新增安排';
  const panel=form('w18edit',title,
   (locked?muted('铁路 · '+(option?'备选不计入预算':'切换车次请使用备选比较')):select('kind','类别',types,seedRow?.kind))+
   field('title','名称或车次',i?.title)+pair(field('from','出发地或地点',seedRow?.from,'text',40),field('to','目的地',seedRow?.to,'text',40))+
   row('s','开始',start)+row('e','结束',end)+btn('nextDay','结束日期设为次日')+
   money('cost','预计费用，可留空',i?.cost)+muted('北京时间 · 留空待核价，免费填 0。'+(initial?'将加入「'+(p?.title||'我的旅行')+'」。':'')+
   (i?.source?'只改费用保留来源。改动区间、车次或时刻后标为手填。':'酒店可与游玩时段重叠。')),(x,v,fail)=>{
    const a=p?x.plans.find(r=>r.id===p.id):newPlan(x,'我的旅行');
    if(!a)return fail(staleMessage);
    const o={id:i?.id||uid(),title:v.title.trim(),kind:locked?'铁路':v.kind,start:v.s+'T'+v.sT,end:v.e+'T'+v.eT,from:v.from.trim(),to:v.to.trim(),cost:cents(v.cost)};
    if(!validCore(o))return fail('请填写名称，检查费用并确保结束时间晚于开始时间，跨夜请选择次日。');
    if((option||i?.options)&&!endpoints(o))return fail('请补全两端车站。');
    if(!i){appendRows(a,[o],parent?.id);return true;}
    const same=['kind','title','from','to','start','end'].every(k=>o[k]===i[k]);
    if(same&&i.source)Object.assign(o,{source:i.source,asOf:i.asOf});
    if(o.kind==='铁路'&&railRows(a.items).some(r=>r.id!==o.id&&railKey(r)===railKey(o)))return fail('该车次和区间已在方案内，请勿重复添加。');
    const target=a.items.find(r=>r.id===(parent||i).id);
    if(!target||option&&!target.options?.some(r=>r.id===i.id))return fail(staleMessage);
    if(option){
     target.options=target.options.map(r=>r.id===i.id?o:r);
     if(target.previous===o.id)delete target.previous;
    }else{
     Object.assign(target,o);
     if(!same){delete target.source;delete target.asOf;delete target.previous;a.items.sort(chronological);}
    }
    return true;
   },i?x=>{
    const a=x.plans.find(r=>r.id===p.id);
    if(!a)return false;
    if(!option)a.items=a.items.filter(r=>r.id!==i.id);
    else{
     const target=a.items.find(r=>r.id===parent.id);
     target.options=target.options.filter(r=>r.id!==i.id);
     if(!target.options.length)delete target.options;
     if(target.previous===i.id)delete target.previous;
    }
    return true;
   }:null,initial?showBoard:null);
  panel?.on('nextDay',()=>{
   const d=panel.q('[name=s]').value;
   if(!date(d)||!date(plus(d,1)))return panel.error('请先填写有效开始日期。');
   panel.q('[name=e]').value=plus(d,1);
  });
 }
 function importRide(p){
  const signature=(t,c)=>JSON.stringify([t.day,t.train,t.from,t.to,c.dep,c.arrDay,c.arr]);
  const list=record.filter(t=>!window.cancelled13?.(t)&&t.train&&date(t.day)).map(t=>{
   const c=daybookDefaults(t);return {t,c,key:signature(t,c)};
  }).filter(({t,c})=>time(c.dep)&&time(c.arr)&&date(c.arrDay)&&t.day+'T'+c.dep<c.arrDay+'T'+c.arr);
  if(!list.length)return msg('请先在乘车卡补齐车次和到发时间');
  form('w18pick','从乘车卡加入',select('index','选择乘车卡',list.map(({t},n)=>[n,t.day+' '+t.train+' '+t.from+' → '+t.to]),0)+
   muted('复制为计划快照，不写回乘车卡，不复制座位或订单。改签后请重新核对。'),(x,v,fail)=>{
    const a=x.plans.find(r=>r.id===p.id),{t,c,key}=list[Number(v.index)];
    const current=record.find(r=>r.id===t.id);
    if(!current||window.cancelled13?.(current)||signature(current,daybookDefaults(current))!==key)return fail('乘车卡已变化，请重新选择。');
    appendRows(a,[{id:uid(),kind:'铁路',title:t.train,from:t.from,to:t.to,start:t.day+'T'+c.dep,end:c.arrDay+'T'+c.arr,cost:null,source:'乘车卡',asOf:'复制于 '+offsetDate(0)}]);return true;
   });
 }
 function reorder(x,p,from,to){
  if(from===to||Math.min(from,to)<0||Math.max(from,to)>=p.items.length)return;
  p.items.splice(to,0,p.items.splice(from,1)[0]);save(x);
 }
 function drag(box,x,p){
  box.querySelectorAll('[data-grip18]').forEach(b=>{
   const n=Number(b.dataset.grip18);
   b.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    b.setPointerCapture(e.pointerId);
    let dest=n;
    const paint=()=>{box.querySelectorAll('.w18drop').forEach(r=>r.classList.remove('w18drop'));};
    b.onpointermove=v=>{
     const r=document.elementFromPoint(v.clientX,v.clientY)?.closest('[data-item18]');
     if(!r||!box.contains(r))return;
     paint();r.classList.add('w18drop');dest=Number(r.dataset.item18);
    };
    b.onpointercancel=b.onlostpointercapture=()=>{paint();b.onpointermove=b.onpointerup=null;};
    b.onpointerup=()=>{paint();reorder(x,p,n,dest);};
   };
  });
 }
 function share(p){
  const {q,on,d}=panel('w18share','分享预览',muted('包含名称、地点和时间，默认隐藏预算和费用。请先检查敏感内容。')+'<label class="w18check"><input type="checkbox">附上费用</label><div class="shareImage"><pre></pre></div>'+btn('copy','复制行程',true)+btn('send','系统分享'));
  const redraw=()=>{
   const show=q('input').checked;
   q('pre').textContent=['铁程 · '+p.title,...p.items.map(i=>i.start.slice(0,4)+'-'+span(i)+'\n'+[i.title,[i.from,i.to].filter(Boolean).join(' → '),show?yen(i.cost):''].filter(Boolean).join(' · ')),show?subtotal(p.items)+(p.budget===null?'':' / 预算 '+yen(p.budget)):'','计划仅供参考，请以 12306 和实际订单为准。'].filter(Boolean).join('\n\n');
  };
  q('input').onchange=redraw;redraw();on('copy',()=>copyShareText(q('pre').textContent,d));
  if(!navigator.share&&!window.RailAndroid?.shareCard)q('[data-x18=send]').hidden=true;
  on('send',async()=>{try{if(window.RailAndroid?.shareCard)return RailAndroid.shareCard(q('pre').textContent);await navigator.share({text:q('pre').textContent});}catch(e){if(e.name!=='AbortError')msg('请使用复制行程');}});
 }

 function subtotal(rows){
  const {known,unknown}=totals(rows);
  return (rows.length&&unknown===rows.length?'暂无已知费用':'已知 '+yen(known))+(unknown?' · '+unknown+' 项待核价':'');
 }
 const evidence=i=>i.source?i.source+' · '+i.asOf:'手动填写';
 const route=i=>[i.from,i.to].filter(Boolean).join(' → ')||'地点待补';
 function snapshotRow(i){
  return '<div class="w18ride"><b>'+h(i.title)+'</b><strong>'+yen(i.cost)+'</strong></div>'+
   muted(route(i))+muted(span(i)+' · '+evidence(i));
 }
 function differenceLabel(a,b){
  if(a===null||b===null)return '差额待核价';
  return a===b?'费用不变':(b>a?'增加 ':'减少 ')+yen(Math.abs(b-a));
 }
 function preview(x,p,next,oldRow=null,nextRow=null,undo=false){
  const single=!!oldRow,before=totals(p.items),after=totals(next.items);
  const oldLinks=connections(p.items),newLinks=connections(next.items);
  const affected=(links,other)=>links.filter(e=>!single||!other.some(v=>e.a.id===v.a.id&&e.b.id===v.b.id));
  const side=(title,plan,row,links)=>{
   const rows=links.map(e=>'<div class="w18link'+(e.warn?' w18alert':'')+'">'+h(e.a.title+' → '+e.b.title)+muted(e.note)+'</div>').join('');
   return '<article class="w18compare"><b>'+h(title)+'</b>'+(row?snapshotRow(row):'<strong>'+h(plan.title)+'</strong>')+
    (rows||muted('无受影响的相邻交通段'))+'</article>';
  };
  const changed=affected(newLinks,oldLinks);
  const warnings=issues(next.items).filter(s=>!changed.some(link=>link.note===s));
  const known=(t,items)=>items.length&&t.unknown===items.length?'待核价':yen(t.known);
  const amounts='已知 '+known(before,p.items)+' → '+known(after,next.items);
  const pending=before.unknown===after.unknown?(after.unknown?' · '+after.unknown+' 项待核价':''):
   ' · 待核价 '+before.unknown+' → '+after.unknown+' 项';
  const delta=single?differenceLabel(oldRow.cost,nextRow.cost):before.unknown||after.unknown?'总差额待核价':differenceLabel(before.known,after.known);
  const cap=single?(undo?'撤销车次切换':'切换主车次'):'切换当前方案';
  const note=single?'原车转为备选。乘车卡、订阅与账本不变。':'只切换当前方案，其他方案保留。';
  const d=panel('w18swap',cap,hero('费用预览 · 仅统计已知金额',(single?'本段':'')+delta,amounts+pending)+
   side('当前',p,oldRow,affected(oldLinks,newLinks))+side('确认后',next,nextRow,changed)+
   (warnings.length?'<div class="w18checkup w18alert"><b>另需核对 '+warnings.length+' 处</b>'+warnings.slice(0,8).map(muted).join('')+'</div>':'')+
   muted(note)+'<div class="w18commit">'+err+pair(btn('cancel','取消'),btn('apply',undo?'确认撤销':'确认切换',true))+'</div>');
  d.on('cancel',d.close);
  d.on('apply',()=>{
   if(!d.d.open)return;
   const current=load();
   if(!current||snapshots.get(x)!==snapshots.get(current))return d.error(staleMessage);
   if(single)active(current).items=next.items;
   else current.active=next.id;
   if(save(current,d.error)){
    d.close();const board=document.getElementById('planner18');if(board)board.scrollTop=0;
   }
  });
 }
 function propose(x,p,i,id,undo=false){
  if(!endpoints(i))return msg('请先在主行程补齐两端车站。');
  const row=i.options?.find(r=>r.id===id);if(!row)return msg(staleMessage);
  preview(x,p,{...p,items:swap(p.items,i.id,id,undo)},i,row,undo);
 }
 function options(p,i){
  mount('w18options','比较备选车次',({on,box,close},x)=>{
   const current=active(x),a=current?.items.find(r=>r.id===i.id);
   if(!a||current.id!==p.id){close();return;}
   const list=a.options||[];
   box.innerHTML='<article class="w18compare"><small>主行程 · '+h(current.title)+'</small>'+snapshotRow(a)+'</article>'+
    pair(btn('find','从查询选择',true),btn('manual','手动添加备选'))+
    muted('备选不计入预计费用，确认切换后才替换这一段。跨夜时请核对到达日。')+
    (list.length?list.map((o,n)=>'<article>'+snapshotRow(o)+'<b>本段'+h(differenceLabel(a.cost,o.cost))+'</b>'+
     muted('切换后 · '+subtotal(swap(current.items,a.id,o.id)))+
     pair(btn('edit'+n,'编辑备选'),btn('preview'+n,'比较并切换',true))+'</article>').join(''):muted('还没有备选，可从直达查询选择，或手填一趟列车。'));
   on('find',()=>openPlanner11('direct',false,{from:a.from,to:a.to,day:a.start.slice(0,10),workspace:{plan:current.id,target:a.id}}));
   on('manual',()=>edit(current,null,a));
   list.forEach((o,n)=>{
    on('edit'+n,()=>edit(current,o,a));
    on('preview'+n,()=>propose(x,current,a,o.id));
   });
  });
 }
 // Always present a write preview. The ticket store and the actual-expense
 // ledger are not part of this operation, even for a multi-leg query.
 function fromHome(button){
  if(!confirmed||!button.isConnected)return;
  const {workTrain,workService,times}=button.dataset;
  const match=l=>l.code===(workTrain||workService)&&l.dep+'-'+l.arr===times;
  const l=workTrain?planner11.search({from:rail10.normalize(trip.from),to:rail10.normalize(trip.to),day:trip.day}).results.map(r=>r.legs[0]).find(match):
   serviceEvidence(trip).confirmed.find(match);
  if(!l||(l.day||l.date)!==trip.day||workTrain&&l.verified)return msg('时刻资料已变化，请重新查询。');
  fromResults([workTrain?l:{...l,verified:true}]);
 }
 function fromResults(legs,seat=0,target=null){
  const x=load();if(!x)return invalid();
  if(!legs?.length||legs.some(l=>!l))return msg('查询结果已改变，请重查。');
  let rows;
  try{rows=legs.map(l=>railItem(l,seat));}catch(e){return msg(e.message);}
  const feed=national10,sourceVersion=currentVersion(),selected=target?.plan||x.active;
  if(target&&!x.plans.find(p=>p.id===selected)?.items.some(i=>i.id===target.target))return msg(staleMessage);
  const name=(rows[0].from+' → '+rows.at(-1).to).slice(0,40);
  const panel=form('w18add','加入旅行工作台',
   muted('只保存旅行计划，不代表已购票。不会新增乘车卡，也不改动已有车票。')+
   select('plan','保存到',[...x.plans.map(p=>[p.id,p.title]),['','新建方案']],selected)+
   '<div data-destination></div>'+rows.map((r,n)=>'<article>'+snapshotRow(r)+
    (legs[n].conflict?'<b class="w18alert">不同来源时刻有差异，请向 12306 核实。未带入报价。</b>':'')+
    money('cost'+n,'预计费用，可留空',r.cost)+'</article>').join('')+
   muted('只加入所示铁路区间。'+(rows.some(r=>r.cost!==null)?'参考'+(rail10.seats[seat]||'所选席别')+'报价，请复核。':'未带入有效报价。')+'费用可留空，免费填 0。'),(w,v,fail)=>{
    if(feed!==national10||sourceVersion!==currentVersion()||rows.some((r,n)=>r.cost!==null&&rail10.expired(legs[n])))return fail('时刻或报价已变化，请重新查询。');
    const plan=v.plan?w.plans.find(p=>p.id===v.plan):newPlan(w,v.name.trim());
    if(!plan||!text(plan.title,40))return fail('请检查目标方案和名称。');
    const fresh=rows.map((r,n)=>({...r,cost:cents(v['cost'+n])}));
    appendRows(plan,fresh,v.target||'');w.active=plan.id;return true;
   },null,()=>{
    if(target){
     closeRailDialog(document.getElementById('planner11'));
     if(document.getElementById('w18options')?.open&&load()?.active===selected)return;
    }
    showBoard();
   });
  if(!panel)return;
  const choose=()=>{
   const plan=x.plans.find(p=>p.id===panel.q('[name=plan]').value);
   const rails=rows.length===1?plan?.items.filter(i=>i.kind==='铁路'):[];
   panel.q('[data-destination]').innerHTML=!plan?field('name','新方案名称',name,'text',40):
    rails.length?select('target','如何添加',[['','新增到主行程'],...rails.map(i=>[i.id,'作为 '+i.title+' · '+short(i.start)+' 的备选'])],target?.target):
    muted(rows.length>1?'按时间顺序一次加入 '+rows.length+' 段，已有重复时整组不写入。':'按时间顺序加入主行程。');
  };
  panel.q('[name=plan]').onchange=choose;choose();
 }
 function copyPlan(p){
  const items=p.items.map(row=>{
   const item={...plain(row),id:uid()};
   if(row.options)item.options=row.options.map(o=>({...o,id:uid()}));
   return item;
  });
  return {...p,id:uid(),title:p.title.slice(0,34)+' · 副本',items};
 }
 function open(){
  mount('planner18','旅行工作台',({q,box,on},x)=>{
   const p=active(x),items=p?.items||[],{known:total,unknown:missing}=totals(items);
   const alerts=issues(items),byId=new Map(connections(items).map(t=>[t.a.id,t]));
   const stats=!p?'把车次、接驳和住宿放在一条时间线上':
    items.length+' 项 · '+(missing?missing+' 项待核价':'费用已填')+
    (p.budget===null?'':total>p.budget?' · 已知超出 '+yen(total-p.budget):missing?' · 总额待核实':' · 预算余 '+yen(p.budget-total));
   const expanded=q('details')?.open||false;
   const tools=pair(btn('plan','智能规划',!p),btn('new','新建方案'),btn('holiday','请假旅行'),btn('ai','旅途助手'),
    btn('claim','报销管理'),btn('expenses','实际支出账本'),btn('watch','车次订阅 · '+x.watch.length),btn('archive','备份和恢复'));
   box.innerHTML=hero('旅行计划  /  已知费用 · 仅供规划',p?((items.length&&missing===items.length?'待核价':yen(total))+(p.budget===null?'':' / '+yen(p.budget))):'下一程，去哪里？',stats)+
    btn('experiment','扩展规划 · 跨夜与一次换乘')+
   (p?.id.startsWith('x10-')?btn('basis',experimentA10.basisLabel(p.id)):'')+
   (p&&p.budget?'<progress aria-label="已填费用占预算" value="'+total+'" max="'+p.budget+'"></progress>':'')+
    (p?select('current','当前方案',x.plans.map((r,n)=>[r.id,(n+1)+' · '+r.title]),p.id)+
     pair(btn('lookup','查车次加入',true),btn('add','＋ 新增安排'),btn('ride','从乘车卡加入'),btn('share','分享行程'))+
     '<details'+(expanded?' open':'')+'><summary>管理方案 · 智能规划与更多工具</summary>'+pair(btn('meta','名称与预算'),btn('sort','按时间排序'),btn('copy','复制整份方案'))+tools+'</details>':
     pair(btn('lookup','查车次加入',true),btn('add','手动创建行程'))+tools)+
    (items.length?(alerts.length?'<div class="w18checkup w18alert"><b>建议复核 '+alerts.length+' 处</b>'+alerts.slice(0,8).map(muted).join('')+
     (alerts.length>8?muted('仅展示前 8 处，请先处理以上提示。'):'')+'</div>':muted('未发现时间重叠 · 计划不代表已购票')):'')+
    items.map((i,n)=>{
     const first=!n||items[n-1].start.slice(0,10)!==i.start.slice(0,10),link=byId.get(i.id);
     return (first?'<b class="w18date">'+i.start.slice(0,10)+' · 周'+'日一二三四五六'[new Date(i.start.slice(0,10)).getUTCDay()]+'</b>':'')+
      '<article data-item18="'+n+'"><div class="w18entry"><button type="button" data-grip18="'+n+'" aria-label="拖动第 '+(n+1)+' 项">⠿</button>'+
      '<button type="button" data-x18="edit'+n+'"><small>'+h(i.kind)+' · '+span(i)+'</small><div class="w18ride"><b>'+h(i.title)+'</b><strong>'+yen(i.cost)+'</strong></div>'+
      muted(route(i))+(i.kind==='铁路'?muted(evidence(i)):'')+'</button></div>'+
      (i.kind==='铁路'?pair(btn('options'+n,'比较备选 · '+(i.options?.length||0),!!i.options),i.previous?btn('undo'+n,'撤销切换'):btn('query'+n,'重查时刻与票价'))+btn('chart'+n,'运行图与沿途探索'):'')+
      '<div class="w18tools">'+btn('up'+n,'↑',false,' aria-label="上移"'+(n?'':' disabled'))+btn('down'+n,'↓',false,' aria-label="下移"'+(n===items.length-1?' disabled':''))+
       btn('fee'+n,'记报销')+(i.kind==='铁路'?btn('follow'+n,'订阅'):'')+'</div></article>'+
      (link?'<div class="w18link'+(link.warn?' w18alert':'')+'">'+h('接 '+link.b.title+' · '+link.note)+'</div>':'');
    }).join('')+muted('行程为本机计划，改签和票价变化需另核实。按时间检查交通衔接，拖动或用箭头仅调顺序。报销、实际支出与预计费用分开记录。');
   on('new',()=>editPlan());on('plan',()=>plan());on('holiday',holiday);on('ai',assistant);on('watch',()=>watch());on('claim',claims);
   on('experiment',()=>experimentA10.open());on('basis',()=>experimentA10.open({},p.id));
  on('expenses',()=>openExpenses08());on('archive',()=>backup18.open());
   on('add',()=>edit(p));on('lookup',()=>{
    const last=items.filter(transport).sort(chronological).at(-1);
    openPlanner11('direct',false,last?{from:last.to||trip.from,to:trip.to===last.to?trip.from:trip.to,day:last.end.slice(0,10)}:{});
   });
   if(!p)return;
   q('[name=current]').onchange=e=>{
    const next=x.plans.find(r=>r.id===e.target.value);e.target.value=p.id;
    if(next&&next!==p)preview(x,p,next);
   };
   on('meta',()=>editPlan(p));on('ride',()=>importRide(p));on('share',()=>share(p));
   on('copy',()=>{const clone=copyPlan(p);x.plans.unshift(clone);x.active=clone.id;save(x);});
   on('sort',()=>{p.items.sort(chronological);save(x);});
   items.forEach((i,n)=>{
    on('edit'+n,()=>edit(p,i));on('up'+n,()=>reorder(x,p,n,n-1));on('down'+n,()=>reorder(x,p,n,n+1));
    on('fee'+n,()=>editClaim(null,i));on('follow'+n,()=>watch({train:i.title,day:i.start.slice(0,10),from:i.from,to:i.to}));
    on('query'+n,()=>openPlanner11('direct',false,{day:i.start.slice(0,10),from:i.from,to:i.to}));
    on('chart'+n,()=>explore18.diagram({train:i.title,from:i.from,to:i.to,day:i.start.slice(0,10),card:{dep:i.start.slice(11,16)}}));
       on('options'+n,()=>options(p,i));on('undo'+n,()=>propose(x,p,i,i.previous,true));
   });
   drag(box,x,p);
  });
 }
 function editClaim(c,i){
  const t=c||i;
  form('w18receipt',c?'更新报销':'登记报销',field('title','项目或车次',t?.title)+field('day','发生日期',c?.day||i?.start.slice(0,10)||offsetDate(0),'date')+
   money('cost','实际金额',t?.cost)+select('state','进度',states,c?.state)+muted('仅作本地台账，请勿填写身份信息或发票代码。请以实际票据为准。'),(x,v,fail)=>{
    const item={id:c?.id||uid(),title:v.title.trim(),day:v.day,cost:cents(v.cost),state:v.state};
    if(!item.title||!date(item.day)||!number(item.cost)||!item.cost)return fail('请填写项目、日期和大于零的金额');
    if(x.claims.some(r=>r.id!==item.id&&r.day===item.day&&r.title===item.title&&r.cost===item.cost)&&!confirm('已有同名、同日、同金额的报销，仍要保存？'))return;
    x.claims=[item,...x.claims.filter(r=>r.id!==item.id)];return true;
   },c?x=>{x.claims=x.claims.filter(r=>r.id!==c.id);return true;}:null);
 }
 function claims(){
  let month='',state='';
  mount('claims18','报销管理',({box,on,q,d},x)=>{
   const months=[...new Set(x.claims.map(c=>c.day.slice(0,7)))].sort().reverse();
   if(!months.includes(month))month='';
   const items=x.claims.filter(c=>(!state||state===c.state)&&c.day.startsWith(month)).sort((a,b)=>b.day.localeCompare(a.day));
   const paid=costOf(items.filter(c=>c.state==='已到账'));
   box.innerHTML=hero('EXPENSE  /  '+items.length+' 笔',yen(costOf(items)),'已到账 '+yen(paid)+' · 未到账 '+yen(costOf(items)-paid))+
     pair(select('month','月份',[['','全部'],...months],month),select('state','进度',[['','全部'],...states],state))+
     pair(btn('add','＋ 新报销',true),btn('report','复制明细'))+
     '<div class="shareImage"></div>'+items.map((c,n)=>btn('c'+n,c.day+' · '+c.state+'　'+yen(c.cost)+'　'+c.title)).join('')+
     muted('点记录更新报销状态。不会改写计划预算或实际支出账本。');
   q('[name=month]').onchange=e=>{month=e.target.value;refresh();};q('[name=state]').onchange=e=>{state=e.target.value;refresh();};
   on('add',()=>editClaim());items.forEach((c,n)=>on('c'+n,()=>editClaim(c)));
   on('report',()=>items.length?copyShareText(['铁程报销明细 · '+yen(costOf(items)),...items.map(c=>[c.day,c.title,c.state,yen(c.cost)].join(' · '))].join('\n'),d):msg('暂无符合条件的记录'));
  });
 }
 const currentVersion=()=>national10.failed?'版本不可用':String(national10.info.version)+(national10.data.releaseDigest?' · '+national10.data.releaseDigest.slice(7,15):'');
 const snapNow=t=>data12.snapshot(national10,t);
 const changes=x=>national10.failed?[]:x.watch.filter(w=>data12.difference(w.base,snapNow(w)));
 const listing=s=>s?s.dep+' → '+s.arrDay+' '+s.arr+' · '+(s.stops.join(' → ')||'区间内无中停'):'本版未收录该日区间';
 function subscribe(t){
  form('w18subscriber','订阅具体区段',field('train','车次',t?.train||'','text',20)+field('day','上车日期',t?.day||offsetDate(0),'date')+
   pair(field('from','上车站全名',t?.from||'','text',40),field('to','下车站全名',t?.to||'','text',40))+
   muted('按 GTFS 计划核对发到时刻、中途停站和跨夜日期。未匹配不代表停运。'),(x,v,fail)=>{
    const w={id:uid(),train:v.train.trim().toUpperCase(),day:v.day,from:stationName(v.from),to:stationName(v.to),version:currentVersion()};
    if(!trainCode(w.train)||!date(w.day)||!w.from||!w.to||w.from===w.to)return fail('请填写正确的车次、日期及两个不同车站');
    if(x.watch.some(r=>['train','day','from','to'].every(k=>w[k]===r[k])))return fail('已订阅该班次');
    if(x.watch.length>=120)return fail('已订阅 120 条，请先删除不需要的记录');
    w.base=snapNow(w);x.watch.unshift(w);return true;
   });
 }
 function watch(t){
  mount('watch18','车次订阅',({box,on},x)=>{
   const rows=x.watch.map(w=>{const now=snapNow(w);return {w,now,change:national10.failed?'':data12.difference(w.base,now)};}).sort((a,b)=>Number(!!b.change)-Number(!!a.change));
   box.innerHTML=hero('GTFS  /  '+currentVersion(),rows.filter(r=>r.change).length+' 条变化待核对',x.watch.length+' 条订阅 · 打开页面及更新资料时在本机比对')+
    pair(btn('add','＋ 新增订阅',true),btn('check','重新核对'))+muted('按本机计划复核。确认新时刻仅更新订阅基准，工作台和乘车卡均不变。开行情况请查 12306。')+
    rows.map(({w,now,change},n)=>'<article><b>'+h(w.train+' · '+w.from+' → '+w.to)+'</b>'+muted(w.day)+'<strong class="'+(change?'w18alert':'')+'">'+h(national10.failed?'时刻加载失败':change||(!now?'未收录 · 等待更新':'与订阅记录一致'))+'</strong>'+
     muted(national10.failed?'请更新时刻后复核':'当前 · '+listing(now))+(change?muted('订阅时 '+w.version+' · '+listing(w.base))+(now?btn('ack'+n,'确认并采用新时刻',true):''):'')+
     pair(btn('view'+n,'查该区段'),btn('remove'+n,'取消订阅'))+'</article>').join('');
   on('add',()=>subscribe(t||trip));on('check',()=>{refresh();msg('已按当前本机资料复核');});
   rows.forEach(({w,now},n)=>{
    on('ack'+n,()=>{w.base=now;w.version=currentVersion();save(x);});
    on('remove'+n,()=>{if(confirm('取消订阅 '+w.train+'？')){x.watch=x.watch.filter(r=>r.id!==w.id);save(x);}});
    on('view'+n,()=>openPlanner11('direct',false,{day:w.day,from:w.from,to:w.to}));
   });
  });
  if(t?.train)subscribe(t);
 }
 function compare(){
  refresh();
  const x=load();if(!x?.watch.length)return 0;
  const n=changes(x).length;
  if(n)msg('有 '+n+' 条车次订阅出现变化，请在旅行工作台复核');
  return n;
 }
 window.addEventListener('schedule11change',compare);

 // Calendar is intentionally editable. The default weekend pattern has no
 // knowledge of statutory holidays or of the traveller's actual work roster.
 function windows(start,days,leave,rest){
  const list=[];
  for(let i=0;i<=rest.length-days;i++){
   const work=[];
   for(let j=i;j<i+days;j++)if(!rest[j])work.push(plus(start,j));
   if(work.length<=leave)list.push({day:plus(start,i),back:plus(start,i+days-1),work});
  }
  return list.sort((a,b)=>a.work.length-b.work.length||a.day.localeCompare(b.day));
 }
 function holiday(){
  const p=panel('holiday18','请假旅行',hero('TIME OFF  /  28 DAYS','用好每一天假','按需点选调休，自动寻找少请假的连续窗口。')+
   field('start','从哪天开始找',offsetDate(0),'date')+
   pair(select('days','连休天数',Array.from({length:14},(_,i)=>i+1),3),select('leave','最多请假天数',Array.from({length:15},(_,i)=>i),1))+
   muted('默认周六、周日休息，未内置法定节假日。点日期切换工作和休息，本次有效。')+
   '<div class="w18calendar"></div>'+err+'<div data-result18></div>');
  const {q,on}=p,rest=[];let start='';
  function draw(){
   const area=q('[data-result18]'),cal=q('.w18calendar');
   area.innerHTML='';q('[data-err18]').textContent='';
   if(!date(start)||!date(plus(start,27))){cal.innerHTML='';return p.error('请检查开始日期');}
   cal.innerHTML=rest.map((r,i)=>{const d=plus(start,i);return btn('day'+i,d.slice(5)+'\n周'+'日一二三四五六'[new Date(d).getUTCDay()]+' '+(r?'休':'班'),false,' aria-pressed="'+r+'"');}).join('');
   rest.forEach((_,i)=>on('day'+i,()=>{rest[i]=!rest[i];draw();q('[data-x18=day'+i+']').focus({preventScroll:true});}));
   const list=windows(start,+q('[name=days]').value,+q('[name=leave]').value,rest);
   area.innerHTML=list.length?'<b>'+list.length+' 个可选日期 · 优先少请假</b>'+list.map((r,i)=>'<article><b>'+r.day+' 至 '+r.back.slice(5)+'</b>'+muted(r.work.length?'请假 '+r.work.length+' 天 · '+r.work.map(s=>s.slice(5)).join('、'):'无需请假')+btn('pick'+i,'用这组日期规划')+'</article>').join(''):muted('没有满足条件的连续日期，请缩短假期或放宽请假天数。');
   list.forEach((r,i)=>on('pick'+i,()=>plan('',r)));
  }
  function reset(){
   start=q('[name=start]').value;
   if(date(start))for(let i=0;i<28;i++)rest[i]=[0,6].includes(new Date(plus(start,i)).getUTCDay());
   draw();
  }
  q('[name=start]').onchange=reset;q('[name=days]').onchange=q('[name=leave]').onchange=draw;reset();
 }
 function intent(s=''){
  const simple=copilot16.start(s),local=parseLocal(s),r=planning17.parse(s);
  const raw=s.match(/([1-9]\d?|[一二两三四五六七八九十])天/)?.[1];
  const n=raw?Number(raw)||'〇一二三四五六七八九十'.indexOf(raw.replace('两','二')):null;
  const day=local.day||simple.day,back=n?plus(day,n-1):simple.back<day?day:simple.back;
  const dest=r.to&&(s.includes(r.to)||s.includes(rail10.city(r.to)))?r.lockTo?r.to:rail10.city(r.to):'';
  return {day,back,from:simple.city||trip.from||'',to:/到|去|前往|至/.test(s)?dest:'',amount:simple.amount||r.budget||'',start:simple.start,home:simple.home,goal:simple.goal};
 }
 function fare(l){return !l.conflict&&Number.isInteger(l.price?.[0])&&l.price[0]>0&&!rail10.expired(l)?l.price[0]*10:null;}
 function makePair(a,b,v,landscape=''){
  const from=a.day+'T'+a.dep,to=a.day+'T'+a.arr,back=b.day+'T'+b.dep,end=b.day+'T'+b.arr;
  if(![from,to,back,end].every(when)||a.conflict||b.conflict||a.arrDay&&a.arrDay!==a.day||b.arrDay&&b.arrDay!==b.day||to<=from||end<=back)return null;
  const slots=[];
  for(let i=0;i<=diff(a.day,b.day);i++){
   const d=plus(a.day,i);
   const start=d===a.day&&shift(to,60)>d+'T09:00'?shift(to,60):d+'T09:00';
   const stop=d===b.day&&shift(back,-60)<d+'T18:00'?shift(back,-60):d+'T18:00';
   if(start<stop)slots.push({start,end:stop});
  }
  const free=slots.reduce((n,s)=>n+(Date.parse(s.end+'Z')-Date.parse(s.start+'Z'))/60000,0);
  const stay=(Date.parse(back+'Z')-Date.parse(to+'Z'))/60000;
  if(stay<180||free<120)return null;
  const nights=diff(a.day,b.day),outFare=fare(a),inFare=fare(b);
  const cost=(outFare||0)+(inFare||0)+nights*(v.night||0),known=outFare!==null&&inFare!==null&&(!nights||v.night!==null);
  return {a,b,from,to,back,end,slots,free,stay,city:rail10.city(a.to),landscape,known,cost,costOut:outFare,costBack:inFare,over:v.budget!==null&&cost>v.budget};
 }
  // The workbench expands city names, but explicit stations stay locked.
  function directions(v){
    const name=n=>rail10.normalize(n.replace(/市$/,''));
    const origin=name(v.from),dest=name(v.to);
    const exact=(input,station)=>input.endsWith('站')||rail10.city(station)!==station;
    const a=exact(v.from,origin),b=exact(v.to,dest);
    return [{day:v.day,from:origin,to:dest,near:true,lockFrom:a,lockTo:b},
      {day:v.back,from:dest,to:origin,near:true,lockFrom:b,lockTo:a}];
  }
  function pairs(v,queries=directions(v)){
    const [go,back]=queries,{from:origin,to:dest}=go;
  const list=[];
  if(!dest){
   const opts={city:origin,day:v.day,back:v.back,mode:'GDC',start:v.start,home:v.home,goal:v.goal,amount:v.amount,extra:String((v.night||0)*diff(v.day,v.back)/100),preferred:copilot16.read().station};
   for(const {a,b,landscape} of weekend12.options(opts)){
    if(go.lockFrom&&(a.from!==origin||b.to!==origin))continue;
    const r=makePair({...a,day:v.day},{...b,day:v.back},v,landscape);if(r)list.push(r);
   }
  }else{
   const now=railCalendar(),clock=now.getUTCHours()*60+now.getUTCMinutes();
      const legs=(query,t)=>planner11.search({...query,order:'early',cutoff:Math.max(query.day===offsetDate(0)?clock:-1,serviceMinutes(t)-1)})
        .results.map(r=>r.legs[0]).filter(l=>/^[GDC]/.test(l.code)&&l.arrDay===query.day&&!l.conflict);
      const out=legs(go,v.start),home=legs(back,v.home);
   // Keep the search bounded for dense corridors. For the given objective
   // each outward departure uses one of the best return alternatives.
   const rank=l=>v.goal==='low'?(fare(l)??1e9):-(serviceMinutes(l.dep)||0);
   const best=[...new Set([...home.sort((a,b)=>rank(a)-rank(b)).slice(0,5),
    ...home.filter(l=>fare(l)!==null).sort((a,b)=>fare(a)-fare(b)).slice(0,3)])];
   for(const a of out)for(const b of best){const r=makePair(a,b,v);if(r)list.push(r);}
  }
  const bias=r=>(r.over?8:0)+(r.known?0:2)+(v.goal==='photo'&&!r.landscape?1:0);
  list.sort((a,b)=>bias(a)-bias(b)||(v.goal==='low'&&a.known&&b.known?a.cost-b.cost:0)||b.free-a.free||b.stay-a.stay);
  const seen=new Set();
  return list.filter(r=>{const key=r.a.code+'-'+r.a.from+'-'+r.a.to;if(seen.has(key))return false;seen.add(key);return true;}).slice(0,6);
 }
 function roundCoverage(queries,list,v){
    const [go,back]=queries;
    const rows=go.to?queries.map(q=>railCoverage.read(q)):
      railCoverage.explore(go.from,go.day,back.day,go.lockFrom);
    const problem=['error','station','outside','empty'].map(k=>rows.findIndex(s=>s.state===k)).find(i=>i>=0);
    const narrowed=!list.length&&problem===undefined&&!!go.to;
    const state=narrowed?'filtered':problem!==undefined?rows[problem].state:rows.some(s=>s.sparse)?'sparse':'ok';
    const names=['去程','返程'],sharedNote=rows[0].note===rows[1].note?rows[0].note:'';
    const lines=rows.map((s,i)=>'<span data-state="'+s.state+'">'+names[i]+'上车日 '+h(s.day)+'</span><strong>'+h(s.title)+'</strong>'+
      (s.note&&!sharedNote&&(go.to||['outside','station','error'].includes(s.state))?muted(s.note):'')).join('');
    const station=state==='station',field=station?(problem===1?(rows[1].field==='to'?'from':'to'):rows[0].field):problem===1?'back':'day';
    const edit='<button type="button" onclick="railCoverage.focus(this,\''+field+'\')">'+(station?'修改站名':'改日期')+'</button>';
    return '<aside class="railCoverage" role="status" data-state="'+state+'">'+muted(railCoverage.version())+
      (railCoverage.recovery()?muted(railCoverage.recovery()):'')+lines+(sharedNote&&(go.to||problem!==undefined)?muted(sharedNote):'')+
      (narrowed?'<strong>直达计划经往返条件筛选后为空</strong>':'')+
      (go.to?muted('统计所选范围的直达计划，候选可含本机 12306 记录，开行及余票待核对。'):muted('未指定站对，按出发地查单程 5 小时内的同站往返。'))+
      '<div class="coverageActions">'+(!list.length&&(v.start!=='00:00'||v.home!=='00:00')?btn('relax','清除时间限制'):'')+edit+
      btn('update','更新时刻')+btn('official','铁路 12306 ↗')+'</div></aside>';
  }
  function build(r,v){
  const items=[];
  const add=(kind,title,start,end,from='',to='',cost=null)=>items.push({id:uid(),kind,title,start,end,from,to,cost});
  const rail=(leg,start,end)=>items.push(railItem({...leg,day:start.slice(0,10),arrDay:end.slice(0,10)}));
  rail(r.a,r.from,r.to);
  for(const [n,s] of r.slots.entries())add('景点',!n&&r.landscape?r.landscape:'自由安排 · '+r.city,s.start,s.end,r.city);
  for(let i=0;i<diff(v.day,v.back);i++){
   const day=plus(v.day,i),next=plus(day,1);
   const start=i===0&&r.to>day+'T20:00'?r.to:day+'T20:00';
   const end=next===v.back&&r.back<next+'T08:00'?r.back:next+'T08:00';
   if(start<end)add('酒店','住宿待定',start,end,r.city,'',v.night);
  }
  rail(r.b,r.back,r.end);
  items.sort((a,b)=>a.start.localeCompare(b.start));
  return {id:uid(),title:r.city+' · '+(diff(v.day,v.back)+1)+' 日游',budget:v.budget,items};
 }
 const goals=[['stay','多留游玩时间'],['low','优先低价'],['photo','优先摄影']];
 function payload(v,list){
  return '仅按已列出的候选选一个往返编号。仅有部分计划与本机记录，不能推断其他车次或余票。未知费用不能判断在预算内，超预算不选。只返回 JSON {"index":0}。'+JSON.stringify({
   日期:[v.day,v.back],偏好:goals.find(g=>g[0]===v.goal)?.[1],预算元:v.budget===null?null:v.budget/100,
   候选:list.map((r,index)=>({index,城市:r.city,景观:r.landscape,日间空闲分钟:r.free,已知费用元:r.cost/100,车票住宿均有价格:r.known,超预算:r.over}))});
 }
 function plan(s='',fixed={}){
  if(typeof s!=='string')s='';
  const p=panel('plan18','智能旅行规划',hero('ROUND TRIP  /  KIMI','选好一段假期','本机筛选往返动车，再选择是否请 Kimi 协助。')+
   '<label>旅行想法<textarea rows="2" maxlength="360" placeholder="从南京去上海玩三天，预算 1500 元">'+h(s.slice(0,360))+'</textarea></label>'+
   pair(btn('parse','识别条件'),btn('voice','语音输入'))+'<form></form>'+err+'<div data-result18></div>');
  const {q,on,d}=p,f=q('form'),out=q('[data-result18]');let rev=0;
  function invalidate(){rev++;out.replaceChildren();q('[data-err18]').textContent='';}
  function fill(v){
   invalidate();
   f.innerHTML=pair(field('from','出发城市或站',v.from,'text',40),field('to','目的地，可空',v.to,'text',40))+
    pair(field('day','去程日期',v.day,'date'),field('back','返程日期',v.back,'date'),field('start','最早出发',v.start,'time'),field('home','最早返程',v.home,'time'))+
    pair(field('amount','总预算（元）',v.amount,'number'),money('night','每晚住宿',null))+select('goal','偏好',goals,v.goal)+
    muted('核对条件后查询。城市名包含同城站，指定站请写完整站名，如上海站。目的地留空时推荐周边城市。')+
    '<button class="w18primary">本机查往返</button>'+muted('自动候选仅限两程各自当天抵达的 G / D / C 直达动车。跨夜、普速或中转可手动补录。')+
    btn('overnight','手动补录跨夜列车');
  }
  fill({...intent(s),...fixed});
  on('overnight',()=>{
   const x=load();if(!x)return invalid();
   const v=Object.fromEntries(new FormData(f)),day=date(v.day)?v.day:offsetDate(0);
   edit(active(x),null,null,{kind:'铁路',from:v.from.trim(),to:v.to.trim(),start:day+'T',end:plus(day,1)+'T'});
  });
  on('parse',()=>fill(intent(q('textarea').value.trim())));
  on('voice',()=>dictate(q('textarea')));
  q('textarea').oninput=()=>{invalidate();q('[data-err18]').textContent='点「识别条件」更新下方表单，或直接修改表单。';};
  f.oninput=invalidate;
    const reset=e=>{
      if(!d.open||!out.children.length)return;
      invalidate();
      if(e.type==='schedule11change')f.requestSubmit();
      else p.error('票价资料已刷新，请重新查询。');
    };
  const events=['schedule11change','fare14expired','fare12change'];
  events.forEach(e=>window.addEventListener(e,reset));d.addEventListener('close',()=>events.forEach(e=>window.removeEventListener(e,reset)),{once:true});
  f.onsubmit=e=>{
   e.preventDefault();invalidate();
   const v=Object.fromEntries(new FormData(f));v.from=v.from.trim();v.to=v.to.trim();v.budget=cents(v.amount);v.night=cents(v.night);
   if(!v.from||v.from===v.to||!date(v.day)||!date(v.back)||v.day<offsetDate(0)||diff(v.day,v.back)<0||diff(v.day,v.back)>13||!time(v.start)||!time(v.home))return p.error('请检查车站和时刻，出行日期须从今天起，行程 1 至 14 天。');
   try{checkBackupPrivacy(v);}catch{return p.error('请移除疑似密钥的内容');}
   const seq=rev;
      const queries=directions(v);
      let list;
      try{list=pairs(v,queries);}
      catch{
        out.innerHTML=railCoverage.card(railCoverage.failed(v.day),{scope:'workbench'});
        return;
      }
      const row=(l,when)=>'<b>'+h(l.code+' · '+when.slice(5,10)+' '+l.dep+' – '+l.arr)+'</b>'+
        muted((l.originDay&&l.originDay!==l.day?l.originDay+' 始发 · ':'')+l.from+' → '+l.to+' · '+yen(fare(l)))+'<small>'+planner11.sourceInfo(l)+'</small>';
      out.innerHTML=roundCoverage(queries,list,v)+'<b>'+list.length+' 组往返候选</b>'+muted('限当天抵达的 G / D / C 直达车，停留至少 3 小时。按 09:00–18:00、两端各预留 60 分钟估算，需可玩至少 2 小时。已知合计仅含有报价的二等座和手填住宿。')+
    (list.length?btn('kimi','Kimi 帮我选一组')+muted('点选后向 Moonshot 发送日期、偏好、预算以及候选城市、景观、可玩分钟与费用，可能计费。不发送原话或车票。')+'<div data-choice18 role="status"></div>':
        muted('可分别核对单程，或更改日期、车站和时间。'))+
    (v.to?pair(btn('out','核对去程'),btn('back','核对返程')):'')+
    (list.length?muted('点「联网查往返票价」仅向 12306 查询这一组的上车日期和站对，结果会按当前条件重新排序。'):'')+
    list.map((r,i)=>'<article data-pick18="'+i+'"><strong>'+(i+1)+' · '+h(r.city)+'　'+h(serviceDuration(r.free))+' 可玩</strong>'+row(r.a,r.from)+row(r.b,r.back)+
     (r.landscape?muted('灵感 · '+r.landscape):'')+'<b class="'+(r.over?'w18alert':'')+'">'+(r.known?'车票与住宿 ':'已知合计 ')+yen(r.cost)+(r.over?' · 超预算':r.known?'':' · 待补价')+'</b>'+
     (rail10.active(v.day)&&rail10.active(v.back)?btn('price'+i,'联网查往返票价'):'')+
     btn('save'+i,'存为独立方案',true)+'</article>').join('')+(list.length?muted('保存后可调整游玩时段与住宿，时刻、票价和景点开放请另行核实。'):'');
   out.scrollIntoView({block:'start'});
   on('official',()=>booking());
      on('update',()=>openSchedule11());
      on('relax',()=>{f.elements.start.value=f.elements.home.value='00:00';f.requestSubmit();});
      on('out',()=>openPlanner11('direct',false,queries[0]));
      on('back',()=>openPlanner11('direct',false,queries[1]));
   list.forEach((r,i)=>on('price'+i,async e=>{
    const line=q('[data-choice18]');
    out.querySelectorAll('button').forEach(b=>b.disabled=true);
    e.currentTarget.textContent='核对票价中…';
    const result=await Promise.allSettled([r.a,r.b].map(l=>rail10.get(l.day,l.from,l.to)));
    const count=result.filter(t=>t.status==='fulfilled'&&t.value>0).length;
        if(!d.open||rev!==seq)return;
        if(result.some(t=>t.status==='fulfilled'))window.dispatchEvent(new Event('fare12change'));
    if(rev===seq)out.querySelectorAll('button').forEach(b=>b.disabled=false);
    f.requestSubmit();
    const note=count?'有 '+count+' 个方向返回资料，已重排方案。未匹配的席别请在 12306 核实。':'未获得可核验的往返报价，请去 12306 查询。本机已有资料仍按各自日期显示。';
    const status=q('[data-choice18]')||line;status.textContent=note;if(!status.isConnected)p.error(note);
   }));
   list.forEach((r,i)=>on('save'+i,()=>{
    if(seq!==rev||fare(r.a)!==r.costOut||fare(r.b)!==r.costBack)return p.error('报价已失效，请重新查往返');
   const x=load();if(!x||!d.open)return invalid();
   let a;
   try{a=build(r,v);}catch(e){return p.error(e.message);}
   const ids=a.items.filter(i=>i.kind==='铁路').map(railKey);
   if(x.plans.some(old=>ids.every(k=>railRows(old.items).some(i=>railKey(i)===k))))return p.error('已有相同往返车次和区间，未重复保存。可在工作台复制方案。');
   x.active=a.id;x.plans.unshift(a);
   if(save(x,p.error)){p.close();showBoard();}
   }));
   on('kimi',async e=>{
    const b=e.currentTarget,target=q('[data-choice18]');
    if(!key){target.textContent='请先配置 Kimi，仍可直接保存本机候选。';return;}
    if(list.every(r=>r.over)){target.textContent='已知费用均超预算，请调整条件。';return;}
    b.disabled=true;target.textContent='正在比较已列出的候选…';
    out.querySelectorAll('.w18chosen').forEach(c=>c.classList.remove('w18chosen'));
    try{
     const reply=await reason12(payload(v,list));
     if(!d.open||rev!==seq)return;
     const i=reply.index;
     if(!Number.isInteger(i)||!list[i]||list[i].over)throw Error('index');
     const r=list[i];
     target.textContent='Kimi 建议第 '+(i+1)+' 组 · '+r.city+' · 可玩 '+serviceDuration(r.free)+(r.known?'':' · 尚缺报价，预算待核实');
     q('[data-pick18="'+i+'"]').classList.add('w18chosen');
    }catch{if(d.open&&rev===seq)target.textContent='未获得有效推荐，可继续使用本机候选。';}
        finally{if(d.open&&rev===seq)b.disabled=false;}
   });
  };
 }

 let voice=null;
 function dictate(field){
  if(voice)return msg('语音识别尚未结束，请稍后再试');
  if(!confirm('系统语音服务可能联网识别，结果仅填入本页，继续吗？'))return;
  const d=field.closest('dialog');
  const put=value=>{
   if(!d.open||!field.isConnected)return;
   try{checkBackupPrivacy(value);}catch{return msg('识别内容疑似含密钥，请重新输入');}
   field.value=String(value||'').slice(0,360);
   field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();
  };
  if(window.RailAndroid?.speech12){
   const previous=window.dictate12;
   function stop(){clearTimeout(timer);if(window.dictate12===receive)window.dictate12=previous;voice=null;d.removeEventListener('close',stop);}
   function receive(s){stop();put(s);}
   const timer=setTimeout(stop,90000);voice=receive;window.dictate12=receive;
   d.addEventListener('close',stop,{once:true});
   try{return RailAndroid.speech12();}catch{stop();return msg('系统语音暂不可用');}
  }
  const Type=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!Type)return msg('语音识别不可用，请用键盘麦克风输入');
  try{
   const r=new Type();r.lang='zh-CN';r.interimResults=false;r.maxAlternatives=1;
   r.onresult=e=>put(e.results[0][0].transcript);r.onerror=()=>msg('未能识别，请重试');r.onend=()=>{voice=null;};
   r.start();voice=r;
  }catch{msg('语音识别不可用，请改用键盘输入');}
 }
 function assistant(){
  const pref=copilot16.read();
  const {q,on}=panel('assistant18','旅途助手',hero('KIMI  /  ON DEMAND','旅途中，有问就查','本机处理优先。使用 Kimi 前请核对各页发送范围。')+
   '<label>说说旅行计划<textarea rows="2" maxlength="360" placeholder="周五从南京去上海玩三天，预算 1500 元"></textarea></label>'+
   pair(btn('voice','语音输入'),btn('go','规划往返',true),btn('ask','连续规划'),btn('preferences','出行偏好'))+
   muted([pref.station||'未设常用站',pref.start+' 起',pref.window?'靠窗':'',pref.fuxing?'优先复兴号':'',pref.direct?'优先直达':''].filter(Boolean).join(' · '))+
   '<b>车窗与百科</b>'+pair(btn('wiki','查铁路资料'),btn('along','沿途讲解'),btn('photo','摄影整理'),btn('id','识别列车'))+
   '<b>核对与回顾</b>'+pair(btn('audit','核对车票'),btn('review','行程诊断'),btn('diary','旅行复盘'),btn('year','年度报告'))+
   muted('行程诊断以保存的乘车卡为准。可在资料卡查看来源，计划经过时间需考虑晚点。'));
  const value=()=>q('textarea').value.trim();
  on('voice',()=>dictate(q('textarea')));on('go',()=>plan(value()));
  on('preferences',()=>copilot16.open());on('ask',()=>copilot16.open(value()));
  on('wiki',()=>{
   adviser12.guide('wiki');
   const input=document.querySelector('#guide12 form input');
   if(input&&value()){input.value=value().slice(0,120);input.form.requestSubmit();}
  });
  on('along',()=>adviser12.scenery());on('photo',photo);
  on('id',()=>openVision08('train'));on('audit',()=>openAudit13());
  on('review',()=>adviser12.guide('check'));on('diary',()=>planning17.guide());on('year',()=>adviser12.guide('year'));
 }
 async function photo(){
  const {q,d,on}=panel('album18','摄影整理',hero('PHOTO  /  LOCAL','整理摄影册','只读取铁程摄影册索引，按拍摄日、车型或地区汇总。')+
    pair(btn('gallery','作品馆'),btn('album','管理相册'))+select('group','分组',[['day','拍摄日'],['model','车型'],['region','地区']],'day')+'<div data-result18>正在读取本地索引…</div>');
  on('gallery',()=>openGallery13());on('album',()=>openLens09());
  const out=q('[data-result18]');
  try{
   const rows=(await lensDB09('list')).map(r=>gallery13.describe(r));
   if(!d.open)return;
   function draw(){
    const by=q('[name=group]').value,groups=new Map();
    for(const r of rows){
     const k=(by==='day'?r.taken.slice(0,10):r[by])||'未标注';
     if(!groups.has(k))groups.set(k,[]);
     groups.get(k).push(r);
    }
    const list=[...groups].sort((a,b)=>by==='day'?b[0].localeCompare(a[0]):b[1].length-a[1].length);
    out.innerHTML=list.length?muted(rows.length+' 张 · '+list.length+' 组')+list.map(([title,items])=>'<article><b>'+h(title)+' · '+items.length+' 张</b>'+
      muted([...new Set(items.map(r=>(by==='model'?r.taken.slice(0,10):r.model)||'未标车型'))].slice(0,8).join(' / '))+
      muted('缺少车型 '+items.filter(r=>!r.model).length+' 张 · 缺少站点 '+items.filter(r=>!r.station).length+' 张')+'</article>').join(''):muted('还没有收藏照片。拍摄或导入列车照片后，可在这里检查缺失的标注。');
   }
   q('[name=group]').onchange=draw;draw();
  }catch{out.textContent='摄影索引暂不可用，请在作品馆检查本机记录。';}
 }
 window.addEventListener('load',()=>{if(load()?.watch.length)compare();},{once:true});
 return {open,plan,holiday,claims,watch,assistant,addExperiment,nextRail,fromResults,fromHome,valid,refresh,compare,issues,windows,intent,pairs,build,cents,totals,swap,appendRows,railItem,linkNote};
})();
