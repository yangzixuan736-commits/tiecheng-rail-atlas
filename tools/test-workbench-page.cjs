// Node 22+, local Chromium. Optional arguments: screenshot directory.
// No real Android bridge, GTFS endpoint, production profile or credentials are used.
'use strict';
const {spawn}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const chrome=process.env.CHROME_BIN||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'chromium');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'tiecheng-workbench-'));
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
    if(name==='08-quota')await ev("$test('#w18swap [data-err18]').scrollIntoView({block:'center',behavior:'instant'})");
  else if(selector)await ev("document.querySelector("+JSON.stringify(selector)+").closest('dialog').scrollTop=0");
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
  await call('Page.addScriptToEvaluateOnNewDocument',{source:"window.clock06=Date.parse('2026-12-17T10:00:00+08:00');Date.now=()=>window.clock06;window.$test=s=>document.querySelector(s)"});
  const load=async address=>{
    await call('Page.navigate',{url:address});
    await waitFor("location.href==="+JSON.stringify(address)+"&&document.readyState==='complete'&&!!document.querySelector('.departForm')");
    await ev('refresh10.ready.then(()=>true)');
    assert.equal(await ev('navigator.onLine'),false);
  };
  const fixture=require('./fixtures/planner18-v1.json'),key='tc-planner18';
  const dom=sel=>'$test('+JSON.stringify(sel)+')';
  const text=sel=>ev(dom(sel)+'.innerText');
  const click=sel=>ev(dom(sel)+'.click()');
  const hit=(root,action)=>click(root+' [data-x18="'+action+'"]');
  const fill=async(root,fields)=>{
    for(const [name,value] of Object.entries(fields)){
      const f=dom(root+' [name="'+name+'"]');
      await ev(f+'.value='+JSON.stringify(value)+';'+f+".dispatchEvent(new Event('input',{bubbles:true}));"+f+".dispatchEvent(new Event('change',{bubbles:true}))");
    }
  };
  const close=async()=>{
    await ev("closeRailDialog([...document.querySelectorAll('dialog[open]')].at(-1))");await delay(85);
  };
  const submit=id=>ev(dom(id+' form')+'.requestSubmit()');
  const raw=()=>ev("localStorage.getItem('tc-planner18')");
  const work=async()=>JSON.parse(await raw());
  const items=async()=>(await work()).plans[0].items;
  const show=()=>ev("planner18.open()");
  const snap=async(name,root)=>{
    assert.ok(await ev(dom(root)+'.scrollWidth<='+dom(root)+'.clientWidth+1'),name+' overflow');
    await shot(name,root);
  };
  const compare='#w18swap',board='#planner18',choices='#w18options',importer='#w18add';
  const query=async(from,to,day,train='')=>{
    await ev('trip='+JSON.stringify({from,to,day,train,deadline:''})+';needsParse=false;invalidateDraft();confirmTrip()');
    await waitFor("!!$test('#serviceCompare .railCoverage')");
  };
  let seq=0;const failures=[];
  const put=async w=>ev("localStorage.setItem('tc-planner18',"+JSON.stringify(JSON.stringify(w))+")");
  async function reset(){
    await ev("localStorage.removeItem('tc-planner18');localStorage.removeItem('tc-expenses-v1');localStorage.removeItem('tc-stepview18')");
    await load(url+'?workbench='+ ++seq);
  }
  async function scenario(name,fn){
    try{await reset();await fn();console.log('PASS',name);}
    catch(e){failures.push(name);console.error('FAIL',name,String(e.message).slice(0,230),e.stack?.split('\n').find(s=>s.includes('test-workbench-page')));}
  }
  const base=async()=>{
    await ev('backup18.preview('+JSON.stringify(fixture)+')');
    assert.equal(await raw(),null);
    await waitFor("!$test('#merge18 button.primary').disabled");
    await click('#merge18 button.primary');await waitFor("!$test('#merge18')");
    assert.deepEqual(await work(),fixture.work);await show();
  };
  const option=async()=>{
    await hit(board,'options0');await hit(choices,'manual');
    await fill('#w18edit',{title:'T7011',from:'北京',to:'南京',s:'2026-12-19',sT:'20:45',e:'2026-12-20',eT:'07:35',cost:'99'});
    await submit('#w18edit');
    await waitFor("!$test('#w18edit')");
    assert.equal((await items())[0].options[0].cost,9900);
    if(!await ev("!!$test('#w18options[open]')"))await hit(board,'options0');
  };
  await load(url);
  await scenario('two-day plan, conditional preview, canceled swap, undo after restart',async()=>{
    await base();
    const before=await work();
    assert.match(await text(board),/150\.50/);assert.match(await text(board),/1 项待核价/);
    await snap('01-workspace',board);
    await option();await snap('02-options',choices);
    const withOption=await raw();
    assert.equal((await items()).length,3);
    assert.match(await text(board+' .w18hero'),/150\.50/);
    await hit(choices,'preview0');assert.match(await text(compare),/21\.50/);
    assert.match(await text(compare),/同站.*30 分钟/);assert.match(await text(compare),/跨站.*5 分钟/);
    assert.match(await text(compare),/待核价/);assert.equal(await raw(),withOption);
    await snap('03-preview',compare);
    await hit(compare,'cancel');await delay(85);
    assert.equal(await raw(),withOption);await hit(choices,'preview0');await hit(compare,'apply');
    const swapped=await work();
    assert.equal(swapped.plans[0].items[0].title,'T7011');
    assert.equal(swapped.plans[0].items[0].options[0].title,'T7001');
    assert.deepEqual(swapped.watch,before.watch);assert.deepEqual(swapped.claims,before.claims);
    assert.match(await text(board+' .w18hero'),/129/);assert.match(await text(board+' .w18hero'),/1 项待核价/);
    await snap('04-swapped',board);
    await load(url+'?reopen');await show();assert.deepEqual(await work(),swapped);
    await hit(board,'undo0');assert.equal((await items())[0].title,'T7011');
    await hit(compare,'apply');assert.deepEqual(await work(),JSON.parse(withOption));
    if(output){
      // Project the test ledger only. Exclude random IDs, subscriptions, free
      // text, browser storage, credentials and the contents of other ledgers.
      const summary=w=>{
        const rows=w.plans[0].items;
        return {
          legs:rows.map(i=>({kind:i.kind,train:i.kind==='铁路'?i.title:null,start:i.start,end:i.end,from:i.from,to:i.to,fen:i.cost,
            options:(i.options||[]).map(o=>({train:o.title,fen:o.cost,canUndo:i.previous===o.id}))})),
          knownFen:rows.reduce((s,i)=>i.cost===null?s:s+i.cost,0),
          unknown:rows.filter(i=>i.cost===null).length
        };
      };
      const audit={fixture:'planner18-v1.json',synthetic:true,unit:'fen',before:summary(before),option:summary(JSON.parse(withOption)),
        switched:summary(swapped),restored:summary(await work())};
      assert.deepEqual(audit.restored,audit.option);
      assert.deepEqual([audit.option.knownFen,audit.switched.knownFen,audit.restored.knownFen],[15050,12900,15050]);
      fs.writeFileSync(path.join(output,'workbench-evidence.json'),JSON.stringify(audit,null,2)+'\n');
    }
    assert.match(await text(board+' .w18hero'),/150\.50/);
  });
  await scenario('GTFS home result keeps next-day arrival, cost edit preserves provenance and repeated click is safe',async()=>{
    const original=await ev('localStorage.getItem(backupKeys.trips)');
    await query('北京南','杭州','2026-12-17','D11');
    const add='.plan10 [data-work-train="D11"]';
    await click(add);assert.equal(await raw(),null);await snap('05-query',importer);
    await submit(importer);await delay(90);
    const [a]=await items();assert.equal(a.title,'D11');assert.equal(a.source,'GTFS');
    assert.equal(a.asOf,await ev('national10.info.version'));assert.equal(a.from,'北京南');assert.equal(a.to,'杭州');
    assert.match(a.start,/2026-12-17T/);assert.equal(a.end,'2026-12-18T11:20');
    assert.equal(a.cost,null);await hit(board,'edit0');await fill('#w18edit',{cost:'120.50'});await submit('#w18edit');await delay(90);
    assert.deepEqual((await items())[0],{...a,cost:12050});
    await close();const prior=await raw();await click(add);await submit(importer);
    assert.equal(await raw(),prior);assert.match(await text(importer),/重复|已在/);
    assert.equal(await ev('localStorage.getItem(backupKeys.trips)'),original);
  });
  await scenario('comparison is eligible only on its date, planner search adds an option to the selected leg',async()=>{
    await query('北京南','上海虹桥','2026-12-17','G1');
    await click('#serviceCompare [data-work-service]');await submit(importer);await delay(90);
    const [a]=await items();assert.equal(a.source,'12306');assert.ok(a.asOf);
    await hit(board,'options0');await hit(choices,'find');
    await waitFor("!!$test('#planner11 [data-work-add]')");
    const index=await ev("Array.from(document.querySelectorAll('#planner11 [data-result]')).findIndex(r=>!r.innerText.includes("+JSON.stringify(a.title+" ")+"))");
    assert.ok(index>=0);
    await ev("document.querySelectorAll('#planner11 [data-work-add]')["+index+"].click()");
    assert.equal(await ev(dom(importer+' [name=target]')+'.value'),a.id);
    await submit(importer);await delay(90);
    assert.equal((await items()).length,1);assert.equal((await items())[0].options.length,1);
    assert.equal((await items())[0].title,a.title);
    await load(url+'?historical');await query('北京南','上海虹桥','2027-04-23');
    assert.equal(await ev("!!$test('.cmpReference [data-work-service]')"),false);
  });
  await scenario('manual overnight at 320px, sorting, zero and missing cost, metro timing and handoff',async()=>{
    await call('Emulation.setDeviceMetricsOverride',{width:320,height:720,deviceScaleFactor:1,mobile:true});
    try{
      await ev("planner18.plan('',{from:'北京南',to:'南京南',day:'2026-12-19',back:'2026-12-20'})");
      assert.match(await text('#plan18'),/当天抵达/);await hit('#plan18','overnight');
      await fill('#w18edit',{title:'T7001',s:'2026-12-19',sT:'23:55',eT:'00:40'});await hit('#w18edit','nextDay');
      assert.equal(await ev(dom('#w18edit [name=e]')+'.value'),'2026-12-20');await snap('06-night','#w18edit');
      await submit('#w18edit');await delay(110);
      await hit(board,'add');await fill('#w18edit',{kind:'地铁',title:'地铁接驳',s:'2026-12-20',e:'2026-12-20',sT:'00:30',eT:'01:20',cost:'0',from:'',to:'市区'});
      await submit('#w18edit');await delay(100);
      const rows=await items();assert.equal(rows[0].cost,null);assert.equal(rows[1].cost,0);
      assert.match(await text(board),/待补|缺少/);assert.match(await text(board),/时间重叠/);
      await snap('07-warning',board);await hit(board,'up1');
      assert.match(await text(board),/顺序/);await hit(board,'sort');
      assert.equal((await items())[0].title,'T7001');
    }finally{await call('Emulation.setDeviceMetricsOverride',{width:393,height:852,deviceScaleFactor:1,mobile:true});}
  });
  await scenario('a quota error and a stale preview leave the newer plan intact',async()=>{
    await base();await option();await hit(choices,'preview0');const before=await raw();
    await ev("window.write06=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='tc-planner18')throw new DOMException('quota','QuotaExceededError');return window.write06.call(this,k,v)}");
    await hit(compare,'apply');assert.equal(await raw(),before);
    assert.match(await text(compare),/未保存|写入失败/);await snap('08-quota',compare);
    await ev('Storage.prototype.setItem=window.write06;true');
    const x=await work();x.plans[0].budget=19999;await put(x);
    await hit(compare,'apply');assert.match(await text(compare),/变化|变更|重新打开/);assert.deepEqual(await work(),x);
    await ev("localStorage.setItem('tc-planner18','invalid');planner18.open()");
    assert.match(await text(board),/无法读取/);assert.equal(await raw(),'invalid');
  });
  await scenario('encrypted v1 round trip restores options and undo pointer, old-client projection is opt-in',async()=>{
    await base();await option();await hit(choices,'preview0');await hit(compare,'apply');
    const expected=await work();
    const legacy=await ev('backup18.make([],true,false,true)');
    assert.equal(legacy.version,1);assert.equal(legacy.work.plans[0].items[0].title,'T7011');
    assert.ok(!('options' in legacy.work.plans[0].items[0]));assert.deepEqual(await work(),expected);
    const res=await ev(`(async()=>{
      const original=await backup18.make([],true,true),phrase=crypto.randomUUID();
      const cipher=await shield16.seal(JSON.stringify(original),phrase);
      const v=JSON.parse(await shield16.unseal(JSON.parse(cipher),phrase));
      if(JSON.stringify(original)!==JSON.stringify(v)||cipher.includes('T7011'))return false;
      window.restored06=v;localStorage.removeItem('tc-planner18');await backup18.preview(v);return true;
    })()`);assert.ok(res);
    await snap('09-restore','#merge18');assert.equal(await raw(),null);
    await click('#merge18 button.primary');await waitFor("!$test('#merge18')");assert.deepEqual(await work(),expected);
    const repeated=await ev('backup18.difference(restored06)');assert.equal(repeated.writes.length,0);
    const conflicting=await ev('backup18.difference('+JSON.stringify(fixture)+')');assert.equal(conflicting.conflict,1);
    assert.deepEqual(await work(),expected);
  });
  await scenario('actual expenses, subscription and claim updates are independent of budget',async()=>{
    await base();const before=await items();
    const bill=JSON.stringify({format:'tc-expenses-v1',entries:[{id:8,day:'2026-12-19',type:'车票',fen:10430,tripId:null}]});
    await ev("localStorage.setItem('tc-expenses-v1',"+JSON.stringify(bill)+")");
    await hit(board,'fee0');await fill('#w18receipt',{state:'已到账',cost:'77.35'});await submit('#w18receipt');await delay(90);
    assert.equal((await work()).claims[0].cost,7735);
    assert.equal((await work()).claims[0].state,'已到账');assert.deepEqual(await items(),before);
    await hit(board,'follow0');await submit('#w18subscriber');assert.match(await text('#w18subscriber'),/已订阅/);
    assert.equal((await work()).watch.length,1);await close();await close();
    await hit(board,'follow1');await submit('#w18subscriber');await delay(90);
    assert.equal((await work()).watch.length,2);
    await ev("window.dispatchEvent(new Event('schedule11change'))");
    assert.equal(await ev("localStorage.getItem('tc-expenses-v1')"),bill);assert.deepEqual(await items(),before);
    assert.match(await text(board+' .w18hero'),/150\.50/);
  });
  await scenario('multi-leg query writes both or none, supports multiple plans and explicit activation',async()=>{
    await ev("openPlanner11('one',false,{from:'北京南',to:'上海虹桥',day:'2026-12-18'})");
    await waitFor("!!$test('#planner11 [data-work-add]')");
    await click('#planner11 [data-work-add]');await fill(importer,{cost0:'120.50',cost1:'30'});
    await submit(importer);await delay(90);
    const rows=await items();assert.equal(rows.length,2);assert.equal(rows[0].to,rows[1].from);
    assert.equal(rows[0].cost+rows[1].cost,15050);assert.ok(rows[0].end<=rows[1].start);
    await hit(board,'copy');await delay(90);const x=await work();assert.equal(x.plans.length,2);
    const other=x.plans.find(p=>p.id!==x.active);await fill(board,{current:other.id});
    assert.equal((await work()).active,x.active);await hit(compare,'apply');assert.equal((await work()).active,other.id);
  });
  await scenario('copying a ride does not edit the ride, and a repeated ride is rejected',async()=>{
    const ride={id:705,train:'D11',from:'明光',to:'杭州',day:'2026-12-18',deadline:'',card:{dep:'05:52',arr:'11:20',arrDay:'2026-12-18'}};
    await ev('persist(['+JSON.stringify(ride)+'])');const saved=await ev("localStorage.getItem(backupKeys.trips)");
    await base();await hit(board,'ride');await submit('#w18pick');await delay(90);
    const imported=(await items())[0];assert.equal(imported.source,'乘车卡');assert.equal(imported.title,'D11');
    await hit(board,'ride');await submit('#w18pick');assert.match(await text('#w18pick'),/重复|已在/);
    assert.equal((await items()).length,4);assert.equal(await ev("localStorage.getItem(backupKeys.trips)"),saved);
  });
    await scenario('replacing the active feed with the same version while the add dialog is open requires a fresh query',async()=>{
    await query('北京南','杭州','2026-12-17','D11');
    await click('.plan10 [data-work-train="D11"]');
    await ev("national10=createNational10(window.GTFS10);window.dispatchEvent(new Event('schedule11change'))");
    await submit(importer);
    assert.equal(await raw(),null);assert.match(await text(importer),/重新查询/);
  });
  await scenario('round-trip candidates remain independent, duplicate pair blocked, no copied claims',async()=>{
    const openRound=async()=>{
      await ev("planner18.plan('',{from:'北京南',to:'上海虹桥',day:'2026-12-28',back:'2026-12-29',start:'00:00',home:'00:00'})");
      await submit('#plan18');await hit('#plan18','save0');await delay(95);
    };
    await openRound();const before=await raw();
    const rail=(await items()).filter(i=>i.kind==='铁路');assert.equal(rail.length,2);
    assert.ok(rail.every(i=>i.source&&i.asOf));assert.equal((await work()).claims.length,0);
    await openRound();assert.equal(await raw(),before);assert.match(await text('#plan18 [data-err18]'),/重复/);
  });
  await scenario('unknown option price is never represented as a saving, backup controls retain full export by default',async()=>{
    await base();await option();await hit(choices,'edit0');
    await fill('#w18edit',{cost:''});await submit('#w18edit');await delay(90);
    await hit(choices,'preview0');
    assert.match(await text(compare),/差额待核价/);assert.doesNotMatch(await text(compare),/减少|节省/);
    await hit(compare,'apply');assert.match(await text(board+' .w18hero'),/2 项待核价/);
    await ev('backup18.open()');await click('#archive18 [data-work]');
    assert.ok(await ev("!$test('[data-compat]').hidden&&!$test('[data-legacy]').checked"));
    await snap('10-compat','#archive18');
    await ev('shield16.encrypt=t=>{window.sample06=JSON.parse(t)}');
    await click('#archive18 [data-out]');await waitFor('!!window.sample06');
    assert.equal(await ev('sample06.work.plans[0].items[0].options.length'),1);
    await click('#archive18 [data-legacy]');await click('#archive18 [data-out]');
    await waitFor('!sample06.work.plans[0].items[0].options');assert.equal((await items())[0].options.length,1);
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
  if(path.dirname(profile)===path.resolve(os.tmpdir())&&path.basename(profile).startsWith('tiecheng-workbench-')){
    fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:250});
  }
});
