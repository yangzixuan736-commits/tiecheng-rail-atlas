// Only complete same-day, single-code results can enter the local comparison.
// Keep downloaded records separate from the licensed geographic route layers.
const cacheKey08='tc-dated-trains08';
function safeService08(row,day,code){
  if(!row||row.date!==day||row.code!==code||!day||typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day)||
    typeof code!=='string'||!/^[A-Z]?[0-9]{1,5}$/.test(code)||typeof row.number!=='string'||!/^[A-Za-z0-9]{5,22}$/.test(row.number))return null;
  try{if(backupDate(day)!==day)return null;}catch{return null;}
  const stops=row.stops;
  if(!Array.isArray(stops)||stops.length<2||stops.length>160||stops[0]?.name!==row.from||stops.at(-1)?.name!==row.to)return null;
  const via=[],clean=[];let minutes=-1;
  for(const [i,stop] of stops.entries()){
    if(typeof stop?.name!=='string'||!/^[\u3400-\u9fffA-Za-z0-9·（）() -]{1,32}$/.test(stop.name)||via.includes(stop.name))return null;
    via.push(stop.name);
    const out={name:stop.name,arr:null,dep:null};
    for(const k of ['arr','dep']){
      if(!i&&k==='arr'||i===stops.length-1&&k==='dep')continue;
      if(typeof stop[k]!=='string')return null;
      const v=serviceMinutes(stop[k]);
      if(v===null||v<minutes||k==='arr'&&v===minutes)return null;
      out[k]=stop[k];minutes=v;
    }
    clean.push(out);
  }
  const url='https://kyfw.12306.cn/otn/queryTrainInfo/query?leftTicketDTO.train_no='+row.number+'&leftTicketDTO.train_date='+day+'&rand_code=';
  return {date:day,code,number:row.number,from:row.from,to:row.to,via,stops:clean,url,source:'铁路 12306 · 单车次查询'};
}
function readUpdates08(){
  try{
    const data=JSON.parse(localStorage.getItem(cacheKey08)||'[]');
    if(!Array.isArray(data))return [];
    return data.slice(-80).map(r=>safeService08(r,r?.date,r?.code)).filter(Boolean);
  }catch{return [];}
}
let userTrains08=readUpdates08();
function withUpdates08(db={}){
  const all=[...(db.services||[]),...(db.datedServices||[])];
  if(!userTrains08.length)return all;
  const renewed=new Set(userTrains08.map(r=>r.date+'_'+r.code));
  return all.filter(r=>!renewed.has(r.date+'_'+r.code)).concat(userTrains08);
}
function pinTrain08(t){
  const updated=userTrains08.find(r=>r.date===t.day&&r.code===t.train);
  const quote=typeof rail10==='object'&&t.train&&rail10.route(t.day,rail10.normalize(t.from),rail10.normalize(t.to)).find(r=>r.code===t.train);
  const leg=quote||updated&&serviceLeg(updated,t);
  if(leg)t.card={dep:leg.dep,arr:leg.arr,arrDay:t.day,...t.card};
  return t;
}
function storeTrain08(train){
  const keep=userTrains08.filter(v=>v.date!==train.date||v.code!==train.code);
  const list=[...keep,train].slice(-80);
  localStorage.setItem(cacheKey08,JSON.stringify(list));
  userTrains08=list;
}
async function getTrain08(day,code){
  if(!/^[A-Z]?[0-9]{1,5}$/.test(code)||backupDate(day)!==day||day<offsetDate(0)||day>offsetDate(14))throw Error('query');
  let row;
  if(window.RailAndroid?.refreshTrain)row=JSON.parse(await native08('refreshTrain',code,day));
  else{
    const get=async link=>{
      const r=await fetch(link,{redirect:'error',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(15000)});
      if(!r.ok)throw Error('request');
      return r.json();
    };
    const stamp=day.replaceAll('-','');
    const result=await get('https://search.12306.cn/search/v1/train/search?keyword='+code+'&date='+stamp);
    const hit=result.data.find(t=>t.station_train_code===code&&t.date===stamp);
    if(!hit||!/^[A-Za-z0-9]{5,22}$/.test(hit.train_no))throw Error('train');
    const second=await get('https://kyfw.12306.cn/otn/queryTrainInfo/query?leftTicketDTO.train_no='+hit.train_no+'&leftTicketDTO.train_date='+day+'&rand_code=');
    const list=second.data.data;
    if(list.length!==Number(hit.total_num)||!list.every((t,i)=>t.station_train_code===code&&
      String(t.arrive_day_diff)==='0'&&/^\d{1,3}$/.test(String(t.station_no))&&Number(t.station_no)===i+1))throw Error('stops');
    row={date:day,code,number:hit.train_no,from:hit.from_station,to:hit.to_station,
      stops:list.map(t=>({name:t.station_name,arr:t.arrive_time,dep:t.start_time}))};
  }
  const verified=safeService08(row,day,code);
  if(!verified)throw Error('invalid');
  return verified;
}
function timetableLookup08(){
  const d=toolDialog08('查当日车次',`<p class="help">按始发日期查询单一车次。只发送车次号和日期到铁路 12306，不使用账户或密钥。仅支持同日到达、全程车次号一致的记录。</p>
    <form><div class="grid08"><label>车次号<input name="code" maxlength="6" placeholder="例如 G1" value="${esc(trip.train)}"></label>
    <label>始发日期<input name="day" type="date" value="${esc(trip.day||offsetDate(0))}" min="${offsetDate(0)}" max="${offsetDate(14)}"></label></div>
    <button class="primary wide">联网核对时刻</button></form>
    <div class="status08" role="status"></div>
    <button class="wide" onclick="booking()">去铁路 12306 核对 ↗</button>
    <p class="help">确认后在本机保留最近 80 条时刻，供同日区间比较。无余票和临时调度信息。浏览器可能不允许跨站查询。</p>`,'lookupTrain08');
  const form=d.querySelector('form'),status=d.querySelector('.status08'),b=form.querySelector('button');
  const clear=()=>status.replaceChildren();
  form.oninput=clear;
  form.onsubmit=async e=>{
    e.preventDefault();const code=form.elements.code.value.trim().toUpperCase(),day=form.elements.day.value;
    if(!/^[A-Z]?[0-9]{1,5}$/.test(code)||day<offsetDate(0)||day>offsetDate(14)){status.textContent='请填写有效车次号和后续 15 天内的日期（含今天）。';return;}
    if(b.disabled)return;
    const lock=value=>Array.from(form.elements).forEach(el=>el.disabled=value);
    lock(true);status.textContent='正在核对车次、日期和经停顺序…';
    try{
      const train=await getTrain08(day,code);
      if(!d.open)return;
      const via=train.via,from=via.indexOf(stationName(trip.from)),to=via.indexOf(stationName(trip.to));
      const options=n=>via.map((name,i)=>`<option value="${i}" ${i===n?'selected':''}>${esc(name)}</option>`).join('');
      status.innerHTML=`<h3>${esc(code)}　${esc(day)}</h3>
        <p>${sourceLink(train.url,'时刻来源')} · ${via.length} 站</p>
        <div class="grid08"><label>上车站<select>${options(from>=0&&from<to?from:0)}</select></label>
          <label>下车站<select>${options(from>=0&&from<to?to:via.length-1)}</select></label></div>
        <button class="wide primary">确认区间，带入首页比较</button><div role="alert"></div>
        ${train.stops.map(s=>`<div class="row item08"><b>${esc(s.name)}</b><span>${s.arr||'始发'}　${s.dep||'终到'}</span></div>`).join('')}`;
      status.querySelector('button').onclick=()=>{
        const [i,j]=Array.from(status.querySelectorAll('select'),el=>Number(el.value));
        if(i>=j){status.querySelector('[role=alert]').textContent='下车站必须排在上车站后。';return;}
        try{storeTrain08(train);}catch{status.querySelector('[role=alert]').textContent='本机存储空间不足，未更新。';return;}
        const same=from===i&&to===j;
        trip={day,from:via[i],to:via[j],train:code,serviceDate:day,deadline:same?trip.deadline:''};
        question='';needsParse=false;invalidateDraft();closeRailDialog(d);go('plan');confirmTrip();
        reconcileReminders(record);
      };
    }catch{status.textContent='未能核实该日完整时刻。可能是网络限制、跨日或变更车次。原资料已保留，请去 12306 查询。';}
    finally{lock(false);}
  };
}
