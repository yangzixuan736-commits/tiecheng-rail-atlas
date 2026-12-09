/* Load before readers of tc-trips and tc-favorites-v1. A journal exists only
   between two-key commits; recovery rolls an interrupted commit back. */
const backupKeys={trips:'tc-trips',favorites:'tc-favorites-v1',journal:'tc-import-journal-v1'};
const backupByteLimit=4*1024*1024;
let backupRecoveryFailed=false;
function restoreBackupValue(key,raw){if(raw===null)localStorage.removeItem(key);else localStorage.setItem(key,raw);}
function recoverBackupStorage(){
 const raw=localStorage.getItem(backupKeys.journal);if(raw===null)return;
 const j=JSON.parse(raw);
 if(!j||j.version!==1||!['trips','favorites'].every(k=>j[k]===null||typeof j[k]==='string'))throw Error('导入恢复数据异常');
 for(const k of ['trips','favorites'])restoreBackupValue(backupKeys[k],j[k]);
 localStorage.removeItem(backupKeys.journal);
}
try{recoverBackupStorage();}catch{backupRecoveryFailed=true;}
function backupLocalState(){
 if(backupRecoveryFailed)throw Error('本机存储恢复未完成，请释放空间后重新打开');
 const raw={},data={};
 for(const k of ['trips','favorites']){
  raw[k]=localStorage.getItem(backupKeys[k]);data[k]=JSON.parse(raw[k]===null?'[]':raw[k]);
  if(!Array.isArray(data[k]))throw Error('本机数据格式异常');
 }
 return {raw,...data};
}
function backupObject(v){if(!v||typeof v!=='object'||Array.isArray(v))throw Error('记录格式不正确');return v;}
function backupText(value,max,required=false){
 if(value===undefined||value===null)value='';
 if(typeof value!=='string'||value.length>max||/[<>\u0000-\u001f\u007f]/u.test(value))throw Error('文字字段格式不正确');
 const s=value.trim();if(required&&!s)throw Error('缺少站名');return s;
}
function backupID(v){
 if(typeof v==='string'&&/^[1-9]\d{0,15}$/.test(v))v=Number(v);
 if(!Number.isSafeInteger(v)||v<=0)throw Error('记录编号无效');return v;
}
function backupDate(value){
 const s=backupText(value,10);if(!s)return '';
 const d=new Date(s+'T00:00:00Z');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||!Number.isFinite(+d)||d.toISOString().slice(0,10)!==s)throw Error('日期无效');
 return s;
}
function backupTime(value){
 const s=backupText(value,5);
 if(s&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s))throw Error('时刻无效');return s;
}
function backupRoute(row){
 backupObject(row);const from=backupText(row.from,80,true),to=backupText(row.to,80,true);
 if(stationName(from)===stationName(to))throw Error('起终点相同');return {from,to};
}
function backupCardValid(c,day){
 if(c.arrDay&&!c.arr)return false;
 return !c.arr||(!(c.arrDay&&day&&c.arrDay<day)&&!((!c.arrDay||c.arrDay===day)&&c.dep&&c.arr<c.dep));
}
function backupTrip(source){
 const t={...backupRoute(source),day:backupDate(source.day),train:backupText(source.train,24),deadline:backupTime(source.deadline)};
 if(source.id!=null)t.id=backupID(source.id);
 if(source.serviceDate)t.serviceDate=backupDate(source.serviceDate);
 if(source.card!=null){
  const c=backupObject(source.card),out={};
  for(const [k,max] of [['carriage',18],['seat',18],['gate',60]])if(Object.hasOwn(c,k))out[k]=backupText(c[k],max);
  for(const k of ['dep','arr'])if(Object.hasOwn(c,k))out[k]=backupTime(c[k]);
  if(Object.hasOwn(c,'arrDay'))out.arrDay=backupDate(c.arrDay);
  if(!backupCardValid(out,t.day))throw Error('到发日期或时刻顺序有误');t.card=out;
 }
 if(source.footprint!=null){
  const f=source.footprint,r=backupRoute(f);
  const line=f.line??'other';
  if(!['other','jinghu'].includes(line)||line==='jinghu'&&!footprintSegment(r.from,r.to).length)throw Error('足迹线路与站点不符');
  t.footprint={...r,line,model:backupText(f.model,50)};
 }
 if(source.connection!=null){
  const c=backupObject(source.connection);
  if(!Number.isSafeInteger(c.order)||c.order<0)throw Error('联程序号无效');
  t.connection={id:backupID(c.id),order:c.order,title:backupText(c.title,40)};
 }
 return t;
}
function backupPayload(local=backupLocalState()){
 return {format:'tiecheng-backup',version:1,favorites:local.favorites.map(backupRoute),trips:local.trips.map(backupTrip)};
}
function readBackupDocument(text){
 if(typeof text!=='string'||text.length>backupByteLimit||new Blob([text]).size>backupByteLimit)throw Error('备份文件超过 4 MiB 或无法读取');
 let data;try{data=JSON.parse(text.replace(/^\uFEFF/,''));}catch{throw Error('文件不是有效的 JSON');}
 // Older plain trip arrays contain the original saved-card shape.
 if(Array.isArray(data))data={version:1,format:'tiecheng-backup',trips:data,favorites:[]};
 if(!data||data.format!=='tiecheng-backup'||data.version!==1)throw Error('无法识别的备份格式或版本');
 if(!Array.isArray(data.trips)||!Array.isArray(data.favorites))throw Error('缺少行程或收藏列表');
 const trips=data.trips.map(backupTrip),favorites=data.favorites.map(backupRoute);
 return {trips,favorites};
}
const backupRouteKey=r=>JSON.stringify([stationName(r.from),stationName(r.to)]);
const backupTripKey=t=>JSON.stringify([backupRouteKey(t),t.day||'',(t.train||'').toUpperCase(),t.deadline||'']);
function nextBackupID(used,wanted){
 let id=Number.isSafeInteger(wanted)&&wanted>0&&!used.has(wanted)?wanted:Date.now();
 while(used.has(id))id++;used.add(id);return id;
}
function planBackupMerge(local,incoming){
 const trips=local.trips.map(t=>({...t})), favorites=[...local.favorites];
 const routeKeys=new Set(favorites.map(backupRouteKey)), indices=new Map(),ids=new Set();
 trips.forEach((t,i)=>{ids.add(Number(t.id));const key=backupTripKey(t);if(!indices.has(key))indices.set(key,i);});
 const stats=()=>({added:0,updated:0,duplicate:0});
 const counts={trips:stats(),favorites:stats(),footprints:stats()}, conflicts=new Set();
 for(const r of incoming.favorites){
  const key=backupRouteKey(r);if(routeKeys.has(key)){counts.favorites.duplicate++;continue;}
  routeKeys.add(key);favorites.push(r);counts.favorites.added++;
 }
 const grouped=new Map(),seen=new Map(),newRows=new Set(),changes=new Set(),footStates=new Map();
 function rememberChange(i){changes.add(i);}
 function fill(target,source,i){
  let changed=false;
  for(const [k,v] of Object.entries(source)){
   if(!Object.hasOwn(target,k)||(!target[k]&&v)){target[k]=v;changed=true;}
   else if(target[k]&&v&&target[k]!==v)conflicts.add(i);
  }
  return changed;
 }
 for(const source of incoming.trips){
  const key=backupTripKey(source),exists=indices.has(key),i=exists?indices.get(key):trips.length;
  seen.set(i,(seen.get(i)||0)+1);
  if(!exists){
   const {connection,...t}=source;trips.push({...t,id:nextBackupID(ids,source.id)});indices.set(key,i);newRows.add(i);
  }
  const t=trips[i];
  if(exists){
   if(source.serviceDate){if(!t.serviceDate){t.serviceDate=source.serviceDate;rememberChange(i);}else if(t.serviceDate!==source.serviceDate)conflicts.add(i);}
   if(source.card){const c={...(t.card||{})};if(fill(c,source.card,i)){if(backupCardValid(c,t.day)){t.card=c;rememberChange(i);}else conflicts.add(i);}else if(!t.card&&Object.keys(source.card).length){t.card={...source.card};rememberChange(i);}}
  }
  if(source.footprint){
   const sf=source.footprint;let action='duplicate';
   if(!exists||!t.footprint){t.footprint={...sf};action='added';rememberChange(i);}
   else if(backupRouteKey(sf)===backupRouteKey(t.footprint)){
    const f={...t.footprint};if(fill(f,{model:sf.model,line:sf.line},i)){t.footprint=f;action='updated';rememberChange(i);}
   }else conflicts.add(i);
   const prior=footStates.get(i);footStates.set(i,prior==='added'||action==='added'?'added':prior==='updated'||action==='updated'?'updated':'duplicate');
   if(prior)counts.footprints.duplicate++;
  }
  if(source.connection){
   const g=source.connection;if(!grouped.has(g.id))grouped.set(g.id,[]);
   grouped.get(g.id).push({i,order:g.order,title:g.title});
  }
 }
 // Match group membership through final trip indices, independently of source IDs.
 const groupIds=new Set(trips.filter(t=>t.connection).map(t=>t.connection.id)), members=new Map();
 trips.forEach((t,i)=>{if(t.connection){const id=t.connection.id;if(!members.has(id))members.set(id,[]);members.get(id).push(i);}});
 for(const [sourceId,legs] of grouped){
  legs.sort((a,b)=>a.order-b.order);
  const indexes=[...new Set(legs.map(l=>l.i))],used=[...new Set(indexes.map(i=>trips[i].connection?.id).filter(x=>x!=null))];
  const old=used.length===1?[...members.get(used[0])].sort((a,b)=>trips[a].connection.order-trips[b].connection.order):[];
  // Only extend an existing group if all its local members retain their order.
  if(indexes.length<2||used.length>1||old.some((i,j)=>!indexes.includes(i)||(j&&indexes.indexOf(i)<indexes.indexOf(old[j-1])))){
   indexes.forEach(i=>conflicts.add(i));continue;
  }
  const id=used[0]??nextBackupID(groupIds,sourceId),oldTitle=old.length?trips[old[0]].connection.title:'',title=oldTitle||legs[0].title;
  if(oldTitle&&legs[0].title&&oldTitle!==legs[0].title)conflicts.add(old[0]);
  indexes.forEach((i,order)=>{const c=trips[i].connection;if(!c||c.id!==id||c.order!==order||c.title!==title){trips[i].connection={id,order,title};rememberChange(i);}});
  members.set(id,indexes);
 }
 for(const [i,n] of seen){const action=newRows.has(i)?'added':changes.has(i)?'updated':'duplicate';counts.trips[action]++;counts.trips.duplicate+=n-1;}
 for(const action of footStates.values())counts.footprints[action]++;
 return {trips,favorites,counts,conflicts:conflicts.size,raw:local.raw};
}
function commitBackupMerge(plan){
 const before=plan.raw,after={trips:JSON.stringify(plan.trips),favorites:JSON.stringify(plan.favorites)};
 for(const k of ['trips','favorites'])if(localStorage.getItem(backupKeys[k])!==before[k])throw Error('本机记录已变动，请重新预览');
 const keys=Object.keys(after).filter(k=>after[k]!==before[k]&&(before[k]!==null||after[k]!=='[]'));
 if(!keys.length)return;
 if(keys.length===1){const k=keys[0];localStorage.setItem(backupKeys[k],after[k]);return;}
 localStorage.setItem(backupKeys.journal,JSON.stringify({version:1,...before}));
 try{
  for(const k of keys)localStorage.setItem(backupKeys[k],after[k]);
  localStorage.removeItem(backupKeys.journal);
 }catch(err){
  try{recoverBackupStorage();}catch{backupRecoveryFailed=true;}
  throw err;
 }
}
function backupControls(){
 return '<section class="backupBlock"><div><h2>本地备份</h2><p>收藏路线、行程卡和乘车足迹</p></div><div class="backupActions"><button onclick="exportRailBackup()">导出文件</button><button onclick="pickRailBackup()">导入备份</button></div><input id="railBackupFile" type="file" accept=".json,application/json,text/plain" hidden onchange="readRailBackupFile(this)"></section>';
}
function exportRailBackup(){
 try{
  const text=JSON.stringify(backupPayload(),null,2),blob=new Blob([text],{type:'application/json'});
  if((typeof key==='string'&&key.length>=8&&text.includes(key))||/sk-[a-zA-Z0-9_-]{20,}/.test(text))throw Error('卡片文字中含有疑似 API 密钥，请先移除');
  if(blob.size>backupByteLimit)throw Error('备份超过 4 MiB，无法导出');
  if(window.RailAndroid?.exportBackup){window.RailAndroid.exportBackup(text);return;}
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='铁程备份-'+offsetDate(0)+'.json';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 }catch(e){msg('导出失败：'+e.message);}
}
function pickRailBackup(){
 try{if(window.RailAndroid?.pickBackup){window.RailAndroid.pickBackup();return;}
  document.getElementById('railBackupFile').click();}catch{msg('无法打开文件选择器');}
}
async function readRailBackupFile(input){
 const file=input.files?.[0];input.value='';if(!file)return;
 try{if(file.size>backupByteLimit)throw Error('备份文件超过 4 MiB');receiveBackupFile(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()));}catch(e){msg('导入失败：'+e.message);}
}
function receiveBackupFile(text){
 try{showBackupPreview(readBackupDocument(text));}catch(e){msg('导入失败：'+e.message);}
}
window.receiveBackupFile=receiveBackupFile;
function showBackupPreview(incoming){
 const plan=planBackupMerge(backupLocalState(),incoming),d=railDialog('backupPreview');
 const names={favorites:'收藏路线',trips:'行程卡',footprints:'乘车足迹'};
 d.setAttribute('aria-label','导入备份预览');
 d.innerHTML='<h2>导入备份预览</h2><table class="backupTable"><thead><tr><th>项目</th><th>新增</th><th>补全</th><th>重复</th></tr></thead><tbody>'+Object.entries(names).map(([k,name])=>{const c=plan.counts[k];return '<tr><th>'+name+'</th><td>'+c.added+'</td><td>'+c.updated+'</td><td>'+c.duplicate+'</td></tr>';}).join('')+'</tbody></table><p class="help">相同行程会补全缺失的卡片、足迹和联程资料。系统提醒沿用本机设置。</p>'+(plan.conflicts?'<p class="backupConflict">'+plan.conflicts+' 张卡片含有不同资料或联程关系，冲突项保留本机记录。</p>':'')+'<div class="backupActions"><button data-cancel>取消</button><button data-confirm class="primary">确认合并</button></div>';
 d.querySelector('[data-cancel]').onclick=()=>closeRailDialog(d);
 d.querySelector('[data-confirm]').onclick=async()=>{
  const confirm=d.querySelector('[data-confirm]');confirm.disabled=true;
  const apply=()=>{
   if(!d.isConnected||!d.hasAttribute('open'))return;
   const current=backupLocalState();
   if(Object.keys(current.raw).some(k=>current.raw[k]!==plan.raw[k])){
    closeRailDialog(d);showBackupPreview(incoming);msg('本机记录已变动，请核对更新后的预览');return;
   }
   commitBackupMerge(plan);record=plan.trips;favoriteRoutes=plan.favorites;
   closeRailDialog(d);render();try{reconcileReminders(record);}catch{}msg('本地备份已合并');
  };
  try{if(navigator.locks?.request)await navigator.locks.request('tiecheng-backup-import',apply);else apply();}
  catch{confirm.disabled=false;msg('未能保存导入，请检查本机存储后重试');}
 };
 showRailDialog(d);
}
