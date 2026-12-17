// Node 22+, local Chromium. Optional arguments: screenshot directory.
// No real Android bridge, GTFS endpoint, production profile or credentials are used.
'use strict';
const {spawn}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const chrome=process.env.CHROME_BIN||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'chromium');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'tiecheng-transfer-'));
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
    if(selector)await ev("document.querySelector("+JSON.stringify(selector)+").closest('dialog').scrollTop=0");
    if(name==='09-guide-small')await ev("$test('#steps17 .r17steps').scrollIntoView({block:'center',behavior:'instant'})");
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
  await call('Page.addScriptToEvaluateOnNewDocument',{source:"window.clock05=Date.parse('2026-12-17T10:00:00+08:00');Date.now=()=>window.clock05;window.$test=s=>document.querySelector(s)"});
  const load=async address=>{
    await call('Page.navigate',{url:address});
    await waitFor("location.href==="+JSON.stringify(address)+"&&document.readyState==='complete'&&!!document.querySelector('.departForm')");
    await ev('refresh10.ready.then(()=>true)');
    assert.equal(await ev('navigator.onLine'),false);
  };
  const day='2026-12-17',tomorrow='2026-12-18',dialog='#steps17',legacy='#transfer13';
  const dom=sel=>'$test('+JSON.stringify(sel)+')';
  const text=sel=>ev(dom(sel)+'?.innerText||""');
  const click=sel=>ev(dom(sel)+'.click()');
  const fill=async(root,values)=>{
    for(const [name,value] of Object.entries(values)){
      const node=dom(root+' [name='+name+']');
      await ev(node+'.value='+JSON.stringify(value)+';'+node+".dispatchEvent(new Event('input',{bubbles:true}))");
    }
  };
  const time=async(value,date=day)=>{
    await ev("window.clock05=Date.parse('"+date+'T'+value+":00+08:00');document.dispatchEvent(new Event('visibilitychange'))");
  };
  const close=async()=>{
    await ev("closeRailDialog([...document.querySelectorAll('dialog[open]')].at(-1))");
    await delay(90);
  };
  const hero=()=>text('#steps17 .t18hero'),room=()=>text('#steps17 [data-room]');
  const saved=()=>ev("localStorage.getItem(backupKeys.trips)");
  const trip=(cross=false,night=false,id=1)=>[
    {id,day,train:'G901',from:'北京南',to:cross?'上海':'南京南',deadline:'',
      card:{dep:'06:20',arr:night?'23:55':'10:13',arrDay:day},connection:{id:930+id,order:0,title:'模拟换乘'}},
    {id:id+1,day:night?tomorrow:day,train:'G902',from:cross?'上海虹桥':'南京南',to:cross?'南京南':'上海虹桥',deadline:'',
      card:{dep:night?'00:20':'10:45',arr:night?'04:00':'12:45',arrDay:night?tomorrow:day},connection:{id:930+id,order:1,title:'模拟换乘'}}
  ];
  const store=async rows=>{
    assert.equal(await ev('persist('+JSON.stringify(rows)+')'),true);
    return saved();
  };
  const pair=async(a=1,b=2)=>{await ev('travel18.transfer('+a+','+b+')');await delay(80);};
  const split=async(walk=15,gate='10:40')=>{
    await click(dialog+' [data-split]');
    await fill(dialog,{walk,gate});await click(dialog+' [data-act=save]');
  };
  const snap=async(name,root=dialog)=>{
    assert.ok(await ev(dom(root)+'.scrollWidth<='+dom(root)+'.clientWidth+1'),name+' overflow');
    await shot(name,root);
  };
  const failures=[];
  let seq=0;
  async function scenario(name,fn){
    await load(url+'?a05='+ ++seq);
    try{await fn();console.log('PASS',name);}
    catch(e){failures.push(name);console.error('FAIL',name,String(e.message).slice(0,390),e.stack?.split('\n').find(v=>v.includes('test-transfer-page')));}
  }

  await scenario('trial works without tickets and follows manual cumulative delay',async()=>{
    const original=await saved();
    await ev('travel18.transfer()');
    await click(dialog+' [data-go=example]');
    await time('14:55');
    for(const [late,expected] of [[0,12],[10,2],[12,0],[15,-3],[10,2],[0,12]]){
      await fill(dialog,{late});
      const out=await hero();
      assert.match(out,new RegExp('(^|\\s)'+expected+'\\s*分钟'));
      assert.match(out,/10:25/);
      if(late===12)assert.match(out,/已无余量/);
      if(late===15)assert.match(out,/不足/);
      if(late===10)await snap('01-example');
      if(late===12)await snap('10-zero');
      if(late===15)await snap('11-negative');
    }
    await fill(dialog,{arr:'23:55',depDay:tomorrow,dep:'00:20',gate:'00:15',walk:10,late:5});
    assert.match(await hero(),/5\s*分钟/);
    assert.match(await hero(),/12-18 00:00/);
    assert.match(await hero(),/12-18 00:05/);
    await snap('02-midnight');
    await fill(dialog,{arr:'23:45',dep:'00:03',gate:'23:58',walk:7,late:0});
    assert.match(await hero(),/12-17 23:58/);
    assert.match(await hero(),/6\s*分钟/);
    await fill(dialog,{depDay:day});
    assert.doesNotMatch(await hero(),/-?\d+\s*分钟/);
    assert.match(await hero(),/晚于|先后|日期/);
    await fill(dialog,{depDay:tomorrow,late:'1.5'});
    assert.doesNotMatch(await hero(),/6\s*分钟/);
    assert.equal(await saved(),original);
  });
  await scenario('two saved legs, preview, delay replacement, source and precise time on resume',async()=>{
    const original=await store(trip());
    await pair();await split();
    assert.equal(await room(),'12 分钟');
    for(const [delay18,n] of [[10,2],[12,0],[15,-3],[10,2]]){
      await fill(dialog,{delay18});
      assert.equal(await room(),n+' 分钟');
      if(n===0)assert.match(await hero(),/已无余量/);
      if(n<0)assert.match(await hero(),/不足/);
    }
    await click(dialog+' [data-go=revert]');
    await time('10:20');
    assert.equal(await room(),'5 分钟');
    assert.match(await hero(),/10:25/);
    assert.match(await hero(),/手填/);
    assert.equal(await text('#steps17 [data-counter]'),'00:25:00');
    await call('Emulation.setTimezoneOverride',{timezoneId:'America/Los_Angeles'});
    await time('10:25');assert.equal(await room(),'0 分钟');
    await time('10:27');assert.equal(await room(),'-2 分钟');
    await snap('03-shortfall');
    await call('Emulation.setTimezoneOverride',{timezoneId:'Asia/Shanghai'});
    await close();await pair();
    assert.equal(await room(),'-2 分钟');
    assert.equal(await saved(),original);
  });
  await scenario('unknown cross-station travel cannot produce a numeric margin',async()=>{
    const original=await store(trip(true,false,11));
    await pair(11,12);
    assert.doesNotMatch(await room(),/\d/);
    assert.match(await hero(),/跨站交通/);
    await snap('04-cross-station');
    assert.doesNotMatch(await ev("transferRisk08(transferSummary(record[0],record[1]))[1]"),/不足 \d+|余量 \d+/);
    await close();await ev('openTransfer13(11)');
    assert.doesNotMatch(await text(legacy+' .p13clock'),/还可承受|余量 \d+|差 \d+/);
    assert.equal(await ev(dom(legacy+' [name=lead]')+'.value'),'');
    await close();await pair(11,12);
    await split(40,'10:40');
    assert.equal(await room(),'-13 分钟');
    assert.equal(await saved(),original);
  });
  await scenario('unverified stop checking time stays blank in the measured-transfer page',async()=>{
    await store(trip(false,false,21));
    await ev('openTransfer13(21)');
    assert.equal(await ev(dom(legacy+' [name=lead]')+'.value'),'');
    assert.match(await text(legacy),/停检待核实|核实停检/);
    await fill(legacy,{reserve:20});
    await ev(dom(legacy+' [name=lead]')+".value='5';"+dom(legacy+' [name=lead]')+".dispatchEvent(new Event('change',{bubbles:true}))");
    assert.match(await text(legacy+' .p13clock'),/10:40/);
    await click(legacy+' [data-reserve17]');
    await close();await pair(21,22);
    assert.match(await hero(),/10:40/);assert.equal(await room(),'12 分钟');
    await click(dialog+' [data-act=reset]');
    await close();await ev('openTransfer13(21)');
    assert.equal(await ev(dom(legacy+' [name=lead]')+'.value'),'');
  });
  await scenario('shared walking state, corrected remaining time, reload, gate and undo',async()=>{
    const original=await store(trip(false,false,31));
    await pair(31,32);await split();
    await time('10:13');
    await click(dialog+' [data-guide]');await click(dialog+' [data-step="0"]');
    await click(dialog+' [data-large]');await time('10:20');
    assert.equal(await room(),'12 分钟');assert.match(await hero(),/剩余.*8 分/);
    await snap('05-walking');
    await close();await ev('openTransfer13(31)');
    assert.match(await text('.t14steps'),/✓\s*已下车/);
    assert.match(await text('.p13risk'),/12 分钟/);
    await click('.t14steps [data-mark="1"]');
    await close();await pair(31,32);
    assert.equal(await ev(dom('#steps17 [aria-current=step]')+'.dataset.step'),'2');
    await fill(dialog,{left18:10});await click(dialog+' [data-adjust]');
    assert.equal(await room(),'10 分钟');
    await close();
    await ev("sessionStorage.clear()");
    await load(url+'?reopened');await time('10:24');
    await pair(31,32);
    assert.equal(await room(),'10 分钟');assert.match(await hero(),/剩余.*6 分/);
    await time('10:31');
    assert.doesNotMatch(await room(),/\d+/);
    assert.match(await hero(),/剩余/);
    await click(dialog+' [data-guide]');
    await click(dialog+' [data-step="2"]');await click(dialog+' [data-step="3"]');
    await click(dialog+' [data-large]');await time('10:32');
    assert.equal(await room(),'8 分钟');assert.match(await hero(),/已到检票口/);
    await snap('06-at-gate');
    await time('10:40');assert.equal(await room(),'0 分钟');assert.match(await hero(),/已无余量|已到停检/);
    await time('10:41');assert.equal(await room(),'-1 分钟');assert.match(await hero(),/已过停检/);
    await click(dialog+' [data-guide]');await click(dialog+' [data-act=back]');
    assert.equal(await ev(dom('#steps17 [aria-current=step]')+'.dataset.step'),'3');
    await close();assert.equal(await saved(),original);
    const rows=trip(false,false,31);rows[1].card.dep='11:50';await store(rows);await pair(31,32);
    assert.equal(await ev(dom('#steps17 [aria-current=step]')+'.dataset.step'),'0');
    assert.equal(await ev(dom('#steps17 [name=gate]')+'.value'),'');
  });
  await scenario('saved overnight connection, prior-day stop, timezone and station continuity',async()=>{
    const original=await store(trip(false,true,41));
    await time('23:43');await pair(41,42);await split(10,'00:15');
    await fill(dialog,{delay18:5});
    assert.equal(await room(),'5 分钟');assert.match(await hero(),/12-18 00:05/);
    await call('Emulation.setTimezoneOverride',{timezoneId:'Pacific/Honolulu'});
    await time('00:03',tomorrow);
    assert.equal(await room(),'2 分钟');
    assert.equal(await text('#steps17 [data-counter]'),'00:17:00');
    await snap('07-midnight-live');
    await close();await pair(41,42);
    assert.equal(await room(),'2 分钟');
    await split(4,'23:58');assert.match(await hero(),/12-17 23:58/);
    assert.match(await hero(),/已过停检/);
    await snap('08-prior-day');
    assert.equal(await saved(),original);
    await close();await call('Emulation.setTimezoneOverride',{timezoneId:'Asia/Shanghai'});
    const rows=trip(false,false,51);rows[1].train='G901';await store(rows);await pair(51,52);
    assert.match(await text(dialog),/同车分段|换座/);
    assert.equal(await ev("!!$test('#steps17 [name=gate]')"),false);
  });
  await scenario('observations replace earlier delay and expire without changing either ticket',async()=>{
    const original=await store(trip(false,false,61));
    await pair(61,62);await split();
    await click(dialog+' [data-go=report]');
    for(const [delta,expected] of [[10,'2 分钟'],[12,'0 分钟'],[15,'-3 分钟'],[10,'2 分钟']]){
      await fill('#punctual15',{delta,source:1});
      await click('#punctual15 form button');
      assert.equal(await room(),expected);
      assert.match(await hero(),/车站公告/);
    }
    await close();await time('10:16');
    assert.match(await hero(),/10:23/);
    assert.equal(await room(),'2 分钟');
    await click(dialog+' [data-go=manual]');
    assert.match(await text('#trial18'),/手动试算/);
    await close();
    await time('13:00');
    assert.match(await hero(),/过期/);
    assert.match(await hero(),/10:13/);
    assert.equal(await saved(),original);
  });
  await scenario('a completed gate step stops charging time in the other transfer view',async()=>{
    const original=await store(trip(false,false,71));
    await time('10:13');await pair(71,72);await split();
    await click(dialog+' [data-guide]');
    for(const [step,at] of ['10:13','10:17','10:22','10:30','10:31'].entries()){
      await time(at);await click(dialog+' [data-step="'+step+'"]');
    }
    await time('10:42');
    assert.match(await hero(),/步骤已确认/);
    assert.doesNotMatch(await hero(),/已过停检/);
    await close();await ev('openTransfer13(71)');
    assert.match(await text('.p13risk'),/已通过检票/);
    assert.doesNotMatch(await text('.p13risk'),/不足|已过停检/);
    assert.equal(await saved(),original);
  });
  await scenario('small-screen labels, invalid inputs, expired progress and late registration',async()=>{
    await call('Emulation.setDeviceMetricsOverride',{width:320,height:720,deviceScaleFactor:1,mobile:true});
    await store(trip(false,false,81));await pair(81,82);await split();
    await fill(dialog,{walk:0});await click(dialog+' [data-act=save]');
    assert.match(await text(dialog+' [data-message]'),/检查/);
    await close();await pair(81,82);assert.equal(await room(),'12 分钟');
    await time('10:13');await click(dialog+' [data-guide]');await click(dialog+' [data-step="0"]');
    assert.match(await text(dialog+' .r17steps'),/已下车并带齐行李/);
    await snap('09-guide-small');
    await time('19:30');await close();await pair(81,82);
    assert.equal(await ev(dom('#steps17 [aria-current=step]')+'.dataset.step'),'0');
    await close();
    await store(trip(false,false,91));
    await time('10:01');await pair(91,92);await split();await close();
    await ev('openTransfer13(91)');
    await fill(legacy,{delay:10});
    assert.match(await text('.p13risk'),/2 分钟/);
    await fill(legacy,{delay:12});assert.match(await text('.p13risk'),/已无余量/);
    await fill(legacy,{delay:15});assert.match(await text('.p13risk'),/不足.*3 分钟/);
    await call('Emulation.setDeviceMetricsOverride',{width:393,height:852,deviceScaleFactor:1,mobile:true});
  });
  await scenario('changing stations in the trip assistant clears the previous station allowance',async()=>{
 const original=await store(trip(true,false,101));
 await pair(101,102);await split(40,'10:40');await close();
 await ev('openCare09(101)');
 const input=dom('#care09 [name=buffer]');
 assert.equal(await ev(input+'.value'),'45');
 await fill('#care09',{station:'上海南'});
 assert.equal(await ev(input+'.value'),'');
 assert.match(await text('#care09 .careOutcome'),/填写/);
 await fill('#care09',{buffer:30});
 assert.match(await text('#care09 .careOutcome'),/还剩 2 分钟/);
 await fill('#care09',{dep:'10:12'});
 assert.match(await text('#care09 .careOutcome'),/晚于|日期冲突/);
 assert.equal(await saved(),original);
});
await scenario('backgrounded guide and measured view discard expired steps even before closing',async()=>{
 const original=await store(trip(false,false,111));
 await pair(111,112);await split();
 await time('10:13');await click(dialog+' [data-guide]');await click(dialog+' [data-step="0"]');
 await ev('openTransfer13(111)');
 assert.match(await text('.t14steps'),/✓\s*已下车/);
 await time('19:30');
 assert.equal(await ev(dom('#steps17 [aria-current=step]')+'.dataset.step'),'0');
 assert.equal(await ev(dom('#transfer13 [aria-current=step]')+'.dataset.mark'),'0');
 assert.doesNotMatch(await text('.t14steps'),/✓\s*已下车/);
 assert.equal(await saved(),original);
});
assert.deepEqual(failures,[]);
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
  if(path.dirname(profile)===path.resolve(os.tmpdir())&&path.basename(profile).startsWith('tiecheng-transfer-')){
    fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:250});
  }
});
