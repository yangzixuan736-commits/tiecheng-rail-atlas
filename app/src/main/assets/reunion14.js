// Encounters are local observations. A trip number is never used as a trainset ID.
// Historical paint references are tied to their documented periods, not present assignments.
const reunion14=(()=>{
 const KEY='tc-reunion14',labels=['见过','坐过','拍过'];
 const paint=[
  {name:'瑞雪迎春',series:'北京冬奥',unit:'CR400BF-C-5162',model:'CR400BF-C',since:'2021-01-19',tone:'#6ad8ff',deep:'#2560ca',desc:'2021 年 1 月换上冬奥涂装。雪花与冰雪色带呼应京张沿线的冬季赛场，车内还为滑雪板留出存放空间。'},
  {name:'虹韵紫',series:'杭州亚运',unit:'CR400BF-Z-0524',model:'CR400BF-Z',since:'2023-07-21',tone:'#ef83ec',deep:'#703dce',desc:'2023 年杭州亚运主题列车。渐变的紫色带取意钱塘江潮，运动项目图案延伸到客室内。'},
  {name:'银灰红带',series:'复兴号 · 基础型',model:'CR400AF',ref:'CR400AF-1',tone:'#ff766c',deep:'#ce1638',desc:'银灰色车身，车侧红带朝车头上挑。留意前窗、灯组附近的转折。'},
  {name:'白金腰线',series:'复兴号 · 基础型',model:'CR400BF',ref:'CR400BF-1',tone:'#ffd488',deep:'#d6962c',desc:'白色车身与金色长腰线搭配，车鼻较饱满。观察金色带在侧窗下方的走向。'},
  {name:'蓝色饰带',series:'和谐号 · 基础型',model:'CRH380A',ref:'CRH380A',tone:'#71bfff',deep:'#205699',desc:'白色车体配蓝色饰带，车头伸展、鼻部较低。'}
 ];
 const link=p=>sourceLink('https://www.china-emu.cn/Trains/Model/'+(p.ref||p.unit)+'/','中国动车组 · '+(p.unit||p.model));
 function normalize(s){return String(s||'').normalize('NFKC').toUpperCase().trim().replace(/[‐‑–—−]/g,'-').replace(/\s*-\s*|\s+/g,'-');}
 function unit(value){
  const n=normalize(value);
  if(!/^(?:CR(?:200J|300[AB]F|400[AB]F|450[AB]F)|CRH(?:[1-36]|380)[A-Z]{1,3})(?:-[A-Z]{1,3})?-\d{4}$/.test(n)||n.endsWith('-0000'))return '';
  return n;
 }
 function albumUnit(r){
  const n=normalize(r.unit),m=normalize(r.model);
  const full=unit(n)||(/^\d{4}$/.test(n)&&unit(m+'-'+n));
  return full&&(!/^CR[0-9H]/.test(m)||full===m||full.startsWith(m+'-'))?full:'';
 }
 const modelOf=n=>n.slice(0,-5);
 const matching=(n,p)=>p.unit?n===p.unit:modelOf(n)===p.model;
 const current=(n,k,day)=>Number.isInteger(k)&&paint[k]&&matching(n,paint[k])&&(!paint[k].since||day>=paint[k].since);
 const pairKey=r=>[r.n,r.day,r.station||'@'+r.place].join('|');
 function state(){
  const x=pref09(KEY,{});
  return {pins:Array.isArray(x.pins)?paint.flatMap((_,i)=>x.pins.includes(i)?[i]:[]):[],
    events:Array.isArray(x.events)?x.events.filter(r=>r&&unit(r.n)===r.n&&r.n&&typeof r.station==='string'&&r.station.length<=32&&typeof r.day==='string'&&/^\d{4}-\d\d-\d\d$/.test(r.day)&&Number.isInteger(r.flags)&&r.flags>0&&r.flags<8):[]};
 }
 function save(x){
  try{checkBackupPrivacy(x);localStorage.setItem(KEY,JSON.stringify(x));return true;}catch{msg('写入失败，请检查可用空间和存储权限');return false;}
 }
 function merge(events,shots){
  const map=new Map();
  function put(r,pic){
   const key=pairKey(r);
   if(!map.has(key))map.set(key,{n:r.n,day:r.day,station:r.station,place:r.place,flags:0,pics:[],paint:-1});
   const ev=map.get(key);ev.flags|=r.flags;
   if(pic)ev.pics.push(pic);
   else{ev.manual=r;if(current(r.n,r.paint,r.day))ev.paint=r.paint;}
  }
  for(const r of events)put(r);
  for(const pic of shots){
   const n=albumUnit(pic);
   if(!n||pic.spot||!pic.taken||pic.taken.slice(0,10)>offsetDate(0))continue;
   put({n,day:pic.taken.slice(0,10),station:pic.station||'',place:pic.place||'',flags:4},pic);
  }
  return [...map.values()].sort((a,b)=>a.day.localeCompare(b.day)||a.station.localeCompare(b.station,'zh-CN'));
 }
 // Original vector art. No photographs, event logos or third-party artwork are embedded.
 function draw(g,p=paint[0],seed=paint.indexOf(p)){
  const path=(d,color)=>{const s=new Path2D(d);g.fillStyle=color;g.fill(s);return s;};
  const grad=(x,y,u,v,...cols)=>{const z=g.createLinearGradient(x,y,u,v);cols.forEach((c,i)=>z.addColorStop(i/(cols.length-1),c));return z;};
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const spot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill();};
  const {tone,deep}=p;
  g.save();g.beginPath();g.rect(0,0,760,255);g.clip();
  rect(0,0,760,255,grad(0,0,180,255,'#081c36','#12284e',deep));
  const glow=g.createRadialGradient(510,95,0,510,95,375);glow.addColorStop(0,tone+'96');glow.addColorStop(1,tone+'00');
  rect(0,0,760,255,glow);
  spot(617,68,39,'#ffffffbe');
  for(let i=0;i<75;i++)spot((i*307)%761,(i*79)%147,.55+(i%4)*.42,'#ffffff7e');
  if(seed===0){
   path('M0 151L0 95L78 48L105 78L179 29L220 76L264 54L313 98L460 50L515 85L610 41L682 97L746 64L760 77V151Z','#abcfff5a');
   path('M106 78L179 29L214 70L180 50L186 62L167 52ZM481 113L610 41L682 97L614 64L621 79L590 65Z','#e3faff97');
  }else{
   for(let i=0;i<28;i++){const h=13+(i*53)%70;rect(i*29,126-h,25,h,'#10244277');for(let j=0;j<h-8;j+=7)rect(i*29+6,130-h+j,9,2,tone+'80');}
   for(const x of [103,562]){rect(x,37,5,100,'#aaccdfaa');for(let i=1;i<7;i++)for(const a of [-1,1])path(`M${x} 38l${a*i*24} 81h-2Z`,'#aaccdfa8');}
  }
  rect(0,197,760,58,'#071731');rect(0,198,760,5,'#b1d4f2');
  for(let i=0;i<12;i++){const x=i*117%760,y=210+(i*13)%50;rect(x,y,260-i*9,i%3+1,[tone,'#f9ffff','#285889'][i%3]);}
  rect(240,157,530,31,'#111827');
  for(const x of [305,366,649,710]){spot(x,181,18,'#071120');spot(x,181,12,'#536272');spot(x,181,8,'#263548');spot(x,181,3,'#a0b4c4');}
  const body=path('M54 166Q53 154 109 145Q156 138 217 104Q264 80 332 80L768 80V175H292L253 189L112 185Q57 184 54 166Z',grad(0,77,0,188,'#8b9da9','#f4f9fc','#e9f2f5','#cbdbe6','#fff','#788da0'));
  g.save();g.clip(body);
  path('M91 146 Q164 152 256 139L799 137V147L271 147Q156 160 91 146Z',deep);
  if(seed===0||seed===1){
   path('M66 148 Q222 170 327 148T533 147Q602 157 772 117V183H58Z',grad(125,120,700,190,deep,tone,deep));
   path('M99 174Q229 178 373 152T597 154Q663 168 783 138Q688 183 571 158T330 162Q170 186 99 174Z','#fff9');
   if(seed===0)for(let i=0;i<16;i++){g.save();g.translate(147+i*39,153+(i*19)%20);g.strokeStyle='#fff';g.lineWidth=1.6;for(let j=0;j<6;j++){g.rotate(Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-5-i%4);g.moveTo(-2,-4);g.lineTo(0,-3);g.lineTo(2,-4);g.stroke();}g.restore();}
  }
  path('M88 144 Q146 137 222 94L295 89Q260 142 88 144',grad(110,99,245,132,'#5792b0','#051624','#172c41'));
  path('M176 130L226 102L248 101L215 119Z','#bae0ff73');
  path('M306 102H760V133H306Q280 121 306 102', '#162437');
  for(let i=0;i<10;i++){
   const x=306+i*48;
   if(i===1||i===2)continue;
   rect(x,106,41,23,grad(x,105,x+41,129,'#456583','#0a1d36'));
   rect(x+3,109,34,3,'#e3f7fa8c');rect(x+6,124,32,2,'#ffdca6a4');
  }
  rect(350,85,47,90,'#ebf3f784');g.strokeStyle='#50667f';g.strokeRect(350,85,47,89);
  rect(360,102,27,34,'#12283d');rect(364,104,20,12,'#5380a0');rect(298,93,35,3,'#5e7288');
  path('M79 157L147 149Q119 169 79 163Z','#142a45');path('M84 158L125 154L105 161H86Z','#fffbd5');
  rect(400,172,370,3,'#687b89');
  g.restore();
  g.shadowColor='#fff';g.shadowBlur=12;path('M95 159L0 151V171Z','#fff7bf7a');g.restore();
 }
 function art(canvas,p){const g=canvas.getContext('2d');g.save();g.scale(canvas.width/760,canvas.height/255);draw(g,p);g.restore();}
 function viewPaint(n,events){
  const k=events.at(-1)?.paint;
  return paint[k]||paint.find(p=>matching(n,p))||{tone:'#70e6f9',deep:'#1482ad'};
 }
 function preview(n,events){
  const d=toolDialog08('车组相遇纪念卡',`<div class="re14"><img alt="待分享纪念卡"><label class="ropt"><input type="checkbox">附首次及最近的日期、车站</label>
   <small>默认仅分享车组号、次数与插画。请预览后决定是否公开。</small><button class="wide primary">${window.RailAndroid?.shareCardImage?'打开系统分享':'下载纪念卡'}</button></div>`,'reunionPoster14');
  const input=d.querySelector('input'),img=d.querySelector('img'),canvas=document.createElement('canvas');
  canvas.width=760;canvas.height=880;
  function render(){
   const g=canvas.getContext('2d'),p=viewPaint(n,events);
   const text=(s,y,h,c='#f5fbff',x=44)=>{g.fillStyle=c;g.font=`bold ${h}px sans-serif`;g.fillText(s,x,y,680);};
   g.fillStyle='#061730';g.fillRect(0,0,760,880);
   text('铁 程   /   车组相遇纪念',74,30,p.tone);text(n,164,58);
   g.save();g.translate(0,211);draw(g,p);g.restore();
   text(events.length>1?'重逢 '+(events.length-1)+' 次':'第一次遇见',559,48,p.tone);
   const where=r=>r.day+'     '+(r.station?r.station+'站':'未关联车站');
   const types=events.reduce((v,e)=>v|e.flags,0);
   text(input.checked?'初见     '+where(events[0]):'共记录 '+events.length+' 次相遇',636,30);
   text(input.checked?'最近     '+where(events.at(-1)):labels.filter((v,i)=>types&(1<<i)).join('   /   '),696,30);
   g.fillStyle='#466889';g.fillRect(44,772,672,2);
   text('个人记录   ·   原创涂装示意，非实拍或实时配属',831,25,'#95badf');
   img.src=canvas.toDataURL('image/png');
  }
  input.onchange=render;render();
  d.querySelector('.primary').onclick=()=>window.RailAndroid?.shareCardImage?RailAndroid.shareCardImage(img.src):download08(img.src,'铁程-'+n+'-相遇.png');
 }
 const badges=f=>labels.filter((l,i)=>f&(1<<i)).map(l=>'<span>'+l+'</span>').join('');
 function edit(n,existing,done,k=-1){
  const old=existing?.manual;
  const d=toolDialog08(old?'编辑相遇':'记录相遇',`<form class="re14">
   <label>整组编号<input name="unit" autocomplete="off" maxlength="26" value="${esc(n)}" placeholder="CR400AF-2001" required></label>
   <small data-check></small>
   <label>相遇日期<input type="date" name="day" required min="2000-01-01" max="${offsetDate(0)}" value="${existing?.day||offsetDate(0)}"></label>
   <label>关联车站<input name="station" maxlength="32" required autocomplete="off" value="${esc(existing?.station||'')}" placeholder="输入并选择附近车站"></label><div class="rselect"></div>
   <fieldset><legend>这次相遇 · 可多选</legend><div class="rflags">${labels.map((l,i)=>`<label class="ropt"><input type="checkbox" name="flag" ${((old?.flags||1)&(1<<i))?'checked':''}>${l}</label>`).join('')}</div></fieldset>
   <label class="ropt" data-coat hidden><input type="checkbox" name="paint"><span></span></label>
   <small>只记自己核对过的车组号与涂装。相同编号、日期和车站合并为一次相遇。照片需在摄影册单独添加。</small>
   <p role="alert"></p>
   <button class="primary wide">保存到本机</button>
   ${old?'<details><summary>删除这条手工记录</summary><p>摄影册内的关联照片将保留。</p><button type="button" class="wide" data-del>确认删除手工记录</button></details>':''}
  </form>`,'reunionEdit14');
  const $=s=>d.querySelector(s),form=$('form'),f=form.elements,notice=$('[data-check]'),fail=s=>$('[role=alert]').textContent=s;
  function sync(){
   const v=unit(f.unit.value),info=v&&trainset11.find(v),i=paint.findIndex(p=>matching(v,p));
   const known=info?.batch||paint[i]?.unit;
   notice.textContent=v?(known?'已匹配历史编号或生产批次，请核对实车。':'未在本机核实的编号，将标为个人记录。'):'请填动车组完整编号，保留前导零。请勿填写 G1 等车次或单节车厢号。';
   $('[data-coat]').hidden=!current(v,i,f.day.value);
   $('[data-coat] span').textContent=i<0?'':'当时看到「'+paint[i].name+'」涂装';
   f.paint.checked=false;
  }
  sync();f.paint.checked=current(n,old?.paint??k,f.day.value);
  f.unit.oninput=f.day.oninput=sync;
  f.station.oninput=()=>{
   const wrap=$('.rselect'),s=f.station.value.trim();wrap.replaceChildren();
   if(!s)return;
   for(const i of findStations(s).slice(0,6)){
    const b=document.createElement('button');b.type='button';b.textContent=stationBook[i][0]+'站';
    b.onclick=()=>{f.station.value=stationBook[i][0];wrap.replaceChildren();};wrap.append(b);
   }
  };
  if(old)$('[data-del]').onclick=()=>{
   const x=state();x.events=x.events.filter(a=>pairKey(a)!==pairKey(old));
   if(save(x)){closeRailDialog(d);done(old.n);}
  };
  form.onsubmit=e=>{
   e.preventDefault();
   const n=unit(f.unit.value),day=f.day.value,station=officialName(f.station.value.trim()),flags=[...f.flag].reduce((v,b,i)=>v|(Number(b.checked)<<i),0);
   if(!n)return fail('请输入完整动车组编号，例如 CR400BF-Z-0524。');
   if(day>offsetDate(0)||day<'2000-01-01')return fail('请核对实际日期。');
   if(!lensStation09(station))return fail('未收录这个站名，请从车站候选中选择。');
   if(!flags)return fail('请至少选一种相遇方式。');
   const i=paint.findIndex(p=>matching(n,p)),r={n,day,station,flags,paint:f.paint.checked&&current(n,i,day)?i:-1};
   const x=state();
   if(old)x.events=x.events.filter(a=>pairKey(a)!==pairKey(old));
   const same=x.events.find(a=>pairKey(a)===pairKey(r));
   if(same){same.flags|=flags;if(r.paint>=0)same.paint=i;}
   else x.events.push(r);
   if(save(x)){closeRailDialog(d);done(n);}
  };
 }
 function open(initial=''){
  let selected=unit(initial),tab=0,photos=[],albumMissing=false,all=[],events=[],station='',paintFilter=0,seq=0;
  const d=toolDialog08('车组重逢',`<section class="re14"><div class="rtabs">${['相遇簿','涂装集','相遇地图'].map((v,i)=>`<button data-tab="${i}">${v}</button>`).join('')}</div><div class="rcontent"></div></section>`,'reunion14');
  const $=s=>d.querySelector(s),box=$('.rcontent');
  const button=(name,fn)=>{const b=$(`[data-${name}]`);if(b)b.onclick=fn;};
  const each=(name,fn)=>d.querySelectorAll(`[data-${name}]`).forEach(b=>b.onclick=()=>fn(b.dataset[name],b));
  function change(n='',t=0){
   selected=n;tab=t;station='';d.scrollTop=0;render();
  }
  async function refresh(){
   if(!d.open)return;
   const tick=++seq;
   try{const list=await lensDB09('list');if(tick!==seq)return;photos=list.filter(r=>!r.spot&&r.unit&&r.taken);albumMissing=false;}
   catch{if(tick!==seq)return;albumMissing=true;photos=[];}
   if(d.open)render();
  }
  const hero=(p,title,line,desc)=>`<article class="rhero"><canvas width="760" height="255" aria-label="原创列车涂装示意图"></canvas><div><small>${line}</small><strong>${title}</strong><p>${desc}</p></div></article>`;
  const where=r=>r.station?r.station+'站':r.place||'未关联车站';
  const footprint=rows=>`<canvas class="rmap" width="680" height="460" aria-label="相遇车站分布示意"></canvas>
    <small>按关联车站坐标示意，未使用定位。${rows.filter(r=>!lensPoint09(r)).length} 次相遇缺少车站坐标。</small>`;
  function drawMap(rows){
   const cv=$('.rmap'),pts=rows.filter(lensPoint09);
   journalPlot08({traces:new Map(),dots:pts.map(lensPoint09)},cv,true);
   if(tab!==2)return;
   cv.onclick=e=>{
    const bounds=cv.getBoundingClientRect(),scale=Math.min(cv.width/68,cv.height/48);
    const x=(e.clientX-bounds.left)/bounds.width*cv.width,y=(e.clientY-bounds.top)/bounds.height*cv.height;
    const best=pts.map(r=>{const [a,b]=lensPoint09(r);return [Math.hypot(x-cv.width/2-(a-104)*scale,y-cv.height/2+(b-35.5)*scale*1.25),r.station];}).sort((a,b)=>a[0]-b[0])[0];
    if(best&&best[0]<34){station=best[1];render();}
   };
  }
  function summaries(rows){
   const groups=new Map();
   for(const r of rows){if(!groups.has(r.n))groups.set(r.n,[]);groups.get(r.n).push(r);}
   return [...groups.entries()].sort((a,b)=>b[1].at(-1).day.localeCompare(a[1].at(-1).day)).map(([n,list])=>{
    const last=list.at(-1),photo=list.flatMap(r=>r.pics).at(-1);
    return `<button class="ritem" data-show="${n}">${photo?.thumb?.startsWith('data:image/jpeg;base64,')?`<img loading="lazy" alt="" src="${esc(photo.thumb)}">`:''}<div>
      <b>${n}</b><small>${last.day} · ${esc(where(last))}</small><div class="rbadges">${badges(list.reduce((v,r)=>v|r.flags,0))}</div>
     </div><em>${list.length>1?'重逢 '+(list.length-1)+' 次':'初见'} ›</em></button>`;
   }).join('');
  }
  function wall(x){
   const totals=paint.map((p,i)=>events.filter(r=>r.paint===i).length),has=totals.filter(Boolean).length;
   box.innerHTML=`<div class="rselect">${['全部 '+paint.length,'已遇 '+has,'收藏 '+x.pins.length].map((t,i)=>`<button data-filter="${i}" aria-pressed="${paintFilter===i}">${t}</button>`).join('')}</div>
   <small>按公开资料手绘的主题示意，非原车照片。收藏不计为见过，车组换装后以实际观察为准。</small>
   ${paint.map((p,i)=>paintFilter===1&&!totals[i]||paintFilter===2&&!x.pins.includes(i)?'':`<div class="rposter">
     ${hero(p,p.name,p.series+'　/　'+(p.unit||p.model),p.desc)}
     <small>${link(p)}　已遇 ${totals[i]} 次</small>
     <div class="grid08"><button data-pin="${i}" aria-pressed="${x.pins.includes(i)}">${x.pins.includes(i)?'★ 已收藏':'☆ 收藏'}</button>
     <button data-see="${i}">${p.unit?'车组档案':'记录遇见'}</button></div>
    </div>`).join('')||'<p>暂时没有条目，切换到「全部」看看。</p>'}`;
   d.querySelectorAll('.rposter').forEach(r=>art(r.querySelector('canvas'),paint[+r.querySelector('[data-pin]').dataset.pin]));
   each('filter',v=>{paintFilter=+v;render();});
   each('pin',v=>{const y=state(),i=+v;y.pins=y.pins.includes(i)?y.pins.filter(a=>a!==i):[...y.pins,i];if(save(y))render();});
   each('see',v=>{const p=paint[+v];if(p.unit)change(p.unit);else edit(p.model+'-',null,change,+v);});
  }
  function detail(){
   const n=selected,rows=events.filter(r=>r.n===n),count=rows.length,info=trainset11.find(n),p=viewPaint(n,rows),first=rows[0],last=rows.at(-1);
   const known=info?.batch?esc(info.batch[2])+' · 批次资料':p.unit?'历史主题车组':'个人编号 · 本机未核实';
   const photos=rows.flatMap(r=>r.pics);
   const delta=count>1?(Date.parse(last.day)-Date.parse(first.day))/86400000:0;
   box.innerHTML=`<button class="rback" data-back>‹ 所有车组</button>
   ${hero(p,n,known,count?(count===1?'初见 · '+first.day+' '+esc(where(first)):'相遇 '+count+' 次　/　首末相隔 '+delta+' 天'):'未记录相遇')}
   <div class="grid08"><button class="primary" data-write>${count?'再遇见':'记录初见'}</button><button data-poster ${count?'':'disabled'}>纪念卡</button></div>
   ${p.name?`<details ${!count?'open':''}><summary>${p.name} · ${p.unit?'历史涂装':'系列参考'}</summary><p>${p.desc}</p><small>示意图不代表当前涂装。${link(p)}</small></details>`:'<small>仅提供通用列车插画，未关联真实车组或涂装资料。</small>'}
   <h3>相遇时间轴 · ${count}</h3>
   ${rows.map((r,i)=>`<article class="rtime">
     <small>${i===0?'首次遇见':'第 '+i+' 次重逢'}　/　${r.day}</small>
     <b>${esc(where(r))}</b>
     <div class="rbadges">${badges(r.flags)}${r.paint>=0?'<span>'+paint[r.paint].name+'</span>':''}</div>
     ${r.pics.length?'<div class="rphotos">'+r.pics.map(pic=>`<button data-pic="${photos.indexOf(pic)}">${pic.thumb?.startsWith('data:image/jpeg;base64,')?`<img src="${esc(pic.thumb)}" alt="摄影册 · 查看实拍">`:'查看实拍'}</button>`).join('')+'</div>':''}
     <button data-edit="${i}">${r.manual?'编辑记录':'补记相遇'}</button></article>`).join('')||'<p>核对车身侧面的整组编号后再记录。车次号和型号都不足以确认同一列车。</p>'}
   ${count?footprint(rows):''}
   <button class="wide" data-album>查看摄影册 · 已关联 ${photos.length} 幅</button>`;
   art($('canvas'),p);
   if(count)drawMap(rows);
   button('back',()=>change());
   button('poster',()=>preview(n,rows));
   button('write',()=>edit(n,null,change));
   each('pic',v=>lensView09(photos[+v],refresh));
   each('edit',v=>edit(n,rows[+v],change));
  }
  function home(x){
   const units=new Set(events.map(r=>r.n)),revisits=events.length-units.size,last=events.at(-1);
   const p=last?viewPaint(last.n,events.filter(r=>r.n===last.n)):paint[0];
   box.innerHTML=`${hero(p,last?last.n:'下一次，认出它',last?'最近相遇　/　'+last.day:'铁路收藏　/　车组编号',last?esc(where(last))+'　·　'+(p.name||'列车')+'示意':'看车身侧面的完整编号，记下与同一列车的每次相遇。')}
    <div class="rstats">${[[units.size,'列车组'],[events.length,'次相遇'],[revisits,'次重逢'],[events.reduce((n,r)=>n+r.pics.length,0),'张实拍']].map(([n,l])=>`<div><b>${n}</b>${l}</div>`).join('')}</div>
    <form class="rsearch"><input aria-label="完整动车组编号" autocomplete="off" placeholder="例如 CR400AF-2001" maxlength="26"><button>查编号</button></form>
    <p role="alert"></p><div class="grid08"><button class="primary" data-write>＋ 记录相遇</button><button data-album>关联摄影册</button></div>
    ${events.length?'<h3>最近遇见</h3>'+summaries(events):`<h3>认识两列特别的车</h3>${paint.slice(0,2).map(p=>`<button class="ritem" data-show="${p.unit}"><div><b>${p.name} · ${p.series}</b><small>${p.unit}</small></div><em>档案 ›</em></button>`).join('')}`}
    <small>摄影册填完整编号，或车型 + 四位编号，自动关联实拍。相同编号、日期与车站只算一次。不同编号不会按车次推测合并。仅保存在本机。</small>`;
   art($('canvas'),p);
   const input=$('.rsearch input');
   $('.rsearch').onsubmit=e=>{
    e.preventDefault();const n=unit(input.value);
    if(!n){$('[role=alert]').textContent='请填写完整动车组编号，如 CR400AF-2001。';return;}
    change(n);
   };
   button('write',()=>edit(unit(input.value),null,change));
  }
  function render(){
   const x=state();events=merge(x.events,photos);
   d.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.tab===tab)));
   if(tab===1)wall(x);
   else if(tab===2){
    const stations=[...new Set(events.map(r=>r.station).filter(Boolean))];
    if(!stations.includes(station))station='';
    const subset=events.filter(r=>!station||r.station===station);
    box.innerHTML=`<h3>${stations.length} 座车站 · ${events.length} 次相遇</h3>${footprint(subset)}
     <label>点亮点或选择车站<select aria-label="选择相遇车站"></select></label>
     ${summaries(subset)||'<p>在相遇记录或摄影册中填写车站，这里就会显示相遇地点。</p>'}`;
    drawMap(subset);const s=$('select');s.add(new Option('所有车站',''));for(const n of stations)s.add(new Option(n+'站',n));s.value=station;s.onchange=()=>{station=s.value;render();};
   }else if(selected)detail();else home(x);
   if(albumMissing)box.insertAdjacentHTML('beforeend','<small>未能读取摄影册，暂时只显示手工相遇记录。</small>');
   each('show',n=>change(n));
   button('album',()=>{
    if(document.querySelector('#lens09[open]')){closeRailDialog(d);return;}
    openLens09();document.querySelector('#lens09')?.addEventListener('close',refresh,{once:true});
   });
  }
  each('tab',v=>change('',+v));
  render();refresh();
  return d;
 }
 return {open,unit,albumUnit,merge,current};
})();
window.openReunion14=reunion14.open;

