// Node 22+, local Chromium. Pass an optional directory for screenshots.
// No real Android bridge, GTFS endpoint, production profile or credentials are used.
'use strict';
const {spawn}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const chrome=process.env.CHROME_BIN||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'chromium');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'tiecheng-b01-'));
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

  const entry='[data-cloud-b01]';
  const dialog='#cloudB01';
  const toggle=dialog+' [data-enable]';
  const retry=dialog+' [data-retry]';
  assert.equal(await ev("typeof cloudB01"),'object','optional cloud module not present');
  await ev("go('trips')");
  await click(entry);
  assert.match(await text(dialog),/未配置/);
  assert.equal(await ev(dom(toggle)+'.disabled'),true);
  await ev('backToHome();go("plan");true');
  await ev(`trip={from:'北京南',to:'上海虹桥',day:'2026-12-19',train:'',deadline:''};
    needsParse=false;invalidateDraft();confirmTrip();true`);
  await waitFor("!!$q('#serviceCompare .railCoverage')");
  assert.match(await text('#serviceCompare'),/G[0-9]+/);
  await ev("go('atlas');true");await waitFor("!!$q('main canvas')&&!!mapUI");
  assert.equal(await ev("$q('main canvas').width>0"),true);
  await ev("go('trips');true");
  assert.equal(await ev("persist([{id:761,day:'2026-12-19',train:'G1',from:'北京南',to:'上海虹桥',card:{seat:'08A'}}])"),true);
  await ev("go('trips');true");
  assert.match(await text('main'),/北京南/);
  console.log('PASS offline first launch, local timetable, map canvas and saved journey without account or server');

  const open=async()=>{await ev("go('trips');true");await click(entry);};
  await ev(`window.calls=[];window.abortCount=0;window.mode='release';
    window.RailAndroid={cloudModeB01:()=>mode,cloudProbeB01:(...args)=>calls.push(args),cloudStopB01:()=>abortCount++};
    window.fakeCloudReplyB01=(index,status=200,override={})=>{
     const id=calls[index][0];
     const payload={api_version:'v1',request_id:id,time:'2026-12-17T02:00:00Z',
      data:{capabilities:{account:false,sync:false,ai:false,entitlements:false,orders:false}},...override};
     cloudB01.receive(id,status,JSON.stringify(payload));};true`);
  await open();assert.match(await text(dialog),/发布版/);
  assert.equal(await ev(dom(toggle)+'.disabled&&calls.length===0'),true);
  await ev("backToHome();mode='local';true");
  await open();assert.equal(await ev('calls.length'),0);
  assert.equal(await ev(dom(toggle)+'.checked'),false);
  await click(toggle);assert.equal(await ev("calls.length"),1);
  assert.equal(await ev("calls[0].length"),1);
  assert.match(await ev('calls[0][0]'),/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
  console.log('PASS release and default-off development modes, random request ID only');
  await ev('window.fakeCloudReplyB01(0,503);true');
  assert.match(await text(dialog),/未就绪/);
  await shot('unready');
  await click(retry);
  await ev("window.fakeCloudReplyB01(0);true");
  assert.match(await text(dialog),/检查中/);
  await ev("window.fakeCloudReplyB01(1);true");
  assert.equal(await ev("$all('#cloudB01 [data-feature]').length"),5);
  assert.equal(await ev("$all('#cloudB01 [data-feature]').every(el=>el.innerText.includes('未开放'))"),true);
  assert.equal(await ev("$q('#cloudB01').scrollWidth<=$q('#cloudB01').clientWidth+1"),true);
  await shot('connected');
  console.log('PASS unavailable database, explicit retry, late result ignored, all five features off');
  await click(retry);await ev("window.fakeCloudReplyB01(2,200,{request_id:'mismatch'});true");
  assert.match(await text(dialog),/无效/);
  await click(retry);await ev("window.fakeCloudReplyB01(3,200,{data:{capabilities:{account:true}}});true");
  assert.match(await text(dialog),/无效/);
  await click(retry);await ev("window.fakeCloudReplyB01(4,200,{api_version:'v2'});true");
  assert.match(await text(dialog),/无效/);
  assert.equal(await ev("$all('#cloudB01 [data-feature]').length"),0);
  console.log('PASS invalid identity, unsupported capability payload and future version fail closed');
  await click(retry);await click(toggle);await ev("window.fakeCloudReplyB01(5);true");
  assert.match(await text(dialog),/已关闭/);
  assert.equal(await ev("abortCount>0"),true);
  await click(toggle);
  await waitFor("$q('#cloudB01').innerText.includes('超时')");
  await ev('window.fakeCloudReplyB01(6);true');assert.match(await text(dialog),/超时/);
  await click(retry);
  await ev("backToHome();go('plan');true");await delay(150);
  assert.equal(await ev("!!$q('.homeScreen')"),true);
  await ev("window.fakeCloudReplyB01(7);true");
  await open();
  assert.equal(await ev(dom(toggle)+'.checked'),false);
  assert.equal(await ev("calls.length"),8);
  await ev("backToHome();true");
  console.log('PASS cancellation, timeout, back and local navigation during a pending request');

  await call('Page.addScriptToEvaluateOnNewDocument',{source:"window.probeCount=0;window.RailAndroid={cloudModeB01:()=> 'local', cloudProbeB01:()=>{probeCount++}};"});
  await call('Page.reload');
  await waitFor("typeof probeCount==='number'&&!!$q('.homeScreen')");
  await delay(500);
  assert.equal(await ev("probeCount"),0);
  assert.equal(await ev("record.length===1&&record[0].card.seat==='08A'"),true);
  console.log('PASS configured offline relaunch sends no cloud request and preserves private trip data');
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
  if(path.dirname(profile)===path.resolve(os.tmpdir())&&path.basename(profile).startsWith('tiecheng-b01-')){
    fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:250});
  }
});
