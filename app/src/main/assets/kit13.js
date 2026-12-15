// No background calls to map providers. Only a user-selected linked search
// discloses its public station name, city and search term to the provider.
const kit13=(()=>{
 const dishes={南京:'鸭血粉丝汤、盐水鸭',上海:'生煎、小笼包',北京:'炸酱面、豌豆黄',天津:'煎饼馃子、锅巴菜',济南:'把子肉、油旋',徐州:'地锅鸡、烙馍',蚌埠:'烧饼夹里脊',苏州:'苏式汤面、鲜肉月饼',无锡:'小笼馒头、酱排骨',常州:'银丝面',杭州:'片儿川、葱包桧',广州:'肠粉、云吞面',深圳:'沙井蚝、客家菜',长沙:'米粉、糖油粑粑',武汉:'热干面、三鲜豆皮',成都:'担担面、钟水饺',重庆:'小面、酸辣粉',西安:'肉夹馍、泡馍',郑州:'烩面、胡辣汤',福州:'鱼丸、肉燕',厦门:'沙茶面、土笋冻',兰州:'牛肉面',昆明:'过桥米线',哈尔滨:'锅包肉、红肠',南昌:'拌粉、瓦罐汤',合肥:'庐州烤鸭',青岛:'鲅鱼饺子',沈阳:'老边饺子、鸡架',贵阳:'肠旺面、丝娃娃',南宁:'老友粉'};
 const tabs=['出行资料','住宿','沿途美食','行李','座位'];
 const closeButton=(act,label)=>'<button class="wide" data-action="'+act+'">'+label+'</button>';
 const station=n=>stationName(n||'')+'站';
 const meta=(k,v,ready=true)=>`<div class="split12 itemK13"><span>${esc(k)}</span><b class="${ready?'':'warnD12'}">${esc(v)}</b></div>`;
 const tile=(title,html)=>`<section class="card12"><b>${esc(title)}</b>${html}</section>`;
 const num=(label,name,max,required=true,min=.1,step=.1)=>`<label>${label}<input name="${name}" type="number" inputmode="decimal" min="${min}" max="${max}" step="${step}" ${required?'required':''}></label>`;
 const map=(n,term)=>sourceLink(amapSearch(station(n)+' '+term,rail10.city(n)),term);
 const searchNote='<p>点击地图链接后向高德提交城市、车站和搜索词。营业、价格、进出站动线以现场或商户确认为准。</p>';
 const nextDay=(day,n)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
 function lodging(t,c){
   const block=(n,day,time,depart)=>{
     const late=time&&time<'05:00',early=depart&&time&&time<'08:00',night=!depart&&time&&time>='22:00';
     const note=early?'早班 · 建议核对前一晚住宿':night||late?'夜间抵达 · 确认保留房间':'核对入住与退房时间';
     const prior=depart||late,checkIn=day&&planDate(day)?nextDay(day,prior?-1:0):'';
     return tile((depart?'出发 · ':'抵达 · ')+station(n),
       `<p>${esc(day||'日期待补')}　${esc(time||'时刻待补')}</p><strong>${note}</strong>
       <p>${time&&checkIn?'参考入住日 '+checkIn+'。':''}${late?'凌晨入住先向酒店确认应订前一晚还是当天。':''}${depart?'核实首班车、送站时间和对应进站口。':'确认夜间前台、接站位置及连续入住截止时间。'}</p>
       <div class="kLinks">${map(n,'附近酒店')}${map(n,'24小时前台酒店')}${map(n,'步行可达酒店')}</div>`);
   };
   const a=block(t.from,t.day,c.dep,true),b=block(t.to,c.arrDay||t.day,c.arr,false);
   return (!c.dep||c.dep>='08:00')&&(c.arr>='22:00'||c.arr&&c.arr<'05:00')?b+a+searchNote:a+b+searchNote;
 }
 const planDate=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&isFinite(Date.parse(d));
 function food(t,c){
   const checked=legStops08(t,c),gt=data12.snapshot(national10,t);
   const stops=checked.length?checked.map(s=>s.name):[t.from,...(gt?.stops||[]),t.to];
   const rows=new Map(stops.map(n=>[rail10.city(n),n]));
   return `<section class="head12"><b>在车上用餐</b><p>按乘车日和票面车次查询可配送车站、截单时间和餐品。请勿临时下车买餐。</p>
    ${sourceLink('https://exservice.12306.cn/excater/index.html','铁路 12306 · 餐饮特产订餐')}</section>
    <h3>沿途城市风味</h3><p>${checked.length?'按已核对区段':gt?'按 GTFS '+national10.info.version+' 计划停站':'缺少经停资料，仅列两端'}。仅供口味参考，站内供应另查。</p>
    ${[...rows].map(([city,n])=>tile(city,`<p>${esc(Object.hasOwn(dishes,city)?dishes[city]:'暂无本地风味记录')}</p><small>${esc(station(n))}</small><div class="kLinks">${map(n,'站内餐饮')}${map(n,'本地小吃')}</div>`)).join('')}${searchNote}`;
 }
 function seat(zone,c){
   zone.innerHTML=`<section class="head12"><b>核对这节车厢</b><p>按票面和已确认的实际车厢布局填写。只做相对位置分析，未收录按车组编号核验的设施排位。</p></section>
     <form class="grid12"><label>座位号<input name="seat" value="${esc(c.seat||'')}" maxlength="5" placeholder="例如 05F" required></label>
     <label>实际布局<select name="layout"><option value="">尚未确认</option><option value="second">二等座 3 + 2</option><option value="first">一等座 2 + 2</option><option value="business">商务座 2 + 1</option><option value="other">商务座 1 + 1</option></select></label>
     ${num('车门相邻排（选填）','door',99,false,1,1)}${num('洗手间相邻排（选填）','wc',99,false,1,1)}
     <small class="full12">请按实际布局填写离自己最近的设施相邻排号。若排号不连续、特殊座席或未核对，请留空。</small></form>
     <div role="status"></div>${closeButton('seat','查看通用座位示意')}`;
   const form=zone.querySelector('form'),out=zone.querySelector('[role=status]');
   function draw(){
     const v=Object.fromEntries(new FormData(form)),s=coach08(v.layout,v.seat);
     if(!v.layout||!form.checkValidity()||!s){out.textContent='请先确认票面座位和席别布局，暂不推断位置。';return;}
     const distance=(k,label)=>{
       if(!v[k])return meta(label,'待核对',false);
       const n=Math.abs(s.row-Number(v[k]));return meta(label,n?'与相邻排相差 '+n+' 排':'与设施相邻',n>1);
     };
     out.innerHTML=tile(s.row+' 排 '+s.letter+' · '+s.location,distance('door','车门')+distance('wc','洗手间')+'<p>相邻排可能有人流或开关门声。排号差无法反映隔断和实际距离，靠窗也可能有窗框遮挡。</p>');
   }
   form.oninput=draw;form.onsubmit=e=>e.preventDefault();draw();
 }

 function bags(zone,t){
   zone.innerHTML=`<form class="grid12">
     <label>列车类别<select name="emu"><option value="130">动车组</option><option value="160" ${t.train&&!/^[GDC]/.test(t.train)?'selected':''}>其他列车</option></select></label>
     <label>旅客<select name="limit"><option value="20">普通旅客</option><option value="10">儿童</option><option value="35">外交人员</option></select></label>
     ${num('长（厘米）','w',999)}${num('宽（厘米）','h',999)}${num('高（厘米）','d',999)}${num('本件重量（千克）','mass',999)}
     ${num('其他行李合计（千克）','other',999,false,0)}
     <label>物品形状<select name="rod"><option value="">普通箱包</option><option value="1">杆状物品</option></select></label></form>
     <section class="head12" role="status"></section>
     <small>计入轮子和把手。请按实际列车类别核对，其他件需分别复查尺寸和重量。</small>
     ${tile('宠物与特殊物品',`<p>猫狗等普通宠物不可随身乘车。请通过铁路 12306 查询指定车站和车次的宠物托运、预约与检疫要求。导盲犬另按规定办理。</p>
      <p>重点旅客行动所需的折叠轮椅、随行婴儿使用的折叠婴儿车可免费携带且不计入上述限额。平衡车等需硬质包装。携带电池、喷雾等请逐条查看最新目录。</p>
      <div class="kLinks">${sourceLink('https://kyfw.12306.cn/otn/gonggao/luggage.html','12306 随身携带品')}${sourceLink('https://kyfw.12306.cn/otn/gonggao/saleTicketMeans.html?linktypeid=means6','禁限物品目录')}</div>`)}`;
   const form=zone.querySelector('form'),out=zone.querySelector('[role=status]');
   function draw(){
     const v=Object.fromEntries(new FormData(form)),rod=!!v.rod,max=rod&&v.emu==='160'?200:+v.emu;
     const label=rod?'杆长（最长边）':'三边之和',size=rod?Math.max(v.w,v.h,v.d):Math.round((+v.w+(+v.h)+(+v.d))*10)/10;
     const all=Math.round((+v.mass+(+v.other))*10)/10;
     const rules=label+' ≤ '+max+' 厘米 · 单件 ≤ 20 千克 · 每人合计 ≤ '+v.limit+' 千克';
     if(!form.checkValidity()){out.innerHTML='<b>普通免费携带限额</b><p>'+rules+'</p>';return;}
     const problems=[size>max?'尺寸超限':'',+v.mass>20?'本件超重':'',all>+v.limit?'总重量超限':''].filter(Boolean);
     out.innerHTML='<b class="'+(problems.length?'warnD12':'')+'">'+(problems.join(' · ')||'已填规格在限额内')+'</b><p>'+label+' '+size+' 厘米 · 合计 '+all+' 千克</p><small>'+rules+'。不代表物品可携带，仍须核对品类。</small>';
   }
   form.oninput=draw;form.onsubmit=e=>e.preventDefault();draw();
 }
 async function info(zone,t,c,names){
   const mapped=names.every(n=>stationIndex.has(n)),stops=legStops08(t,c);
   const gt=data12.snapshot(national10,t);
   const content=names.map((name,i)=>{
     const state=interchangeState(name),near=stationNearby(state),buses=window.BUS_DATA?.byStation?.[name];
     const n=Array.isArray(buses)?buses.length:0;
     const guide=window.guide13?.(name);
     return tile((i?'到达 · ':'出发 · ')+station(name),
       `<div data-photo="${i}"></div>${meta('附近地铁候选',near.length?near.length+' 处':'未收录',!!near.length)}
        ${meta('周边公交站',n?n+' 处':'未收录',!!n)}
        <div class="grid12"><button data-hub="${i}">站房与接驳</button><button data-inside="${i}">站内指引</button>
        ${['北京南','上海虹桥','南京南'].includes(name)&&typeof openHub13==='function'?'<button data-model="'+i+'">3D 示意</button>':''}</div>
        ${guide?'<details><summary>无障碍与换乘</summary>'+guide+'</details>':''}`);
   });
   zone.innerHTML=`<section class="head12"><b>本机离线资料</b>
    ${meta('地图',mapped?'有两端站点坐标':'站点坐标不全',mapped)}
    ${meta('时刻',c.dep&&c.arr?c.dep+' → '+c.arr:'票面待补',!!(c.dep&&c.arr))}
    ${meta('经停',stops.length?'已核对区段':gt?'GTFS 计划':'待补',!!stops.length)}
    <small>坐标仅供离线示意。公交、地铁按收录的邻近站点统计，实际换乘通道和运营时间另查。</small>
    ${t.id?closeButton('bundle','整理导出离线旅行包'):'<p>保存乘车卡后可导出旅行包。</p>'}
    </section>${content.join('')}${typeof openGuide14==='function'?closeButton('guides','查其他车站服务与外观'):''}${closeButton('refresh','重新检查本机资料')}`;
   for(const [i,n] of names.entries()){
     const target=zone.querySelector('[data-photo="'+i+'"]'),p=window.STATION_PHOTOS?.[n];
     let img=p?.img;
     if(!img&&p?.thumb)try{img=await photoStorage08(p.thumb);}catch{}
     const ready=validThumbnail08(img);
     if(target)target.innerHTML=meta('站房照片',ready?'已离线':p?.thumb?'需在站房页保存':'暂无实拍',ready);
   }
 }
 function open(id){
   const list=[trip,...record.filter(t=>!window.cancelled13?.(t))];
   let t=list.find(t=>t.id===Number(id))||trip,tab=0;
   const d=toolDialog08('出行资料','<div class="data12 kit13"><label>查看区段<select>'+list.map((v,i)=>`<option value="${i}" ${v===t?'selected':''}>${i?esc(v.day.slice(5)):'当前查询'} ${esc(v.train||'')} ${esc(v.from)} → ${esc(v.to)}</option>`).join('')+'</select></label><div class="kTabs"></div><div class="kBody"></div></div>','kit13');
   const zone=d.querySelector('.kBody'),nav=d.querySelector('.kTabs');
   let c,names;
   function draw(){
     c=daybookDefaults(t);names=[t.from,t.to].map(officialName);
     nav.innerHTML=tabs.map((s,k)=>`<button data-tab="${k}" aria-pressed="${tab===k}">${s}</button>`).join('');
     if(!tab){
       if(!names.every(Boolean)){zone.textContent='请先选定出发站与到达站。';return;}
       info(zone,t,c,names);
     }else if(tab===1)zone.innerHTML=lodging(t,c);
     else if(tab===2)zone.innerHTML=food(t,c);
     else if(tab===3)bags(zone,t);
     else seat(zone,c);
   }
   d.querySelector('select').onchange=e=>{t=list[e.target.value];draw();};
   d.addEventListener('click',e=>{
     const k=e.target.closest('button')?.dataset;if(!k)return;
     if('tab'in k){tab=+k.tab;draw();}
     if('hub'in k)openStationHub(names[k.hub]);
     if('inside'in k)openInside08(names[k.inside]);
     if('model'in k)openHub13(names[k.model]);
     if(k.action==='refresh')draw();
     if(k.action==='guides')openGuide14();
     if(k.action==='bundle')openBundle09(t.id);
     if(k.action==='seat')openSeat08(zone.querySelector('[name=seat]').value);
   });
   draw();
 }
 return {open};
})();
function openKit13(id){kit13.open(id);}

