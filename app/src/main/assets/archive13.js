// Collection volumes are deliberately separate from location, API and system settings.
const archive13=(()=>{
 const fields=['model','station','place','taken','unit'],keys=['tc-models08','tc-stamps12','tc-map-rides12','tc-corridors11'],read=k=>pref09(k,[]);
 const text=(s,n=120)=>{if(typeof s!=='string'||s.length>n||/[\u0000-\u001f]/.test(s))throw Error('文字资料不符合格式');return s;};
 const clean=row=>Object.fromEntries(fields.map(k=>[k,text(row[k]??'')]));
 const photoKey=r=>JSON.stringify(clean(r));
 function volume(){return {format:'tiecheng-collection',version:1,photos:[],favorites:[],stamps:[],badges:[],routes:[],lines:[],trips:[]};}
 function exportJson(o){
  const raw=JSON.stringify(checkBackupPrivacy(o)),blob=new Blob([raw],{type:'application/json'});
  if(blob.size>backupByteLimit)throw Error('超过 4 MiB，请减少选中的照片后分批备份');
  if(typeof shield16==='object'&&shield16.protect())return shield16.encrypt(raw);
  if(window.RailAndroid?.exportBackup)RailAndroid.exportBackup(raw);
  else{const url=URL.createObjectURL(blob);download08(url,'铁程-收藏-'+Date.now()+'.json');setTimeout(()=>URL.revokeObjectURL(url),60000);}
 }
 function ride(t){
  const card={};for(const k of ['dep','arr','arrDay'])if(t.card?.[k])card[k]=t.card[k];
  return backupTrip({id:t.id,day:t.day,train:t.train,from:t.from,to:t.to,deadline:t.deadline,serviceDate:t.serviceDate,footprint:t.footprint,card});
 }
 function link(t,i){const f=t.footprint;return JSON.stringify([t.id,t.day,f.from,f.to,...(i?[]:[t.train||''])]);}
 async function pack(types,photos){
  const o=volume();
  if(types.includes('models')){o.favorites=collection08();o.stamps=read(keys[1]);}
  if(types.includes('map')||types.includes('medals')){
   o.trips=record.filter(t=>t.footprint).map(ride);
   for(const [i,k] of ['routes','lines'].entries()){
    const saved=new Map(read(keys[i+2]));
    o.trips.forEach((t,n)=>{const v=saved.get(link(t,i));if(v)o[k].push([n,text(v)]);});
   }
   if(types.includes('medals'))o.badges=collect12.awards().filter(w=>w.done).map(w=>w.name);
  }
  for(const row of photos){
   const photo=await lensDB09('read',row);
   if(!photo?.startsWith('data:image/jpeg;base64,'))throw Error('照片读取失败，请重新选择');
   o.photos.push({...clean(row),line:text(gallery13.describe(row).line,32),photo});
   if(photo.length>backupByteLimit||o.photos.reduce((s,v)=>s+v.photo.length,0)>backupByteLimit)throw Error('照片超过 4 MiB，请分批选择');
  }
  return checkBackupPrivacy(o);
 }
 async function open(){
  const d=toolDialog08('收藏与足迹备份',`<section class="mod12"><article class="tile12"><small>本地 JSON · 每个文件最多 4 MiB</small><p>请勾选需要导出的项目。文件未加密，照片和足迹可能暴露行程。密钥、GPS 轨迹、同行人、座位和订单截图不在此备份中。</p></article>
  ${[['models','车型收藏与手动标记'],['map','地图足迹与线路关联'],['medals','探索勋章与解锁所需乘车足迹'],['album','摄影作品 · 可分批选择']].map(([k,s])=>`<label class="prefToggle09">${s}<input type="checkbox" name="${k}"></label>`).join('')}
  <div hidden data-photos></div><small>恢复勋章时按已合并足迹重新计算。完整行程与收藏路线请使用原有行程备份。</small>
  <div class="grid08"><button class="primary">导出所选</button><button data-in>导入预览</button></div><input hidden type="file" accept=".json,application/json"><p role="status"></p></section>`,'archive13');
  const $=s=>d.querySelector(s),box=$('[data-photos]'),message=$('[role=status]');let rows=[];
  $('[name=album]').onchange=async e=>{
   box.hidden=!e.target.checked;if(box.hidden)return;
   try{rows=(await lensDB09('list')).filter(t=>!t.spot&&t.thumb);box.innerHTML=rows.map((v,i)=>`<label class="prefToggle09"><span>${esc(v.model||'列车')} · ${esc(v.taken?.slice(0,10))}<small>${esc(v.station||v.place)}</small></span><input type="checkbox" value="${i}"></label>`).join('')||'摄影册中还没有作品';}
   catch{box.textContent='相册不可用';}
  };
  $('.primary').onclick=async e=>{
   const types=[...d.querySelectorAll('input[name]:checked')].map(v=>v.name),pics=box.hidden?[]:[...box.querySelectorAll('input:checked')].map(x=>rows[Number(x.value)]);
   if(!types.length||types.includes('album')&&!pics.length)return message.textContent='请勾选项目，摄影作品需单独选取';
   const b=e.target;b.disabled=true;
   try{const data=await pack(types,pics);if(d.open){exportJson(data);message.textContent='请在系统中确认保存位置。';}}catch(e){message.textContent=e.message;}finally{b.disabled=false;}
  };
  $('[data-in]').onclick=()=>window.RailAndroid?.pickBackup?RailAndroid.pickBackup():$('[type=file]').click();
  $('[type=file]').onchange=e=>readRailBackupFile(e.target);
 }
 function parse(raw){
  if(typeof raw!=='string'||raw.length>backupByteLimit||new Blob([raw]).size>backupByteLimit)throw Error('文件过大');
  const o=checkBackupPrivacy(JSON.parse(raw));
  if(o.format!=='tiecheng-collection'||o.version!==1||Object.keys(volume()).slice(2).some(k=>!Array.isArray(o[k])||o[k].length>5000))throw Error('收藏文件格式无效');
  o.stamps.forEach(v=>{if(!/^.{1,50}\|[012]$/.test(text(v)))throw Error('标记无效');});
  o.favorites.forEach(s=>text(s,40));o.badges.forEach(s=>text(s,60));
  for(const [n,v] of [...o.lines,...o.routes]){text(v,60);if(!Number.isInteger(n)||!o.trips[n])throw Error('区段关联无效');}
  if(o.photos.length>150)throw Error('请拆分为较小相册');
  for(const r of o.photos){
   clean(r);
   if(typeof r.photo!=='string'||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(r.photo))throw Error('照片格式无效');
  }
  o.trips=o.trips.map(t=>{if(!t.footprint)throw Error('足迹缺失');return ride(t);});
  return o;
 }
 async function preview(raw){
  const d=toolDialog08('导入收藏预览','<section class="mod12"><p role="status">检查文件…</p></section>','merge13');
  const box=d.querySelector('section'),status=d.querySelector('[role=status]');
  try{
   const o=parse(raw),incoming=readBackupDocument(JSON.stringify({format:'tiecheng-backup',version:1,trips:o.trips,favorites:[]}));
   const plan=planBackupMerge(backupLocalState(),incoming),before=keys.map(k=>localStorage.getItem(k)),added=[],seen=new Map();
   if(o.photos.length)for(const r of await lensDB09('list'))if(!r.spot)seen.set(photoKey(r),r);
   for(const r of o.photos){
    const k=photoKey(r),prev=seen.get(k);
    if(prev&&(prev.photo||await lensDB09('read',prev))===r.photo)continue;
    const img=new Image();img.src=r.photo;await img.decode();
    if(!img.width||img.width*img.height>12000000)throw Error('图片尺寸超限');
    const thumb=await lensThumb09(r.photo);
    added.push({...clean(r),line:text(r.line||'',32),spot:false,thumb,photo:r.photo});seen.set(k,r);
   }
   const data=[...keys.slice(0,2).map((k,i)=>[...new Set([...read(k),...(i?o.stamps:o.favorites)])])];
   for(const [i,k] of ['routes','lines'].entries()){
    const bind=new Map(read(keys[i+2]));
    for(const [n,name] of o[k]){
     const orig=o.trips[n],dest=plan.trips.find(t=>backupTripKey(t)===backupTripKey(orig));
     if(!dest?.footprint||dest.footprint.from!==orig.footprint.from||dest.footprint.to!==orig.footprint.to)continue;
     const id=link(dest,i);if(!bind.has(id))bind.set(id,name);
    }
    data.push([...bind]);
   }
   const count=plan.counts.footprints;
   if(!d.open)return;
   status.textContent=`足迹新增 ${count.added}、补全 ${count.updated}、重复 ${count.duplicate}。摄影作品新增 ${added.length}、重复 ${o.photos.length-added.length}。新增收藏或标记 ${data[0].length+data[1].length-read(keys[0]).length-read(keys[1]).length} 项。${plan.conflicts?'冲突 '+plan.conflicts+' 项，保留本机。':''}勋章按足迹重算。`;
   const b=document.createElement('button');b.className='primary';b.textContent='确认合并至本机';box.append(b);
   b.onclick=async()=>{
    b.disabled=true;
    const inserted=[];let writing=false,committed=false;
    try{
     for(const photo of added)inserted.push(await lensDB09('save',photo));
     if(!d.open||keys.some((k,i)=>localStorage.getItem(k)!==before[i]))throw Error();
     writing=true;keys.forEach((k,i)=>localStorage.setItem(k,JSON.stringify(data[i])));
     commitBackupMerge(plan);committed=true;record=plan.trips;favoriteRoutes=plan.favorites;
     rememberRailWrite('trips',record);rememberRailWrite('favorites',favoriteRoutes);reconcileReminders(record);
     closeRailDialog(d);render();msg('已合并至本机');
    }catch{
     if(!committed){
      if(writing)keys.forEach((k,i)=>{try{restoreBackupValue(k,before[i]);}catch{}});
      for(const id of inserted)await lensDB09('delete',{id}).catch(()=>{});
     }
     status.textContent=committed?'已写入，请重新打开铁程':'合并未完成，请检查可用空间并重新预览';
    }
   };
  }catch{status.textContent='文件无法验证，请检查格式、图片或本机存储。未更改本机资料。';}
 }
 return {open,pack,parse,preview};
})();
window.openArchive13=archive13.open;
