// Static orientation guides. Never invent gate assignments or a facility's location.
function openInside08(name){
  const base=String(name||'').trim().replace(/站$/,'');
  const station=base+'站';
  const guides={
    '北京南':{
      floors:[['2F','高架候车厅','东、西进站口 · 候车检票'],['1F','地面层','南北进站通道 · 铁路站台'],['B1','换乘大厅','铁路到达 · 部分快速进站口'],['B2','地铁站台','地铁 4 号线'],['B3','地铁站台','地铁 14 号线']],
      arrival:2,
      entry:'从地铁到达 B1 换乘大厅，跟随铁路进站标识前往高架候车层。乘车抵达高架落客区时，可从开放的东、西入口进入。',
      wait:'主要候车区在 2F。B1 有部分快速进站口，请先核实适用车次、时间和入口状态。',
      exit:'从 1F 站台下至 B1 到达大厅。转地铁请分清 4 号线和 14 号线指示，乘公交请核对站外最新站牌。'
    },
    '上海虹桥':{
      floors:[['2F','高架候车厅','南北落客平台 · 候车检票'],['1F','地面层','东西进站广厅 · 铁路站台'],['B1','地下到达层','南北到达口 · 地铁站厅']],
      arrival:2,
      entry:'从地铁虹桥火车站进入地下通廊后，沿铁路出发标识前往进站广厅或高架候车厅。高架南、北落客平台仅部分入口开放。',
      wait:'铁路候车区在高架层中部。需要帮助可找“心尚”服务站或综合服务中心。',
      gate:'候车厅北侧为 A 区，南侧为 B 区。请在大屏核对车次、分区、检票口和停止检票时间。',
      exit:'到达旅客按出口指引下至 B1。地铁站厅位于南北到达口之间，注意区分铁路车站与虹桥机场。',
      wc:'高架候车厅设有卫生间。先沿悬挂的卫生间标识寻找，若需无障碍设施可咨询服务站。',
      power:'高架候车厅曾设“互联网智能 e 站”提供充电服务。当前点位与可用性待核实，请向服务站确认。'
    },
    '广州南':{
      floors:[['3F','高架出发层','候车厅 · 检票口 · 综合服务中心'],['2F','铁路站台层','列车到发 · 转乘指引'],['1F','地面到达层','铁路到达口 · 地铁进出口']],
      arrival:2,
      entry:'地铁到站后按铁路出发标志前往进站通道，主要候车厅在 3F。自驾送站可按东西两侧高架落客平台的现场指引进入。',
      wait:'主要候车大厅在 3F，可向综合服务中心咨询。部分车次可能安排在其他区域，请以进站提示为准。',
      gate:'请同时核对车次、检票口编号和 A/B 分区。检票后按引导下到 2F 铁路站台。',
      exit:'从 2F 铁路站台下至 1F 到达大厅。前往地铁时先确认线路，广州 22 号线站区靠东广场，佛山 2 号线站区靠西广场。'
    }
  };
  const guide=Object.hasOwn(guides,base)?guides[base]:null;
  const services=[
    ['进站口',guide?.entry||'先核对车票上的完整站名。到站后选择已开放的铁路进站口，按现场引导接受安检。'],
    ['候车厅',guide?.wait||'通过安检后查看候车区分布图，按车次查找所属候车厅。'],
    ['检票口',guide?.gate||'在候车厅大屏核对车次、开车时间与检票口。临时变更请留意广播和屏幕。'],
    ['卫生间',guide?.wc||'本站卫生间位置尚未核实。请查看当前楼层导向牌上的卫生间图标，或询问服务台。'],
    ['充电区',guide?.power||'本站充电点位置尚未核实。请查看候车区设施导览，或向服务台确认有无可用插座和充电设备。']
  ];
  const paths=[
    [['进站',services[0][1]],['候车',services[1][1]],['检票',services[2][1]]],
    [['下车','下车先核对下一程的车站、车次与发车时间。跨站换乘需先出站，预留市内交通和安检时间。'],
     ['同站换乘','先找“便捷换乘”指示或询问站台工作人员，确认当天是否开放、是否适合你的车次。'],
     ['下一程',services[2][1]]],
    [['下车','核对站名，带齐随身物品，留意到达出口标识。'],
     ['出站',guide?.exit||'跟随到达出口标识，核对出站口和站前广场名称后再约接站地点。'],
     ['接驳','按选定的地铁或公交线路核对出口与行车方向。关闭本页后，可在“接驳”查看周边站点。']]
  ];
  let mode=0,selected=-1;
  const d=railDialog('inside08');
  d.setAttribute('aria-label',station+'站内服务');
  d.innerHTML=`<div class="insHead"><span><small>站内指南</small><h2>${esc(station)}</h2></span><button data-close>关闭</button></div>
    <div class="insNav">${['出发','换乘','到达'].map((t,i)=>`<button data-mode="${i}">${t}</button>`).join('')}</div>
    <div class="insFloors"></div>
    <h3>找设施</h3><div class="insNav insFacilities">${services.map(([t],i)=>`<button data-item="${i}">${t}</button>`).join('')}</div>
    <div class="insTarget" aria-live="polite"></div><h3>出行步骤</h3>
    <div class="insPath"></div>
    <button class="wide" data-service>打开铁路 12306 ↗</button>
    <p class="insMeta">可通过铁路 12306 查询车站服务或咨询客服。站内布局为静态参考，具体入口、检票口和设施开放情况以车站大屏及现场指引为准。</p>
    ${guide?`<a href="https://zh.wikipedia.org/wiki/${encodeURIComponent(station)}" rel="noreferrer noopener">楼层资料 · 维基百科《${esc(station)}》↗</a>`:''}`;
  function redraw(){
    for(const b of d.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',+b.dataset.mode===mode);
    for(const b of d.querySelectorAll('[data-item]'))b.setAttribute('aria-pressed',+b.dataset.item===selected);
    const focus=selected>=0?(selected===0||selected>2&&!guide?.wc?-1:0):mode===0?0:mode===2?guide?.arrival:-1;
    d.querySelector('.insFloors').innerHTML=guide?guide.floors.map(([n,title,desc],i)=>`<div class="${i===focus?'insOn':''}"><strong>${n}</strong><span><b>${title}</b><small>${desc}</small></span></div>`).join(''):'<p>暂未收录本站楼层图。以下为通用乘车指引。</p>';
    d.querySelector('.insTarget').innerHTML=selected>=0?`<p><b>${services[selected][0]}　</b>${services[selected][1]}</p>`:'';
    d.querySelector('.insPath').innerHTML=paths[mode].map(([t,desc],i)=>`<div><strong>${i+1}</strong><span><b>${t}</b><p>${desc}</p></span></div>`).join('');
  }
  d.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-close'))closeRailDialog(d);
    else if(b.hasAttribute('data-service'))booking();
    else if(b.hasAttribute('data-item')){
      selected=selected===+b.dataset.item?-1:+b.dataset.item;redraw();
      if(selected>=0)d.querySelector('.insTarget').scrollIntoView({block:'nearest'});
    }else if(b.hasAttribute('data-mode')){mode=+b.dataset.mode;selected=-1;redraw();}
  };
  redraw();showRailDialog(d);
}
