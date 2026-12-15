const gallery13=(()=>{
 const routeKey=r=>'tc-photo-line13-'+Number(r.id);
 function describe(r){
  const station=lensStation09(r.station),region=journalRegions08.get(station?.[1])||'未归类';
  return {...r,region,line:String(pref09(routeKey(r),r.line||'未标线路')),year:r.taken.slice(0,4)};
 }
 const title=r=>[r.model,r.unit].filter(Boolean).join(' · ')||'未标车型';
 function cover(g,img,x,y,w,h){
  const z=Math.max(w/img.width,h/img.height);
  g.drawImage(img,(img.width-w/z)/2,(img.height-h/z)/2,w/z,h/z,x,y,w,h);
 }
 async function poster(rows,kind,year){
  const canvas=document.createElement('canvas'),w=900,h=kind===0?1950:1200;
  canvas.width=w;canvas.height=h;
  const g=canvas.getContext('2d');g.fillStyle='#09182b';g.fillRect(0,0,w,h);
  const label=(str,x,y,size,col,max=790)=>{g.font='bold '+size+'px sans-serif';g.fillStyle=col;g.fillText(str,x,y,max);};
  if(kind===2){
   label('TIECHENG    /    RAIL JOURNAL',44,80,28,'#69e2e9');
   label(year+'  铁路摄影年鉴',44,175,61,'white');
   const models=new Set(rows.map(t=>t.model).filter(Boolean));
   label(rows.length+' 作品　/　'+models.size+' 款车型',48,240,34,'#cce3ef');
   const count=Math.min(6,rows.length),cols=count===1?1:2,ww=(w-90-16*(cols-1))/cols,hh=820/Math.ceil(count/cols);
   for(let i=0;i<count;i++){
    const x=45+(i%cols)*(ww+16),y=295+Math.floor(i/cols)*hh,r=rows[i],img=new Image();
    img.src=await lensDB09('read',r);await img.decode();cover(g,img,x,y,ww,hh-62);
    label(r.model||r.taken.slice(0,10),x,y+hh-24,24,'#e3ecfb',ww-10);
   }
   label('铁程    /    我的铁路影像',45,1155,25,'#75c6db');
  }else{
   const r=rows[0],img=new Image();img.src=await lensDB09('read',r);await img.decode();
   if(!kind){
    cover(g,img,0,0,w,h);const fade=g.createLinearGradient(0,0,0,h);fade.addColorStop(0,'#071220ad');fade.addColorStop(.38,'#091a2400');fade.addColorStop(1,'#020a1be0');g.fillStyle=fade;g.fillRect(0,0,w,h);
   }else{
    cover(g,img,0,0,w,804);label('TIECHENG     /     RAIL PHOTOGRAPHY',50,892,28,'#7de5ee');
   }
   label(title(r),50,h-167,76,'#fff');
   label('铁程    /    '+r.taken.slice(0,10),50,h-89,32,'#bddef6');
  }
  const png=canvas.toDataURL(),d=toolDialog08(['手机壁纸','摄影海报','年度摄影集'][kind],`<section class="mod12"><img style="width:100%;max-height:52vh;object-fit:contain" alt="作品预览"><small>未附加定位和地点文字，请确认照片中没有私人信息。${kind===2?'精选最近六张。':''}</small><button class="primary">${window.RailAndroid?.shareCardImage?'打开系统分享':'保存 PNG'}</button></section>`,'poster13');
  d.querySelector('img').src=png;d.querySelector('.primary').onclick=()=>window.RailAndroid?.shareCardImage?sharePoster08(png):download08(png,'铁程摄影.png');
 }
 const create=(...args)=>poster(...args).catch(()=>msg('未能读取作品，请在摄影册核实照片'));
 async function focus(r,all,draw){
  const first=all.filter(m=>m.model===r.model).map(m=>m.taken).sort()[0];
  const d=toolDialog08(title(r),`<section class="mod12 galleryFocus13"><div><img alt="我的列车照片"><canvas width="720" height="360"></canvas></div><small role="status"></small>
  <article class="tile12"><small>${esc(r.region)} / ${esc(r.taken.replace('T',' '))}</small><h3>${esc(r.station||r.place)}</h3>
  <small>${r.model?'本册首次记录此车型 · '+esc(first.slice(0,10)):'可在摄影册编辑车型和车组号'}</small></article>
  <form class="grid08"><input aria-label="所属线路" maxlength="32" placeholder="例如 京沪高铁" value="${esc(r.line==='未标线路'?'':r.line)}"><button>保存线路</button></form>
  <div class="grid08"><button>手机壁纸</button><button>分享海报</button></div><button class="wide" onclick="openMuseum13()">进入 3D 展厅</button></section>`,'galleryFocus13');
  const $=s=>d.querySelector(s);
  $('form').onsubmit=e=>{e.preventDefault();try{const line=$('input').value.trim();checkBackupPrivacy(line);localStorage.setItem(routeKey(r),JSON.stringify(line||'未标线路'));r.line=line||'未标线路';draw();$('[role=status]').textContent='已更新线路分类';}catch{msg('无法保存');}};
  const cv=$('canvas'),ok=typeof showcase13==='function'&&showcase13(cv,r.model||'');cv.hidden=!ok;
  if(typeof reunion14!=='undefined'){
   const id=reunion14.albumUnit(r);
   if(id){const b=document.createElement('button');b.className='wide';b.textContent='车组相遇记录 · '+id;b.onclick=()=>openReunion14(id);$('.tile12').after(b);}
  }
  $('[role=status]').textContent=ok?'我的摄影与同系列三维示意 · 以实车为准':'暂缺该车型的对照模型';
  try{const data=await lensDB09('read',r);if(!data?.startsWith('data:image/jpeg;base64,'))throw Error();$('img').src=data;
   d.querySelectorAll('div.grid08 button').forEach((b,i)=>b.onclick=()=>create([r],i));
  }catch{$('[role=status]').textContent='原图已不可用';}
 }
 async function open(){
  const d=toolDialog08('铁路摄影作品馆',`<section class="mod12"><div class="grid08">${['年份','省份','线路','车型'].map(x=>`<label>${x}<select></select></label>`).join('')}</div><article class="tile12"><h3></h3><p></p><div class="grid08"><button data-year>生成年鉴</button><button data-add>管理摄影册</button></div></article><div class="wall13"></div><small>省份按关联车站的城市索引推断，线路请点开作品登记。仅本机资料。</small></section>`,'gallery13');
  const $=s=>d.querySelector(s),sels=[...d.querySelectorAll('select')],tags=['year','region','line','model'];
  $('[data-add]').onclick=()=>{closeRailDialog(d);if(!document.querySelector('#lens09[open]'))openLens09();};
  if(typeof openReunion14==='function'){
   const b=document.createElement('button');b.className='wide';b.textContent='车组重逢与涂装收藏 ›';b.onclick=()=>openReunion14();$('.tile12').after(b);
  }
  try{
   const rows=(await lensDB09('list')).filter(r=>!r.spot&&r.thumb).map(describe).sort((a,b)=>b.taken.localeCompare(a.taken));
   const draw=()=>{
    sels.forEach((s,i)=>{const old=s.value;s.replaceChildren(new Option('全部',''));for(const t of new Set(rows.map(r=>r[tags[i]]).filter(Boolean)))s.add(new Option(t,t));s.value=old;if(s.selectedIndex<0)s.selectedIndex=0;s.onchange=draw;});
    const filtered=rows.filter(r=>sels.every((s,i)=>!s.value||r[tags[i]]===s.value));
    const year=filtered[0]?.year,annual=filtered.filter(r=>r.year===year);
    $('h3').textContent=filtered.length+' 幅作品 · '+new Set(filtered.map(r=>r.model).filter(Boolean)).size+' 款车型';
    $('p').textContent=filtered.length?year+' 年度精选 · '+annual.length+' 幅候选':'到摄影册添加列车照片，记录车型与拍摄时间。';
    $('[data-year]').disabled=!annual.length;$('[data-year]').onclick=()=>create(annual,2,year);
    $('.wall13').innerHTML=filtered.map(r=>`<button><img loading="lazy" alt="" src="${esc(r.thumb)}"><b>${esc(title(r))}</b><small>${esc(r.taken.slice(0,10))} · ${esc(r.line)}</small></button>`).join('');
    d.querySelectorAll('.wall13 button').forEach((b,i)=>b.onclick=()=>focus(filtered[i],rows,draw));
   };draw();
  }catch{$('p').textContent='相册无法读取，请检查本机存储。';}
 }
 return {open,poster,describe};
})();
window.openGallery13=gallery13.open;
