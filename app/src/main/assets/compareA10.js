// A10. All times are minutes relative to midnight of the Beijing boarding day.
// Costs are integer fen. Missing information never contributes a numeric zero.
const compareA10=(()=>{
'use strict';
const stamp=(day,m)=>new Date(Date.parse(day)+m*60000).toISOString().slice(0,16);
const sum=values=>values.every(Number.isSafeInteger)?values.reduce((a,b)=>a+b,0):null;
const key=legs=>legs.map(l=>[l.fromId,l.toId,l.code,l.trainNo,l.start,l.end].join('/')).join('|');
function fare(l,service=rail10){
 if(l.day!==l.originDay||l.arrDay!==l.day||!/^([GDC])\d+$/.test(l.code)||
    service.codeOf(l.from)!==l.fromId||service.codeOf(l.to)!==l.toId)return null;
 const matches=service.route(l.day,l.from,l.to).filter(r=>r.verified===true&&
  ['day','code','trainNo','from','to','dep','arr'].every(k=>l[k]===r[k]));
 if(matches.length!==1)return null;
 const [quote]=matches,price=quote.price?.[0];
 return Number.isSafeInteger(price)&&price>0&&!service.expired(quote)?{c:price*10,at:quote.at}:null;
}
function calculate(q,legs,edit={},lookup=fare){
 const a=legs[0],b=legs[1],last=b||a;
 const cross=!!b&&a.toId!==b.fromId;
 if(a.day!==q.day||a.start<q.earliest||a.start>=1440)return {reject:'early'};
 if(last.end>q.latest)return {reject:'late'};
 if(cross&&q.excludeCross)return {reject:'cross'};
 const gap=b?b.start-a.end:null;
 const reserve=b?(cross?edit.change:edit.reserve??q.reserve)??null:null;
 let slack=null;
 if(b){
  const arr=Date.parse(q.day+'T00:00:00+08:00')+a.end*60000;
  const margin=travel18.margin(arr,arr+gap*60000,0,reserve,arr,{missing:reserve===null});
  if(!margin||margin.slack!=null&&margin.slack<q.minSlack)return {reject:'slack'};
  slack=margin.slack;
 }
 const fares=legs.map((l,i)=>{
  const c=edit['fare'+i];
  if(c!=null)return {c,source:'手填'};
  const ref=lookup(l);
  return ref?{...ref,source:'12306 二等座'}:{c:null,source:'待核价'};
 });
 const crossFee=cross?edit.crossFee??null:0;
 const fees=[...fares.map(v=>v.c),crossFee],railCost=sum(fees);
 const railMinutes=last.end-a.start;
 let out=null,home=null,doorMinutes=null;
 if(q.door){
  if(q.first.m!=null)out=a.start-q.first.m-q.buffer;
  if(q.last.m!=null)home=last.end+q.last.m;
  if(out!=null&&home!=null)doorMinutes=home-out;
  fees.push(q.first.c,q.last.c);
 }
 const known=fees.reduce((v,n)=>n==null?v:v+n,0),total=sum(fees);
 if(q.budget!=null&&known>q.budget)return {reject:'budget'};
 const missing=[];
 if(b&&slack==null)missing.push(cross?'跨站总预留':'同站预留');
 if(q.door&&doorMinutes==null)missing.push('接驳用时');
 if(q.budget!=null&&total==null)missing.push('预算待核');
 return {legs,fares,gap,reserve,cross,slack,railCost,railMinutes,crossFee,known,total,out,home,doorMinutes,
  missing,status:missing.length?'pending':'plan'};
}
// Keep one winner per criterion per group. Never retain the Cartesian product.
function selection(){
 const stats={early:0,late:0,cross:0,slack:0,budget:0,pending:0,plan:0};
 const groups={plan:{},pending:{}};
 const duration=r=>r.doorMinutes??r.railMinutes;
 function add(r){
  if(r.reject){stats[r.reject]++;return;}
  const pool=groups[r.status];stats[r.status]++;
  const prefer=(name,score)=>{
   const best=pool[name];
   if(!best||score(r)<score(best)||score(r)===score(best)&&duration(r)<duration(best))pool[name]=r;
  };
  // Unknown interchange time must not reward a near-zero connection.
  if(r.cross&&r.slack===null){prefer('unconfirmed',v=>-v.gap);return;}
  prefer('fast',duration);
  if(r.total!=null)prefer('cost',v=>v.total);
  if(r.slack!=null)prefer('slack',v=>-v.slack);
  if(r.legs.length===1)prefer('direct',duration);
  else prefer(r.cross?'cross':'same',duration);
  prefer('late',v=>-v.legs[0].start);
 }
 function rows(){
  const result=[],seen=new Set();
  const take=(v,label)=>{
   if(!v||result.length===6)return;
   const k=key(v.legs);
   if(!seen.has(k)){seen.add(k);result.push({...v,label});}
  };
  const labels={fast:'用时短',cost:'费用低',slack:'余量多',direct:'直达',same:'同站换乘',cross:'跨站换乘',late:'出发较晚'};
  for(const [name,label] of Object.entries(labels))take(groups.plan[name],label);
  take(groups.pending.unconfirmed,'待核 · 跨站间隔较长');
  for(const k of ['cross','same','fast','cost','direct','slack','late'])take(groups.pending[k],'待补 · '+labels[k]);
  return result;
 }
 return {add,rows,stats};
}
return {stamp,key,calculate,selection,fare};
})();
