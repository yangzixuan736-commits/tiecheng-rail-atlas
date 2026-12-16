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
 const validItem=i=>(shape(i,'id kind title start end from to cost')||
  (shape(i,'id kind title start end from to cost source asOf')&&i.kind==='铁路'&&['GTFS','12306'].includes(i.source)&&text(i.asOf,60)))&&
  types.includes(i.kind)&&text(i.title)&&when(i.start)&&when(i.end)&&i.start<i.end&&text(i.from,40,true)&&text(i.to,40,true)&&(i.cost===null||number(i.cost));
 const validSnap=s=>s===null||shape(s,'dep arr arrDay stops')&&time(s.dep)&&time(s.arr)&&date(s.arrDay)&&Array.isArray(s.stops)&&s.stops.length<200&&s.stops.every(v=>text(v,40));
 const trainCode=s=>typeof s==='string'&&/^[A-Z0-9][A-Z0-9/-]{0,19}$/.test(s);
 function valid(x){
  try{
   return !!(shape(x,'v plans active claims watch')&&x.v===1&&
    unique(x.plans,80,p=>shape(p,'id title budget items')&&text(p.title,40)&&(p.budget===null||number(p.budget))&&unique(p.items,200,validItem))&&
    (x.plans.length?x.plans.some(p=>p.id===x.active):x.active==='')&&
    unique(x.claims,1000,c=>shape(c,'id title day cost state')&&text(c.title)&&date(c.day)&&number(c.cost)&&c.cost>0&&states.includes(c.state))&&
    unique(x.watch,120,w=>shape(w,'id train day from to base version')&&trainCode(w.train)&&date(w.day)&&text(w.from,40)&&text(w.to,40)&&w.from!==w.to&&validSnap(w.base)&&text(w.version,64,true))&&checkBackupPrivacy(x));
  }catch{return false;}
 }
 function load(){
  try{const raw=localStorage.getItem(KEY);if(raw===null)return seed();const x=JSON.parse(raw);return valid(x)?x:null;}catch{return null;}
 }
 const active=x=>x?.plans.find(p=>p.id===x.active);
 const h=s=>esc(String(s??'')),yen=c=>c==null?'待核价':'¥'+(c/100).toFixed(2).replace(/\.00$/,'');
 const cents=s=>!s.trim()?null:/^\d+(\.\d{1,2})?$/.test(s)?Math.round(Number(s)*100):NaN;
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
 function save(x,error=msg){
  if(!valid(x)){error('未保存，请核对时间、金额及文本，勿填密钥。每份方案最多 200 项，最多 80 份。');return false;}
  try{localStorage.setItem(KEY,JSON.stringify(x));}catch{error('存储空间不足，修改未保存');return false;}
  refresh();return true;
 }
 const screens=new Map();
 function mount(id,title,render){
  const p=panel(id,title);
  function draw(){
   if(!p.d.open)return;
   const x=load();
   if(!x){p.box.textContent='旅行数据无法读取，已保留原资料。请核对本地备份。';return;}
   const top=p.d.scrollTop;render(p,x);p.d.scrollTop=top;
  }
  screens.set(id,draw);
  p.d.addEventListener('close',()=>{if(screens.get(id)===draw)screens.delete(id);},{once:true});
  draw();
 }
 function refresh(){for(const fn of screens.values())fn();}
 function form(id,title,fields,accept,remove=null){
  const p=panel(id,title,'<form>'+fields+err+'<button type="submit" class="w18primary">确认保存</button>'+(remove?btn('remove','删除'):'')+'</form>');
  p.q('form').onsubmit=e=>{e.preventDefault();const x=load();if(!x)return invalid();const v=Object.fromEntries(new FormData(e.currentTarget));if(accept(x,v,p.error)&&save(x,p.error))p.close();};
  p.on('remove',()=>{if(!confirm('确认删除？此操作不可撤销。'))return;const x=load();if(x&&remove(x)&&save(x,p.error))p.close();});
  return p;
 }
 const costOf=a=>a.reduce((s,i)=>s+(i.cost||0),0);
 function issues(items){
  const result=[];
  for(let j=0;j<items.length;j++){
   const i=items[j],prev=items[j-1];
   if(prev&&prev.start>i.start)result.push('第 '+(j+1)+' 项顺序与日期不符');
   for(let k=0;k<j;k++){
    const v=items[k];
    if(v.start<i.end&&i.start<v.end){
     if((v.kind==='酒店')!==(i.kind==='酒店'))continue;
     result.push('时间重叠 · '+v.title+' / '+i.title);
    }
   }
  }
  const rail=items.filter(i=>i.kind==='铁路').sort((a,b)=>a.start.localeCompare(b.start));
  for(let n=1;n<rail.length;n++){
   const a=rail[n-1],b=rail[n],gap=(Date.parse(b.start+'Z')-Date.parse(a.end+'Z'))/60000,same=a.to===b.from;
   if(gap>=0&&gap<copilot16.reserve(same))result.push((same?'同站':'跨站')+'衔接仅 '+gap+' 分钟 · '+a.title+' / '+b.title);
  }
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
 function edit(p,i){
  const start=i?.start||p.items.at(-1)?.end||offsetDate(0)+'T09:00',end=i?.end||shift(start,60);
  const row=(name,label,s)=>pair(field(name,label+'日期',s.slice(0,10),'date'),field(name+'T',label+'时刻',s.slice(11),'time'));
  form('w18edit',i?'编辑安排':'新增安排',select('kind','类别',types,i?.kind)+field('title','名称或车次',i?.title)+
    pair(field('from','出发地或地点',i?.from,'text',40),field('to','目的地',i?.to,'text',40))+row('s','开始',start)+row('e','结束',end)+
    money('cost','预计费用，可留空',i?.cost)+muted('使用北京时间。跨夜请选次日结束。酒店可与游玩时段重叠。'),(x,v,fail)=>{
     const a=x.plans.find(r=>r.id===p.id);
     const o={id:i?.id||uid(),title:v.title.trim(),kind:v.kind,start:v.s+'T'+v.sT,end:v.e+'T'+v.eT,from:v.from.trim(),to:v.to.trim(),cost:cents(v.cost)};
     if(!validItem(o))return fail('请填写名称，检查费用并确保结束时间晚于开始时间');
     const n=a?.items.findIndex(r=>r.id===i?.id);
     if(!a||i&&n<0)return fail('原安排已更改，请重新打开');
     if(i)a.items[n]=o;else a.items.push(o);
     return true;
    },i?x=>{const a=x.plans.find(r=>r.id===p.id);if(!a)return false;a.items=a.items.filter(r=>r.id!==i.id);return true;}:null);
 }
 function importRide(p){
  const list=record.filter(t=>!window.cancelled13?.(t)&&t.train&&date(t.day)).map(t=>({t,c:daybookDefaults(t)})).filter(({t,c})=>time(c.dep)&&time(c.arr)&&date(c.arrDay)&&t.day+'T'+c.dep<c.arrDay+'T'+c.arr);
  if(!list.length)return msg('请先在乘车卡补齐车次和到发时间');
  form('w18pick','从乘车卡加入',select('index','选择乘车卡',list.map(({t},n)=>[n,t.day+' '+t.train+' '+t.from+' → '+t.to]),0)+muted('只加入车次、区间和日期时刻。改签后请同步核对。'),(x,v,fail)=>{
   const a=x.plans.find(r=>r.id===p.id),{t,c}=list[Number(v.index)],start=t.day+'T'+c.dep;
   if(!a||a.items.some(i=>i.start===start&&i.title===t.train))return fail('已添加或原方案已变更');
   a.items.push({id:uid(),kind:'铁路',title:t.train,from:t.from,to:t.to,start,end:c.arrDay+'T'+c.arr,cost:null});return true;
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
   q('pre').textContent=['铁程 · '+p.title,...p.items.map(i=>i.start.slice(0,4)+'-'+span(i)+'\n'+[i.title,[i.from,i.to].filter(Boolean).join(' → '),show?yen(i.cost):''].filter(Boolean).join(' · ')),show?'已填 '+yen(costOf(p.items))+(p.budget===null?'':' / 预算 '+yen(p.budget)):'','计划仅供参考，请以 12306 和实际订单为准。'].filter(Boolean).join('\n\n');
  };
  q('input').onchange=redraw;redraw();on('copy',()=>copyShareText(q('pre').textContent,d));
  if(!navigator.share&&!window.RailAndroid?.shareCard)q('[data-x18=send]').hidden=true;
  on('send',async()=>{try{if(window.RailAndroid?.shareCard)return RailAndroid.shareCard(q('pre').textContent);await navigator.share({text:q('pre').textContent});}catch(e){if(e.name!=='AbortError')msg('请使用复制行程');}});
 }

 function open(){
  mount('planner18','旅行工作台',({q,box,on},x)=>{
   const p=active(x),total=p?costOf(p.items):0,missing=p?.items.filter(i=>i.cost==null).length,alerts=p?issues(p.items):[];
   const stats=(!p?'把车票、接驳和住宿放在一条时间线上':p.items.length+' 项 · '+(missing?missing+' 项待核价':'费用估算')+(p.budget===null?'':total>p.budget?' · 已超 '+yen(total-p.budget):' · 预算余 '+yen(p.budget-total)));
   const expanded=q('details')?.open||false;
   const tools=pair(btn('plan','智能规划',true),btn('new','新建方案'),btn('holiday','请假旅行'),btn('ai','旅途助手'),btn('claim','报销管理'),btn('watch','车次订阅 · '+x.watch.length));
   box.innerHTML=hero('TRAVEL  /  18     逐光远行',p?(yen(total)+(p.budget===null?'':' / '+yen(p.budget))):'下一程，去哪里？',stats)+
    (p&&p.budget?'<progress aria-label="已填费用占预算" value="'+total+'" max="'+p.budget+'"></progress>':'')+
    (p?select('current','当前方案',x.plans.map((r,n)=>[r.id,(n+1)+' · '+r.title]),p.id)+
     pair(btn('add','＋ 新增安排',true),btn('ride','从乘车卡加入'),btn('copy','另存为备选'),btn('share','分享行程'))+
     '<details'+(expanded?' open':'')+'><summary>管理方案 · 智能规划与更多工具</summary>'+pair(btn('meta','名称与预算'),btn('sort','按时间排序'))+tools+'</details>':tools)+
    (p&&p.items.length?(alerts.length?'<div class="w18checkup w18alert"><b>建议复核 '+alerts.length+' 处</b>'+alerts.slice(0,8).map(muted).join('')+'</div>':muted('未发现时间重叠 · 拖动手柄或用箭头调整顺序')):'')+
    (p?p.items.map((i,n)=>{
     const first=!n||p.items[n-1].start.slice(0,10)!==i.start.slice(0,10);
     return (first?'<b class="w18date">'+i.start.slice(0,10)+' · 周'+'日一二三四五六'[new Date(i.start).getUTCDay()]+'</b>':'')+
     '<article data-item18="'+n+'"><div class="w18entry"><button type="button" data-grip18="'+n+'" aria-label="拖动第 '+(n+1)+' 项">⠿</button>'+
     '<button type="button" data-x18="edit'+n+'"><small>'+h(i.kind)+' · '+span(i)+'</small><b>'+h(i.title)+'</b>'+muted([i.from,i.to].filter(Boolean).join(' → ')+'　'+yen(i.cost))+(i.source?muted('保存时参考 · '+i.source+' '+i.asOf):'')+'</button></div>'+
     '<div class="w18tools">'+btn('up'+n,'↑',false,' aria-label="上移"'+(n?'':' disabled'))+btn('down'+n,'↓',false,' aria-label="下移"'+(n===p.items.length-1?' disabled':''))+btn('fee'+n,'记报销')+(i.kind==='铁路'?btn('follow'+n,'订阅'):'')+'</div>'+(i.kind==='铁路'&&i.from&&i.to?btn('query'+n,'重新核对时刻与票价'):'')+'</article>';
    }).join(''):'')+muted('方案保存在本机。时间和费用为保存时估算，不会随改签、票价更新而变化。调序不改时刻，冲突检查仅核对重叠及铁路换乘预留。');
   on('new',()=>editPlan());on('plan',()=>plan());on('holiday',holiday);on('ai',assistant);on('watch',()=>watch());on('claim',claims);
   if(!p)return;
   q('[name=current]').onchange=e=>{x.active=e.target.value;save(x);};
   on('meta',()=>editPlan(p));on('add',()=>edit(p));on('ride',()=>importRide(p));on('share',()=>share(p));
   on('copy',()=>{x.active=uid();x.plans.unshift({...p,id:x.active,title:p.title.slice(0,34)+' · 备选',items:p.items.map(i=>({...i,id:uid()}))});save(x);});
   on('sort',()=>{p.items.sort((a,b)=>a.start.localeCompare(b.start));save(x);});
   p.items.forEach((i,n)=>{
    on('edit'+n,()=>edit(p,i));on('up'+n,()=>reorder(x,p,n,n-1));on('down'+n,()=>reorder(x,p,n,n+1));
    on('fee'+n,()=>editClaim(null,i));on('follow'+n,()=>watch({train:i.title,day:i.start.slice(0,10),from:i.from,to:i.to}));
    on('query'+n,()=>openPlanner11('direct',false,{day:i.start.slice(0,10),from:i.from,to:i.to}));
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
     muted('点记录可更新状态。行程中的预计费用和报销台账独立保存。');
   q('[name=month]').onchange=e=>{month=e.target.value;refresh();};q('[name=state]').onchange=e=>{state=e.target.value;refresh();};
   on('add',()=>editClaim());items.forEach((c,n)=>on('c'+n,()=>editClaim(c)));
   on('report',()=>items.length?copyShareText(['铁程报销明细 · '+yen(costOf(items)),...items.map(c=>[c.day,c.title,c.state,yen(c.cost)].join(' · '))].join('\n'),d):msg('暂无符合条件的记录'));
  });
 }
 const currentVersion=()=>String(national10.info.version)+(national10.data.releaseDigest?' · '+national10.data.releaseDigest.slice(7,15):'');
 const snapNow=t=>data12.snapshot(national10,t);
 const changes=x=>x.watch.filter(w=>data12.difference(w.base,snapNow(w)));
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
   const rows=x.watch.map(w=>{const now=snapNow(w);return {w,now,change:data12.difference(w.base,now)};}).sort((a,b)=>Number(!!b.change)-Number(!!a.change));
   box.innerHTML=hero('GTFS  /  '+currentVersion(),rows.filter(r=>r.change).length+' 条变化待核对',x.watch.length+' 条订阅 · 打开页面及更新资料时在本机比对')+
    pair(btn('add','＋ 新增订阅',true),btn('check','重新核对'))+muted('计划变化不等于实时晚点或停运。不会改动乘车卡，请在 12306 确认。')+
    rows.map(({w,now,change},n)=>'<article><b>'+h(w.train+' · '+w.from+' → '+w.to)+'</b>'+muted(w.day)+'<strong class="'+(change?'w18alert':'')+'">'+h(change||(!now?'未收录 · 等待更新':'与订阅记录一致'))+'</strong>'+
     muted('当前 · '+listing(now))+(change?muted('订阅时 '+w.version+' · '+listing(w.base))+(now?btn('ack'+n,'确认并采用新时刻',true):''):'')+
     pair(btn('view'+n,'查该区段'),btn('remove'+n,'取消订阅'))+'</article>').join('');
   on('add',()=>subscribe(trip));on('check',()=>{refresh();msg('已按当前本机资料复核');});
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
 function fare(l){const n=planner11.cost([l],0);return n===null?null:Math.round(100*n);}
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
 function pairs(v){
  const name=n=>rail10.normalize(n.replace(/市$/,''));
  const origin=name(v.from),dest=name(v.to);
  const exact=(input,station)=>input.endsWith('站')||rail10.city(station)!==station;
  const list=[];
  if(!dest){
   const opts={city:origin,day:v.day,back:v.back,mode:'GDC',start:v.start,home:v.home,goal:v.goal,amount:v.amount,extra:String((v.night||0)*diff(v.day,v.back)/100),preferred:copilot16.read().station};
   for(const {a,b,landscape} of weekend12.options(opts)){
    if(exact(v.from,origin)&&(a.from!==origin||b.to!==origin))continue;
    const r=makePair({...a,day:v.day},{...b,day:v.back},v,landscape);if(r)list.push(r);
   }
  }else{
   const now=railCalendar(),clock=now.getUTCHours()*60+now.getUTCMinutes();
   const legs=(day,from,to,t,reverse=false)=>planner11.search({day,from,to,near:true,order:'early',cutoff:Math.max(day===offsetDate(0)?clock:-1,serviceMinutes(t)-1),
     lockFrom:exact(reverse?v.to:v.from,from),lockTo:exact(reverse?v.from:v.to,to)}).results.map(r=>r.legs[0]).filter(l=>/^[GDC]/.test(l.code)&&l.arrDay===day&&!l.conflict);
   const out=legs(v.day,origin,dest,v.start),home=legs(v.back,dest,origin,v.home,true);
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
 function build(r,v){
  const items=[];
  const add=(kind,title,start,end,from='',to='',cost=null)=>items.push({id:uid(),kind,title,start,end,from,to,cost});
  const rail=(leg,start,end)=>{
   add('铁路',leg.code,start,end,leg.from,leg.to,fare(leg));
   Object.assign(items.at(-1),{source:leg.verified?'12306':'GTFS',asOf:String(leg.verified?leg.asOf||leg.day:national10.info.version).slice(0,60)});
  };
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
  return '仅按给定条件选一个往返编号。未知费用不能判断在预算内，超预算不选。只返回 JSON {"index":0}。'+JSON.stringify({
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
    '<button class="w18primary">本机查往返</button>';
  }
  fill({...intent(s),...fixed});
  on('parse',()=>fill(intent(q('textarea').value.trim())));
  on('voice',()=>dictate(q('textarea')));
  q('textarea').oninput=()=>{invalidate();q('[data-err18]').textContent='点「识别条件」更新下方表单，或直接修改表单。';};
  f.oninput=invalidate;
  const reset=()=>{if(out.children.length){invalidate();p.error('时刻或票价资料已刷新，请重新查询。');}};
  const events=['schedule11change','fare14expired','fare12change'];
  events.forEach(e=>window.addEventListener(e,reset));d.addEventListener('close',()=>events.forEach(e=>window.removeEventListener(e,reset)),{once:true});
  f.onsubmit=e=>{
   e.preventDefault();invalidate();
   const v=Object.fromEntries(new FormData(f));v.from=v.from.trim();v.to=v.to.trim();v.budget=cents(v.amount);v.night=cents(v.night);
   if(!v.from||v.from===v.to||!date(v.day)||!date(v.back)||v.day<offsetDate(0)||diff(v.day,v.back)<0||diff(v.day,v.back)>13||!time(v.start)||!time(v.home))return p.error('请检查车站和时刻，出行日期须从今天起，行程 1 至 14 天。');
   try{checkBackupPrivacy(v);}catch{return p.error('请移除疑似密钥的内容');}
   const seq=rev;
   const list=pairs(v);
   const row=(l,when)=>'<b>'+h(l.code+' · '+when.slice(5,10)+' '+l.dep+' – '+l.arr)+'</b>'+muted(l.from+' → '+l.to+' · '+yen(fare(l)))+'<small>'+planner11.sourceInfo(l)+'</small>';
   out.innerHTML='<b>'+list.length+' 组往返候选</b>'+muted('筛选同日抵达的直达动车，每天按 09:00–18:00 估算可玩时间，两端各预留至少 60 分钟。仅比较已知二等座与手填住宿，缺价不计入已知合计。')+
    (list.length?btn('kimi','Kimi 帮我选一组')+muted('点选后向 Moonshot 发送日期、偏好、预算以及候选城市、景观、可玩分钟与费用，可能计费。不发送原话或车票。')+'<div data-choice18 role="status"></div>':
    muted('当前资料和条件下未找到合适往返。可调整日期、返程时间或站名，也可在 12306 核对当天车次。'))+
    (v.to?pair(btn('out','核对去程'),btn('back','核对返程')):'')+
    btn('official','去 12306 查询')+
    (list.length?muted('点「联网查往返票价」仅向 12306 查询这一组的上车日期和站对，结果会按当前条件重新排序。'):'')+
    list.map((r,i)=>'<article data-pick18="'+i+'"><strong>'+(i+1)+' · '+h(r.city)+'　'+h(serviceDuration(r.free))+' 可玩</strong>'+row(r.a,r.from)+row(r.b,r.back)+
     (r.landscape?muted('灵感 · '+r.landscape):'')+'<b class="'+(r.over?'w18alert':'')+'">'+(r.known?'车票与住宿 ':'已知合计 ')+yen(r.cost)+(r.over?' · 超预算':r.known?'':' · 待补价')+'</b>'+
     (rail10.active(v.day)&&rail10.active(v.back)?btn('price'+i,'联网查往返票价'):'')+
     btn('save'+i,'存为独立方案',true)+'</article>').join('')+(list.length?muted('保存后可调整游玩时段与住宿，时刻、票价和景点开放请另行核实。'):'');
   out.scrollIntoView({block:'start'});
   on('official',()=>booking());
   on('out',()=>openPlanner11('direct',false,{day:v.day,from:v.from,to:v.to}));
   on('back',()=>openPlanner11('direct',false,{day:v.back,from:v.to,to:v.from}));
   list.forEach((r,i)=>on('price'+i,async e=>{
    const line=q('[data-choice18]');
    out.querySelectorAll('button').forEach(b=>b.disabled=true);
    e.currentTarget.textContent='核对票价中…';
    const result=await Promise.allSettled([r.a,r.b].map(l=>rail10.get(l.day,l.from,l.to)));
    const count=result.filter(t=>t.status==='fulfilled'&&t.value>0).length;
    const current=d.open&&rev===seq;
    if(result.some(t=>t.status==='fulfilled'))window.dispatchEvent(new Event('fare12change'));
    if(!current)return;
    if(rev===seq)out.querySelectorAll('button').forEach(b=>b.disabled=false);
    f.requestSubmit();
    const note=count?'有 '+count+' 个方向返回资料，已重排方案。未匹配的席别请在 12306 核实。':'未获得可核验的往返报价，请去 12306 查询。本机已有资料仍按各自日期显示。';
    const status=q('[data-choice18]')||line;status.textContent=note;if(!status.isConnected)p.error(note);
   }));
   list.forEach((r,i)=>on('save'+i,()=>{
    if(seq!==rev||fare(r.a)!==r.costOut||fare(r.b)!==r.costBack)return p.error('报价已失效，请重新查往返');
    const x=load();if(!x)return invalid();const a=build(r,v);
    x.active=a.id;x.plans.unshift(a);
    if(save(x,p.error)){p.close();open();}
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
    }catch{target.textContent='未获得有效推荐，可继续使用本机候选。';}
    finally{b.disabled=false;}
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
 return {open,plan,holiday,claims,watch,assistant,valid,refresh,compare,issues,windows,intent,pairs,build};
})();
