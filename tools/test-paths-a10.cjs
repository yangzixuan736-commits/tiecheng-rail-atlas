// Offline A10. The synthetic timetable here has no relation to any real train.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../app/src/main/assets');
const asset=n=>path.join(root,n+'.js');
const {createNational10}=require(asset('national10'));
const paths=fs.existsSync(asset('pathsA10'))?require(asset('pathsA10')):{};
const day='2026-12-31',next='2027-01-01',last='2027-01-02';
const stops=[['AAA','甲东'],['BBB','乙西'],['CCC','乙南'],['DDD','终点'],['EEE','乙西'],['FFF','丙南'],['HHH','丙北'],['GGG','首站']];
const trips=[
  [0,0,1320,1320,1,1410,1416,3,1490,1490], // D1, overnight through train
  [0,0,1319,1319,3,1420,1420],             // D2, one minute early
  [0,1,1411,1411,3,1470,1470],             // D3, one minute after arrival
  [1,2,9,9,3,61,61],                       // D4, starts the next day at another station
  [0,4,1420,1420,3,1480,1480],             // D5, same spelling as BBB, different stop ID
  [0,0,1190,1190,5,1330,1330],
  [0,6,1366,1366,3,1466,1466],             // D7, directional suffixes are not city evidence
  [0,0,1250,1250,2,1300,1300],
  [0,0,1300,1300,4,1330,1330],
  [1,7,1420,1420,0,1439,1440,3,1520,1520], // D10, boards after last originating service date
  [1,1,690,690,3,700,700],                 // D11, exactly 720 minutes after D1 arrives
  [1,1,691,691,3,701,701],                 // D12, too late
  [0,1,1410,1410,3,1480,1480]              // D13, exactly simultaneous
].map((t,i)=>['D'+(i+1),String(i+1).padStart(12,'0'),...t]);
const data={v:1,first:day,last:next,version:day,updated:day,
  url:'https://github.com/wensimehrp/chinese-railway-gtfs/releases/latest',
  stops:stops.map(([id,n],i)=>[id,n,110+i,30]),calendar:[[0],[1]],trips};
const feed=createNational10(data);
feed.cities={BBB:'乙城',乙南:'乙城',乙西:'乙城'};
const q={day,from:'AAA',to:'DDD',earliest:1320,latest:1600,excludeCross:false};
assert.equal(typeof paths.search,'function','expanded search must be available to query the indexed feed');
const lookup=(query=q,limits={},db=feed)=>{
  const rows=[],stats=paths.search(db,query,legs=>rows.push(legs),limits);
  assert.equal(stats.count,rows.length);
  return {rows,stats};
};
const pairs=rows=>rows.map(r=>r.map(l=>l.code).join('+')).sort();
const s=paths.stations(feed);
assert.deepEqual(s.filter(p=>p.name==='乙西').map(p=>[p.id,p.city]),[['BBB','乙城'],['EEE','']]);
assert.equal(s.find(p=>p.id==='FFF').city,'');
assert.deepEqual(pairs(lookup().rows),['D1','D1+D3','D1+D4']);
assert.deepEqual(pairs(lookup({...q,excludeCross:true}).rows),['D1','D1+D3']);
assert.deepEqual(pairs(lookup({...q,latest:2150}).rows),['D1','D1+D11','D1+D3','D1+D4']);
const [a,b]=lookup().rows.find(row=>row[1]?.code==='D4');
assert.deepEqual([a.from,a.to,a.fromId,a.toId,a.day,a.originDay,a.arrDay,a.dep,a.arr,a.start,a.end],
  ['甲东','乙西','AAA','BBB',day,day,day,'22:00','23:30',1320,1410]);
assert.deepEqual([b.fromId,b.day,b.originDay,b.arrDay,b.dep,b.arr,b.start,b.end],['CCC',next,next,next,'00:09','01:01',1449,1501]);
assert.equal(lookup().rows.find(row=>row[1]?.code==='D3')[1].start-a.end,1);
assert.equal(feed.legs(day,['甲东']).some(v=>v.code==='D1'&&v.to==='终点'),false);
console.log('PASS overnight direct, same-name IDs, tight same-station transfer, cross-station after midnight and 12h cutoff');
const tail=lookup({...q,day:last,earliest:0,latest:80});
assert.equal(feed.count(last),0);
assert.equal(tail.rows.length,1);
const [l]=tail.rows[0];
assert.deepEqual([l.day,l.originDay,l.dep,l.arrDay,l.arr,l.trainNo],[last,next,'00:00',last,'01:20','000000000010']);
for(const patch of [{day:'2026-02-31'},{from:'XYZ'},{day:'2027-01-03'},{to:'AAA'},{earliest:1321},{latest:1400}]){
  const {rows,stats}=lookup({...q,...patch});
  assert.equal(rows.length,0);assert.equal(stats.truncated,false);assert.ok(stats.reason,JSON.stringify(patch));
}
console.log('PASS boarding after the last origin date, early departure, late arrival, invalid station and date');

