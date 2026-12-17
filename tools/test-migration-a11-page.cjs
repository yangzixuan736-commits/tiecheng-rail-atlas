// Node 22+, local Chromium. Pass an optional directory for screenshots.
// No real Android bridge, GTFS endpoint, production profile or credentials are used.
'use strict';
const {spawn}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const chrome=process.env.CHROME_BIN||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'chromium');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'tiecheng-steward-'));
const output=process.argv[2]&&path.resolve(process.argv[2]);
const url=pathToFileURL(path.join(__dirname,'../app/src/main/assets/index.html')).href;
const browser=spawn(chrome,['--headless=new','--no-first-run','--disable-background-networking','--disable-extensions',
  '--disable-sync','--no-default-browser-check','--disable-gpu','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],
  {windowsHide:true,stdio:'ignore'});
const delay=n=>new Promise(resolve=>setTimeout(resolve,n));
const closed=new Promise(resolve=>browser.on('close',resolve));
let socket,spawnError;
browser.on('error',e=>{spawnError=e;});
async function test(){
  let port;
  for(let i=0;i<90&&!port;i++){
    if(spawnError)throw spawnError;
    await delay(150);
    try{port=Number(fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0]);}catch{}
  }
  assert.ok(port,'Chromium did not create an isolated debugging endpoint');
  const tabs=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  socket=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  const waiting=new Map(),errors=[];
  let id=0;
  socket.onmessage=e=>{
    const data=JSON.parse(e.data);
    if(data.method==='Runtime.exceptionThrown')errors.push(data.params.exceptionDetails.exception?.description||data.params.exceptionDetails.text);
    if(waiting.has(data.id)){waiting.get(data.id)(data);waiting.delete(data.id);}
  };
  async function call(method,params={}){
    const seq=++id;
    const reply=await new Promise(resolve=>{
      waiting.set(seq,resolve);
      socket.send(JSON.stringify({method,params,id:seq}));
    });
    if(reply.error)throw Error(method+' '+reply.error.message);
    return reply.result;
  }
  async function ev(expression){
    const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
    return r.result.value;
  }
  async function waitFor(expression){
    for(let i=0;i<100;i++){
      if(await ev(expression))return;
      await delay(80);
    }
    throw Error('Timed out: '+expression+' '+errors.join('\n'));
  }
  const shots=[];
  const size=async(width=360,height=780)=>{
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
    await delay(85);
  };
  const network=offline=>call('Network.emulateNetworkConditions',{offline,latency:0,downloadThroughput:0,uploadThroughput:0});
  await call('Runtime.enable');await call('Page.enable');await call('Network.enable');
  await call('Network.setBlockedURLs',{urls:['http://*','https://*']});
  await network(true);await size();
  await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await call('Page.addScriptToEvaluateOnNewDocument',{source:"window.clock08=Date.parse('2026-12-17T10:00:00+08:00');Date.now=()=>window.clock08;window.$q=s=>document.querySelector(s);window.$all=s=>[...document.querySelectorAll(s)]"});
  const load=async()=>{
    await call('Page.navigate',{url});
    await waitFor("location.href==="+JSON.stringify(url)+"&&document.readyState==='complete'&&!!document.querySelector('.homeScreen')");
    await ev('refresh10.ready.then(()=>true)');
    await delay(140);
  };
  const dom=s=>'$q('+JSON.stringify(s)+')';
  const text=s=>ev(dom(s)+'.innerText');
  const click=async s=>{
    await ev("(()=>{const b="+dom(s)+";if(!b||!b.getClientRects().length||b.disabled)throw Error('Unavailable: '+ "+JSON.stringify(s)+");b.focus({preventScroll:true});b.click()})()");
    await delay(85);
  };
  const field=async(s,value)=>ev("(()=>{const el="+dom(s)+";el.focus();el.value="+JSON.stringify(value)+";el.dispatchEvent(new Event('input',{bubbles:true}))})()");
  async function shot(name){
    if(!output)return;
    await delay(300);
    const {data}=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    fs.mkdirSync(output,{recursive:true});shots.push(name);
    fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(data,'base64'));
  }
  await load();

  await size(360,780);
  await ev(`window.confirm=()=>true;window.RailAndroid={
    exportBackup:t=>window.locked=t,remindersAllowed:()=>true,
    reconcileDepartureReminders:s=>(window.alarms=JSON.parse(s),'{}')
  };
  window.snap=()=>['tc-trips','tc-favorites-v1','tc-state13','tc-buy14','tc-import-journal-v1'].map(k=>localStorage.getItem(k));
  window.wipe=()=>{for(const k of Object.values(backupKeys))localStorage.removeItem(k);
    localStorage.removeItem('tc-buy14');record=[];favoriteRoutes=[];rememberRailWrite('trips',[]);rememberRailWrite('favorites',[]);};
  window.tr=[
   {id:41,train:'D881',day:'2026-12-19',from:'北京南',to:'南京南',connection:{id:91,order:0},card:{dep:'00:35',arr:'23:50',arrDay:'2026-12-19'},reminderLead:30,arrivalLead:'15'},
   {id:42,train:'G882',day:'2026-12-20',from:'南京南',to:'上海虹桥',connection:{id:91,order:1},card:{dep:'00:25',arr:'02:10',arrDay:'2026-12-20'}},
   {id:43,train:'D881',day:'2026-12-21',from:'北京南',to:'南京南',card:{dep:'00:35',arr:'23:50',arrDay:'2026-12-21'}}];
  tr[0].go11={key:stewardA11.identity(tr[0]),road:30,entry:20,bag:10,leave:true,link:stewardA11.identity(tr[1]),ahead:15};
  if(!persist(tr))throw Error('persist');
  window.times=t=>JSON.stringify([t.card.dep,t.card.arr,t.card.arrDay]);
  window.check={source:'app',at:Date.now()-55000};
  localStorage.setItem('tc-state13',JSON.stringify({
    41:{key:rideKey14(tr[0]),state:0,sale:{day:'2026-12-18',dep:'10:30',lead:5,times:times(tr[0]),check}},
    43:{key:rideKey14(tr[2]),state:1}
  }));
  window.w={id:7,day:tr[0].day,train:'D881',from:'北京南',to:'南京南',...tr[0].card,end:'2026-12-18',time:'21:30',lead:15,state:0,
   owner:41,ownerKey:JSON.stringify([rideKey14(tr[0]),times(tr[0])]),backup:rideKey14(tr[2]),backupTimes:times(tr[2]),decision:'保留备用票',check};
  localStorage.setItem('tc-buy14',JSON.stringify([w]));localStorage.setItem('private-example','DO-NOT-COPY');
  go('trips');true`);
  assert.equal(await ev("!!$q('[data-a11-export]')"),true,'missing encrypted reminder backup entry');
  await ev("$q('[data-a11-export]').scrollIntoView({block:'center'});true");
  await shot('backup');
  await click('[data-a11-export]');
  const pass='offline-demo-'+Date.now();
  await field('#secret16 [name=pw]',pass);await field('#secret16 [name=again]',pass);
  await click('#secret16 .primary');await waitFor('!!window.locked');
  assert.equal(await ev("JSON.parse(locked).format==='tc-locked-16'&&!locked.includes('D881')"),true);
  await ev("shield16.unseal(JSON.parse(locked),"+JSON.stringify(pass)+").then(t=>{window.doc=JSON.parse(t);return true})");
  assert.deepEqual(await ev("[doc.version,doc.waits.length,doc.settings.length,JSON.stringify(doc).includes('DO-NOT-COPY'),JSON.stringify(doc).includes('ownerKey')]"),[2,1,3,false,false]);
  assert.equal(await ev('shield16.unseal(JSON.parse(locked),"invalid-pass").then(()=>false,()=>true)'),true);
  assert.equal(await ev("backupPayload().version===1&&!JSON.stringify(backupPayload()).includes('go11')&&readBackupDocument(JSON.stringify(tr)).trips.length===3"),true);
  console.log('PASS v2 encrypted allowlist, incorrect password, v1 and legacy arrays');
  const preview=async()=>{await ev('receiveBackupFile(JSON.stringify(doc));true');await waitFor("!!$q('#backupPreview[open]')");};
  const yes='#backupPreview [data-confirm]',no='#backupPreview [data-cancel]';
  const pick='#backupPreview [data-resume]';
  await ev('wipe();window.empty=snap();receiveBackupFile(locked);true');
  await field('#secret16 [name=pw]',pass);await click('#secret16 .primary');
  await waitFor("!!$q('#backupPreview[open]')");
  assert.deepEqual(await ev("[$all('[data-resume]').length,$all('[data-resume]:checked').length,$q('#backupPreview').scrollWidth<=$q('#backupPreview').clientWidth+1]"),[6,0,true]);
  await shot('restore');
  await ev("$q('#backupPreview [data-confirm]').scrollIntoView({block:'end'});true");
  await shot('choose');await click(no);
  assert.equal(await ev('JSON.stringify(empty)===JSON.stringify(snap())'),true);
  console.log('PASS encrypted preview shows six opt-in alerts, narrow screen, cancel untouched');
  await preview();await click(yes);
  assert.deepEqual(await ev("[record[0].go11.leave,record[0].go11.road,record[0].go11.link,!!record[0].reminderLead,!!record[0].arrivalLead,trips13.saleInfo(record[0]).lead,purchase14.alerts().length,purchase14.read()[0].decision,purchase14.linked(purchase14.read()[0]).id]"),[false,30,'',false,false,0,0,'保留备用票',43]);
  assert.equal(await ev("trips13.saleInfo(record[0]).check.at===check.at&&purchase14.read()[0].check.source==='app'&&purchase14.forTrip(record[0]).waits[0].stale===false"),true);
  console.log('PASS disabled default, retained parameters, manual checks, owner, purchased fallback and decision');
  await preview();assert.equal(await ev("$all('[data-resume]').length"),6);await click(pick);await click(yes);
  assert.equal(await ev("alarms.length"),1,'only one chosen alert');
  await preview();assert.equal(await ev("$all('[data-resume]').length"),5);
  await ev("$all('[data-resume]').forEach(b=>b.click());true");await click(yes);
  assert.deepEqual(await ev('alarms.map(r=>r.id).sort()'),['41','a41','d41','p41','t41','w7']);
  await ev('window.done=snap();true');await preview();assert.equal(await ev("$all('[data-resume]').length"),0);await click(yes);
  assert.equal(await ev('JSON.stringify(done)===JSON.stringify(snap())'),true);
  console.log('PASS selective reactivation, next-day transfer and repeat import idempotent');
  assert.equal(await ev(`(()=>{
    const incoming=readBackupDocument(JSON.stringify([{
     ...tr[0],footprint:{line:'other',model:'',from:tr[0].from,to:tr[0].to}
    }]));
    const p=planBackupMerge(backupLocalState(),incoming);
    return !p.trips[0].footprint&&p.conflicts>0;
  })()`),true,'footprint must not silently stop local alarms');
  assert.equal(await ev(`(()=>{
    const more=[tr[0],{...tr[2],connection:{id:91,order:1}},{...tr[1],connection:{id:91,order:2}}];
    const p=planBackupMerge(backupLocalState(),readBackupDocument(JSON.stringify(more)));
    return stewardA11.rows(p.trips).some(v=>v.id==='t41')&&p.conflicts>0;
  })()`),true,'no inserted leg between linked cards');
  assert.equal(await ev(`(()=>{
    const local=backupLocalState();delete local.trips[0].card.arr;
    delete local.trips[0].card.arrDay;
    const p=planBackupMerge(local,readBackupDocument(JSON.stringify([tr[0]])));
    return !p.trips[0].card.arr&&p.conflicts>0;
  })()`),true,'do not change a bound time');
  console.log('PASS local alerts protected against incoming footprints, inserted legs and changed clocks');
  assert.equal(await ev(`(()=>{
    const old=localStorage.getItem('tc-buy14');
    try{
     localStorage.setItem('tc-buy14',JSON.stringify([{...w,id:6,state:2,lead:0}]));
     const p=planBackupMerge(backupLocalState(),readBackupDocument(JSON.stringify(doc)));
     return p.extra.waits.length===2&&p.extra.waits[1].state===0&&p.extra.options.length===1;
    }finally{localStorage.setItem('tc-buy14',old);}
  })()`),true,'cancelled wait should not hide a later request');
  console.log('PASS new wait for same route retained after a cancelled order');
  assert.equal(await ev(`(()=>{
    const old=localStorage.getItem('tc-buy14');
    try{
     const modified=structuredClone(doc);
     modified.settings[0].arr='23:49';
     localStorage.removeItem('tc-buy14');
     const p=planBackupMerge(backupLocalState(),readBackupDocument(JSON.stringify(modified)));
     const r=p.extra.waits[0];
     return !r.owner&&!r.check&&!r.lead&&!p.extra.options.length&&p.extra.stats.kept>0;
    }finally{localStorage.setItem('tc-buy14',old);}
  })()`),true,'do not retarget a changed clock');
  assert.equal(await ev(`(()=>{
    for(const v of [tr,backupPayload()]){
      const before=JSON.stringify(snap());
      const p=planBackupMerge(backupLocalState(),readBackupDocument(JSON.stringify(v)));
      commitBackupMerge(p);
      if(JSON.stringify(snap())!==before)return false;
    }
    return true;
  })()`),true,'v1 import must keep all local alerts');
  console.log('PASS stale owner detached and legacy v1/array merges preserve local alarm settings');
  assert.equal(await ev(`(()=>{
   const updated=structuredClone(doc);
   updated.waits[0].state=1;updated.waits[0].lead=0;
   const p=planBackupMerge(backupLocalState(),readBackupDocument(JSON.stringify(updated)));
   return p.extra.waits.length===1&&p.extra.waits[0].state===0&&p.extra.waits[0].lead===15&&p.extra.stats.kept>0;
  })()`),true,'keep local result if same order different status');
  console.log('PASS same wait ID and route use local status on conflict');
  await ev(`wipe();if(!persist([{...tr[2],id:41,day:'2026-12-25',card:{...tr[2].card,arrDay:'2026-12-25'},reminderLead:60}]))throw Error('fixture');
    localStorage.setItem('tc-buy14',JSON.stringify([{...w,id:7,day:'2026-12-24',arrDay:'2026-12-24',owner:undefined,ownerKey:undefined,backup:'',backupTimes:'',decision:'暂不另购',lead:0}]));true`);
  await preview();await ev("$all('[data-resume]').forEach(b=>b.click());true");await click(yes);
  assert.equal(await ev(`(()=>{
    const a=record.find(t=>t.day===tr[0].day),b=purchase14.forTrip(a).waits[0];
    return record.length===4&&record[0].reminderLead===60&&a.id!==41&&b.id!==7&&!b.stale&&purchase14.linked(b).id===43&&purchase14.read()[0].decision==='暂不另购'&&stewardA11.rows(record).length===2;
  })()`),true);
  console.log('PASS remap colliding card and wait IDs without moving another day’s alerts');
  await ev('wipe();true');await preview();
  await ev("localStorage.setItem('tc-buy14','[]');true");await click(yes);
  assert.equal(await ev("!record.length&&localStorage.getItem('tc-buy14')==='[]'"),true);
  await click(no);console.log('PASS concurrent wait edit blocks stale confirmation');
  assert.equal(await ev(`(()=>{
    wipe();const prev=snap(),p=planBackupMerge(backupLocalState(),readBackupDocument(JSON.stringify(doc)));
    let failed=false;const old=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){if(k==='tc-buy14')throw Error('full');return old.call(this,k,v)};
    try{commitBackupMerge(p);}catch{failed=true;}finally{Storage.prototype.setItem=old;}
    return failed&&JSON.stringify(prev)===JSON.stringify(snap());
  })()`),true);
  assert.equal(await ev(`(()=>{
    const prev=snap();localStorage.setItem(backupKeys.journal,JSON.stringify({version:1,trips:null,favorites:null,states:null,waits:null}));
    localStorage.setItem('tc-buy14','[]');localStorage.setItem('tc-trips','[]');recoverBackupStorage();
    return JSON.stringify(prev)===JSON.stringify(snap());})()`),true);
  console.log('PASS write failure rollback and interrupted journal recovery');
  assert.equal(await ev(`[d=>d.waits[0].owner=999,d=>d.settings[0].go.ahead=-1,d=>d.waits[0].lead=1,d=>d.waits[0].check.source='other',
    d=>d.waits.push(d.waits[0]),d=>d.settings[0].sale.check.at=-20,d=>d.waits[0].ownerKey='raw',d=>d.trips[0].token='extra'].every(fn=>{
      const bad=structuredClone(doc);fn(bad);try{readBackupDocument(JSON.stringify(bad));return false;}catch{return true;}
    })`),true);
  console.log('PASS invalid bindings, lead, provenance, duplicates and non-allowlisted fields rejected');
  await ev("window.clock08+=7*86400000;true");await preview();
  assert.equal(await ev("$all('[data-resume]').length"),0);await click(no);
  console.log('PASS expired reminders never offered');

  assert.deepEqual(errors,[]);
  console.log('PASS mobile viewport, no uncaught page errors');
}
const timeout=setTimeout(()=>{browser.kill();throw Error('Browser test timed out');},180000);
test().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{
  clearTimeout(timeout);
  if(socket?.readyState===1)socket.send(JSON.stringify({id:0,method:'Browser.close'}));
  await Promise.race([closed,delay(1200)]);
  if(browser.exitCode===null)browser.kill();
  socket?.close();
  await closed;
  // Remove only the newly allocated, disposable test profile.
  if(path.dirname(profile)===path.resolve(os.tmpdir())&&path.basename(profile).startsWith('tiecheng-steward-')){
    fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:250});
  }
});
