// Saved boarding cards only. Wall clocks are civil minutes in China, including on phones abroad.
const stewardA11=(()=>{
 const integer=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
 const identity=t=>JSON.stringify([t.id,t.day,t.train||'',t.from,t.to]);
 const times=t=>{const c=daybookDefaults(t);return JSON.stringify([identity(t),c.dep,c.arrDay,c.arr]);};
 const total=v=>v.road+v.entry+v.bag;
 const stamp=m=>new Date(m*60000).toISOString().slice(0,16).replace('T',' ');
 const when=r=>stamp(connectionMinute(r.day,r.dep)-r.lead);
 const enabled=t=>!trips13.closed(t);
 // Only the local loader reads this field. backupTrip uses a separate export/import allowlist.
 function local(t,v){
  const transferOnly=v?.road===null&&v.entry===null&&v.leave===false;
  if(!v||v.key!==identity(t)||(!transferOnly&&(!integer(v.road,0,1440)||!integer(v.entry,1,1440)))||
    !integer(v.bag,0,60)||total(v)>2880||typeof v.leave!=='boolean'||typeof v.link!=='string'||
    v.link.length>512||!integer(v.ahead,1,1440))return null;
  return {key:v.key,road:v.road,entry:v.entry,bag:v.bag,leave:v.leave,link:v.link,ahead:v.ahead};
 }
 function following(t,list){
  if(!t.connection)return;
  const b=list.find(b=>b.connection?.id===t.connection.id&&b.connection.order===t.connection.order+1);
  if(b&&enabled(b))return b;
 }
 function connection(t,b,ahead){
  if(!b)return {reason:'如需提醒，请先在「我的」将两张乘车卡组合为联程。'};
  const gap=transferSummary(t,b),c=daybookDefaults(t),dep=daybookDefaults(b).dep;
  const first=connectionMinute(t.day,c.dep),end=connectionMinute(c.arrDay,c.arr);
  const start=connectionMinute(b.day,dep);
  if(gap.sameSeatLeg)return {reason:'同车分段，请使用乘车卡的换座提醒。'};
  if(first===null||end===null||start===null)return {reason:'请补齐本段发到和下一段发车时刻。'};
  if(end<=first||start<=end)return {reason:'联程时间冲突，请核对日期和先后顺序。'};
  if(!integer(ahead,1,1440)||start-ahead<first)return {reason:'请填 1–1440 分钟，提醒不能早于本段发车。'};
  return {gap,early:start-ahead<end,row:{id:'t'+t.id,day:b.day,dep,lead:ahead,train:b.train||'',from:b.from}};
 }
 function rows(list){
  const result=[];
  for(const t of list){
   const v=local(t,t.go11);
   if(!v||!enabled(t))continue;
   const c=daybookDefaults(t);
   if(v.leave&&connectionMinute(t.day,c.dep)!==null)
    result.push({id:'d'+t.id,day:t.day,dep:c.dep,lead:total(v),train:t.train||'',from:t.from});
   if(v.link){
    const b=following(t,list);
    if(b&&identity(b)===v.link){
     const r=connection(t,b,v.ahead).row;
     if(r)result.push(r);
    }
   }
  }
  return result;
 }
 // Drop invalidated relationships on the same write as the edit. Never attach to a different next train.
 function clean(list){
  for(const t of list){
   if(!enabled(t)){
    delete t.go11;delete t.arrivalLead;delete t.reminderLead;continue;
   }
   const v=t.go11;
   if(!v)continue;
   if(connectionMinute(t.day,daybookDefaults(t).dep)===null)v.leave=false;
   if(!v.link)continue;
   const b=following(t,list);
   if(!b||identity(b)!==v.link||!connection(t,b,v.ahead).row)v.link='';
  }
 }
 const kind=r=>({a:'到站',p:'起售',s:'风景',w:'候补截止',l:'预计到站',d:'出门',t:'换乘'})[r.id[0]]||'发车';
 function impacts(next,closing,stopSale){
  const old=record.filter(enabled),fresh=next.filter(t=>t.id!==closing&&enabled(t));
  const prior=rows(old),after=rows(fresh);
  const idMap=new Map(fresh.map(t=>[t.id,t]));
  for(const t of old){
   const b=idMap.get(t.id),changed=!b||times(t)!==times(b);
   if(!changed&&t.reminderLead===b.reminderLead&&t.arrivalLead===b.arrivalLead&&stopSale!==t.id)continue;
   prior.push(reminderRow(t),arrivalRow08(t),trips13.saleRow(t));
   if(b){
    after.push(reminderRow(b),arrivalRow08(b));
    if(!changed&&stopSale!==t.id)after.push(trips13.saleRow(b));
   }
   if(!changed)continue;
   prior.push(reliable17.lateRow(t));
   if(sun12.ready)prior.push(...sun12.alertRows([t],true));
   for(const w of purchase14.forTrip(t).waits){
    if(!w.stale&&!w.state&&w.lead&&Date.parse(w.end+'T'+w.time+':00+08:00')>Date.now())
     prior.push({id:'w'+w.id,train:w.train,day:w.end,dep:w.time,lead:w.lead});
   }
  }
  const before=new Map(prior.filter(Boolean).map(r=>[r.id,r]));
  const updated=new Map(after.filter(Boolean).map(r=>[r.id,r]));
  const changes=[];
  for(const id of new Set([...before.keys(),...updated.keys()])){
   const a=before.get(id),b=updated.get(id);
   if(a&&b&&a.day===b.day&&a.dep===b.dep&&a.lead===b.lead&&a.train===b.train&&a.from===b.from)continue;
   if(!a&&!/^[dt]/.test(id))continue;
   const r=a||b;
   changes.push([kind(r)+' · '+(r.train||r.from||'本段'),a?when(a):'未设置',b?when(b):'撤销']);
  }
  return changes;
 }
 function confirmChanges(next,closing,stopSale){
  const changes=impacts(next,closing,stopSale);
  return !changes.length||window.confirm('核对提醒变化 · 北京时间\n\n'+
   changes.map(([label,a,b])=>label+'\n'+a+' → '+b).join('\n\n')+
   '\n\n确认后更新本机计划，系统通知可能延迟。');
 }
 function beforeState(t,state){
  if(!canWriteRailList('trips'))return false;
  // When reopening a previously closed card, old settings must not come back even after a failed cleanup.
  if(!enabled(t)&&state<3&&!disarm(t))return false;
  return confirmChanges(record,state>=3?t.id:null,state?t.id:null);
 }
 function disarm(t){
  const related=record.some(r=>r.go11?.link===identity(t));
  if(!t.go11&&!t.reminderLead&&!t.arrivalLead&&!related)return true;
  return persist(record,{reviewed:true});
 }
 function afterState(t,state){
  if(state>=3&&!disarm(t))msg('提醒已暂停，请检查本机存储。');
 }
 function pickup(t,place,walk){
  const {eta,late,plan}=reliable17.info(t);
  if(!Number.isFinite(eta))return '';
  if(!/^[\u3400-\u9fff·]{1,24}$/.test(t.to)||!/^([A-Z]{0,2}\d{1,5}[A-Z]?)?$/.test(t.train||''))return '';
  // Optional public landmark uses only short Chinese text. No free-form numbers, seat IDs, links or coordinates.
  if(place&&(!/^[\u3400-\u9fff·]{1,24}$/.test(place)||!integer(walk,0,360)))return '';
  if(/订单|身份证|证件|座位|车厢|定位|坐标|密码|票号|手机|住址|家庭地址/.test(place+t.to))return '';
  return ['接站 · '+displayStation(t.to)+(t.train?'　'+t.train:''),'计划到达 '+reliableStamp(plan),
    late?'手填晚点 '+late+' 分钟，预计 '+reliableStamp(eta)+' 到站。':'',
    place?'约 '+reliableStamp(eta+walk*60000)+' 在'+place+'会合。':'',
    '北京时间 · 请以车站公告为准'].filter(Boolean).join('\n');
 }
 function reliableStamp(ms){return stamp(Math.floor(ms/60000)+480);}
 return {identity,local,rows,following,connection,clean,when,impacts,confirmChanges,beforeState,afterState,pickup};
})();
