// A06. All journeys in this fixture are synthetic. No client data or credentials.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const pack=require('./fixtures/planner18-v1.json');
const js=n=>fs.readFileSync(path.join(__dirname,'../app/src/main/assets',n+'.js'),'utf8');
const data=new Map();
const ctx=vm.createContext({window:{addEventListener(){}},crypto,Blob,checkBackupPrivacy:x=>x,
 stationName:s=>s.trim().replace(/站$/,''),copilot16:{reserve:s=>s?20:90},
 localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},
 rail10:{expired:l=>l.stale},national10:{info:{version:'2026-12-15'},data:{}}});
for(const file of ['planner18','backup18'])vm.runInContext(js(file),ctx,{filename:file+'.js'});
const P=vm.runInContext('planner18',ctx),B=vm.runInContext('backup18',ctx);
const fresh=()=>structuredClone(pack.work),items=()=>fresh().plans[0].items;
const option=()=>({...items()[0],id:'alt',title:'T7011',cost:9900,to:'南京',end:'2026-12-20T07:35'});
const check=[],test=(name,fn)=>check.push([name,fn]);
test('historical v1 envelope validates and empty workspace restores once',async()=>{
 assert.ok(P.valid(pack.work));assert.equal(B.validate(pack),pack);
 const diff=await B.difference(pack);assert.equal(diff.fresh,3);await B.commit(diff);
 assert.deepEqual(JSON.parse(data.get('tc-planner18')),fresh());
 assert.equal((await B.difference(pack)).writes.length,0);
});
test('fen precision with a missing amount, zero, and invalid input',()=>{
 assert.equal(P.cents('120.50'),12050);assert.equal(P.cents('30'),3000);assert.equal(P.cents('0.00'),0);
 assert.equal(P.cents('0.01'),1);assert.equal(P.cents('9999999.99'),999999999);assert.equal(P.cents('  '),null);
 for(const invalid of ['-1','0.001','1e2','10000000','2,00'])assert.ok(Number.isNaN(P.cents(invalid)));
 const rows=items();assert.equal(P.totals(rows).known,15050);assert.equal(P.totals(rows).unknown,1);
 rows[2].cost=0;assert.equal(P.totals(rows).unknown,0);assert.equal(P.totals(rows).known,15050);
});
test('one attached option, atomic swap and exact inverse without changing claims or watches',()=>{
 const work=fresh(),plan=work.plans[0];P.appendRows(plan,[option()],'a');
 assert.ok(P.valid(work));assert.equal(P.totals(plan.items).known,15050);
 const before=JSON.stringify(work),next=P.swap(plan.items,'a','alt');
 assert.equal(JSON.stringify(work),before);assert.equal(next.length,3);
 assert.equal(P.totals(next).known,12900);assert.equal(P.totals(next).unknown,1);
 assert.equal(next[0].options[0].id,'a');assert.equal(next[0].previous,'a');
 plan.items=next;assert.ok(P.valid(work));plan.items=P.swap(next,'alt','a',true);
 assert.deepEqual(JSON.parse(JSON.stringify(work)),JSON.parse(before));
});
test('same source cannot appear twice even across version changes or partial group imports',()=>{
 const plan=fresh().plans[0],other=option(),same={...plan.items[1],id:'b2',from:'南京南',source:'GTFS',asOf:'v2',cost:1};
 assert.throws(()=>P.appendRows(plan,[other,same]));assert.equal(plan.items.length,3);
 P.appendRows(plan,[other],'a');
 assert.throws(()=>P.appendRows(plan,[{...other,id:'alt2',title:'t7011',start:'2026-12-19T21:10'}]));
 assert.throws(()=>P.appendRows(plan,[{...same,id:'b3'}],'a'));
 assert.throws(()=>P.appendRows(plan,[{...other,id:'z',title:'Z9'}],'c'));
 assert.equal(plan.items[0].options.length,1);
});
test('source and fare snapshots use boarding date, effective version, valid seat and arrival day',()=>{
 const leg={code:'D11',from:'甲',to:'乙',originDay:'2026-12-18',day:'2026-12-19',dep:'23:10',arrDay:'2026-12-20',arr:'06:20'};
 const a=P.railItem(leg);
 assert.equal(a.start,'2026-12-19T23:10');assert.equal(a.end,'2026-12-20T06:20');
 assert.equal(a.source,'GTFS');assert.equal(a.asOf,'2026-12-15');assert.equal(a.cost,null);
 const b={...leg,verified:true,price:[1205,300],asOf:'12-19 10:00'};
 assert.equal(P.railItem(b,0).source,'12306');assert.equal(P.railItem(b,0).cost,12050);
 assert.equal(P.railItem(b,1).cost,3000);assert.equal(P.railItem({...b,stale:true}).cost,null);
 assert.equal(P.railItem({...b,conflict:true}).cost,null);
});
test('rail interchanges, metro handoff, missing endpoints, chronology and date rollover',()=>{
 const [a,b,c]=items();
 assert.equal(P.issues([a,b,c]).length,0);
 assert.match(P.linkNote(a,b),/同站.*30 分钟/);assert.match(P.linkNote(b,c),/地铁.*20 分钟/);
 assert.match(P.issues([option(),b,c]).join(' '),/跨站.*5 分钟/);
 assert.match(P.issues([a,b,{...c,start:'2026-12-20T08:59'}]).join(' '),/重叠/);
 assert.match(P.issues([a,b,{...c,from:''}]).join(' '),/缺少|待补/);
 assert.match(P.issues([b,a,c]).join(' '),/顺序/);
 assert.match(P.linkNote(a,{...b,title:a.title,start:a.end}),/同车分段/);
 assert.equal(P.issues([a,{...a,kind:'酒店',id:'hotel'}]).length,0);
});
test('backup rejects corrupt nested entries, foreign fields, orphan pointers and duplicate IDs',()=>{
 const work=fresh();work.plans[0].items[0].options=[option()];
 assert.ok(P.valid(work));
 for(const bad of [{id:'b'},{kind:'地铁'},{cost:-1},{cost:0.1},{to:''},{extra:true},{options:[option()]},{end:'2026-02-29T10:00'}]){
  const w=structuredClone(work);Object.assign(w.plans[0].items[0].options[0],bad);
  assert.equal(P.valid(w),false);assert.throws(()=>B.validate({...pack,work:w}));
 }
 work.plans[0].items[0].previous='missing';assert.equal(P.valid(work),false);
});
test('failed multi-key restore rolls back original workspace, stale preview refuses to overwrite',async()=>{
 data.clear();const diff=await B.difference(pack);const write=ctx.localStorage.setItem;
 ctx.localStorage.setItem=(k,v)=>{if(k==='tc-stepview18')throw Error('quota');write(k,v);};
 await assert.rejects(B.commit(diff));assert.equal(data.has('tc-planner18'),false);ctx.localStorage.setItem=write;
 const concurrent=JSON.stringify({...fresh(),claims:[]});data.set('tc-planner18',concurrent);
 await assert.rejects(B.commit(diff));assert.equal(data.get('tc-planner18'),concurrent);
});
if(process.argv.includes('--legacy'))test('unmodified 0.18 validators accept the fixture and explicit compatibility export',async()=>{
 const old=vm.createContext({window:{addEventListener(){}},crypto,Blob,checkBackupPrivacy:x=>x});
 const {execFileSync}=require('node:child_process');
 const rev='055ea29271e84e42591fbfc0f10c90008c596d1b';
 for(const f of ['planner18','backup18']){
  const source=execFileSync('git',['show',rev+':app/src/main/assets/'+f+'.js'],{cwd:__dirname,encoding:'utf8'});
  vm.runInContext(source,old,{filename:'0.18/'+f+'.js'});
 }
 const reader=vm.runInContext('backup18',old);
 assert.equal(reader.validate(pack),pack);
 const x=fresh(),p=x.plans[0];
 P.appendRows(p,[option()],'a');p.items=P.swap(p.items,'a','alt');
 Object.assign(p.items[1],{source:'乘车卡',asOf:'复制于 2026-12-17'});
 data.set('tc-planner18',JSON.stringify(x));
 const full=await B.make([],true,false),compatible=await B.make([],true,false,true);
 assert.throws(()=>reader.validate(full));
 assert.equal(reader.validate(compatible),compatible);
 assert.equal(compatible.work.plans[0].items[0].id,'alt');
 assert.equal(P.totals(compatible.work.plans[0].items).known,12900);
 assert.equal(data.get('tc-planner18'),JSON.stringify(x));
});
(async()=>{
 let failed=0;
 for(const [label,run] of check)try{await run();console.log('PASS',label);}catch(e){failed++;console.error('FAIL',label,e.message.slice(0,140));}
 console.log('Workbench checks',check.length-failed,'passed,',failed,'failed');if(failed)process.exitCode=1;
})();