// Independent oracle. Expand every operating day and every pair of calling
// positions before crossing all possible legs. No station index or search helper.
const civil=d=>Date.parse(d)/86400000;
function exhaustive(query){
  const all=[],out=[];
  for(const [code,no,calendar,...calls] of trips){
    for(const k of data.calendar[calendar]){
      const midnight=(civil(day)+k-civil(query.day))*1440;
      for(let i=0;i<calls.length;i+=3)for(let j=i+3;j<calls.length;j+=3){
        const from=stops[calls[i]][0],to=stops[calls[j]][0],start=midnight+calls[i+2],end=midnight+calls[j+1];
        if(start<query.earliest||end>query.latest)continue;
        all.push({from,to,start,end,code,key:[code,from,to,start,end].join('/')});
      }
    }
  }
  for(const first of all){
    if(first.from!==query.from||first.start>=1440||first.to===query.from)continue;
    if(first.to===query.to){out.push(first.key);continue;}
    for(const second of all){
      if(second.code===first.code||second.to!==query.to||[query.from,query.to].includes(second.from))continue;
      if(second.start<=first.end||second.start-first.end>720)continue;
      const cross=[first.to,second.from].sort().join('')==='BBBCCC';
      if(first.to===second.from||cross&&!query.excludeCross)out.push(first.key+'+'+second.key);
    }
  }
  return out.sort();
}
let checks=0;
for(const [from] of stops)for(const [to] of stops)if(from!==to){
  for(const board of [day,next,last])for(const excludeCross of [false,true]){
    for(const [earliest,latest] of [[0,1439],[0,2879],[1300,1501],[1200,4319]]){
      const query={day:board,from,to,earliest,latest,excludeCross};
      const {rows,stats}=lookup(query);
      assert.equal(stats.truncated,false);
      assert.deepEqual(rows.map(r=>r.map(l=>[l.code,l.fromId,l.toId,l.start,l.end].join('/')).join('+')).sort(),exhaustive(query),JSON.stringify(query));
      checks++;
    }
  }
}
console.log('PASS exhaustive comparison',checks,'queries');
for(const limits of [{maxScans:1},{maxLinks:1},{maxResults:1},{ms:0}]){
  const {stats}=lookup({...q,earliest:0},limits);
  assert.ok(stats.truncated&&stats.reason,JSON.stringify(limits));
  assert.ok(stats.elapsed>=0);
  if(limits.maxResults)assert.ok(stats.count<=1);
}
console.log('PASS bounded scan, retained links, result count, time and explicit truncation');

if(process.argv.includes('--bundled')){
  // Repeat with the actual Android assets. No cache, network or local trips.
  global.stationBook=vm.runInNewContext(fs.readFileSync(asset('stationbook'),'utf8')+'\nstationBook');
  const gtfs=vm.runInNewContext(fs.readFileSync(asset('gtfs10'),'utf8')+'\nwindow.GTFS10',{window:{}});
  const bundled=createNational10(gtfs),board='2026-12-17';
  const all=paths.stations(bundled);
  assert.deepEqual(all.filter(s=>s.name==='哈尔滨').map(s=>s.id).sort(),['BAI','HBB']);
  assert.ok(all.find(s=>s.id==='ZZF')?.city===all.find(s=>s.id==='ZAF')?.city);
  const run=(from,to,earliest,latest,excludeCross=false)=>{
    const query={from,to,day:board,earliest,latest,excludeCross};
    const {rows,stats}=lookup(query,{},bundled);
    console.log(JSON.stringify({query,stats,chains:pairs(rows)}));
    assert.equal(stats.truncated,false);
    return rows;
  };
  assert.deepEqual(pairs(run('VNP','AOH',1000,1290)),['G25','G25+G96']);
  assert.deepEqual(pairs(run('BJP','SHH',1140,1900)),['D17+D7','D17+G7029','D7','D7+G7029'].sort());
  const overnight=run('NJH','SHH',298,445,true);
  assert.deepEqual(pairs(overnight),['D7']);
  assert.equal(overnight[0][0].originDay,'2026-12-16');
  assert.equal(run('BXP','IZQ',1320,2260).length,4);
  assert.equal(run('BXP','IZQ',1320,2260,true).length,0);
  const busy=paths.search(bundled,{from:'VNP',to:'AOH',day:board},()=>{});
  assert.ok(busy.truncated&&busy.reason&&busy.count<=paths.bounds.maxResults);
  console.log('PASS bundled stop IDs, service days and 4 transfer combinations',JSON.stringify({withCity:all.filter(s=>s.city).length,stations:all.length,busy}));
}
