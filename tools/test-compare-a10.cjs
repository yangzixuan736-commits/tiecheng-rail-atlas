// A10 synthetic cases. No network, browser storage or personal travel history.
'use strict';
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const ctx=vm.createContext({window:{addEventListener(){}},console});
for(const file of ['connections','travel18','compareA10']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../app/src/main/assets/'+file+'.js'),'utf8'),ctx,{filename:file+'.js'});
}
const C=vm.runInContext('compareA10',ctx);
const d='2026-12-31',next='2027-01-01';
const q={day:d,from:'AAA',to:'ZZZ',earliest:0,latest:2879,excludeCross:false,reserve:20,minSlack:10,budget:10000,door:false,buffer:40,
  first:{place:'',m:null,c:null},last:{place:'',m:null,c:null}};
const a={day:d,originDay:d,arrDay:next,start:1350,end:1455,dep:'22:30',arr:'00:15',code:'D91',trainNo:'T1',from:'甲',fromId:'AAA',to:'乙',toId:'BBB'};
const b={day:next,originDay:next,arrDay:next,start:1487,end:1560,dep:'00:47',arr:'02:00',code:'D92',trainNo:'T2',from:'乙',fromId:'BBB',to:'丙',toId:'ZZZ'};
const cross={...b,from:'乙西',fromId:'BBC'};
const evaluate=(legs,extras={},v=q)=>C.calculate(v,legs,extras,()=>null);
const costs={fare0:2500,fare1:3500};
let r=evaluate([a,b],costs);
assert.equal(r.slack,12);assert.equal(r.gap,32);assert.equal(r.railMinutes,210);
assert.equal(r.railCost,6000);assert.equal(r.status,'plan');assert.equal(r.total,6000);
assert.equal(C.stamp(d,1560),next+'T02:00');
assert.equal(C.stamp(d,-5),'2026-12-30T23:55');
console.log('PASS midnight and year boundary, absolute A05 transfer margin');
assert.equal(evaluate([a,{...b,start:a.end+29}],costs).reject,'slack');
assert.equal(evaluate([a,b],costs,{...q,earliest:1351}).reject,'early');
assert.equal(evaluate([a,b],costs,{...q,latest:1559}).reject,'late');
assert.equal(evaluate([a,b],costs,{...q,reserve:null}).status,'pending');
assert.equal(evaluate([a,cross],costs,{...q,excludeCross:true}).reject,'cross');
assert.equal(evaluate([a,{...cross,from:'乙'}],costs).slack,null);
assert.equal(evaluate([a,cross],costs).status,'pending');
assert.equal(evaluate([a,cross],{...costs,change:22,crossFee:0}).status,'plan');
assert.equal(evaluate([a,cross],{...costs,change:23,crossFee:0}).reject,'slack');
console.log('PASS earliest / latest, minimum slack, same label distinct codes, unknown cross-station time');
assert.equal(evaluate([a,b],{fare0:10001}).reject,'budget');
assert.equal(evaluate([a,b],{fare0:10000}).status,'pending');
assert.equal(evaluate([a,b],{fare0:0,fare1:0},{...q,budget:0}).total,0);
assert.equal(evaluate([a,b],{fare0:0}).total,null);
const door={...q,door:true,first:{m:20,c:0,place:''},last:{m:15,c:200,place:''}};
r=evaluate([a,b],costs,door);
assert.equal(r.out,1290);assert.equal(r.home,1575);assert.equal(r.doorMinutes,285);
assert.equal(r.railCost,6000);assert.equal(r.total,6200);
assert.equal(evaluate([a,b],costs,{...door,budget:6199}).reject,'budget');
assert.equal(evaluate([a,b],costs,{...q,door:true}).doorMinutes,null);
console.log('PASS door versus station, user-entered zero, unknown fare, partial costs above budget');
const quote={...a,verified:true,arrDay:d,price:[100],at:100},svc={codeOf:n=>n==='甲'?'AAA':'BBB',route:()=>[quote],expired:()=>false};
const one={...a,arrDay:d,end:1425,arr:'23:45'};
quote.arr=one.arr;
assert.equal(C.fare(a,svc),null);
assert.equal(C.fare(one,svc).c,1000);
for(const change of [{fromId:'XXX'},{trainNo:'T8'},{arr:'23:59'},{originDay:'2026-12-30'}])assert.equal(C.fare({...one,...change},svc),null);
assert.equal(C.fare(one,{...svc,expired:()=>true}),null);
quote.price[0]=0;assert.equal(C.fare(one,svc),null);
console.log('PASS verified fare identity, price units, source zero, expiry, no overnight fare reuse');
const windowPool=C.selection();
for(const gap of [93,4,9])windowPool.add(evaluate([a,{...cross,start:a.end+gap,end:a.end+gap+20}],{}, {...q,minSlack:0}));
assert.equal(windowPool.rows().length,1);
assert.equal(windowPool.rows()[0].gap,93);
assert.equal(windowPool.rows()[0].status,'pending');
console.log('PASS uncertain cross-station connections never win on a dangerously short interval');
const over=C.selection();
for(let i=0;i<20;i++)over.add(evaluate([a,b],{fare0:11000+i,fare1:0}));
assert.equal(over.rows().length,0);assert.equal(over.stats.budget,20);
const top=C.selection(),all=[];
for(let i=0;i<200;i++){
  const first={...a,trainNo:'T'+i,code:'D'+i,start:a.start-i};
  const second={...b,start:b.start+i};
  const val=evaluate([first,second],{fare0:Math.abs(90-i),fare1:0});
  all.push(val);top.add(val);
}
const got=top.rows();
assert.ok(got.length<=6);
for(const key of ['railMinutes','total','slack']){
  const best=(key==='slack'?Math.max:Math.min)(...all.map(r=>r[key]));
  assert.ok(got.some(r=>r[key]===best),key);
}
console.log('PASS all over budget; bounded winners agree with exhaustive duration, cost and slack');
