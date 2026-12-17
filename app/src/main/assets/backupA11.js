// Encrypted trip backup, v2. Preserve the v1 allowlist and resolve relationships only after ID remapping.
const backupA11=(()=>{
 const {matching,cardTimes,ownerKey}=purchase14;
 const identity=stewardA11.identity;
 const originalKeys='id day dep from to train arr arrDay end time lead state decision check';
 function requireValid(test){if(!test)throw Error('行程、提醒或候补资料不完整，请核对备份');}
 function fields(obj,names){
  const allowed=names.split(' ');
  requireValid(Object.keys(backupObject(obj)).every(k=>allowed.includes(k)));
 }
 function waitRows(raw){
  const rows=raw===null?[]:JSON.parse(raw);
  requireValid(Array.isArray(rows)&&rows.every(purchase14.valid)&&new Set(rows.map(w=>w.id)).size===rows.length);
  return rows;
 }
 const byId=rows=>new Map(rows.map(t=>[t.id,t]));
 function make(){
  const local=backupLocalState(),base=backupPayload(local);
  const byKey=new Map(local.trips.map(t=>[identity(t),t]));
  const cards=byId(local.trips),tickets=new Map(local.trips.map(t=>[rideKey14(t),t]));
  const settings=local.trips.map(t=>{
   const {dep,arr,arrDay}=daybookDefaults(t),v=stewardA11.local(t,t.go11);
   const next=v?.link&&byKey.get(v.link);
   const go=v?{road:v.road,entry:v.entry,bag:v.bag,ahead:v.ahead,leave:v.leave,
    next:next&&stewardA11.following(t,local.trips)===next?next.id:null}:null;
   return {id:t.id,dep,arr,arrDay,reminderLead:t.reminderLead||0,arrivalLead:t.arrivalLead||'',go,sale:trips13.saleInfo(t)};
  });
  const waits=waitRows(localStorage.getItem(backupKeys.waits)).map(r=>{
   const a=cards.get(r.owner),b=tickets.get(r.backup);
   const owner=a&&ownerKey(a)===r.ownerKey?a.id:null;
   const alternate=b&&(!r.backupTimes||r.backupTimes===cardTimes(b))&&trips13.status(b)==='已购票'?b.id:null;
   const paused=!!(r.paused||r.owner&&(!owner||trips13.closed(a)));
   const row=Object.fromEntries(originalKeys.split(' ').filter(k=>Object.hasOwn(r,k)).map(k=>[k,r[k]]));
   return {...row,lead:paused?0:r.lead||0,owner,alternate,paused};
  });
  const doc=checkBackupPrivacy({...base,version:2,settings,waits});
  parse(doc);
  return doc;
 }
 function parse(data){
  fields(data,'format version trips favorites settings waits');
  requireValid(Array.isArray(data.settings)&&Array.isArray(data.waits));
  const {settings,waits,...base}=data;
  const plain=readBackupDocument(JSON.stringify({...base,version:1}));
  const cards=byId(plain.trips);
  requireValid(cards.size===plain.trips.length&&settings.length===cards.size);
  for(const r of base.favorites)fields(r,'from to');
  const validRef=id=>id===null||Number.isSafeInteger(id)&&cards.has(id);
  settings.forEach((s,i)=>{
   const t=plain.trips[i],source=base.trips[i];
   fields(source,'id from to train day deadline serviceDate rideState connection card footprint');
   if(source.card)fields(source.card,'dep arr arrDay carriage seat gate');
   if(source.footprint)fields(source.footprint,'from to model line km');
   if(source.connection)fields(source.connection,'id title order');
   fields(s,'id dep arr arrDay reminderLead arrivalLead sale go');
   requireValid(Number.isSafeInteger(s.id)&&s.id===t.id&&source.id===t.id&&backupTime(s.dep)===s.dep&&
    backupTime(s.arr)===s.arr&&backupDate(s.arrDay)===s.arrDay&&backupCardValid(s,t.day)&&
    [0,...reminderLeads].includes(s.reminderLead)&&['','15','two'].includes(s.arrivalLead));
   if(s.sale!==null){
    fields(s.sale,'day dep lead check');
    requireValid(trips13.validSale({...t,card:s},s.sale)&&(!Object.hasOwn(s.sale,'check')||trips13.validCheck(s.sale.check)));
   }
   const g=s.go;
   if(g!==null){
    fields(g,'road entry bag leave next ahead');
    requireValid(stewardA11.local(t,{...g,link:'',key:identity(t)})&&validRef(g.next));
    if(g.next!==null){
     const b=cards.get(g.next);
     requireValid(t.connection&&b.connection?.id===t.connection.id&&b.connection.order===t.connection.order+1);
    }
   }
  });
  const used=new Set(),open=new Set();
  for(const r of waits){
   fields(r,originalKeys+' owner alternate paused');
   const {owner,alternate,paused,...row}=r;
   requireValid(!used.has(r.id)&&validRef(owner)&&validRef(alternate)&&typeof paused==='boolean'&&
    (!paused||!r.lead)&&Number.isInteger(r.lead)&&purchase14.valid(row)&&
    (!Object.hasOwn(r,'check')||trips13.validCheck(r.check))&&
    (!alternate||!matching(r,cards.get(alternate))&&cards.get(alternate).rideState===1));
   used.add(r.id);
   if(!r.state){const k=route(r);requireValid(!open.has(k));open.add(k);}
  }
  return checkBackupPrivacy({...plain,settings,waits});
 }
 const route=r=>JSON.stringify([r.day,r.train,stationName(r.from),stationName(r.to)]);
 const moment=r=>Date.parse(r.day+'T'+r.dep+':00+08:00')-r.lead*60000;
 const same=(a,b,names)=>names.split(' ').every(k=>(a[k]??'')===(b[k]??''));
 function merge(plan,input){
  const raw=localStorage.getItem(backupKeys.waits);
  plan.raw={...plan.raw,waits:raw};
  const waits=waitRows(raw),options=[],stats={sale:0,go:0,wait:0,kept:0,skipped:0};
  const meta={options,stats,waits,dirty:new Set()};
  plan.extra=meta;
  const touch=k=>meta.dirty.add(k);
  const clocks=new Map(),mapped=new Map();
  const status=t=>trips13.status(t,plan.stateRows);
  const open=t=>!['已完成','已取消'].includes(status(t));
  input.settings.forEach((s,i)=>{
   const t=plan.trips[plan.targets[i]],stamp=cardTimes(t);
   clocks.set(t.id,stamp);
   if(stamp===JSON.stringify([s.dep,s.arr,s.arrDay]))mapped.set(s.id,t);
   else stats.kept++;
  });
  // Mutations are applied to the detached plan only, after explicit per-alert consent.
  function offer(title,row,key,activate){
   if(!row||!(moment(row)>Date.now())){stats.skipped++;return;}
   options.push({title,row,enable(){activate();touch(key);}});
  }
  for(const s of input.settings){
   const t=mapped.get(s.id);
   if(!t)continue;
   if(!open(t)){
    if(s.reminderLead||s.arrivalLead||s.go?.leave||s.go?.next||s.sale)stats.skipped++;
    continue;
   }
   const g=s.go;
   if(g){
    if(!t.go11){
     t.go11={key:identity(t),road:g.road,entry:g.entry,bag:g.bag,ahead:g.ahead,leave:false,link:''};
     touch('trips');stats.go++;
    }
    const v=t.go11;
    if(!same(v,g,'road entry bag ahead'))stats.kept++;
    else{
     if(g.leave&&!v.leave)offer('出门',{day:t.day,dep:s.dep,lead:g.road+g.entry+g.bag,train:t.train,from:t.from},'trips',()=>v.leave=true);
     if(g.next!==null){
      const b=mapped.get(g.next);
      if(!b||!open(b)||!t.connection||b.connection?.id!==t.connection.id||b.connection.order!==t.connection.order+1||v.link&&v.link!==identity(b))stats.kept++;
      else if(!v.link)offer('换乘',stewardA11.connection(t,b,v.ahead).row,'trips',()=>v.link=identity(b));
     }
    }
   }
   if(s.reminderLead&&!t.reminderLead)offer('发车',reminderRow({...t,reminderLead:s.reminderLead}),'trips',()=>t.reminderLead=s.reminderLead);
   if(s.arrivalLead&&!t.arrivalLead)offer('到站',arrivalRow08({...t,arrivalLead:s.arrivalLead}),'trips',()=>t.arrivalLead=s.arrivalLead);
   if(s.sale){
    const old=plan.stateRows[t.id],key=rideKey14(t);
    if(status(t)!=='计划行程'||old&&old.key!==key||old?.sale&&(!same(old.sale,s.sale,'day dep')||!trips13.validSale(t,old.sale))){stats.kept++;continue;}
    if(!old?.sale){
     plan.stateRows[t.id]={...old,key,sale:{...s.sale,times:clocks.get(t.id),lead:0}};
     touch('states');stats.sale++;
    }
    const sale=plan.stateRows[t.id].sale;
    if(s.sale.lead&&!sale.lead)offer('起售',{...s.sale,train:t.train,from:t.from},'states',()=>sale.lead=s.sale.lead);
   }
  }
  const localWait=byId(waits),ids=new Set(localWait.keys()),history=new Map(),active=new Map();
  const waitKey=w=>JSON.stringify([route(w),w.state,w.end,w.time,w.dep]);
  for(const w of waits){
   if(w.state)history.set(waitKey(w),w);else active.set(route(w),w);
  }
  for(const source of input.waits){
   const {owner,alternate,paused,...r}=source;
   const a=mapped.get(owner),b=mapped.get(alternate);
   const stale=paused||!!owner&&(!a||!open(a));
   if(a){r.owner=a.id;r.ownerKey=ownerKey(a);if(stale)r.paused=true;}
   const linked=b&&status(b)==='已购票';
   r.backup=linked?rideKey14(b):'';r.backupTimes=linked?clocks.get(b.id):'';
   if(stale||alternate&&!linked){stats.kept++;delete r.check;}
   r.lead=0;
   const prior=localWait.get(r.id);
   const old=prior&&route(prior)===route(r)?prior:r.state?history.get(waitKey(r)):active.get(route(r));
   if(old&&!same(old,r,'dep arr arrDay end time state owner ownerKey backup backupTimes paused decision')){
    stats.kept++;continue;
   }
   if(!old){
    r.id=nextBackupID(ids,r.id);
    requireValid(purchase14.valid(r));
    waits.push(r);stats.wait++;touch('waits');
    if(r.state)history.set(waitKey(r),r);else active.set(route(r),r);
   }
   const target=old||r;
   if(!stale&&source.lead&&!target.lead)offer('候补截止',{day:r.end,dep:r.time,lead:source.lead,train:r.train,from:r.from},'waits',()=>target.lead=source.lead);
  }
  options.sort((a,b)=>moment(a.row)-moment(b.row));
  meta.clocks=clocks;
  return plan;
 }
 function preview(d,plan){
  const {options,stats}=plan.extra,canSet=!!reminderBridge();
  const panel=document.createElement('section');panel.className='resume11';
  const summary=document.createElement('p');
  summary.textContent='新版备份 · 新增出门参数 '+stats.go+' 组、起售 '+stats.sale+' 条、候补 '+stats.wait+' 条。核实记录来自备份中的个人填写，请在 12306 再核对。';
  panel.append(summary);
  if(stats.kept||stats.skipped){
   const note=document.createElement('p');note.className='backupConflict';
   note.textContent='时刻、状态或关联冲突 '+stats.kept+' 处，保留本机记录或断开失效关联。已过期或条件不足的提醒 '+stats.skipped+' 条。';panel.append(note);
  }
  if(options.length){
   const guide=document.createElement('p');
   guide.textContent=options.length+' 项提醒 · 北京时间。'+(canSet?'勾选后才会启用。':'当前环境无法设置安卓通知。')+'可再次导入原文件选择。';
   panel.append(guide);
   options.forEach((o,i)=>{
    const {row,title}=o,label=document.createElement('label'),box=document.createElement('input');
    box.type='checkbox';box.disabled=!canSet;box.dataset.resume=i;
    const text=document.createElement('span'),stamp=document.createElement('small');
    text.textContent=[title,row.train,row.from].filter(Boolean).join('　');
    stamp.textContent=stewardA11.when(row)+' · 提前 '+row.lead+' 分钟';
    text.append(stamp);label.append(box,text);
    panel.append(label);
   });
  }
  d.querySelector('.backupActions').before(panel);
 }
 function choose(d,plan){
  const selected=[...d.querySelectorAll('[data-resume]:checked')].map(b=>plan.extra.options[+b.dataset.resume]);
  // The schedule can update while the confirmation sheet is open.
  if(plan.trips.some(t=>plan.extra.clocks.has(t.id)&&cardTimes(t)!==plan.extra.clocks.get(t.id)))return false;
  if(selected.some(o=>!reminderBridge()||!o||!(moment(o.row)>Date.now())))return false;
  for(const option of selected)option.enable();
  return true;
 }
 function save(){
  try{shield16.encrypt(JSON.stringify(make()));}
  catch(e){msg('导出失败，请检查本机行程和候补资料。'+(e.message.includes('密钥')?'请先移除疑似密钥。':''));}
 }
 return {save,parse,merge,preview,choose};
})();
