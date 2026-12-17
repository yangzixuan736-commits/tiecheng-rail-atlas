// Local, opt-in, encrypted backup. No raw localStorage dumps or copied API configuration.
const backup18=(()=>{
 const limit=3145000,format='tc-pack18',workspace='tc-planner18',group=['tc-intent16','tc-watch17','tc-luggage18','tc-stepview18'];
 const shape=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).sort().join(',')===keys.split(' ').sort().join(',');
 const clock=v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
 const date=v=>typeof v==='string'&&/^20\d\d-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
 const bounded=(v,n)=>Number.isInteger(v)&&v>0&&v<=n;
 const name=v=>typeof v==='string'&&v.length<=48&&!/[<>"'\\\x00-\x1f]/.test(v);
 const train=v=>shape(v,'code dep arr day')&&typeof v.code==='string'&&/^[A-Z0-9][A-Z0-9/-]{0,19}$/.test(v.code)&&clock(v.dep)&&clock(v.arr)&&date(v.day);
 function setting(k,v){
  if(k===group[0])return shape(v,'station start reserve cross window fuxing direct')&&name(v.station)&&clock(v.start)&&bounded(v.reserve,360)&&bounded(v.cross,360)&&['window','fuxing','direct'].every(x=>typeof v[x]==='boolean');
  if(k===group[1])return ['from to by after out','from to by after ret','from to by after out ret'].some(keys=>shape(v,keys))&&name(v.from)&&name(v.to)&&v.from!==v.to&&clock(v.by)&&clock(v.after)&&(!('out' in v)||train(v.out))&&(!('ret' in v)||train(v.ret));
  if(k===group[2])return shape(v,'on extra')&&typeof v.on==='boolean'&&bounded(v.extra,60);
  return k===group[3]&&['large','steps'].includes(v);
 }
 const base64=(v,type)=>{if(!v)return v==='';if(typeof v!=='string')return false;
  const ok=type==='photo'?v.length<2600000&&v.startsWith('data:image/jpeg;base64,/9j/'):v.length<1400000&&/^data:audio\/(mp4|m4a|x-m4a|mpeg|ogg|webm|wav|x-wav|aac|3gpp|amr);base64,/.test(v);
  if(!ok)return false;try{return !!atob(v.slice(v.indexOf(',')+1)).length;}catch{return false;}
 };
 const fields=['time','ride','place','note'];
 const validNote=r=>shape(r,'time note ride place photo voice')&&fields.every(k=>typeof r[k]==='string'&&r[k].length<=400)&&r.time.length===16&&r.time[10]==='T'&&date(r.time.slice(0,10))&&clock(r.time.slice(11))&&base64(r.photo,'photo')&&base64(r.voice,'voice')&&!!(r.note||r.place||r.photo||r.voice);
 function validate(v){
  if(!shape(v,'format version notes prefs work')||v.format!==format||v.version!==1||!Array.isArray(v.notes)||v.notes.length>200||!v.notes.every(validNote)||!v.prefs||Array.isArray(v.prefs)||typeof v.prefs!=='object'||!Object.keys(v.prefs).every(k=>setting(k,v.prefs[k]))||!(v.work===null||planner18.valid(v.work)))throw Error('数据格式不匹配，未写入');
  checkBackupPrivacy(v);
  if(new Blob([JSON.stringify(v)]).size>limit)throw Error('超过 3 MiB，请减少日记数量，分批加密。');
  return v;
 }
 const read=key=>{const s=localStorage.getItem(key);return s===null?null:JSON.parse(s);};
 async function make(rows,want,pref,legacy=false){
  const v={format,version:1,notes:[],prefs:{},work:want?read(workspace):null};
  // read() parsed a detached copy. Only an explicit compatibility export
  // strips options and the new ticket label, never alter the live workspace.
  if(legacy&&v.work){
   if(!planner18.valid(v.work))throw Error('本机工作台数据异常，未导出。');
   for(const plan of v.work.plans)for(const row of plan.items){
    delete row.options;delete row.previous;
    if(row.source==='乘车卡'){delete row.source;delete row.asOf;}
   }
  }
  if(pref)for(const k of group){const p=read(k);if(p!=null)v.prefs[k]=p;}
  let size=0;
  for(const r of rows){
   const m=await explorer17.db('read',r);
   if((r.picture&&!m?.photo)||(r.sound&&!m?.voice))throw Error('缺少附件，请重新打开日记核对。');
   const {time,note,ride,place}=r;
   const one={time,note,ride,place,photo:m?.photo||'',voice:m?.voice||''};
   size+=one.photo.length+one.voice.length;if(size>limit)throw Error('附件过大，请将日记分批加密。');
   v.notes.push(one);
  }
  if(!v.work&&!v.notes.length&&!Object.keys(v.prefs).length)throw Error('请选择有内容的项目。');
  return validate(v);
 }
 async function open(){
  const d=toolDialog08('日记与计划备份','<div class="archive18"><small>本机加密 · AES-256-GCM</small><p>仅备份所选项目。日记含关联车次、附近站名、照片和录音，请保管好文件与口令。不会读取 Kimi 配置。</p><label class="pick18"><input type="checkbox" data-work>旅行工作台、备选、订阅及报销</label><label class="pick18" data-compat hidden><input type="checkbox" data-legacy>兼容原版 0.18，导出时略去备选、撤销标记与乘车卡来源</label><label class="pick18"><input type="checkbox" data-pref>通勤、出行和行李偏好</label><h3>车窗日记</h3><div class="list18">读取中…</div><div role="status"></div><div class="grid08"><button onclick="pickRailBackup()">导入并预览</button><button class="primary" data-out>加密另存</button></div></div>','archive18');
  const q=s=>d.querySelector(s),list=q('.list18'),tip=q('[role=status]'),out=q('[data-out]');let rows=[];
  try{
   rows=(await explorer17.db('list')).sort((a,b)=>b.time.localeCompare(a.time));
   if(!d.open)return;
   list.innerHTML=rows.length?rows.map((r,i)=>'<label class="pick18"><input type="checkbox" value="'+i+'"><span>'+esc(r.time.replace('T',' '))+(r.picture?' · 照片':'')+(r.sound?' · 语音':'')+'<br>'+esc((r.note||r.ride||'车窗见闻').slice(0,22))+'</span></label>').join(''):'<p>还没有车窗日记。</p>';
  }catch{list.textContent='日记存储暂不可用，可单独备份工作台。';}
  const picks=()=>Array.from(list.querySelectorAll(':checked'),b=>rows[+b.value]);
  d.onchange=()=>{
   q('[data-compat]').hidden=!q('[data-work]').checked;
   if(q('[data-compat]').hidden)q('[data-legacy]').checked=false;
   tip.textContent='已选 '+picks().length+' 篇日记，每批加密前最多 3 MiB。';};
  out.onclick=async()=>{
   out.disabled=true;
   try{const data=await make(picks(),q('[data-work]').checked,q('[data-pref]').checked,q('[data-legacy]').checked);
    if(d.open){tip.textContent='已校验 '+Math.ceil(new Blob([JSON.stringify(data)]).size/1024)+' KiB';shield16.encrypt(JSON.stringify(data));}
   }catch(e){tip.textContent=e.message||'无法导出，请检查资料。';}finally{out.disabled=false;}
  };
 }
 async function hash(r,m){
  const s=JSON.stringify([...fields.map(k=>r[k]),m?.photo||'',m?.voice||'']);
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).join('.');
 }
 async function difference(v){
  validate(v);
  const out={notes:[],writes:[],same:0,fresh:0,conflict:0,settings:0,previous:{}};
  if(v.notes.length){
   const keys=new Set(),times=new Set(v.notes.map(n=>n.time));
   for(const n of await explorer17.db('list'))if(times.has(n.time))keys.add(await hash(n,await explorer17.db('read',n)));
   for(const r of v.notes){
    const k=await hash(r,r);
    if(keys.has(k)){out.same++;continue;}
    keys.add(k);out.notes.push(r);
   }
  }
  if(v.work){
   const raw=localStorage.getItem(workspace);out.previous[workspace]=raw;
   const w=raw===null?{v:1,plans:[],active:'',claims:[],watch:[]}:JSON.parse(raw);
   if(!planner18.valid(w))throw Error('本机工作台数据异常，已停止合并。');
   for(const k of ['plans','claims','watch'])for(const r of v.work[k]){
    const old=w[k].find(x=>x.id===r.id)||(k==='watch'&&w.watch.find(x=>['train','day','from','to'].every(f=>x[f]===r[f])));
    if(!old){w[k].push(r);out.fresh++;}
    else if(JSON.stringify(old)===JSON.stringify(r))out.same++;else out.conflict++;
   }
   if(!w.active)w.active=v.work.active;
   if(!planner18.valid(w))throw Error('合并后超过工作台容量，请先整理计划。');
   if(out.fresh)out.writes.push([workspace,JSON.stringify(w)]);
  }
  for(const [k,p] of Object.entries(v.prefs)){
   const raw=localStorage.getItem(k);out.previous[k]=raw;
   if(raw===null){out.writes.push([k,JSON.stringify(p)]);out.settings++;}
   else if(raw===JSON.stringify(p))out.same++;else out.conflict++;
  }
  return out;
 }
 function insert(items){
  if(!items.length)return Promise.resolve();
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open('tc-window17',1);
   req.onerror=req.onblocked=()=>reject(Error('无法打开日记数据库'));
   req.onsuccess=()=>{
    const db=req.result;
    try{
     const tx=db.transaction(['notes','media'],'readwrite'),notes=tx.objectStore('notes'),media=tx.objectStore('media');
     tx.oncomplete=()=>resolve();tx.onabort=()=>reject(Error('存储空间不足，日记未写入'));
     for(const {time,note,ride,place,photo,voice,thumb} of items){
      const id=notes.add({time,note,ride,place,picture:!!photo,sound:!!voice,...(thumb?{thumb}:{})});
      id.onsuccess=()=>media.put({photo,voice},id.result);
     }
    }catch{reject(Error('日记库暂不可用'));}finally{db.close();}
   };
  });
 }
 async function commit(diff){
  const items=[];
  for(const n of diff.notes)items.push({...n,thumb:n.photo?await lensThumb09(n.photo):''});
  const done=[];
  for(const [k,raw] of Object.entries(diff.previous))if(localStorage.getItem(k)!==raw)throw Error('本机数据已变化，请重新导入核对。');
  try{
   for(const [k,s] of diff.writes){localStorage.setItem(k,s);done.push(k);}
   await insert(items);
  }catch(e){
   for(const k of done.reverse()){const raw=diff.previous[k];if(raw===null)localStorage.removeItem(k);else localStorage.setItem(k,raw);}
   throw e;
  }
  planner18.refresh();
 }
 async function preview(v){
  const d=toolDialog08('合并预览','<div class="archive18"><p role="status">正在本机核对附件和记录…</p><button class="wide primary" disabled>确认合并</button></div>','merge18');
  const tip=d.querySelector('[role=status]'),b=d.querySelector('.archive18 button');
  try{
   const data=await difference(v);if(!d.open)return;
   const options=v.work?.plans.reduce((n,p)=>n+p.items.reduce((m,r)=>m+(r.options?.length||0),0),0)||0;
   tip.textContent=(options?'文件含 '+options+' 趟备选，随所属方案一起合并。':'')+'新增日记 '+data.notes.length+' 篇，工作台 '+data.fresh+' 条，偏好 '+data.settings+' 项。跳过重复 '+data.same+' 项，冲突 '+data.conflict+' 项保留本机内容。';
   b.disabled=!data.writes.length&&!data.notes.length;
   b.onclick=async()=>{
    b.disabled=true;
    try{await commit(data);closeRailDialog(d);msg('合并完成，请重新打开日记查看。');}
    catch(e){tip.textContent=e.message||'合并失败，请检查本机空间。';}
   };
  }catch(e){tip.textContent=e.message||'未能读取备份，未写入。';}
 }
 return {open,preview,make,validate,difference,commit};
})();
