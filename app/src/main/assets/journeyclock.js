// connectionMinute represents a local wall-clock time in minutes. Use the
// same basis for now, even when the phone is set to another time zone.
function journeyMinute() {
  return Math.floor(railCalendar().getTime()/60000);
}

function journeyStatus(t,card,now) {
  const departure=connectionMinute(t.day,card.dep);
  const arrival=connectionMinute(card.arrDay,card.arr);
  if(departure===null)return {phase:'unknown'};
  if(now<departure)return {phase:'upcoming',remaining:departure-now};
  if(arrival===null || arrival<=departure)return {phase:'departed'};
  if(now>=arrival)return {phase:'finished'};
  const percent=Math.floor(100*(now-departure)/(arrival-departure));
  return {phase:'travel',remaining:arrival-now,percent};
}

function journeyStop(t,card,now) {
  if(!t.train || card.arrDay!==t.day || (t.serviceDate && t.serviceDate!==t.day))return '';
  const db=window.RAIL_SERVICES;
  if(!db)return '';
  const matches=run=>run.date===t.day && run.code===t.train;
  const run=typeof withUpdates08==='function'?withUpdates08(db).find(matches):db.services?.find(matches)||db.datedServices?.find(matches);
  if(!run)return '';
  const leg=serviceLeg(run,t);
  if(!leg || leg.dep!==card.dep || leg.arr!==card.arr)return '';
  const start=run.stops.findIndex(stop=>stop.name===leg.from);
  const end=run.stops.findIndex(stop=>stop.name===leg.to);
  for(const stop of run.stops.slice(start+1,end+1)){
    const arrival=connectionMinute(t.day,stop.arr);
    if(arrival===null)return '';
    if(now<arrival)return '下一站 '+stop.name+' · '+stop.arr+' 到';
    const departure=connectionMinute(t.day,stop.dep);
    if(departure!==null && now<departure)return '计划停靠 '+stop.name+' · '+stop.dep+' 开';
  }
  return '';
}

function journeyClockContent(t,card,now) {
  const eta17=typeof reliable17==='object'&&reliable17.info(t,card);
  const adjusted=eta17?.late?{...card,arrDay:eta17.day,arr:eta17.time}:card;
  const state=journeyStatus(t,adjusted,now);
  if(state.phase==='unknown')return '';
  let heading='',track='';
  if(state.phase==='finished')heading=eta17?.late?'已过预计到达时间':'计划行程已结束';
  if(state.phase==='departed')heading='已过计划发车时间';
  if(state.phase==='upcoming'){
    const days=Math.floor(state.remaining/1440),minutes=state.remaining%1440;
    heading='距发车 '+(days?days+'天':'')+(minutes?serviceDuration(minutes):'');
  }
  if(state.phase==='travel'){
    heading='距到达 '+serviceDuration(state.remaining);
    const detail=eta17?.late?'预计到达 '+(eta17.day===t.day?'':eta17.day.slice(5)+' ')+eta17.time:journeyStop(t,card,now)||'计划到达 '+(card.arrDay===t.day?'':card.arrDay.slice(5)+' ')+card.arr;
    track=`<div class="journeyTrack" role="progressbar" aria-label="计划时间进度" aria-valuenow="${state.percent}">
      <i style="width:${state.percent}%"></i></div>
      <div class="journeyMeters"><span>${esc(detail)}</span><b>${state.percent}%</b></div>`;
  }
  return `<div class="journeyReading"><strong>${esc(heading)}</strong><small>按时刻估算</small></div>${track}`;
}

function journeyClock(t,card,now=journeyMinute()) {
  const content=journeyClockContent(t,card,now);
  if(!content)return '';
  return `<div class="journeyClock" data-journey-id="${Number(t.id)}">${content}</div>`;
}

function currentJourneys() {
  const today=offsetDate(0),now=journeyMinute(),items=[];
  // A manually entered arrival delay (max 24 hours) can carry yesterday's
  // leg over midnight. Keep the original card, reminders and station times.
  const yesterday=new Date(Date.parse(today)-86400000).toISOString().slice(0,10);
  for(const t of record){
    if(window.cancelled13?.(t)||typeof trips13==='object'&&trips13.status(t)==='已完成')continue;
    if(t.day>today||t.day<yesterday&&!(t.card?.arrDay>=yesterday))continue;
    const card=daybookDefaults(t),status=journeyStatus(t,card,now);
    const late=typeof star16==='object'&&['travel','finished'].includes(status.phase)?star16.delay(t,card):0;
    const eta=late?connectionMinute(card.arrDay,card.arr)+late:null;
    const delayed=eta!==null&&eta>now;
    if(t.day===today||status.phase==='travel'||delayed)items.push({t,card,phase:delayed?'travel':status.phase,remaining:delayed?eta-now:status.remaining,
      ...(delayed?{late,eta}:{})});
  }
  items.sort((a,b)=>a.t.day.localeCompare(b.t.day)||(a.card.dep||'99').localeCompare(b.card.dep||'99'));
  const selected=items.find(x=>x.t.id===chosenTodayId) || items.find(x=>window.tripsInMotion13?.(x.t)&&x.phase!=='finished') || items.find(x=>x.phase==='travel') ||
    items.find(x=>x.phase==='upcoming') || items.at(-1);
  return {items,selected,today,now};
}

function refreshJourneyClocks() {
  if(page==='plan'){
    const block=document.getElementById('todayTrip');
    if(!block)return;
    const data=currentJourneys(),id=data.selected?.t.id;
    const ticket=block.querySelector('[data-today-id]');
    const listed=block.querySelector('select')?.options.length || (ticket?1:0);
    const changed=!!ticket&&(ticket.dataset.phase!==data.selected?.phase || ticket.dataset.minute!==String(data.now)) || (ticket?Number(ticket.dataset.todayId):undefined)!==id || listed!==data.items.length;
    if(!changed&&document.querySelector('#next07 [data-work07]'))light18.refreshNext();
    if(changed && !block.querySelector('select:focus')){
      block.innerHTML=nextDepartureCard(data);
      if(typeof desk14==='object')desk14.tick();
      if(typeof refreshHubTitle==='function')refreshHubTitle();
      document.querySelector('.homeScreen')?.classList.toggle('has-ticket',Boolean(data.selected));
      return;
    }
  }else if(page!=='trips')return;
  const clocks=document.querySelectorAll('[data-journey-id]');
  if(!clocks.length)return;
  const trips=new Map(record.map(t=>[t.id,t])),now=journeyMinute();
  for(const clock of clocks){
    const t=trips.get(Number(clock.dataset.journeyId));
    if(!t)continue;
    const content=journeyClockContent(t,daybookDefaults(t),now);
    if(clock.innerHTML!==content)clock.innerHTML=content;
  }
}
