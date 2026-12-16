// Local intent recognition plus optional Kimi routing. Only local functions may be suggested.
const pilot15=(()=>{
 const modes=[
  ['补线旅行','按未乘区段和往返时限匹配',/补线|没坐过|没乘|未坐过|未乘/,()=>openGapAI14(question)],
  ['同乘规划','比较两位旅客的上下车区段',/同行|同乘|一起坐|同一辆/,()=>openTogether15()],
  ['候补决策','核对候补截止和备用票',/候补|备用票/,()=>openWait15()],
  ['退改费用','按时间和适用规则试算',/退票|改签|退改/,()=>openRefund15()],
  ['正晚点核对','通过铁路 12306 查询，再记录到站变化',/正晚点|查晚点|准点|查.*晚点/,()=>openDelay15()],
  ['换乘诊断','输入晚点和换乘预留，核对余量',/晚点|延误|赶上|赶不|误车|接不上/,()=>{
    const t=currentJourneys().selected?.t;openTransfer13(t?.id);
    const mins=question.match(/(?:晚点|延误)\s*(\d{1,3})\s*分/);
    const d=document.querySelector('#transfer13[open]'),el=d?.querySelector('input[name=delay]');
    if(mins&&el&&/晚点/.test(el.closest('label')?.textContent||'')){el.value=mins[1];el.dispatchEvent(new Event('input',{bubbles:true}));}
  }],
  ['周末旅行','在本机确认预算与日期，筛选往返',/周末|周五.*周日|两天|过夜/,()=>openWeekend12(question)],
  ['一日往返','核对到达及回家时限',/一日|当天来回|当天返回|当日往返|晚上.*回/,()=>openDay13(question)],
  ['票价比较','只用有效报价核算预算',/便宜|票价|省钱|最低价|预算/,()=>openPrice15()],
  ['车票导入','选择截图并遮挡个人资料',/订单|车票截图|票据/,()=>openVision08('ticket')],
  ['拍照识车','选择照片并确认是否发给 Kimi',/识车|识别.*车|识别.*涂装|列车照片/,()=>openVision08('train')],
  ['铁路百科','从本机图鉴查找车型及技术资料',/CRH?\d|车型|百科|区别|原理/i,()=>{
    adviser12.guide('wiki');
    const e=document.querySelector('#guide12 form input');if(e){e.value=question.match(/CRH?\d[A-Z0-9-]+/i)?.[0]||question.slice(0,50);e.form.requestSubmit();}
  }],
  ['年度旅行报告','汇总乘车里程与个人足迹',/年度|年报|今年|年度总结/,()=>adviser12.guide('year')],
  ['车窗讲解','按选定行程查看沿线工程',/车窗|桥梁|工程|风景|窗外/,()=>adviser12.scenery()],
  ['出行检查','检查换乘、时刻及行程冲突',/出行检查|冲突|检查.*行程|出行体检|行程诊断/,()=>adviser12.guide('check')],
  ['乘车中心','计划进度与前台 GPS 实测分开显示',/速度|仪表|到站提醒|下一站/,()=>openRide15()],
  ['全程时间轴','整理已保存的行程和接驳',/时间轴|接驳|最后一班|末班/,()=>openTimeline15()],
  ['铁路行程','整理车站与日期，再核对车次',/./,()=>{page='plan';localPlan();}]
 ];
 let recent=[];
 const local=s=>modes.map((m,i)=>m[2].test(s)?i:-1).filter(n=>n>=0);
 function open(n){
   if(!Number.isInteger(n)||!modes[n])return;
   recent=[n,...recent.filter(v=>v!==n)].slice(0,5);
   const el=document.querySelector('.recents15');if(el)el.outerHTML=history();
   modes[n][3]();
 }
 function history(){
   return `<div class="recents15" ${recent.length?'':'hidden'}>${recent.length?'<small>本次使用过的工具</small>':''}${recent.map(n=>`<button onclick="pilot15.open(${n})">${modes[n][0]}</button>`).join('')}</div>`;
 }
 function route(){
  const raw=question.trim();
  if(!raw)return msg('请先描述你的需求');
  try{checkBackupPrivacy(raw);}catch{return msg('请移除疑似密钥后再试');}
  const intent=local(raw),d=toolDialog08('Kimi · 行程工具',`<section class="mod12"><article class="tile12"><small>你的需求</small><p>${esc(raw)}</p></article>
   <button class="wide" onclick="copilot16.open(question)">连续规划与偏好 ›</button><div class="choose15"></div><div role="status">已在本机匹配，选择工具后再核对信息。</div>
   <button class="wide" data-route15>请 Kimi 再判断一次</button>
   <small>点击后会发送上方文字及工具名称至 Kimi。请先去除姓名、证件等个人信息，可能产生费用。不会发送定位、相册、订单或个人记录。</small></section>`,'pilot15');
  const box=d.querySelector('.choose15'),status=d.querySelector('[role=status]'),b=d.querySelector('[data-route15]');
  const cards=list=>{
    box.innerHTML=list.map((i,j)=>`<button data-mode="${i}"><i>0${j+1}</i><span><b>${modes[i][0]}</b><small>${modes[i][1]}</small></span>${railIcon('angle')}</button>`).join('');
    box.querySelectorAll('button').forEach(item=>item.onclick=()=>{if(question.trim()!==raw)return msg('条件已变化，请重新核对');closeRailDialog(d);open(+item.dataset.mode);});
  };
  cards(intent.slice(0,4));
  b.onclick=async()=>{
    if(/(?:\d[ -]?){11}|身份证|订单号|乘车人/.test(raw)){status.textContent='疑似有个人信息，仅在本机处理。';return;}
    if(!key){status.textContent='先在「连接 Kimi」中填写本次密钥，也可以直接使用上方工具。';return;}
    b.disabled=true;status.textContent='Kimi 正在匹配行程工具…';
    try{
     const result=await reason12('仅返回 JSON 对象 {"index":工具编号整数}。不提供车次、价格或日期。根据下列文字选择一个最相关工具。工具 '+JSON.stringify(modes.map((v,i)=>[i,v[0]]))+'，用户描述 '+JSON.stringify(raw));
     if(!d.open)return;
     if(!Number.isInteger(result.index)||!modes[result.index])throw Error();
     cards([result.index,...intent.filter(i=>i!==result.index)].slice(0,4));status.textContent='首项由 Kimi 推荐，实际信息以工具内可查资料为准。';
    }catch{status.textContent='未收到可用的工具选择，保留本机匹配结果。';}
    finally{b.disabled=false;}
  };
 }
 return {route,history,open,local,clear:()=>{recent=[];}};
})();
