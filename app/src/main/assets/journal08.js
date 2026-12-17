// City names are mapped to their province-level region; through stops are never counted.
const journalRegions08=new Map();
for(const row of [
'北京 北京','天津 天津','上海 上海','重庆 重庆 万州 丰都 云阳 南川 合川 垫江 奉节 巫山 彭水 武隆 江津 永川 涪陵 潼南 石柱 石柱县 秀山 荣昌 酉阳 长寿 梁平 大足 黔江 璧山 綦江',
'河北 石家庄 唐山 邯郸 邢台 保定 承德 沧州 廊坊 衡水 深州 秦皇岛 张家口',
'山西 大同 太原 临汾 晋中 吕梁 忻州 晋城 运城 长治 阳泉 朔州',
'内蒙古 呼和浩特 阿拉善 锡林郭勒 鄂尔多斯 包头 呼伦贝尔 乌海 乌兰察布 巴彦淖尔 通辽 赤峰 兴安 二连浩特',
'辽宁 沈阳 大连 锦州 辽阳 本溪 葫芦岛 抚顺 营口 朝阳 阜新 鞍山 盘锦 丹东 铁岭',
'吉林 吉林 长春 延边 松原 四平 通化 白城 白山 辽源',
'黑龙江 哈尔滨 牡丹江 佳木斯 黑河 双鸭山 七台河 大庆 伊春 加格达奇 桦南 马桥河 鹤岗 鸡西 齐齐哈尔 绥化 林口',
'江苏 南京 苏州 常州 泰州 镇江 扬州 徐州 无锡 南通 连云港 淮安 宿迁 盐城 仪征',
'浙江 杭州 宁波 温州 湖州 嘉兴 台州 绍兴 金华 丽水 衢州 建德 温岭 玉环',
'安徽 合肥 滁州 宿州 芜湖 安庆 亳州 黄山 淮北 淮南 池州 蚌埠 宣城 六安 铜陵 马鞍山 阜阳 凤阳',
'福建 厦门 三明 莆田 泉州 宁德 南平 漳州 龙岩 福州 上杭 安溪 建宁 来舟 沙县 长汀 麦园',
'江西 南昌 九江 萍乡 赣州 景德镇 上饶 新余 吉安 抚州 鹰潭 宜春 崇仁 资溪 于都 芦溪 临川 江边村',
'山东 青岛 济南 威海 临沂 烟台 日照 枣庄 泰安 莱芜 济宁 德州 东营 滨州 潍坊 淄博 聊城 菏泽',
'河南 郑州 开封 安阳 洛阳 商丘 济源 许昌 漯河 三门峡 新乡 鹤壁 焦作 濮阳 驻马店 南阳 平顶山 信阳 周口',
'湖北 武汉 京山 鄂州 随州 襄阳 荆门 黄冈 黄石 十堰 咸宁 宜昌 孝感 恩施 神农架 潜江 天门 仙桃 蕲春 荆州 武穴 浠水 汉川 当阳 宜城 钟祥',
'湖南 长沙 岳阳 湘潭 株洲 益阳 张家界 邵阳 吉首 郴州 怀化 邵东 衡阳 永州 娄底 常德',
'广东 广州 东莞 云浮 佛山 清远 韶关 中山 揭阳 深圳 梅州 肇庆 珠海 惠州 汕头 汕尾 江门 阳江 潮州 河源 湛江 茂名',
'广西 南宁 桂林 柳州 贺州 百色 贵港 钦州 崇左 河池 玉林 北海 防城港 梧州 来宾',
'海南 海口 三亚 琼海 儋州 东方 文昌 乐东 临高 昌江 陵水 澄迈 万宁',
'四川 成都 绵阳 乐山 眉山 达州 凉山 雅安 资阳 内江 自贡 广元 广安 西昌 攀枝花 宜宾 泸州 南充 巴中 遂宁 德阳 阿坝藏族羌族自治州',
'贵州 贵阳 毕节 六盘水 都匀 铜仁 兴义 安顺 凯里 遵义',
'云南 昆明 保山 元江 曲靖 玉溪 个旧 文山 昭通 楚雄 普洱 景洪 丽江 大理 永平 南涧 漾濞 宁洱 峨山 勐腊 蒙自 墨江 香格里拉 临沧',
'西藏 拉萨 山南 那曲 日喀则 林芝 贡嘎 米林 朗县 加查 岗嘎 扎囊 桑日',
'陕西 西安 咸阳 宝鸡 渭南 汉中 榆林 铜川 华阴 蒲城 延安 安康 商洛 富平',
'甘肃 兰州 张掖 酒泉 庆阳 天水 武威 白银 金昌 玉门 陇南 嘉峪关 定西 平凉',
'青海 西宁 海东 格尔木 海西州 海北州 德令哈 茫崖',
'宁夏 银川 石嘴山 灵武 吴忠 中卫 固原 青铜峡',
'新疆 乌鲁木齐 哈密 伊犁 伊宁 和田 阿克苏 克拉玛依 阿勒泰 喀什 巴音郭楞蒙古自治州 吐鲁番 库尔勒 塔城 博乐 铁门关 石河子 昌吉 阿图什',
'香港 香港','澳门 澳门','台湾 台北 桃园 新北 台中 高雄']){
 const [region,...cities]=row.split(' ');for(const city of cities)journalRegions08.set(city,region);
}
function trackKm08(pts){
 let km=0;
 for(let i=1;i<pts.length;i++){
   const [x,y]=pts[i-1],[a,b]=pts[i];
   km+=111.195*Math.hypot((x-a)*Math.cos((y+b)*Math.PI/360),y-b);
 }
 return km;
}
function journalFacts08(year='',rows=record){
 const stats={rides:0,km:0,measured:0,userKm:0,withKm:0,withModel:0,minutes:0,timed:0,models:new Set(),places:new Set(),cities:new Set(),regions:new Set(),dots:[],traces:new Map(),segments:{jinghu:new Set(),jingguang:new Set()},year};
for(const t of confirmedRides09(rows,year)){
const f=t.footprint,a=stationName(f.from),b=stationName(f.to);
   stats.rides++;
   for(const key of [a,b]){
     if(stats.places.has(key))continue;
     stats.places.add(key);
     const station=stationBook[stationIndex.get(key)];
const lookup=typeof national10==='object'?national10:null;
const point=station?.[3]&&station[4]?station.slice(3,5):lookup?.points?.[key];
if(point)stats.dots.push(point);
const city=station?.[1]||lookup?.cities?.[key]||(point&&journalRegions08.has(key)?key:'');
if(city)stats.cities.add(city);
const region=journalRegions08.get(city);
if(region)stats.regions.add(region);
}
const model=confirmedModel09(f.model);
if(model){stats.models.add(model);stats.withModel++;}
   const line=f.line==='jinghu'?footprintTrack:f.line==='jingguang'?jingguangTrack08:null;
   let distance=0;
   if(line){
     const x=line.names.indexOf(a),y=line.names.indexOf(b);
     if(x>=0&&y>=0){
       const id=f.line+':'+Math.min(x,y)+'-'+Math.max(x,y);
       for(let i=Math.min(x,y);i<Math.max(x,y);i++)stats.segments[f.line].add(i);
       if(!stats.traces.has(id)){
         const points=storedTrack(t);
         stats.traces.set(id,{points,km:trackKm08(points)});
       }
       distance=stats.traces.get(id).km;
     }
   }
   if(f.km>0){stats.withKm++;stats.userKm+=f.km;}
   else if(distance>0){stats.withKm++;stats.measured+=distance;}
   if(a===stationName(t.from)&&b===stationName(t.to)){
     const card=daybookDefaults(t),start=connectionMinute(t.day,card.dep),end=connectionMinute(card.arrDay,card.arr);
     if(start!==null&&end!==null&&end>start){stats.timed++;stats.minutes+=end-start;}
   }
 }
 stats.km=stats.userKm+stats.measured;
 return stats;
}
function journalTime08(s){return s.timed?Math.floor(s.minutes/60)+' 小时 '+s.minutes%60+' 分':'待补时刻';}
function journalNum08(x){return x.toLocaleString('zh-CN',{maximumFractionDigits:1});}
function journalPlot08(s,canvas,full){
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 ctx.clearRect(0,0,W,H);
 ctx.save();
 ctx.lineCap='round';ctx.lineJoin='round';
 const scale=Math.min(W/68,H/48),project=([x,y])=>[W/2+(x-104)*scale,H/2-(y-35.5)*scale*1.25];
 const trace=(points,limit=0)=>{
   let last;
   for(const point of points){
     const [x,y]=project(point);
     if(last&&Math.hypot(last[0]-x,last[1]-y)<limit)continue;
     if(!last)ctx.moveTo(x,y);else ctx.lineTo(x,y);
     last=[x,y];
   }
 };
 ctx.beginPath();
 for(const ring of network.borders){trace(ring,1.2);ctx.closePath();}
 ctx.fillStyle='#123e5e';ctx.fill('evenodd');ctx.lineWidth=full?1.4:1;ctx.strokeStyle='#225a82';ctx.stroke();
 ctx.beginPath();
 for(const {points} of s.traces.values())trace(points);
 ctx.shadowColor='#36e3ff';ctx.shadowBlur=10;ctx.lineWidth=full?4:3;ctx.strokeStyle='#59f4ff';ctx.stroke();
 for(const p of s.dots){
   const [x,y]=project(p);
   ctx.shadowColor='#ffc675';ctx.fillStyle='#ffd589';ctx.beginPath();ctx.arc(x,y,full?5:3,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}
function journalGlance(){
 const s=journalFacts08();
 const canvas=document.createElement('canvas');canvas.width=236;canvas.height=168;
 journalPlot08(s,canvas,false);
 return `<button class="jGlance" onclick="openJournal08('all')"><span><b>我的铁路足迹 ›</b>
 <strong>${s.withKm?journalNum08(s.km)+' <small>km · 参考</small>':s.rides+' <small>段乘车</small>'}</strong>
 <small>${s.rides?s.cities.size+' 城市 · '+(s.withModel?s.models.size+' 车型':'车型未知')+' · '+s.places.size+' 车站':'登记实际乘车，点亮足迹'}</small></span>
 <img alt="我的铁路足迹示意" src="${canvas.toDataURL()}"></button>`;
}
function journalTools(){
 return `<section class="jTools"><button onclick="openJournal08('all')">足迹与成就</button><button onclick="openJournal08('year')">年度报告</button><button onclick="openExpenses08()">出行账本</button></section>`;
}
function expenseButton(t){
 return `<button class="jExpenseBtn" onclick="openExpenses08(${Number(t.id)})">＋ 记录费用</button>`;
}
function journalPoster08(s,map){
 const canvas=document.createElement('canvas');canvas.width=720;canvas.height=1060;
 const ctx=canvas.getContext('2d'),bg=ctx.createLinearGradient(0,0,480,1060);
 bg.addColorStop(0,'#073f62');bg.addColorStop(.46,'#081c39');bg.addColorStop(1,'#060f22');
 ctx.fillStyle=bg;ctx.fillRect(0,0,720,1060);
 const text=(x,y,value,size,tint='#e8f8ff',weight=650,width=620)=>{
   ctx.fillStyle=tint;ctx.font=weight+' '+size+'px sans-serif';ctx.fillText(value,x,y,width);
 };
 const aqua='#5fe9ff',soft='#acc8e6';
 text(50,76,'铁程     /     RAIL   JOURNAL',23,aqua);
 text(50,162,s.year?s.year+'  铁路旅行报告':'我的铁路足迹',58);
 text(50,216,s.rides+' 段乘车   ·   '+s.cities.size+' 座城市   ·   '+s.places.size+' 座车站',29,soft);
 if(map){
  const chart=document.createElement('canvas');chart.width=640;chart.height=440;journalPlot08(s,chart,true);
  ctx.drawImage(chart,40,232);
  text(50,695,'已记录车站与可定位区段   ·   示意图',19,soft);
 }else{
  const path=new Path2D('M-12 568 C130 560 164 337 306 358 S482 541 746 307');
  ctx.save();ctx.strokeStyle=aqua;ctx.lineWidth=6;ctx.shadowColor='#04d5fa';ctx.shadowBlur=18;ctx.stroke(path);ctx.restore();
  for(const [x,y] of [[42,554],[300,357],[647,382]]){ctx.fillStyle='#ffcf7e';ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.fill();}
  text(50,646,s.withModel?s.models.size+' 种已知乘坐车型':'车型未知',36);
 }
 text(50,787,s.withKm?journalNum08(s.km)+' km':'里程未知',62,aqua,760);
 text(50,832,'参考里程   ·   '+s.withKm+' 段有记录   ·   手填或按轨迹估算',23,soft);
 text(50,910,s.timed?'乘车时长约 '+journalTime08(s)+'   ·   '+s.timed+' 段有时刻':'期待下一次出发',31);
 ctx.fillStyle='#275276';ctx.fillRect(50,961,620,2);
 text(50,1013,'铁程   ·   杨子木',22,aqua);
 text(380,1013,map?'轨迹 © OpenStreetMap 贡献者':'中国铁路图鉴',17,soft,500,290);
 return canvas.toDataURL('image/png');
}
function openJournal08(mode){
 const d=railDialog('journal08'),today=offsetDate(0),year=today.slice(0,4);
 d.setAttribute('aria-label','铁路足迹与年度报告');
 const years=[...new Set([year,...confirmedRides09().map(t=>t.day.slice(0,4))])].sort().reverse();
 d.innerHTML=`<div class="row"><h2>铁路足迹</h2><button onclick="closeRailDialog(this.closest('dialog'))">关闭</button></div>
 <select aria-label="报告年份"><option value="">全部年份</option>${years.map(y=>'<option value="'+esc(y)+'">'+esc(y)+' 年度报告</option>').join('')}</select><div class="jBody"></div>`;
 const selector=d.querySelector('select'),body=d.querySelector('.jBody');
 if(mode==='year')selector.value=years.find(y=>confirmedRides09(record,y).length)||year;
 const paint=()=>{
   const s=journalFacts08(selector.value);
   const metric=(n,label)=>`<div><strong>${n}</strong><span>${label}</span></div>`;
   const badges=[['初次出发',s.rides,1],['五城漫游',s.cities.size,5],['车型收藏家',s.models.size,3],['京沪全线',s.segments.jinghu.size,footprintTrack.names.length-1],['京广全线',s.segments.jingguang.size,jingguangTrack08.names.length-1]];
   const gallery=typeof window.modelCollection08==='function'?window.modelCollection08():[];
   body.innerHTML=`<div class="jCover"><small>${s.year||'累计'} · 参考里程</small><strong>${s.withKm?journalNum08(s.km)+' km':s.rides?'里程未知':'还没有足迹'}</strong>
     <canvas width="640" height="450" aria-label="已登记的铁路足迹示意"></canvas>
     <div>${s.rides?'橙点为上下车站，亮线为已收录轨迹。':'在乘车卡中登记实际乘坐区段，点亮足迹。'}</div></div>
     <div class="jMetrics">${metric(s.rides,'乘车段')+metric(s.regions.size,'省级地区')+metric(s.cities.size,'城市')+metric(s.places.size,'上下车站')+metric(s.rides&&!s.withModel?'未知':s.models.size,'已乘车型')+metric(s.timed?journalNum08(s.minutes/60):'—','乘车小时')}</div>
     <p class="jNote">手填 ${journalNum08(s.userKm)} km，轨迹估算 ${journalNum08(s.measured)} km。${s.rides-s.withKm} 段里程未知，${s.rides-s.withModel} 段车型未知。${s.timed} 段按相符的上下车站和到发时刻统计时长。城市、地区及地图只计可匹配资料。</p>
     <h3>成就进度</h3><div class="jBadges">${badges.map(([label,n,limit])=>`<div class="${n>=limit?'earned':''}"><b>${label}</b><span>${n>=limit?'✓ 已解锁':n+' / '+limit}</span></div>`).join('')}</div>
     <p class="jNote">全线成就按用户确认的相邻站区段累计，重复乘坐不重复解锁。</p>
     ${[['到访地区',s.regions],['到访城市',s.cities],['车站记录',s.places],['坐过的车型',s.models],['识车收藏 · 全部年份',new Set(gallery)]].map(([title,set])=>set.size?`<details><summary>${title} · ${set.size}</summary><p>${esc([...set].join('、'))}</p></details>`:'').join('')}
     <div class="grid08"><button onclick="openReplay14()">年度回放</button><button onclick="explore18.sign()">站名明信片</button><button onclick="explore18.memoir()">旅行纪念卡</button><button onclick="passport11.open()">电子护照</button></div>
<button class="primary wide" id="jPreview" ${s.rides?'':'disabled'}>生成分享海报</button>
     <section id="jShare" hidden><label><input type="checkbox"> 在海报显示足迹地图及车站位置</label>
     <img alt="铁路旅行分享海报"><p class="jNote">不包含车厢、座位、费用和具体车次。分享前请确认预览。</p>
     <button class="primary wide">保存或分享 PNG</button></section>`;
   journalPlot08(s,body.querySelector('canvas'),true);
   const preview=body.querySelector('#jPreview'),area=body.querySelector('#jShare'),show=area.querySelector('input'),img=area.querySelector('img');
   show.onchange=()=>{img.src=journalPoster08(s,show.checked);};
   preview.onclick=()=>{preview.hidden=true;area.hidden=false;img.onload=()=>area.scrollIntoView({block:'start'});show.onchange();};
   area.querySelector('button').onclick=()=>publicPreview09(img.src,'铁路旅行报告'+(show.checked?'（含车站位置）':''));
 };
 selector.onchange=paint;paint();showRailDialog(d);
}

// Separate local cash book. Amounts are integer fen. Only numeric IDs link to
// cards, so deleting or rebooking a trip never silently changes an old receipt.
const expenseKey08='tc-expenses-v1',expenseNames08=['车票','地铁','公交','其他'];
function expenseFen08(raw){
 const value=raw.trim();
 if(!/^\d{1,7}(\.\d{1,2})?$/.test(value))return 0;
 const [a,b='']=value.split('.');
 return Number(a)*100+Number(b.padEnd(2,'0'));
}
function expenseRows08(raw){
 if(raw===null)return [];
 if(raw.length>1500000)throw Error('账本过大');
 const data=JSON.parse(raw),ids=new Set();
 if(data?.format!==expenseKey08||!Array.isArray(data.entries)||data.entries.length>10000)throw Error('账本文件格式异常');
 return data.entries.map(row=>{
   const {id,day,fen,type,tripId}=row;
   if(![id,fen].every(n=>Number.isSafeInteger(n)&&n>0)||ids.has(id)||fen>999999999||
      !(tripId===null||Number.isSafeInteger(tripId)&&tripId>0)||typeof day!=='string'||!backupDate(day)||!expenseNames08.includes(type))throw Error('账本明细格式异常');
   ids.add(id);
   return {id,day,fen,type,tripId};
 });
}
function openExpenses08(tripId=null){
 const d=railDialog('expense08'),tripRow=record.find(t=>t.id===tripId),date=tripRow?.day||offsetDate(0);
 let month=date.slice(0,7),editing=null,rows=[],before;
 const cash=n=>'¥'+(n/100).toFixed(2);
 d.setAttribute('aria-label','出行账本');
 d.innerHTML=`<div class="row"><h2>出行账本</h2><button onclick="closeRailDialog(this.closest('dialog'))">关闭</button></div>
 <p class="jError" role="status"></p><div class="jBody"></div>`;
 const box=d.querySelector('.jBody'),error=d.querySelector('.jError');
 const write=next=>{
   try{
     const raw=JSON.stringify({format:expenseKey08,entries:next});
     expenseRows08(raw);
     if(localStorage.getItem(expenseKey08)!==before){error.textContent='账本已在其他页面修改，请关闭并重新打开。';return false;}
     localStorage.setItem(expenseKey08,raw);
     rows=next;before=raw;editing=null;error.textContent='已保存本机账本';return true;
   }catch{error.textContent='无法保存，请检查账目和本机存储空间。';return false;}
 };
 const renderBook=()=>{
   const current=rows.filter(e=>e.day.startsWith(month)).sort((a,b)=>b.day.localeCompare(a.day)||b.id-a.id);
   const sum=current.reduce((n,e)=>n+e.fen,0),active=record.find(t=>t.id===(editing?editing.tripId:tripId));
   const entryDate=editing?.day||(date.startsWith(month)?date:month+'-01');
   const label=t=>esc([t.train,t.from+' → '+t.to].filter(Boolean).join(' · '));
   box.innerHTML=`<label>统计月<input type="month" value="${month}" id="jMonth"></label>
   <div class="jSum"><small>本月出行 · ${current.length} 笔</small><strong>${cash(sum)}</strong>
   <div class="jCosts">${expenseNames08.map(type=>`<div>${type}<b>${cash(current.filter(e=>e.type===type).reduce((s,x)=>s+x.fen,0))}</b></div>`).join('')}</div></div>
   <form class="jAdd"><h3>${editing?'编辑这笔费用':'记一笔'}${active?' · '+label(active):''}</h3>
   <label>记账日期<input type="date" name="day" required value="${entryDate}"></label>
   <div><label>类型<select name="type">${expenseNames08.map(n=>`<option ${editing?.type===n?'selected':''}>${n}</option>`).join('')}</select></label>
   <label>金额（元）<input name="amount" required inputmode="decimal" maxlength="10" value="${editing?(editing.fen/100).toFixed(2):''}" placeholder="0.00"></label></div>
   <div class="actions">${editing?'<button type="button" id="jCancel">取消</button>':''}<button class="primary" type="submit">${editing?'确认修改':'保存费用'}</button></div>
   <small role="alert"></small></form>
   <h3>月度明细</h3>
   ${current.map(x=>{
     const ref=record.find(t=>t.id===x.tripId);
     return `<div class="jBill"><div><b>${x.type} · ${cash(x.fen)}</b><small>${esc(x.day)}${ref?' · '+label(ref):''}</small></div>
     <button data-edit="${x.id}">编辑</button><button data-delete="${x.id}">删除</button></div>`;
   }).join('')||'<p class="jNote">本月还没有记账。</p>'}
   <p class="jNote">以记账日期为准。改签或移除乘车卡不影响已记费用。账本保存在本机，需单独备份。</p>
   <details class="jBackup"><summary>备份与恢复账本</summary>
     <p class="jNote">可复制下方备份，自行保管。恢复时粘贴备份并预览。重复编号保留本机记录，仅导入新账目，不跨设备关联乘车卡。</p>
     <textarea aria-label="账本备份" rows="3" maxlength="1500000"></textarea>
     <div class="actions"><button id="jCopy">全选备份</button><button id="jMerge">预览导入</button></div>
     <div role="status" id="jConfirm"></div></details>`;
   const form=box.querySelector('form'),input=box.querySelector('#jMonth');
   input.onchange=()=>{if(/^\d{4}-(0[1-9]|1[0-2])$/.test(input.value)){month=input.value;editing=null;renderBook();}else input.value=month;};
   form.onsubmit=e=>{
     e.preventDefault();
     const fen=expenseFen08(fieldValue(form,'amount')),day=fieldValue(form,'day'),type=fieldValue(form,'type');
     if(!fen){form.querySelector('small').textContent='请填写正数，最多七位整数、两位小数。';return;}
     const next=rows.slice();
     if(editing)next[next.indexOf(editing)]={...editing,day,fen,type};
     else{
       let id=Date.now();
       while(next.some(x=>x.id===id))id++;
       next.push({id,day,fen,type,tripId:active?.id||null});
     }
     if(write(next)){month=day.slice(0,7);renderBook();d.scrollTop=0;}
   };
   if(editing)box.querySelector('#jCancel').onclick=()=>{editing=null;renderBook();};
   for(const b of box.querySelectorAll('[data-edit]'))b.onclick=()=>{editing=rows.find(e=>e.id===Number(b.dataset.edit));renderBook();box.querySelector('form').scrollIntoView({block:'nearest'});};
   for(const b of box.querySelectorAll('[data-delete]'))b.onclick=()=>{
     if(!b.dataset.sure){b.dataset.sure='1';b.textContent='确认删除';return;}
     if(write(rows.filter(e=>e.id!==Number(b.dataset.delete))))renderBook();
   };
   const area=box.querySelector('textarea'),result=box.querySelector('#jConfirm');
   area.value=before||JSON.stringify({format:expenseKey08,entries:[]});
   area.oninput=()=>{result.textContent='';};
   box.querySelector('#jCopy').onclick=()=>{area.focus();area.select();};
   box.querySelector('#jMerge').onclick=()=>{
     try{
       const add=expenseRows08(area.value),ids=new Set(rows.map(x=>x.id));
       const incoming=add.filter(x=>!ids.has(x.id)).map(x=>({...x,tripId:null}));
       result.textContent='新增 '+incoming.length+' 笔，重复 '+(add.length-incoming.length)+' 笔。';
       if(incoming.length){
         const b=document.createElement('button');b.textContent='确认导入';
         b.onclick=()=>{if(write(rows.concat(incoming))){month=incoming[0].day.slice(0,7);renderBook();d.scrollTop=0;}};
         result.appendChild(b);
       }
     }catch{result.textContent='备份格式异常，请粘贴完整的账本备份。';}
   };
 };
 try{before=localStorage.getItem(expenseKey08);rows=expenseRows08(before);renderBook();}
 catch{error.textContent='本机账本读取失败，已停止写入并保留原数据。';}
 showRailDialog(d);
}
