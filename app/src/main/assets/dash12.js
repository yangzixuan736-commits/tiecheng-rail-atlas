const dash12=(()=>{
 let mode=pref09('tc-explore12',false)===true;
 let querying=false;
 const exploring=()=>mode&&!querying&&!busy&&!confirmed&&!question;
 const daily=()=>{querying=true;};
 const leave=()=>{querying=false;};
 function flip(){
   mode=!exploring();querying=false;
   if(mode&&(question||busy||confirmed)){
     if(busy){msg('请等当前建议完成');mode=false;return;}
     mode=false;
     return toolDialog08('铁路探索',hub(),'explore12');
   }
   try{localStorage.setItem('tc-explore12',JSON.stringify(mode));}catch{}
   render();window.scrollTo(0,0);document.querySelector('.switch12')?.focus({preventScroll:true});
 }
 const switcher=on=>`<button class="switch12" onclick="dash12.flip()">${railIcon(on?'home':'compass')}${on?'日常出行':'探索首页'} ${railIcon('angle')}</button>`;
 const mic=()=>`<button class="mic12" aria-label="语音输入出行需求" onclick="event.preventDefault();event.stopPropagation();dictateStart12()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v4M9 22h6"/></svg></button>`;
 const act=(s,k)=>'<button onclick="'+esc(k)+'">'+s+'</button>';
 const row=items=>'<div class="grid08 deck12">'+items.map(t=>act(...t)).join('')+'</div>';
 function hub(){return `<div class="show12">
   <button class="heroCab12" onclick="openCab12()"><small>01　 /　 京沪印象</small><strong>进入驾驶室</strong><span>第一视角　·　模拟行驶　↗</span>
   <svg viewBox="0 0 180 120" aria-hidden="true"><defs><linearGradient id="rail12" x2="0" y2="1"><stop stop-color="#998bd0"/><stop offset=".7" stop-color="#fda875"/><stop offset="1" stop-color="#f6d7a4"/></linearGradient></defs>
   <rect width="180" height="120" fill="url(#rail12)"/><circle cx="103" cy="46" r="17" fill="#ffe0ad"/>
   <path d="M0 64 Q30 24 72 65L106 59L120 41L143 55L175 30L180 65V120H0" fill="#775991"/>
   <path d="M0 77L48 66L145 70L180 57V120H0" fill="#363467"/>
   <path d="M78 70H93L170 120H-4Z" fill="#192544"/>
   <g fill="none" stroke="#b8f3ff" stroke-width="2"><path d="M84 69L27 120M87 69L144 120"/><path stroke="#808db1" d="M74 80H100 M65 89H110 M53 100H124 M37 114H139"/></g>
   <g fill="none" stroke="#18203b"><path stroke-width="4" d="M35 98V18H143V98"/><path d="M35 39L49 18M143 39L129 18M85 18V25M63 81V50H111V81M85 50V55M74 75V60H98V75M0 18H180M85 0V68"/></g></svg></button>
   <div class="shortcuts08">${[30,31,32,14].map(i=>quick08(...shortcuts09[i])).join('')}</div>
   <div class="panel11"><div class="head11"><h2>沿途探索</h2><button onclick="openAtlas12()">未乘区段 ›</button></div>
   <div class="panelGrid11">${[26,15,19,23,22,6,7,5].map(i=>quick08(...shortcuts09[i])).join('')}</div></div>
   ${row([['全景地图','openMaps13()'],['补线旅行','openGap13()'],['3D 博物馆','openMuseum13()'],['摄影作品馆','openGallery13()'],['列车仪表盘','openGps13()'],['铁路百科','openWiki13()']])}${row([['探索勋章','collect12.badges()'],['列车博物馆','openMuseum08()']])}${journalGlance()}</div>`;}
 function explore(today){return `<div class="homeScreen exploreHome12">${homeSky08()}<div class="departureTitle"><div class="radio11"><i></i> TIECHENG　/　DISCOVER</div><h1>铁路探索</h1><span>${formatHeroDate(offsetDate(0))}</span></div>${switcher(true)}
   <div id="todayTrip">${today}</div>${typeof desk14==='object'?desk14.highlights():''}${dataBadge12()}${hub()}${discovery09()}</div>`;}
 function depart(){return `<section class="panel11 fast12"><div class="head11"><h2>出行助手</h2><button onclick="center13()">全部服务 ${railIcon('angle')}</button></div>
   <div class="panelGrid11">${[['date','一日往返','openDay13(question)'],['swap','换乘计时','openTransfer13()'],['ticket','核对车票','openAudit13()'],['bag','出行资料','openKit13()']].map(v=>quick08(...v)).join('')}</div>
   <details><summary>更多工具</summary><div class="panelGrid11">${[26,35,34].map(i=>quick08(...shortcuts09[i])).join('')}${quick08('swap','误车应急','openRescue12()')}</div>${row([['查车站','hubShortcut08(false)'],['提前到站','openLeave11()'],['行李寄存','openStorage12()'],['通勤助手','openCommute12()'],['摄影助手','openPhoto12()'],['安卓检测','journey12.health()'],['专题地图','openAtlas12()'],['全程规划','openDoor08()']])}</details></section>`;}
 function my(){return row([['候补管理',"openBuy14(null,null,'wait')"],['我的换乘','openSamples14()'],['年度回放','openReplay14()'],['车组重逢','openReunion14()'],['全部服务','center13()'],['收藏备份','openArchive13()'],['桌面组件','openPanels13()'],['软件更新','openRelease13()'],['车型收藏册','collect12.open()'],['探索勋章','collect12.badges()'],['安卓运行检测','journey12.health()'],['铁路数据中心','openData12()']]);}
 return {explore,exploring,flip,mic,depart,my,switcher,daily,leave};
})();
function openStorage12(id){
 const t=record.find(r=>r.id===id)||trip;
 const d=toolDialog08('车站行李寄存',`<section class="mod12"><form><label>车站全名<input required name="station" maxlength="30" value="${esc(t.to||t.from)}"></label>
   <button class="wide primary">查询寄存服务</button></form>
   <div class="chips08"></div><div class="lock12"></div></section>`,'bag12');
 const input=d.querySelector('input'),out=d.querySelector('.lock12'),local=typeof bags12==='object'?bags12:[];
 function show(){
   const name=rail10.normalize(input.value.trim());if(!name)return;
   const found=local.filter(r=>r.name===name);
   out.innerHTML=`<h3>${esc(name)}站</h3>${name==='香港西九龙'?`<article class="tile12"><b>远东行李寄存　·　地面 B 出口</b><p>WEK G-2，从 B2 抵港大堂乘电梯前往 GFM。</p><p>人工柜台　09:00 — 20:00<br>自助柜　06:00 — 24:00</p><p>费用未公布，请核柜机或致电 +852 2537 6995。</p>${sourceLink('https://www.highspeed.mtr.com.hk/sc/shop/all.html','港铁商店列表')}<small>2026-12-15 查阅</small></article>`:found.length?found.map(r=>'<article class="tile12"><b>'+esc(r.place)+'</b><p>'+esc(r.hours||'营业时间待核实')+'</p><p>'+esc(r.price||'收费待核实')+'</p>'+sourceLink(r.source,'资料来源 · '+r.date)+'</article>').join(''):'<p>暂无核实过的寄存点，请在站内服务台咨询，或用地图查找周边商户。</p>'}
     <p>${sourceLink(amapSearch(name+'站 行李寄存',rail10.city(name)),'地图查询寄存点')}</p><small>不提供实时空柜。务必核对站内外位置、营业时间、超时费及取件是否需重新安检。</small>`;
 }
 for(const n of new Set([t.from,t.to,...local.map(r=>r.name),'香港西九龙'].filter(Boolean))){
   const btn=document.createElement('button');btn.textContent=n;btn.onclick=()=>{input.value=n;show();};d.querySelector('.chips08').append(btn);
 }
 input.oninput=()=>out.replaceChildren();d.querySelector('form').onsubmit=e=>{e.preventDefault();show();};show();
}
