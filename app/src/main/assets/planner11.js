// The service calendar is anchored to the train's originating station. All
// routing times are integer Beijing minutes relative to the user's boarding day.
const planner11=(()=>{
  const DAY=1440,MS=86400000;
  const shift=(d,n)=>new Date(Date.parse(d)+n*MS).toISOString().slice(0,10);
  const clock=n=>String(Math.floor(n%DAY/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  const dateOf=(day,n)=>shift(day,Math.floor(n/DAY));
  const defaultRank={cheap:'最低价',fast:'用时最短',value:'性价比',early:'最早到达'};
  const modeNames={direct:'直达',one:'一换',two:'两换',split:'同车分段',night:'夕发朝至',calendar:'票价日历'};
  let source,lookup;
  if(typeof window!=='undefined')window.addEventListener?.('schedule11change',()=>{source=lookup=undefined;});
  function data(){
    const raw=national10.data||national10.raw||window.GTFS10;
    if(source===raw)return lookup;
    const byName=new Map(),byCode=new Map();
    for(const train of raw.trips){
      byCode.set(train[0],train);
      for(let i=3;i<train.length;i+=3){
        const label=raw.stops[train[i]][1];
        if(!byName.has(label))byName.set(label,[]);
        byName.get(label).push(train,i);
      }
    }
    const days=raw.calendar.map(list=>new Set(list));
    source=raw;
    return lookup={byName,byCode,days,origin:Date.parse(raw.first)/MS,names:raw.stops.map(s=>s[1])};
  }
  function train(day,code){
    const {byCode,names,origin,days}=data();
    const t=byCode.get(String(code||'').trim().toUpperCase()),n=Date.parse(day)/MS-origin;
    if(!t||!days[t[2]].has(n)||shift(day,0)!==day)return null;
    const stops=[];
    for(let i=3;i<t.length;i+=3){
      stops.push({name:names[t[i]],arr:i===3?'':clock(t[i+1]),dep:i===t.length-3?'':clock(t[i+2]),
        arrDay:dateOf(day,t[i+1]),depDay:dateOf(day,t[i+2])});
    }
    return {day,originDay:day,code:t[0],trainNo:t[1],from:stops[0].name,to:stops.at(-1).name,dep:stops[0].dep,
      arr:stops.at(-1).arr,arrDay:stops.at(-1).arrDay,stops,url:national10.info.url};
  }
  function cost(legs,seat){
    let total=0;
    for(const leg of legs){
      const value=leg.price?.[seat];
      if(!Number.isInteger(value)||value<=0||rail10.expired(leg))return null;
      total+=value;
    }
    return total/10;
  }
  function fit(a,b,order,hourly=30){
    if(order==='early')return a.end-b.end||a.duration-b.duration;
    if(order==='fast')return a.duration-b.duration||a.end-b.end;
    const v=c=>c.cost===null?Infinity:c.cost+(order==='value'?c.duration*hourly/60:0);
    return v(a)-v(b)||a.duration-b.duration||a.end-b.end;
  }
  function stationSet(name,near,fixed){
    return new Set(near&&!fixed?rail10.names(rail10.city(name)):[name]);
  }
  function* routes(opts){
    const {day,tab='direct',order='fast',seat=0,near=false,cutoff=-1,trainCode='',via=''}=opts;
    const hourly=Number.isFinite(opts.hourly)?Math.max(0,Math.min(9999,opts.hourly)):30;
    const minWait=Math.max(1,Math.min(360,Number(opts.wait)||(typeof copilot16==='object'?copilot16.reserve(true):20))),maxWait=Math.max(240,minWait+60);
    const {names,days,origin,byName}=data(),date=Date.parse(day)/MS-origin;
    const a=rail10.normalize(opts.from),b=rail10.normalize(opts.to);
    const startNames=stationSet(a,near,opts.lockFrom||opts.atGate),endNames=stationSet(b,near,opts.lockTo);
    const first=new Map(),last=new Map(),direct=new Map(),results=[];
    const fastest=new Map(),dates=new Map([[0,day]]),quotes=new Map();
    const lastMinute=serviceMinutes(opts.deadline);
    const dateAt=d=>{if(!dates.has(d))dates.set(d,shift(day,d));return dates.get(d);};
    const multi=tab==='one'||tab==='two';
    let scans=0,limited=false,lastPause=Date.now();
    function pause(){
      if(Date.now()-lastPause<14)return false;
      lastPause=Date.now();return true;
    }
    // Bound only automatic two-change detours. The user can choose a first
    // transfer to lift this filter. Coordinates never supply travel times.
    const nearPath=new Map();
    const point=n=>national10.points[n];
    const km=(u,v)=>Math.hypot((u[0]-v[0])*85,(u[1]-v[1])*111);
    const oa=point(a),ob=point(b);
    const span=oa&&ob?km(oa,ob):0;
    function allowed(stop){
      if(tab!=='two'||via||!span)return true;
      if(!nearPath.has(stop)){
        const p=point(names[stop]);
        nearPath.set(stop,!p||km(oa,p)+km(p,ob)<=span*1.65+100);
      }
      return nearPath.get(stop);
    }
    if(!Number.isInteger(date)||!a||!b||a===b)return {results,limited};
    function quote(piece){
      const {day,from,to,code}=piece;
      const key=day+'/'+from+'/'+to;
      if(!quotes.has(key))quotes.set(key,new Map(rail10.route(day,from,to).map(q=>[q.code,q])));
      return quotes.get(key).get(code);
    }
    // Never apply a fare to a service that differs in train identity, station,
    // calendar day, or segment times. Mismatches must be visible on plans.
    function slice(t,i,j,offset){
      const start=t[i+2]+offset,end=t[j+1]+offset;
      const day=dateAt(Math.floor(start/DAY)),arrDay=dateAt(Math.floor(end/DAY)),originDay=dateAt(offset/DAY);
      const s={t,i,j,offset,start,end,day,arrDay,originDay,code:t[0],trainNo:t[1],from:names[t[i]],to:names[t[j]],dep:clock(start),arr:clock(end)};
      if(day===originDay&&day===arrDay&&/^[GDC]/.test(s.code)){
        const q=quote(s);
        if(q){
          if(q.trainNo===s.trainNo&&q.dep===s.dep&&q.arr===s.arr)Object.assign(s,q,{start,end});
          else s.conflict=true;
        }
      }
      return s;
    }
    function keep(legs,full=null){
      const start=legs[0].start,end=legs.at(-1).end,duration=end-start;
      if(start<=cutoff||lastMinute!==null&&end>lastMinute)return;
      const row={legs,start,end,duration,cost:cost(legs,seat),full};
      if(!multi){results.push(row);return;}
      if(duration>2*DAY)return;
      if(opts.doorCalc)opts.doorCalc.set(row);
      const key=legs.length===2?legs[0].to:legs[0].to+'/'+legs[1].to;
      const prev=fastest.get(key);
      if(!prev||(opts.doorCalc?opts.doorCalc.compare(row,prev):fit(row,prev,order,hourly))<0)fastest.set(key,row);
    }
    function remember(map,k,p){
      if(!map.has(k))map.set(k,[]);
      map.get(k).push(p);
    }
    for(const name of startNames){
      const index=byName.get(name)||[];
      for(let m=0;m<index.length;m+=2){
        const t=index[m],i=index[m+1],delta=Math.floor(t[i+2]/DAY);
        if(t[i+2]%DAY<=cutoff||!days[t[2]].has(date-delta))continue;
        for(let j=i+3;j<t.length;j+=3){
          const n=names[t[j]];
          if(endNames.has(n)){
            if(!multi&&name!==n){
              const p=slice(t,i,j,-delta*DAY);
              direct.set([p.code,name,n].join('/'),p);
            }
            if(multi)break;
          }
          if(multi&&!startNames.has(n)&&t[j+1]-t[i+2]<2*DAY&&allowed(t[j])&&(!via||via===n))remember(first,t[j],slice(t,i,j,-delta*DAY));
        }
        if(!(m%128)&&pause())yield;
      }
    }
    if(!multi){
      // Some trains are returned by a dated 12306 query before the local GTFS
      // is updated. A matching official journey wins over its planned times.
      const members=new Map();
      for(const [key,l] of direct)if(l.originDay===day&&l.arrDay===day)
        members.set([l.trainNo,l.from,l.to,l.dep,l.arr].join('/'),key);
      for(const l of rail10.dated11(day)){
        if(!startNames.has(l.from)||!endNames.has(l.to))continue;
        const key=[l.code,l.from,l.to].join('/');
        const prev=direct.get(key);
        const alias=members.get([l.trainNo,l.from,l.to,l.dep,l.arr].join('/')),planned=direct.get(alias);
        if(!prev&&planned&&planned.code!==l.code){
          direct.delete(alias);
          direct.set(key,{...planned,...l,originCode:planned.code});
        }else if(!prev?.verified){
          direct.set(key,{...l,arrDay:day,originDay:day,conflict:!!prev});
        }
      }
      for(const l of direct.values()){
        if(pause())yield;
        if(trainCode&&l.code!==trainCode&&l.originCode!==trainCode)continue;
        if(tab==='night'&&((opts.nightType==='D'&&!/^D/.test(l.code))||(opts.nightType==='other'&&/^[GDC]/.test(l.code))))continue;
        if(tab==='split'){
          if(!l.t)continue;
          for(let z=l.i+3;z<l.j;z+=3){
            const middle=names[l.t[z]];
            if(middle===l.from||middle===l.to||via&&middle!==via)continue;
            keep([slice(l.t,l.i,z,l.offset),slice(l.t,z,l.j,l.offset)],l);
          }
        }else if(tab!=='night'||l.start>=17*60&&l.end>=DAY&&l.end<=DAY+12*60&&l.end-l.start>=360)keep([l]);
      }
    }else{
      // Join only exact stop IDs. Duplicate station labels in feeds cannot
      // establish a valid interchange. Index alighting and boarding separately.
      for(const name of endNames){
        const index=byName.get(name)||[];
        for(let m=0;m<index.length;m+=2){
          const t=index[m],j=index[m+1];
          for(let i=j-3;i>=3;i-=3){
            if(startNames.has(names[t[i]]))break;
            if(endNames.has(names[t[i]])||tab==='one'&&!first.has(t[i])||!allowed(t[i]))continue;
            const delta=Math.floor(t[i+2]/DAY);
            for(let d=0;d<=2;d++){
              const off=(d-delta)*DAY;
              if(!days[t[2]].has(date+d-delta)||t[j+1]+off>=3*DAY||t[i+2]+off<=cutoff+minWait)continue;
              remember(last,t[i],slice(t,i,j,off));
            }
          }
          if(!(m%128)&&pause())yield;
        }
      }
      const lower=(arr,x,field)=>{
        let l=0,r=arr.length;
        while(l<r){const m=(l+r)>>1;if(arr[m][field]<x)l=m+1;else r=m;}
        return l;
      };
      for(const rows of last.values())rows.sort((x,y)=>x.start-y.start);
      if(tab==='one'){
        for(const [stop,left] of first){
          const right=last.get(stop);
          if(!right||via&&names[stop]!==via)continue;
          for(const x of left){
            if(pause())yield;
            for(let r=lower(right,x.end+minWait,'start');r<right.length&&right[r].start<=x.end+maxWait;r++){
              const y=right[r];if(x.trainNo!==y.trainNo)keep([x,y]);
            }
          }
        }
      }else{
        // For a fixed middle service, only a few non-dominated feeder options
        // can improve a route. Limit expansion at very dense interchanges.
        const score=(l,left)=>{
          const p=rail10.fresh(l,seat)*10||Infinity;
          const mins=left?-l.start:l.end;
          return order==='cheap'?p:order==='value'?p+hourly*mins/6:mins;
        };
        function best(list,at,left,middle){
          const lo=left?at-maxWait:at+minWait,hi=left?at-minWait:at+maxWait;
          const field=left?'end':'start';
          // Preserve alternatives at each endpoint. A later train arrival can
          // win once the last walk or metro ride has been included.
          const ends=new Map();
          const cmp=(x,y)=>score(x,left)-score(y,left)||(left?y.start-x.start:x.end-y.end);
          for(let i=lower(list,lo,field);i<list.length&&list[i][field]<=hi;i++){
            const row=list[i];if(row.trainNo===middle)continue;
            const key=opts.doorCalc?(left?row.from:row.to):'';
            const pair=ends.get(key);
            if(!pair){ends.set(key,[row]);continue;}
            if(opts.doorCalc&&pair[1])limited=true;
            if(cmp(row,pair[0])<0){pair[1]=pair[0];pair[0]=row;}
            else if(!pair[1]||cmp(row,pair[1])<0)pair[1]=row;
          }
          return Array.from(ends.values()).flat();
        }
        outer:for(const [stop,left] of first){
          if(via&&names[stop]!==via)continue;
          left.sort((x,y)=>x.end-y.end);
          const index=byName.get(names[stop]);
          for(let m=0;m<index.length;m+=2){
            if(!(m%128)&&pause())yield;
            const t=index[m],i=index[m+1];
            if(t[i]!==stop||i+3>=t.length)continue;
            const delta=Math.floor(t[i+2]/DAY);
            for(let d=0;d<=2;d++){
              if(!days[t[2]].has(date+d-delta))continue;
              const off=(d-delta)*DAY,leave=t[i+2]+off;
              if(leave<left[0].end+minWait||leave>left.at(-1).end+maxWait)continue;
              const starts=best(left,leave,true,t[1]);if(!starts.length)continue;
              for(let j=i+3;j<t.length;j+=3){
                if(++scans>180000){limited=true;break outer;}
                if(endNames.has(names[t[j]])||startNames.has(names[t[j]]))break;
                if(!last.has(t[j])||names[t[j]]===names[stop])continue;
                const ends=best(last.get(t[j]),t[j+1]+off,false,t[1]);if(!ends.length)continue;
                const mid=slice(t,i,j,off);
                for(const x of starts)for(const y of ends)if(x.trainNo!==y.trainNo)keep([x,mid,y]);
              }
            }
          }
        }
      }
      for(const v of fastest.values())results.push(v);
    }
    results.sort((x,y)=>fit(x,y,order,hourly));
    return {results,limited};
  }
  function search(opts){
    const gen=routes(opts);
    for(;;){const r=gen.next();if(r.done)return r.value;}
  }
  async function find(opts,active){
    const gen=routes(opts);
    while(active()){
      const r=gen.next();
      if(r.done)return r.value;
      await new Promise(resolve=>setTimeout(resolve,0));
    }
    return null;
  }
  function intermediates(l){
    if(!l.t)return [];
    const out=[],{names}=data();for(let j=l.i+3;j<l.j;j+=3)out.push(names[l.t[j]]);
    return out;
  }
  function sourceInfo(l){
    if(l.verified)return sourceLink(l.url,'12306 已查 · '+(l.asOf||l.day)+(l.price&&rail10.expired(l)&&!l.asOf?.includes('过期')?' · 报价已过期':''))+
      (l.originCode?' · 始发 '+esc(l.originCode)+'，此段 '+esc(l.code):'')+(l.conflict?' · 与本机计划有差异，请重查':'');
    return sourceLink(national10.info.url,'GTFS 计划 · '+national10.info.version)+' · '+(l.conflict?'时刻有变化，请核对':'未向 12306 核实');
  }
  const pref='tc-autoFare11';
  function automatic(){try{return localStorage.getItem(pref)==='1';}catch{return false;}}
  function checkBox(){
    return `<label class="pfAuto"><input type="checkbox" onchange="planner11.toggle(this)" ${automatic()?'checked':''}>确认后自动查价</label>
      <small class="pfNote">仅向 12306 发送日期和站点电报码。支持 15 天内同日始发到达的 G / D / C，浏览器可能限制联网。</small>`;
  }
  function toggle(el){
    try{localStorage.setItem(pref,el.checked?'1':'0');}
    catch{el.checked=false;msg('未能保存查价设置');return;}
    for(const other of document.querySelectorAll('.pfAuto input:not([data-verified])'))other.checked=el.checked;
    if(el.checked&&!el.closest('dialog'))autoFare11();
  }
  function shouldQuery(day,from,to){
    if(!automatic()||navigator.onLine===false||!rail10.active(day))return false;
    const a=rail10.codeOf(from),b=rail10.codeOf(to);
    if(!a||!b||a===b)return false;
    const cache=rail10.live.get([day,a,b].join('/'));
    return !cache||rail10.stale(cache.at);
  }
  function tools(){
    return `<div class="pfActions"><button type="button" onclick="openPlanner11()">省钱与中转</button><button type="button" onclick="openPlanner11('night')">夕发朝至</button><button type="button" onclick="openPlanner11('calendar')">票价日历</button></div>${checkBox()}`;
  }
  return {train,search,find,intermediates,cost,modeNames,defaultRank,sourceInfo,tools,automatic,checkBox,toggle,shouldQuery,lookupIndex14:data,stationSet};
})();
function autoFare11(){
  const target=document.querySelector('#serviceCompare .fetch10');
  if(!target||!confirmed)return;
  const a=rail10.normalize(trip.from),b=rail10.normalize(trip.to);
  if(planner11.shouldQuery(trip.day,a,b))fetchPrice10(target);
}

function openPlanner11(tab='direct',door=false,preset={}){
  const P=planner11;
  if(!Object.hasOwn(P.modeNames,tab))tab='direct';
  const today=offsetDate(0);
  const opts={tab,from:trip.from||'北京南',to:trip.to||'上海虹桥',day:trip.day>=today?trip.day:today,
    seat:0,wait:typeof copilot16==='object'?copilot16.reserve(true):20,order:'fast',near:tab==='night',nightType:'all',trainCode:tab==='split'?(trip.train||''):'',via:'',deadline:'',
    origin:'',destination:'',budget:'',lockFrom:false,lockTo:false,atGate:false};
  const T=typeof travel16==='object'?travel16:null;
  opts.hourly=T?T.hourly():30;
  if(door&&T){opts.near=true;Object.assign(opts,preset);}
  else if(preset.day&&preset.from&&preset.to){
    Object.assign(opts,{day:preset.day,from:preset.from,to:preset.to});
if(preset.sameDay===true&&tab==='direct')opts.deadline='23:59';
    if(preset.near===true&&!(preset.lockFrom&&preset.lockTo))Object.assign(opts,{near:true,lockFrom:!!preset.lockFrom,lockTo:!!preset.lockTo});
  }
  let generation=0,shown=5,results=[],limited=false,filterGroup=-1;
  const dialog=toolDialog08(door?'门到门规划':'省钱与中转','<div class="pfTabs"></div><form></form><div class="pfStatus" role="status"></div><div class="pfBody"></div>','planner11');
  const q=s=>dialog.querySelector(s),form=q('form'),status=q('.pfStatus'),body=q('.pfBody');
  const say=t=>{status.textContent=t;};
  const calendar=()=>opts.tab==='calendar';
  const split=()=>opts.tab==='split';
  const multi=()=>opts.tab==='one'||opts.tab==='two';
  const money=n=>n==null?'缺报价':'¥'+n;
  const pick=(name,label,map)=>`<label>${label}<select name="${name}">${Object.entries(map).map(([v,l])=>`<option value="${v}" ${String(opts[name])===v?'selected':''}>${l}</option>`).join('')}</select></label>`;
  const field=(name,label,attrs='')=>`<label>${label}<input name="${name}" value="${esc(opts[name])}" ${attrs}></label>`;
  const read=()=>{
    for(const [k,v] of new FormData(form))opts[k]=v.trim();
    opts.near=!!form.elements.near?.checked;
    for(const k of ['lockFrom','lockTo','atGate']){
      if(form.elements[k])opts[k]=(door||opts.near)&&form.elements[k].checked;
    }
    opts.seat=Number(opts.seat);opts.wait=Number(opts.wait);opts.trainCode=opts.trainCode.trim().toUpperCase();
    opts.hourly=Number(opts.hourly);
    if(!multi()&&!split())opts.via='';
    if(!split())opts.trainCode='';
    if(calendar()||opts.tab==='night')opts.deadline='';
  };
  function controls(){
    q('.pfTabs').innerHTML=Object.entries(P.modeNames).map(([k,v])=>`<button data-mode="${k}" aria-pressed="${opts.tab===k}">${v}</button>`).join('');
    const list='required maxlength="24" list="pfNames" autocomplete="off"';
    form.innerHTML=`<div class="pfFields">${field('from','出发站',list)}${field('to','到达站',list)}
      ${calendar()?'':field('day','上车日','type="date" min="'+today+'" required')}
      ${pick('seat','成人参考价',rail10.seats)}${calendar()?'':pick('order','排序方式',door?planning17.orders:P.defaultRank)}
      ${calendar()?'':field('hourly','时间成本（元/时）','type="number" required min="0" max="9999" step="1"')}
      ${multi()?field('wait','换乘预留（分）','type="number" min="1" max="360" required'):''}
      ${opts.tab==='night'?pick('nightType','夜车类型',{all:'全部夜车',D:'D 字头',other:'非 G / D / C'}):''}
      ${multi()||split()?field('via',split()?'分段站':'首个中转站','placeholder="选填" list="pfNames" maxlength="24"'):''}
      ${split()?field('trainCode','车次号','placeholder="选填" maxlength="6"'):''}
      ${!calendar()&&opts.tab!=='night'?field('deadline',door?'当天最晚到目的地':'当天最晚抵达','type="time"'):''}
      ${door&&!calendar()?field('budget','全程预算（元）','type="number" min="0" max="99999" step=".01" placeholder="不限"')+field('origin','出发地或地铁站','maxlength="32" placeholder="选填"')+field('destination','目的地或地铁站','maxlength="32" placeholder="如 陆家嘴"'):''}
      </div><datalist id="pfNames"></datalist>
      ${(door||opts.lockFrom||opts.lockTo)&&!calendar()?'<div class="pfChecks"><label><input type="checkbox" name="lockFrom" '+(opts.lockFrom?'checked':'')+'>仅此出发站</label><label><input type="checkbox" name="lockTo" '+(opts.lockTo?'checked':'')+'>仅此到达站</label></div>':''}
      ${door&&!calendar()?'<div class="pfChecks"><label><input type="checkbox" name="atGate" '+(opts.atGate?'checked':'')+'>仅从所选出发站入口算起，预留进站时间</label></div>':''}
      <div class="pfChecks">${calendar()?'':`<label><input name="near" type="checkbox" ${opts.near?'checked':''}>含同城其他站</label>`}
      <button type="button" data-swap>交换车站 ⇄</button></div>
      <button class="primary wide">${calendar()?'查看票价日历':'查找方案'}</button>
      ${!calendar()?'<button type="button" class="wide" data-open-a10>扩展规划 · 跨夜和一次换乘</button>':''}
${T&&!calendar()?'<button type="button" class="wide" data-door>'+(door?'编辑接驳 · 按地铁站估算时长':'门到门比价 · 设置接驳与通勤')+'</button>':''}
      <details><summary>查价设置 · ${P.automatic()?'自动':'按需'}</summary>${P.checkBox()}</details>`;
    if(!calendar())q('[data-open-a10]').onclick=()=>{read();experimentA10.open({from:opts.from,to:opts.to,day:opts.day,deadline:door?'':opts.deadline});};
form.onsubmit=e=>{e.preventDefault();read();run(true);};
    form.oninput=e=>{
      if(!e.target.name)return;
      if(e.target.name==='origin'&&form.elements.atGate)form.elements.atGate.checked=false;
      invalidate();
      if(!['from','to','via'].includes(e.target.name))return;
      const str=e.target.value.trim().replace(/站$/,'');
      q('#pfNames').innerHTML=str?national10.stations.filter(n=>n.includes(str)||rail10.city(n)===str).slice(0,28).map(n=>'<option value="'+esc(n)+'"></option>').join(''):'';
    };
    form.onchange=e=>{
      if(e.target.closest('.pfAuto')){
        q('form summary').textContent='查价设置 · '+(P.automatic()?'自动':'按需');return;
      }
      if(e.target.matches('select,[type="checkbox"],[type="date"],[type="time"]')&&form.checkValidity()){read();run();}
    };
  }
  function invalidate(){
    generation++;results=[];body.replaceChildren();say('条件已修改，请重新查找。');
  }
  function possible(l){
    return l.day===l.arrDay&&l.day===l.originDay&&/^[GDC]/.test(l.code)&&rail10.active(l.day)&&rail10.codeOf(l.from)&&rail10.codeOf(l.to);
  }
  function part(l,i,n){
    const stops=P.intermediates(l),plus=(Date.parse(l.arrDay)-Date.parse(l.day))/86400000;
    const dep=l.day.slice(5),arr=l.arrDay.slice(5);
    return `<div class="pfLeg"><div class="pfHead"><b>${esc(l.code)} <small>${l.originDay&&l.originDay!==l.day?l.originDay.slice(5)+' 始发 · ':''}${dep} 上车</small></b>
      ${n>1?'<strong>'+money(rail10.fare(l,opts.seat))+'</strong>':''}</div>
      <div class="pfTrack"><div><b>${l.dep}</b><span>${esc(l.from)}</span></div><em>${serviceDuration(l.end-l.start)}</em>
      <div><b>${l.arr}${plus?'<sup>+'+plus+'</sup>':''}</b><span>${esc(l.to)}</span></div></div>
      <small>${plus?arr+' 到达 · ':''}${P.sourceInfo(l)}</small>
      ${stops.length?'<details><summary>计划中停 '+stops.length+' 站</summary>'+stops.map(esc).join(' · ')+'</details>':''}
      ${n>1?' <button data-query="'+i+'">带入此段查票</button>':''}
      ${l.price&&typeof openData12==='function'?'<button data-history="'+i+'">票价历史与有效期 ›</button>':''}</div>`;
  }
  function card(c,id){
    const legs=c.legs,first=legs[0],last=legs.at(-1);
    const alternatives=first.from!==rail10.normalize(opts.from)||last.to!==rail10.normalize(opts.to);
    const ref=opts.benchmark,difference=rail10.fresh(ref,opts.seat)&&c.cost!==null?Math.round((rail10.fare(ref,opts.seat)-c.cost)*10)/10:null;
    const compared=difference!==null&&!split()&&(multi()||alternatives)?
      '<p>原站对直达已查最低 '+esc(ref.code)+' '+money(rail10.fare(ref,opts.seat))+'，此方案'+(difference>0?'少 ¥'+difference:difference<0?'多 ¥'+(-difference):'同价')+'。<br>'+P.sourceInfo(ref)+'</p>':'';
    const full=rail10.fresh(c.full,opts.seat),diff=full&&c.cost?Math.round(10*(full-c.cost))/10:null;
    const old=legs.map(l=>rail10.fare(l,opts.seat));
    const expired=c.cost===null&&old.every(Boolean)?'已过期 · 历史 '+money(Math.round(old.reduce((a,b)=>a+b,0)*10)/10):'';
    const gap=(l,i)=>split()?`<div class="pfGap">在 ${esc(l.from)} 分票 · 同一列车</div>`:
      `<div class="pfGap">${esc(l.from)} 同站换乘 · 间隔 ${l.start-legs[i-1].end} 分钟</div>`;
    const note=split()?`<p>整程 ${money(full)}${diff==null?'':diff>0?' · 分段少 ¥'+diff:diff<0?' · 分段多 ¥'+(-diff):' · 价格相同'}。分段出票不保证原座，请核对两张票的车厢和座位。</p>
      <details class="pfSeats"><summary>核对是否换座</summary><div class="pfFields">
      <label>前段车厢及座位<input maxlength="15" placeholder="如 03车05A"></label><label>后段车厢及座位<input maxlength="15" placeholder="如 03车05A"></label></div><small>请按相同格式填写车厢和座位。</small></details>`:opts.tab==='night'?`<p>夜间在车上 ${serviceDuration(Math.min(last.end,1860)-Math.max(first.start,1320))}（22 时至次日 7 时），可少住一晚。是否有卧铺须查 12306。</p>`:'';
    const priceOk=legs.every(possible);
    const actions=`<div class="pfButtons">${priceOk?'<button data-price>查'+(legs.length>1?'各段':'该段')+'票价</button>':'<button data-book>去 12306 ↗</button>'}
      ${legs.length===1?'<button data-query="0">带入首页</button>':'<button data-book>去 12306 ↗</button>'}</div>`;
    return `<article data-result="${id}">
      ${c.access16?T.detail(c):''}<div class="pfHead"><b>${serviceDuration(c.duration)}</b>
      <strong>${rail10.seats[opts.seat]} ${expired||money(c.cost)}</strong></div>
      ${alternatives?'<p class="pfWarn">同城其他站 · 请核对出发及到达车站</p>':''}
      ${compared}
      ${legs.map((l,i)=>(i?gap(l,i):'')+part(l,i,legs.length)).join('')}
      ${note}${actions}
      <button type="button" class="wide" data-work-add>${preset.workspace&&legs.length===1?'加入工作台 · 设为备选':legs.length===1?'加入旅行工作台':'整组加入工作台 · '+legs.length+' 段'}</button>
    ${typeof openCost12==='function'?'<button class="wide" data-cost>全程费用比较 ›</button>':''}
      ${split()&&T?'<button data-split16 class="wide">分票保存 · 换座提醒</button>':''}
      <details><summary>保存${split()?'整程':multi()?'联程':'乘车卡'}</summary>
      <label class="pfAuto"><input type="checkbox" data-verified>已按实际车票核对车次、日期、时刻</label>
      <button class="wide" data-save disabled>保存到我的行程</button></details>
      </article>`;
  }
  const display=()=>{
    let hint='已排除过点车次。';
    if(multi())hint+='按相同站点编号匹配，每次最多等待 '+Math.max(240,opts.wait+60)+' 分钟，总用时不超过 48 小时。各换乘点组合仅列优选，换乘通道及停检时间请另核对。';
    if(opts.tab==='two')hint+='两次换乘按中间车次筛选代表方案，默认过滤明显绕行，可填写首个中转站放宽范围。';
    if(split())hint+='两段属于同一趟列车的运行计划，仅按列车停靠站分段，余票待查。';
    if(opts.tab==='night')hint+='17 时起发车，次日 12 时前到站，全程至少 6 小时。卧铺、动卧席别请另查。';
    if(door&&T)hint+='门到门按两端接驳和进站预留估算。时间按北京时间计算，不含临时管制及实时路况。';
    else if(opts.near)hint+='同城站按车站索引归组，可打开门到门比价补充接驳。';
    if(opts.order==='value')hint+='按总价加每小时 '+opts.hourly+' 元时间成本排序。';
    hint+='仅用各段均在 15 分钟内的有效报价比价，过期与缺价另作参考。时刻及价格以 12306 为准。';
    const cheapest=results.filter(c=>c.cost!==null).reduce((n,r)=>Math.min(n,r.cost),Infinity);
    const ids=results.map((_,i)=>i).filter(i=>filterGroup<0||results[i].access16?.group===filterGroup);
    let coverage=railCoverage.read(opts);
    if(!ids.length){
      const reason=filterGroup>=0?'当前分组没有方案。':opts.deadline&&!door?'已排除过点车次，仅查当天 '+opts.deadline+' 前到达。':
        opts.tab==='direct'?'已排除过点车次。':'当前'+P.modeNames[opts.tab]+'条件下未匹配方案，直达计划另计。';
      coverage=railCoverage.filtered(coverage,reason);
    }
    const action=coverage.state==='filtered'&&filterGroup<0&&(opts.tab!=='direct'||opts.deadline)?
      '<button type="button" data-clear-coverage>清除筛选 · 查直达</button>':'';
    const detail=results.length?'方案可含独立的 12306 记录，按各段来源核对。':'';
    body.innerHTML=railCoverage.card(coverage,{scope:'planner',action,detail})+`${door?planning17.summary(results,opts,limited,hint):'<div class="pfHead"><b>'+(limited?'部分结果 · ':'')+results.length+' 个方案</b>'+(isFinite(cheapest)?'<strong>已查最低 ¥'+cheapest+'</strong>':'')+'</div><p>'+hint+'</p>'}
    ${filterGroup<0?'':'<button class="wide" data-unfilter>正在查看'+(filterGroup===1?'待补资料':'不符合条件')+' · 显示全部</button>'}
      ${ids.slice(0,shown).map(i=>card(results[i],i)).join('')}
    ${ids.length>shown?'<button class="wide" data-more>再看 '+Math.min(5,ids.length-shown)+' 个</button>':''}`;
  };
  function drawCalendar(){
    const a=rail10.normalize(opts.from),b=rail10.normalize(opts.to);
    const data=Array.from({length:15},(_,i)=>{
      const day=offsetDate(i);
      const cut=i===0?serviceMinutes(railCalendar().toISOString().slice(11,16)):-1;
      const rows=rail10.route(day,a,b).filter(c=>c.start>cut&&rail10.fare(c,opts.seat));
      const cheapest=rows.filter(c=>rail10.fresh(c,opts.seat)).sort((x,y)=>x.price[opts.seat]-y.price[opts.seat])[0];
      return {day,cheapest,old:rows.find(c=>rail10.expired(c))};
    });
    const min=Math.min(...data.map(({cheapest})=>rail10.fare(cheapest,opts.seat)||Infinity));
    body.innerHTML=`<div class="pfHead"><b>未来 15 天 · ${rail10.seats[opts.seat]}</b>${isFinite(min)?'<strong>最低 ¥'+min+'</strong>':''}</div>
    <p>只比较 15 分钟内有效、尚未发车的成人报价。缺少有效报价的日期保留一条历史参考。</p>
    <div class="pfCalendar">${data.map(({day,cheapest:q,old})=>{
      const price=rail10.fresh(q,opts.seat);
      return `<button data-day="${day}" class="${price===min?'pfLow':''}">
        <span>${day.slice(5)} 周${'日一二三四五六'[new Date(day).getUTCDay()]}</span>
        <b>${price?'¥'+price:old?'旧 ¥'+rail10.fare(old,opts.seat):'暂无报价'}</b><small>${q?esc(q.code):old?esc(old.code)+' · 过期':'查方案'}</small></button>`;
    }).join('')}</div>
    <details><summary>12306 报价来源与查询时间</summary>${data.filter(r=>r.cheapest||r.old).map(r=>'<p>'+r.day+' · '+P.sourceInfo(r.cheapest||r.old)+'</p>').join('')||'本机没有该区间、席别的查价记录。'}</details>`;
  }
  async function run(submit=false,note=''){
    const seq=++generation,active=()=>dialog.open&&seq===generation;
    body.replaceChildren();shown=5;results=[];filterGroup=-1;
    const from=rail10.normalize(opts.from),to=rail10.normalize(opts.to);
    if(!from||!to||from===to)return say('请填写不同的出发站和到达站。');
    if(calendar()){say('');drawCalendar();return;}
    if(!opts.day||opts.day<offsetDate(0)||!form.checkValidity())return say('请核对乘车日期及车站。');
    if(opts.trainCode&&!/^[A-Z]?\d{1,5}$/.test(opts.trainCode))return say('请核对车次号。');
    if(submit&&P.shouldQuery(opts.day,from,to)){
      say('正在核对指定站对的直达时刻与票价…');
      try{
        const requestedDay=opts.day;
        await rail10.get(requestedDay,from,to);
        if(!active())return;
        if(typeof data12==='object')data12.refreshFares(requestedDay,true);
      }
      catch(e){note=e.message;}
      if(!active())return;
    }
    say('正在按开行日期匹配…');
    const now=railCalendar();
    const cutoff=opts.day===offsetDate(0)?now.getUTCHours()*60+now.getUTCMinutes():-1;
    const deadline=serviceMinutes(opts.deadline);
    opts.benchmark=rail10.route(opts.day,from,to).filter(l=>l.start>cutoff&&(deadline===null||l.end<=deadline)&&rail10.fresh(l,opts.seat))
      .sort((a,b)=>a.price[opts.seat]-b.price[opts.seat])[0];
    const doorCalc=door?planning17.calculator(opts):null;
    if(door)opts.benchmark=null;
    let data;
    try{
      data=await P.find({...opts,deadline:door?'':opts.deadline,doorCalc,via:rail10.normalize(opts.via),cutoff},active);
    }catch{
      if(active()){
        say(note);
        body.innerHTML=railCoverage.card(railCoverage.failed(opts.day),{scope:'planner'});
      }
      return;
    }
    if(!active()||!data)return;
    ({results,limited}=data);
    if(doorCalc){results.forEach(doorCalc.set);results.sort(doorCalc.compare);}
    say(note);display();
    if(submit&&door)body.scrollIntoView({block:'start'});
  }
  async function prices(row,button){
    if(button.disabled)return;
    if(navigator.onLine===false)return say('当前离线，保留上次查价记录。');
    const token=generation,legs=row.full?[...row.legs,row.full]:row.legs;
    button.disabled=true;button.textContent='正在查价…';
    const seen=[];
    for(const l of legs){
      if(token!==generation||!dialog.open)return;
      try{
        await rail10.get(l.day,l.from,l.to);
        if(token!==generation||!dialog.open)return;
        if(typeof data12==='object')data12.refreshFares(l.day,true);
        const next=rail10.route(l.day,l.from,l.to).find(k=>k.code===l.code&&k.trainNo===l.trainNo&&k.dep===l.dep&&k.arr===l.arr);
        seen.push(l.from+' → '+l.to+' '+money(rail10.fare(next,opts.seat)));
      }catch(e){seen.push(e.message);break;}
    }
    if(token!==generation||!dialog.open)return;
    status.scrollIntoView({block:'nearest'});
    await run(false,seen.join(' · '));
  }
  function save(row){
    const legs=row.full?[row.full]:row.legs;
    const used=new Set(record.flatMap(r=>[r.id,r.connection?.id]));
    const group=nextBackupID(used,Date.now());
    const title=legs[0].from+' → '+legs.at(-1).to;
    const add=legs.map((l,order)=>{
      const t={id:nextBackupID(used,Date.now()),from:l.from,to:l.to,day:l.day,train:l.code,deadline:'',card:{dep:l.dep,arr:l.arr,arrDay:l.arrDay}};
      if(legs.length>1)t.connection={id:group,title,order};
      return t;
    });
    if(add.some(t=>record.some(r=>backupTripKey(r)===backupTripKey(t)))){say('已有相同乘车段，没有重复写入。');status.scrollIntoView({block:'nearest'});return;}
    if(persist([...record,...add])){
      closeRailDialog(dialog);go('trips');msg('已按核对的时刻保存行程');
    }
  }
  body.oninput=e=>{
    const el=e.target;
    if(el.hasAttribute('data-verified'))el.closest('details').querySelector('[data-save]').disabled=!el.checked;
    const seats=el.closest('.pfSeats');
    if(seats){
      const [a,b]=Array.from(seats.querySelectorAll('input')).map(q=>q.value.trim().replace(/\s/g,'').toUpperCase());
      seats.querySelector('small').textContent=!a||!b?'请按相同格式填写车厢和座位。':a===b?'两段记录相同，请再次核对票面。':'两段记录不同，请在分段站按票面换座。';
    }
  };
  dialog.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const k=b.dataset;
    if('clearCoverage'in k){
      read();Object.assign(opts,{tab:'direct',deadline:'',trainCode:'',via:'',nightType:'all'});
      controls();run();return;
    }
    if(k.mode||k.day){
      read();opts.tab=k.mode||'direct';
      if(k.day){opts.day=k.day;opts.near=false;}
      if(opts.tab==='night'){opts.near=true;opts.deadline='';}
      if(!split())opts.trainCode='';
      if(!split()&&!multi())opts.via='';
      controls();run(!!k.day);dialog.scrollTop=0;return;
    }
    if('swap'in k){read();opts.atGate=false;[opts.from,opts.to]=[opts.to,opts.from];[opts.origin,opts.destination]=[opts.destination,opts.origin];[opts.lockFrom,opts.lockTo]=[opts.lockTo,opts.lockFrom];controls();run();return;}
    if('deadline'in k){read();opts.deadline=k.deadline;controls();run();return;}
    if('unknown'in k||'failed'in k||'unfilter'in k){filterGroup='unknown'in k?1:'failed'in k?2:-1;shown=5;display();body.scrollIntoView({block:'start'});return;}
    if('more'in k){const top=dialog.scrollTop;shown+=5;display();dialog.scrollTop=top;return;}
    if('book'in k){booking();return;}
    if('door'in k&&T){
      read();T.access(opts,()=>{if(!dialog.open)return;if(!door)opts.near=true;door=true;dialog.querySelector('h2').textContent='门到门规划';opts.hourly=T.hourly();controls();run(true);});return;
    }
    const item=b.closest('[data-result]'),row=results[+item?.dataset.result];if(!row)return;
    if('workAdd'in k)return planner18.fromResults(row.legs,opts.seat,row.legs.length===1?preset.workspace:null);
    if('split16'in k&&T){T.split(row,item,dialog);return;}
    if('price'in k)prices(row,b);
    if('cost'in k)openCost12({...row,seat:opts.seat});
    if('history'in k){openData12('fare',{...row.legs[+k.history],seat:opts.seat});return;}
    if('save'in k&&item.querySelector('[data-verified]').checked)save(row);
    if('query'in k){
      const l=row.legs[Number(k.query)];if(!l)return;
      trip={from:l.from,to:l.to,day:l.day,train:l.code,deadline:'',serviceDate:l.verified?l.day:''};
      question='';needsParse=false;invalidateDraft();closeRailDialog(dialog);go('plan');confirmTrip();
    }
  });
  const refresh=e=>{
    if(!dialog.open)return;
    read();run(false,e.type==='fare12change'?'已按最新查价记录重新计算':'已使用更新后的全国计划');
  };
  window.addEventListener('schedule11change',refresh);
  window.addEventListener('fare12change',refresh);
  window.addEventListener('fare14expired',refresh);
  dialog.addEventListener('close',()=>{
    generation++;
    window.removeEventListener('schedule11change',refresh);
    window.removeEventListener('fare12change',refresh);
    window.removeEventListener('fare14expired',refresh);
  },{once:true});
  controls();run();
}

