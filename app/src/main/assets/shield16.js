const slimStops16=["北京北", "北京东", "北京", "北京南", "北京西", "北京朝阳", "重庆北", "重庆", "重庆西", "上海", "上海南", "上海虹桥", "上海西", "天津北", "天津", "天津南", "天津西", "成都东", "成都", "长沙", "长沙南", "广州北", "广州东", "广州", "广州南", "杭州东", "杭州", "济南", "济南西", "南京", "南京南", "武汉", "西安北", "西安", "郑州东", "郑州", "蚌埠南", "北京丰台", "常州北", "滁州", "常州", "沧州西", "德州东", "汉口", "昆山南", "廊坊", "青岛", "曲阜东", "上海松江", "深圳北", "苏州北", "深圳东", "宿州东", "深圳", "苏州", "泰安", "滕州东", "武昌", "无锡东", "无锡", "香港西九龙", "徐州东", "镇江南", "枣庄", "丹阳北", "定远"];
// Local-only protection. Plaintext always goes through the original validation and merge preview.
const shield16=(()=>{
 const edition=()=> (stationBook.length===66?'开源版':typeof optionalReady12==='function'&&optionalReady12()?'轻量版':'标准版')+' · 站名规划索引 '+stationBook.length.toLocaleString('zh-CN')+' 站。GitHub 提供开源版。';
 function compare(){
  const names=new Set(slimStops16),affected=favoriteRoutes.filter(t=>![t.from,t.to].every(x=>names.has(stationName(x))));
  return '以 0.15 开源版为例，站名规划索引 '+stationBook.length+' → '+names.size+'，底图和票价资料也有差异。'+(affected.length?'有 '+affected.length+' 条常用路线的端点不在该索引中，如 '+esc(affected[0].from)+' → '+esc(affected[0].to)+'。':'')+'全国计划时刻单独维护。请核对目标版本说明，避免直接覆盖。';
 }
 function audit(){
  const rows=Array.from({length:14},(_,i)=>{const d=offsetDate(i),n=national10.count(d),label=national10.failed?'加载失败':!n?'未收录始发':n<national10.info.dailyPeak/2?'收录较少':'有始发';return `<span>${d.slice(5)}　<b>${n.toLocaleString('zh-CN')}</b>　${label}</span>`});
  return `<details class="scope16"><summary>未来 14 天覆盖与校验</summary><p>按全国始发日期统计，仅供参考。站对另按上车日查询。新包在密集覆盖期出现空日或较原有大样本降幅超过 35% 时保留原时刻。</p><div>${rows.join('')}</div></details>`;
 }
 const pref=()=>pref09('tc-protect16',{}),protect=()=>pref().encrypt===true;
 const enc=new TextEncoder(),bytes=b=>{let s='';for(let i=0;i<b.length;i+=16384)s+=String.fromCharCode(...b.subarray(i,i+16384));return btoa(s);};
 function decode(s,limit){
  if(typeof s!=='string'||s.length>limit||!/^[A-Za-z0-9+/]+={0,2}$/.test(s))throw Error();
  const b=Uint8Array.from(atob(s),x=>x.charCodeAt(0));if(bytes(b)!==s)throw Error();return b;
 }
 async function cipher(password,salt){
  if(!crypto.subtle||password.length<10||password.length>128)throw Error();
  const base=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 }
 const format='tc-locked-16',params=iv=>({name:'AES-GCM',iv,additionalData:enc.encode(format),tagLength:128});
 async function seal(text,pw){
  const raw=enc.encode(text);if(raw.length>3145000)throw Error('size');
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const data=new Uint8Array(await crypto.subtle.encrypt(params(iv),await cipher(pw,salt),raw));
  return JSON.stringify({format,salt:bytes(salt),iv:bytes(iv),data:bytes(data)});
 }
 async function unseal(o,pw){
  if(o.format!==format)throw Error();
  const salt=decode(o.salt,24),iv=decode(o.iv,16),data=decode(o.data,4194304);
  if(salt.length!==16||iv.length!==12||data.length<17)throw Error();
  const raw=new TextDecoder('utf-8',{fatal:true}).decode(await crypto.subtle.decrypt(params(iv),await cipher(pw,salt),data));
  const obj=JSON.parse(raw);if(!obj||obj.format===format)throw Error();
  return raw;
 }
 function promptSecret(text,doc){
  if(!window.crypto?.subtle)return msg('此 WebView 不支持安全加密，请升级系统组件。');
  const save=!!text;
  const d=toolDialog08(save?'加密备份':'解锁备份',`<form class="mod12"><article class="tile12"><small>AES-256-GCM　/　PBKDF2-SHA256</small><p>口令仅用于本次操作。请另行妥善保管，忘记后无法恢复。加密前内容上限约 3 MiB。</p></article>
  <label>备份口令<input required type="password" minlength="10" maxlength="128" placeholder="至少 10 个字符" autocomplete="new-password" name="pw"></label>
  ${save?'<label>确认口令<input required type="password" autocomplete="new-password" maxlength="128" name="again"></label>':''}
  <div role="status"></div><button class="primary">${save?'加密并另存':'解锁并预览'}</button></form>`,'secret16');
  const f=d.querySelector('form'),status=f.querySelector('[role=status]'),b=f.querySelector('button');
  f.onsubmit=async e=>{
    e.preventDefault();if(b.disabled)return;
    const pw=f.elements.pw.value;
    if(pw.trim().length<10||save&&pw!==f.elements.again.value){status.textContent='口令应至少 10 个字符，且两次输入一致。';return;}
    b.disabled=true;status.textContent='本机处理中…';
    try{
     const raw=save?await seal(text,pw):await unseal(doc,pw);
     if(!d.open)return;
     if(save){
      if(new Blob([raw]).size>backupByteLimit)throw Error('size');
      if(window.RailAndroid?.exportBackup)RailAndroid.exportBackup(raw);
      else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.download='铁程加密备份-'+offsetDate(0)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);}
     }
     closeRailDialog(d);if(!save){const v=JSON.parse(raw);if(v?.format==='tc-pack18')backup18.preview(v);else receiveBackupFile(raw);}
    }catch(err){status.textContent=err.message==='size'?'备份过大，请分组导出。':save?'未能加密，未导出文件。':'口令不正确或文件已损坏。';}
    finally{b.disabled=false;}
  };
  d.addEventListener('close',()=>{f.reset();text=null;doc=null;},{once:true});
 }
 function lockTrips(){try{promptSecret(JSON.stringify(backupPayload()),null);}catch(e){msg(e.message);}}
 const days=()=>[7,30,90,365].includes(pref().days)?pref().days:0;
 async function clean(n,preview=false){
   if(!n)return 0;
   const ids=(await gps13.db('getAllKeys')).filter(k=>Number.isSafeInteger(k)&&k>0&&k<Date.now()-86400000*n);
   if(!preview)for(const id of ids){if(days()!==n)break;await gps13.db('delete',id);}
   return ids.length;
 }
 function privacy(){
   const d=toolDialog08('备份与轨迹隐私',`<section class="mod12"><article class="tile12"><h3>行程、收藏和足迹</h3><p>新版包含提醒、候补与手动核实记录，不含 Kimi 密钥。需要旧版文件请前往「我的」底部的本地备份。</p><div class="grid08"><button class="primary" onclick="backupA11.save()">新版加密导出</button><button onclick="pickRailBackup()">导入与核对</button></div></article>
   <button class="wide" onclick="backup18.open()">日记、语音和旅行工作台加密备份 ›</button><label class="prefToggle09">分类及摄影备份也使用口令<input type="checkbox" ${protect()?'checked':''}></label><div class="grid08"><button onclick="openVault15()">分类备份</button><button onclick="openArchive13()">摄影和收藏</button></div>
   <article class="tile12"><h3>已保存 GPS 轨迹</h3><p>按记录开始时间计算。仅在启动时清理本机旧轨迹，已删除的坐标无法恢复。请先单独备份所需轨迹。</p>
    <label>自动清理<select>${[0,7,30,90,365].map(n=>'<option value="'+n+'" '+(n===days()?'selected':'')+'>'+(n?'仅保留 '+n+' 天':'关闭 · 全部保留')+'</option>').join('')}</select></label>
    <p role="status"></p><button class="wide" data-keep>保存清理设置</button></article></section>`,'dataPrivacy16');
   const sel=d.querySelector('select'),b=d.querySelector('[data-keep]'),o=d.querySelector('input'),s=d.querySelector('[role=status]');
   const set=v=>{try{localStorage.setItem('tc-protect16',JSON.stringify({...pref(),...v}));return true;}catch{s.textContent='无法保存设置。';return false;}};
   o.onchange=()=>{if(!set({encrypt:o.checked}))o.checked=!o.checked;};
   let ready=false;
   sel.onchange=()=>{ready=false;b.textContent='保存清理设置';s.textContent='';};
   b.onclick=async()=>{
    const n=+sel.value;
    if(n&&!ready){try{const k=await clean(n,true);if(+sel.value!==n)return;s.textContent='按当前记录有 '+k+' 条将在下次启动时清除。';ready=true;b.textContent='确认开启自动清理';}catch{s.textContent='读取失败，设置未更改。';}return;}
    if(set({days:n})){sel.onchange();s.textContent=n?'下次启动起执行。':'已关闭清理。';}
   };
 }
 window.addEventListener('load',()=>{if(days())clean(days()).catch(()=>msg('自动清理轨迹失败，请核对存储权限'));},{once:true});
 return {audit,edition,compare,privacy,protect,seal,unseal,lockTrips,encrypt:t=>promptSecret(t,null),unlock:v=>promptSecret(null,v)};
})();

