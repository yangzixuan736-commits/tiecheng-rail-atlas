// One data set per transaction. Import never overwrites an existing observation or enables alarms.
const vault15=(()=>{
 const categories={
  wait:['候补订单','tc-buy14','此分类不包含行程关联和备选决定，也不含核实记录与提醒。迁移这些资料请使用本地备份中的「新版加密导出」。'],
  walk:['换乘耗时','tc-transfer14','同一时间的记录保留本机版本。最多 180 条。'],
  train:['车组重逢与涂装','tc-reunion14','摄影作品请另用收藏备份。'],
  month:['通勤月历','tc-month15','仅在本机还没有通勤设置时导入，保留现有日历。'],
  gps:['精确位置轨迹','','每次选择一条。文件包含精确位置和时间，请勿公开。']
 };
 const fields='t lon lat acc alt bearing speed km seconds integrated calc gap'.split(' ');
 const check=v=>{if(!v)throw Error('记录不完整、格式异常或超出支持范围');};
 function point(a,prev){
  check(Array.isArray(a)&&a.length===12&&a.slice(0,10).every((v,i)=>Number.isFinite(v)||i>=4&&i<=6&&v===null)&&a.slice(10).every(v=>typeof v==='boolean'));
  const p=Object.fromEntries(fields.map((k,i)=>[k,a[i]]));
  check(Number.isSafeInteger(p.t)&&p.t>946656000000&&p.t<4102416000000&&(!prev||p.t>prev.t)&&Math.abs(p.lon)<=180&&Math.abs(p.lat)<=90&&p.acc>=0&&p.acc<=50&&Math.abs(p.alt)<=100000&&p.bearing>=0&&p.bearing<=360&&p.speed>=0&&p.speed<=520&&[p.km,p.integrated,p.seconds].every(v=>v>=0&&v<1e7));
  return p;
 }
 function clean(kind,v){
  if(kind==='month'){check(plan15.validMonth(v));return v;}
  if(kind==='gps'){
   check(Array.isArray(v?.rows)&&v.rows.length>0&&v.rows.length<=18000&&Number.isSafeInteger(v.id)&&v.id>946656000000&&v.id<4102416000000);
   let last;return {id:v.id,pts:v.rows.map(a=>(last=point(a,last)))};
  }
  if(kind==='train'){
   check(Array.isArray(v?.pins)&&Array.isArray(v.events)&&v.events.length<40000&&v.pins.every(n=>Number.isInteger(n)&&n>=0&&n<=4));
   return {pins:[...new Set(v.pins)],events:v.events.map(r=>{
    check(r&&r.n&&reunion14.unit(r.n)===r.n&&backupDate(r.day)&&r.day>='2000-01-01'&&Number.isInteger(r.flags)&&r.flags>=1&&r.flags<=7);
    return {n:r.n,day:r.day,station:backupText(r.station,32,true),flags:r.flags,paint:reunion14.current(r.n,r.paint,r.day)?r.paint:-1};
   })};
  }
  check(Array.isArray(v)&&v.length<40000);
  if(kind==='walk')return v.map(r=>{check(transfer14.valid(r));const {id,a,b,mode,total,walk}=r;return {id,a,b,mode,total,walk};});
  check(kind==='wait');
  return v.map(r=>{
   check(purchase14.valid(r)&&/^(?:[A-Z]{1,2})?\d{1,6}$/.test(r.train));
   const {day,dep,train,end,time,id,state}=r,from=backupText(r.from,40,true),to=backupText(r.to,40,true),arr=backupTime(r.arr),arrDay=backupDate(r.arrDay);
   check(stationName(from)!==stationName(to)&&day+'T'+dep>end+'T'+time&&(!arr||arrDay&&arrDay+'T'+arr>day+'T'+dep));
   let backup='',backupTimes='';
   if(r.backup){
    const link=JSON.parse(backupText(r.backup,360,true)),times=JSON.parse(backupText(r.backupTimes,120,true));
    check(Array.isArray(link)&&link.length===5&&Array.isArray(times)&&times.length===3);
    backup=JSON.stringify([backupID(link[0]),backupDate(link[1]),backupText(link[2],60,true),backupText(link[3],60,true),backupText(link[4],12)]);
    backupTimes=JSON.stringify([backupTime(times[0]),backupTime(times[1]),backupDate(times[2])]);
   }
   return {day,dep,train,end,time,id,state,from,to,arr,arrDay,backup,backupTimes,lead:0};
  });
 }
 function local(k){
  const raw=localStorage.getItem(categories[k][1]);
  const v=raw===null?(k==='train'?{pins:[],events:[]}:[]):JSON.parse(raw);
  clean(k,v);return {raw,v};
 }
 const count=(k,v)=>k==='train'?v.events.length+v.pins.length:k==='gps'||k==='month'?1:v.length;
 function pack(k,v){
  if(k==='gps')v={id:v.id,rows:v.pts.map(p=>fields.map(f=>p[f]??(f==='integrated'?p.km:null)))};
  const cleanData=clean(k,v);check(count(k,cleanData));
  return checkBackupPrivacy({format:'tiecheng-journal',version:1,kind:k,data:k==='gps'?v:cleanData});
 }
 async function plan(doc){
  const k=doc.kind;check(doc.format==='tiecheng-journal'&&doc.version===1&&typeof k==='string'&&Object.prototype.hasOwnProperty.call(categories,k));
  const rows=checkBackupPrivacy(clean(k,doc.data));
  if(k==='month'){
   const name=categories[k][1],present=localStorage.getItem(name)!==null;
   return {added:+!present,dup:+present,hint:rows.month+' · 现有月历优先',apply:async()=>{
    check(localStorage.getItem(name)===null);localStorage.setItem(name,JSON.stringify(rows));
   }};
  }
  if(k==='gps'){
   const has=!!(await gps13.db('get',rows.id));
   return {added:+!has,dup:+has,apply:()=>gps13.db('add',rows),hint:stamp(rows.id)+' · '+rows.pts.length+' 个定位点'};
  }
  const {raw,v}=local(k),before=count(k,v);
  if(k==='train'){
   const tag=r=>JSON.stringify([r.n,r.day,r.station]),seen=new Set(v.events.map(tag));
   for(const row of rows.events)if(!seen.has(tag(row))){seen.add(tag(row));v.events.push(row);}
   v.pins=[...new Set([...v.pins,...rows.pins])];
  }else{
   const ids=new Set(v.map(r=>r.id)),key=r=>JSON.stringify([r.day,r.train,stationName(r.from),stationName(r.to),r.state]),seen=new Set(k==='wait'?v.map(key):[]);
   for(const row of rows){
    if(k==='wait'){
     if(seen.has(key(row)))continue;
     row.id=nextBackupID(ids,row.id);seen.add(key(row));
    }else if(ids.has(row.id))continue;
    ids.add(row.id);v.push(row);
   }
   if(k==='walk'){if(v.length>180)throw Error('合并后超过 180 条，请先整理本机换乘记录。');v.sort((a,b)=>a.id-b.id);}
  }
  const added=count(k,v)-before;
  return {added,dup:count(k,rows)-added,hint:'重复项保留本机版本。',apply:async()=>{
   const name=categories[k][1];
   if(localStorage.getItem(name)!==raw)throw Error('预览后本机记录有变化，请重新导入。');
   localStorage.setItem(name,JSON.stringify(checkBackupPrivacy(v)));
  }};
 }
 const stamp=id=>new Date(id+28800000).toISOString().slice(0,19).replace('T',' ');
 async function preview(doc){
  try{
   const result=await plan(doc),[label,,help]=categories[doc.kind];
   const d=toolDialog08('确认恢复',`<section class="mod12"><article class="tile12"><small>${label}</small><h2>新增 ${result.added}　重复 ${result.dup}</h2><p>${result.hint}</p><p>${help}</p></article><button class="primary" ${!result.added?'disabled':''}>确认导入</button><small role="status"></small></section>`,'restore15');
   const b=d.querySelector('.primary');
   b.onclick=async()=>{b.disabled=true;try{await result.apply();}catch{d.querySelector('[role=status]').textContent='未写入，请检查存储空间和本机记录后重新导入。';return;}
    dismiss14();render();purchase14.refresh();window.dispatchEvent(new Event('transfer14change'));msg('恢复完成 · 新增 '+result.added+' 条');};
  }catch{msg('文件未导入，请检查备份内容、大小和版本，换乘记录总数不能超过 180。');}
 }
 function open(){
  const d=toolDialog08('分类备份',`<section class="mod12"><small>各类资料可独立迁移。文件未加密，妥善保管。不会导出 API 密钥或启用提醒。</small>
  <button data-import class="primary">选择备份文件 · 预览后导入</button>
  <div class="grid08"><button onclick="exportRailBackup()">行程与足迹</button><button onclick="openArchive13()">照片与勋章</button></div>
  ${Object.entries(categories).map(([k,[label,,help]])=>`<article class="tile12"><h3>${label}</h3><p>${help}</p>
  ${k==='gps'?'<select aria-label="选择轨迹"><option value="">选择保存过的轨迹</option></select><label><input type="checkbox" style="width:auto"> 同意在文件中包含精确位置</label>':''}
  <button class="wide" data-save15="${k}">导出${label}</button></article>`).join('')}<p role="status"></p></section>`,'vault15');
  const q=s=>d.querySelector(s);
  q('[data-import]').onclick=()=>{if(window.RailAndroid?.pickBackup)RailAndroid.pickBackup();else{const e=document.createElement('input');e.type='file';e.accept='.json,application/json,text/plain';e.onchange=()=>readRailBackupFile(e);e.click();}};
  gps13.db('getAllKeys').then(keys=>{if(d.open)for(const id of keys.reverse())q('select').add(new Option(stamp(id),String(id)));}).catch(()=>{if(d.open)q('select').disabled=true;});
  for(const b of d.querySelectorAll('[data-save15]'))b.onclick=async()=>{
   const k=b.dataset.save15;
   try{
    if(k==='gps'&&(!q('select').value||!q('input').checked))throw Error('先选择一条手动保存的轨迹，并确认精确位置导出。');
    const v=k==='gps'?await gps13.db('get',+q('select').value):k==='month'?pref09('tc-month15',null):local(k).v;
    if(!v||!count(k,v))throw Error('本机还没有这类资料');
    const text=JSON.stringify(pack(k,v)),blob=new Blob([text],{type:'application/json'});
    if(blob.size>backupByteLimit)throw Error('文件超过 4 MiB，未导出。');
    if(typeof shield16==='object'&&shield16.protect())return shield16.encrypt(text);
    if(window.RailAndroid?.exportBackup)RailAndroid.exportBackup(text);
    else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='铁程-'+categories[k][0]+'-'+offsetDate(0)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);}
   }catch(e){msg(e instanceof SyntaxError?'本机数据格式不正确':e.message);}
  };
 }
 return {open,pack,plan,preview};
})();
function openVault15(){vault15.open();}
