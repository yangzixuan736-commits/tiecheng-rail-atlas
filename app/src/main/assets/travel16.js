// Ticket text and station costs stay on the device.
const travel16=(()=>{
 const cmd=(k,label,p=false)=>`<button type="button" data-command="${k}" ${p?'class="primary"':''}>${esc(label)}</button>`;
 const pair=(a,b)=>'<div class="pair16">'+a+b+'</div>';
 const num=(n,l,v,max=9999,step=1,min=0)=>`<label>${l}<input name="${n}" type="number" min="${min}" max="${max}" step="${step}" inputmode="decimal" value="${esc(String(v??''))}"></label>`;
 const tick=(n,l,yes=false)=>`<label class="tick16"><input type="checkbox" name="${n}" ${yes?'checked':''}>${esc(l)}</label>`;
 const route=t=>[t.day,t.train,t.from+' → '+t.to].filter(Boolean).join(' · ');
 const key=r=>[r.day,r.train,stationName(r.from),stationName(r.to)].join('/');
 const stamp=m=>new Date(m*60000).toISOString().slice(5,16).replace('T',' ');
 function panel(id,title,html){
   const d=toolDialog08(title,'<div class="travel16">'+html+'<div role="alert"></div></div>',id+'16');
   const q=s=>d.querySelector(s),error=txt=>{const el=q('[role=alert]');el.textContent=txt;if(txt)el.scrollIntoView({block:'nearest'});};
   const action=fn=>d.addEventListener('click',e=>{const b=e.target.closest('[data-command]');if(b)fn(b.dataset.command,b);});
   return {d,q,error,action};
 }
 function parse(raw){
   if(typeof raw!=='string'||!raw.trim()||raw.length>12000)throw Error('请粘贴购票通知，最多 12000 字。');
   if(/SK[-_]|API[ _-]?KEY|BEARER\s+|密钥/i.test(raw.normalize('NFKC')))throw Error('疑似含密钥，请先移除。');
   const groups=raw.trim().split(/\r?\n\s*\r?\n/);
   const lines=groups.length>1?groups:raw.split(/\r?\n/).filter(x=>x.trim());
   if(lines.length>12)throw Error('一次最多 12 张，单张多行时请用空行分隔。');
   return lines.map((s,i)=>{
     try{
       const t=parseTicketText08(s);
       if(t.day&&t.arr&&!t.arrDay){
         t.inferred=!!(t.dep&&t.arr<t.dep);
         t.arrDay=new Date(Date.parse(t.day)+Number(t.inferred)*86400000).toISOString().slice(0,10);
       }
       return t;
     }catch(e){if(lines.length===1)throw e;return {error:'提取失败，请填完整或取消勾选。'};}
   });
 }
 function inspect(items,group=true){
   const seen=new Set(record.map(key)),notes=[],add=[],swaps=[],used=new Set(record.flatMap(t=>[t.id,t.connection?.id]));
   for(const [i,r] of items.entries()){
     if(!r.include)continue;
     const n='第 '+(i+1)+' 段';
     const {day,from,to,train,dep,arr,arrDay,carriage,seat}=r;
     if(!day||!from||!to||!/^(?:[A-Z]\d{1,5}|[1-9]\d{3})$/.test(train))throw Error(n+' 请检查上车日、车次和站名。');
     if(!!arr!==!!arrDay)throw Error(n+' 请同时填写到达日和到达时刻，或同时留空。');
     const card={dep,arr,carriage,seat};if(arrDay)card.arrDay=arrDay;
     const t=checkBackupPrivacy(backupTrip({id:nextBackupID(used,Date.now()),from,to,train,day,card}));
     if(seen.has(key(t))){notes.push(n+' 重复，跳过');continue;}
     seen.add(key(t));
     const start=connectionMinute(day,dep),end=connectionMinute(arrDay,arr);
     if(start!==null&&end!==null&&end<=start)throw Error(n+' 到达应晚于发车。');
     if(start===null||end===null)notes.push(n+' 时刻不全，不能完整检查冲突');
     if(arrDay&&arrDay!==day)notes.push(n+' 跨夜到达 '+arrDay+(r.inferred?'（推算，请核对）':''));
     const prev=add.at(-1);
     if(prev&&group){
       const gap=transferSummary(prev,t);
       if((prev.card.arrDay||prev.day)>day||gap.mins!==null&&gap.mins<0)throw Error(n+' 与前段时间冲突，请核对顺序和跨日。');
       if(gap.sameSeatLeg)swaps.push(prev);
       notes.push(gap.stations+' · '+gap.kind+' · '+gap.interval+' · '+transferRisk08(gap)[1]);
     }
     add.push(t);
   }
   return {notes,add,swaps};
 }
 function batch(raw='',parent=null,preset=null){
   const {d,q,error,action}=panel('batch','联程车票导入',`<section class="stack16"><p>每张一行。若一张票含多行，票与票用空行隔开。删除姓名、证件及订单号后粘贴，只在本机处理。</p>
     <textarea rows="4" maxlength="12000" autocomplete="off" spellcheck="false" aria-label="联程车票文字" placeholder="2026年12月18日 G1次 北京南至南京南 06:30开 10:13到 06车12F"></textarea>
     ${pair(cmd('clear','清空'),cmd('parse','提取车票',true))}</section><form hidden></form>`);
   const area=q('textarea'),f=q('form');area.value=typeof raw==='string'?raw:'';
   let list=[];
   function editor(rows){
     list=rows;area.value='';area.closest('section').hidden=true;f.hidden=false;
     f.innerHTML=rows.map((r,i)=>{
       const input=(k,l,type='text')=>`<label>${l}<input type="${type}" name="${k}" maxlength="18" value="${esc(r[k]||'')}" autocomplete="off"></label>`;
       return `<article>${tick('include','第 '+(i+1)+' 段',true)}${r.error?'<p class="flag16">'+esc(r.error)+'</p>':''}
        ${pair(input('from','上车站'),input('to','下车站'))}${pair(input('train','车次'),input('dep','发车时刻','time'))}
        ${input('day','上车日','date')}${input('arrDay','到达日','date')}
        ${input('arr','到达时刻','time')}${pair(input('carriage','车厢'),input('seat','座位'))}</article>`;
     }).join('')+tick('group','按以上顺序组合联程',rows.length>1)+
      '<div data-report class="stack16" role="status"></div><div data-swaps>'+tick('alarm','分段站前 15 分钟提醒核座（安卓端，短途自动缩短）')+'</div>'+
      tick('ok','已按车票核对站名、车次、时间和分段信息')+pair(cmd('again','重新粘贴'),'<button class="primary" type="submit">确认导入</button>');
     preview();
   }
   function preview(){
     error('');
     const report=q('[data-report]');q('[data-swaps]').hidden=true;report.replaceChildren();
     const save=q('[type="submit"]');save.disabled=true;
     try{
       const rows=[...f.querySelectorAll('article')].map((a,i)=>{
         const v={inferred:list[i].inferred};
         for(const x of a.querySelectorAll('input'))v[x.name]=x.type==='checkbox'?x.checked:x.value.trim();
         v.train=v.train.toUpperCase();return v;
       });
       const {add,notes,swaps}=inspect(rows,f.elements.group.checked);
       report.innerHTML='<b>将新增 '+add.length+' 段</b>'+notes.map(v=>'<p class="flag16">'+esc(v)+'</p>').join('');
       q('[data-swaps]').hidden=!swaps.length;f.elements.alarm.disabled=!reminderBridge();
       save.disabled=!add.length||!f.elements.ok.checked;
       return {add,swaps};
     }catch(e){report.textContent=e.message;return null;}
   }
   f.oninput=e=>{if(e.target.name!=='ok')f.elements.ok.checked=false;preview();};
   f.onsubmit=e=>{
     e.preventDefault();
     const data=preview();if(!data?.add.length||!f.elements.ok.checked)return;
     const {add,swaps}=data;
     if(f.elements.group.checked&&add.length>1){
       const id=nextBackupID(new Set([...record,...add].flatMap(t=>[t.id,t.connection?.id])),Date.now());
       const title=(swaps.length===add.length-1?'同车分票 · ':'')+add[0].from+' → '+add.at(-1).to;
       add.forEach((t,order)=>t.connection={id,title:title.slice(0,40),order});
     }
     const bridge=reminderBridge();
     if(bridge&&f.elements.alarm.checked)for(const t of swaps)t.arrivalLead='15';
     if(!persist([...record,...add]))return error('保存未完成，原行程保留。');
     closeRailDialog(d);if(parent?.open)closeRailDialog(parent);go('trips');msg('已保存 '+add.length+' 段行程');
     if(add.some(t=>t.arrivalLead)&&bridge&&!bridge.remindersAllowed())bridge.requestReminderPermission();
   };
   action(k=>{
     error('');
     if(k==='parse'){try{editor(parse(area.value));}catch(e){error(e.message);}}
     else{area.value='';f.hidden=true;f.replaceChildren();area.closest('section').hidden=false;area.focus();}
   });
   d.addEventListener('close',()=>{area.value='';list=[];},{once:true});
   if(preset)editor(preset);
 }
 function split(row,item,dialog){
   const inputs=[...item.querySelectorAll('.pfSeats input')];
   batch('',dialog,row.legs.map((l,i)=>{
     const code=(inputs[i]?.value||'').trim().toUpperCase().replace(/\s/g,'');
     const match=code.match(/^(\d{1,2})(?:号?车厢?|[-/])(.{1,10})$/);
     return {...l,train:l.code,carriage:match?.[1]||'',seat:match?.[2]||code};
   }));
 }
 const store='tc-approach16';
 const prefs=()=>pref09(store,{})||{};
 const hourly=()=>Number.isInteger(prefs().hourly)?prefs().hourly:30;
 function access(opts,done){
   const a=rail10.normalize(opts.from),b=rail10.normalize(opts.to),old=prefs();
   if(!a||!b||a===b)return msg('请先选好不同车站。');
   const rows=[];
   function stations(name,idx){
     if(!idx&&opts.atGate)return '<p>从车站入口算起，已跳过出发地接驳。</p>';
     const list=opts[idx?'lockTo':'lockFrom']?[name]:[...new Set([name,...rail10.names(rail10.city(name))])].filter(n=>n===name||stationIndex.has(n)||national10.stations.includes(n)).slice(0,60);
     const place=idx?opts.destination:opts.origin;
     const title=idx?'到达站 → '+(place||'目的地'):(place||'出发地')+' → 上车站';
     return '<article><h3>'+esc(title)+'</h3>'+list.map(n=>{
       const i=rows.length,k=planning17.accessKey(opts,idx,n);rows.push({k,n,idx,place});
       const r=old.rows?.[k]||{};
       return `<details ${n===name?'open':''}><summary>${esc(n)}站 <span data-short="${i}">${r.m==null?'待补':esc(String(r.m))+' 分钟'}</span></summary>
       ${pair(num('m'+i,idx?'含出站总耗时（分）':'交通总耗时（分）',r.m,1440),num('y'+i,'费用（元）',r.y,9999,.01))}
       ${pair(num('w'+i,'其中步行（分）',r.w,1440),num('t'+i,'其中换乘（次）',r.t,30))}
       ${place?'<button type="button" data-guess="'+i+'">用地铁线路估算</button>':''}
       <small data-note="${i}" data-metro="${r.metro===true}">${esc(r.note||'')}</small></details>`;
     }).join('')+'</article>';
   }
   const {d,q,error,action}=panel('door','两端接驳',`<p>按地点分别保存在本机。总耗时请含等车、步行和出站，进站预留另算。步行可填 0 元，留空表示未知。</p>
    <form>${pair(num('buffer','进站预留（分）',old.buffer??40,360),num('hourly','时间成本（元/时）',opts.hourly))}
    ${num('days','每月同价单程次数',old.days??22,124,1,1)}
    ${stations(a,0)}${stations(b,1)}
    <button type="submit" class="primary">保存并比较</button>${cmd('remove','清空全部接驳偏好')}</form>`);
   const f=q('form');
   for(const n of ['buffer','hourly','days'])f.elements[n].required=true;
   const val=k=>f.elements[k].value===''?null:f.elements[k].valueAsNumber;
   function sync(i){
     const v=val('m'+i);
     q('[data-short="'+i+'"]').textContent=v==null?'待补':v+' 分钟';
   }
   f.oninput=e=>{
     const v=/^([mwt])(\d+)$/.exec(e.target.name);if(!v)return;
     sync(v[2]);const el=q('[data-note="'+v[2]+'"]');el.textContent='';el.dataset.metro='false';
   };
   f.onclick=e=>{
     const i=e.target.closest('[data-guess]')?.dataset.guess;
     if(i==null)return;
     const {n,place,idx}=rows[i];
     const plan=planning17.metro(n,place,!idx);
     const note=q('[data-note="'+i+'"]');
     if(!plan){note.textContent='未匹配到地铁站或路径，请核对站名并手填。';return;}
     for(const key of ['m','w','t'])f.elements[key+i].value=plan[key];
     note.dataset.metro='true';note.textContent=plan.note;sync(i);
   };
   f.onsubmit=e=>{
     e.preventDefault();
     const cfg={hourly:val('hourly'),buffer:val('buffer'),days:val('days'),rows:{...old.rows}};
     for(const [i,{k,n}] of rows.entries()){
       const m=val('m'+i),y=val('y'+i),w=val('w'+i),t=val('t'+i),note=q('[data-note="'+i+'"]').textContent;
       if(m!=null&&w!=null&&w>m)return error(n+'站步行时长不能超过总耗时。');
       if([m,y,w,t].every(v=>v===null))delete cfg.rows[k];else cfg.rows[k]={m,y,w,t,note,metro:q('[data-note="'+i+'"]').dataset.metro==='true'};
     }
     try{localStorage.setItem(store,JSON.stringify(checkBackupPrivacy(cfg)));}catch{return error('无法保存接驳设置，请检查内容及可用空间');}
     closeRailDialog(d);done();
   };
   action((k,b)=>{
     if(!b.dataset.ok){b.dataset.ok='1';b.textContent='确认清除本机全部接驳偏好';return;}
     try{localStorage.removeItem(store);}catch{return error('删除失败');}
     closeRailDialog(d);done();
   });
 }
 function rank(rows,opts){
   const calc=planning17.calculator(opts);
   rows.forEach(calc.set);
   rows.sort(calc.compare);
 }
 function detail(c){return planning17.detail(c);}
 const trips=()=>record.filter(r=>!trips13.closed(r)).sort((a,b)=>a.day.localeCompare(b.day));
 const current=id=>trips().find(r=>r.id===Number(id))||trips().find(r=>r.day>=offsetDate(0))||trips().at(-1);
 const select=t=>'<label>选择乘车卡<select name="it">'+trips().map(r=>`<option value="${r.id}" ${t?.id===r.id?'selected':''}>${esc(route(r))}</option>`).join('')+'</select></label>';
 function hub(){
   const entries=[
    ['联程批量导入',openBatch16],['门到门规划',openDoor16],['应急与出站',openRescue16],['提醒中心',openAlerts16],
    ['改签决策',planning17.change],['通勤管理',planning17.commute],
    ['家庭分享',openFamily16],['智能行李',openPack16],['换乘实测库',openSamples14],['通勤月历',openCommute15],
    ['全程时间轴',openTimeline15],['站内服务',openGuide14],['票面录入',openVision08],['候补管理',openBuy14]];
   const {action}=panel('travel','出行助手','<p>逐光远行 · 出行与接驳</p><div class="pair16">'+entries.map(([n],i)=>cmd(i,n)).join('')+'</div>');
   action(k=>entries[k][1]());
 }
 function rescue(id){
   const t=current(id)||trip,c=daybookDefaults(t),station=stationName(t.to),guide=window.guide13?.(station);
   const next=t.connection?trips().find(r=>r.connection?.id===t.connection.id&&r.connection.order===t.connection.order+1):null;
   const gap=next?transferSummary(t,next):null;
   const {q,action,d}=panel('rescue','应急与出站',`${t.id?select(t):'<p>当前为规划路线，导入车票后可计算衔接。</p>'}
     <article><h3>${esc(displayStation(t.from))} → ${esc(displayStation(t.to))}</h3>
      ${pair(cmd('later','错过列车'),cmd('station','找对出发站'))}
      ${t.id?pair(cmd('delay','晚点核对'),cmd('last','末班地铁'))+pair(cmd('audit','车票核对'),cmd('timeline','全程时间轴')):cmd('ticket','导入联程')}
     </article>
     ${gap&&!gap.sameSeatLeg?`<article><h3>${esc(gap.stations)} · ${esc(gap.kind)}</h3><p>${esc(gap.interval)}</p>
       <label>出行情况<select name="mode">${['轻装','带大件行李','长辈同行','行李与长辈同行','带孩子','行动不便'].map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')}</select></label>
       <p data-tip></p>${pair(cmd('transfer','换乘实测'),cmd('sample','我的记录'))}</article>`:gap?'<article>同车分段，请核对车次与席位。'+cmd('alert','换座提醒')+'</article>':''}
     <article><h3>${esc(displayStation(station))} · 出口与接驳</h3>
      <label>下一程<select name="exit"><option>地铁</option><option>公交</option><option>网约车</option><option>亲友接站</option></select></label>
      <p data-exit></p>${guide||'<p>本站暂缺已核对的出口资料。</p>'}
      <p>不推测出口编号，按现场导向牌核对开放状态。</p>${pair(cmd('traffic','站房与交通'),cmd('meet','约定会合点'))}
     </article>`);
   const refresh=()=>{
     if(q('[data-tip]')){
       const rows=pref09('tc-transfer14',[]);
       const saved=reliable17.savedPair(t,next);
       const cut=saved&&travel18.savedDetail(t,next)?.cut;
       const stats=transfer14.stats(Array.isArray(rows)?rows.filter(transfer14.valid):[],stationName(t.to),stationName(next.from),+q('[name=mode]').value,cut);
       q('[data-tip]').textContent=stats.reserve?'按最近 '+stats.count+' 次同条件样本的较慢用时（75 分位）加手填停检 '+cut+' 分，参考预留 '+stats.reserve+' 分钟。请另核对停检时间。':'同条件 '+stats.count+' 次，满 3 次且核实停检后计算个人预留。'+transferRisk08(gap)[1];
     }
     q('[data-exit]').textContent=['先找城市轨道交通标志，核对线路和方向，注意站内联通通道。','按站牌方向核对广场、公交站及末班时间。','按订单核对接客区、楼层、上车点编号。','优先约定出站闸外公共区域，发送出口、楼层与地标。'][q('[name=exit]').selectedIndex];
   };
   refresh();d.addEventListener('change',e=>{if(e.target.name==='it')rescue(e.target.value);else refresh();});
   action(k=>({later:()=>openRescue12(t.id),station:()=>openStationHub(t.from),delay:()=>openDelay15(t.id),last:()=>openCare09(t.id,'metro'),
    audit:()=>openAudit13(t.id),timeline:()=>openTimeline15(t.id),ticket:openBatch16,transfer:()=>openTransfer13(t.id),sample:openSamples14,alert:openAlerts16,
    traffic:()=>openStationHub(t.to),meet:()=>{if(t.id&&typeof travel18==='object')return travel18.meet(t.id);const v=reliable17.info(t,c);openMeet15(station,t.train,v.day||c.arrDay,v.time||c.arr);}})[k]());
 }
 function alerts(id){
   const rows=trips(),items=[];
   const put=(r,title,id)=>{if(r)items.push({r,title,id,at:connectionMinute(r.day,r.dep)-r.lead});};
   for(const t of rows){
     put(reliable17.lateRow(t),'预计到站',t.id);put(reminderRow(t),'出发',t.id);put(arrivalRow08(t),seatNext16(t)?'换座':'到站',t.id);put(trips13.saleRow(t),'开售',t.id);
   }
   for(const r of purchase14.alerts())put(r,'候补');
    if(typeof stewardA11==='object')for(const r of stewardA11.rows(rows))put(r,r.id.startsWith('d')?'出门':'换乘',Number(r.id.slice(1)));
   if(sun12.ready)for(const r of sun12.alertRows(rows))put(r,'风景',Number(r.id.slice(1)));
   items.sort((a,b)=>a.at-b.at);
   const upcoming=items.filter(r=>r.at*60000>Date.now()+28800000);
   const signals={blocked:'通知被拦截',approx:'可能延迟',sent:'已发送',late:'已过期',exact:'已安排'};
   const {q,action}=panel('alerts','提醒中心',`<p>${reminderBridge()?'按北京时间提醒。预计到站提醒需手动确认。通知权限、省电策略可能影响送达。':'安卓安装版支持系统通知。'} 系统日历提醒请到日历管理。</p>
    ${pair(cmd('refresh','同步状态'),cmd('calendar','购票日历'))}
    ${pair(cmd('steward','出发管家'),cmd('wait','候补管理'))}<h3>待提醒 · ${upcoming.length}</h3>
    ${upcoming.map(({r,title},i)=>cmd(i,stamp(upcoming[i].at)+' · '+title+' '+r.from+' '+r.train+' · '+(signals[reminderStatuses[r.id]]||'待确认'))).join('')}
    <h3>管理乘车卡</h3>${rows.length?select(current(id))+'<div data-edit></div>':cmd('add','导入联程')}
    ${pair(cmd('health','通知与后台检测'),cmd('data','时刻与变化'))}`);
   const sel=q('[name=it]'),pick=()=>rows.find(t=>t.id===Number(sel?.value));
   const edit=()=>{
     const t=pick();if(!t)return;
     q('[data-edit]').innerHTML='<article>'+reminderControls(t)+arrivalControls08(t)+pair(cmd('delay17','预计到站提醒'),cmd('live17','锁屏行程'))+pair(cmd('sale','开售提醒'),cmd('cal','日历提醒'))+pair(cmd('time','出门时间轴'),cmd('card','乘车卡'))+'</article>';
   };
   if(sel){sel.onchange=edit;edit();}
   action(k=>{
     if(k==='refresh'){refreshReminderStatus();alerts(pick()?.id);return;}
     if(k==='calendar')return openBuy14(pick()?.id);
     if(k==='health')return journey12.health();
     if(k==='data')return openData12();
     if(k==='steward')return travel18.open(pick()?.id);
     if(k==='wait')return openBuy14(pick()?.id,null,'wait');
     const target=upcoming[k];
     if(target?.title==='候补')return openBuy14(target.r.id,null,'wait');
     if(target?.title==='开售')return trips13.sale(target.id);
     if(target&&['出门','换乘'].includes(target.title))return travel18.open(target.id);
     if(k==='add')return batch();
     if(upcoming[k])return openReminderCard(upcoming[k].id);
     const t=pick();if(t)({delay17:()=>openDelay15(t.id),live17:()=>reliable17.live(t),sale:()=>trips13.sale(t.id),cal:()=>journey12.calendar(t.id),time:()=>openTimeline15(t.id),card:()=>openReminderCard(t.id)})[k]?.();
   });
 }
 function pack(id){
   const t=current(id);
   if(!t){panel('pack','智能行李',cmd('add','请先导入乘车卡')).action(()=>batch());return;}
   const c=daybookDefaults(t),days=Math.max(1,Math.min(60,1+(Date.parse(c.arrDay||t.day)-Date.parse(t.day))/86400000));
   const {q,action,error,d}=panel('pack','智能行李',select(t)+`<article><h3>${esc(t.to)} · 行李建议</h3>
    ${num('days','旅行天数',days,60,1,1)}
    <label>目的地天气（自行核对）<select name="climate"><option>常温</option><option>雨雪</option><option>炎热</option><option>寒冷</option></select></label>
    ${tick('child','携带儿童')+tick('camera','计划拍摄')}${pair(cmd('weather','核对天气'),cmd('kit','行李规定'))}</article>
    <div data-list class="stack16"></div>${cmd('save','加到本次出行清单',true)}`);
   let items;
   function draw(){
     const n=q('[name=days]').valueAsNumber;
     if(!(Number.isInteger(n)&&n>0&&n<=60)){items=[];q('[data-list]').textContent='天数范围 1 至 60';return;}
     items=['饮水与便携水杯','常用药品'];
     if(n>1)items.push('洗漱用品','换洗衣物 '+Math.min(n,7)+' 套'+(n>7?'（途中清洗）':''));
     if(c.arrDay&&c.arrDay!==t.day)items.push('眼罩及耳塞');
     if(q('[name=child]').checked)items.push('儿童证件与备用衣物');
     if(q('[name=camera]').checked)items.push('相机和存储卡');
     const v=['','折伞、防滑鞋与防水袋','防晒用品和遮阳帽','保暖外套与手套'][q('[name=climate]').selectedIndex];if(v)items.push(v);
     q('[data-list]').innerHTML=items.map((v,i)=>tick('p'+i,v,true)).join('');
   }
   d.addEventListener('input',e=>{if(e.target.name==='it')pack(e.target.value);else if(!/^p\d/.test(e.target.name))draw();});draw();
   action(k=>{
     if(k==='weather')return openWeather08(t);
     if(k==='kit')return openKit13(t.id);
     try{
       const k='tc-care09-'+t.id,s=Care09.read(t,localStorage.getItem(k));
       s.extra=[...new Set([...s.extra,...items.filter((v,i)=>q('[name=p'+i+']').checked)])];
       if(s.extra.length>30)return error('清单最多 30 项，请减少自选项。');
       localStorage.setItem(k,JSON.stringify(checkBackupPrivacy(s)));
       closeRailDialog(d);openCare09(t.id,'pack');
     }catch{error('保存失败，原清单已保留。');}
   });
 }
 // Authenticated offline envelope, key shared separately. Deadline uses recipient clock.
 const enc=v=>btoa(String.fromCharCode(...v));
 const dec=s=>Uint8Array.from(atob(s),v=>v.charCodeAt(0));
 async function seal(text,h){
   const secret=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
   const k=await crypto.subtle.importKey('raw',secret,'AES-GCM',false,['encrypt']);
   const until=Date.now()+h*3600000;
   const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify({until,text})));
   return {secret:enc(secret),token:'TC16.'+enc(iv)+'.'+enc(new Uint8Array(cipher)),until};
 }
 async function unseal(token,secret){
   if(token.length>4096||secret.length>32)throw Error();
   const parts=token.split('.');if(parts.length!==3||parts[0]!=='TC16')throw Error();
   const k=await crypto.subtle.importKey('raw',dec(secret),'AES-GCM',false,['decrypt']);
   const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:dec(parts[1])},k,dec(parts[2]));
   const v=JSON.parse(new TextDecoder().decode(bytes));
   if(!Number.isFinite(v.until)||typeof v.text!=='string')throw Error();
   return Date.now()>=v.until?null:v;
 }
 function family(id){
   const t=current(id);
   const {q,d,action,error}=panel('family','家庭分享',`<p>离线加密，向家人分别发送分享码和口令。有效期按接收方设备时间检查，无法远程撤回，也无法阻止截图或另行解密。</p>
    ${t?`<article>${select(t)}${tick('origin','附出发站与出发时刻')+tick('seat','附车厢与座位')}
     <label>有效期<select name="hours"><option value="1">1 小时</option><option value="12">12 小时</option><option value="24">24 小时</option></select></label>
     <b data-preview></b>${cmd('create','生成加密分享码',true)}<div data-token hidden></div></article>`:''}
    <article><h3>接收行程</h3><textarea rows="2" maxlength="4096" autocomplete="off" aria-label="分享码" placeholder="粘贴 TC16 分享码"></textarea>
     <input type="password" maxlength="32" placeholder="输入口令" autocomplete="off" aria-label="口令">${cmd('receive','查看行程')}<b data-read></b></article><div class="shareImage"></div>`);
   let pkg,timer,revision=0;
   function preview(){
     const c=daybookDefaults(t);
     q('[data-preview]').textContent=[t.train,'到达 '+displayStation(t.to),c.arrDay||t.day,c.arr||'到达时刻待核实',q('[name=origin]').checked?'从 '+t.from+' '+t.day+' '+c.dep:'',q('[name=seat]').checked?[c.carriage?c.carriage+' 车':'',c.seat].join(' '):''].filter(Boolean).join(' · ');
     q('[data-token]').hidden=true;pkg=null;revision++;
   }
   if(t)preview();
   d.addEventListener('change',e=>{if(e.target.name==='it')family(e.target.value);else if(t&&e.target.name)preview();});
   d.addEventListener('close',()=>{clearTimeout(timer);pkg=null;revision++;q('textarea').value=q('[type=password]').value='';},{once:true});
   action(async k=>{
     error('');
     if(!window.crypto?.subtle)return error('此设备缺少安全加密支持，请更新安卓 WebView。');
     try{
       if(k==='create'){
         const v=revision,r=await seal(checkBackupPrivacy(q('[data-preview]').textContent),Number(q('[name=hours]').value));
         if(v!==revision||!d.open)return;
         pkg=r;
         const slot=q('[data-token]');slot.hidden=false;
         slot.innerHTML='<p>北京时间 '+stamp(r.until/60000+480)+' 到期。请用不同渠道传送口令。</p>'+pair(cmd('send','分享码'),cmd('secret','复制口令'));
       }
       if(k==='receive'){
         const input=q('[type=password]'),el=q('[data-read]');el.textContent='';
         const secret=input.value.trim();input.value='';
         const r=await unseal(q('textarea').value.trim(),secret);
         if(!d.open)return;
         el.textContent=r?r.text:'行程分享已过期';
         clearTimeout(timer);if(r)timer=setTimeout(()=>el.textContent='行程分享已过期',Math.min(86400000,r.until-Date.now()));
       }
       if(pkg&&(k==='send'||k==='secret')){
         if(pkg.until<=Date.now())return error('已过期，请重新生成。');
         if(k==='send'&&window.RailAndroid?.shareCard)return RailAndroid.shareCard(pkg.token);
         await copyShareText(k==='send'?pkg.token:pkg.secret,d);
       }
     }catch{error('操作未完成，请核对分享码、口令及设备加密支持。');}
   });
 }
 return {batch,parse,inspect,split,access,rank,detail,hourly,hub,rescue,alerts,family,pack,seal,unseal};
})();
function openBatch16(raw,parent){travel16.batch(raw,parent);}
function openDoor16(){openPlanner11('direct',true);}
function openTravel16(){travel16.hub();}
function openRescue16(id){travel16.rescue(id);}
function openAlerts16(id){travel16.alerts(id);}
function openFamily16(id){travel16.family(id);}
function openPack16(id){travel16.pack(id);}
