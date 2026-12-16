const panels13=(()=>{
 const names=['发车倒计时','今日行程','铁路足迹','每日列车','常用路线'];
 function map(rows){
  const paths=rows.filter(t=>t.footprint).slice(-60).map(t=>storedTrack(t)).filter(x=>x.length>1).map(x=>x.filter((p,i)=>i===x.length-1||!(i%Math.ceil(x.length/80))));
  const all=paths.flat();if(!all.length)return [];
  const x=all.map(p=>p[0]),y=all.map(p=>p[1]),a=Math.min(...x),b=Math.max(...x),c=Math.min(...y),d=Math.max(...y);
  const z=Math.min(428/Math.max(b-a,.0001),244/Math.max(d-c,.0001)/1.2);
  return paths.map(path=>path.flatMap(([x,y])=>[Math.round(240+(x-(a+b)/2)*z),Math.round(140+((c+d)/2-y)*1.2*z)]));
 }
 function sync(rows){
  if(!window.RailAndroid?.panelData13)return;
  const settings=pref09('tc-panels13',{}),o={};
  if(settings.trips)o.trips=rows.filter(t=>!trips13.closed(t)&&t.day>=offsetDate(0)).map(t=>widgetRow09(t,{})).filter(t=>t.dep).sort((a,b)=>a.dep-b.dep).slice(0,20);
  if(settings.map)o.map=map(record);
  if(settings.route&&favoriteRoutes.length)o.route=favoriteRoutes[0].from+' → '+favoriteRoutes[0].to;
  try{RailAndroid.panelData13(JSON.stringify(checkBackupPrivacy(o)));}catch{RailAndroid.panelData13('{}');}
 }
 function open(){
  const p=pref09('tc-panels13',{}),d=toolDialog08('桌面小组件',`<section class="mod12"><article class="tile12"><small>ANDROID　/　桌面显示授权</small><p>允许以下资料出现在桌面。关闭后会清空对应内容，座位和定位不进入新组件。</p>${[['trips','近期乘车卡 · 最多 20 段'],['map','已乘区段图 · 最近 60 条记录'],['route','收藏的第一条常用路线']].map(([k,s])=>`<label class="prefToggle09">${s}<input type="checkbox" name="${k}" ${p[k]?'checked':''}></label>`).join('')}</article>
  ${names.map((s,i)=>`<button data-pin="${i}" class="tile12"><small>${['2 × 2','4 × 2','4 × 4','4 × 2','4 × 2'][i]}</small>　${s}　＋</button>`).join('')}
  <small role="status">安卓安装版可添加，也可长按桌面手动添加。发车时间按北京时间，刷新受系统调度影响。未填时间及取消的计划不会入选。</small></section>`,'panels13');
  d.onchange=()=>{try{localStorage.setItem('tc-panels13',JSON.stringify(Object.fromEntries([...d.querySelectorAll('input')].map(e=>[e.name,e.checked]))));sync(record);}catch{msg('无法保存设置');}};
  for(const b of d.querySelectorAll('[data-pin]'))b.onclick=()=>{sync(record);d.querySelector('[role=status]').textContent=window.RailAndroid?.pin13?.(+b.dataset.pin)?'请在系统弹窗确认添加':'请在安卓桌面小组件列表搜索「铁程」';};
 }
 return {sync,open,map};
})();
window.openPanels13=panels13.open;
window.goPanel13=i=>[()=>go('trips'),()=>go('trips'),()=>openAtlas12(),()=>openMuseum13(),()=>pref09('tc-panels13',{}).route&&favoriteRoutes.length?selectFavorite(0):go('plan')][i]?.();
function openRelease13(){
 const repo='yangzixuan736-commits/tiecheng-rail-atlas',url='https://github.com/'+repo+'/releases',api='https://api.github.com/repos/'+repo+'/releases/latest';
 const d=toolDialog08('铁程更新',`<section class="mod12"><article class="tile12"><small>TIECHENG　/　杨子木</small><h2>当前版本 0.17</h2><p>星河领航 · 目的地到达规划、换乘引导、车窗日记、双车对照与三套新主题。</p><p>${shield16.edition()}</p></article><button type="button" class="wide" onclick="openSchedule11()">保留当前版本，只更新时刻</button>
 <div class="grid08"><button class="primary">检查新版本</button><button data-show16>查看开源版差异</button></div><div data-warn16 hidden><article class="tile12"><h3>切换版本前请确认</h3><p>${shield16.compare()}</p><button onclick="shield16.privacy()">先备份行程</button><a href="${url}" target="_blank" rel="noopener noreferrer">继续访问 GitHub 发布页 ↗</a></article></div>
 <section class="release13" role="status"></section><h3>校验下载的 APK</h3>
 <small>选取发布页对应文件的 SHA-256，或粘贴可信渠道提供的 64 位摘要。仅在本机读取，不自动安装。网页版仅比对摘要，安卓同时核对包名和签名。</small>
 <select aria-label="安装包" hidden></select><input placeholder="SHA-256" aria-label="期望的 SHA-256" maxlength="64" autocomplete="off"><input hidden type="file" accept=".apk">
 <button data-file>选取本地 APK 并校验</button><p data-check role="status"></p></section>`,'release13');
 const $=s=>d.querySelector(s),out=$('.release13'),target=$('input'),file=$('[type=file]'),button=$('[data-file]'),result=$('[data-check]'),list=$('select');
 $('[data-show16]').onclick=()=>{const w=$('[data-warn16]');w.hidden=!w.hidden; if(!w.hidden)w.scrollIntoView({block:'nearest'});};
 let expected='',mode='';
 const valid=s=>/^[a-f0-9]{64}$/i.test(s);
 function receive(r){
   if(!d.open)return;
   button.disabled=$('.primary').disabled=false;
   if(mode==='verify'){
     if(!valid(r.hash))return result.textContent='无法读取安装包，请使用本地文件（不超过 256 MiB）。';
     result.textContent=(expected===r.hash?'摘要一致':'摘要不匹配，请勿安装')+(r.signed===undefined?' · 未校验签名':r.signed?' · 包名与签名一致'+(r.newer?' · 新版本':' · 非更高版本'):' · 包名或签名未通过，请勿安装')+'。文件摘要 '+r.hash;
     return;
   }
   const tag=String(r.tag_name||''),v=/^v?(\d+)\.(\d+)(?:\.(\d+))?$/.exec(tag);
   if(!v||r.draft||r.prerelease){out.textContent='未获取到正式发布信息，请检查网络或查看发布页。';return;}
   if(stationBook.length>66)$('[data-warn16]').hidden=false;
   const newer=+v[1]>0||+v[2]>17||+v[2]===17&&+v[3]>0;
   out.innerHTML=`<article class="tile12"><h3>${newer?'有新版本':'未发现更高版本'} · ${esc(tag)}</h3><small>${esc(String(r.published_at||'').slice(0,10))}</small><p>${esc(String(r.body||'暂无日志').slice(0,2800))}</p></article>`;
   list.innerHTML='<option value="">手动输入摘要</option>';
   for(const a of r.assets||[])if(/\.apk$/i.test(a.name)&&/^sha256:[a-f0-9]{64}$/i.test(a.digest))list.add(new Option(a.name,a.digest.slice(7)));
   list.hidden=list.length===1;list.onchange=()=>{target.value=list.value;result.textContent='';};
 }
 window.releaseResult13=text=>{try{receive(JSON.parse(text));}catch{receive({});}};
 $('.primary').onclick=async()=>{
   mode='release';out.textContent='正在查询 GitHub 公开发布记录…';button.disabled=$('.primary').disabled=true;
   if(window.RailAndroid?.latest13)return RailAndroid.latest13();
   try{const r=await fetch(api,{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(14000)});receive(await r.json());}catch{receive({});}
 };
 button.onclick=()=>{
  expected=target.value.trim().toLowerCase();if(!valid(expected))return result.textContent='请先提供完整的 SHA-256';
  mode='verify';result.textContent='';if(window.RailAndroid?.verify13){button.disabled=$('.primary').disabled=true;RailAndroid.verify13();}else file.click();
 };
 file.onchange=async()=>{
  const f=file.files[0];file.value='';if(!f)return;
  if(f.size>268435456)return receive({});
  try{button.disabled=$('.primary').disabled=true;receive({hash:[...new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('')});}catch{receive({});}
 };
 d.addEventListener('close',()=>{if(!document.querySelector('#release13[open]'))delete window.releaseResult13;});
}
