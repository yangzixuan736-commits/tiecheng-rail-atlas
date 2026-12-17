// A09 read-only fixture. No network, Android, real journeys or browser profile.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assets=path.resolve(__dirname,'../app/src/main/assets');
const source=name=>fs.readFileSync(path.join(assets,name+'.js'),'utf8');
const day='2025-12-31',next='2026-01-01';
const original={first:day,last:next,version:day,url:'fixture-1',releaseDigest:'first',
  calendar:[[0]],stops:[['AAA','甲地',110,30],['BBB','乙地',111,31],['CCC','丙地',112,32]],
  trips:[['D9876','000000000001',0,0,1410,1410,1,1450,1455,2,1495,1495]]};
const geo={version:day,count:1,parts:[[110200,30700],[111300,31400]],refs:[[1,2]]};
const ride={id:100,train:'D9876',day,from:'甲地',to:'丙地',card:{dep:'23:30',arr:'00:55',arrDay:next},
  footprint:{from:'甲地',to:'丙地',model:'CR400AF'}};
const feed=data=>({data,info:{version:data.version}});
const point=name=>original.stops.find(r=>r[1]===name)?.slice(2);
const stationName=s=>s.trim().replace(/站$/,'');
const states={103:{state:4,key:JSON.stringify([103,day,ride.from,ride.to,ride.train])}};
const ctx=vm.createContext({GTFS10:original,REPLAY_ROUTES11:geo,national10:feed(original),
  offsetDate:()=>next,stationName,rail10:{normalize:stationName},document:{addEventListener(){}},
  pref09:(key,fallback)=>key==='tc-state13'?states:fallback,stationBook:[],stationIndex:new Map(),
  connectionMinute:(d,t)=>Date.parse(d+'T'+t+':00+08:00')/60000,
  atlas12:{height:()=>70,point},range09:{point},scenicStops09:()=>({items:[]}),
  serviceMinutes:s=>/^\d\d:\d\d$/.test(s)?Number(s.slice(0,2))*60+Number(s.slice(3)):null});
ctx.window=ctx;
for(const name of ['daybook','trip13','journal08','replay11','sun12','explore16','tripsmap14'])vm.runInContext(source(name),ctx,{filename:name+'.js'});
const {replay11:R,explore16:X,tripsmap14:Y}=vm.runInContext('({replay11,explore16,tripsmap14})',ctx);
function pathFor(data,shapes=geo){
  const engine=R.create(feed(data),[],shapes,original);
  return engine.path(engine.dayRuns(day)[0],3);
}
assert.equal(pathFor(original).mapped,true);
assert.equal(pathFor(structuredClone(original)).mapped,true);
for(const fields of [{version:next},{url:'fixture-2'},{releaseDigest:'another'},{calendar:[[1,0]]}]){
  assert.equal(pathFor({...original,...fields}).mapped,false,JSON.stringify(fields));
}
const changed=structuredClone(original);
changed.trips[0][8]++;
assert.equal(pathFor(changed).mapped,false);
for(const parts of [undefined,[],[[]],[[1]],[[NaN,30800]],[['110200',30700]],[[360000,30700]]]){
  const p=pathFor(original,{...geo,parts});
  assert.equal(p.mapped,false);
  assert.equal(p.points.length,6);
  assert.ok(p.points.every(Number.isFinite));
}
const rolled=structuredClone(original);
rolled.calendar=[[62]];
assert.equal(R.create(feed(rolled)).dayRuns('2026-03-03').length,1);
assert.equal(R.create(feed(rolled)).dayRuns('2026-02-31').length,0);
console.log('PASS replay shape identity, malformed geometry and operating dates');
const full=X.itinerary(ride);
assert.equal(full.direct,false);
assert.match(full.kind,/计划/);
assert.equal(full.pts.at(-1).t-full.pts[0].t,85*60000);
assert.equal(X.itinerary({...ride,footprint:{...ride.footprint,to:'乙地'}}).stations.at(-1).n,'乙地');
const overnight=X.itinerary({...ride,day:next,from:'乙地',footprint:{from:'乙地',to:'丙地'},card:null});
assert.equal(overnight.pts.at(-1).t-overnight.pts[0].t,40*60000);
ctx.national10=feed({...original,url:'fixture-2'});
const sketch=X.itinerary(ride);
assert.equal(sketch.direct,true);
assert.match(sketch.kind,/站间示意/);
assert.equal(sketch.stations.length,3);
assert.equal(sketch.marks.length,0);
assert.ok(sketch.pts.every(p=>p.speed===null));
assert.equal(X.itinerary({...ride,day:'2024-06-01',card:null}),undefined);
const historical=X.itinerary({...ride,day:'2024-06-01',card:{dep:'09:30',arr:'10:25',arrDay:'2024-06-01'}});
assert.equal(historical.direct,true);
assert.match(historical.kind,/示意/);
assert.equal(historical.stations.length,2);
console.log('PASS confirmed segment, overnight boarding, version downgrade and missing history');
const later={...ride,id:101};
const list=[ride,later,{...ride},{...ride,id:102,footprint:null},{...ride,id:103},
  {...ride,id:104,day:'2026-01-02'},{...ride,id:105,rideState:4}];
assert.equal(Y.yearTrips('2025',list).length,2);
assert.equal(Y.yearTrips('2026',list).length,0);
assert.equal(Y.yearTrips('recent',list.slice(1)).length,2);
assert.equal(Y.yearTrips('recent',[]).length,0);
assert.equal(R.create(feed(original),[{...ride,id:103}]).dayRuns(day)[0].model,'');
console.log('PASS confirmed-only replay, deduplication, calendar year and zero rides');

