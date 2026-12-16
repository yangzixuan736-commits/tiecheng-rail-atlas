// Local-only parsing. Never send the text to an image service. Only known
// station names and strictly formatted fields can reach the review form.
let ticketDictionary08;
function ticketStations08(text){
  if(!ticketDictionary08){
    ticketDictionary08=new Map();
    for(const [name] of stationBook){
      if(!ticketDictionary08.has(name[0]))ticketDictionary08.set(name[0],[]);
      ticketDictionary08.get(name[0]).push(name);
    }
    for(const list of ticketDictionary08.values())list.sort((a,b)=>b.length-a.length);
  }
  const all=[];
  for(let i=0;i<text.length;i++){
    const name=ticketDictionary08.get(text[i])?.find(v=>text.startsWith(v,i)&&(v.length>=2||text[i+1]==='站'));
    if(!name)continue;
    const p=i+name.length,end=p+(text[p]==='站'?1:0);
    if(!/^(铁路局|集团|铁路客户|客运段|动车段)/.test(text.slice(end,end+5))){
      const before=text.slice(Math.max(0,i-10),i),after=text.slice(end,end+8);
      const origin=/(?:出发站|始发站|发站|上车站|从|由)[:\s]*$/.test(before)||/^\s*(?:出发|开车|发车|开往|开)/.test(after);
      const dest=/(?:到达站|到站|下车站|目的地|终到|到达|抵达|开往|至)[:\s]*$/.test(before)||/^\s*(?:抵达|到达|到)/.test(after);
      all.push({name,i,end,origin,dest});
    }
    i=end-1;
  }
  const explicit=[];
  for(let i=1;i<all.length;i++){
    const left=all[i-1],right=all[i];
    const sep=text.slice(left.end,right.i).trim();
    if(/^(?:[-－—–~→⇒➜➡>]+|(?:出发)?(?:到|到达|至|开往|前往|发往))$/.test(sep)&&left.name!==right.name)
      explicit.push([left.name,right.name]);
  }
  if(explicit.length){
    if(explicit.some(pair=>pair.join('|')!==explicit[0].join('|')))throw Error('多段车票请分别粘贴。');
    return explicit[0];
  }
  const origins=[...new Set(all.filter(v=>v.origin).map(v=>v.name))],dests=[...new Set(all.filter(v=>v.dest).map(v=>v.name))];
  if(origins.length===1&&dests.length===1&&origins[0]!==dests[0])return [origins[0],dests[0]];
  const names=[...new Set(all.map(v=>v.name))];
  if(names.length!==2)return ['',''];
  if(origins.length===1&&origins[0]===names[1]||dests.length===1&&dests[0]===names[0])return names.reverse();
  return names;
}
function ticketDates08(text){
  const days=[];
  for(const m of text.matchAll(/(?:^|[^\d])(?:(20\d{2})\s*[-./年]\s*)?(\d{1,2})\s*[-./月]\s*(\d{1,2})(?:日|号)?(?!\d)/g)){
    const raw=m[0].trim();
    if(!m[1]&&!raw.includes('月'))continue;
    const before=text.slice(Math.max(0,m.index-10),m.index+1);
    if(/(?:下单|支付|出票|购票|发送|通知)(?:时间|日期)?[:\s]*$/.test(before))continue;
    const month=Number(m[2]),date=Number(m[3]),previous=days[0];
    const year=Number(m[1])||(previous?.year?previous.year+Number(month===1&&previous.month===12):0);
    if(month<1||month>12||date<1||date>new Date(Date.UTC(year||2000,month,0)).getUTCDate())throw Error('日期无效，请核对出发日期。');
    days.push({year,month,date,value:year?[year,String(month).padStart(2,'0'),String(date).padStart(2,'0')].join('-'):''});
  }
  return days;
}
function ticketTimes08(text){
  const values=[];
  for(const hit of text.matchAll(/(?:^|[^\d])(\d{1,2})\s*[:时点]\s*(\d{2})(?:分)?(?!\d)/g)){
    const left=text.slice(Math.max(0,hit.index-12),hit.index+1),right=text.slice(hit.index+hit[0].length).trimStart();
    if(/(?:支付|订单|提醒|短信|购票|停止检票|检票|退票|开售|下单|出票|发送)(?:时间|截止)?[:\s]*$/.test(left)||
      /^(?:前?完成支付|停止检票|开售|前?支付)/.test(right))continue;
    if(+hit[1]>23||+hit[2]>59)throw Error('时刻无效，请核对到发时间。');
    const value=hit[1].padStart(2,'0')+':'+hit[2];
    const role=/(?:到达|抵达|终到|到站|次日|翌日|到)(?:时间|时刻)?[:\s]*$/.test(left)||/^(到站|抵达|到达|到)/.test(right)?'arr':
      /(?:出发|发车|开车|出站)(?:时间|时刻)?[:\s]*$/.test(left)||/^(开|发车|出发)/.test(right)?'dep':'';
    values.push({role,value});
  }
  const dep=values.find(t=>t.role==='dep')?.value||'';
  const arr=values.find(t=>t.role==='arr')?.value||'';
  if(values.length>2)return {dep,arr};
  if(values.length===1)return {dep:arr?'':values[0].value,arr};
  if(!values.length)return {dep:'',arr:''};
  return {dep:dep||values.find(t=>t.value!==arr)?.value||'',arr:arr||values.slice().reverse().find(t=>t.value!==dep)?.value||''};
}
function parseTicketText08(raw){
  if(typeof raw!=='string'||!raw.trim()||raw.length>4000)throw Error('请粘贴一段购票通知，最多 4000 字。');
  let text=raw.normalize('NFKC').toUpperCase().replace(/[\u200b-\u200f\ufeff]/g,'');
  if(/(?:SK[-_]|API[ _-]?KEY|BEARER\s+|密钥)/i.test(text))throw Error('文本可能包含密钥，请清除后重新粘贴车票段落。');
  text=text.replace(/https?:\/\/[^\s，。]+/ig,' ')
    .replace(/(?:订单(?:编)?号|流水号|身份证(?:件)?(?:号(?:码)?)?|证件(?:号(?:码)?)?|手机(?:号(?:码)?)?|联系人|姓名|验证码)[:\s]*[A-Z0-9*＊\u4e00-\u9fff·]{1,64}(?=[,，。、;\s]|$)/g,' ')
    .replace(/[0-9*]{6,}X?/g,' ')
    .replace(/[\t\r\n ]+/g,' ').trim();
  const trains=[];
  for(const hit of text.matchAll(/(?:^|[^A-Z0-9])([GDCZTKLSYJX]\s*\d{1,4}|[1-9]\d{3}(?=次))(?![0-9A-Z])/g))
    trains.push(hit[1].replace(/\s/g,''));
  const train=trains[0]||text.match(/车次\s*:?\s*(\d{4})(?!\d)/)?.[1]||'';
  if(new Set(trains).size>1||trains.length>1&&/(?:换乘|第二段|联程)/.test(text))throw Error('检测到多段车票，请一次只粘贴一段。');
  const [from,to]=ticketStations08(text);
  if(!train&&(!from||!to))throw Error('没有识别到车次或完整区间，请粘贴含车次及站名的购票信息。');
  const days=ticketDates08(text),day=days[0]?.value||'';
  const {dep,arr}=ticketTimes08(text);
  const offset=text.match(/(?:\+\s*|第)([1-7])\s*天?/);
  const delta=offset?Number(offset[1])-Number(offset[0].startsWith('第')):/次日|翌日|第二天|隔日/.test(text)?1:0;
  let arrDay=arr&&day?days[1]?.value||'':'';
  if(arr&&day&&delta&&!arrDay)arrDay=new Date(Date.parse(day+'T00:00:00Z')+delta*86400000).toISOString().slice(0,10);
  if(arrDay&&(arrDay<day||arrDay===day&&dep&&arr<dep))throw Error('到达日期与时间不符，请核对跨日信息。');
  const carriageHit=text.match(/车厢(?:号)?\s*:?\s*(\d{1,2})(?!\d|[ABCDF])/)
    ||text.match(/(?:^|[^\d:A-Z])(\d{1,2})\s*(?:号车厢|号车|车厢|车)(?!次|票|站|型)/);
  const carriage=carriageHit?.[1]||'';
  const seatHit=text.match(/(?:座位|席位|铺位)(?:号)?\s*:?\s*(无座|\d{1,3}\s*(?:[ABCDF]|[上中下]铺?)?)(?!\d)/)||
    text.match(/(?:^|[^A-Z\d])(\d{1,3}\s*[ABCDF])(?:号|座|(?=[,。;\s]|$))/)||
    text.match(/(?:^|[^\d])(\d{1,3}\s*号?\s*[上中下]铺)/)||
    text.match(/(?:车厢?|硬座|软座)\s*[,;]?\s*(\d{2,3})号(?!车|站台)/);
  const seat=seatHit?seatHit[1].replace(/\s|号/g,''):text.includes('无座')?'无座':'';
  const result={from,to,train,day,dep,arr,arrDay,carriage,seat};
  if(typeof checkBackupPrivacy==='function'){
    try{checkBackupPrivacy(result);}catch{throw Error('请移除密钥后重新粘贴。');}
  }
  return result;
}
function mountText08(d,onReview){
  const target=d.querySelector('.manual08');
  if(!target||d.querySelector('.paste08'))return;
  const panel=document.createElement('details');
  panel.className='paste08';
  panel.innerHTML='<summary>粘贴购票短信 · 本机提取</summary>'+
    '<p class="help">单段粘贴下方。联程可一次导入多张，逐段核对。无需 Kimi，不上传原文。请先删除姓名、证件、订单号及其他个人信息。</p>'+
    '<textarea rows="4" maxlength="4000" aria-label="铁路购票通知" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="例如 2026年12月18日 G1次 北京南至上海虹桥 06:30开 06车08A号"></textarea>'+
    '<div class="actions"><button type="button">清空</button><button type="button" class="primary">提取并核对</button></div>'+
    '<p role="status" class="help">缺少年份或跨日标记时，请手动核对日期。</p>';
  target.before(panel);
  const area=panel.querySelector('textarea'),status=panel.querySelector('[role=status]');
  if(typeof openBatch16==='function'){
    const b=document.createElement('button');b.type='button';b.className='wide';b.textContent='联程批量导入 · 每张票一行';
    b.onclick=()=>{openBatch16(area.value,d);area.value='';};
    panel.appendChild(b);
  }
  const clear=()=>{area.value='';};
  panel.querySelector('button').onclick=()=>{clear();status.textContent='原文已清空。';area.focus();};
  panel.querySelector('.primary').onclick=()=>{
    let result;
    try{result=parseTicketText08(area.value);}
    catch(e){status.textContent=e.message;return;}
    clear();panel.open=false;
    status.textContent='已提取，原文已清空。';
    onReview(result);
  };
  d.addEventListener('close',clear,{once:true});
}
