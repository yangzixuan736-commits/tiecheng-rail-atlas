// Summaries of passenger information. No live facility or accessibility claims.
window.guide13=(()=>{
 const pages={
 北京南:['beijing-south','1 层为铁路站台，换乘大厅在地下一层。地铁 4 号线与 14 号线站台分层，换线前核对直梯标识。','2 层候车大厅的咨询台或润秋服务台可询问轮椅协助。'],
 北京西:['beijing-west','2 层候车，1 层铁路站台，地下一层换乘大厅连接地铁。','行动不便的旅客可在候车处询问工作人员协助上车。','候车大厅东西两侧及部分候车室有自助寄存柜。'],
 上海虹桥:['shanghai-hongqiao','2 层候车，1 层为站台。到达地下一层后核对地铁、出租车或长途汽车标识。','2 层问讯处可咨询轮椅服务。','候车大厅两侧可找寄存服务，地铁站内也有自助柜。'],
 广州南:['guangzhou-south','主要候车区在 3 层，2 层为铁路站台，1 层到达后按地铁标识换乘。','前往 3 层重点旅客候车区前可先向服务台咨询直梯路线。','3 层候车区 A 区商务候车室及 B 区重点旅客候车区附近有寄存点。'],
 广州东:['guangzhou-east','各候车室所在楼层不同，先向进站口人员确认应到楼层。','','可在 1 层安检处附近询问寄存服务。'],
 西安北:['xian-north','2 层候车，铁路站台位于 1 层。到达地下一层后跟随地铁换乘指示。','','2 层客服柜台可咨询寄存，地铁 B 口附近也有自助柜。'],
 成都东:['chengdu-east','2 层候车，1 层为铁路站台，地下一层为到达区。','可在候车厅问讯处咨询重点旅客服务。铁路站台层设有电梯，使用前请确认开放情况。','2 层候车厅有寄存柜，1 层可咨询人工寄存。'],
 杭州东:['hangzhou-east','2 层候车，1 层铁路站台，地下一层为换乘大厅和地铁进出站区域。','可在候车大厅中部问讯处确认无障碍设施。','2 层部分检票口后方有寄存柜，如 2A 至 3A、8A 至 9A 附近。'],
 重庆北:['chongqing-north','先确认到达广场和检票口，再根据现场标识前往候车区。','站房内设有电梯，请在所处区域确认附近的无障碍通道。'],
 武汉:['wuhan','铁路站台在 2 层，抵达后下至 1 层到达大厅，按地铁进站标识继续换乘。'],
 南京南:['nanjing-south','2 层为铁路站台，1 层有铁路出站口和地铁入口。需站内换乘时先看便捷换乘指示。'],
 深圳北:['shenzhen-north','东、西广场地势有高差。接送时约好广场名、门牌及楼层，避免只报楼层。','','东西广场及候车大厅可咨询寄存点。'],
 北京:['beijing','1 层有铁路站台和售票区，2 层为主要候车区。出站后按站前广场标识换乘。','站内有电梯，请向工作人员询问最近的无障碍路线。','站房西侧售票处附近可咨询寄存。'],
 上海:['shanghai','1 层和 2 层都有候车区。接站时先确认南广场或北广场，再确认出口。','','1 层南北进站口附近可找寄存处。'],
 广州:['guangzhou','1 层、2 层均有候车室，1 层西侧有出站口。请区分广州站与广州南站。','1 层有母婴服务空间，可向问讯处确认。','进站口左侧可咨询寄存点。'],
 南京:['nanjing','南、北站房之间有高架通道。北站房地下一层可换乘，出站前先确认广场。','南北站房的 158 服务台可咨询轮椅和引导服务。','南站房 1、2 层及北站房 2 层可咨询寄存，北站房 1 层可找自助柜。'],
 昆明南:['kunming-south','3 层候车，2 层站台，1 层到达。到达后可按地铁指引前往地下层。','3 层候车大厅有服务台，可咨询协助安排。','往东广场的出站通道沿线商铺可咨询寄存。'],
 郑州东:['zhengzhou-east','3 层候车，2 层铁路站台，1 层出站及换乘，地铁换乘在地下层。','地上各层设无障碍电梯，可咨询工作人员如何前往候车大厅。'],
 长沙南:['changsha-south','2 层候车，1 层站台，地下一层到达。机场磁浮入口与市内地铁入口不同，先确认方向。','','南 2 出口附近可找人工寄存柜台。'],
 深圳:['shenzhen','1 层有出站口，2 层有服务中心，3 层设候车区。与深圳北站相距较远，接送请核对站名。','3 层有母婴候车区。需要协助时先向 2 层服务中心咨询。','3 层候车区可咨询寄存。'],
 苏州:['suzhou','1 层站台，2 层主候车厅，到达后可在地下一层转地铁或前往出租车等候区。','楼层间有电梯连接，行李多时可向工作人员咨询直梯。','1 层候车区可咨询寄存点。'],
 哈尔滨西:['harbin-west','2 层主候车区，地下一层出站。东西广场均有接驳，接人时约好出口及楼层。','','候车厅 B2 检票口附近可找寄存柜。'],
 杭州:['hangzhou','2 层进站候车，1 层站台，地下一层为到达及出租车上客区。','2 层有母婴室及重点旅客候车区。','候车区可找自助寄存柜。'],
 兰州西:['lanzhou-west','2 层候车，1 层站台及售票处，地下一层到达。','候车大厅问讯处可咨询轮椅等旅客协助服务。'],
 乌鲁木齐:['urumqi','2 层候车，1 层站台，地下一层到达。区分南、北广场，转长途汽车可先查看北广场指引。','可在 2 层服务台咨询协助安排。'],
 桂林北:['guilin-north','1 层进站及铁路站台，2 层主候车区。前往站前广场可转乘公交或出租车。','站内设无障碍电梯，请先确认开放情况。','可在入口商铺及出口自助寄存柜咨询。'],
 西安:['xian','1 层及 2 层均有候车区，北广场地下层可换乘地面交通。','可咨询轮椅接送服务。','南广场旅客服务中心可咨询寄存柜台。'],
 重庆西:['chongqing-west','2 层候车，1 层站台，地下一层到达。换乘地铁需继续下行，先确认线路再找对应入口。'],
 郑州:['zhengzhou','1 层有铁路站台，2 层候车室分布在通道两侧。接送前确认东、西出口。','','1 层东西出口附近可咨询寄存。'],
 天津:['tianjin','2 层候车，地下交通广场分层换乘。地下 1 层通往出站区，地下 2 层可换乘地铁。','','南北广场和候车区均可寻找寄存柜或寄存处。'],
 天津西:['tianjin-west','2 层候车，东西入口在 2 层，南北入口在 1 层。地下一层为出站及换乘区。','','地铁站厅的连接通道可找自助柜。'],
 桂林:['guilin','1 层有售票与候车区，2 层也有候车区。请核对检票口楼层，注意区分桂林站和桂林北站。'],
 厦门:['xiamen','2 层候车，1 层为铁路站台，地下一层到达。','','1 层西侧可咨询行李寄存。'],
 厦门北:['xiamen-north','设有普通及团体候车区，先核对站房和候车区指示，再前往检票口。','可询问母婴及行动不便旅客的候车区域。','可前往站前广场咨询寄存。'],
 青岛:['qingdao','东、西两侧都有入口，接送时请约好站房一侧。','可在南侧地下候车区询问母婴服务，行动不便旅客可向工作人员提出协助需求。','东西入口附近可咨询寄存。'],
 青岛北:['qingdao-north','2 层候车，1 层乘车。','设有面向行动不便旅客的检票通道，请先核实位置和开放情况。'],
 长沙:['changsha','1 层为站厅和站台层，2 层可找 1、2 候车室，注意区分长沙南站。','','车站出口附近可询问寄存点。'],
 哈尔滨:['harbin','2 层为候车区，1 层为站台层，地下 2 层有到达大厅。','站内有无障碍电梯，可在所在楼层询问。','候车大厅两侧可找自助柜。'],
 昆明:['kunming','1、2 层均有候车区域，地下一层有到达和换乘大厅。','可在 1 层问讯处或 2 层服务中心咨询。','站内设自助寄存柜，位置可询问服务中心。'],
 天津南:['tianjin-south','1 层有售票处、候车区和铁路站台，2 层以商业服务为主。']
 };
 // Public landmarks only. The rendezvous point is chosen by the passenger,
 // never inferred from a train number or an unverified platform assignment.
 window.openMeet15=(name,code='',arrDay='',arr='')=>{
   const n=String(name||'').trim().replace(/站$/,'').slice(0,32);
   if(!n){msg('请先选择接送车站');return;}
   const train=/^[A-Z]?\d{1,5}$/.test(code)?code:'',day=/^\d{4}-\d\d-\d\d$/.test(arrDay)?arrDay:'',time=/^([01]\d|2[0-3]):[0-5]\d$/.test(arr)?arr:'';
   const guide=Object.hasOwn(pages,n)?pages[n]:null,pic=window.STATION_PHOTOS?.[n];
   const d=toolDialog08('接送会合卡',`<section class="re14">
     <div class="rselect"><button data-pick aria-pressed="true">接站</button><button data-send aria-pressed="false">送站</button></div>
     <article class="gstation14">
     ${pic?.img?.startsWith('data:image/')?`<img alt="${esc(n)}站资料照" src="${esc(pic.img)}">`:''}
     <div><h3>${esc(n)}站</h3><b data-when></b>
     ${pic?.img?`<small>${esc(pic.credit)}　${sourceLink(pic.url,'图片来源')} ${sourceLink(pic.licenseUrl,'许可')}</small>`:''}
     <p>${guide?guide[1]:'请核对车票上的完整站名和所在城市。本站暂缺站内指引，以现场大屏、广播和工作人员指引为准。'}</p>
     ${guide?`<small>${sourceLink('https://www.travelchinaguide.com/china-trains/'+guide[0]+'-station.htm','楼层与换乘参考')} · 静态资料</small>`:''}
     <button class="wide" data-hub>查看公交、地铁与接驳</button></div></article>
     <label>接送方式<select aria-label="接送方式"><option>步行会合</option><option>地铁换乘</option><option>私家车接送</option><option>网约车或出租车</option><option>需要无障碍通道</option></select></label>
     <p data-tip></p>
     <label>约定位置<input maxlength="64" placeholder="填写现场确认的广场、楼层和门牌"></label>
     <p role="alert"></p><div class="shareImage"><article class="gstation14"><div data-card></div></article></div>
     <button class="primary wide" data-copy>复制给家人</button>
     <small>复制前请核对日期与会合点。只复制卡片文字，不含定位、车厢或座位号，填写内容不在本机留存。</small></section>`,'meet15');
   const q=s=>d.querySelector(s),input=q('input'),select=q('select');
   let pickup=true,text='';
   function render(){
    const i=select.selectedIndex,point=input.value.trim();
    const when=pickup?[train,day,time?'计划 '+time+' 到达':''].filter(Boolean).join('　'):'与乘车人核对乘车日期和进站时间';
    const tips=['请约在无需验票的公共区域，约好出口或入口编号。','请区分铁路出站口和地铁口，约好线路、站厅与闸机内外。','请核对允许停靠的接送区或停车场，约好区域和车位号。','请确认现场指定上车点或落客区，核对楼层和分区。',guide?.[2]||'请提前联系车站或铁路 12306 确认直梯及重点旅客协助。'];
    q('[data-pick]').setAttribute('aria-pressed',String(pickup));q('[data-send]').setAttribute('aria-pressed',String(!pickup));q('[data-when]').textContent=when;
    q('[data-tip]').textContent=tips[i];
    const lines=[(pickup?'接站':'送站')+' · '+n+'站',when,select.value,point?'约在 '+point:'会合位置待确认',pickup?'请出站后告诉我出口编号，以车站当日指引为准。':'请提前留出进站安检时间，以车票上的站名为准。'].filter(Boolean);
    text=lines.join('\n');q('[data-card]').innerHTML=lines.map((s,j)=>j?'<p>'+esc(s)+'</p>':'<h3>'+esc(s)+'</h3>').join('');
    q('[role=alert]').textContent='';q('.shareImage textarea')?.remove();
   }
   q('[data-copy]').onclick=()=>{
    try{checkBackupPrivacy(text);}catch{q('[role=alert]').textContent='请移除疑似密钥后再复制。';return;}
    copyShareText(text,d);
   };
   q('[data-pick]').onclick=()=>{pickup=true;render();};q('[data-send]').onclick=()=>{pickup=false;render();};
   q('[data-hub]').onclick=()=>openStationHub(n);input.oninput=select.onchange=render;render();
 };
 window.openGuide14=(start='')=>{
   const names=Object.keys(pages),known=new Set(names),all=window.STATION_PHOTOS||{};
   const photos=Object.keys(all).filter(n=>all[n]?.img);
   const d=toolDialog08('车站服务与外观',`<section class="re14">
    <div class="rtabs"><button data-mode>站内 ${names.length}</button><button data-mode>寄存 ${names.filter(n=>pages[n][3]).length}</button><button data-mode>实拍 ${photos.length}</button></div>
    <label><input type="search" aria-label="搜索车站资料" maxlength="32" autocomplete="off" placeholder="输入车站名，如上海虹桥"></label>
    <small data-note></small><div class="glist14"></div><button class="wide" data-more>显示更多</button>
   </section>`,'guide14');
   const q=s=>d.querySelector(s),list=q('.glist14'),input=q('input'),more=q('[data-more]'),modes=d.querySelectorAll('[data-mode]');
   let page=0,mode=0;
   const term=String(start||'').trim().replace(/站$/,'');
   if(known.has(term)||photos.includes(term)){input.value=term;if(!known.has(term))mode=2;}
   function render(){
     const val=input.value.trim().replace(/站$/,'');
     const rows=(mode===2?photos:names).filter(n=>(mode!==1||pages[n][3])&&n.includes(val));
     if(rows.includes(val))rows.unshift(...rows.splice(rows.indexOf(val),1));
     const items=rows.slice(0,6+6*page);
     more.hidden=rows.length===items.length;
     modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
     q('[data-note]').textContent=rows.length?(['站内换乘与旅客协助。','仅提供寄存位置参考，开放时间和费用请现场核对。','当前内置或已导入的站房照片，建筑可能已有变化。'][mode]+' 匹配 '+rows.length+' 站。'):'该分类未收录此站，可换个站名或切换分类。';
     list.innerHTML=items.map((n,i)=>{
       const photo=all[n],img=photo?.img?.startsWith('data:image/'),guide=window.guide13(n);
       return `<article class="gstation14">
        ${img?`<img src="${esc(photo.img)}" alt="${esc(n)}站资料照" loading="lazy">`:''}
        <div><h3>${esc(n)}站</h3>
        ${img?`<small>${esc(photo.credit)}　${sourceLink(photo.url,'来源')} ${sourceLink(photo.licenseUrl,'许可')}</small>`:''}
        ${guide?`<details ${i===0&&mode!==2?'open':''}><summary>${known.has(n)&&pages[n][3]?'换乘、协助与寄存':'换乘与旅客协助'}</summary>${guide}</details>`:''}
        <div class="grid08"><button class="wide" data-station="${i}">站房接驳</button><button class="wide" data-meet="${i}">接送会合卡</button></div></div></article>`;
     }).join('');
     list.querySelectorAll('[data-station]').forEach((b,i)=>b.onclick=()=>openStationHub(items[i]));
     list.querySelectorAll('[data-meet]').forEach((b,i)=>b.onclick=()=>openMeet15(items[i]));
   }
   modes.forEach((b,i)=>b.onclick=()=>{mode=i;page=0;render();});
   more.onclick=()=>{page++;render();};input.oninput=()=>{page=0;render();};render();
 };
 return value=>{
   const name=String(value||'').trim().replace(/站$/,'');
   if(!Object.hasOwn(pages,name))return '';
   const [path,transfer,care,luggage]=pages[name];
   return '<p>'+transfer+'</p><p>'+(care||'需要直梯、轮椅或接送协助，请联系车站服务台或铁路 12306 确认安排。')+'</p>'+
    (luggage?'<p>行李寄存　'+luggage+'营业时间、费用和空柜情况请现场确认。</p>':'')+
    '<small>第三方静态参考，服务可能调整。请以车站当日指引为准。'+sourceLink('https://www.travelchinaguide.com/china-trains/'+path+'-station.htm','TravelChinaGuide 站点资料')+'</small>';
 };
})();
