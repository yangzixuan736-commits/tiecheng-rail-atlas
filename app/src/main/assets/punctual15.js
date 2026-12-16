// Only manually checked arrival offsets. Plan alarms are kept; extra reminders require confirmation.
function openDelay15(id){
 const key='tc-punctual15',official='https://kyfw.12306.cn/otn/view/onTimeOrLate.html';
 const stamp=x=>new Date(x+28800000).toISOString().slice(0,16).replace('T',' ');
 const toMs=(day,time)=>Date.parse(day+'T'+time+':00+08:00');
 const active=()=>record.filter(t=>t.train&&!window.cancelled13?.(t)).sort((a,b)=>a.day.localeCompare(b.day));
 const identity=t=>{const c=daybookDefaults(t);return JSON.stringify([t.id,t.day,t.train,t.from,t.to,c.dep,c.arrDay,c.arr]);};
 const valid=r=>r&&typeof r.key==='string'&&Number.isSafeInteger(r.at)&&r.at>0&&r.at<=Date.now()&&Number.isInteger(r.delay)&&r.delay>=0&&r.delay<=1440&&[0,1,2].includes(r.source);
 const read=()=>{
    const rows=pref09(key,[]);
    return Array.isArray(rows)?rows.filter(valid):[];
 };
 const options=active(),sources=['12306 正晚点','车站公告','列车工作人员'];
 const t0=options.find(t=>t.id===+id)||options.find(t=>!trips13.closed(t)&&t.day>=offsetDate(-1))||options.at(-1);
 const d=toolDialog08('列车正晚点','<div class="data12 late15"></div>','punctual15');
 const q=s=>d.querySelector(s),root=q('.late15');
 const access=`<div class="grid12 late15links">${sourceLink(official,'12306 正晚点') }${sourceLink('https://www.12306.cn/index/','官网首页')}</div>
   <small>官网仅提供未来 3 小时内的正晚点参考，请以车站公告为准。铁程没有接入实时调度，不会自动提交行程。</small>`;
 root.innerHTML=`${options.length?'<label>选择乘车卡<select id="late15select">'+options.map(t=>`<option value="${t.id}" ${t===t0?'selected':''}>${esc(t.day.slice(5)+' '+t.train+' '+t.from+' → '+t.to)}</option>`).join('')+'</select></label>':''}
  <section class="head12" data-forecast></section>
  ${access}
  <div class="grid12"><label>到达站<input name="station" maxlength="32"></label><label>车次<input name="train" maxlength="8"></label></div>
  <div class="grid12"><button data-copy="station">复制到达站</button><button data-copy="train">复制车次</button></div>
  <small data-note role="status"></small><div data-entry></div>
  <button data-clear>清空本机正晚点记录</button>`;
 const entry=q('[data-entry]'),note=q('[data-note]'),head=q('[data-forecast]');
 let t,signature,chosen;
 function draw(){
   t=options.find(x=>x.id===Number(q('#late15select')?.value));
   q('[name=station]').value=stationName(t?.to||trip.to||'');q('[name=train]').value=t?.train||trip.train||'';
   for(const el of root.querySelectorAll('input[name=station],input[name=train]'))el.readOnly=!!t;
   signature=t?identity(t):'';
   if(!t){
      head.innerHTML='<b>直接查询正晚点</b><p>可以手填站名和车次。保存乘车卡后，还能对照计划记录到达晚点。</p>';
      entry.innerHTML='<button data-go>查询并保存行程</button>';return;
   }
   const c=daybookDefaults(t);
   entry.innerHTML=`<form><div class="grid12">
    <label>到站晚点（分）<input type="number" name="delta" min="0" max="1440" step="1" required inputmode="numeric" placeholder="正点填 0"></label>
    <label>核对渠道<select name="source" required><option value="">请选择</option>${sources.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select></label></div>
    <label>实际核对时间 · 北京时间<input name="checked" type="datetime-local"></label>
    <small>时间留空按保存时刻记录。仅保留每张卡最近一次手动核对，改签后需重新核对。原计划提醒保留。重新记录会取消上次追加的预计到站提醒，需要重新确认。</small>
    <button class="primary wide">记录这次核对</button><small role="status" data-answer></small></form><div data-next></div>`;
   const f=q('form');
   f.onsubmit=e=>{
     e.preventDefault();const status=q('[data-answer]');
     if(!current())return status.textContent='乘车卡发生变化，请重新打开。';
     const v=f.elements.checked.value,at=v?Date.parse(v+':00+08:00'):Date.now();
     const row={key:signature,at,delay:+f.elements.delta.value,source:+f.elements.source.value};
     if(!valid(row))return status.textContent='请填写有效分钟数和不晚于当前的核对时间。';
     if(row.source===0&&toMs(c.arrDay,c.arr)-at>10800000)return status.textContent='距离计划到站超过 3 小时，请核对官网查询范围、时间及记录来源。';
     if(chosen&&Math.floor(chosen.at/60000)>Math.floor(at/60000))return status.textContent='这比已记录的核对时间更早，请核实。';
     const ids=new Set(active().map(identity));ids.delete(signature);
     try{
       const rows=[...read().filter(r=>ids.has(r.key)),row];
       localStorage.setItem(key,JSON.stringify(checkBackupPrivacy(rows)));f.reset();
       window.dispatchEvent(new Event('delay16'));refresh();status.textContent='已保存在本机，保留计划提醒。';head.scrollIntoView({block:'center'});
     }catch{status.textContent='保存失败，请检查隐私字段和存储空间。';}
   };
   refresh();
 }
 function current(){return active().some(x=>x.id===t?.id&&identity(x)===signature);}
 function refresh(){
   if(!t)return;
   const c=daybookDefaults(t),eta=toMs(c.arrDay,c.arr),next=relatedRebookLegs(active(),t).next;
   chosen=read().find(r=>r.key===signature);
   const age=chosen?Math.floor((Date.now()-chosen.at)/60000):0;
   head.innerHTML=`<div class="split12"><b>${esc(t.train)} · ${esc(stationName(t.to))}站</b><span>${chosen?'手动记录':'待核对'}</span></div>
    <strong>${chosen?chosen.delay?'晚点 '+chosen.delay+' 分钟':'正点':'尚无核对记录'}</strong>
    <p>${Number.isFinite(eta)?'计划到达 '+stamp(eta)+(chosen&&age<180?'<br>预计到达 '+stamp(eta+chosen.delay*60000):''):'请在乘车卡补齐到达时间'}</p>
    ${chosen?'<small>'+sources[chosen.source]+' · '+stamp(chosen.at)+' 核对</small>':''}
    ${reliable17.reminderPreview(t)}
    ${chosen?'<div class="grid12"><button data-undo17>撤回本次记录</button><button data-share17>接站说明</button></div>':''}
    ${age>=15?'<small class="warnD12">距上次核对已有 '+age+' 分钟，建议再次查询。</small>':''}`;
   q('[data-next]').innerHTML=chosen&&age<180&&Number.isFinite(eta)?`<section class="card12"><b>按这次记录试算</b>
    <p>${next?'下一段 '+esc(next.train)+' · '+esc(next.from)+' 发车':'末班地铁按行程最后一站核对'}</p>
    ${next?'<button data-nextstep>代入换乘倒计时</button>':''}
    <button data-timeline>代入时间轴与末班风险</button>
    <small>逐段采用有效的到达晚点。后段发车按原计划计算，请核实地铁方向。</small></section>`:'';
 }
 const apply=(f,k,v)=>{const x=f?.elements[k];if(!x)return;x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}));};
 root.onclick=async e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.copy){
     const x=q('[name='+b.dataset.copy+']'),s=x.value.trim();
     if(!s)return note.textContent='请先填写查询条件。';
     try{checkBackupPrivacy(s);}catch{return note.textContent='请核对输入内容。';}
     try{
       if(window.RailAndroid?.copyConditions)RailAndroid.copyConditions(s);else await navigator.clipboard.writeText(s);
       note.textContent='已复制 '+s;
     }catch{x.select();note.textContent='请长按上方文字复制。';}
   }
   if(b.hasAttribute('data-share17')){if(current())reliable17.pickup(t);return;}
   if(b.hasAttribute('data-adjust17')){
     const on=b.dataset.adjust17==='1';
     note.textContent=reliable17.adjust(t,on,chosen)?(on?'请核对系统通知状态。':'已撤回追加提醒，原提醒保留。'):'记录变化或已过时，请重新核对。';
     refresh();return;
   }
   if(b.hasAttribute('data-undo17')){
     if(!current()||!chosen)return;
     try{
       const list=read().filter(r=>r.key!==signature||r.at!==chosen.at);
       localStorage.setItem(key,JSON.stringify(list));window.dispatchEvent(new Event('delay16'));refresh();
       note.textContent='已撤回核对记录和追加提醒，原提醒保留。';
     }catch{note.textContent='撤回失败，请检查本机存储。';}
     return;
   }
   if(b.hasAttribute('data-clear')){
     try{localStorage.removeItem(key);refresh();window.dispatchEvent(new Event('delay16'));note.textContent='本机核对记录已清除。';}catch{note.textContent='清除失败，请检查存储权限。';}
   }
   if(b.hasAttribute('data-go')){closeRailDialog(d);go('plan');return;}
   if(!b.matches('[data-nextstep],[data-timeline]'))return;
   if(!current()||!chosen||Date.now()-chosen.at>=10800000||!read().some(r=>r.key===signature&&r.at===chosen.at&&r.delay===chosen.delay)){
     note.textContent='记录有变化，请重新打开。';return;
   }
   if(b.hasAttribute('data-nextstep')){
      const next=relatedRebookLegs(active(),t).next;if(!next)return;
      openTransfer13(t.id);const f=document.querySelector('#transfer13 form');
      if(+f?.elements.first.value===t.id&&+f.elements.next.value===next.id)apply(f,'delay',chosen.delay);
   }else{
      const n=t.connection?(groupedConnections().get(t.connection.id)||[t]).filter(v=>!window.cancelled13?.(v)).findIndex(v=>v.id===t.id):0;
      openTimeline15(t.id);const f=document.querySelector('#timeline15 form');
      apply(f,'delay'+n,chosen.delay);
      const x=f?.elements['delay'+n];if(x)x.closest('details').open=true;
   }
 };
 if(q('select'))q('select').onchange=()=>{note.textContent='';draw();};
 draw();
 const timer=setInterval(()=>{if(!d.open||!d.isConnected)clearInterval(timer);else refresh();},60000);
 d.addEventListener('close',()=>clearInterval(timer),{once:true});
}
