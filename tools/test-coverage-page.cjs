// Optional end-to-end checks. Node 22+ and a local Chromium binary, no test account.
'use strict';
const {spawn}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const chrome=process.env.CHROME_BIN||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'chromium');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'tiecheng-coverage-'));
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
  async function shot(name,selector){
    if(!output)return;
    if(selector)await ev("document.querySelector("+JSON.stringify(selector)+").scrollIntoView({block:'start',behavior:'instant'})");
    await delay(400);
    const {data}=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    fs.mkdirSync(output,{recursive:true});
    fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(data,'base64'));
  }
  await call('Runtime.enable');await call('Page.enable');await call('Network.enable');
  await call('Network.setBlockedURLs',{urls:['http://*','https://*']});
  await call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  await call('Emulation.setDeviceMetricsOverride',{width:393,height:852,deviceScaleFactor:1,mobile:true});
  await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await call('Page.addScriptToEvaluateOnNewDocument',{source:"Date.now=()=>Date.parse('2026-12-17T05:00:00+08:00');window.$test=s=>document.querySelector(s)"});
  const load=async address=>{
    await call('Page.navigate',{url:address});
    await waitFor("location.href==="+JSON.stringify(address)+"&&document.readyState==='complete'&&!!document.querySelector('.departForm')");
    await ev('refresh10.ready.then(()=>true)');
    assert.equal(await ev('navigator.onLine'),false);
  };
  const home='#serviceCompare .railCoverage';
  const status=selector=>ev('$test('+JSON.stringify(selector)+')?.dataset.state');
  const close=async()=>{
    await ev('closeRailDialog([...document.querySelectorAll("dialog[open]")].at(-1))');
    await delay(160);
  };
  const query=async(from='北京南',to='上海虹桥',day='2026-12-28',train='')=>{
    await ev('trip='+JSON.stringify({from,to,day,train,deadline:''})+';needsParse=false;invalidateDraft();confirmTrip()');
    await waitFor("!!$test('#serviceCompare .railCoverage')");
    return status(home);
  };
  await load(url);
  assert.equal(await query('北京南','上海虹桥','2026-12-28','G1'),'sparse');
  assert.match(await ev("$test('#serviceCompare').innerText"),/G1\s/);
  assert.match(await ev("$test('#serviceCompare .railCoverage').innerText"),/2026-12-15[\s\S]*20 趟[\s\S]*2026-12-28/);
  await shot('01-sparse','#serviceCompare');
  await ev("$test('.fetch10').click()");
  assert.match(await ev("$test('.priceNote10').innerText"),/当前离线/);
  assert.equal(await status(home),'sparse');
  console.log('PASS offline Beijing South to Shanghai Hongqiao, G1');
  assert.equal(await ev("JSON.parse(kimiServicePrompt(trip).prompt.split('\\n').at(-1)).length"),1);
  assert.match(await ev("kimiServicePrompt(trip).prompt"),/资料较少/);
  await ev('light18.audit()');
  const cell='.radar18 [data-r="0"][data-j="0"]';
  assert.equal(await status(cell),'sparse');
  assert.equal(await ev('$test('+JSON.stringify(cell)+').innerText'),'20*');
  await shot('02-radar');
  await ev('$test('+JSON.stringify(cell)+').click()');
  const planner='.pfBody .railCoverage';
  await waitFor("!!$test('.pfBody [data-result]')");
  assert.equal(await status(planner),'sparse');
  assert.equal(await ev("$test('.pfBody').innerText.includes('G1')"),true);
  await ev("$test('dialog[open] .pfFields input[name=deadline]').value='00:01';$test('.pfFields').closest('form').requestSubmit()");
  await waitFor("!!$test('[data-clear-coverage]')");
  assert.equal(await status(planner),'filtered');
  await shot('03-filtered',planner);
  await ev("$test('[data-clear-coverage]').click()");
  await waitFor("!!$test('.pfBody [data-result]')");
  assert.equal(await status(planner),'sparse');
  await close();await close();
  await ev('nova17.coverage()');
  assert.equal(await status('[data-day17="2026-12-28"]'),'sparse');
  await shot('04-interval');
  await ev("$test('.audit17 .grid08 button').click()");
  assert.equal(await status(cell),'sparse');
  await close();
  await close();
  console.log('PASS radar, interval view, planner and filter reset');
  assert.equal(await query('上海虹桥','拉萨'),'empty');
  await shot('05-empty','#serviceCompare');
  await ev('askAI()');
  assert.match(await ev("$test('#aiReply').innerText"),/未调用 Kimi[\s\S]*未收录直达/);
  await shot('06-local-ai','#aiReply');
  assert.equal(await query('测试无此站','上海虹桥'),'station');
  await shot('07-station','#serviceCompare');
  await ev("$test('#serviceCompare .coverageActions button').click()");
  assert.equal(await ev("document.activeElement.id"),'from');
  assert.equal(await query('北京南','上海虹桥','2027-03-12'),'outside');
  await shot('08-outside','#serviceCompare');
  await ev("$test('#serviceCompare .coverageActions button:nth-child(2)').click()");
  assert.ok(await ev("!!$test('dialog[open] .su11')"));
  await close();
  assert.equal(await query('北京南','上海虹桥','2026-12-19'),'ok');
  await shot('09-normal','#serviceCompare');
  await ev("editTrip('deadline','00:01');confirmTrip();$test('input[data-control=onTime]').click()");
  assert.match(await ev("$test('.cmpEmpty').innerText"),/筛选后为空/);
  await ev("askAI()");
  assert.match(await ev("$test('#aiReply').innerText"),/未调用 Kimi[\s\S]*筛选后为空/);
  await ev("$test('.cmpEmpty button').click()");
  assert.equal(await ev("!!$test('.cmpEmpty')"),false);
  console.log('PASS missing station, outside, no matches, local AI and confirmed comparison');
  assert.equal(await query('哈尔滨','北京','2026-12-18'),'filtered');
  await shot('14-types','#serviceCompare');
  await ev("$test('#serviceCompare .coverageActions button').click()");
  await waitFor("!!$test('.pfBody [data-result]')");
  assert.equal(await status(planner),'ok');
  await close();
  await query('明光','杭州','2026-12-18','D11');
  assert.match(await ev("$test('.plan10').innerText"),/D11\s+12-17 始发\s+12-18 05:52 上车/);
  await shot('13-overnight','.plan10');
  await query('北京南','杭州','2026-12-17','D11');
  assert.match(await ev("$test('.plan10').innerText"),/D11[^\n]*12-18 11:20 到达/);
  console.log('PASS D11 origin, next-day boarding and arrival');
  const round='[data-result18] .railCoverage';
  await ev("planner18.plan('',{from:'北京南',to:'上海虹桥',day:'2026-12-28',back:'2026-12-29',start:'23:59',home:'23:59'});$test('dialog[open] form').requestSubmit()");
  assert.equal(await status(round),'filtered');
  await shot('10-round-filtered',round);
  await ev("$test('[data-x18=relax]').click()");
  assert.equal(await status(round),'sparse');
  assert.ok(await ev("!!$test('[data-pick18]')"));
  await shot('11-round-results',round);
  await ev("window.reason12=()=>new Promise(resolve=>window.finishChoice=resolve);key='local-test';$test('[data-x18=kimi]').click();key='';window.dispatchEvent(new Event('schedule11change'));finishChoice({index:0})");
  assert.equal(await ev("!!$test('.w18chosen')"),false);
  await ev("$test('dialog[open] [name=back]').value='2027-03-12';$test('dialog[open] [name=day]').value='2027-03-05';$test('dialog[open] form').requestSubmit()");
  assert.equal(await status(round),'outside');
  await close();
  await ev("planner18.plan('',{from:'南京',to:'上海站',day:'2026-12-19',back:'2026-12-20',start:'06:00',home:'09:00'});$test('dialog[open] form').requestSubmit()");
  assert.match(await ev("$test('[data-result18] .railCoverage').innerText"),/同城范围直达/);
  await ev("$test('[data-x18=out]').click()");
  await waitFor("!!$test('.pfBody .railCoverage')");
  assert.equal(await ev("$test('dialog[open] .pfFields').closest('form').elements.lockTo.checked"),true);
  await close();await close();
  await ev("planner18.plan('',{from:'南京',to:'',day:'2026-12-19',back:'2026-12-20',start:'06:00',home:'09:00'});$test('dialog[open] form').requestSubmit()");
  assert.match(await ev("$test('[data-result18] .railCoverage').innerText"),/未指定站对/);
  await close();
  await ev("weekend12.open();const wf=$test('dialog[open] .wk12 form');wf.elements.city.value='南京';wf.elements.day.value='2026-12-19';wf.elements.back.value='2026-12-20';wf.requestSubmit()");
  assert.match(await ev("$test('.wk12 .out12').innerText"),/去程上车日 2026-12-19[\s\S]*返程上车日 2026-12-20/);
  await close();
  console.log('PASS round trip, mixed city/station scope, no destination, time reset, two dates and late AI');
  await query('北京南','上海虹桥','2026-12-28','G1');
  // Remove matching trains only from the isolated browser's IndexedDB copy.
  // The real install/restore path must invalidate the view, even on the same version.
  assert.equal(await ev('persist([{...trip,id:Date.now(),card:{dep:"06:30",arr:"11:24"}}])'),true);
  const saved=await ev('localStorage.getItem(backupKeys.trips)');
  await ev(`new Promise((resolve,reject)=>{
    const r=indexedDB.open('rail-schedule-10',1);
    r.onerror=()=>reject(r.error);
    r.onsuccess=()=>{
      const omit=new Set(nova17.segments(trip).map(s=>s.train));
      const data={...GTFS10,trips:GTFS10.trips.filter(t=>!omit.has(t))};
      const tx=r.result.transaction('schedule','readwrite');
      tx.oncomplete=()=>{r.result.close();resolve(true);};
      tx.onerror=()=>reject(tx.error);
      tx.objectStore('schedule').put(data,1);
    };
  })`);
  await load(url+'?restored');
  assert.equal(await ev('refresh10.external'),true);
  assert.equal(await query('北京南','上海虹桥','2026-12-28','G1'),'empty');
  await ev('light18.audit();pendingRevision=draftRevision;busy=true;reply="";');
  assert.equal(await status(cell),'empty');
  assert.equal(await ev("refresh10.update('reset')"),'已恢复内置时刻');
  await ev('receiveAI(JSON.stringify({code:"G1",reason:"short"}))');
  assert.equal(await ev("reply===''&&!busy"),true);
  assert.equal(await status(cell),'sparse');
  assert.equal(await status(home),'sparse');
  assert.equal(await ev('localStorage.getItem(backupKeys.trips)'),saved);
  assert.equal(await ev('JSON.stringify(record)'),saved);
  await close();
  console.log('PASS IndexedDB restoration, unchanged saved trip, stale AI and in-place refresh');
  await call('Network.setCacheDisabled',{cacheDisabled:true});
  await call('Network.setBlockedURLs',{urls:['http://*','https://*','*gtfs10.js*']});
  await load(url+'?missing');
  assert.equal(await query(),'error');
  await shot('12-load-failure','#serviceCompare');
  await ev('openData12()');
  assert.equal(await status('.data12 .railCoverage'),'error');
  await close();
  assert.equal(await ev('localStorage.getItem(backupKeys.trips)'),saved);
  await call('Network.setBlockedURLs',{urls:['http://*','https://*']});
  await load(url+'?recovered');
  assert.equal(await query(),'sparse');
  assert.equal(await ev('localStorage.getItem(backupKeys.trips)'),saved);
  console.log('PASS blocked GTFS script, offline reload and recovery');
  assert.deepEqual(errors,[]);
  console.log('PASS mobile viewport, no uncaught page errors');
}
const timeout=setTimeout(()=>{browser.kill();throw Error('Browser test timed out');},90000);
test().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{
  clearTimeout(timeout);
  if(socket?.readyState===1)socket.send(JSON.stringify({id:0,method:'Browser.close'}));
  await Promise.race([closed,delay(1200)]);
  if(browser.exitCode===null)browser.kill();
  socket?.close();
  await closed;
  // Remove only the newly allocated, disposable test profile.
  if(path.dirname(profile)===path.resolve(os.tmpdir())&&path.basename(profile).startsWith('tiecheng-coverage-')){
    fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:250});
  }
});
