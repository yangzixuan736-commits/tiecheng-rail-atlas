Object.assign(railIcons,{
  home:'<path d="m3 10 9-7 9 7v10H3ZM9 20v-6h6v6"/>',
  ai:railIcons.sparkle,
  camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',
  door:'<circle cx="5" cy="5" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M8 5h8a3.5 3.5 0 0 1 0 7H8a3.5 3.5 0 0 0 0 7h8"/>',
  seat:'<path d="M5 3h3v11h10v3H5ZM7 17v4m9-4v4M19 7h3v10"/>',
  sky:'<path d="M5 12a5 5 0 1 1 8 2M8 2V1m9 7h2M1 8h1m12-5 2-2M1 1l2 2M8 20a4 4 0 1 1 2-7 5 5 0 0 1 10 2 3 3 0 1 1-1 5Z"/>',
  globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>'
});
function quick08(icon,word,action){
  return `<button onclick="${esc(action)}"><i>${railIcon(icon)}</i>${esc(word)}</button>`;
}
function hubShortcut08(metro){
  selectTab('transit');
  if(metro){hubState().previous='station';hubMode('cities');}
}
function homeTools08(){
  return `<div class="shortcuts08">
    ${quick08('door','全程规划','openDoor08()')}
    ${quick08('station','查车站','hubShortcut08(false)')}
    ${quick08('metro','查地铁','hubShortcut08(true)')}
    ${quick08('camera','识列车',"openVision08('train')")}
  </div>`;
}
function personalTools08(){
  return `<div class="shortcuts08">
    ${quick08('ticket','导入车票',"openVision08('ticket')")}
    ${quick08('seat','查座位','openSeat08()')}
    ${quick08('fleet','识车收藏','showCollection08()')}
    ${quick08('metro','城市离线包','hubShortcut08(true)')}
  </div>${typeof myTools09==='function'?myTools09():''}${journalTools()}`;
}
function aiPage08(){
  return `<div class="aiScreen08">
    <div class="aiTitle07"><div class="aiGlow08" aria-hidden="true">${railIcon('ai')}</div>
      <div><h1>Kimi 出行助手</h1><p role="status" id="localMode07">${light18.mode()}</p></div></div>
    <ol class="progress07" aria-label="规划步骤"><li aria-current="step">输入需求</li><li>核对条件</li><li>比较车次</li><li>保存计划</li></ol>
    <section class="field stack ask07" aria-label="本机整理">
      <label>想去哪儿？<textarea id="request07" rows="3" maxlength="1200" placeholder="明天从北京南去上海虹桥，下午两点前到" oninput="editQuestion(this.value)">${esc(question)}</textarea></label>
      <div class="chips08"><button onclick="dictateStart12()">语音输入</button><button onclick="example08(0)">明天去上海</button><button onclick="example08(1)">周五去南京</button></div>
      <button class="primary" onclick="planAI08()">本机整理并核对 ${railIcon('angle')}</button>
      <p class="help">整理需求无需密钥。先确认日期和车站，再按本机时刻比较。</p>
    </section>
    <div class="grid08 local07"><button onclick="light18.direct()">直接选站查车</button><button onclick="planner18.open()">旅行工作台</button></div>
    ${kimiConfig()}
    <details class="extra07"><summary>更多出行工具</summary><div class="stack">
      <div class="grid08"><button onclick="planner18.plan(question)">Kimi 旅行规划</button><button onclick="planner18.assistant()">旅途助手</button><button onclick="planner18.holiday()">请假旅行</button><button onclick="planning17.guide()">旅行顾问</button></div>
      <button class="wide" onclick="copilot16.open(question)">连续规划与出行偏好</button><button class="wide" onclick="openDoor16()">门到门比价</button>
      <button class="wide" onclick="pilot15.route()">识别需求与推荐工具</button>${pilot15.history()}
      <button class="wide" onclick="openDay13(question)">按这段需求查一日往返</button><button class="wide" onclick="openGapAI14(question)">用 Kimi 规划补线旅行</button>
      ${typeof adviser12==='object'?adviser12.tools():''}
      <section class="aiActions08"><button onclick="openVision08('ticket')">${railIcon('ticket')}<b>车票导入</b><small>识别后核对信息</small></button>
      <button onclick="openVision08('train')">${railIcon('camera')}<b>拍照识车</b><small>识别特征与候选</small></button></section>
      <button class="wide" onclick="openDoor08()">从家到目的地 · 全程规划</button></div>
    </details></div>`;
}
function planAI08(){
  if(!question.trim()){msg('请先输入出行需求');document.getElementById('request07')?.focus();return;}
  page='plan';localPlan();
}
function example08(i){
  const el=document.querySelector('.aiScreen08 textarea');
  el.value=['明天从北京南到上海虹桥，下午两点前到','周五从上海虹桥去南京南，中午十二点前到'][i];
  editQuestion(el.value);document.querySelector('.aiScreen08 [onclick="planAI08()"]')?.focus({preventScroll:true});
}
function homeSky08(){
  return '<div class="speed08" aria-hidden="true"><i></i><i></i><i></i></div>';
}
