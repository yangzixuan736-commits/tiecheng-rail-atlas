// Run with Node 18+. Independent calendar and station names, no live API.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assets=path.join(__dirname,'../app/src/main/assets');
const source=file=>fs.readFileSync(path.join(assets,file+'.js'),'utf8');
const day='2030-03-01',next='2030-03-02',last='2030-03-03',tail='2030-03-04';
function sample(){
  // The middle date has one origin. Only the overnight train calls on day 4.
  return {v:1,first:day,last,version:day,updated:day,calendar:[[0,2],[0,1,2]],
    url:'https://github.com/wensimehrp/chinese-railway-gtfs/releases',
    stops:[['AAA','甲城',113,30],['BBB','乙城',114,31],['CCC','丙城',115,32]],
    trips:[
      ['Z1','000000000001',0,0,1420,1420,1,1438,1448,2,1500,1500],
      ['G2','000000000002',1,0,540,540,2,570,570],
      ['D3','000000000003',0,2,620,620,1,640,640]
    ]};
}
function environment(feed){
  const pending=[],window=new EventTarget(),writes=[];
  window.GTFS10=feed;
  window.RailAndroid={railData10:true};
  const ctx=vm.createContext({window,document:{body:{classList:{toggle(){}}}},pref09:()=>false,navigator:{onLine:false},stationBook:[],stationIndex:new Map(),
    stationName:n=>n.replace(/站$/,''),serviceMinutes:t=>t?+t.slice(0,2)*60+ +t.slice(3):null,
    localStorage:{getItem(){return null;},setItem(k){writes.push(k);}},
    offsetDate:i=>new Date(Date.parse(day)+86400000*i).toISOString().slice(0,10),
    native08:()=>new Promise(resolve=>pending.push(resolve)),Event});
  const run=s=>vm.runInContext(s,ctx);
  for(const file of ['national10','rail10','planner11','nova17','coverage']){
    vm.runInContext(source(file),ctx,{filename:file+'.js'});
  }
  return {run,pending,writes,read:opts=>run('railCoverage.read('+JSON.stringify(opts)+')'),
    search:opts=>run('planner11.search('+JSON.stringify(opts)+').results'),
    activate:data=>{
      window.GTFS10=data;
      run('national10=createNational10(window.GTFS10);window.dispatchEvent(new Event("schedule11change"));');
    }};
}
async function main(){
  const {read,run,search,activate,writes,pending}=environment(sample());
  const seg={day,from:'甲城',to:'丙城'},mid={day:tail,from:'乙城',to:'丙城'};
  const reverse={...seg,from:'丙城',to:'甲城'};
  assert.equal(read(seg).state,'ok');
  assert.equal(read(seg).overnight,1);
  assert.equal(search(seg).find(r=>r.legs[0].code==='Z1').legs[0].arrDay,next);
  assert.equal(read({...seg,day:next}).state,'sparse');
  assert.equal(run('national10.info.denseLast'),last);
  assert.equal(read({...seg,to:'乙城',day:next}).state,'empty');
  assert.equal(read(reverse).state,'empty');
  assert.equal(read(reverse).count,0);
  assert.equal(read({...seg,from:'缺失站'}).state,'station');
  assert.equal(read({...seg,to:'缺失站'}).field,'to');
  assert.equal(read({...seg,day:'2030-03-05'}).state,'outside');
  assert.equal(read({...seg,day:'2030-02-28'}).count,null);
  assert.equal(run('national10.info.lastBoard'),tail);
  assert.equal(read(mid).total,0);
  assert.equal(read(mid).count,1);
  assert.equal(read(mid).fromEarlier,1);
  assert.equal(read(mid).overnight,0);
  assert.equal(read(mid).state,'sparse');
  assert.equal(run('national10.legs("2030-03-04",["乙城"])[0].originDay'),last);
  const [leg]=search(mid)[0].legs;
  assert.deepEqual([leg.originDay,leg.day,leg.arrDay,leg.dep,leg.arr],[last,tail,tail,'00:08','01:00']);
  assert.equal(search({...seg,deadline:'01:00'}).length,0);
  assert.equal(run('railCoverage.filtered({count:2},"时限").state'),'filtered');
  assert.equal(run('railCoverage.filtered({count:null,state:"station"},"时限").state'),'station');
  assert.equal(run('planner11.shouldQuery("2030-03-01","甲城","丙城")'),false);
  // Same edition, different contents. New data must invalidate indices and in-flight work.
  const old=run('rail10.get("2030-03-01","甲城","丙城")');
  const rejection=assert.rejects(old);
  const replacement=sample();
  replacement.trips.push(['G4','000000000004',0,2,740,740,0,800,800]);
  activate(replacement);
  assert.equal(read(reverse).count,1);
  assert.equal(search(reverse)[0].legs[0].code,'G4');
  const fresh=run('rail10.get("2030-03-01","甲城","丙城")');
  assert.equal(pending.length,2);
  pending[0]('[]');await rejection;
  assert.equal(writes.length,0);
  const duplicate=run('rail10.get("2030-03-01","甲城","丙城")');
  assert.equal(pending.length,2);
  pending[1]('[]');
  assert.deepEqual(await Promise.all([fresh,duplicate]),[0,0]);
  const directory=()=>run('rail10.terminals("2030-03-01","甲城","","GDC")');
  const lateDirectory=assert.rejects(directory());
  activate(sample());
  pending[2](JSON.stringify([['G2','000000000002','甲城','丙城']]));
  await lateDirectory;
  const currentDirectory=directory();
  assert.equal(pending.length,4);
  pending[3](JSON.stringify([['G2','000000000002','甲城','丙城']]));
  assert.equal((await currentDirectory)[0][0],'丙城');
  assert.equal(read(reverse).state,'empty');
  const broken=environment(null);
  assert.equal(broken.read(seg).state,'error');
  assert.equal(broken.read(seg).count,null);
  broken.activate(sample());
  assert.equal(broken.read(seg).count,2);
  console.log('PASS independent offline feed, overnight, sparse gap, missing station, empty, filters, recovery and late responses');
  const pinned=environment(null);
  pinned.run(source('gtfs10'));
  pinned.activate(pinned.run('window.GTFS10'));
  const actual={from:'北京南',to:'上海虹桥',day:'2026-12-28'};
  const s=pinned.read(actual);
  assert.equal(s.state,'sparse');
  assert.ok(pinned.search(actual).some(r=>r.legs[0].code==='G1'));
  console.log('PASS pinned G1',JSON.stringify(s),JSON.stringify(pinned.run('national10.info')));
}
main().catch(error=>{console.error(error);process.exitCode=1;});
