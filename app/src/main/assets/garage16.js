// Personal model cards aggregate confirmed local observations without guessing
// train assignments from a service number or treating a star as a ride.
const garage16=(()=>{
 const labels=['见过','拍过','坐过'],extras=[['前进型','前进型'],['东风4B型','东风4B'],['韶山8型','韶山8'],['25B型','25B 型']];
 const upper=s=>String(s||'').trim().toUpperCase();
 const name=k=>fleet[k]?.n||extras[k-fleet.length]?.[0]||'';
 const shape=k=>k>=fleet.length?null:fleet15.profile(k);
 const supported=k=>!!name(k)&&(k>=fleet.length||!!shape(k));
 const keys=()=>Array.from({length:fleet.length+extras.length},(_,i)=>i).filter(supported);
 const tones=()=>pref09('tc-stamps12',[]);
 function flags(photos=[],trips=record){
  const obs=new Map(),today=offsetDate(0);
  function set(n,j,day='',train='',unit=''){
   const k=upper(n);
   if(!k||/^(车型未确认|未知|未记录|未确认|待定|不详|无)$/.test(k)||day>today)return;
   if(!obs.has(k))obs.set(k,{auto:[false,false,false],first:'',train:'',units:new Set()});
   const row=obs.get(k);row.auto[j]=true;
   if(unit)row.units.add(unit);
   if(j===2&&day&&(!row.first||day<row.first||day===row.first&&!row.train&&train)){row.first=day;row.train=train;}
  }
  for(const n of collection08())set(n,0);
  for(const t of trips)if(t.footprint?.model&&trips13.status(t)!=='已取消')set(t.footprint.model,2,t.day,t.train);
  for(const r of photos)if(!r.spot&&r.thumb){
   const u=reunion14.albumUnit(r);set(r.model||u.slice(0,-5),1,String(r.taken||'').slice(0,10),'',u);
  }
  const records=pref09('tc-reunion14',null)?.events;
  if(Array.isArray(records))for(const r of records){
    const u=reunion14.unit(r?.n);
    if(!u||!Number.isInteger(r.flags)||r.flags<1||r.flags>7||typeof r.day!=='string'||!/^\d{4}-\d\d-\d\d$/.test(r.day))continue;
    for(const [j,mask] of [1,4,2].entries())if(r.flags&mask)set(u.slice(0,-5),j,r.day,'',u);
  }
  return obs;
 }
 function open(initial,pose={}){
  const choices=keys(),fav=new Set(fleet15.favorites());
  const starred=k=>fleet[k]&&fav.has(fleet15.tag(fleet[k]));
  let seen=flags(),manual=new Set(Array.isArray(tones())?tones():[]);
  const evidence=k=>seen.get(upper(name(k)));
  const stamp=(k,j)=>upper(name(k))+'|'+j;
  const marked=(k,j)=>!!evidence(k)?.auto[j]||manual.has(stamp(k,j));
  const collected=k=>labels.some((_,j)=>marked(k,j));
  const base=Number.isInteger(initial)&&supported(initial)?initial:choices.find(starred)??choices.find(collected)??9;
  const ids=[base,base===34?9:34],cache=[new Map(),new Map()],buffers=new WeakMap();
  let current=0,filter=0,scene=fleet15.dates[pose.k]?pose.k:0,cut=0;
  let yaw=Number.isFinite(pose.yaw)?pose.yaw:-.85,pitch=Number.isFinite(pose.pitch)?pose.pitch:.18,zoom=pose.zoom||1;
  let drag=null,frame=0,dirty=true,manualOpen=initial!=null,closed=false;
  const d=toolDialog08('我的三维车库',`<section class="g16">
   <div class="gHeader16"><div><small>STAR RAIL　/　双车展厅</small><h3 data-summary></h3></div>
   <select aria-label="车库场景" data-scene>${['未来展台','山间晨光','夜色城市','夜间动车所','经典博物馆'].map((n,i)=>`<option value="${i}" ${i===scene?'selected':''}>${n}</option>`).join('')}</select></div>
   <div class="gPair16">${[0,1].map(i=>`<div class="gSlot16"><button data-slot="${i}" aria-pressed="${i===0}"></button><div class="gCanvas16"><canvas data-hall="${i}" aria-hidden="true"></canvas><canvas data-car16="${i}"></canvas></div><small data-facts="${i}"></small></div>`).join('')}</div>
   <div class="gNav16">${['车头','正面','侧面','整列','复位'].map((n,i)=>`<button data-look="${i}">${n}</button>`).join('')}</div>
   <div class="gZoom16"><span>同步视角</span><input aria-label="同步缩放" type="range" min="0.5" max="3" value="1" step=".05"><output></output></div>
   <article><small data-name></small><div class="gFlags16">${labels.map((n,j)=>`<button data-mark="${j}">${n}</button>`).join('')}</div><p data-first></p>
   <div class="gFlags16"><button data-open>看细节</button><button data-paint>车组涂装</button><button data-album>摄影册</button></div></article>
   <div class="gCatalog16"><select data-filter aria-label="筛选可展示车型">${['可展示','已收藏','见过','拍过','坐过','待收集'].map((n,i)=>`<option value="${i}">${n}</option>`).join('')}</select><input type="search" maxlength="40" aria-label="搜车型" placeholder="搜车型或系列"></div>
   <small data-count></small><div data-shelf></div>
   <p class="gFine16">按名称匹配本机记录。勾选只登记个人经历，☆ 收藏仅用于回看。关联标记须在来源处修改。整列按各自视窗缩放，客车、机车编组及涂装是科普示意。</p>
   <div class="gFlags16"><button data-all>全部车型</button><button data-old>收藏册</button><button data-scale>同尺度</button></div>
   <p role="status"></p>
   </section>`,'garage16');
  const q=s=>d.querySelector(s),all=s=>[...d.querySelectorAll(s)],loop=(s,fn)=>all(s).forEach((b,i)=>b.onclick=()=>fn(i));
  const pane=all('[data-car16]'),back=all('[data-hall]'),range=q('input[type=range]');
  const put=(sel,v)=>{q(sel).textContent=v;};
  function schedule(){
   if(!closed&&!document.hidden&&!frame&&d.open)frame=requestAnimationFrame(paint);
  }
  function paint(){
   frame=0;if(!d.open||closed||!d.isConnected||document.hidden)return;
   const eco=document.body.classList.contains('eco11');
   for(const [i,k] of ids.entries()){
    const c=pane[i],g=back[i],p=shape(k),type=p?fleet15.types[p.id]:extras[k-fleet.length][1];
    const factor=eco?1:drag?1.08:Math.min(2.3,720/Math.max(1,c.clientWidth));
    const w=Math.round(c.clientWidth*factor),h=Math.round(c.clientHeight*factor);
    if(!w||!h)continue;
    if(dirty||g.width!==w||g.height!==h){g.width=w;g.height=h;fleet15.scene(g,scene,0);}
    try{
      openMuseum08(type,{canvas:c,profile:p,cache:cache[i],buffers,factor,fast:!!drag||eco,reflect:!eco,environment:scene,yaw,pitch,zoom,all:cut===3,lamp:.28});
    }catch{put('[role=status]','这台设备暂时无法渲染三维外形，可继续查看参数。');}
   }
   dirty=false;
  }
  function focus(){
   const k=ids[current],r=evidence(k);
   for(const [i,value] of ids.entries()){
    const b=q('[data-slot="'+i+'"]'),n=name(value),p=shape(value);
    b.textContent=(i?'B  ':'A  ')+n;b.setAttribute('aria-pressed',i===current);
    pane[i].setAttribute('aria-label',n+' 三维示意，拖动同步旋转');
    put('[data-facts="'+i+'"]',p?[p.cars+' 辆',p.metric[0]+' m'].join(' · '):'经典车型 · 示意');
   }
   put('[data-summary]','已收集 '+choices.filter(collected).length+' / '+choices.length+' 款');
   put('[data-name]','当前展位 '+(current?'B':'A')+'　·　'+name(k));
   all('[data-mark]').forEach((b,j)=>{const on=marked(k,j);b.textContent=(on?'✓ ':'')+labels[j];b.setAttribute('aria-pressed',on);});
   const units=r?[...r.units]:[];
   put('[data-first]',[r?.first?'首次乘坐记录　'+r.first+(r.train?' · '+r.train:''):marked(k,2)?'已记为乘坐，日期待补':'关联已确认的足迹后显示首次乘坐记录',units.length?'已记录 '+units.length+' 组　'+units.slice(0,2).join('、'):''].filter(Boolean).join('。'));
   shelf();schedule();
  }
  function shelf(){
    const needle=q('input[type=search]').value.trim().toUpperCase();
    const rows=choices.filter(i=>(!filter||(filter===1?starred(i):filter===5?!collected(i):marked(i,filter-2)))&&(!needle||upper(name(i)+' '+(fleet[i]?.g||'')).includes(needle)));
    put('[data-count]','选择下方车型替换展位 '+(current?'B':'A')+'　·　'+rows.length+' 款');
    q('[data-shelf]').innerHTML=rows.map(k=>`<button data-item="${k}" aria-pressed="${k===ids[current]}"><b>${esc(name(k))}</b><small>${[ids.includes(k)?'展位 '+(ids[0]===k?'A':'B'):'',starred(k)?'★':'',...labels.filter((n,i)=>marked(k,i))].filter(Boolean).join(' · ')||'待收集'}</small></button>`).join('')||'<p>当前筛选没有匹配的三维车型，可打开全部车型或收藏册。</p>';
  }
  function updateAngle(){
   range.value=zoom;put('output',zoom.toFixed(2)+'×');
   all('[data-look]').forEach((b,i)=>b.setAttribute('aria-pressed',i===cut));
   schedule();
  }
  function refresh(){
   manual=new Set(Array.isArray(tones())?tones():[]);
   fav.clear();for(const t of fleet15.favorites())fav.add(t);
   seen=flags();focus();
   lensDB09('list').then(pics=>{
     if(closed||!d.open)return;
     seen=flags(pics);
     if(!manualOpen&&!choices.some(starred)&&!collected(ids[0])){
       const k=choices.find(collected);if(k!==undefined)replace(0,k);
     }
     focus();
   }).catch(()=>{if(!closed)put('[role=status]','本机摄影记录暂时不可读取。');});
  }
  function replace(which,k){
    manualOpen=true;
    if(ids[1-which]===k){ids.reverse();cache.reverse();}
    else if(ids[which]!==k){ids[which]=k;cache[which].clear();}
  }
  function child(fn){
    fn();const next=[...document.querySelectorAll('dialog[open]')].at(-1);
    if(next&&next!==d)next.addEventListener('close',()=>{if(d.open&&!closed)refresh();},{once:true});
  }
  loop('[data-slot]',i=>{manualOpen=true;current=i;focus();});
  loop('[data-mark]',i=>{
    const k=ids[current],key=stamp(k,i);
    if(evidence(k)?.auto[i]&&!manual.has(key))return msg('来自关联记录，请在足迹、摄影册、车组或识车收藏中修改');
    const newSet=new Set(manual);
    if(newSet.has(key))newSet.delete(key);else newSet.add(key);
    try{const list=[...newSet];checkBackupPrivacy(list);localStorage.setItem('tc-stamps12',JSON.stringify(list));manual=newSet;manualOpen=true;focus();
    if(evidence(k)?.auto[i])msg('手动标记已移除，保留关联记录');
    }catch{msg('未写入，检查本机存储空间');}
  });
  loop('[data-look]',i=>{cut=i===4?0:i;yaw=[-.85,-Math.PI/2,0,-.16][cut];pitch=[.18,.04,.04,.15][cut];zoom=1;updateAngle();});
  range.oninput=()=>{zoom=range.valueAsNumber;updateAngle();};
  q('[data-scene]').onchange=e=>{scene=+e.target.value;dirty=true;schedule();};
  q('[data-filter]').onchange=e=>{filter=+e.target.value;shelf();};
  q('input[type=search]').oninput=shelf;
  q('[data-shelf]').onclick=e=>{
    const b=e.target.closest('[data-item]');if(!b)return;
    replace(current,+b.dataset.item);focus();d.scrollTop=0;
  };
  q('[data-open]').onclick=()=>child(()=>{const k=ids[current];if(fleet[k])openFleet15(k);else openMuseum08(extras[k-fleet.length][1]);});
  q('[data-paint]').onclick=()=>child(()=>openReunion14([...evidence(ids[current])?.units||[]][0]||(ids[current]===45?'CR400BF-C-5162':ids[current]===47?'CR400BF-Z-0524':'')));
  q('[data-album]').onclick=()=>child(()=>openGallery13());
  q('[data-all]').onclick=()=>child(()=>openFleet15(fleet[ids[current]]?ids[current]:9));
  q('[data-old]').onclick=()=>child(()=>collect12.open());
  q('[data-scale]').onclick=()=>museum13.compare(shape(ids[current])?.id??0);
  pane.forEach((c,i)=>{
    c.onpointerdown=e=>{
      if(drag)return;
      manualOpen=true;current=i;c.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId,yaw,pitch};focus();
    };
    c.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      yaw=drag.yaw+(e.clientX-drag.x)*.016;pitch=Math.min(1.45,Math.max(-.05,drag.pitch+(e.clientY-drag.y)*.01));schedule();
    };
    c.onlostpointercapture=e=>{if(drag?.id===e.pointerId){drag=null;schedule();}};
  });
  window.addEventListener('resize',schedule);document.addEventListener('visibilitychange',schedule);
  d.addEventListener('close',()=>{closed=true;cancelAnimationFrame(frame);cache.forEach(c=>c.clear());window.removeEventListener('resize',schedule);document.removeEventListener('visibilitychange',schedule);},{once:true});
  updateAngle();refresh();return d;
 }
 return {open,flags,keys};
})();
window.openGarage16=garage16.open;