// Inspect draw commands in memory. Actual PNG/GIF encoding and metadata need
// a WebView/browser check; these spies exercise privacy defaults at render time.
function canvas(){
  const text=[],strokes=[];
  const g=new Proxy({
    fillText:s=>text.push(s),moveTo:(x,y)=>strokes.push([x,y]),
    drawImage:c=>{text.push(...c.text);strokes.push(...c.strokes);},
    createRadialGradient:()=>({addColorStop(){}})
  },{get:(obj,k)=>obj[k]??(()=>{})});
  return {text,strokes,getContext:()=>g,toDataURL:()=>({text:text.join('|'),strokes})};
}
async function previewTest(){
  const noop=()=>{},groups=[{},{}],menu={value:'',querySelectorAll:()=>groups},events={};
  const nodes={select:menu,canvas:canvas(),input:{setAttribute:noop},'input[type=checkbox]':{checked:false}};
  const dialog={open:true,querySelector:s=>nodes[s]??={},addEventListener:noop};
  const gps={pts:[{t:1000,lon:110.121,lat:31.998},{t:8000,lon:110.122,lat:31.999}]};
  let preview;
  Object.assign(ctx,{
    record:[],clearTimeout,clearInterval,esc:s=>s,ecoMap11:()=>true,toolDialog08:()=>dialog,
    document:{createElement:canvas,addEventListener:noop},addEventListener:(name,fn)=>events[name]=fn,
    gps13:{db:async op=>op==='get'?gps:[1000],distance:()=>1000},
    publicPreview09:p=>preview=p,lensDB09:async()=>[],network:{borders:[]}
  });
  ctx.national10={...feed(original),hasDay:()=>false};
  X.viewer();
  assert.equal(menu.value,'');
  assert.match(nodes['.xContent16'].textContent,/暂无已确认足迹/);
  ctx.record=list;
  events.rideschanged09();
  assert.equal(menu.value,'0');
  assert.equal(groups[0].innerHTML.match(/D9876/g).length,2);
  const click=()=>nodes['[data-x16="poster"]'].onclick();
  assert.equal(preview,undefined);
  click();
  assert.doesNotMatch(preview.text,/2025|2026|甲地|乙地|丙地|D9876/);
  assert.match(preview.text,/计划示意/);
  nodes['input[type=checkbox]'].checked=true;
  click();
  assert.match(preview.text,/甲地/);
  nodes['input[type=checkbox]'].checked=false;
  menu.value='gps1000';
  await menu.onchange();
  click();
  assert.match(preview.text,/隐藏定位轨迹/);
  assert.equal(preview.strokes.length,0);
  ctx.record=[{...ride,day:'2024-05-02',card:null}];
  menu.value='0';
  events.schedule11change();
  assert.match(nodes['.xContent16'].textContent,/甲地 → 丙地.*仅列出/);
  ctx.record=[];
  events.rideschanged09();
  assert.equal(menu.value,'');
  assert.doesNotMatch(groups[0].innerHTML,/甲地/);
  const scene=Y.scene([{...ride,footprint:{...ride.footprint,model:'未知'}}],'2025'),privateCard=canvas(),publicCard=canvas();
  assert.equal(scene.stats.rides,1);
  assert.equal(scene.stats.minutes,85);
  scene.draw(privateCard,1,true);
  scene.draw(publicCard,1,false);
  assert.match(privateCard.text.join('|'),/2025\.12\.31/);
  assert.doesNotMatch(publicCard.text.join('|'),/2025\.12\.31|甲地|乙地|丙地|D9876/);
  assert.match(publicCard.text.join('|'),/车型未知/);
  console.log('PASS preview-only draw commands, GPS redaction, station opt-in, withdrawal and stale history');
}
function checkBundled(){
  const env=vm.createContext({});
  env.window=env;
  const hashes=[];
  for(const name of ['gtfs10','national10','replaytracks11','replay11']){
    const script=source(name);
    if(name==='gtfs10'||name==='replaytracks11'){
      const sha=script.match(/Source ZIP SHA-256: ([a-f0-9]{64})/);
      assert.ok(sha,name+' source ZIP digest');
      hashes.push(sha[1]);
    }
    vm.runInContext(script,env,{filename:name+'.js'});
  }
  assert.equal(hashes[0],hashes[1],'different source archives');
  const [replay,feed]=vm.runInContext('[replay11,national10]',env);
  assert.ok(!feed.failed);
  const engine=replay.create(feed),shapes=env.REPLAY_ROUTES11;
  let segments=0,mapped=0;
  for(const [i,t] of feed.data.trips.entries())for(let j=3;j<t.length-3;j+=3){
    const shape=engine.path({i,t},j),ref=shapes.refs[i]?.[j/3-1];
    assert.equal(shape.mapped,!!(ref&&shapes.parts[Math.abs(ref)-1]?.length));
    assert.ok(Number.isFinite(shape.length)&&shape.points.every(Number.isFinite));
    if(shape.mapped)mapped++;
    segments++;
  }
  console.log('PASS bundled',feed.info.version,'trips',feed.data.trips.length,
    'segments',segments,'simplified shapes',mapped,'station diagrams',segments-mapped);
}
previewTest().then(()=>{if(process.argv.includes('--bundled'))checkBundled();})
  .catch(e=>{console.error(e);process.exitCode=1;});
