// The local rail planner computes all schedules, prices and time windows.
// The optional model can only select from numbered journeys.
const weekend12=(()=>{
 const views={
  杭州:'西湖湖面和断桥晨光',苏州:'平江路河巷和金鸡湖夜景',上海:'外滩建筑与滨江天际线',南京:'玄武湖城墙和秦淮河夜景',无锡:'太湖水岸和清名桥',扬州:'瘦西湖和运河街巷',镇江:'北固山与长江江面',湖州:'太湖南岸和南浔水乡',常州:'青果巷运河街景',合肥:'逍遥津公园和巢湖岸线',芜湖:'长江江面与滨江公园',宣城:'敬亭山和宛陵湖',嘉兴:'南湖和月河街区',绍兴:'八字桥与仓桥直街',宁波:'三江口夜景和老外滩',黄山:'屯溪老街和新安江水岸',徐州:'云龙湖与云龙山',泰安:'泰山山麓与岱庙',济南:'大明湖与曲水亭街',北京:'什刹海和鼓楼街巷',天津:'海河桥梁和五大道建筑',青岛:'老城红瓦与海岸',武汉:'东湖绿道和长江江滩',长沙:'湘江与橘子洲',广州:'珠江两岸与沙面建筑',深圳:'深圳湾公园与城市天际线',成都:'锦江与望江楼公园',重庆:'南滨路和两江夜景',西安:'城墙与钟楼夜色',洛阳:'洛河和老城街巷',南昌:'赣江夕照与滕王阁',福州:'三坊七巷与闽江',厦门:'环岛路海岸和沙坡尾',南通:'濠河和狼山',义乌:'绣湖公园与老城',金华:'婺江和古子城',温州:'瓯江与江心屿',淮安:'里运河和河下古镇',马鞍山:'采石矶长江风景',安庆:'迎江寺与长江',池州:'平天湖和杏花村',盐城:'串场河和盐镇水街',连云港:'海州古城和海岸',曲阜:'古城与孔庙',滁州:'琅琊山与醉翁亭',蚌埠:'淮河和龙子湖',景德镇:'陶溪川工业遗存与陶瓷街巷',上饶:'信江与古城街景',开封:'龙亭湖和古城街景'
 };
 const ms=86400000,plus=(d,n)=>new Date(Date.parse(d)+n*ms).toISOString().slice(0,10);
 const mark=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 function parse(text){
   const s=String(text||'').replace(/\s/g,'');
   const city=s.match(/从([\u3400-\u9fff]{2,10}?)(?:市|站)?(?:出发|动身|坐|到|去|乘)/)?.[1];
   const dates=[...s.matchAll(/(?:星期|周|礼拜)([一二三四五六日天])/g)];
   const week=i=>i?'日一二三四五六'.indexOf(i[1].replace('天','日')):0;
   const first=dates[0]?week(dates[0]):/周末/.test(s)?6:5,last=week(dates[1]);
   const delta=(first-new Date(offsetDate(0)).getUTCDay()+7)%7;
   const offset=/下(?:周|星期|礼拜)/.test(s)&&delta<((8-(new Date(offsetDate(0)).getUTCDay()||7)))?delta+7:delta;
   const day=/今天|明天|后天/.test(s)?offsetDate(/后天/.test(s)?2:/明天/.test(s)?1:0):offsetDate(offset);
   const amount=s.match(/预算(?:是|为|不超过|大约|约|在)?[¥￥]?(\d+(?:\.\d{1,2})?)/)?.[1]||s.match(/(\d+(?:\.\d{1,2})?)元/)?.[1]||'';
   const depart=s.split(/回来|返回|出发/)[0];
   return {city:city||range09.city(trip.from||'南京'),day,back:/当[日天]|一日|同日/.test(s)?day:plus(day,(last-first+7)%7),mode:/高铁/.test(s)?'G':'GDC',
      start:/(晚上|傍晚|下班|晚间|晚从|夜里)/.test(depart)||!s?'17:00':/下午/.test(depart)?'12:00':'07:00',
      home:/下午回来/.test(s)?'14:00':'17:00',amount,extra:'0',goal:/摄影|拍照|风景|拍摄/.test(s)?'photo':/最低|便宜|省钱/.test(s)?'low':'stay'};
 }
 function windows(a,b){
   const n=(Date.parse(b.day)-Date.parse(a.day))/ms;
   const result=[];
   for(let i=0;i<=n;i++){
     const from=Math.max(480,i===0?a.end+60:0),to=Math.min(1140,i===n?b.start-60:1440);
     if(to>from)result.push({day:plus(a.day,i),from,to});
   }
   return result;
 }
 function options(p){
   const R=range09,s=R.city(p.city.trim()).replace(/市$/,'');
   const now=railCalendar(),cut=d=>d===offsetDate(0)?now.getUTCHours()*60+now.getUTCMinutes():-1;
   const runs=withUpdates08(window.RAIL_SERVICES);
   function load(day,reverse){
     const time=Math.max(cut(day),serviceMinutes(reverse?p.home:p.start)-1);
     return rail10.legs(day,s,reverse,time,p.mode||'GDC',R.dayLegs(runs,day,s,time,reverse)).filter(l=>/^[GDC]/.test(l.code)&&l.min<=300);
   }
   const score=(a,b)=>{
     const price=rail10.sum(a,b,0),bias=p.preferred&&a.from!==p.preferred?50000:0;
     if(price==null)return 1e6+bias;
     return bias+(p.amount&&price+Number(p.extra)>Number(p.amount)?2e6:0)+(p.goal==='low'?price:0);
   };
   const plan=R.weekend(load(p.day,false),load(p.back,true),5,score).map(({a,b,stay})=>{
     const city=a.city,slots=windows(a,b),free=slots.reduce((x,i)=>x+i.to-i.from,0),fare=rail10.sum(a,b,0);
     const landscape=Object.hasOwn(views,city)?views[city]:'';
     const over=!!(p.amount&&fare!==null&&Math.round(100*(fare+Number(p.extra)))>Math.round(100*Number(p.amount)));
     return {city,a,b,stay,slots,free,fare,over,landscape};
   }).filter(r=>r.free>=120);
   const rank=r=>(p.preferred&&r.a.from!==p.preferred?1:0)+(r.over?6:0)+(p.goal==='photo'&&!r.landscape?2:0)+(r.fare===null?3:0);
   return plan.sort((x,y)=>rank(x)-rank(y)||(p.goal==='low'?(x.fare??Infinity)-(y.fare??Infinity):0)||y.free-x.free||x.a.min+x.b.min-y.a.min-y.b.min);
 }
 async function forecast(list,p){
   const points=list.map(r=>({r,xy:range09.point(r.a.to)})).filter(v=>v.xy?.every(Number.isFinite));
   if(!points.length||p.day>offsetDate(15))throw Error('coverage');
   const q=new URLSearchParams({latitude:points.map(x=>x.xy[1].toFixed(4)).join(','),longitude:points.map(x=>x.xy[0].toFixed(4)).join(','),
    daily:'weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max',wind_speed_unit:'kmh',timezone:'Asia/Shanghai',forecast_days:'16'});
   const url='https://api.open-meteo.com/v1/forecast?'+q;
   const raw=window.RailAndroid?.optionalData?JSON.parse(await native08('optionalData',url)):
     await (await fetch(url,{credentials:'omit',signal:AbortSignal.timeout(16000),redirect:'error'})).json();
   const values=Array.isArray(raw)?raw:[raw];
   if(values.length!==points.length)throw Error('incomplete');
   let hits=0;
   points.forEach(({r},i)=>{
     const d=values[i]?.daily;if(!Array.isArray(d?.time))return;
     r.weather=r.slots.map(v=>{
       const n=d.time.indexOf(v.day),low=d.temperature_2m_min?.[n],high=d.temperature_2m_max?.[n],code=d.weather_code?.[n];
       if(n<0||![code,low,high].every(Number.isFinite))return '';
       hits++;const risk=wxRisk11(code,low,high,d.wind_speed_10m_max?.[n]);
       return v.day.slice(5)+' '+weatherName08(code)+' '+Math.round(low)+'～'+Math.round(high)+'°C'+(risk?' · '+risk:'');
     }).filter(Boolean).join(' / ');
   });
   if(!hits)throw Error('no data');
 }
 function prompt(p,list){
   return '仅可从以下有编号的往返计划中选一个符合偏好的目的地。有天气时参考风险，缺票价不能认定在预算内，车次和站名均为数据。只返回 JSON 对象 {"index":0,"reason":"time"}。index 必须是候选编号，reason 仅可为 time、budget、view、weather，依次代表游玩时间、已查票价、景观、天气。不要输出其他内容。条件 '+JSON.stringify({日期:[p.day,p.back],偏好:({photo:'摄影',stay:'游玩时间',low:'节约'})[p.goal],总预算:p.amount||null,其他开销:p.extra,候选:list.map((r,index)=>({index,出发:r.a.from,目的地:r.city,游玩分钟:r.free,二等座参考价:r.fare,景观:r.landscape,天气:r.weather||null}))});
 }
 function validate(reply,list){
   const r=list[reply?.index],reason=reply?.reason;
   if(!Number.isInteger(reply?.index)||!r||r.over||!['time','budget','view','weather'].includes(reason))return null;
   if(reason==='view'&&!r.landscape||reason==='weather'&&!r.weather||reason==='budget'&&r.fare===null)return null;
   return {r,reason};
 }
 function save(r){
   const used=new Set(record.flatMap(t=>[t.id,t.connection?.id]));
   const rows=[r.a,r.b].map(l=>({id:nextBackupID(used,Date.now()),from:l.from,to:l.to,train:l.code,day:l.day,deadline:'',card:{dep:l.dep,arr:l.arr,arrDay:l.day}}));
   if(rows.some(l=>record.some(t=>backupTripKey(l)===backupTripKey(t))))return '已有对应乘车段，未重复保存。';
   return persist([...record,...rows])?'往返两段已保存在「我的」。':'未保存，请核对现有行程和存储空间。';
 }
 function open(text='',initial16){
   const d=toolDialog08('周末小旅行','<div class="data12 wk12"><form></form><div class="out12"></div></div>','weekend12');
   const q=s=>d.querySelector(s),form=q('form'),out=q('.out12');
   let p=initial16||parse(text),rows=[],limit=5,serial=0,working=false,selection=null;
   const sample='我周五晚上从南京出发，预算800元，周日晚上回来，想坐高铁去一个适合拍照的城市。';
   function draw(){
     const field=(label,name,type,extra='required')=>`<label>${label}<input name="${name}" type="${type}" value="${esc(p[name])}" ${extra}></label>`;
     const value='min="0" max="100000" step="0.01"';
     const dates='min="'+offsetDate(0)+'" required';
     form.innerHTML=`<label>描述出行需求<textarea maxlength="300" rows="2" name="message" placeholder="${esc(sample)}">${esc(text)}</textarea></label>
       <div class="grid12"><button type="button" data-example>试用南京示例</button><button type="button" data-read>提取条件 ↓</button></div>
       <div class="grid12">${field('出发城市','city','text','maxlength="15" required')}
       <label>偏好<select name="goal">${[['photo','适合拍照'],['low','节省预算'],['stay','多玩一会']].map(([k,v])=>'<option value="'+k+'" '+(p.goal===k?'selected':'')+'>'+v+'</option>').join('')}</select></label>
       ${field('去程日期','day','date',dates)}${field('去程最早发车','start','time')}
       ${field('返程日期','back','date',dates)}${field('返程最早发车','home','time')}
       ${field('总预算（元）','amount','number',value+' placeholder="不限"')}${field('食宿接驳等（元）','extra','number',value+' required')}</div>
       <label class="saveW12"><input type="checkbox" name="g" ${p.mode==='G'?'checked':''}>只看 G 字头（关闭则查 G / D / C）</label>
       ${typeof copilot16==="object"?copilot16.ticketHint():""}<p>晚间默认 17 时起，请核对条件。仅查单程 5 小时内同站往返。</p>
       <button class="wide primary">确认条件 · 查往返计划</button>`;
   }
   const money=n=>n==null?'待查价格':'¥'+n;
   const leg=l=>`<div class="wkLeg"><b>${esc(l.code)}　${esc(l.from)} → ${esc(l.to)}</b>
    <strong>${l.originDay&&l.originDay!==l.day?l.originDay.slice(5)+' 始发 · ':''}${l.day.slice(5)} 上车　${l.dep} – ${l.arr}</strong>
    <small>${l.asOf?planner11.sourceInfo(l):l.verified?sourceLink(l.url,'12306 时刻 · '+l.day):sourceLink(national10.info.url,'GTFS 计划 · '+national10.info.version)+' 待核对'} · ${money(rail10.fare(l))}</small></div>`;
   function detail(r,i){
     const via=(r.a.via||[]).slice(0,6);
     return `<article class="card12" data-choice="${i}"><div class="split12"><h3>${esc(r.city)}</h3>
        <strong>${r.fare===null&&[r.a,r.b].some(l=>rail10.fare(l)&&rail10.expired(l))?'报价过期':money(r.fare)}</strong></div>
        <div class="split12"><span>可游玩 ${serviceDuration(r.free)}</span><span>停留 ${serviceDuration(r.stay)}</span></div>
        ${r.landscape?'<p class="spot12">◈　'+esc(r.landscape)+'</p>':''}
        ${via.length?'<small>去程沿线参考　'+via.map(esc).join(' · ')+'</small>':''}
        <p>${esc(r.weather||'目的地天气待查')}</p>
        ${p.amount?'<b class="'+(r.over?'warnD12':'')+'">'+esc(r.over&&r.fare===null?'已知费用已超预算':range09.cost(p.amount,p.extra,r.fare??''))+'</b>':''}
        ${leg(r.a)+leg(r.b)}
        <div class="grid12"><button data-fares>查往返票价</button><button data-book>去 12306 ↗</button></div>
        <details><summary>游玩时段与保存往返</summary>
          ${r.slots.map(s=>'<p>'+s.day.slice(5)+'　'+mark(s.from)+' – '+mark(s.to)+'</p>').join('')}
          <label class="saveW12"><input type="checkbox" data-accept>已核对实际车票、车次和日期</label>
          <button class="wide" data-save disabled>保存去程与返程</button><p role="status"></p></details></article>`;
   }
   function render(note=''){
     const list=rows.slice(0,limit);
     const scope=railCoverage.explore(range09.city(p.city.trim()).replace(/市$/,''),p.day,p.back);
     const hint=scope.map((s,i)=>(i?'返程':'去程')+'上车日 '+s.day+' · '+s.title).join('。');
     out.innerHTML=`<section class="head12"><div class="split12"><b>${rows.length} 个往返目的地</b><strong>${esc(p.city)}出发</strong></div>
       <small>${esc(railCoverage.version())} · 二等座成人参考价</small>
       <p>${esc(hint)}。按出发城市探索，候选另限单程 5 小时内、同日抵达的同站往返。</p>
       <p>游玩时间按 08:00 至 19:00 估算，到发前后各预留 60 分钟。每天需另扣景点接驳，风景为城市取景建议。</p>
       <p>预算含食宿接驳。仅按两程 15 分钟内有效报价核算，过期或缺价不判断预算，余票以 12306 为准。</p></section>
       ${!list.length?'<p>当前条件下未匹配到可游玩至少两小时的往返。可调整上车日、出发地或时限。</p><button class="wide" data-centre>查看全国时刻</button><div class="grid12"><button onclick="openSchedule11()">更新时刻</button><button data-book>铁路 12306 ↗</button></div>':
       `<button class="wide" data-weather>联网对比前 ${Math.min(5,list.length)} 个目的地天气</button>
       <small>仅向 ${sourceLink('https://open-meteo.com/','Open-Meteo')} 发送目的站坐标 · CC BY 4.0</small>
       <details class="kimiW12"><summary>✦ 请 Kimi 帮我选</summary>
       <p>使用本次会话密钥，向 Moonshot 发送日期、偏好、预算和前五个候选中的城市、站点、游玩分钟、参考价、景观与已查天气，可能产生费用。跳过已知超预算方案。</p>
       <button class="wide" data-reason>同意发送并请 Kimi 推荐</button></details>`}
       <p role="status" class="wkNote">${esc(note)}</p>
       ${selection?'<button class="wide adviceW12" data-focus>✦ Kimi 推荐 '+esc(selection.r.city)+' · '+({time:'游玩时长',budget:'已查预算',view:'取景特色',weather:'天气参考'})[selection.reason]+' ›</button>':''}
       ${list.map(detail).join('')}
       ${rows.length>limit?'<button class="wide" data-more>再看五个城市</button>':''}`;
   }
   function clear(note='条件已改，请重新确认。'){
     serial++;working=false;selection=null;rows=[];limit=5;out.textContent=note;
   }
   function scroll(){out.scrollIntoView({block:'start'});}
   form.oninput=e=>{clear(e.target.name==='message'?'请点「提取条件」后核对。':'条件已改，请重新确认。');};
   form.onclick=e=>{
     const b=e.target.closest('button');if(!b)return;
     if(b.hasAttribute('data-example')||b.hasAttribute('data-read')){
       text=b.hasAttribute('data-example')?sample:form.elements.message.value;
       p=initial16?copilot16.start(text):parse(text);clear('已提取可识别的条件，请核对。');draw();
     }
   };
   form.onsubmit=e=>{
     e.preventDefault();clear('');
     if(form.elements.message.value!==text){
       text=form.elements.message.value;p=initial16?copilot16.start(text):parse(text);draw();out.textContent='已重新提取出行条件，请核对后再次确认。';return;
     }
     p.mode=form.elements.g.checked?'G':'GDC';
     for(const [k,v] of new FormData(form))if(k!=='message'&&k!=='g')p[k]=v.trim();
     if(!p.city||!/^[\u3400-\u9fff]{2,15}$/.test(p.city)||p.back<p.day||Date.parse(p.back)-Date.parse(p.day)>3*ms){
       out.textContent='请填中文城市名，并选择同日至三天内返回。';return;
     }
     rows=options(p);render();scroll();
   };
   out.onchange=e=>{if(e.target.hasAttribute('data-accept'))e.target.closest('details').querySelector('[data-save]').disabled=!e.target.checked;};
   out.onclick=async e=>{
     const b=e.target.closest('button');if(!b)return;
     const k=b.dataset,item=b.closest('[data-choice]'),r=rows[+item?.dataset.choice];
     const status=q('.wkNote');
     if('book'in k){booking();return;}
     if('centre'in k){openData12();return;}
     if(working)return;
     if('save'in k&&r&&item.querySelector('[data-accept]').checked){
       item.querySelector('[role=status]').textContent=save(r);return;
     }
     if('more'in k){limit+=5;render();return;}
     if('focus'in k){q('[data-choice="'+rows.indexOf(selection.r)+'"]')?.scrollIntoView({block:'start'});return;}
     const id=++serial,alive=()=>d.open&&serial===id;
     working=true;b.disabled=true;
     const list=rows.slice(0,5);
     try{
       if('fares'in k&&r){
         status.textContent='正在向 12306 查询去返程票价…';status.scrollIntoView({block:'center'});
         const fees=[];
         for(const leg of [r.a,r.b]){
           await rail10.get(leg.day,leg.from,leg.to);if(!alive())return;
           const quote=rail10.route(leg.day,leg.from,leg.to).find(c=>c.code===leg.code&&c.dep===leg.dep&&c.arr===leg.arr);
           fees.push(leg.code+' '+money(rail10.fare(quote)));
         }
         selection=null;rows=options(p);render(fees.join(' · ')+'。已按查询结果重排。');scroll();
       }else if('weather'in k){
         status.textContent='查询目的地天气…';
         await forecast(list,p);if(!alive())return;
         selection=null;render('已补充可匹配日期的游玩天气，均为车站附近预报。');
       }else if('reason'in k){
         const eligible=list.filter(r=>!r.over&&(!p.amount||rail10.sum(r.a,r.b,0)!==null));
         if(!eligible.length){status.textContent='前五项未找到有有效报价的预算内组合，请先查往返票价或调整条件。';return;}
         if(typeof window.reason12!=='function'){status.textContent='请先在 AI 页设置本次 Kimi 密钥。';return;}
         status.textContent='Kimi 正在比较已列出的方案…';
         const result=await window.reason12(prompt(p,eligible));if(!alive())return;
         selection=validate(result,eligible);
         render(selection?'仅采用 Kimi 所选编号，详情由本机核对。':'未得到可核实的建议，继续查看本机计划。');
       }
     }catch(err){
       if(alive()){
         if('fares'in k){selection=null;rows=options(p);render('往返查询未全部成功，请核对 12306。');}
         else status.textContent='reason'in k?'Kimi 暂不可用，请检查本次密钥或网络，仍可使用本机方案。':'未取到可用预报。仅支持未来 16 天内有坐标的目的地。';
       }
     }finally{if(alive()){b.disabled=false;working=false;}}
   };
   const reset=()=>clear('时刻已更新，请重新确认条件。');
   const expire=()=>{if(rows.length&&d.open){serial++;working=false;selection=null;rows=options(p);render('报价有效期已变化，已重新计算。');}};
   window.addEventListener('fare14expired',expire);
   window.addEventListener('schedule11change',reset);d.addEventListener('close',()=>{serial++;window.removeEventListener('schedule11change',reset);window.removeEventListener('fare14expired',expire);},{once:true});
   draw();
 }
 return {open,parse,options,windows,validate};
})();
function openWeekend12(text=''){weekend12.open(text);}
