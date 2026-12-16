// Optional Kimi classifies intent. Timetables, money and subsequent writes stay in local tools.
const copilot16=(()=>{
 const key16='tc-intent16',defaults={station:'',start:'07:00',reserve:20,cross:90,window:false,fuxing:false,direct:true};
 function read(){
   const v=pref09(key16,{}),p={...defaults};
   if(stationBook.some(s=>s[0]===v.station))p.station=v.station;
   if(typeof v.start==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v.start))p.start=v.start;
   for(const k of ['reserve','cross'])if(Number.isInteger(v[k])&&v[k]>=1&&v[k]<=360)p[k]=v[k];
   for(const k of ['window','fuxing','direct'])if(typeof v[k]==='boolean')p[k]=v[k];
   return p;
 }
 const reserve=same=>Math.min(360,read()[same?'reserve':'cross']+(typeof travel18==='object'?travel18.extra():0));
 function ticketHint(){
   const p=read(),flags=[p.fuxing?'复兴号 · 请核实当日配属':'',p.window?'靠窗 · 核对实际座席图':''].filter(Boolean);
   return flags.length?'<p class="wish16">偏好　'+flags.join('　')+'</p>':'';
 }
 function start(text){
  const p=read(),q=weekend12.parse(text);
  const day=offsetDate(0);
  if(p.station&&!/从.{1,10}(?:出发|去|到|坐)/.test(text))q.city=range09.city(p.station);
  if(!/早|中午|晚|下午|凌晨/.test(text))q.start=p.start;
  const relativeDays=String(text).match(/今天|明天|后天/g)||[];
  const dayOf=v=>offsetDate(['今天','明天','后天'].indexOf(v));
  if(relativeDays.length)q.day=dayOf(relativeDays[0]);
  if(relativeDays.length>1)q.back=dayOf(relativeDays[1]);
  if(relativeDays.length===1&&!/周|星期|礼拜/.test(text))q.back=q.day;
  if(/当[天日]|一日|同日/.test(text))q.back=q.day;
  if(q.back<q.day||q.back<day)q.back=q.day;
  q.preferred=p.station;
  return q;
 }
 const flows=[
  ['周末摄影与往返','核对日期、预算和出发站，再从时刻表匹配往返城市。',/周末|周[六日天]|摄影|拍照|旅行|游玩/,s=>weekend12.open(s,start(s))],
  ['定点一日往返','按去程时限、返程和接驳筛选。',/一日|往返|回来|当天/,s=>openDay13(s)],
  ['门到门规划','比较最终到达时间、全程费用与接驳。',/预算|省钱|打车|便宜|费用|地铁|接驳|到达|少走/,(_,v)=>openPlanner11('direct',true,v)],
  ['出行应急','选择行程，核对晚点、换乘和后续方案。',/错过|延误|误车|晚点|停运|赶不/,()=>openRescue16()],
  ['联程导入','粘贴已去除个人信息的车票文字，在本机校对。',/导入|多段|联程|粘贴|换座/,()=>openBatch16()],
  ['车次规划','按本轮输入查火车到站时间。',/去|到|坐|出发|车次/,s=>{editQuestion(s);go('plan');localPlan();}],
  ['Kimi 旅行顾问','按已选资料整理旅程、车站和摄影建议。',/日记|讲解|顾问|复盘/,()=>planning17.guide()],
  ['改签决策','核对换站、前后段衔接与票价变化。',/改签|换车次/,()=>planning17.change()],
  ['通勤管理','跟踪常坐班次及备用车次。',/上班|通勤|下班/,()=>planning17.commute()]
 ];
 function open(text=''){
  const v=read(),id='assist16';
  const d=toolDialog08('星河 · 连续规划',`<section class="mod12 pilot16"><div class="steps16"><b>偏好</b><i></i><b>查车</b><i></i><b>比较</b><i></i><b>保存</b></div>
   <label>出行需求<textarea maxlength="300" rows="3" placeholder="周六从南京出发，想拍照，当天回来，预算 500 元">${esc(String(text||'').slice(0,300))}</textarea></label>
   <form><details ${text?'':'open'}><summary>我的出行偏好 · 仅本机</summary><label>常用出发站<input name="station" placeholder="例如 南京南" maxlength="30" value="${esc(v.station)}"></label>
   <label>旅行最早发车<input name="start" type="time" value="${v.start}" required></label><div class="grid08"><label>同站预留（分）<input name="reserve" type="number" min="1" max="360" required value="${v.reserve}"></label><label>跨站预留（分）<input name="cross" type="number" min="1" max="360" required value="${v.cross}"></label></div>
   ${[['window','靠窗'],['fuxing','复兴号'],['direct','优先直达']].map(([k,n])=>'<label class="prefToggle09">'+n+'<input name="'+k+'" type="checkbox" '+(v[k]?'checked':'')+'></label>').join('')}
   <small>常用站和时间用于往返旅行，预留用于换乘。车型和座位在核票时提示，不能保证配属或余票。</small>
   <div class="grid08"><button type="button" data-clear>删除偏好</button><button type="submit">保存偏好</button></div></details></form>
   <div class="grid08"><button data-local class="primary">本机整理</button><button data-ai>请 Kimi 规划</button></div>
   <small>点击 Kimi 时向 Moonshot 发送本轮文字、工具名称及上次整理的车站、日期、时限、预算和排序，可能计费。请移除详细地址、姓名、证件和订单资料。</small>
   <div class="grid08"><button data-reset17>清除对话条件</button><button data-guide17>旅行顾问</button></div>
   <small data-recap17></small><p role="status"></p><div data-plan17></div><div data-choices></div></section>`,id);
  const q=s=>d.querySelector(s),f=q('form'),t=q('textarea'),r=q('[role=status]'),box=q('[data-choices]'),ask=q('[data-ai]');
  let seq=0;
  function reset(){seq++;box.replaceChildren();q('[data-plan17]').replaceChildren();r.textContent='';ask.disabled=false;}
  const context=planning17.session(d,reset);
  f.oninput=t.oninput=reset;
  f.onsubmit=e=>{
    e.preventDefault();const fields=f.elements;
    const p={station:stationName(fields.station.value.trim()),start:fields.start.value,reserve:+fields.reserve.value,cross:+fields.cross.value};
    if(p.station&&!stationBook.some(s=>s[0]===p.station)){r.textContent='请填写本机收录的完整车站名。';return;}
    for(const k of ['window','direct','fuxing'])p[k]=fields[k].checked;
    try{localStorage.setItem(key16,JSON.stringify(checkBackupPrivacy(p)));window.dispatchEvent(new Event('reserve17'));q('details').open=false;r.textContent='已保存，换乘计时将使用新预留。';}catch{r.textContent='无法保存偏好。';}
  };
  q('[data-clear]').onclick=()=>{try{localStorage.removeItem(key16);window.dispatchEvent(new Event('reserve17'));closeRailDialog(d);open(t.value);msg('已清除出行偏好');}catch{msg('未能清除');}};
  async function plan(ai){
   reset();const current=seq,s=t.value.trim();if(!s){r.textContent='请先输入需求。';return;}
   try{checkBackupPrivacy(s);}catch{r.textContent='请移除疑似密钥后再试。';return;}
   let rank='',order=flows.map((f,i)=>f[2].test(s)?i:-1).filter(i=>i>=0);
   if(!order.length)order=[5,0];
   if(!read().direct&&order.includes(5)&&/换乘|中转/.test(s))order.unshift(2);
   if(/(?:去|前往|到)[\u3400-\u9fff]{2,7}[，,。\s]/.test(s)&&/当[日天]|一日|往返/.test(s)&&!/拍照|摄影/.test(s))order.unshift(1);
   r.textContent='已在本机匹配，点选方案后核对具体条件。';
   if(ai){
    if(!key){r.textContent='未连接 Kimi，已改用本机匹配。';}
    else if(/(?:\d[ -]?){11}|身份证|订单号|乘车人|sk-/i.test(s)){r.textContent='可能含个人信息，仅在本机处理。';}
    else{
     ask.disabled=true;r.textContent='Kimi 正在理解出行需求…';
     try{
      const a=await reason12('从编号表选择一至三项建议操作，返回 JSON {"steps":[0],"rank":""}。只有本轮明确更改排序才从下表选 rank 键。不得生成车次、票价、时刻或链接。排序 '+JSON.stringify(planning17.orders)+' 操作 '+JSON.stringify(flows.map(([n],i)=>[i,n]))+' 上轮条件 '+JSON.stringify(context.existing())+' 本轮输入 '+JSON.stringify(s));
      if(!d.open||seq!==current)return;
      if(!Array.isArray(a.steps)||!a.steps.length||a.steps.length>3||a.steps.some(n=>!Number.isInteger(n)||!flows[n]))throw Error();
      if(typeof a.rank==='string'&&Object.hasOwn(planning17.orders,a.rank))rank=a.rank;
      order=[...a.steps,...order];r.textContent='Kimi 已推荐步骤。车次和费用由本机工具核对。';
     }catch{if(seq!==current||!d.open)return;r.textContent='Kimi 暂不可用，已保留本机匹配。';}
     finally{if(seq===current)ask.disabled=false;}
    }
   }
   const follow=!!context.existing(),v=context.render(s,rank);
   if(follow&&!/当天|往返|回来|周末|日记|改签|通勤/.test(s))order.unshift(2);
   const list=[...new Set([...order,0,2])].slice(0,3);
   box.innerHTML=ticketHint()+list.map((n,i)=>`<button class="step16" data-step="${n}"><b>0${i+1}</b><span>${flows[n][0]}<small>${flows[n][1]}</small></span>${railIcon('angle')}</button>`).join('');
   box.querySelectorAll('button').forEach(el=>el.onclick=()=>{if(s!==t.value.trim())return;const n=+el.dataset.step;if(n===5)closeRailDialog(d);flows[n][3](s,v);});
  }
  q('[data-local]').onclick=()=>plan(false);ask.onclick=()=>plan(true);
  if(text)plan(false);
 }
 return {open,read,start,reserve,ticketHint};
})();

