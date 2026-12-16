// Node 18+. No external packages or network. Pinned release regression tests.
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const assets=fs.existsSync(path.resolve(__dirname,'../assets'))?
  path.resolve(__dirname,'../assets'):path.resolve(__dirname,'../../app/src/main/assets');
global.window={};
require(path.join(assets,'gtfs10.js'));
const {createNational10:build,nationalFromCSV10:parse}=require(path.join(assets,'national10.js'));
const feed=window.GTFS10;
const n=build(feed);
const d='2026-12-16',prev='2026-12-15';
assert.equal(n.info.count,12101);
assert.equal(n.stations.length,3267);
assert.equal(n.info.calls,111683);
assert.equal(n.info.denseLast,'2026-12-27');
assert.equal(n.count(d),10243);
assert.equal(n.count(d,'G'),3829);
assert.equal(n.count(d,'GDC'),8093);
assert.equal(n.count('2026-12-28','G'),774);
assert.equal(n.count('2027-02-27'),2825);
assert.equal(n.info.version,'2026-12-15');
assert.equal(n.info.updated,'2026-12-16');
assert.equal(n.telecodes['徐州东'],'UUH');
assert.equal(n.telecodes['哈尔滨'],'HBB');
assert.equal(n.telecodes['上海虹桥'],'AOH');
assert.equal(n.hasDay('2026-12-14'),true);
assert.equal(n.hasDay('2026-11-25'),false);
assert.deepEqual(n.legs('2027-03-07',['成都东']),[]);
assert.deepEqual(n.legs(d,['不存在']),[]);
const f=n.legs(d,['北京南']);
const g1=f.find(t=>t.code==='G1'&&t.to==='上海虹桥');
assert.equal(g1.trainNo,'24000000G10L');
assert.equal(g1.dep,'06:30');
assert.equal(g1.arr,'11:24');
assert.equal(g1.min,294);
assert.deepEqual(g1.via,['沧州西','德州东','曲阜东','南京南','苏州北']);
assert.deepEqual(g1,n.legs(d,['上海虹桥'],true).find(t=>t.code==='G1'&&t.from==='北京南'));
assert.equal(f.length,n.legs(d,['北京南','北京南']).length);
assert.equal(f.filter(t=>t.code==='G1').length,6);
assert.equal(n.legs('2026-12-28',['北京南']).some(t=>t.code==='G1'),true);
const chengdu=n.legs(d,['成都东']),chongqing=n.legs(d,['重庆西','重庆北']);
assert(chengdu.some(t=>t.code==='G969'&&t.to==='内江北'&&t.min===39));
assert(chongqing.some(t=>t.code.startsWith('G')&&t.to==='内江北'));
assert(n.legs(d,['乌鲁木齐']).some(t=>t.code.startsWith('D')));
assert(n.legs(d,['海口东']).some(t=>t.code.startsWith('C')));
assert(n.legs(d,['广州南']).some(t=>t.code.startsWith('G')&&t.to==='深圳北'));
// Z178 stops at 南京 23:57 - 00:08 on the second/third running days.
const z1=n.legs(prev,['滁州北']).find(t=>t.code==='Z178'&&t.to==='南京');
const z2=n.legs(d,['镇江'],true).find(t=>t.code==='Z178'&&t.from==='南京');
assert.equal(z1.originDay,'2026-12-14');
assert.equal(z2.originDay,z1.originDay);
assert.equal(z1.arr,'23:57');
assert.equal(z2.dep,'00:08');
assert.equal(z2.arr,'00:41');
assert(!n.legs(prev,['滁州北']).some(t=>t.code==='Z178'&&t.to==='镇江'));
// Independent consistency check on every station with same-day boarding.
let count=0,reverse=0;
for(const name of n.stations){
  const legs=n.legs(d,[name]);
  const back=n.legs(d,[name],true);
  count+=legs.length;
  reverse+=back.length;
  for(const t of legs)assert(t.from===name&&t.to!==t.from&&t.start<t.end&&t.min===t.end-t.start&&t.day===d);
}
assert.equal(count,reverse);
assert(count>150000);
const tables={
  'feed_info.txt':'feed_publisher_url,feed_version,feed_start_date,feed_end_date\nhttps://github.com/wensimehrp/chinese-railway-gtfs,20261215,20261215,20261217',
  'calendar_dates.txt':'service_id,date,exception_type\nS1,20261215,1\nS1,20261217,1',
  'trips.txt':'trip_id,trip_short_name,service_id\n24000000G10L,G1,S1',
  'stops.txt':'stop_id,stop_name,stop_lon,stop_lat\nVNP,北京南,116.4,39.9\nAOH,上海虹桥,121.3,31.2',
  'stop_times.txt':'trip_id,stop_id,stop_sequence,arrival_time,departure_time\n24000000G10L,VNP,1,06:30:00,06:30:00\n24000000G10L,AOH,2,11:24:00,11:24:00'
};
const clean=parse(tables);
const only=build(clean);
assert.equal(only.info.updated,'2026-12-15');
assert.equal(only.legs(prev,['北京南']).length,1);
assert.equal(only.legs(d,['北京南']).length,0);
assert.equal(only.hasDay(d),false);
for(const change of [
  x=>x.stops[0][0]='VNP/',
  x=>x.stops[0][1]='站名<img src=x>',
  x=>x.stops[1][2]=Infinity,
  x=>x.trips[0][0]='G1<script>',
  x=>x.trips[0][1]='<svg/onload>',
  x=>x.trips[0][2]=99,
  x=>x.trips[0][3]=-1,
  x=>x.trips[0][7]=3,
  x=>x.trips[0][8]='24',
  x=>x.calendar[0].push(2),
  x=>x.url='https://github.com/wensimehrp/chinese-railway-gtfs/releases?bad=1',
  x=>x.updated='2026-02-30',
  x=>x.last='2099-12-31'
]){
  const data=structuredClone(clean);change(data);
  assert.throws(()=>build(data),/GTFS/);
}
for(const [table,from,to] of [
 ['calendar_dates','20261215,1','20261215,2'],
 ['trips','G1,S1','G1,S9'],
 ['stop_times',',2,',',4,'],
 ['stops','VNP,北京南','VNP,北,京南'],
 ['stop_times','06:30:00','06:79:00']
]){
  const key=table+'.txt';
  assert.throws(()=>parse({...tables,[key]:tables[key].replace(from,to)}),/GTFS/);
}
console.log('GTFS 10 OK:',n.info.count,'trips,',n.stations.length,'stations,',count,'dated same-day legs validated both ways');

