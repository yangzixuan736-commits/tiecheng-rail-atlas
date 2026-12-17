/* Load before any trip readers. Journal writes include associated ride states. */
const backupKeys={trips:'tc-trips',favorites:'tc-favorites-v1',states:'tc-state13',waits:'tc-buy14',journal:'tc-import-journal-v1'};
const rideKey14=t=>JSON.stringify([t.id,t.day,t.from,t.to,t.train||'']);
function stateMap14(raw){
 const rows=raw==null?{}:JSON.parse(raw);
 if(!rows||typeof rows!=='object'||Array.isArray(rows)||Object.keys(rows).some(k=>!/^[1-9]\d{0,15}$/.test(k)||typeof rows[k]?.key!=='string'))throw Error('行程状态记录异常，原数据已保留');
 return rows;
}
const backupByteLimit=4*1024*1024;
let backupRecoveryFailed=false;
function restoreBackupValue(key,raw){if(raw===null)localStorage.removeItem(key);else localStorage.setItem(key,raw);}
function recoverBackupStorage(){
 const raw=localStorage.getItem(backupKeys.journal);if(raw===null)return;
 const j=JSON.parse(raw);
 if(!j||j.version!==1||!['trips','favorites'].every(k=>j[k]===null||typeof j[k]==='string'))throw Error('导入恢复数据异常');
 // Check both snapshots before touching either live value.
 for(const kind of ['trips','favorites'])readLocalRailRows(kind,j[kind]);
 if(Object.hasOwn(j,'waits')&&j.waits!==null&&(typeof j.waits!=='string'||!Array.isArray(JSON.parse(j.waits))))throw Error('候补恢复数据异常');
 if(Object.hasOwn(j,'states')){stateMap14(j.states);restoreBackupValue(backupKeys.states,j.states);}
 if(Object.hasOwn(j,'waits'))restoreBackupValue(backupKeys.waits,j.waits);
 for(const k of ['trips','favorites'])restoreBackupValue(backupKeys[k],j[k]);
 localStorage.removeItem(backupKeys.journal);
}
try{recoverBackupStorage();}catch{backupRecoveryFailed=true;}
function readLocalRailRows(kind,raw){
 let rows;
 try{rows=raw===null?[]:JSON.parse(raw);}catch{throw Error('本机数据格式异常，已保留原记录');}
 return normalizeLocalRailList(kind,rows);
}
function normalizeLocalRailList(kind,rows){
 if(!Array.isArray(rows)||!['trips','favorites'].includes(kind))throw Error('本机数据格式异常');
 const valid=[],used=new Set();
 for(const source of rows){
  try{
   if(kind==='favorites'){valid.push(backupRoute(source));continue;}
   const t=backupTrip(source);
   if(source.go11!=null&&typeof stewardA11==='object'){
    const config=stewardA11.local(t,source.go11);
    if(config)t.go11=config;
   }
   if(['15','two'].includes(source.arrivalLead))t.arrivalLead=source.arrivalLead;
   if(source.reminderLead!=null){
    const lead=source.reminderLead;
    if(!['string','number'].includes(typeof lead)||!/^(0|5|15|30|60)$/.test(String(lead)))throw Error('提醒时间无效');
    t.reminderLead=Number(lead);
   }
   if(used.has(t.id))delete t.id;
   if(t.id!=null)used.add(t.id);
   valid.push(t);
  }catch{
   // Keep reading so the caller can show every intact row in read-only mode.
  }
 }
 if(kind==='trips'){
  // Reserve all real IDs first. Legacy rows get the same ID on every read.
  let next=1;
  for(const t of valid){
   if(t.id!=null)continue;
   while(used.has(next))next++;
   t.id=next++;
  }
 }
 if(valid.length!==rows.length){
  const error=Error('部分本机记录格式异常，已保留原数据');
  error.validRows=valid;
  throw error;
 }
 return valid;
}
function backupLocalState(){
 if(backupRecoveryFailed)throw Error('本机存储恢复未完成，请释放空间后重新打开');
 if(localStorage.getItem(backupKeys.journal)!==null)throw Error('本机正在合并，请稍后重试');
 const raw={},data={};
 for(const k of ['trips','favorites']){
  raw[k]=localStorage.getItem(backupKeys[k]);data[k]=readLocalRailRows(k,raw[k]);
 }
 raw.states=localStorage.getItem(backupKeys.states);
 stateMap14(raw.states);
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
 // Favorites load before app.js defines stationName.
 const start=from.replace(/站$/,''),end=to.replace(/站$/,'');
 if(!start||!end)throw Error('缺少站名');
 if(start===end)throw Error('起终点相同');return {from,to};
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
  if(!['other','jinghu','jingguang'].includes(line)||line==='jinghu'&&!footprintSegment(r.from,r.to).length||
    line==='jingguang'&&![r.from,r.to].every(n=>jingguangTrack08.names.includes(n.replace(/站$/,''))))throw Error('足迹线路与站点不符');
  t.footprint={...r,line,model:backupText(f.model,50)};
  if(f.km!=null){
   if(typeof f.km!=='number'||!Number.isInteger(f.km*10)||f.km<=0||f.km>=100000)throw Error('足迹里程无效');
   t.footprint.km=f.km;
  }
 }
 if(source.connection!=null){
  const c=backupObject(source.connection);
  if(!Number.isSafeInteger(c.order)||c.order<0)throw Error('联程序号无效');
  t.connection={id:backupID(c.id),order:c.order,title:backupText(c.title,40)};
 }
 return t;
}
function checkBackupPrivacy(payload){
 const text=JSON.stringify(payload);
 const activeKey=typeof key==='string'&&key.length>=8?JSON.stringify(key).slice(1,-1):'';
 if((activeKey&&text.includes(activeKey))||/sk-[a-zA-Z0-9_-]{20,}/i.test(text))throw Error('卡片文字中含有疑似 API 密钥，请先移除');
 return payload;
}
function backupPayload(local=backupLocalState()){
 const states=stateMap14(local.raw?local.raw.states:localStorage.getItem(backupKeys.states));
 return checkBackupPrivacy({format:'tiecheng-backup',version:1,favorites:local.favorites.map(backupRoute),trips:local.trips.map(source=>{
  const t=backupTrip(source),v=states[t.id];
  if(v?.key===rideKey14(t)&&Number.isInteger(v.state)&&v.state>=0&&v.state<=4)t.rideState=v.state;
  return t;
 })});
}
function readBackupDocument(text){
 if(typeof text!=='string'||text.length>backupByteLimit||new Blob([text]).size>backupByteLimit)throw Error('备份文件超过 4 MiB 或无法读取');
 let data;try{data=JSON.parse(text.replace(/^\uFEFF/,''));}catch{throw Error('文件不是有效的 JSON');}
 // Older plain trip arrays contain the original saved-card shape.
 if(Array.isArray(data))data={version:1,format:'tiecheng-backup',trips:data,favorites:[]};
 if(data?.format==='tiecheng-backup'&&data.version===2)return backupA11.parse(data);
 if(!data||data.format!=='tiecheng-backup'||data.version!==1)throw Error('无法识别的备份格式或版本');
 if(!Array.isArray(data.trips)||!Array.isArray(data.favorites))throw Error('缺少行程或收藏列表');
 const trips=data.trips.map(s=>{
  const t=backupTrip(s);
  if(Object.hasOwn(s,'rideState')){
   if(!Number.isInteger(s.rideState)||s.rideState<0||s.rideState>4||s.rideState===4&&t.footprint)throw Error('行程状态无效或与足迹冲突');
   t.rideState=s.rideState;
  }
  return t;
 }),favorites=data.favorites.map(backupRoute);
 return checkBackupPrivacy({trips,favorites});
}
const backupRouteKey=r=>JSON.stringify([stationName(r.from),stationName(r.to)]);
const backupTripKey=t=>JSON.stringify([backupRouteKey(t),t.day||'',(t.train||'').toUpperCase(),t.deadline||'']);
function nextBackupID(used,wanted){
 let id=Number.isSafeInteger(wanted)&&wanted>0&&!used.has(wanted)?wanted:Date.now();
 while(used.has(id))id++;used.add(id);return id;
}
function mergedBackupCard(t,source,conflicts,index){
 const local=t.card||{},result={...local};
 let changed=false;
 // A seat belongs to its carriage, and an arrival date to its time.
 // Keep each set together when either side contains conflicting details.
 for(const fields of [['carriage','seat'],['dep','arr','arrDay'],['gate']]){
  const timed=fields[0]==='dep';
  const mismatch=fields.some(k=>source[k]&&local[k]!==source[k]&&
   (local[k]||(timed&&Object.hasOwn(local,k))));
  const dateMismatch=timed&&local.arr&&source.arr&&(local.arrDay||t.day)!==(source.arrDay||t.day);
  if(mismatch||dateMismatch){conflicts.add(index);continue;}
  const additions=fields.filter(k=>source[k]&&!local[k]);
  if(!additions.length)continue;
  const next={...result};
  for(const k of additions)next[k]=source[k];
  if(!backupCardValid(next,t.day)){conflicts.add(index);continue;}
  Object.assign(result,next);
  changed=true;
 }
 return changed?result:null;
}
function planBackupMerge(local,incoming){
 const trips=local.trips.map(t=>({...t})), favorites=[...local.favorites];
 const routeKeys=new Set(favorites.map(backupRouteKey)), indices=new Map(),ids=new Set();
// Reserve exact source identities first. Multiple old cards may share the
// same route key, especially when no train number was available.
const route=t=>JSON.stringify([backupRouteKey(t),t.day||'',(t.train||'').toUpperCase()]);
const identity=t=>t.id?JSON.stringify([t.id,route(t)]):'';
const byId=new Map(),targets=[],reserved=new Set(),resolved=new Map();
function index(t,i){
if(t.id)byId.set(identity(t),i);
const key=route(t);
if(!indices.has(key))indices.set(key,[]);
indices.get(key).push(i);
}
trips.forEach((t,i)=>{ids.add(Number(t.id));index(t,i);});
for(const source of incoming.trips){
const i=byId.get(identity(source));
if(i!=null)reserved.add(i);
}
function match(source){
const id=identity(source),exact=resolved.get(id)??byId.get(id);
if(exact!=null)return exact;
const dep=source.card?.dep;
const candidates=(indices.get(route(source))||[]).filter(i=>{
const t=trips[i];
if(id&&reserved.has(i))return false;
if(backupTripKey(t)!==backupTripKey(source)&&(!dep||dep!==t.card?.dep))return false;
return !dep||!t.card?.dep||dep===t.card.dep;
});
return candidates.find(i=>dep&&trips[i].card?.dep===dep)??candidates[0];
}
 const stats=()=>({added:0,updated:0,duplicate:0});
 const counts={trips:stats(),favorites:stats(),footprints:stats()}, conflicts=new Set();
 for(const r of incoming.favorites){
  const key=backupRouteKey(r);if(routeKeys.has(key)){counts.favorites.duplicate++;continue;}
  routeKeys.add(key);favorites.push(r);counts.favorites.added++;
 }
 const grouped=new Map(),seen=new Map(),newRows=new Set(),changes=new Set(),footStates=new Map();
 const stateRows=stateMap14(local.raw?.states),restored=[0,0,0,0,0];
 const protectedCards=new Set(),nextKeys=new Set();
 for(const row of local.trips){
  const state=stateRows[row.id];
  if(row.reminderLead||row.arrivalLead||row.go11?.leave||row.go11?.link||
     state?.key===rideKey14(row)&&state.sale)protectedCards.add(row.id);
  if(row.go11?.link)nextKeys.add(row.go11.link);
 }
 if(typeof stewardA11==='object')for(const row of local.trips){
  if(nextKeys.has(stewardA11.identity(row)))protectedCards.add(row.id);
 }
 if(typeof purchase14==='object'&&typeof purchase14.read==='function'){
  for(const w of purchase14.read())if(w.owner&&w.lead&&!w.paused&&!w.state)protectedCards.add(w.owner);
 }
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
const found=match(source),exists=found!=null,i=found??trips.length;
targets.push(i);
if(source.id){resolved.set(identity(source),i);reserved.add(i);}
  seen.set(i,(seen.get(i)||0)+1);
  if(!exists){
   const {connection,rideState,...t}=source;trips.push({...t,id:nextBackupID(ids,source.id)});index(trips[i],i);newRows.add(i);
  }
  const t=trips[i];
  const oldState=stateRows[t.id],bound=oldState?.key===rideKey14(t);
  if(source.rideState!=null){
   if(bound&&oldState.state!=null&&oldState.state!==source.rideState||exists&&(t.footprint&&source.rideState!==3||(!bound&&(t.reminderLead||t.arrivalLead)||protectedCards.has(t.id))&&source.rideState>=3||oldState?.sale&&source.rideState!==0)){
    conflicts.add(i);
   }else if(!bound||oldState.state==null){
    stateRows[t.id]={...(bound?oldState:{}),key:rideKey14(t),state:source.rideState};
    restored[source.rideState]++;rememberChange(i);
   }
  }
  if(exists){
   const protectedTime=protectedCards.has(t.id);
   if(source.serviceDate){if(!t.serviceDate&&!protectedTime){t.serviceDate=source.serviceDate;rememberChange(i);}else if(t.serviceDate!==source.serviceDate)conflicts.add(i);}
   if(source.card){
    const card=mergedBackupCard(t,source.card,conflicts,i);
    if(card){
     // Filling a previously derived clock must not reschedule an existing alarm.
     if(protectedTime&&['dep','arr','arrDay'].some(k=>card[k]!==t.card?.[k])){
      conflicts.add(i);
      for(const k of ['dep','arr','arrDay'])if(!Object.hasOwn(t.card||{},k))delete card[k];
     }
     if(Object.keys(card).some(k=>card[k]!==t.card?.[k])){t.card=card;rememberChange(i);}
    }
   }
  }
  if(source.footprint&&(stateRows[t.id]?.key===rideKey14(t)&&stateRows[t.id].state===4||
     exists&&!t.footprint&&protectedCards.has(t.id)))conflicts.add(i);
  else if(source.footprint){
   const sf=source.footprint;let action='duplicate';
   if(!exists||!t.footprint){t.footprint={...sf};action='added';rememberChange(i);}
   else if(backupRouteKey(sf)===backupRouteKey(t.footprint)){
    const f={...t.footprint};if(fill(f,{model:sf.model,line:sf.line,...(sf.km?{km:sf.km}:{})},i)){t.footprint=f;action='updated';rememberChange(i);}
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
  const positions=new Map(indexes.map((i,j)=>[i,j]));
  const splitTransfer=old.some((i,j)=>trips[i].go11?.link&&positions.get(old[j+1])!==positions.get(i)+1);
  if(indexes.length<2||used.length>1||splitTransfer||old.some((i,j)=>!positions.has(i)||(j&&positions.get(i)<positions.get(old[j-1])))){
   indexes.forEach(i=>conflicts.add(i));continue;
  }
  const id=used[0]??nextBackupID(groupIds,sourceId),oldTitle=old.length?trips[old[0]].connection.title:'',title=oldTitle||legs[0].title;
  if(oldTitle&&legs[0].title&&oldTitle!==legs[0].title)conflicts.add(old[0]);
  indexes.forEach((i,order)=>{const c=trips[i].connection;if(!c||c.id!==id||c.order!==order||c.title!==title){trips[i].connection={id,order,title};rememberChange(i);}});
  members.set(id,indexes);
 }
 for(const [i,n] of seen){const action=newRows.has(i)?'added':changes.has(i)?'updated':'duplicate';counts.trips[action]++;counts.trips.duplicate+=n-1;}
 for(const action of footStates.values())counts.footprints[action]++;
 const plan={trips,favorites,counts,conflicts:conflicts.size,raw:local.raw,restored,stateRows,targets};
 return incoming.settings?backupA11.merge(plan,incoming):plan;
}
function commitBackupMerge(plan){
 const before=plan.raw,after={trips:JSON.stringify(plan.trips),favorites:JSON.stringify(plan.favorites)};
 if(backupRecoveryFailed||localStorage.getItem(backupKeys.journal)!==null)throw Error('本机尚有未完成的导入');
 const dirty=plan.extra?.dirty;
 if(dirty?.has('waits'))after.waits=JSON.stringify(checkBackupPrivacy(plan.extra.waits));
 if(dirty?.has('trips'))checkBackupPrivacy(plan.trips);
 if(dirty?.has('states')||plan.restored?.some(Boolean))after.states=JSON.stringify(checkBackupPrivacy(plan.stateRows));
 for(const k of Object.keys(before))if(localStorage.getItem(backupKeys[k])!==before[k])throw Error('本机记录已变动，请重新预览');
 // A duplicate-only import must not rewrite legacy JSON or consume journal space.
 const keys=Object.keys(after).filter(k=>{
  const counts=plan.counts[k];
  return (k==='states'||dirty?.has(k)||counts.added||counts.updated)&&after[k]!==before[k];
 });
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
 return '<section class="backupBlock"><div><h2>本地备份</h2><p>含收藏、足迹与车厢座位，请勿公开。新版加密备份还包含提醒、候补关联、备选决定和手动核实记录。</p></div><div class="backupActions"><button data-a11-export class="primary" onclick="backupA11.save()">新版加密导出</button><button onclick="pickRailBackup()">导入备份</button><button onclick="shield16.lockTrips()">旧版加密</button><button onclick="exportRailBackup()">旧版明文</button></div><button class="wide" onclick="backup18.open()">日记、语音与旅行计划备份 ›</button><button class="wide" onclick="openArchive13()">摄影、勋章与足迹备份 ›</button><button class="wide" onclick="openVault15()">候补、换乘、车组与 GPS 备份 ›</button><input id="railBackupFile" type="file" accept=".json,application/json,text/plain" hidden onchange="readRailBackupFile(this)"></section>';
}
function exportRailBackup(){
 try{
  const text=JSON.stringify(backupPayload(),null,2),blob=new Blob([text],{type:'application/json'});
  if(blob.size>backupByteLimit)throw Error('备份超过 4 MiB，无法导出');
  if(window.RailAndroid?.exportBackup){window.RailAndroid.exportBackup(text);return;}
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='铁程备份-'+offsetDate(0)+'.json';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 }catch(e){msg('导出失败：'+e.message);}
}
function pickRailBackup(){
 try{if(window.RailAndroid?.pickBackup){window.RailAndroid.pickBackup();return;}
  const input=document.getElementById('railBackupFile')||document.createElement('input');
  if(!input.id){input.type='file';input.accept='.json,application/json,text/plain';input.onchange=()=>readRailBackupFile(input);}
  input.click();}catch{msg('无法打开文件选择器');}
}
async function readRailBackupFile(input){
 const file=input.files?.[0];input.value='';if(!file)return;
 try{if(file.size>backupByteLimit)throw Error('备份文件超过 4 MiB');receiveBackupFile(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()));}catch(e){msg('导入失败：'+e.message);}
}
function receiveBackupFile(text){
 if(typeof shield16==='object'&&typeof text==='string'&&text.length<=backupByteLimit){
  let doc;try{doc=JSON.parse(text.replace(/^\uFEFF/,''));}catch{}
  if(doc?.format==='tc-locked-16')return shield16.unlock(doc);
 }
 if(typeof vault15==='object'&&typeof text==='string'&&text.length<=backupByteLimit){
  try{const v=JSON.parse(text.replace(/^\uFEFF/,''));if(v?.format==='tiecheng-journal')return vault15.preview(v);}catch{}
 }
 try{if(typeof archive13==='object'&&/^\s*\{\s*"format"\s*:\s*"tiecheng-collection"/.test(text))return archive13.preview(text);showBackupPreview(readBackupDocument(text));}catch(e){msg('导入失败：'+e.message);}
}
window.receiveBackupFile=receiveBackupFile;
function showBackupPreview(incoming){
 const plan=planBackupMerge(backupLocalState(),incoming),d=railDialog('backupPreview');
 const names={favorites:'收藏路线',trips:'行程卡',footprints:'乘车足迹'};
 d.setAttribute('aria-label','导入备份预览');
 d.innerHTML='<h2>导入备份预览</h2><table class="backupTable"><thead><tr><th>项目</th><th>新增</th><th>补全</th><th>重复</th></tr></thead><tbody>'+Object.entries(names).map(([k,name])=>{const c=plan.counts[k];return '<tr><th>'+name+'</th><td>'+c.added+'</td><td>'+c.updated+'</td><td>'+c.duplicate+'</td></tr>';}).join('')+'</tbody></table><p class="help">相同行程会补全缺失的卡片、足迹和联程资料。系统提醒沿用本机设置。</p>'+(plan.conflicts?'<p class="backupConflict">'+plan.conflicts+' 张卡片含有不同资料或联程关系，冲突项保留本机记录。</p>':'')+'<div class="backupActions"><button data-cancel>取消</button><button data-confirm class="primary">确认合并</button></div>';
 const details=document.createElement('p');details.className='help';
 details.textContent=(plan.restored.some(Boolean)?'将恢复 '+plan.restored.map((n,i)=>n?['计划','已购票','乘车中','已完成','已取消'][i]+' '+n+' 段':'').filter(Boolean).join('、')+'。':'')+'状态冲突时保留本机记录。'+(plan.extra?'导入不会自动开启通知。':'新导入的乘车卡不会自动开启通知，请核对车票后重新设置提醒。');
 d.querySelector('table').after(details);
 if(plan.extra)backupA11.preview(d,plan);
 d.querySelector('[data-cancel]').onclick=()=>closeRailDialog(d);
 d.querySelector('[data-confirm]').onclick=async()=>{
  const confirm=d.querySelector('[data-confirm]');confirm.disabled=true;
  const apply=()=>{
   if(!d.isConnected||!d.hasAttribute('open'))return;
   const current=backupLocalState();
   if(plan.extra)current.raw.waits=localStorage.getItem(backupKeys.waits);
   if(Object.keys(current.raw).some(k=>current.raw[k]!==plan.raw[k])||plan.extra&&!backupA11.choose(d,plan)){
    closeRailDialog(d);showBackupPreview(incoming);msg('本机记录已变动，请核对更新后的预览');return;
   }
   commitBackupMerge(plan);record=plan.trips;favoriteRoutes=plan.favorites;
   if(typeof rememberRailWrite==='function'){
    rememberRailWrite('trips',record);
    rememberRailWrite('favorites',favoriteRoutes);
   }
   const enabled=!!d.querySelector('[data-resume]:checked');
   closeRailDialog(d);ridesChanged09();render();
   try{
    reconcileReminders(record);
    const bridge=reminderBridge();
    if(enabled&&bridge&&!bridge.remindersAllowed())bridge.requestReminderPermission();
   }catch{}
   msg(enabled?'已合并，请在出发管家核对通知权限和提醒状态':'本地备份已合并');
  };
  try{if(navigator.locks?.request)await navigator.locks.request('tiecheng-backup-import',apply);else apply();}
  catch{
   if(plan.extra)closeRailDialog(d);else confirm.disabled=false;
   msg('未能保存导入，请检查本机存储后重试');
  }
 };
 showRailDialog(d);
}
