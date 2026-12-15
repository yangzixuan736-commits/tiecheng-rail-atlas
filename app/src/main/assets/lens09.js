// The photo album uses its own IndexedDB. Only explicit collection volumes export photos.
// Thumbnails are separate so browsing a large album never decodes every original.
function lensDB09(action,row={}){
  return new Promise((resolve,reject)=>{
    const open=indexedDB.open('tc-photo09',1);
    open.onupgradeneeded=()=>{
      open.result.createObjectStore('index',{keyPath:'id',autoIncrement:true});
      open.result.createObjectStore('images');
    };
    open.onblocked=open.onerror=()=>reject(Error('storage'));
    open.onsuccess=()=>{
      const db=open.result;
      try{
        const tx=db.transaction(['index','images'],action==='list'||action==='read'?'readonly':'readwrite');
        const meta=tx.objectStore('index'),photos=tx.objectStore('images');
        let request;
        if(action==='list')request=meta.getAll();
        if(action==='read')request=photos.get(row.id);
        if(action==='delete'){meta.delete(row.id);photos.delete(row.id);}
        if(action==='save'){
          const {photo,...entry}=row;
          request=meta.put(entry);
          if(photo)request.onsuccess=()=>photos.put(photo,request.result);
        }
        tx.oncomplete=()=>resolve(request?.result);
        tx.onabort=()=>reject(Error('storage'));
      }finally{db.close();}
    };
  });
}
function lensStation09(name){
  return stationBook[stationIndex.get(officialName(name))];
}
function lensPoint09(row){
  const r=lensStation09(row.station);
  return r?.[3]&&r[4]?[r[3],r[4]]:null;
}
async function lensThumb09(data){
  const i=new Image();i.src=data;await i.decode();
  const c=document.createElement('canvas');c.width=260;c.height=Math.max(1,Math.min(420,Math.round(i.height*260/i.width)));
  const scale=Math.max(c.width/i.width,c.height/i.height);
  c.getContext('2d').drawImage(i,(c.width-i.width*scale)/2,(c.height-i.height*scale)/2,i.width*scale,i.height*scale);
  return c.toDataURL('image/jpeg',.75);
}
function lensDialog09(name,body,id){
  const d=toolDialog08(name,body,id);
  d.classList.add('lx09');
  return d;
}
function lensEdit09(row,done){
  const spot=row.spot,now=railCalendar().toISOString().slice(0,16);
  const d=lensDialog09(spot?'公共观景点':row.id?'编辑摄影记录':'制作摄影卡',`<form>
    ${spot?'<p class="help">仅收藏允许公众进入和拍照的地点。请在开放区域遵守现场规则，远离轨道和封闭设施。</p>':`
    <img class="lxShot" alt="待保存照片" src="${esc(row.photo||row.thumb)}">
    <label>车型<input name="model" value="${esc(row.model)}" placeholder="可待确认，如 CR400AF" maxlength="38"></label>
    <label>车组编号<input name="unit" value="${esc(row.unit)}" maxlength="30" placeholder="选填，如 2052"></label>
    <label>拍摄时间 · 北京时间<input name="taken" type="datetime-local" value="${esc(row.taken||now)}" max="${now}" required></label>
    <small>默认填入当前时间。导入往日照片时，请改为实际拍摄时间。</small>`}
    <label>附近铁路站<input name="station" value="${esc(row.station)}" placeholder="搜索车站，如上海虹桥" autocomplete="off" maxlength="32" ${spot?'required':''}></label>
    <div class="lxPick"></div>
    <label>${spot?'观景点名称':'拍摄地点'}<input name="place" value="${esc(row.place)}" maxlength="60" placeholder="例如南广场" ${spot?'required':''}></label>
    ${spot?'<label class="lxConsent"><input type="checkbox" required>我已核实地点公开且允许拍摄</label>':''}
    <p class="help">${spot?'只保存在本机。':'只将当前预览图的压缩副本和以上资料保存在本机。'}地图按车站坐标标记，未调用定位。清除应用数据将丢失记录。</p>
    <p role="alert"></p><button class="primary wide">确认保存到本机</button>
  </form>`,'lensEdit09');
  const f=d.querySelector('form'),station=f.elements.station,list=f.querySelector('.lxPick');
  station.oninput=()=>{
    list.replaceChildren();
    if(!station.value.trim())return;
    for(const i of findStations(station.value.trim()).slice(0,6)){
      const b=document.createElement('button');b.type='button';b.textContent=stationBook[i][0]+'站';
      b.onclick=()=>{station.value=stationBook[i][0];list.replaceChildren();};list.appendChild(b);
    }
  };
  f.onsubmit=async e=>{
    e.preventDefault();
    const text=k=>f.elements.namedItem(k)?.value.trim()||'',b=f.querySelector('.primary');
    const fail=s=>f.querySelector('[role=alert]').textContent=s;
    if(b.disabled)return;
    const meta={spot:!!spot,place:text('place'),station:officialName(text('station')),taken:text('taken')||now};
    if(text('station')&&!lensStation09(text('station')))return fail('未匹配到车站，请从候选中选择，或只填写拍摄地点。');
    if(spot&&(!meta.place||!lensPoint09(meta)))return fail('请填写地点并选择已收录坐标的车站。');
    if(!spot){
      meta.model=text('model').toUpperCase();meta.unit=text('unit').toUpperCase();
      if(!meta.place&&!meta.station)return fail('请填写拍摄地点或附近铁路站。');
    }
    if(row.id)meta.id=row.id;
    try{checkBackupPrivacy(meta);}catch{return fail('内容可能含有密钥，请先移除。');}
    b.disabled=true;
    try{
      if(row.photo){meta.thumb=await lensThumb09(row.photo);meta.photo=row.photo;}
      else if(row.thumb)meta.thumb=row.thumb;
      if(!d.open)return;
      await lensDB09('save',meta);
    }catch{b.disabled=false;return fail('未能写入本机，请检查离线存储权限和空间。');}
    closeRailDialog(d);done();
  };
}
// Only images the user added can be shared. Text fields are opt-in.
async function lensPoster09(r,photo,include){
  const pic=new Image();pic.src=photo;await pic.decode();
  const c=document.createElement('canvas');c.width=720;c.height=834;
  const g=c.getContext('2d');g.fillStyle='#071729';g.fillRect(0,0,720,834);
  g.fillStyle='#69eaff';g.font='bold 24px sans-serif';g.fillText('铁程   /   铁路摄影册',30,55);
  g.textAlign='right';g.fillText('No. '+String(r.id).padStart(4,'0'),690,55);
  g.fillStyle='#10253b';g.fillRect(24,84,672,510);
  const scale=Math.min(672/pic.width,510/pic.height);
  g.drawImage(pic,360-pic.width*scale/2,339-pic.height*scale/2,pic.width*scale,pic.height*scale);
  g.textAlign='left';g.fillStyle='#fff';g.font='bold 46px sans-serif';g.fillText(r.model||'列车印象',30,667,660);
  g.fillStyle='#b4d8ef';g.font='25px sans-serif';
  g.fillText(include?[r.taken.replace('T',' '),r.unit].filter(Boolean).join('   ·   '):'中国铁路   /   个人摄影收藏',30,727,660);
  g.fillText(include?lensPlace09(r):'沿途所见，定格此刻。',30,780,660);
  return c.toDataURL('image/png');
}
function lensPlace09(r){
  return [r.station&&r.station+'站',r.place].filter(Boolean).join(' · ');
}
async function lensView09(r,refresh){
  const d=lensDialog09(r.spot?'公共观景点':'摄影收藏卡',`
  <section class="lxHero"><small>${r.spot?'收藏地点':'我的摄影'}　/　No. ${String(r.id).padStart(4,'0')}</small>
  ${r.spot?'':'<img class="lxShot" alt="列车实拍">' }
  <h3>${esc(r.spot?r.place:r.model||'车型待确认')}</h3>
  <p>${esc(r.spot?r.station+'站附近':lensPlace09(r))}</p>
  <small>${esc(r.taken.replace('T',' '))}${r.unit?'　·　车组 '+esc(r.unit):''}</small></section>
  ${r.spot?'<p class="help">请在前往前重新核实开放情况和拍摄规定。</p>':`
  <label class="lxConsent"><input type="checkbox">在卡片上附时间、地点和车组编号</label>
  <button class="wide primary" disabled>预览分享卡</button><button class="wide" data-mark12 disabled>制作摄影水印</button>`}
  <div class="grid08"><button class="lxEdit">编辑</button><button class="lxRemove">删除</button></div>
  <div class="lxConfirm" hidden><p>将删除这条本机记录，无法撤销。</p><button class="wide">确认删除</button></div>
  <p role="alert"></p>`,'lensView09');
  const err=s=>d.querySelector('[role=alert]').textContent=s;
  d.querySelector('.lxEdit').onclick=()=>lensEdit09(r,()=>{closeRailDialog(d);refresh();});
  d.querySelector('.lxRemove').onclick=()=>{d.querySelector('.lxConfirm').hidden=false;};
  d.querySelector('.lxConfirm button').onclick=async()=>{
    try{await lensDB09('delete',r);closeRailDialog(d);refresh();}catch{err('删除失败，请稍后重试。');}
  };
  if(r.spot)return;
  try{
    const photo=await lensDB09('read',r);
    if(!d.open)return;
    if(!photo?.startsWith('data:image/jpeg;base64,'))throw Error('photo');
    d.querySelector('img').src=photo;
    const mark=d.querySelector('[data-mark12]');mark.disabled=false;mark.onclick=()=>watermark12(r,photo,d.querySelector('input').checked);
    const b=d.querySelector('.primary');b.disabled=false;
    b.onclick=async()=>{
      try{
        const pic=await lensPoster09(r,photo,d.querySelector('input').checked);
        if(!d.open)return;
        const preview=lensDialog09('预览分享卡',`<img class="lxShot" alt="分享卡片" src="${pic}"><p class="help">请确认照片与卡片上没有你不想公开的信息。</p><button class="wide primary">${window.RailAndroid?.shareCardImage?'打开系统分享':'下载图片'}</button>`,'lensShare09');
        preview.querySelector('.primary').onclick=()=>window.RailAndroid?.shareCardImage?RailAndroid.shareCardImage(pic):download08(pic,'铁程-摄影卡.png');
      }catch{err('无法生成图片，请重新打开记录。');}
    };
  }catch{err('照片未能读取，文字记录仍保留。');}
}
function openLens09(){
  const d=lensDialog09('铁路摄影册',`<button class="wide" onclick="openGallery13()">摄影作品馆与年鉴 ›</button><div class="lxPanel" aria-live="polite">正在读取本机记录…</div>`,'lens09');
  const box=d.querySelector('.lxPanel');
  let page=0,rows=[];
  const refresh=async()=>{
    try{rows=(await lensDB09('list')).sort((a,b)=>b.taken.localeCompare(a.taken)||b.id-a.id);}
    catch{box.textContent='本机离线存储不可用。请检查存储权限并使用普通浏览模式。';return;}
    if(d.open)render();
  };
  function render(){
    const shots=rows.filter(r=>!r.spot),spots=rows.filter(r=>r.spot);
    const seen=new Set([...collection08(),...shots.map(r=>r.model)].filter(Boolean)),ridden=journalFacts08().models;
    const displayed=page===0?shots:page===1?rows.filter(lensPoint09):spots;
    const group=(title,values)=>`<h3>${title} · ${values.size}</h3><p>${[...values].map(esc).join('、')||'暂无记录'}</p>`;
    box.innerHTML=`<section class="lxHero"><small>RAIL PHOTOGRAPHY</small>
    <div class="lxStats"><div><b>${shots.length}</b>张实拍</div><div><b>${seen.size}</b>种见过</div><div><b>${ridden.size}</b>种坐过</div></div>
    <button class="wide primary lxAdd">＋ 拍照或选图</button></section>
    <div class="lxTabs">${['相册','地图','观景点','车型'].map((s,i)=>`<button aria-pressed="${page===i}">${s}</button>`).join('')}</div>
    ${page===1?`<canvas width="680" height="460" aria-label="我的摄影地点与收藏点"></canvas><p class="help">按附近车站位置示意。${rows.length-displayed.length} 条缺少坐标，未标注。</p>`:''}
    ${page===2?'<button class="wide lxSpot">＋ 收藏公共观景点</button>':''}
    ${page===3?`<p class="help">见过来自识车收藏和已标注实拍。坐过只统计乘车足迹中确认的车型。</p>${group('见过',seen)}${group('坐过',ridden)}<button class="wide lxModels">管理识车收藏</button>`:
    `<div class="lxGallery">${displayed.map(r=>`<button>${r.thumb?`<img alt="" loading="lazy" src="${esc(r.thumb)}">`:''}<b>${esc(r.spot?'观景点 · '+r.place:r.model||'待确认')}</b><small>${esc(r.spot?r.station+'站附近':lensPlace09(r))}</small></button>`).join('')}</div>
    ${displayed.length?'':`<p class="help">${['还没有照片。选图后可以直接保存，也可以先让 Kimi 辅助识别。','暂无可标注记录，请在拍摄记录中选择附近铁路站。','收藏自己核实过的公共观景点，拍摄前再确认现场规定。'][page]}</p>`}`}
    <p class="help">记录仅在本机，不随行程备份。清除应用数据前请单独保存照片。</p>`;
    box.querySelector('.lxAdd').onclick=()=>openVision08('train');
    box.querySelectorAll('.lxTabs button').forEach((b,i)=>b.onclick=()=>{page=i;render();});
    box.querySelectorAll('.lxGallery button').forEach((b,i)=>b.onclick=()=>lensView09(displayed[i],refresh));
    if(page===1)journalPlot08({traces:new Map(),dots:displayed.map(lensPoint09)},box.querySelector('canvas'),true);
    if(page===2)box.querySelector('.lxSpot').onclick=()=>lensEdit09({spot:true},refresh);
    if(page===3)box.querySelector('.lxModels').onclick=()=>{
      showCollection08();d.addEventListener('focusin',()=>{if(page===3)refresh();},{once:true});
    };
  }
  d.addEventListener('lenschange',()=>{page=0;refresh();});
  refresh();
}

