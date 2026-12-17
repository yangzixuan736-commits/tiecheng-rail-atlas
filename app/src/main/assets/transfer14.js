// Optional timing samples contain station names, mode and durations. The
// separate short-lived progress key identifies both legs to avoid reusing
// a passenger's confirmations after a change of ticket. All stay on device.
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
 function stats(items,a,b,mode,lead){
   const list=items.filter(r=>r.a===a&&r.b===b&&r.mode===mode&&valid(r)).sort((a,b)=>b.id-a.id).slice(0,20);
   if(!list.length)return {count:0};
   const time=list.map(r=>r.total).sort((x,y)=>x-y),n=time.length;
   const high=time[Math.ceil(.75*n)-1];
   return {count:n,typical:Math.round((time[Math.floor((n-1)/2)]+time[Math.floor(n/2)])/2),high,reserve:n>=3&&Number.isInteger(lead)&&lead>0&&lead<=240?Math.ceil(high/60)+lead:null};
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
 // Both guides refer to the same confirmed milestones. Keep only recent
 // progress for exact ticket pairs, independently of the optional samples.
 const totalSteps=(first,next)=>stationName(first.to)===stationName(next.from)?5:6;
 const phase=(n,total)=>n>=3?total-1:n;
 function outdated(state,now=Date.now()){
   const marks=state?.marks;
   return !!marks?.length&&(marks[0]<now-range||marks[marks.length-1]>now||state.rest?.at>now);
 }
 function recent(){
   const rows=JSON.parse(localStorage.getItem(sessionKey)||'[]');
   if(!Array.isArray(rows))throw Error('invalid progress');
   const now=Date.now();
   return rows.filter(s=>typeof s?.pair==='string'&&validTime(s.at)&&s.at>=now-range&&
     (!s.marks?.length||s.marks[0]>=now-range));
 }
 function prune(rows){
   try{
     if(!localStorage.getItem(sessionKey))return;
     const byId=new Map(rows.filter(t=>!trips13.closed(t)).map(t=>[t.id,t]));
     const keep=recent().filter(p=>byId.has(p.first)&&byId.has(p.next)&&
       p.pair===reliable17.pairKey(byId.get(p.first),byId.get(p.next)));
     if(keep.length)localStorage.setItem(sessionKey,JSON.stringify(keep));
     else localStorage.removeItem(sessionKey);
   }catch{/* Deleting an expired observation must not block ticket saves. */}
 }
 function progress(first,next){
   const pair=reliable17.pairKey(first,next),total=totalSteps(first,next);
   const empty={step:0,marks:[],mode:typeof travel18==='object'&&travel18.extra()?1:0};
   try{
     let state=recent().find(s=>s.pair===pair);
     if(state&&state.at>Date.now())return empty;
     if(!state){
       // A pre-A05 timing session can restore actual taps, never an
       // unverified legacy five-minute cut-off or an invented start time.
       const old=JSON.parse(sessionStorage.getItem(sessionKey)||'null');
       if(old?.pair!==legacyKey(first,next))return empty;
       state=old;
     }
     const {marks,mode}=state,now=Date.now();
     if(!validMode(mode)||!Array.isArray(marks)||marks.length>3||
        !marks.every((v,i)=>validTime(v)&&v<=now&&v>=now-range&&(!i||marks[i-1]<=v)))return empty;
     const step=Number.isInteger(state.step)&&state.step>=0&&state.step<=total&&
       (state.step>=total-1?3:Math.min(2,state.step))===marks.length?state.step:phase(marks.length,total);
     const r=state.rest,rest=marks.length&&marks.length<3&&validTime(r?.at)&&r.at>=marks[0]&&r.at<=now&&
       Number.isInteger(r.minutes)&&r.minutes>=1&&r.minutes<=1440?{at:r.at,minutes:r.minutes}:null;
     return {marks,step,mode,rest,done:step===total,saved:state.saved===true&&marks.length===3};
   }catch{return empty;}
 }
 function legacyKey(first,next){
   const a=stationName(first.to),b=stationName(next.from),c=daybookDefaults(first);
   return JSON.stringify([a,b,first.day,first.id,next.id,first.train,next.train,next.day,c.arrDay,c.arr,daybookDefaults(next).dep]);
 }
 function remember(first,next,state,source){
   const pair=reliable17.pairKey(first,next),at=Date.now();
   try{
     const list=recent().filter(s=>s.pair!==pair);
     if(state.marks.length)list.unshift({pair,first:first.id,next:next.id,at,...state});
     localStorage.setItem(sessionKey,JSON.stringify(list.slice(0,8)));
   }catch{return false;}
   try{
     const old=JSON.parse(sessionStorage.getItem(sessionKey)||'null');
     if(old?.pair===legacyKey(first,next))sessionStorage.removeItem(sessionKey);
     sessionStorage.removeItem('r17.'+pair);
   }catch{/* Persistent progress already committed. */}
   window.dispatchEvent(new CustomEvent('progress14',{detail:{pair,source}}));
   return true;
 }
 function advance(first,next,step,source){
   const state=progress(first,next),total=totalSteps(first,next);
   if(step<0||step>total||Math.abs(step-state.step)!==1)return false;
   const count=step>=total-1?3:Math.min(step,2),marks=state.marks.slice(0,count);
   if(count>marks.length)marks.push(Date.now());
   return remember(first,next,{...state,step,marks,rest:count===3?null:state.rest,saved:count===3&&state.saved},source);
 }
 function adjust(first,next,minutes,source){
   const p=progress(first,next);
   if(!p.marks.length||p.marks.length>=3||!Number.isInteger(minutes)||minutes<1||minutes>1440)return false;
   return remember(first,next,{...p,rest:{at:Date.now(),minutes}},source);
 }
 function attach(d,root,first,next,form,update){
   const a=stationName(first.to),b=stationName(next.from),total=totalSteps(first,next);
   let state=progress(first,next),{marks,mode,saved}=state;
   let lead=null,notice='',statsNow={count:0},invalid=false,bound=false;
   function syncLead(){
     const details=travel18.savedDetail(first,next);
     lead=details?.cut??null;bound=!!details;
   }
   syncLead();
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
     <label>核实提前停检（分）<input type="number" name="lead" inputmode="numeric" min="1" max="240" step="1" value="${lead??''}" placeholder="待核实" ${bound?'readonly':''}></label></div>
     <small>${bound?'已同步换乘引导中的停检时刻，计入上方总预留。修改请打开换乘引导。':'请按本次车站公告或工作人员说明核实。总预留含停检，未填写时不推算停检时刻。'}</small>
       <div class="t14tips"></div>
       <p>${invalid?'读取本机样本失败，未调整预留。':!r.count?'暂无同站点、同情况的实测，暂按手填预留。':r.count+' 次同条件记录 · 耗时中位数 '+duration(r.typical)}</p>
     ${r.reserve?`<small>按最近记录第 75 百分位 ${duration(r.high)} 向上取整，加停检 ${lead} 分钟。请另留人流和绕行时间。</small>
     <button class="wide" data-apply>采用个人参考预留 ${r.reserve} 分钟</button>`:r.count>=3?'<small>核实停检后可计算个人参考预留。</small>':r.count?'<small>同条件至少 3 次后才提供个性化预留。</small>':''}
       <button class="wide" data-samples>查看或删除个人记录</button></section>`;
     hint();
   }
   function hint(){
     const low=lead!==null&&Number(form.elements.reserve.value)<=lead;
     root.querySelector('.t14tips').textContent=low?'预留不足以覆盖走路和提前停检，请调高换乘预留。':'';
   }
   function reset(){marks=[];saved=false;notice='';}
   function changed(){
     const step=marks.length===3&&state.done?total:marks.length===2&&state.step>=2&&state.step<total-1?state.step:phase(marks.length,total);
     state={marks,step,mode,saved,done:step===total,rest:marks.length&&marks.length<3?state.rest:null};
     if(!remember(first,next,state,d))notice='进度暂时无法保存，请核对本机存储。';
     draw();update();
   }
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
     if(f.name==='lead'&&!bound){
       lead=f.value!==''&&f.checkValidity()?f.valueAsNumber:null;
       notice=f.value!==''&&!lead?'停检时间需为 1 至 240 的整数。':'';
       draw();update();return;
     }
     changed();
   };
   function sync(){
     if(saved)try{if(!read().some(r=>r.id===marks[0])){saved=false;notice='该样本已删除。';remember(first,next,{...state,saved},d);}}catch{}
     draw();
   }
   function changedElsewhere(e){
     if(e.detail.source===d||e.detail.pair!==reliable17.pairKey(first,next))return;
     state=progress(first,next);({marks,mode,saved}=state);notice='';draw();update();
   }
   window.addEventListener('transfer14change',sync);
   window.addEventListener('progress14',changedElsewhere);
   draw();
   return {
     syncLead(){syncLead();draw();},
     refreshProgress(){
       if(!outdated(state))return;
       state=progress(first,next);({marks,mode,saved}=state);
       notice='换乘记录已过期或系统时间已变化，请重新核对进度。';draw();
     },
     get lead(){return lead;},
     get progress(){return state;},
     hint,dispose(){
       window.removeEventListener('transfer14change',sync);
       window.removeEventListener('progress14',changedElsewhere);
     }
   };
 }
 return {attach,history,stats,valid,progress,advance,adjust,prune,outdated};
})();
function openSamples14(){transfer14.history();}

