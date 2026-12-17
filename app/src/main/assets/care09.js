// Local trip tools. Times are calendar minutes in China (see connectionMinute).
// No guessed terminal departure may stand in for an intermediate metro stop.
const Care09=(()=>{
  const prefix='tc-care09-',tabs={delay:'晚点',metro:'末班车',pack:'清单',access:'少走路',family:'同行'};
  const checks=['身份证件','充电器和数据线','行李与随身物品','确认出发站、进站口和位置','核对车次与发车时间'];
  const identity=t=>JSON.stringify([t.day,t.train||'',t.from,t.to]);
  function read(t,raw){
    const fresh={key:identity(t),checked:[],extra:[],members:[]};
    if(raw===null)return fresh;
    const v=JSON.parse(raw);
    if(!Array.isArray(v.checked)||!Array.isArray(v.extra)||!Array.isArray(v.members)||
      !v.extra.every(s=>typeof s==='string'&&s.length<=32)||
      !v.members.every(p=>['nick','train','car','seat'].every(k=>typeof p?.[k]==='string'&&p[k].length<=24)))throw Error('care-data');
    if(v.key===fresh.key)return v;
    return {...fresh,members:v.members.map(p=>({nick:p.nick,train:'',car:'',seat:''}))};
  }
  function prune(rows){
    try{
      const active=new Map(rows.map(t=>[prefix+t.id,t]));
      for(let i=localStorage.length-1;i>=0;i--){
        const k=localStorage.key(i);
        if(!k?.startsWith(prefix))continue;
        if(!active.has(k)){localStorage.removeItem(k);continue;}
        const t=active.get(k),raw=localStorage.getItem(k);
        try{
          if(JSON.parse(raw).key!==identity(t))localStorage.setItem(k,JSON.stringify(read(t,raw)));
        }catch{/* Keep damaged records intact. */}
      }
    }catch{/* A blocked store must not break trip saving. */}
  }
  function summary(t){
    if(!t?.id)return '';
    try{
      const state=read(t,localStorage.getItem(prefix+t.id));
      const left=checks.concat(state.extra).filter((_,i)=>!state.checked.includes(i)).length;
      return left?'出行检查还剩 '+left+' 项':'出行检查已完成';
    }catch{return '出行清单暂不可用';}
  }
  const stamp=m=>new Date(m*60000).toISOString().slice(0,16).replace('T',' ');
  const number=s=>/^\d{1,4}$/.test(s)&&+s<=1440?+s:null;
  function gap(day,time,late,toDay,toTime,buffer) {
    const a=connectionMinute(day,time),b=connectionMinute(toDay,toTime);
    if([a,b,number(late),number(buffer)].some(n=>n===null))return null;
    const eta=a+Number(late),ready=eta+Number(buffer);
    return {eta,ready,interval:b-eta,slack:b-ready,limit:b-Number(buffer)};
  }
  function schedule(g) {
    const rows=[],seen=new Set(),c=g.network;
    if(!c)return rows;
    for(const n of g.near){
      for(const l of c.lines){
        const label=l.name.split(' · ')[0],k=c.name+label.replace('/','');
        const stops=l.stops.map(a=>a[0]);
        if(!stops.includes(n.name))continue;
        for(const [from,to,first,last] of metroBase08[k]||[]){
          const key=[label,from,to,last].join('|');
          if(n.name!==from||!stops.includes(to)||seen.has(key))continue;
          seen.add(key);
          rows.push({from,to,label,first,last,after:last<first,distance:n.distance});
        }
      }
    }
    return rows;
  }
  function approaches(g,local,inbound){
    if(!g.network)return [];
    const list=metroNames(g.network),other=local&&(list.includes(local)?local:list.find(n=>officialName(n)===officialName(local)));
    if(local&&!other)return [];
    const routes=[];
    for(const n of g.near){
      const legs=!other?[]:inbound?metroRoute(g.network,other,n.name):metroRoute(g.network,n.name,other);
      if(!legs)continue;
      routes.push({n,legs,changes:Math.max(0,legs.length-1),stops:legs.reduce((sum,p)=>sum+p.count,0)});
    }
    return routes.sort((a,b)=>a.n.distance-b.n.distance||a.changes-b.changes||a.stops-b.stops);
  }
  function result(out,v,type,kind){
    if(!v){out.innerHTML='<p class="careHint">请补齐到发日期与时间，晚点和预留可填 0 至 1440 的整数分钟。</p>';return;}
    const good=v.slack>0,missed=v.interval<=0;
    const title=missed?(type==='metro'?'已赶不上这班地铁':'按所填时刻无法衔接'):
      !v.slack?'刚好用尽预留时间':good?'预留后还剩 '+v.slack+' 分钟':'比预留少 '+(-v.slack)+' 分钟';
    const why=missed?(type==='metro'?'请核实延时运营或夜间公交。':'请尽快联系工作人员，去 12306 查询改签。'):
      type==='metro'?'仅核对首段地铁。请确认停检时间和后续换乘。':'请核对实际通道、交通耗时和停止检票时间。';
    out.innerHTML=`<section class="careReadout" data-grade="${good?'ok':'tight'}">
      <small>${esc(kind)} · 北京时间</small><strong>${title}</strong>
      <div><span>预计到站</span><b>${stamp(v.eta).slice(5)}</b></div>
      <div><span>计入预留后</span><b>${stamp(v.ready).slice(5)}</b></div>
      <div><span>原始衔接间隔</span><b>${v.interval} 分钟</b></div>
      <p>${why}</p></section>`;
  }
  function open(id,tab){
    const t=record.find(r=>String(r.id)===String(id));
    if(!t){
      const modal=toolDialog08('选择乘车卡',record.length?record.map((r,i)=>`<button class="wide" data-i="${i}">${esc(r.day)} · ${esc(r.train)}<br>${esc(r.from)} → ${esc(r.to)}</button>`).join(''):
        '<p class="help">保存一段行程后，可以核对换乘、末班车、清单和同行人。</p><button class="wide primary" data-home>规划行程</button><button class="wide" data-add>导入车票</button>','care09');
      modal.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const no=record[+b.dataset.i]?.id;closeRailDialog(modal);open(no,tab);});
      modal.querySelector('[data-home]')?.addEventListener('click',()=>{closeRailDialog(modal);go('plan');});
      modal.querySelector('[data-add]')?.addEventListener('click',()=>{closeRailDialog(modal);openVision08('ticket');});
      return;
    }
    const d=toolDialog08('随行助手',`<div class="careLeg"><b>${esc(t.train||'车次待定')}</b><span>${esc(t.from)} → ${esc(t.to)}<br><small>${esc(t.day)} 出发</small></span></div>
      <div class="careTabs">${Object.entries(tabs).map(([k,s])=>`<button data-care="${k}">${s}</button>`).join('')}</div>
      <div role="alert"></div><div class="careMain"></div>`,'care09');
    const q=s=>d.querySelector(s),main=q('.careMain'),error=q('[role=alert]');
    const storageKey=prefix+t.id,card=daybookDefaults(t);
    let raw,state,stale=false;
    try{raw=localStorage.getItem(storageKey);state=read(t,raw);}
    catch{stale=true;}
    function save(next){
      error.textContent='';
      try{
        if(stale||raw!==localStorage.getItem(storageKey)||!record.some(r=>r.id===t.id&&identity(r)===identity(t))||
          (typeof railStorageReady==='function'&&!railStorageReady('trips'))){
          error.textContent='其他窗口已修改数据，请重新打开乘车卡。';return false;
        }
        checkBackupPrivacy(next);
        const text=JSON.stringify(next);
        localStorage.setItem(storageKey,text);
        raw=text;state=next;
        window.dispatchEvent(new CustomEvent('care09change',{detail:{id:t.id}}));
        return true;
      }catch{error.textContent='保存失败，请检查本机存储空间或移除疑似密钥的信息。';return false;}
    }
    const session={arrDay:card.arrDay||t.day,arr:card.arr,late:String(reliable17.info(t,card).late)};
    const input=(name,label,value='',type='text',extra='')=>`<label>${esc(label)}<input name="${name}" type="${type}" value="${esc(value)}" autocomplete="off" ${extra}></label>`;
    const num=(name,label,value)=>input(name,label,value,'number','inputmode="numeric" min="0" max="1440"');
    const field=n=>q('[name="'+n+'"]');
    const value=n=>field(n).value.trim();
    const select=(n,title,options)=>`<label>${title}<select name="${n}">${options}</select></label>`;
    const opt=(v,s,on=false)=>`<option value="${esc(v)}" ${on?'selected':''}>${esc(s)}</option>`;
    const common=()=>`<div class="grid08">${input('arrDay','计划到站日期',session.arrDay,'date')+input('arr','计划到站时间',session.arr,'time')}</div>`;
    const lag=(label,n)=>`<div class="grid08">${num('late','晚点（分钟）',session.late)+num('buffer',label,n)}</div><div class="careOutcome" role="status"></div>`;
    const follow=()=>{for(const k of Object.keys(session))session[k]=value(k);};
    const status=()=>q('.careOutcome');
    function delay(){
      const open=record.filter(r=>r.id===t.id||!trips13.closed(r));
      const next=relatedRebookLegs(open,t).next;
      const legs=open.filter(r=>r.id!==t.id);
      const chosen=next?legs.findIndex(r=>r.id===next.id):-1;
      main.innerHTML=`<h3>晚点后还能换乘吗</h3>${common()}
        ${select('next','下一段',opt(-1,'手动填写',chosen<0)+legs.map((r,i)=>opt(i,[r.day,r.train,r.from+' → '+r.to].join(' '),i===chosen)).join(''))}
        ${input('station','下一段出发站',t.to,'text','maxlength="60"')}
        <div class="grid08">${input('day','发车日期',session.arrDay,'date')+input('dep','发车时间','','time')}</div>
        ${lag('换乘预留（分钟）',copilot16.reserve(true))}
        <p class="careHint">按计划和手填累计晚点试算。同站按个人偏好预留，跨站需填写含出站、交通、安检、步行和停检的总用时。单次保存优先，请另核实实际停检。</p>
        <button class="wide" data-book>去 12306 核对 ↗</button>`;
      const kind=()=>transferSummary(t,{from:value('station'),day:value('day'),card:{dep:value('dep')}}).kind;
      const linked=()=>{
        const r=legs[value('next')];
        field('station').value=r?r.from:t.to;field('day').value=r?r.day:session.arrDay;
        field('dep').value=r?daybookDefaults(r).dep:'';
      };
      let prev;
      function update(e){
        follow();
        const name=e?.target.name;
        if(name==='next'){linked();prev=null;}
        if(['day','dep','station'].includes(name)){
          if(name==='station'||field('next').value!=='-1')prev=null;
          field('next').value='-1';
        }
        const k=kind();
        if(legs[value('next')]&&transferSummary(t,legs[value('next')]).sameSeatLeg){status().textContent='同车分段，请按后段车票核座并听广播。';return;}
        if(k!==prev){
          const linked=legs[value('next')];
          field('buffer').value=k==='同站换乘'?reliable17.reserve(true,t,linked):linked?reliable17.savedPair(t,linked)?.minutes??'':'';
          prev=k;
        }
        if(!stationName(value('station'))||!field('buffer').checkValidity()||!(field('buffer').valueAsNumber>0)){
          status().innerHTML='<p class="careHint">请核对下一站，并填写两站之间需要预留的分钟数。</p>';return;
        }
        const a=connectionMinute(session.arrDay,session.arr),b=connectionMinute(value('day'),value('dep'));
        if(a!==null&&b!==null&&b<=a){status().textContent='后车发车必须晚于前车计划到达，请核对日期。';return;}
        const v=gap(session.arrDay,session.arr,session.late,value('day'),value('dep'),value('buffer'));
        result(status(),v,'delay',k);
      }
      q('[data-book]').onclick=booking;
      linked();main.oninput=update;update();
    }
    function metro(){
      const g=gateway08(t.to),rows=schedule(g);
      const official={北京:'https://www.bjsubway.com/station/smcsj/',上海:'https://service.shmetro.com/hcskb/index.htm'}[g.network?.name];
      main.innerHTML=`<h3>末班地铁守护</h3>${common()}
        ${select('line','地铁上车站 · 方向',rows.map((r,i)=>opt(i,r.from+' · '+r.label+' 往'+r.to)).join('')+opt(-1,'手动输入已核对的末班时间'))}
        <div class="careLine"></div>
        <div class="grid08">${input('lastDay','末班发车日期',session.arrDay,'date')+input('last','末班发车时间','','time')}</div>
        ${lag('出站至站台（分钟）',20+(typeof travel18==='object'?travel18.extra():0))}
        <p class="careHint">请计入步行、安检、停检及电梯等候。末班按发车所在的自然日计算，夜间及节假日请复核运营公告。</p>
        ${official?sourceLink(official,'运营方时刻表'):''}
        <button class="wide" data-hub>核对车站与地铁线路</button>`;
      q('[data-hub]').onclick=()=>openStationHub(t.to);
      let datePinned=false;
      function update(e){
        follow();
        const name=e?.target.name;
        if(name==='line')datePinned=false;
        if(name==='lastDay')datePinned=true;
        if(name==='last')field('line').value='-1';
        const r=rows[value('line')],slot=q('.careLine');
        if(r){
          const start=connectionMinute(session.arrDay,'00:00');
          if(!datePinned&&start!==null){
            const previous=session.arr&&session.arr<'04:00'?1:0;
            field('lastDay').value=stamp(start+1440*(Number(r.after)-previous)).slice(0,10);
          }
          field('last').value=r.last;
          slot.textContent=r.from+' · '+r.label+' 往'+r.to+'，首班 '+r.first+'，末班 '+(r.after?'次日 ':'')+r.last+
            '。'+(Number.isFinite(r.distance)?'站点中心直线约 '+r.distance+' 米。':'站距待核实。')+
            '按 2026-12-15 查阅的常规班次估算。'+(!datePinned&&session.arr&&session.arr<'04:00'?'凌晨默认核对此前一晚的班次。':'');
        }else{
          if(name==='line')field('last').value='';
          slot.textContent=(rows.length?'已切换为手动核对。':'没有匹配上车站和方向的末班资料。')+'请按实际地铁上车站、方向和日期填写。';
        }
        const v=gap(session.arrDay,session.arr,session.late,value('lastDay'),value('last'),value('buffer'));
        result(status(),v,'metro',r?'常规班次参考':'手填班次');
      }
      main.oninput=update;update();
    }
    function pack(){
      main.innerHTML=`<h3>出门前再看一眼</h3><div class="careCount" role="status"></div>
       <div class="careChecks"></div>
       <button class="wide" data-hub>核对 ${esc(displayStation(t.from))} 的位置与接驳</button>
       <form class="careAdd">${input('todo','自定义检查项','','text','maxlength="32" placeholder="例如 随身药品" required')}
       <button class="primary">添加</button></form>
       <p class="careHint">勾选即保存在这张乘车卡的本机清单中。改签后请重新检查。不要填写证件号码或密码。</p>`;
      function redraw(){
        const items=checks.concat(state.extra),done=items.filter((s,i)=>state.checked.includes(i)).length;
        q('.careCount').innerHTML=`<b>${done===items.length?'全部检查完毕':'还剩 '+(items.length-done)+' 项'}</b><span>${done} / ${items.length}</span><progress value="${done}" max="${items.length}"></progress>`;
        const list=q('.careChecks');
        list.innerHTML=items.map((s,i)=>`<div><label><input type="checkbox" data-check="${i}" ${state.checked.includes(i)?'checked':''}><span>${esc(s)}</span></label>${i>=checks.length?`<button data-drop="${i}" aria-label="删除检查项 ${esc(s)}">移除</button>`:''}</div>`).join('');
        list.onchange=e=>{
          const el=e.target,i=+el.dataset.check;
          const checked=el.checked?[...state.checked,i]:state.checked.filter(x=>x!==i);
          if(!save({...state,checked})){el.checked=!el.checked;return;}
          redraw();
          q('[data-check="'+i+'"]')?.focus({preventScroll:true});
        };
        list.onclick=e=>{
          const el=e.target.closest('button[data-drop]');if(!el)return;
          const i=+el.dataset.drop;
          if(save({...state,extra:state.extra.filter((_,k)=>k+checks.length!==i),checked:state.checked.filter(x=>x!==i).map(x=>x>i?x-1:x)}))redraw();
        };
      }
      q('[data-hub]').onclick=()=>openStationHub(t.from);
      q('form').onsubmit=e=>{
        e.preventDefault();
        const todo=value('todo');
        if(!todo||checks.concat(state.extra).includes(todo)){error.textContent='请输入新的检查项。';return;}
        if(state.extra.length>=30){error.textContent='每段行程最多自定义 30 项。';return;}
        if(save({...state,extra:[...state.extra,todo]})){field('todo').value='';redraw();}
      };
      redraw();
    }
    function access(){
      main.innerHTML=`<h3>少走路与无障碍接驳</h3>
        ${select('end','选择衔接方向',opt('arr',displayStation(t.to)+' 出站 → 地铁')+opt('dep','地铁 → '+displayStation(t.from)+' 进站'))}
        <form class="carePath">
          <div class="grid08"><label><span data-point>目的地地铁站</span><input name="local" list="careLocal" placeholder="选填站名" autocomplete="off" maxlength="45"></label>
          ${select('prefer','优先考虑',opt('walk','站点更近')+opt('change','少换乘',typeof travel18==='object'&&travel18.extra()>0))}</div>
          <datalist id="careLocal"></datalist>
          <button class="wide primary">比较接驳方案</button>
        </form>
        <div class="careRoute" role="status"></div>
        <div class="careAssist"></div>
        <p class="careHint">直线站距只比较站点中心，不代表实际步行长度。同名换乘可能需出站。未接入电梯位置或实时状态，请提前向车站确认无台阶通道。</p>
        <button class="wide" data-inside>查看站内指南</button>
        <button class="wide" data-help>通过 12306 咨询重点旅客服务</button>`;
      let g,inbound;
      const out=q('.careRoute'),check=q('.careAssist');
      function reset(){
        inbound=value('end')==='dep';
        g=gateway08(inbound?t.from:t.to);
        q('[data-point]').textContent=inbound?'起点地铁站':'目的地地铁站';
        q('#careLocal').innerHTML=g.network?metroNames(g.network).map(s=>opt(s,s)).join(''):'';
        field('local').value='';draw();
      }
      function draw(){
        const query=value('local'),rows=approaches(g,query,inbound);
        if(value('prefer')==='change')rows.sort((a,b)=>a.changes-b.changes||a.n.distance-b.n.distance||a.stops-b.stops);
        out.innerHTML=rows.slice(0,3).map(({n,legs,changes,stops},i)=>{
          const distance=Number.isFinite(n.distance)?'站点直线约 '+n.distance+' 米':'站距未知，请核实';
          let details='';
          if(legs.length&&typeof travel18==='object'){
            const route={n,path:legs,stops,start:legs[0].from,end:legs.at(-1).to};
            const auto=planning17.metroEstimate(g,route,inbound);
            const buffer=(pref09('tc-approach16',{})?.buffer??40)+travel18.extra();
            const info=reliable17.info(t);
            const start=Math.floor((inbound?info.depart:info.eta)/60000)+480-(inbound?buffer+auto.m:0);
            const side=travel18.metroVerify({auto,note:auto.note},start,'地铁');
            const state=!Number.isFinite(start)?'缺少乘车时刻，首末班待核':side.alerts?.length?side.alerts.map(a=>a.tag).join(' · '):'按常规首末班估算';
            details='<small>'+esc(state)+'</small><details><summary>约 '+auto.m+' 分钟 · 其中步行 '+auto.w+' 分钟</summary>'+
              esc(side.note+(inbound?' 进站另留 '+buffer+' 分钟。':info.late?' 已按照手动晚点推算。':' 按计划到站推算。'))+'</details>';
          }
          return `<article>
            <small>${!i?'首选参考':'备选 '+i} · ${distance}</small>
            <b>${esc(n.name)} ${query?' · '+changes+' 次换乘 / '+stops+' 站':''}</b>
            ${legs.length?legs.map(a=>`<p>${esc(g.network.lines[a.line].name)}　${esc(a.from)} → ${esc(a.to)}</p>`).join(''):
            `<p>${esc([...n.lines].join(' / '))}</p>`}${details}
          </article>`;
        }).join('')||`<p class="careHint">${!g.near.length?'附近暂无可核实的地铁站资料。':'未找到可连通路线，请选择完整地铁站名。'}</p>`;
        const buses=(Array.isArray(g.bus)?g.bus:[]).filter(b=>Number.isFinite(b.metres)).sort((a,b)=>a.metres-b.metres).slice(0,2);
        if(buses.length)out.innerHTML+=`<details><summary>附近公交候选</summary>${buses.map(b=>`<p>${esc(b.name)} · 直线 ${b.metres} 米<br>${esc(b.routes.join(' / ')||'线路待核实')}</p>`).join('')}</details>`;
        const need=[displayStation(g.name)+' 站台到大厅的直梯'];
        if(rows.length){
          const r=rows[0];
          need.push(r.n.name+' 的无障碍出入口');
          r.legs.slice(1).forEach(l=>need.push(l.from+' 换乘通道和直梯'));
          if(query)need.push((inbound?r.legs[0]?.from:r.legs.at(-1)?.to)||query);
        }
        check.innerHTML=`<h3>向工作人员核对</h3>
          <small>按首选参考方案逐项确认，仅本次查看有效。</small>
          <div class="careChecks">${need.map(v=>`<div><label><input type="checkbox"><span>${esc(v)}</span></label></div>`).join('')}</div>
          <div class="careLine" role="status"></div>`;
        const mark=()=>{
          const left=check.querySelectorAll('input:not(:checked)').length;
          check.querySelector('.careLine').textContent=left?'还有 '+left+' 处未确认。轮椅出行请先联系车站，请勿使用扶梯。':'你已勾选全部核对项。请以现场设施开放情况为准。';
        };
        check.onchange=mark;mark();
      }
      field('end').onchange=reset;field('prefer').onchange=draw;
      field('local').oninput=()=>{out.textContent='请点上方按钮重新比较。';check.replaceChildren();};
      q('form').onsubmit=e=>{e.preventDefault();draw();};
      q('[data-inside]').onclick=()=>openInside08(g.name);
      q('[data-help]').onclick=booking;
      reset();
    }
    function family(){
      main.innerHTML=`<h3>同行乘车卡</h3>
        <div class="carePeople"></div>
        <form><h3>添加同行人</h3>
          <div class="grid08">${input('nick','昵称','','text','required maxlength="14" placeholder="如 家人 A"')+input('train','车次',t.train,'text','maxlength="12" placeholder="待核对"')}</div>
          <div class="grid08">${input('car','车厢','','text','maxlength="8" placeholder="如 03"')+input('seat','座位或铺位','','text','maxlength="12" placeholder="如 05F"')}</div>
          <div class="careLine" role="alert"></div>
          <button class="primary wide">保存同行人</button>
          <button type="button" class="wide" data-cancel hidden>取消修改</button>
        </form>
        <p class="careHint">默认与本卡同日同区间。仅在本机显示，不随行程分享或备份。请用昵称，勿填电话或证件号。更换行程后请重新核对座位。</p>`;
      const form=q('form'),cancel=q('[data-cancel]'),list=q('.carePeople'),notice=form.querySelector('.careLine');
      let editing=-1;
      function edit(i){
        const person=state.members[i]||{nick:'',train:t.train||'',car:'',seat:''};
        editing=i;
        for(const k of ['nick','train','car','seat'])field(k).value=person[k];
        form.querySelector('h3').textContent=i<0?'添加同行人':'修改同行人';
        cancel.hidden=i<0;notice.textContent='';
        if(i>=0){field('nick').focus();form.scrollIntoView({block:'nearest'});}
      }
      function draw(){
        const self={nick:'我',train:t.train,car:card.carriage,seat:card.seat};
        list.innerHTML=[self,...state.members].map((p,i)=>`<article>
          <small>${esc(p.train||'车次待核对')}${p.train&&t.train&&p.train!==t.train?' · 与本卡不同车次':''}</small>
          <b>${esc(p.nick)}　${esc(p.car?p.car.replace(/车厢$/,'')+'车厢':'车厢待补')} · ${esc(p.seat||'座位待补')}</b>
          ${i?`<div><button data-edit="${i-1}">修改</button><button data-remove="${i-1}">移除</button></div>`:''}
        </article>`).join('');
      }
      list.onclick=e=>{
        const b=e.target.closest('button');
        if(!b)return;
        if(b.dataset.edit!==undefined)return edit(+b.dataset.edit);
        if(b.dataset.remove!==undefined){
          if(!b.dataset.armed){b.dataset.armed='1';b.textContent='确认移除';return;}
          if(save({...state,members:state.members.filter((_,i)=>i!==+b.dataset.remove)})){draw();edit(-1);}
        }
      };
      cancel.onclick=()=>edit(-1);
      form.onsubmit=e=>{
        e.preventDefault();
        const p={nick:value('nick'),train:value('train').toUpperCase(),car:value('car'),seat:value('seat').toUpperCase()};
        if(!p.nick||/[0-9]{7}/.test(Object.values(p).join(' '))||p.train&&!/^[A-Z]?\d{1,5}$/.test(p.train)){
          notice.textContent='请用简短昵称和真实车次号，移除长号码。';return;
        }
        if(editing<0&&state.members.length>=30){notice.textContent='每段行程最多添加 30 位同行人。';return;}
        const members=state.members.slice();
        if(editing<0)members.push(p);else members[editing]=p;
        if(save({...state,members})){draw();edit(-1);list.scrollIntoView({block:'nearest'});}
      };
      draw();
    }
    const pages={delay,metro,pack,access,family},buttons=[...d.querySelectorAll('[data-care]')];
    function show(k){
      for(const b of buttons)b.setAttribute('aria-pressed',b.dataset.care===k);
      main.oninput=null;error.textContent='';
      if(stale&&['family','pack'].includes(k))main.textContent='本机清单或同行记录无法读取。已保留原资料。';
      else pages[k]();
      d.scrollTop=0;
    }
    buttons.forEach(b=>b.onclick=()=>show(b.dataset.care));
    show(Object.hasOwn(pages,tab)?tab:'delay');
  }
  return {open,prune,summary,read,gap,schedule,approaches};
})();
function openCare09(id,tab='delay'){Care09.open(id,tab);}
function careSummary09(t){return Care09.summary(t);}
function carePrune09(rows){Care09.prune(rows);}