// All rounds, including the Beijing-calendar daily challenge, run offline.
const quizTopics09=['每日一题','猜车型','猜车站','猜线路','车型拼图','站序挑战'];
const quizLines09=[
 ['京沪高铁','北京南','济南西','徐州东','南京南','上海虹桥'],
 ['京广高铁','北京西','石家庄','武汉','长沙南','广州南'],
 ['京沪铁路','北京','天津西','徐州','南京','上海'],
 ['京津城际铁路','北京南','亦庄','武清','天津'],
 ['沪昆高铁','上海虹桥','杭州东','南昌西','长沙南','昆明南'],
 ['哈大高铁','哈尔滨西','长春西','沈阳北','大连北'],
 ['京张高铁','北京北','清河','八达岭长城','张家口'],
 ['西成高铁','西安北','汉中','广元','成都东'],
 ['成渝高铁','成都东','资阳北','内江北','沙坪坝'],
 ['青藏铁路','西宁','格尔木','那曲','拉萨']
];
const quizDaily09=[
 ['中国高速铁路通常采用的标准轨距是多少？','1,435 毫米','1,000 毫米','1,520 毫米','标准轨距是两股钢轨头部内侧的规定间距。'],
 ['京沪高铁上跨越长江的铁路大桥是哪一座？','南京大胜关长江大桥','武汉长江大桥','芜湖长江大桥','大胜关长江大桥位于南京，是京沪高铁过江通道。'],
 ['青藏铁路通过哪座著名山口？','唐古拉山口','山海关','剑门关','唐古拉站所在区域海拔超过 5,000 米。'],
 ['复兴号 CR400AF 常见的外观特征是什么？','红色腰线','绿色车体','蒸汽烟囱','银灰车体搭配红色腰线是它的经典涂装。'],
 ['蒸汽机车的主要动力来自什么？','高压蒸汽','柴油机','受电弓取电','蒸汽推动活塞，经连杆带动车轮。'],
 ['京沪高速铁路于哪一年开通运营？','2011 年','2008 年','2017 年','京沪高铁于 2011 年 6 月 30 日开通运营。'],
 ['动车组常见二等座中哪组靠窗？','A 和 F','C 和 D','B 和 C','常见 3+2 排列为 ABC、DF，A 和 F 靠窗。'],
 ['首条设计时速 350 公里的中国高速铁路是哪条？','京津城际铁路','京沪高铁','西成高铁','京津城际铁路于 2008 年开通运营。'],
 ['列车通过受电弓从哪里获取电能？','接触网','轨枕','道砟','受电弓与上方接触导线滑动接触。'],
 ['中国铁路旅客列车车次中，G 通常指什么？','高速动车组列车','城际动车组列车','快速旅客列车','旅客列车车次字母通常对应列车种类。'],
 ['谁主持修建了老京张铁路？','詹天佑','茅以升','竺可桢','詹天佑主持修建的京张铁路于 1909 年建成。'],
 ['25B 通常指哪类车辆？','铁路客车','内燃机车','蒸汽机车','机车承担牵引任务，客车主要承担载客任务。']
];
function quizMix09(items){
  const a=items.slice();
  for(let i=a.length-1;i>0;i--){
    const k=Math.floor(Math.random()*(i+1));
    [a[i],a[k]]=[a[k],a[i]];
  }
  return a;
}
function quizPool09(mode,day){
  if(mode===0){
    const index=Date.parse(day)/86400000;
    // Rotate written questions with the larger sets of annotated local photos.
    const type=[0,1,0,2,3][index%5];
    const pool=type?quizPool09(type,day):quizDaily09.map((row,i)=>({kind:0,id:i,title:row[0],answer:row[1],others:row.slice(2,4),text:row[4]}));
    return [pool[Math.floor(index/5)%pool.length]];
  }
  if(mode===3||mode===5)return quizLines09.map(([name,...stops],i)=>({
    kind:mode,id:i,title:mode===3?'根据沿线车站判断线路':name+' · 从 '+stops[0]+' 到 '+stops.at(-1),answer:name,
    others:quizLines09.map(r=>r[0]).filter(n=>n!==name),stops,text:'选取代表站点，站序不代表特定车次的停靠方案。'
  }));
  const station=mode===2;
  const data=station?window.STATION_PHOTOS:photos;
  const keys=Object.keys(data).filter(k=>{
    const p=data[k];
    if(!p.img)return false;
    if(station)return !/候车|大厅|改建前/.test(p.caption);
    if(mode===4)return p.license==='CC0';
    return k!=='CR300AF'; // The reference shows the business cars.
  });
  return keys.map(k=>{
    const p=data[k];
    const label=n=>station?n+'站':n;
    return {kind:mode,id:k,answer:label(k),pic:p.img,others:keys.filter(n=>k!==n).map(label),
      title:station?'根据站房认车站':mode===4?'点选两格交换位置，还原列车照片':'看实拍，猜图中列车系列',
      text:station?p.caption:p.file,author:station?p.credit:p.author,
      license:station?'许可':p.license,
      licenseURL:station?p.licenseUrl:p.licUrl||(p.license==='CC0'?'https://creativecommons.org/publicdomain/zero/1.0/':''),
      url:station?p.url:p.page};
  });
}
const quizKey09='tc-rail-quiz09';
function quizStats09(){
  let old={};
  try{old=JSON.parse(localStorage.getItem(quizKey09)||'{}')||{};}catch{}
  const valid=x=>Number.isSafeInteger(x)&&x>=0?x:0;
  const day=offsetDate(0);
  return {day,days:valid(old.days),xp:valid(old.xp),won:Array.isArray(old.won)&&old.day===day?old.won.filter(x=>typeof x==='string'):[],
    modes:Array.from({length:6},(_,i)=>valid(old.modes?.[i]))};
}
function quizScore09(round,q,day){
  const stats=quizStats09(),id=round===0?'daily':round+'-'+q.id;
  if(day!==stats.day)return '日期已更新，请重新进入挑战。';
  if(stats.won.includes(id))return '今天此题已获积分，可继续练习。';
  const points=round===0?20:10;
  stats.won.push(id);stats.xp+=points;stats.modes[round]++;
  if(!round)stats.days++;
  try{localStorage.setItem(quizKey09,JSON.stringify(stats));}
  catch{return '未能写入本机进度，请检查可用空间。';}
  return '获得 '+points+' 积分';
}
function openQuiz09(){
  const d=lensDialog09('铁路知识挑战','<div class="lxPanel"></div>','railQuiz09');
  const box=d.querySelector('.lxPanel'),q1=s=>box.querySelector(s);
  let mode,day,deck=[],pointer=0;
  function menu(){
    const s=quizStats09(),lv=Math.floor(s.xp/100)+1;
    const icons=['date','fleet','station','globe','camera','door'];
    const desc=[s.won.includes('daily')?'今天已完成':'今天可得 20 分','认车头与涂装','认各地站房','读沿线站点','拼回实拍照片','排出沿线顺序'];
    box.innerHTML=`<section class="lxHero"><small>RAIL QUIZ　/　${esc(s.day)}</small>
      <div class="lxLevel"><b>Lv. ${lv}</b><span>${s.xp} 积分</span></div>
      <progress max="100" value="${s.xp%100}" aria-label="升级进度"></progress><small>再得 ${100-s.xp%100} 分升级</small>
    </section>
    <div class="lxMenu">${quizTopics09.map((t,i)=>`<button>${railIcon(icons[i])}<b>${t}</b><small>${desc[i]}</small></button>`).join('')}</div>
    <h3>我的徽章</h3><div class="lxBadges">${[['七日打卡',s.days,7],['识车高手',s.modes[1],10],['站房达人',s.modes[2],20],['线路专家',s.modes[3]+s.modes[5],10],['拼图大师',s.modes[4],5]].map(([label,count,limit])=>`<span class="${count>=limit?'won':''}">${count>=limit?'✓ ':''}${label}　${Math.min(count,limit)}/${limit}</span>`).join('')}</div>
    <p class="help">每日一题按北京时间更新，答对得 20 分。其他题目每道每天首次完成得 10 分，进度只存本机。</p>`;
    d.scrollTop=0;
    box.querySelectorAll('.lxMenu button').forEach((b,i)=>b.onclick=()=>{
      mode=i;day=offsetDate(0);deck=quizMix09(quizPool09(i,day));pointer=0;show();
    });
  }
  function show(){
    const q=deck[pointer];let done=false;
    const answers=quizMix09([q.answer,...quizMix09(q.others).slice(0,2)]);
    box.innerHTML=`<div class="lxLevel"><button class="lxBack">‹ 题库</button><b>${quizTopics09[mode]}　${pointer+1}/${deck.length}</b></div>
    <h3>${esc(q.title)}</h3>
    ${q.kind===3?`<div class="lxRail">${q.stops.map(s=>'<span>'+esc(s)+'</span>').join('')}</div>`:''}
    ${q.pic?`${q.kind===4?'<div class="lxPuzzle"></div>':'<img class="lxShot" alt="待辨认的铁路照片" src="'+esc(q.pic)+'">'}
      <div class="lxCredit">${esc(q.author)} · ${sourceLink(q.licenseURL,q.license)||esc(q.license)} · ${sourceLink(q.url,'原图')}</div>`:''}
    <div class="lxArea"></div><div class="lxResult" role="status"></div>
    <button class="lxNext wide">${mode?'跳过':'返回题库'}</button>`;
    d.scrollTop=0;
    q1('.lxBack').onclick=menu;
    const next=q1('.lxNext'),area=q1('.lxArea'),status=q1('.lxResult');
    next.onclick=()=>{if(++pointer<deck.length)show();else menu();};
    function finish(success){
      if(done)return;
      done=true;
      box.querySelectorAll('.lxArea button,.lxPuzzle button').forEach(b=>b.disabled=true);
      if(q.kind===4){
        q1('.lxPuzzle').replaceWith(Object.assign(new Image(),{src:q.pic,className:'lxShot',alt:q.answer}));
      }
      status.innerHTML=`<strong>${success?'答对了':'正确答案'} · ${esc(q.kind===5?q.stops.join(' → '):q.answer)}</strong>
      ${success?'<div>'+esc(quizScore09(mode,q,day))+'</div>':''}<small>${esc(q.text)}</small>`;
      next.classList.add('primary');next.textContent=pointer+1<deck.length?'下一题':'返回题库';
      next.scrollIntoView({block:'nearest'});
    }
    if(q.kind===4){
      const board=q1('.lxPuzzle'),ids=[0,1,2,3,4,5],pieces=quizMix09(ids);
      if(pieces.every((n,i)=>n===i))pieces.reverse();
      let chosen=-1,moves=0;
      const pic=new Image();pic.onload=()=>board.style.aspectRatio=pic.width+'/'+pic.height;pic.src=q.pic;
      const nodes=ids.map(i=>{
        const btn=document.createElement('button');board.appendChild(btn);
        btn.setAttribute('aria-label','第 '+(i+1)+' 格');
        btn.style.backgroundImage='url("'+q.pic+'")';
        btn.onclick=()=>{
          if(chosen===-1)chosen=i;
          else{
            if(i!==chosen){
              [pieces[i],pieces[chosen]]=[pieces[chosen],pieces[i]];moves++;
            }
            chosen=-1;
          }
          draw();
          if(pieces.every((n,j)=>n===j))finish(true);
        };
        return btn;
      });
      function draw(){
        nodes.forEach((b,i)=>{
          b.style.backgroundPosition=pieces[i]%3*50+'% '+Math.floor(pieces[i]/3)*100+'%';
          b.setAttribute('aria-pressed',String(chosen===i));
        });
        status.textContent='已交换 '+moves+' 次'+(chosen>=0?' · 请再选一格':'');
      }
      draw();
    }else if(q.kind===5){
      const chosen=[],items=quizMix09(q.stops);
      area.innerHTML='<p>按行车方向依次点击车站。</p><div class="lxPick">'+items.map(n=>'<button>'+esc(n)+'</button>').join('')+'</div><button class="wide">重新排列</button>';
      area.querySelectorAll('.lxPick button').forEach((b,i)=>b.onclick=()=>{
        b.disabled=true;chosen.push(items[i]);status.textContent=chosen.join(' → ');
        if(chosen.length===items.length)finish(chosen.every((n,j)=>q.stops[j]===n));
      });
      area.querySelector('.wide').onclick=()=>{
        chosen.length=0;area.querySelectorAll('button').forEach(b=>b.disabled=false);status.textContent='';
      };
    }else{
      area.innerHTML=answers.map(n=>'<button class="wide">'+esc(n)+'</button>').join('');
      area.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
        b.setAttribute('aria-pressed','true');finish(answers[i]===q.answer);
      });
    }
  }
  menu();
}

