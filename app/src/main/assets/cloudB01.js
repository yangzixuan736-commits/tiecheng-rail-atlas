// B01 is an on-demand capability check. No profile, automatic probe, storage or login.
window.cloudB01=(()=>{
 const features={account:'云端账号',sync:'行程同步',ai:'托管 AI',entitlements:'会员权益',orders:'订单服务'};
 let current=null;

 function entry(){
  return '<button class="cloudEntryB01" data-cloud-b01 onclick="cloudB01.open()"><span>云服务</span><small>默认关闭　›</small></button>';
 }

 function newId(){
  const b=crypto.getRandomValues(new Uint8Array(16));
  b[6]=b[6]&15|64;b[8]=b[8]&63|128;
  return Array.from(b,(byte,i)=>([4,6,8,10].includes(i)?'-':'')+byte.toString(16).padStart(2,'0')).join('');
 }

 function cancel(s){
  if(!s?.id)return;
  s.id=null;clearTimeout(s.timer);
  try{s.bridge.cloudStopB01();}catch{}
 }

 function paint(s,status,message){
  s.panel.dataset.status=status;
  s.title.textContent=message;
  s.button.disabled=status==='busy';
  s.button.hidden=!s.toggle.checked;
  s.button.textContent=status==='ready'?'重新检查':'重试';
  s.list.replaceChildren();
  if(status==='ready'){
   for(const label of Object.values(features)){
    const line=document.createElement('li'),value=document.createElement('span');
    line.dataset.feature='';
    line.textContent=label;value.textContent='未开放';
    line.append(value);s.list.append(line);
   }
  }
 }

 function check(s){
  if(current!==s||!s.d.open||s.toggle.disabled||!s.toggle.checked||s.id)return;
  paint(s,'busy','检查中…');
  try{
   const id=newId();
   s.id=id;
   s.timer=setTimeout(()=>{
    if(current!==s||s.id!==id)return;
    cancel(s);
    paint(s,'failed','连接超时，本地功能可继续使用。');
   },5000);
   s.bridge.cloudProbeB01(id);
  }catch{
   cancel(s);
   paint(s,'failed','当前无法检查连接。');
  }
 }

 function receive(id,code,text){
  const s=current;
  if(!s?.id||s.id!==id||!s.d.open||!s.toggle.checked)return;
  s.id=null;clearTimeout(s.timer);
  if(code===503)return paint(s,'failed','服务未就绪，请稍后重试。');
  if(code!==200)return paint(s,'failed','未能连接本机服务。检查服务和调试连接后重试。');
  try{
   const v=JSON.parse(text),flags=v.data?.capabilities;
   if(v.api_version==='v1'&&v.request_id===id&&v.time?.endsWith('Z')&&Number.isFinite(Date.parse(v.time))&&
      !v.error&&flags&&Object.keys(flags).length===Object.keys(features).length&&
      Object.keys(features).every(k=>flags[k]===false)){
    paint(s,'ready','已连接本机服务，以下功能尚未开放。');
    return;
   }
  }catch{}
  paint(s,'failed','服务响应无效，请核对版本后重试。');
 }

 function open(){
  cancel(current);
  const bridge=window.RailAndroid;
  let mode;
  try{mode=bridge?.cloudModeB01?.();}catch{}
  const local=mode==='local'&&typeof bridge?.cloudProbeB01==='function';
  const label=local?'本机联调':mode==='release'?'发布版':'离线模式';
  const d=toolDialog08('云服务',`<section class="cloudPanelB01">
   <div class="cloudSummaryB01"><small>${label}</small>
    <label>启用本次连接<input type="checkbox" data-enable role="switch" ${local?'':'disabled'}></label>
    <p role="status" aria-live="polite"></p>
   </div>
   <ul aria-label="云端能力"></ul>
   <button class="primary wide" data-retry hidden>重试</button>
   <p>${local?'开启后只向本机服务查询功能状态。仅发送随机请求标识，关闭面板即断开。':'当前版本未启用云端连接，无需登录。'}</p>
   <p>查车、铁路地图和乘车卡仍可离线使用。此处不上传行程、位置或 Kimi 密钥，也不影响自带密钥模式。</p>
  </section>`,'cloudB01');
  const panel=d.querySelector('.cloudPanelB01');
  const s={bridge,d,panel,title:panel.querySelector('[role=status]'),list:panel.querySelector('ul'),
   button:panel.querySelector('[data-retry]'),toggle:panel.querySelector('[data-enable]')};
  current=s;
  paint(s,'off',local?'已关闭，开启后检查服务状态。':'未配置云服务地址。');
  s.toggle.onchange=()=>{
   if(s.toggle.checked)check(s);
   else{cancel(s);paint(s,'off','已关闭，未同步任何资料。');}
  };
  s.button.onclick=()=>check(s);
  d.addEventListener('close',()=>{
   cancel(s);if(current===s)current=null;
  },{once:true});
 }
 return {entry,open,receive};
})();
