// 纵横山河 · navigation and personal preferences
const peak15=(()=>{
 const items=[
 ['range','乘车中心','openRide15()'],['time','全程时间轴','openTimeline15()'],['buddy','同行区段','openTogether15()'],
 ['ticket','候补决策','openWait15()'],['swap','退改费用','openRefund15()'],['date','多日比价','openPrice15()'],
 ['date','通勤月历','openCommute15()'],['fleet','车队图鉴','openFleet15()'],['globe','运行沙盘','openReplay11()'],
 ['atlas','探索地图','openExplore15()'],['camera','摄影地图',"openExplore15('photo')"],['book','我的勋章','medal15.open()'],
 ['ticket','纪念车票','medal15.ticket()'],['bag','分类备份','openVault15()'],['style','隐私与锁','openPrivacy15()'],
 ['time','正晚点','openDelay15()'],['station','接站会合','openPickup11()'],['metro','到站交通','hubShortcut08(true)']];
 const keywords=['实时仪表盘 速度 GPS 下车防遗忘提醒','接驳 交通 换乘 出发时间','同乘 一起坐 朋友 同一趟','备用票 截止','手续费 退票 改签','票价 省钱','上班 月票','列车 家族 车型','模拟 动态','热力 未乘坐 进度','机位 日照 黄金时间','勋章 徽章 成就','分享 个人 电子票','GPS 导入 恢复','指纹 锁屏 隐私保护'];
 keywords.push('晚点 延误 追踪 12306','接人 见面 出口 接送','地铁 公交');
 const matches=()=>items.map(([,text,fn],i)=>[text,keywords[i],()=>shortcut(fn)]);
 function shortcut(fn){
  const b=document.createElement('button');b.hidden=true;b.setAttribute('onclick',fn);document.body.appendChild(b);try{b.click();}finally{b.remove();}
 }
 for(const v of items)if(!shortcuts09.some(a=>a[2]===v[2]))shortcuts09.push(v);
 const freq='tc-actions15';
 function shortcuts(){
  let selected=preferences09.slots;
  if(preferences09.learn15){
    const totals=pref09(freq,{}),init=[...new Set([...selected,...shortcuts09.map((_,i)=>i)])];
    const rank=i=>Math.min(1e5,Math.max(0,+totals[i]||0));
    selected=init.filter(i=>shortcuts09[i][2]!=='center13()').sort((a,b)=>rank(b)-rank(a)).slice(0,3).concat(40);
  }
  return '<div class="shortcuts08 mainShort15">'+selected.map(i=>quick08(...shortcuts09[i])).join('')+'</div>';
 }
 document.addEventListener('click',ev=>{
   if(!preferences09.learn15)return;
   const s=ev.target.closest?.('button')?.getAttribute('onclick'),n=s?shortcuts09.findIndex(a=>a[2]===s):-1;
   if(n<0||n===40)return;
   try{const totals=pref09(freq,{});totals[n]=Math.min(1e5,(+totals[n]||0)+1);localStorage.setItem(freq,JSON.stringify(totals));}catch{}
 },true);
 function theme(v){
   let light,now=railCalendar(),min=now.getUTCHours()*60+now.getUTCMinutes();
   try{
    const p=range09.point(trip.from);
    if(p)light=sun12.solar(offsetDate(0),min,p[0],p[1]).alt>=-.833;
   }catch{}
   return (light??(min>=360&&min<1080))?'ice':(['ice','silver','red','titan','polar'].includes(v.theme)?'blue':v.theme);
 }
 function actions(t){
   return `<div class="tripMore15"><button onclick="openTimeline15(${+t.id})">${railIcon('time')}时间轴</button><button onclick="medal15.ticket(${+t.id})">${railIcon('ticket')}纪念车票</button><button onclick="openRefund15(${+t.id})">退改试算</button></div>`;
 }
 function summary(mine){
  const s=journalFacts08('',record.filter(t=>trips13.status(t)!=='已取消'));
  if(!s.rides&&!mine)return '<section class="firstFoot07"><div>'+railIcon('atlas')+'<h3>点亮第一段足迹</h3></div>'+
    '<p>乘车后到「我的」打开乘车卡，点「我已乘坐 · 登记足迹」。</p><div><button onclick="selectTab(\'trips\')">我的行程</button><button onclick="openExplore15()">探索地图 ›</button></div></section>';
  const dist=s.withKm?journalNum08(s.km):s.rides?'—':'0';
  return `<section class="railWorld15 ${mine?'mine15':''}">
   <button class="openWorld15" onclick="openExplore15()" aria-label="查看我的铁路探索地图">
    <canvas width="336" height="236" data-plot15></canvas>
    <div class="worldText15"><small>${mine?'RAIL PASSPORT':'MY RAILWAY'}　 /　累计</small>
    <h2>${mine?'我的铁程':'我的铁路足迹'} ${railIcon('angle')}</h2>
    <div><b>${dist}</b> km <i></i> <b>${s.cities.size}</b> 城市 <i></i> <b>${s.models.size}</b> 车型</div>
    <p>${s.rides?'已记录 '+s.rides+' 段 · 里程含估算':'乘车后确认足迹，点亮沿途车站'}</p></div>
   </button>
   </section>`;
 }
 function home(){
  return `${summary(false)}<details class="extra07"><summary>购票、换乘计时与收藏</summary><div class="miniHub15"><button onclick="openBuy14()">购票日历</button><button onclick="openWait15()">候补决策</button><button onclick="openTransfer13()">换乘计时</button></div>
   <div class="miniHub15"><button onclick="medal15.open()">我的勋章</button><button onclick="openReplay16()">旅行回放</button><button onclick="openGapAI14(question)">补线旅行</button></div></details>`;
 }
 function my(){
   return `<div class="profile15">${summary(true)}
   <div class="shortcuts08">${[['book','我的勋章','medal15.open()'],['ticket','纪念车票','medal15.ticket()'],['camera','摄影作品','openGallery13()'],['fleet','三维车库','openGarage16()']].map(v=>quick08(...v)).join('')}</div>
   <div class="grid08"><button onclick="planner18.open()">旅行工作台</button><button onclick="planner18.claims()">报销管理</button><button onclick="openBatch16()">联程导入</button><button onclick="openReplay16()">旅行回放</button></div><div class="myBar15"><button onclick="openVault15()">分类备份</button><button onclick="openPrivacy15()">隐私与锁</button><button onclick="center13()">全部服务</button></div>
   <div class="myTitle15"><h2>我的行程</h2><button onclick="openVision08('ticket')">${railIcon('ticket')} 导入车票</button></div>
   ${record.length?daybookTrips():'<section class="tile12"><p>保存行程后，在这里查看乘车卡、接驳和提醒。</p><button class="wide primary" onclick="selectTab(\'plan\')">规划第一次出行</button></section>'}
   <details class="legacy13"><summary>收藏、设备和个人工具</summary>${personalTools08()}</details>${cloudB01.entry()}${backupControls()}</div>`;
 }
 function connection(){
   if(document.hidden)return;
  if(page==='ai'){light18.mode();return;}
  if(page!=='plan')return;
   const node=document.querySelector('.homeScreen');if(!node)return;
   let online=navigator.onLine!==false;
   try{if(window.RailAndroid?.online15)online=RailAndroid.online15();}catch{}
   const old=node.querySelector('.offline15');
   if(online){old?.remove();return;}
   if(!old)node.querySelector('#todayTrip')?.insertAdjacentHTML('beforebegin','<button class="offline15" onclick="openKit13()">离线 · 使用本机资料　查看旅行包 ›</button>');
 }
 function fit(input){
   if(!input?.matches?.('.stationField input'))return;
   input.style.fontSize='';
   const max=parseFloat(getComputedStyle(input).fontSize);
   if(input.clientWidth&&input.scrollWidth>input.clientWidth)input.style.fontSize=Math.max(13,Math.floor(max*(input.clientWidth-2)/input.scrollWidth))+'px';
   input.title=input.value;
 }
 window.addEventListener('online',connection);window.addEventListener('offline',connection);
 document.addEventListener('input',e=>fit(e.target));
 window.addEventListener('resize',()=>document.querySelectorAll('.stationField input').forEach(fit));
 setInterval(connection,15000);
 let ready=false,renderFrame;
 function frame(){
  if(!ready){preferences09=getSettings09();setTheme09(preferences09);ready=true;}
  if(preferences09.solar15)setTheme09(preferences09);
  if(typeof requestAnimationFrame!=='function')return;
  cancelAnimationFrame(renderFrame);
  renderFrame=requestAnimationFrame(()=>{
   connection();
   if(typeof sky16==='object')sky16.sync();
   document.querySelectorAll('.stationField input').forEach(fit);
   const c=document.querySelector('[data-plot15]');
   if(c)journalPlot08(journalFacts08('',record.filter(t=>trips13.status(t)!=='已取消')),c,false);
   const form=document.querySelector('.homeScreen .departForm');
   if(form&&!form.querySelector('.railPulse15'))form.querySelector('.stations')?.insertAdjacentHTML('afterend','<div class="railPulse15" aria-hidden="true"><i></i><span><svg width="31" height="10" viewBox="0 0 31 10" aria-hidden="true"><path fill="currentColor" d="M0 1h19Q25 1 30 8H0Z"/><path stroke="var(--surface)" stroke-width="1.4" d="M1 4h16m2 0h5M1 6.5h27"/></svg></span><b></b></div>');
   if(form&&!form.querySelector('.cap15'))form.insertAdjacentHTML('beforeend','<span class="cap15" aria-hidden="true"></span>');
   const bell=document.querySelector('[aria-label="提醒中心"]');
   if(bell)bell.classList.toggle('badge15',purchase14.read().some(v=>!v.state));
  });
 }
 setInterval(()=>{if(!document.hidden&&preferences09.solar15&&!document.querySelector('#settings09[open]'))setTheme09(preferences09);},60000);
 return {frame,home,items,matches,actions,shortcuts,theme,my};
})();
window.offerTicket15=()=>{
 if(document.querySelector('#shared15[open]'))return;
 const d=toolDialog08('收到分享的图片',`<section class="mod12"><h3>导入车票截图</h3><p>先在本机预览，遮住姓名、身份证、订单号和二维码。只有再点发送按钮，图片才会提交给 Kimi。</p><button class="primary">在本机预览</button></section>`,'shared15');
 d.querySelector('.primary').onclick=()=>{closeRailDialog(d);openVision08('ticket',null,true);};
};
function openPrivacy15(){
 const native=!!window.RailAndroid?.lock15;
 const d=toolDialog08('隐私与应用锁',`<section class="mod12"><article class="tile12"><h3>系统凭据验证</h3>
 <p>开启后从后台返回需要验证，安卓禁止截屏和录屏。支持的机型可使用系统生物识别或锁屏凭据。请保留设备锁屏。</p>
 <button data-lock15 class="primary" ${native?'':'disabled'}>安卓安装版可用</button><small>仅保护应用窗口。桌面组件、通知与另存的文件需单独管理。</small></article>
 <button onclick="openPanels13()">桌面组件与展示授权</button><button onclick="shield16.privacy()">加密备份与轨迹清理</button><button onclick="openVault15()">备份与位置轨迹</button><button data-delay15>清除本机正晚点记录</button>
 <article class="tile12"><h3>本机记录</h3><p>工具使用频次仅在开启常用工具优先后记录。AI 操作历史仅保留本次打开的功能名称，不记录问题原文。</p>
 <button data-clear15>清除频次和会话历史</button><button data-key15>清除本次 Kimi 密钥</button></article></section>`,'privacy15');
 window.privacyStatus15=()=>{if(d.open&&native)d.querySelector('[data-lock15]').textContent=RailAndroid.privacy15()?'验证并关闭应用锁':'验证并开启应用锁';};privacyStatus15();
 d.querySelector('[data-lock15]').onclick=()=>RailAndroid.lock15();
 d.querySelector('[data-delay15]').onclick=()=>{try{localStorage.removeItem('tc-punctual15');msg('已清除正晚点记录');}catch{msg('无法清除记录');}};
 d.querySelector('[data-key15]').onclick=()=>{changeKimiKey('');document.querySelectorAll('input[type=password]').forEach(x=>x.value='');msg('已清除本次密钥');};
 d.querySelector('[data-clear15]').onclick=()=>{try{localStorage.removeItem('tc-actions15');pilot15.clear();render();msg('记录已清除');}catch{msg('请检查存储权限');}};
 d.addEventListener('close',()=>{if(!document.querySelector('#privacy15[open]'))delete window.privacyStatus15;},{once:true});
}
