// A05. Synthetic Beijing-time situations only, without a network or saved user data.
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),fs=require('node:fs');
const ctx=vm.createContext({window:{},console});
for(const file of ['connections','travel18','transfer14']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../app/src/main/assets/'+file+'.js'),'utf8'),ctx,{filename:file+'.js'});
}
const {split,margin}=vm.runInContext('travel18',ctx),{stats}=vm.runInContext('transfer14',ctx);
const M=60000,at=(t,day='2026-12-17')=>Date.parse(day+'T'+t+':00+08:00');
const plan=at('10:13'),dep=at('10:45'),detail=split(dep,'10:40',15);
let failed=0,count=0;
function check(name,test){
  try{test();console.log('PASS',name);count++;}
  catch(e){failed++;console.error('FAIL',name,e.message);}
}
function calc(now,marks=[],delay=0,more={}){
  return margin(plan,dep,delay,20,now,{detail,progress:{marks,...more}});
}
check('manual cumulative delay replaces the old value, never adds to it',()=>{
  assert.equal(detail.minutes,20);
  for(const [delay,slack] of [[0,12],[10,2],[12,0],[15,-3],[10,2],[0,12]]){
    const m=margin(plan,dep,delay,detail.minutes,plan);
    assert.equal(m.eta,plan+delay*M);
    assert.equal(m.slack,slack);
    assert.equal(m.deadline,at('10:25'));
  }
});
check('cross midnight, year rollover and a stop-checking time on the prior date',()=>{
  const arr=at('23:55','2026-12-31'),next=at('00:20','2027-01-01');
  const x=split(next,'00:15',10),m=margin(arr,next,5,x.minutes,arr);
  assert.equal(x.at,at('00:15','2027-01-01'));assert.equal(m.eta,at('00:00','2027-01-01'));
  assert.equal(m.deadline,at('00:05','2027-01-01'));assert.equal(m.slack,5);
  const early=split(at('00:03','2027-01-01'),'23:58',7);
  assert.equal(early.at,at('23:58','2026-12-31'));assert.equal(early.cut,5);
  assert.equal(margin(at('23:45','2026-12-31'),next-17*M,0,early.minutes,arr-10*M).slack,6);
});
check('manual input rejects reversed tickets and invalid dates, minutes or cutoffs',()=>{
  for(const [d,g,w] of [[dep,'10:45',1],[dep,'10:50',10],[dep,'24:00',1],[dep,'06:44',8],
    [dep,'10:40',0],[dep,'10:40',1.5],[dep,'10:40',1440],[NaN,'10:40',1]])assert.equal(split(d,g,w),null);
  for(const invalid of ['2026-02-29','2027-04-31','2026-12-32'])assert.equal(ctx.connectionMinute(invalid,'12:01'),null);
  for(const [a,b,d,r,n] of [[plan,dep,-1,5,plan],[plan,dep,1.1,20,plan],[plan,dep,1441,20,plan],
    [plan,dep,0,0,plan],[dep,plan,0,20,plan],[plan,plan,0,20,plan],[plan,dep,0,20,NaN]])
    assert.equal(margin(a,b,d,r,n),null);
});
check('not started uses the later of now and ETA and rounds down partial minutes',()=>{
  assert.equal(calc(at('10:20')).slack,5);
  assert.equal(calc(at('10:20'),[],10).slack,2);
  assert.equal(calc(at('10:25')+1000).slack,-1);
});
check('walking counts only remaining travel even after a late observation changes',()=>{
  const start=[at('10:13')];
  assert.equal(calc(at('10:20'),start).slack,12);
  assert.equal(calc(at('10:20'),start,15).left,8);
  assert.equal(calc(at('10:21'),[...start,at('10:19')]).left,7);
  const corrected=calc(at('10:24'),start,0,{rest:{at:at('10:21'),minutes:10}});
  assert.equal(corrected.left,7);assert.equal(corrected.slack,9);
  assert.equal(calc(at('10:30'),start).slack,null,'elapsed budget must not confirm arrival at the gate');
});
check('at the gate only the actual cut-off matters, including zero and negative',()=>{
  const marks=[at('10:13'),at('10:16'),at('10:28')];
  for(const [clock,slack] of [['10:32',8],['10:40',0],['10:41',-1]]){
    const result=calc(at(clock),marks);
    assert.equal(result.left,0);assert.equal(result.slack,slack);
  }
});
check('no invented lead time or cross-station duration',()=>{
  const samples=[1,2,3].map(i=>({id:plan+i,a:'上海',b:'上海虹桥',mode:0,total:500,walk:160}));
  assert.equal(stats(samples,'上海','上海虹桥',0).reserve,null);
  assert.equal(stats(samples,'上海','上海虹桥',0,8).reserve,17);
  assert.equal(margin(plan,dep,0,90,plan,{missing:true}).slack,null);
  assert.equal(margin(plan,dep,0,20,at('10:17'),{progress:{marks:[plan]}}).slack,null);
});
console.log('Transfer checks',count,'passed,',failed,'failed');
if(failed)process.exitCode=1;
