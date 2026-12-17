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

  const field11=k=>'#steward18 [name="'+k+'"]';
  const cmd=k=>'#steward18 [data-go="'+k+'"]';
  const rows=()=>ev('nativeRows.map(r=>[r.id,r.day,r.dep,r.lead])');
  const closeAll=()=>ev("for(const d of [...document.querySelectorAll('dialog[open]')].reverse())closeRailDialog(d);true");
  const open=async(id=41)=>{await ev('travel18.open('+id+');true');await delay(100);};
  const roll=async selector=>{await ev(dom(selector)+".scrollIntoView({block:'center',behavior:'instant'})");await delay(160);};
  const trips=[
    {id:41,train:'D881',day:'2026-12-19',from:'北京南',to:'南京南',connection:{id:91,order:0},card:{dep:'00:35',arr:'23:50',arrDay:'2026-12-19',carriage:'08',seat:'02F',gate:'A12'}},
    {id:42,train:'G882',day:'2026-12-20',from:'南京南',to:'上海虹桥',connection:{id:91,order:1},card:{dep:'00:25',arr:'02:10',arrDay:'2026-12-20'}},
    {id:43,train:'D881',day:'2026-12-21',from:'北京南',to:'南京南',card:{dep:'00:35',arr:'23:50',arrDay:'2026-12-21'}}
  ];
  await ev('window.approve=true; window.questions=[];window.confirm=s=>(questions.push(s),approve);true');
  assert.equal(await ev('persist('+JSON.stringify(trips)+')'),true);
  await open();
  assert.equal(await ev('!!$q('+JSON.stringify(field11('leaveOn'))+')'),true,'saved trip must offer a leave-time alarm');
  assert.equal(await ev(dom(field11('leaveOn'))+'.checked'),false);
  await field(field11('road'),'30');await field(field11('entry'),'40');
  await click(cmd('save'));
  assert.match(await text('#steward18'),/23:25/);
  await closeAll();
  assert.equal(await ev('record[0].go11.road'),30);
  console.log('PASS offline guest saves calculation without opting into notifications');
  const bridge=`window.nativeRows=[];window.allowed=false;window.asked=0;window.shared=[];
    window.RailAndroid={remindersAllowed:()=>allowed,requestReminderPermission:()=>asked++,
      reconcileDepartureReminders(s){nativeRows=JSON.parse(s);return JSON.stringify(Object.fromEntries(nativeRows.map(r=>[r.id,allowed?'approx':'blocked'])));},
      shareCard:s=>shared.push(s)};refreshReminderStatus();true`;
  await ev(bridge);
  await open();
  await click(field11('leaveOn'));await click(field11('linkOn'));await field(field11('ahead'),'15');
  await roll('#steward18 [data-hero]');await shot('steward');await roll(field11('linkOn'));await shot('transfer');
  await click(cmd('save'));
  assert.deepEqual(await rows(),[['d41','2026-12-19','00:35',70],['t41','2026-12-20','00:25',15]]);
  assert.equal(await ev('asked'),1);
  assert.equal(await ev(dom(cmd('save'))+'.disabled'),false,'same open panel must allow a second save');
  assert.match(await text('#steward18'),/未开启|被拦截/);
  await shot('blocked');
  await ev('allowed=true;refreshReminderStatus();true');
  assert.match(await text('#steward18'),/可能延迟/);
  await closeAll();await open(43);
  await field(field11('road'),'30');await field(field11('entry'),'40');await click(field11('leaveOn'));await click(cmd('save'));
  assert.deepEqual((await rows()).at(-1),['d43','2026-12-21','00:35',70]);
  assert.equal(await ev("JSON.stringify(backupPayload()).includes('go11')"),false);
  console.log('PASS blocked, grant and approximate delivery, same train on two days and private preferences excluded from v1');
  await closeAll();
  await call('Emulation.setTimezoneOverride',{timezoneId:'America/Los_Angeles'});
  await load();
  await ev('window.approve=true; window.questions=[];window.confirm=s=>(questions.push(s),approve);'+bridge);
  assert.deepEqual((await rows())[1],['t41','2026-12-20','00:25',15]);
  await open();assert.match(await text('#steward18'),/12-18 23:25/);
  await field(field11('road'),'45');await ev('approve=false');await click(cmd('save'));
  assert.equal((await rows())[0][3],70);
  assert.match(await ev('questions.at(-1)'),/23:25[\s\S]*23:10/);
  await ev('approve=true');await click(cmd('save'));assert.equal((await rows())[0][3],85);
  await closeAll();
  const change=(id,dep)=>ev('changeDaybook('+id+',{card:{...record.find(t=>t.id==='+id+').card,dep:"'+dep+'"}},false)');
  assert.equal(await change(42,'00:40'),true);
  assert.match(await ev('questions.at(-1)'),/00:10[\s\S]*00:25/);
  assert.deepEqual((await rows())[1],['t41','2026-12-20','00:40',15]);
  assert.equal(await change(41,'01:15'),true);
  assert.deepEqual((await rows())[0],['d41','2026-12-19','01:15',85]);
  await ev("openAlerts16(41);true");await delay(170);await shot('alerts');
  assert.match(await text('dialog[open]'),/出门/);
  console.log('PASS reload across timezone, cross-midnight arithmetic and declined or confirmed schedule edits');
  await closeAll();
  await ev("desk14.alerts();true");
  assert.match(await text('dialog[open]'),/换乘/,'legacy alert entry also lists linked transfer');
  await click('#alerts16 [data-command="1"]');
  assert.equal(await ev("$q('#steward18 [data-card]').value"),'41');
  await closeAll();
  await ev('allowed=true;openAlerts16(41);true');
  const leadSel='#alerts16 [aria-label="出发提醒提前时间"]';
  await ev("const a11sel="+dom(leadSel)+";a11sel.value='15';a11sel.dispatchEvent(new Event('change'));approve=false;a11sel.value='30';a11sel.dispatchEvent(new Event('change'));true");
  assert.equal(await ev(dom(leadSel)+'.value'),'15');
  await ev("approve=true;a11sel.value='0';a11sel.dispatchEvent(new Event('change'));true");
  await closeAll();
  console.log('PASS shared reminder center and rejected fixed-lead change retain the actual selection');
  await ev('travel18.meet(41);true');await delay(120);
  assert.match(await text('#meet18 [data-preview]'),/南京南/);
  assert.doesNotMatch(await text('#meet18 [data-preview]'),/02F|A12|08车|北京南/);
  assert.equal(await ev('shared.length'),0);
  await shot('pickup');
  await ev("approve=false");await click('#meet18 [data-go=send]');assert.equal(await ev('shared.length'),0);
  await ev("approve=true");await click('#meet18 [data-go=send]');
  assert.equal(await ev('shared[0]'),await ev("$q('#meet18 [data-preview]').textContent"));
  for(const bad of ['座位02F','订单号123456','31.1234,121.9876','身份证123456789012345678']){
    await field('#meet18 [name=place]',bad);await click('#meet18 [data-go=send]');
    assert.equal(await ev('shared.length'),1);
  }
  await field('#meet18 [name=place]','到达大厅服务台');
  await change(41,'01:30');await click('#meet18 [data-go=send]');assert.equal(await ev('shared.length'),1);
  await closeAll();
  console.log('PASS pickup preview, explicit confirmation, sensitive text and stale state never shared');
  await open();await click(cmd('care'));await delay(120);
  await click('.careChecks input[data-check="0"]');
  assert.match(await ev('careSummary09(record[0])'),/4 项/);
  assert.match(await ev('careSummary09(record[2])'),/5 项/);
  await closeAll();await open();await roll(cmd('sale'));await shot('booking');
  await click(cmd('sale'));assert.ok(await ev('!!document.querySelector("#sale13[open]")'));
  await field('#sale13 [name=date]','2026-12-18');await field('#sale13 [name=time]','09:05');
  await field('#sale13 [name=lead]','15');await click('#sale13 [name=confirmed]');await shot('sale');
  await click('#sale13 .primary');
  assert.equal(await ev("trips13.saleRow(record[0])?.dep"),'09:05');
  await closeAll();await open();await click(cmd('manageWait'));
  await click('#purchase14 [data-what=new]');
  assert.equal(await ev("$q('#waitForm14 [name=owner]').value"),'41');
  await field('#waitForm14 [name=end]','2026-12-19');await field('#waitForm14 [name=time]','00:03');
  await field('#waitForm14 [name=decision]','另查可用车次');await field('#waitForm14 [name=lead]','15');
  await click('#waitForm14 .primary');
  assert.ok(await ev("purchase14.forTrip(record[0]).waits.length===1"));
  assert.equal(await ev("stewardA11.when(purchase14.alerts()[0])"),'2026-12-18 23:48');
  await closeAll();await open();await roll(cmd('sale'));await shot('booked');
  assert.match(await text('#steward18'),/另查可用车次/);
  assert.equal(await ev("purchase14.forTrip(record[2]).waits.length"),0);
  await closeAll();
  console.log('PASS linked checklist, sale and waiting tools on the selected saved trip');
  await ev('window.prior=JSON.stringify(record);window.storeOriginal=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==="tc-trips")throw Error("storage");storeOriginal.call(this,k,v)};true');
  assert.equal(await change(41,'01:45'),false);
  assert.equal(await ev('JSON.stringify(record)===prior'),true);
  assert.equal((await rows()).find(r=>r[0]==='d41')[2],'01:30');
  await ev('Storage.prototype.setItem=storeOriginal;true');
  await ev('trips13.change(42,{value:"4"});true');
  assert.match(await ev('questions.at(-1)'),/换乘/);
  assert.deepEqual((await rows()).filter(r=>!/^p|^w/.test(r[0])).map(r=>r[0]),['d41','d43']);
  await ev('trips13.change(42,{value:"0"});true');
  assert.equal((await rows()).some(r=>r[0]==='t41'),false);
  await ev('trips13.change(41,{value:"4"});true');
  assert.match(await ev('questions.at(-1)'),/起售/);
  assert.match(await ev('questions.at(-1)'),/候补截止/);
  assert.deepEqual((await rows()).map(r=>r[0]),['d43']);
  await ev("openAlerts16(43);true");await delay(170);await shot('cancelled');await closeAll();
  await ev('trips13.change(41,{value:"0"});true');
  assert.deepEqual((await rows()).map(r=>r[0]),['d43']);
  console.log('PASS failed writes preserve alarms, cancellation disarms both sides and reopening does not resurrect');
  assert.equal(await ev(`(()=>{const t=record.find(t=>t.id===43),newTicket=replacementRecord(t,{manual:true,day:'2026-12-22',train:'G203',from:'北京南',to:'南京南',dep:'13:00',arr:'17:00',arrDay:'2026-12-22'});return persist(record.map(v=>v.id===43?newTicket:v))})()`),true);
  assert.deepEqual(await rows(),[]);
  await open(43);await field(field11('road'),'30');await field(field11('entry'),'40');await click(field11('leaveOn'));await click(cmd('save'));await closeAll();
  assert.equal((await rows())[0][1],'2026-12-22');
  await ev('removeTrip(43);true');assert.deepEqual(await rows(),[]);
  console.log('PASS rebook removes old alarm, explicit re-arm and removal drop only selected ticket');
  await size(320,680);await open(41);await shot('compact');
  assert.ok(await ev("$q('#steward18').scrollWidth <= $q('#steward18').clientWidth+1"));
  await closeAll();
  // No door-to-station estimate is required to manage the next train.
  await open();await click(field11('linkOn'));await click(cmd('save'));
  assert.deepEqual((await rows()).map(r=>r[0]),['t41'],'only the next-train alarm is requested');
  assert.deepEqual(await ev(`(()=>{
    const local=backupLocalState();local.raw.states='{}';
    const plan=planBackupMerge(local,{favorites:[],trips:local.trips.map(t=>({...backupTrip(t),rideState:4}))});
    return [plan.conflicts,plan.restored[4]];
  })()`),[2,0],'a merged backup cannot cancel either side of an armed transfer');
  await click(field11('linkOn'));await click(cmd('save'));assert.deepEqual(await rows(),[]);
  await closeAll();
  const a=trips[0],b=trips[1],c={...trips[2],connection:{id:91,order:2}};
  assert.equal(await ev('stewardA11.connection('+JSON.stringify(a)+','+JSON.stringify({...b,train:a.train})+',15).row??null'),null);
  assert.equal(await ev('stewardA11.connection('+JSON.stringify(a)+','+JSON.stringify({...b,day:a.day})+',15).row??null'),null);
  assert.equal(await ev('stewardA11.following('+JSON.stringify(a)+','+JSON.stringify([a,c])+')??null'),null);
  await ev('trips13.change(41,{value:"4"});true');await open(41);
  assert.equal(await ev("!!document.querySelector('#steward18[open]')"),false,'a cancelled selection must not silently open another ticket');
  await ev('trips13.change(41,{value:"0"});true');
  console.log('PASS independent transfer switch, conflicting or same-seat journeys, missing adjacent card, no cancelled-card fallback');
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
