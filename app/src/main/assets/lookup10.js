function priceRows10(rows){
  if(!rows.some(c=>c.asOf))return '';
  return rail10.seats.map((seat,i)=>compareRow(seat,rows,c=>{
    const n=rail10.fare(c,i);
    return n?'<b class="cmpFare10">¥'+n+'</b>':'暂无';
  })).join('')+compareRow('查价',rows,c=>{
    if(!c.asOf)return '—';
    const valid=!rail10.expired(c);
    return esc(c.asOf)+(valid?'<small>有效至 '+new Date(c.at+900000+28800000).toISOString().slice(11,16)+'</small>':c.asOf.includes('过期')?'':'<small>已过期 · 仅参考</small>');
  });
}
function pricePanel10(t,ev){
  const a=rail10.normalize(t.from),b=rail10.normalize(t.to);
  const prices=ev.confirmed.filter(c=>c.asOf);
  let html=`<button class="fetch10" onclick="fetchPrice10(this)">联网更新 · 12306 时刻与票价</button>
    <small class="priceNote10" role="status">${prices.length?prices.length+' 趟有站间记录 · 成人票参考，最终价格和余票以 12306 为准。':'仅发送日期与车站电报码，查询同日 G / D / C 车次。'}</small>`;
  if(national10.hasDay(t.day)||typeof nova17==='object'&&nova17.segments(t).length){
    const seen=new Set(ev.confirmed.map(c=>c.code));
    const plans=typeof planner11==='object'?planner11.search({from:a,to:b,day:t.day}).results.map(row=>row.legs[0]):national10.legs(t.day,[a]);
    const rows=plans.filter(l=>l.to===b&&(/^[GDC]/.test(l.code)||l.code===t.train)&&!seen.has(l.code))
      .sort((x,y)=>Number(y.code===t.train)-Number(x.code===t.train)||x.start-y.start);
    if(rows.length){
      const picked=rows[0].code===t.train;
      html+=`<details class="plan10" ${picked?'open':''}><summary>另有 ${rows.length} 趟计划参考 · 待核对开行</summary>
        ${sourceLink(national10.info.url,'中国铁路 GTFS · '+national10.info.version)} · 仅供规划
        ${rows.slice(0,10).map(l=>{
          const via=l.via||planner11.intermediates(l);
          const arrive=l.arrDay&&l.arrDay!==t.day?l.arrDay.slice(5)+' ':'';
          return '<span><b>'+esc(l.code)+'　'+l.dep+' → '+arrive+l.arr+'</b><br>'+(via.length?'中停 '+via.map(esc).join('、'):'区间无中停')+'</span>';
        }).join('')}
        ${rows.length>10?'仅展示前 10 趟。':''}跨夜席别与票价请到 12306 核对。</details>`;
    }
  }
  const extra=typeof openData12==='function'?'<button class="reviewPrice12" onclick="openData12(\'fare\')">票价历史与有效期 ›</button>':'';
  return (typeof planner11==='object'?planner11.tools():'')+extra+(typeof nova17==='object'?'<button class="reviewPrice12" onclick="nova17.coverage()">查未来 14 天的区间覆盖 ›</button>':'')+html;
}
async function fetchPrice10(button){
  if(!currentConfirmation()||button.disabled)return;
  const {day,from,to}=trip,a=rail10.normalize(from),b=rail10.normalize(to);
  const status=button.nextElementSibling;
  button.disabled=true;
  status.textContent='正在核对 '+a+' → '+b+' 的到发时间和票价…';
  try{
    const count=await rail10.get(day,a,b);
    if(!button.isConnected||day!==trip.day||from!==trip.from||to!==trip.to||!confirmed)return;
    draftRevision++;reply='';compareSelection={};
    render();
    const exact=rail10.route(day,a,b).length;
    const el=document.querySelector('#serviceCompare .priceNote10');
    if(el&&!exact)el.textContent=count?'仅返回了同城其他站的记录，请选择具体车站后重查。':'未取得本站间可用记录，计划及内置时刻仍可供对照。';
    document.getElementById('serviceCompare')?.scrollIntoView({block:'start'});
  }catch(e){status.textContent=e.message;}
  finally{button.disabled=false;}
}

