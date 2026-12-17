// Only release metadata and an approved fixed GitHub asset are requested.
// No itinerary, Kimi key or account information belongs in update settings.
const schedule11=(()=>{
 const key='tc-schedule11',home='https://github.com/wensimehrp/chinese-railway-gtfs/releases/';
 const defaults=()=>({check:false,auto:false,wifi:true,reuse:false,checked:0});
 const settings=defaults();
 try{
   const stored=JSON.parse(localStorage.getItem(key)||'{}');
   for(const k of ['check','auto','wifi','reuse'])if(typeof stored?.[k]==='boolean')settings[k]=stored[k];
   if(!settings.check)settings.auto=false;
   if(Number.isSafeInteger(stored?.checked)&&stored.checked>=0&&stored.checked<=Date.now())settings.checked=stored.checked;
 }catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(settings));return true;}catch{return false;}};
 let busy=false,offer=null,note='',dialog=null,nextAttempt=0,resetPending=false,undoPending=false;
 const native=()=>!!(window.RailAndroid?.scheduleMeta11&&window.RailAndroid?.syncSchedule11);
 const mb=bytes=>(bytes/1000000).toFixed(1)+' MB';
 const checked=()=>settings.checked?new Date(settings.checked+8*3600000).toISOString().slice(0,16).replace('T',' ')+' 北京时间':'尚未检查';
 const version=o=>releaseDay10(o.tag);
 function show(){
   if(!dialog?.open)return;
   const root=dialog.querySelector('.su11');
   const info=national10.info,disabled=busy?'disabled':'';
   const toggle=(id,title,desc,block=false)=>`<label class="prefToggle09">
      <span>${title}<small>${desc}</small></span>
      <input name="${id}" type="checkbox" ${settings[id]?'checked':''} ${disabled} ${block?'disabled':''}>
   </label>`;
   const source=sourceLink(info.url,'中国铁路 GTFS');
   const status=`<section class="ver11">
     <small>${refresh10.external?'本机已安装资料':'随包内置资料'} · ${source}</small>
     <strong>${national10.failed?'本机时刻加载失败':info.version+' 版'}</strong>
     <span>${info.count.toLocaleString('zh-CN')} 个车次 · ${national10.stations.length.toLocaleString('zh-CN')} 个站名</span>
     ${refresh10.external?'<small>'+(national10.data.storageDigest?'已核对发布摘要 · '+esc(national10.data.releaseDigest.slice(7,19)):'早期安装记录 · 已复查结构和覆盖，未复验原包摘要')+'</small>':''}
     <small>${national10.failed?'请重新加载或更新时刻。':'可查上车日 '+info.first+' 至 '+info.lastBoard+'，各站覆盖不同。'}实际开行请查 12306。</small>
   </section>`;
   const android=`<section class="ops11">
     <small>上次检查　${checked()}</small>
     <button class="wide ${offer?'':'primary'}" data-sched="check" ${disabled}>检查新版本</button>
     ${offer?`<button class="wide primary" data-sched="install" ${disabled}>下载 ${version(offer)} · 最多约 ${mb(offer.size)}</button>`:''}
    </section>
    ${toggle('check','启动时检查版本','只向 GitHub 查询发布信息，检查成功后 12 小时内不重复。')}
    ${toggle('auto','自动下载新版本','仅在非计费 Wi-Fi 下下载，完整包约 114 MB。',!settings.check)}
    ${toggle('wifi','仅使用 Wi-Fi','关闭后，检查版本和手动下载可使用移动流量。')}
    ${toggle('reuse','启用增量下载','保留一份压缩包作缓存，约 114 MB。下次复用未变的线路几何数据。')}
    <p>首次更新、几何数据变化或服务器不支持分段下载时会下载完整包。先核对 GitHub 发布的 SHA-256，再写入本机时刻库。清除下载缓存保留已安装版本和行程。</p>
    <button class="wide" data-sched="clear" ${disabled}>清除增量缓存</button>`;
   const web=`<section class="ops11"><small>上次检查　${checked()}</small>
     <button class="wide primary" data-sched="check" ${disabled}>检查可导入版本</button></section>
     <p>仅向 GitHub 请求原作者的发布信息。选择 ${sourceLink(home+(offer?'tag/'+offer.tag:'latest'),'发布页')} 的 output_gtfs.zip 后，先核对大小和 SHA-256，再导入时刻。离线可继续查本机资料。</p>
     ${offer?`<label>导入 ${version(offer)} · ${mb(offer.size)}<input type="file" accept=".zip" name="localzip" ${disabled}></label>`:''}`;
   const inspector=typeof shield16==='object'?shield16.audit()+'<button class="wide" onclick="sky16.verify()">核对我的近期车次</button>':'';
   const centre=typeof data12==='object'&&!document.getElementById('centre12')?'<button class="wide reviewPrice12" onclick="openData12()">每日覆盖与行程变化 ›</button>':'';
   const undo=refresh10.previous?`<button class="wide" data-sched="rollback" ${disabled}>${undoPending?'再次确认，回到上份资料':'回退到上份资料 · '+esc(refresh10.previous)}</button>`:'';
   root.innerHTML=status+(refresh10.recovery?'<p>'+esc(refresh10.recovery)+'</p>':'')+undo+'<button class="wide" onclick="nova17.coverage()">当前区间 · 14 天覆盖</button>'+inspector+`<p class="result11" aria-live="polite">${esc(note)}</p>`+centre+(native()?android:web)+
      (refresh10.external?`<button class="wide" data-sched="reset" ${disabled}>${resetPending?'再次点击确认恢复内置时刻':'恢复内置时刻'}</button>`:'');
 }
 function status(s){note=s;show();}
 async function run(action,file){
   if(busy||refresh10.writing)return;
   const auto=action==='startup';
   if(auto&&(!settings.check||!native()||document.hidden||Date.now()<nextAttempt||Date.now()-settings.checked<43200000))return;
   busy=true;resetPending=undoPending=false;show();
   try{
     await refresh10.ready;
     if(action==='reset'||action==='rollback'){
       status('正在恢复资料…');
       const text=await refresh10.update(action);
       offer=null;
       if(text.startsWith('已恢复')&&native()){
         settings.auto=false;
         if(!save()){status(text+'。自动下载仅本次关闭，请检查设置。');return;}
       }
       status(text);return;
     }
     if(action==='clear'){
       if(!native()||await native08('clearSchedule11')!=='ok')throw Error('cache');
       status('已清除增量缓存，当前时刻不变。');return;
     }
     if(action==='check'||auto){
       offer=null;nextAttempt=Date.now()+15*60000;
       status('正在检查 GitHub 发布信息…');
       const latest=await refresh10.check(settings.wifi);
       if(latest.wifi===false){status('等待已联网的 Wi-Fi。未使用移动流量。');return;}
       settings.checked=Date.now();save();
       if(refresh10.releaseState(latest)==='older'){status('发布版本早于本机，未下载时刻包。');return;}
       if(refresh10.releaseState(latest)==='same'){status('当前版本已是最新，未下载时刻包。');return;}
       offer=latest;
       status('发现 '+version(latest)+' 版 · '+mb(latest.size)+'。'+
         (native()?(settings.wifi?'仅在 Wi-Fi 下下载。':'手动下载可能使用移动流量。'):'请核对版本后选择原始 ZIP。'));
       if(!auto||!settings.auto||document.hidden){
         if(auto&&!dialog?.open)msg('有新的全国计划，可在「时刻更新」查看');
         return;
       }
     }else if(action!=='install'&&action!=='web')return;
     if(!offer||refresh10.releaseState(offer)!=='new'||offer.android!==(action!=='web')){
       offer=null;status('请重新检查时刻版本。');return;
     }
     status(action==='web'?'正在验证本地文件的发布摘要…':'正在下载并校验时刻包，请保持应用打开…');
     const text=await refresh10.update(action==='web'?'web':'verified11',
       {offer,auto,wifi:settings.wifi,reuse:settings.reuse,zip:file});
     offer=null;
     if(auto&&text.startsWith('等待')){settings.checked=0;save();}
     status(text);
     if(text.startsWith('时刻已更新')&&auto&&!dialog?.open)msg('全国计划已更新至 '+national10.info.version+' 版');
   }catch{
     offer=null;
     status(action==='clear'?'未能清理缓存，请稍后重试。':'检查失败，无法确认是否有新版。已保留当前时刻，请核对网络后重试。');
   }finally{busy=false;show();}
 }
 function open(){
   if(dialog?.open)return;
   dialog=toolDialog08('全国时刻更新','<div class="su11"></div>','schedule11');
   const d=dialog;
   resetPending=undoPending=false;show();
   refresh10.ready.then(show);
   d.addEventListener('change',e=>{
     const el=e.target;
     if(el.name==='localzip'&&el.files?.[0]){run('web',el.files[0]);return;}
     if(busy||!['check','auto','wifi','reuse'].includes(el.name))return;
     settings[el.name]=el.checked;
     if(!settings.check)settings.auto=false;
     if(!save()){status('本机无法保存设置，仅在本次打开期间生效。');return;}
     if(el.name==='reuse'&&!el.checked)run('clear');
     else status(el.name==='check'&&el.checked?'将在下次打开应用时检查版本。':'已保存更新偏好。');
   });
   d.addEventListener('click',e=>{
     const op=e.target.closest('[data-sched]')?.dataset.sched;
     if(!op||busy)return;
     if(op!=='rollback')undoPending=false;
     if(op!=='reset')resetPending=false;
     if(op==='rollback'&&!undoPending){
       undoPending=true;status('恢复上次通过校验的版本，将关闭自动下载。请重新核对近期行程。');return;
     }
     if(op==='reset'&&!resetPending){
       resetPending=true;status('恢复将移除已安装的时刻表并关闭自动下载，保留行程。');return;
     }
     run(op);
   });
   d.addEventListener('close',()=>{if(dialog===d)dialog=null;},{once:true});
 }
 function launch(){if(native()&&settings.check)run('startup');}
 if(typeof document!=='undefined'){
   if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',launch,{once:true});
   else launch();
   document.addEventListener('visibilitychange',()=>{if(!document.hidden)launch();});
 }
 return {open,run};
})();
function openSchedule11(){schedule11.open();}

