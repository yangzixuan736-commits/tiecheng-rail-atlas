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
 function valid(o){
   return o&&typeof o.tag==='string'&&/^gtfs-\d{8}-\d{6}$/.test(o.tag)&&
     typeof o.digest==='string'&&/^sha256:[0-9a-f]{64}$/.test(o.digest)&&
     Number.isSafeInteger(o.size)&&o.size>0&&o.size<165*1024*1024;
 }
 function version(o){
   const date=o.tag.slice(5,13);
   return date.slice(0,4)+'-'+date.slice(4,6)+'-'+date.slice(6,8);
 }
 function current(o){
   if(version(o)<national10.info.version)return true;
   const digest=window.GTFS10?.releaseDigest;
   if(digest)return digest===o.digest;
   return national10.info.url===home+'tag/'+o.tag;
 }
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
     <small>${refresh10.external?'已安装资料':'内置资料'} · ${source}</small>
     <strong>${info.version} 版</strong>
     <span>${info.count.toLocaleString('zh-CN')} 个车次 · ${national10.stations.length.toLocaleString('zh-CN')} 个站名</span>
     <small>${info.denseLast} 后资料较少，实际开行请查 12306。</small>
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
    <p>首次更新、几何数据变化或服务器不支持分段下载时会下载完整包。更新前校验文件摘要，失败保留当前时刻。</p>
    <button class="wide" data-sched="clear" ${disabled}>清除增量缓存</button>`;
   const web=`<p>网页版可从 ${sourceLink(home+'latest','发布页')} 下载 output_gtfs.zip 后导入。仅选择作者发布的原始压缩包。安卓端可设置启动检查和仅 Wi-Fi 下载。</p>
     <label>导入时刻包<input type="file" accept=".zip" name="localzip" ${disabled}></label>`;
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
     if(action==='reset'||action==='web'||action==='rollback'){
       status(action==='web'?'正在校验压缩包…':'正在恢复资料…');
       const text=await refresh10.update(action,file);
       if(text.startsWith('已恢复')&&native()){
         settings.auto=false;save();
       }
       offer=null;status(text);return;
     }
     if(!native())return;
     if(action==='clear'){
       await native08('clearSchedule11');status('已清除增量缓存，当前时刻不变。');return;
     }
     if(action!=='install'){
       offer=null;nextAttempt=Date.now()+15*60000;
       status('正在检查 GitHub 发布信息…');
       const latest=JSON.parse(await native08('scheduleMeta11',settings.wifi));
       if(latest?.wifi===false){status('等待已联网的 Wi-Fi。未使用移动流量。');return;}
       if(!valid(latest))throw Error('metadata');
       settings.checked=Date.now();save();
       if(current(latest)){status('当前版本已是最新，未下载时刻包。');return;}
       offer=latest;
       status('发现 '+version(latest)+' 发布的时刻包。'+(settings.wifi?'仅在 Wi-Fi 下下载。':'手动下载可能使用移动流量。'));
       if(!auto||!settings.auto||document.hidden){
         if(auto&&!dialog?.open)msg('有新的全国计划，可在「时刻更新」查看');
         return;
       }
     }
     if(!offer||!valid(offer)||current(offer)){offer=null;status('请重新检查时刻版本。');return;}
     status('正在下载并校验时刻包，请保持应用打开…');
     const answer=JSON.parse(await native08('syncSchedule11',offer.digest,settings.wifi||auto,auto,settings.reuse));
     if(answer?.wifi===false){
       if(auto){settings.checked=0;save();}
       status(auto?'等待非计费 Wi-Fi，未更新。':'等待已联网的 Wi-Fi，未更新。');return;
     }
     if(!valid(answer?.meta)||answer.meta.tag!==offer.tag||answer.meta.digest!==offer.digest||answer.meta.size!==offer.size||
        !Number.isInteger(answer.reused)||answer.reused<0||answer.reused>offer.size)throw Error('changed');
     const text=await refresh10.update('verified11',answer);
     if(text.startsWith('时刻已更新')){
       const bytes=mb(offer.size-answer.reused);
       const info=answer.reused?'，复用 '+mb(answer.reused):'';
       const saved=settings.reuse&&!answer.cached?'。本次未能保留增量缓存':'';
       offer=null;status(text+'。下载 '+bytes+info+saved+'。');
       if(auto&&!dialog?.open)msg('全国计划已更新至 '+national10.info.version+' 版');
     }else status(text);
   }catch{
     offer=null;
     status(action==='clear'?'未能清理缓存，请稍后重试。':'未完成更新，已保留当前时刻。请检查网络和存储空间，再检查版本。');
   }finally{busy=false;show();}
 }
 function open(){
   if(dialog?.open)return;
   dialog=toolDialog08('全国时刻更新','<div class="su11"></div>','schedule11');
   const currentFeed=national10,d=dialog;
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
   d.addEventListener('close',()=>{
     dialog=null;
     if(currentFeed!==national10)document.querySelector('#range09[open] .raInputs')?.requestSubmit();
   },{once:true});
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

