// Progress is calculated from observations. A saved plan never counts as an observed trip.
const medal15=(()=>{
 const log=()=>record.filter(t=>t.footprint&&t.day<=offsetDate(0)&&trips13.status(t)!=='已取消');
 function badge(i,done){
  const channel=['#ffd784','#a2faff','#bfc1ff','#92ffe8'][i%4];
  return `<div class="medallion15 ${done?'unlocked15':''}" style="--metal:${channel}"><div>${railIcon(['ticket','fleet','atlas','globe','station','time','camera','compass','book','range','style','date'][i%12])}</div></div>`;
 }
 function goals(rows,models,pics,custom){
  const now=offsetDate(0);
  rows=rows.filter(t=>t.footprint&&t.day<=now&&trips13.status(t)!=='已取消');
  const s=journalFacts08('',rows);
  let nights=0,dawn=0;
  const currentMinute=Date.now()/60000+480;
  for(const t of rows){
   const f=t.footprint;
   if(stationName(t.from)!==stationName(f.from)||stationName(t.to)!==stationName(f.to))continue;
   const c=daybookDefaults(t),a=connectionMinute(t.day,c.dep),b=connectionMinute(c.arrDay,c.arr);
   if(a!=null&&b!=null&&c.arrDay>t.day&&c.arrDay<=now&&b>a&&b<=currentMinute)nights++;
   if(dawn||!c.dep||a==null||a>currentMinute)continue;
   const m=serviceMinutes(c.dep),point=range09.point(stationName(f.from));
   if(!point||!Number.isFinite(m))continue;
   // Test whether the estimated sun crossed the horizon in the hour
   // centred on departure. This uses two evaluations, not a daily sweep.
   const elev=z=>sun12.solar(t.day,z,point[0],point[1]).alt;
   if(elev(m-30)<=-.833&&elev(m+30)>=-.833)dawn=1;
  }
  const cross=footprintTrack.names.indexOf('南京南'),bridge=cross>0&&s.segments.jinghu.has(cross-1);
  const complete=atlas12.coverage(rows).filter(v=>v.total>0&&v.count===v.total).length;
  const emus=[...s.models].filter(n=>/^CR(?:H(?:[12356]|380)|200J|[34]\d\d[AB]F)/.test(n)).length;
  const score=[s.rides,Math.floor(s.km),s.cities.size,s.places.size,s.models.size,nights],out=[
   ['初次启程',s.rides,1,'确认乘车区段'],['初见复兴',+[...s.models].some(m=>/^(CR(?:200J|300|400|450)|复兴号)/.test(m)),1,'记录乘坐复兴号'],
   ['京沪探索者',s.segments.jinghu.size,footprintTrack.names.length-1,'京沪高铁区段'],['南北穿越',s.segments.jingguang.size,jingguangTrack08.names.length-1,'京广高铁区段'],
   ['百站收藏家',s.places.size,100,'上下车站'],['夜行旅人',nights,10,'完整跨夜行程'],['铁路摄影师',pics,100,'摄影作品'],
   ['车型收藏家',models,30,'收藏车型'],['环游中国',s.regions.size,34,'已识别省级地区'],['万里铁道',Math.floor(s.km),10000,'累计公里 · 含估算'],
   ['十城旅行家',s.cities.size,10,'有资料的城市'],
   ['追风少年',null,300,'点击核对 GPS'],
   ['追光者',dawn,1,'日出前后出发'],['跨越长江',+bridge,1,'京沪大胜关段'],
   ['百城旅人',s.cities.size,100,'上下车城市'],['动车收藏家',emus,20,'乘坐动车型号'],
   ['山河纵横',complete,1,'完成代表线路']];
  if(custom&&Number.isInteger(custom.k)&&custom.k>=0&&custom.k<score.length&&Number.isInteger(custom.n)&&custom.n>=1&&custom.n<=999999)
    out.push(['个人挑战',score[custom.k],custom.n,['乘车次数','公里','城市','车站','已乘车型','跨夜旅行'][custom.k]]);
  return out;
 }
 async function open(){
  const d=toolDialog08('全国铁路探索任务',`<section class="mod12"><div class="score15"></div><div class="grid08"><button onclick="openExplore15('collection')">查看补线进度</button><button onclick="passport11.open()">八纵八横护照</button></div>
   <div class="medals15"></div><article class="tile12"><h3>设置个人目标</h3><div class="grid08"><select aria-label="个人目标">${['乘车次数','铁路公里','城市','车站','已乘车型','跨夜旅行'].map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select><input type="number" min="1" max="999999" aria-label="目标值" placeholder="目标值"></div><button class="wide" data-goal15>保存或替换目标</button></article><small>按已确认足迹计算。缺少地区信息的车站不计入城市及省份，跨夜按完整行程发到日期统计。点徽章查看对应资料。</small></section>`,'medals15');
  const q=s=>d.querySelector(s);
  const more=document.createElement('article');
  more.dataset.evidence16='';more.hidden=true;
  q('.medals15').after(more);
  const garage=document.createElement('button');garage.className='wide';garage.textContent='查看我的三维车库　›';garage.onclick=()=>openGarage16();
  q('.medals15').before(garage);
  let pics=null,peak=null,reading=false;
  const custom=()=>pref09('tc-goal15',null);
  function draw(){
   const list=goals(log(),new Set(collection08()).size,pics,custom());
   if(peak!==null)list[11]=['追风少年',Math.floor(peak),300,'连续三次 km/h'];
   const done=list.filter(([,v,n])=>v!=null&&v>=n).length;
   q('.score15').innerHTML=`<small>RAIL EXPLORER　/　勋章墙</small><h2>已点亮 ${done} / ${list.length} 枚</h2><progress max="${list.length}" value="${done}"></progress>`;
   q('.medals15').innerHTML=list.map(([name,v,n,unit],i)=>`<button data-n="${i}">${badge(i,v!=null&&v>=n)}<b>${name}</b><small>${v==null?'暂未读取':v+' / '+n}</small><small>${unit}</small></button>`).join('');
  }
  draw();
  q('.medals15').onclick=async e=>{
   const b=e.target.closest('[data-n]');if(!b)return;
   const n=+b.dataset.n;
   if(n===6)return openGallery13();if(n===7)return collect12.open();
   if(n===2||n===3)return openExplore15('collection');
   if(n===11){
    if(reading||!confirm('仅在本机读取手动保存的 GPS 轨迹，核对连续 3 次设备速度均达 300 km/h 的记录。结果仅供娱乐，不上传也不保存。继续吗？'))return;
    reading=true;
    try{
     const keys=await gps13.db('getAllKeys');let top=0;
     for(const k of keys){
      if(!d.open)return;
      const pts=(await gps13.db('get',k))?.pts||[];
      for(let i=2;i<pts.length;i++){
       if(pts[i].gap||pts[i-1].gap)continue;
       const seq=[pts[i],pts[i-1],pts[i-2]];
       if(seq.every(p=>p.calc===false&&p.acc<=25&&Number.isFinite(p.speed)&&p.speed>=0&&p.speed<=520))top=Math.max(top,Math.min(...seq.map(p=>p.speed)));
      }
     }
     peak=top;if(d.open)draw();if(!keys.length)msg('请在乘车中心手动保存一段定位轨迹');
    }catch{msg('无法读取本机轨迹');}finally{reading=false;}
    return;
   }
   if(n===17)return q('input').focus();
   if(n>=12){
    const info=[
     ['追光者','按出发站坐标和日期估算日出，发车在日出前后 30 分钟内。需登记实际全段足迹及发车时间，山区遮挡、天气及晚点会影响观景。','计算车站日出',()=>openPhoto12()],
     ['跨越长江','在京沪高铁足迹中确认乘过滁州至南京南之间的大胜关长江大桥区段。两个方向都可以。','查看区段',()=>openExplore15('collection')],
     ['百城旅人','按确认足迹上下车站关联的城市去重统计，同城多站只计一次。','查看铁路护照',()=>passport11.open()],
     ['动车收藏家','在实际乘坐足迹中填写 CR 或 CRH 系列具体型号。同一型号重复乘坐仅计一次，车库手动标记单独记录。','查看我的车库',()=>openGarage16()],
     ['山河纵横','在已收录的代表线路中完成任意一条的全部代表站间。可合并多次实际足迹，未关联的乘车记录请先关联线路。','查看补线清单',()=>openExplore15('collection')]
    ][n-12];
    more.innerHTML=`<strong>${info[0]}</strong><p>${info[1]}</p><button class="wide">${info[2]}　›</button>`;
    more.querySelector('button').onclick=info[3];more.hidden=false;more.scrollIntoView({block:'nearest'});return;
   }
   passport11.open();
  };
  if(custom()){q('select').value=String(custom().k);q('input').value=String(custom().n);}
  q('[data-goal15]').onclick=()=>{
   const k=+q('select').value,n=+q('input').value;
   if(!Number.isInteger(n)||n<1||n>999999)return msg('请输入 1 至 999999 的整数');
   try{localStorage.setItem('tc-goal15',JSON.stringify({k,n}));draw();q('.medals15 button:last-child').scrollIntoView({block:'center'});}catch{msg('本机空间不足');}
  };
  try{pics=(await lensDB09('list')).filter(t=>!t.spot&&t.thumb).length;if(d.open)draw();}catch{}
 }
 function mayStamp(t){
  if(trips13.status(t)==='已取消'||t.day>offsetDate(0))return false;
  if(t.footprint)return true;
  if(trips13.status(t)!=='已完成')return false;
  const c=daybookDefaults(t),arrival=connectionMinute(c.arrDay,c.arr);
  return arrival===null||arrival<=Date.now()/60000+480;
 }
 function poster(t,look=0,seat=false,when=false,stamped=false,route=true){
  const cv=document.createElement('canvas');cv.width=1080;cv.height=1360;
  const ctx=cv.getContext('2d'),c=daybookDefaults(t);
  const [bg,mid,accent,land,pin]=[['#071931','#154264','#64f2eb','#1b5e7b','#f05c68'],['#290f2d','#884063','#ffdfab','#bd6866','#e7454e'],['#062327','#155241','#ffe5ab','#338072','#dfb54e']][look];
  const wash=ctx.createLinearGradient(0,0,1080,1360);wash.addColorStop(0,bg);wash.addColorStop(.52,mid);wash.addColorStop(1,bg);ctx.fillStyle=wash;ctx.fillRect(0,0,1080,1360);
  function text15(s,x,y,px,color='#f7fbff',align='left',max=930,weight=600){ctx.textAlign=align;ctx.fillStyle=color;ctx.font=weight+' '+px+'px "Microsoft YaHei",sans-serif';ctx.fillText(String(s),x,y,max);}
  function path15(d,color,stroke=0){const p=new Path2D(d);if(stroke){ctx.strokeStyle=color;ctx.lineWidth=stroke;ctx.stroke(p);}else{ctx.fillStyle=color;ctx.fill(p);}}
  for(let k=0;k<64;k++){
   const u=(k*213+109)%1079,v=135+(k*137+2)%504;
   ctx.beginPath();ctx.arc(u,v,1+(k%4)*.55,0,Math.PI*2);ctx.fillStyle=accent+'60';ctx.fill();
  }
  const foil=ctx.createLinearGradient(68,0,1012,0);
  ['#abfdff','#ffe1ae','#d2b7fe','#80fdec','#ffdeb3'].forEach((col,i)=>foil.addColorStop(i/4,col));
  ctx.fillStyle=foil;ctx.fillRect(68,141,944,5);
  text15('铁程  /  TIECHENG',68,106,36,accent);text15('星 轨 同 行',1012,106,35,'#fff','right');
  text15(route&&t.train?t.train:'铁路旅行',65,274,108,'#fff','left',470,800);
  text15(when?t.day.replaceAll('-','.'):'铁路纪念票',1012,264,41,accent,'right');
  text15(route?t.from:'出发地',65,407,80,'#fff','left',390);text15(route?t.to:'目的地',1014,407,80,'#fff','right',390);
  path15('M473 382H610L585 366 M610 382L585 398',accent,6);
  text15(when?c.dep||'—':'出发',68,480,40,accent);
  text15(when?(c.arrDay&&c.arrDay!==t.day?c.arrDay.slice(5)+' ':'')+(c.arr||'—'):'抵达',1012,480,40,accent,'right');
  ctx.fillStyle=accent;ctx.beginPath();ctx.arc(831,666,99,0,7);ctx.fill();
  path15('M0 790 142 647 209 680 413 516 523 639 554 611 715 746 919 629 1080 694V1020H0Z',land);
  path15('M285 620 413 516 523 639 426 584 403 604 383 576Z','#c1f9ff99');
  path15('M0 687L239 777 373 699 529 785 660 724 744 757 1080 686V1034H0Z',mid);
  path15('M0 828Q280 734 420 810T1080 768V1060H0Z',bg);
  ctx.save();ctx.translate(0,88);ctx.rotate(-.09);
  for(let i=0;i<5;i++)path15('M-40 '+(934+i*13)+'H1210',i%2?land:accent,i%2?9:3);
  path15('M108 896Q142 828 381 787Q453 771 508 771H1140V929H148Q91 926 108 896Z','#e5f6ff');
  path15('M109 907Q169 899 382 897H1140V930H150Q110 930 109 907Z','#839bbc');
  path15('M199 844Q329 795 405 795L468 825L334 840Z','#112637');
  path15('M104 897Q212 886 398 880H1140',pin,12);path15('M506 807H1140V858H506Z','#193454');
  for(let i=0;i<8;i++)path15('M'+(540+i*85)+' 808v49','#8db7c6',8);
  path15('M124 886L195 862 177 884Z','#fff');ctx.restore();
  ctx.setLineDash([11,13]);path15('M35 1040H1045',accent,2);ctx.setLineDash([]);
  text15(seat?'车厢 '+(c.carriage||'—')+'    座位 '+(c.seat||'—'):(route&&t.footprint?.model||'中国铁路旅行'),68,1142,46,'#fff','left',665);
  text15(route?trips13.status(t):'旅行纪念',1012,1142,35,accent,'right',235);
  text15('旅行记录  ·  非乘车凭证',68,1257,33,accent);text15('RAIL  /  016',1012,1257,28,'#c5dbed','right');
  if(stamped&&mayStamp(t)){
   ctx.save();ctx.translate(188,645);ctx.rotate(-.24);
   ctx.strokeStyle='#ffdfac';ctx.fillStyle='#77243ce0';ctx.lineWidth=7;
   ctx.beginPath();ctx.arc(0,0,122,0,Math.PI*2);ctx.fill();ctx.stroke();
   ctx.beginPath();ctx.arc(0,0,107,0,Math.PI*2);ctx.lineWidth=3;ctx.stroke();
   text15('★ 铁 程 ★',0,-43,24,'#ffe4b6','center',175);
   text15('已乘纪念',0,14,43,'#ffe4b6','center',186,800);
   text15('STAR RAIL',0,65,21,'#ffe4b6','center',169);
   ctx.restore();
  }
  return cv.toDataURL('image/png');
 }
 function ticket(id){
  const list=record.filter(t=>t.day&&t.from&&t.to&&trips13.status(t)!=='已取消').sort((a,b)=>b.day.localeCompare(a.day));
  if(!list.length)return msg('请先保存一段有日期和站名的行程');
  const d=toolDialog08('旅行纪念票',`<section class="mod12"><select aria-label="选择行程">${list.map((t,i)=>`<option value="${i}" ${id===t.id?'selected':''}>${esc(t.day+'　'+(t.train||'')+' '+t.from+' → '+t.to)}</option>`).join('')}</select>
  <button type="button" class="gTicket16" data-card16 aria-label="翻转纪念车票" aria-pressed="false"><span class="gFace16"><span class="gShine16"><img class="souvenir15" alt="纪念车票预览 · 非乘车凭证"></span><span class="gBack16" aria-hidden="true"></span></span></button>
  <div class="gToggle16"><button data-flip16>翻面看经停</button><button data-stamp16 aria-pressed="false">加盖纪念章</button></div>
  <div class="looks15">${['冰川蓝','霞光金','松石绿'].map((s,i)=>`<button data-look15="${i}">${s}</button>`).join('')}</div>
  <div class="gShare16"><label><input type="checkbox" data-route16 checked>站名与车次</label><label><input type="checkbox" data-when>日期和时刻</label><label><input type="checkbox" data-seat>车厢和座位</label></div>
  <small data-privacy16></small><button class="wide primary">分享或保存正面</button><small>纪念票无法用于乘车。图中列车为示意，背面仅本机查看。已完成或已记录足迹的行程可盖章。</small></section>`,'ticket15');
  const q=s=>d.querySelector(s);
  let look=0,flipped=false,stamped=false;
  const travel=()=>list[+q('select').value],stamp=q('[data-stamp16]'),card=q('[data-card16]'),back=q('.gBack16');
  function flip(on){
   flipped=on;card.setAttribute('aria-pressed',on);back.setAttribute('aria-hidden',!on);
   q('img').setAttribute('aria-hidden',on);q('[data-flip16]').textContent=on?'返回正面':'翻面看经停';
   if(!on)return;
   const t=travel(),c=daybookDefaults(t),leg=t.train?serviceEvidence(t).confirmed.find(s=>s.date===t.day&&s.code===t.train&&(!c.dep||s.dep===c.dep)&&(!c.arr||s.arr===c.arr)):null;
   const stops=leg?.intermediateStops;
   const route=q('[data-route16]').checked;
   const names=Array.isArray(stops)?(stops.length?stops.slice(0,6).join(' → ')+(stops.length>6?' … 共 '+stops.length+' 站':''):'本段中途无停站'):'暂无匹配的当日停站资料，请在 12306 核对。';
   back.innerHTML=`<small>TRAVEL LOG　/　仅本机</small><strong>${route?esc(t.from+' → '+t.to):'铁路纪念票'}</strong><span>${route?esc(names):'站名和车次已隐藏'}</span><small>${route&&Array.isArray(stops)?'按当日已收录时刻展示，实际以铁路公告为准。':'星河领航　·　非乘车凭证'}</small>`;
  }
  function draw(){
    flip(false);
    const t=travel(),seat=q('[data-seat]').checked,when=q('[data-when]').checked,route=q('[data-route16]').checked;
    const visible=[route&&'站名、车次及已记录车型',seat&&'车厢和座位',when&&'日期和时刻'].filter(Boolean);
    q('[data-privacy16]').textContent=visible.length?'正面可见　'+visible.join('、'):'已隐藏站名、车次、乘车时间、车型和座位';
    stamp.disabled=!mayStamp(t);stamped=stamped&&!stamp.disabled;
    stamp.setAttribute('aria-pressed',stamped);stamp.textContent=stamped?'撤下纪念章':stamp.disabled?'完成后盖章':'加盖纪念章';
    q('img').src=poster(t,look,seat,when,stamped,route);
    d.querySelectorAll('[data-look15]').forEach(b=>b.setAttribute('aria-pressed',look===+b.dataset.look15));
  }
  card.onclick=q('[data-flip16]').onclick=()=>flip(!flipped);
  stamp.onclick=()=>{stamped=!stamped;draw();card.classList.remove('gPress16');if(stamped){void card.offsetWidth;card.classList.add('gPress16');}};
  q('select').onchange=()=>{
   stamped=false;q('[data-seat]').checked=q('[data-when]').checked=false;
   back.replaceChildren();draw();
  };
  for(const input of d.querySelectorAll('input[type=checkbox]'))input.onchange=draw;
  d.querySelectorAll('[data-look15]').forEach(b=>b.onclick=()=>{look=+b.dataset.look15;draw();});
  q('.primary').onclick=()=>{
   if(flipped){flip(false);return msg('请核对正面后再次点击分享');}
   if((q('[data-seat]').checked||q('[data-when]').checked)&&!confirm(q('[data-privacy16]').textContent+'。继续分享或保存吗？'))return;
   const image=q('img').src;
   if(window.RailAndroid?.shareCardImage)RailAndroid.shareCardImage(image);else download08(image,'铁程-星轨纪念票.png');
  };
  draw();
 }
 return {open,goals,ticket,poster};
})();
