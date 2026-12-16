// Time only the three actions the passenger confirms. No background location,
// camera, account, contact detail, train number or ticket identifier is needed.
const transfer14=(()=>{
 const key='tc-transfer14',sessionKey='tc-progress14',range=8*3600000;
 const modes=['轻装','带大件行李','长辈同行','行李与长辈同行','带孩子','行动不便'];
 const labels=['已下车','进入通道','到检票口'];
 const day=t=>new Date(t+28800000).toISOString().slice(0,10);
 const clock=t=>new Date(t+28800000).toISOString().slice(11,19);
 const mins=t=>Math.floor((t+28800000)/60000);
 const duration=n=>Math.floor(n/60)+' 分 '+String(n%60).padStart(2,'0')+' 秒';
 const validName=n=>typeof n==='string'&&/^[\u3400-\u9fffA-Za-z0-9·（）() -]{1,32}$/.test(n)&&!/\d{5}/.test(n);
 const validMode=n=>Number.isInteger(n)&&n>=0&&n<modes.length;
 const validTime=t=>Number.isSafeInteger(t)&&t>946656000000&&t<4102416000000;
 const valid=r=>validName(r?.a)&&validName(r?.b)&&validMode(r.mode)&&validTime(r.id)&&
   Number.isInteger(r.total)&&Number.isInteger(r.walk)&&r.total>=30&&r.total<=range/1000&&r.walk>=0&&r.walk<=r.total;
 function read(){
   const parsed=JSON.parse(localStorage.getItem(key)||'[]');
   if(!Array.isArray(parsed)||!parsed.every(valid))throw Error('样本存储异常，请检查本机资料。');
   return parsed.slice(-180);
 }
 function write(rows){
   if(!rows.every(valid))throw Error('样本不完整');
   if(typeof checkBackupPrivacy==='function')checkBackupPrivacy(rows);
   localStorage.setItem(key,JSON.stringify(rows.slice(-180)));
   window.dispatchEvent(new Event('transfer14change'));
 }
 function stats(items,a,b,mode,lead=5){
   const list=items.filter(r=>r.a===a&&r.b===b&&r.mode===mode&&valid(r)).sort((a,b)=>b.id-a.id).slice(0,20);
   if(!list.length)return {count:0};
   const time=list.map(r=>r.total).sort((x,y)=>x-y),n=time.length;
   const high=time[Math.ceil(.75*n)-1];
   return {count:n,typical:Math.round((time[Math.floor((n-1)/2)]+time[Math.floor(n/2)])/2),high,reserve:n>=3?Math.ceil(high/60)+lead:null};
 }
 function history(){
   const d=toolDialog08('我的换乘耗时','<div class="data12 learning14"></div>','samples14');
   const root=d.querySelector('.learning14');
   let site='',mode=-1;
   const title=v=>v.a===v.b?v.a+'站':v.a+'站 → '+v.b+'站';
   function draw(){
     let rows;
     try{rows=read().reverse();}catch{root.textContent='读取失败，原数据已保留。请检查浏览器存储权限。';return;}
     const places=[...new Set(rows.map(title))];
     if(!places.includes(site))site='';
     const list=rows.filter(r=>(!site||title(r)===site)&&(mode<0||mode===r.mode));
     const choices=(arr,v)=>arr.map(([id,name])=>`<option value="${esc(id)}" ${v===id?'selected':''}>${esc(name)}</option>`).join('');
     root.innerHTML=`<section class="head12"><div class="split12"><b>个人实测</b><strong>${list.length} / ${rows.length} 次</strong></div>
       <small>仅保存在本机，最多保留最近 180 次。按相同车站、换乘方向和同行情况取最近 20 次。计时从下车到检票口，不含等车和提前停检时间。</small></section>
       <div class="grid12"><label>站点方向<select name="site">${choices([['','全部车站'],...places.map(n=>[n,n])],site)}</select></label>
       <label>同行情况<select name="mode">${choices([[-1,'全部情况'],...modes.map((n,i)=>[i,n])],mode)}</select></label></div>
       ${list.map(v=>`<article class="card12"><div class="split12"><b>${esc(title(v))}</b><strong>${duration(v.total)}</strong></div>
         <p>${day(v.id)} · ${modes[v.mode]}</p><small>下车至通道 ${duration(v.walk)}<br>通道至检票口 ${duration(v.total-v.walk)}</small>
         <button class="wide" data-remove="${v.id}">删除这一条</button></article>`).join('')||'<p>还没有符合条件的记录。在换乘倒计时里依次标记下车、进入通道和到达检票口即可记录。</p>'}
       ${rows.length?'<button class="wide" data-clear>清空全部样本</button>':''}
       <p role="status"></p>`;
   }
   root.onchange=e=>{if(e.target.name==='site')site=e.target.value;else mode=Number(e.target.value);draw();};
   root.onclick=e=>{
     const button=e.target.closest('button');if(!button)return;
     const k=button.dataset;
     if(!k.confirm){k.confirm='1';button.textContent=k.remove?'确认删除这一条':'确认清空本机所有样本';return;}
     try{write(k.remove?read().filter(r=>r.id!==Number(k.remove)):[]);draw();}
     catch{root.querySelector('[role=status]').textContent='未能删除，请检查本机存储。';}
   };
   draw();
 }
 // Arrival is not assumed when the scheduled train has reached the station.
 // After alighting, preserve the original walking allowance but never move the
 // earliest feasible departure earlier than the stop-checking allowance.
 function projection(current,eta,reserve,stamps=[],lead=5){
   const gate=stamps.length>=3;
   if(!stamps.length)return {ready:Math.max(eta,current)+reserve,gate:false,
     basis:current>eta?'尚未确认下车，按当前时间重算。':'按预计到站时间计算。'};
   const start=mins(stamps[0]);
   return {gate,ready:gate?current+lead:Math.max(start+reserve,current+lead+1),
      basis:gate?'已到检票口，仍需核实实际停检时间。':'按实际下车 '+clock(stamps[0]).slice(0,5)+' 和预留推算，赶路时至少留 1 分钟及停检时间。'};
 }
 function attach(d,root,first,next,form,update){
   const a=stationName(first.to),b=stationName(next.from);
   const pair=JSON.stringify([a,b,first.day,first.id,next.id,first.train,next.train,next.day,daybookDefaults(first).arrDay,daybookDefaults(first).arr,daybookDefaults(next).dep]);
   let marks=[],mode=typeof travel18==='object'&&travel18.extra()?1:0,lead=5,notice='',statsNow={count:0},saved=false,invalid=false;
   let bound=false;
   function syncLead(){
     if(typeof travel18!=='object')return;
     const pair=reliable17.savedPair(first,next);
     const details=pair&&travel18.split(reliable17.info(next).depart,pair.gate,pair.walk);
     if(details&&details.minutes===pair.minutes){lead=details.cut;bound=true;}
     else if(bound){lead=5;bound=false;}
   }
   try{
     const state=JSON.parse(sessionStorage.getItem(sessionKey)||'null');
     if(state?.pair===pair&&validMode(state.mode)&&Number.isInteger(state.lead)&&state.lead>0&&state.lead<=240&&Array.isArray(state.marks)&&
       state.marks.length>0&&state.marks.length<=3&&state.marks.every((v,i,m)=>validTime(v)&&v<=Date.now()&&v>=Date.now()-range&&(!i||m[i-1]<=v))){
       ({marks,mode,lead}=state);saved=state.saved===true&&marks.length===3;
     }
   }catch{}
   syncLead();
   function remember(){
     try{sessionStorage.setItem(sessionKey,JSON.stringify({pair,mode,lead,marks,saved}));}
     catch{notice='进度仅在这个页面保留。';}
   }
   function draw(){
     invalid=false;
     try{statsNow=stats(read(),a,b,mode,lead);}catch{invalid=true;statsNow={count:0};}
     const n=marks.length,r=statsNow;
     const label=n===3?'已到检票口':n===2?'已进通道':n===1?'已下车':'尚未下车';
     root.innerHTML=`<section class="card12 learning14">
       <div class="split12"><b>换乘实测</b><span>${label}</span></div>
       <div class="t14steps">${labels.map((s,i)=>`<button data-mark="${i}" aria-current="${n===i?'step':'false'}" ${n===i?'':'disabled'}>
          ${i<n?'✓ ':''}${s}<small>${i<n?clock(marks[i]):n===i?'点击确认':'待确认'}</small></button>`).join('')}</div>
       <small aria-live="polite" class="t14note">${esc(notice||(!n?'按实际进度点击，抵达检票口后可自行保存样本。':'计时仅来自手动确认。'))}</small>
       ${n?`<div class="grid12"><button data-reset>重置进度</button>${n===3&&!saved?'<button class="primary" data-save>保存样本</button>':n===3?'<b>已记录</b>':'<button data-undo>撤回上一步</button>'}</div>`:''}
       <div class="grid12"><label>同行情况<select name="condition" ${n?'disabled':''}>${modes.map((v,i)=>'<option value="'+i+'" '+(i===mode?'selected':'')+'>'+v+'</option>').join('')}</select></label>
       <label>提前停检（分）<input type="number" name="lead" inputmode="numeric" min="1" max="${bound?240:60}" step="1" required value="${lead}" ${bound?'readonly':''}></label></div>
       <small>${bound?'已同步换乘引导中的停检时刻，计入上方总预留。修改请打开换乘引导。':'停检时间已包含在换乘预留里，默认 5 分钟仅作估算。请按车站公告调整。'}</small>
       <div class="t14tips"></div>
       <p>${invalid?'读取本机样本失败，未调整预留。':!r.count?'暂无同站点、同情况的实测，暂按手填预留。':r.count+' 次同条件记录 · 耗时中位数 '+duration(r.typical)}</p>
       ${r.count>=3?`<small>按最近记录第 75 百分位 ${duration(r.high)} 向上取整，加停检 ${lead} 分钟。请另留人流和绕行时间。</small>
       <button class="wide" data-apply>采用个人参考预留 ${r.reserve} 分钟</button>`:r.count?'<small>同条件至少 3 次后才提供个性化预留。</small>':''}
       <button class="wide" data-samples>查看或删除个人记录</button></section>`;
     hint();
   }
   function hint(){
     const low=Number(form.elements.reserve.value)<=lead;
     root.querySelector('.t14tips').textContent=low?'预留不足以覆盖走路和提前停检，请调高换乘预留。':'';
   }
   function reset(){marks=[];saved=false;notice='';}
   function changed(){remember();draw();update();}
   function save(){
     if(marks.length!==3||saved)return;
     const item={id:marks[0],a,b,mode,walk:Math.round((marks[1]-marks[0])/1000),total:Math.round((marks[2]-marks[0])/1000)};
     if(!valid(item)){notice='仅记录用时 30 秒至 8 小时且站名有效的样本。';return;}
     try{
       const rows=read();
       if(rows.some(r=>r.id===item.id)){notice='相同下车时刻已有记录，未重复保存。';return;}
       write([...rows,item]);saved=true;notice='已在本机保存 · 总耗时 '+duration(item.total);
     }catch{notice='本机未能存储样本，请检查空间或权限。';}
   }
   root.onclick=e=>{
     const btn=e.target.closest('button');if(!btn)return;
     const k=btn.dataset;
     if('samples'in k){history();return;}
     if('apply'in k&&statsNow.reserve){
       form.elements.reserve.value=statsNow.reserve;notice='已采用个人参考预留。';
     }else if('reset'in k){
       if(!saved&&!k.again){k.again='1';btn.textContent='确认重置？';return;}
       reset();
     }else if('undo'in k&&!saved)marks.pop();
     else if('save'in k)save();
     else if('mark'in k&&Number(k.mark)===marks.length){
       const time=Date.now();
       if(marks.length&&time<marks.at(-1)){notice='设备时间倒退，请检查时钟再试。';}
       else if(marks.length&&time-marks[0]>range){notice='已超过 8 小时，请重置进度。';}
       else{marks.push(time);notice=marks.length===3?'总耗时 '+duration(Math.round((time-marks[0])/1000))+' · 请核对后保存。':'';}
     }else return;
     changed();
   };
   root.onchange=e=>{
     const f=e.target;
     if(f.name==='condition'&&!marks.length){mode=Number(f.value);notice='';}
     if(f.name==='lead'){
       if(!f.checkValidity()){f.value=lead;notice='停检时间需为 1 至 60 的整数。';}
       else{lead=f.valueAsNumber;notice='';}
     }
     changed();
   };
   function sync(){
     if(saved)try{if(!read().some(r=>r.id===marks[0])){saved=false;notice='该样本已删除。';remember();}}catch{}
     draw();
   }
   window.addEventListener('transfer14change',sync);
   draw();
   return {
     syncLead(){syncLead();draw();},
     project(current,eta,reserve){
       return {...projection(current,eta,reserve,marks,lead),reserve,started:!!marks.length};
     },
     hint,dispose(){window.removeEventListener('transfer14change',sync);}
   };
 }
 return {attach,history,projection,stats,valid};
})();
function openSamples14(){transfer14.history();}

