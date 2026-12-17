// Node 22+, local Chromium. Pass an optional directory for screenshots and measurement output.
// No real Android bridge, GTFS endpoint, production profile or credentials are used.
'use strict';
const {spawn}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const chrome=process.env.CHROME_BIN||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'chromium');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'tiecheng-access-'));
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
  const metrics=[],shots=[];
  const size=async(width=360,height=780)=>{
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
    await delay(85);
  };
  const network=offline=>call('Network.emulateNetworkConditions',{offline,latency:0,downloadThroughput:0,uploadThroughput:0});
  await call('Runtime.enable');await call('Page.enable');await call('Network.enable');
  await call('Network.setBlockedURLs',{urls:['http://*','https://*']});
  await network(false);await size();
  await call('Emulation.setTimezoneOverride',{timezoneId:'Asia/Shanghai'});
  await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await call('Page.addScriptToEvaluateOnNewDocument',{source:"window.clock07=Date.parse('2026-12-17T10:00:00+08:00');Date.now=()=>window.clock07;window.$q=s=>document.querySelector(s);window.$all=s=>[...document.querySelectorAll(s)]"});
  const load=async()=>{
    await call('Page.navigate',{url});
    await waitFor("location.href==="+JSON.stringify(url)+"&&document.readyState==='complete'&&!!document.querySelector('.homeScreen')");
    await ev('refresh10.ready.then(()=>true)');
    await delay(140);
  };
  const dom=s=>'$q('+JSON.stringify(s)+')';
  const text=s=>ev(dom(s)+'.innerText');
  const click=async s=>{
    await ev("(()=>{const b="+dom(s)+";if(!b||!b.getClientRects().length||b.disabled||!b.checkVisibility())throw Error('Unavailable: '+ "+JSON.stringify(s)+");b.focus({preventScroll:true});b.click()})()");
    await delay(85);
  };
  const field=async(s,value)=>ev("(()=>{const el="+dom(s)+";el.focus();el.value="+JSON.stringify(value)+";el.dispatchEvent(new Event('input',{bubbles:true}))})()");
  const reset=async(s='')=>{
    await ev("localStorage.clear();"+s);
    await call('Page.reload');
    await delay(200);
    await waitFor("document.readyState==='complete'&&!!document.querySelector('.homeScreen')");
    await ev('refresh10.ready.then(()=>true)');await delay(175);
    await ev('window.scrollTo(0,0)');await delay(80);
  };
  async function shot(name){
    if(!output)return;
    await delay(300);
    const {data}=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    fs.mkdirSync(output,{recursive:true});shots.push(name);
    fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(data,'base64'));
  }
  const nav=n=>'nav button:nth-child('+n+')';
  const items=[3,7,0,5];
  const prefs={items,hand:true,contrast:false};
  const style={slots:[3,25,15,28],theme:'jade18',motion:false};
  const personal="localStorage.setItem('tc-light18',"+JSON.stringify(JSON.stringify(prefs))+");localStorage.setItem('tc-style09',"+JSON.stringify(JSON.stringify(style))+")";
  const ride=(id=27,day='2026-12-18',dep='08:30',arr='10:45',train='G901')=>({id,day,train,from:'南京南',to:'上海虹桥',deadline:'',card:{dep,arr,arrDay:day}});
  const save=async rows=>{
    assert.equal(await ev('persist('+JSON.stringify(rows)+')'),true);
    await ev("go('plan')");await delay(240);
  };
  const info=async name=>{
    const m=await ev("(()=>{const pos=x=>{const b=$q(x);return b?.getClientRects().length?Math.round(b.getBoundingClientRect().top+scrollY):null};return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,form:pos('#from'),query:pos('.searchTrains'),trial:pos('[data-trial07]')??pos('.board18 [onclick*=transfer]'),next:pos('[data-upcoming]'),today:pos('.todayTicket'),ai:pos('.aiScreen08 textarea'),organize:pos('[onclick=\"planAI08()\"]'),nav:pos('nav'),buttons:$all('#view button').filter(x=>x.getClientRects().length&&x.checkVisibility()).length}})()");
    metrics.push({name,...m});console.log('MEASURE',name,JSON.stringify(m));
    await shot(name);
  };
  const write=()=>{
    if(output)fs.writeFileSync(path.join(output,'layout.json'),JSON.stringify({synthetic:true,metrics,shots},null,2)+'\n');
  };
  await load();

  if(!process.argv.includes('--matrix')){
  await info('home');
  await click(nav(3));await info('ai');
  await click(nav(1));await save([ride(28,'2026-12-19'),ride()]);await info('future');
  await save([ride(30,'2026-12-17','10:50','12:30')]);await info('today');
  await reset(personal);await info('edited');
  await reset();await network(true);await delay(200);await info('offline');
  await size(320,710);await reset("localStorage.setItem('tc-style09',JSON.stringify({large:true,motion:false}));localStorage.setItem('tc-light18',JSON.stringify({contrast:true}))");
  await info('large');await click(nav(3));await info('large-ai');await size(412,892);
  write();
  }else await network(true);

  const back=async trigger=>{
    assert.equal(await ev('window.backToHome()'),true);
    await delay(95);
    if(trigger)assert.equal(await ev('document.activeElement==='+dom(trigger)),true,'back focus '+trigger);
  };
  const active=async s=>assert.equal(await ev('document.activeElement==='+dom(s)),true,'focus '+s);
  const state=async()=>ev("JSON.stringify([localStorage.getItem(backupKeys.trips),localStorage.getItem('tc-planner18')])");
  if(!process.argv.includes('--matrix')){
  await reset();await size();
  const original=await state();
  assert.equal(await ev("!!$q('.firstFoot07')&&!$q('[data-upcoming],.todayTicket,[data-plot15]')"),true,'empty footprint guidance');
  await click('[data-trial07]');await click('#trial18 [data-go=example]');
  assert.match(await text('#trial18 [data-result]'),/分钟/);
  await back('[data-trial07]');
  await click('[data-explore07]');assert.match(await text('#rl18Open'),/运行图/);
  await click('#rl18Open .toolHeader08 button');await active('[data-explore07]');
  assert.equal(await state(),original);
  await click('.switch12');assert.equal(await ev('dash12.exploring()'),true);
  await click(nav(3));await click('.local07 button');await active('.departForm');
  assert.equal(await ev("localStorage.getItem('tc-explore12')"),'true');
  await click(nav(3));await click(nav(1));
  assert.equal(await ev('dash12.exploring()'),true);
  await click('.switch12');await active('.switch12');
  console.log('PASS first use, trial, exploration, switch layout and two ways of returning focus');

  await click('.swapStations');await active('.swapStations');await click('.swapStations');
  await click('#dateStrip button:nth-child(2)');await active('#dateStrip button:nth-child(2)');
  await click('.searchTrains');await active('#serviceCompare');
  assert.equal(await ev('trip.day'), '2026-12-18');
  assert.match(await text('#serviceCompare'),/GTFS/);
  await click('details.plan10:not([open])>summary');
  await click('.workAdd18');await back('.workAdd18');
  assert.equal(await state(),original);
  console.log('PASS station, date, offline search, comparison, cancel adding to workspace');

  await reset(personal);
  const prefsRead="['tc-light18','tc-style09'].map(k=>localStorage.getItem(k))";
  const savedPrefs=await ev(prefsRead);
  const names=()=>ev("$all('.board18>section button b').map(x=>x.textContent)");
  assert.deepEqual(await names(),['资料雷达','数据保险箱','出发管家','请假旅行']);
  assert.equal(await ev("document.body.dataset.star"),'jade18');
  assert.deepEqual(await ev("$all('.mainShort15 button').map(x=>x.textContent.trim())"),['识列车','查车次','铁路护照','数据中心']);
  await click('#quick18');await click('#quickMenu18 [onclick="star16.directory()"]');
  await field('#center13 input','换乘试算');assert.match(await text('#center13 [data-menu]'),/换乘/);
  await back('#quick18');
  await click('.board18 [onclick="light18.edit()"]');await click('#layout18 [data-shift="1"][data-i="0"]');
  await active('#layout18 [data-shift="1"][data-i="1"]');
  await click('#layout18 [data-save]');await active('.board18 [onclick="light18.edit()"]');
  await click('.board18>section button:nth-child(2)');await back('.board18>section button:nth-child(2)');
  await click('.board18>section button:nth-child(3)');await back('.board18>section button:nth-child(3)');
  await call('Page.reload');await waitFor("!!document.querySelector('#quick18')");
  await waitFor("$q('.board18>section button b')?.textContent==='数据保险箱'");
  assert.deepEqual(await names(),['数据保险箱','资料雷达','出发管家','请假旅行']);
  assert.equal((await ev(prefsRead))[1],savedPrefs[1]);
  console.log('PASS theme, shortcuts, directory, nested return, board focus and persisted order');

  await reset();await save([ride(53,'2026-12-19'),ride(54),ride(55,'2026-12-18','07:20','09:45','G903')]);
  assert.equal(await ev("$q('[data-upcoming]').dataset.upcoming"),'55');
  assert.match(await text('#next07'), /南京南站/);
  await ev("localStorage.setItem('tc-state13',JSON.stringify(Object.fromEntries(record.slice(1).map((t,i)=>[t.id,{state:i+3,key:JSON.stringify([t.id,t.day,t.from,t.to,t.train])}]))));render()");
  assert.equal(await ev("$q('[data-upcoming]').dataset.upcoming"),'53');
  await click('[data-upcoming]');assert.equal(await ev("page==='trips'&&!!$q('#trip-card-53')"),true);
  await back();
  await save([{...ride(61,'2026-12-16','23:25','11:15'),card:{dep:'23:25',arr:'11:15',arrDay:'2026-12-17'}},ride(62)]);
  assert.match(await text('.todayTicket'),/12-16/);
  assert.equal(await ev("$q('.todayTicket').dataset.phase"),'travel');
  await click('.other14 summary');await click('.searchTrains');
  assert.equal(await ev('confirmed'),true);
  await reset("localStorage.setItem('tc-planner18',"+JSON.stringify(JSON.stringify(require('./fixtures/planner18-v1.json').work))+")");
  assert.match(await text('#next07'),/T7001/);assert.match(await text('#next07'),/计划/);
  assert.equal(await ev('record.length'),0);
  await click('#next07 [data-work07]');await back('#next07 [data-work07]');
  await ev("document.activeElement.blur();window.clock07=Date.parse('2026-12-19T21:01:00+08:00');refreshJourneyClocks()");
  assert.match(await text('#next07'),/G8002/);
  await ev("window.clock07=Date.parse('2026-12-17T10:00:00+08:00')");
  console.log('PASS saved journeys in time order, cancelled and completed ignored, overnight, separate workspace plan');

  await reset();await click(nav(3));await active('.aiScreen08 h1');
  assert.match(await text('.aiScreen08'),/离线/);
  assert.equal(await ev("!key && !navigator.onLine"),true);
  await click('.aiScreen08 [onclick="example08(0)"]');
  await click('.aiScreen08 [onclick="planAI08()"]');
  await active('#review07');
  assert.deepEqual(await ev('[trip.from,trip.to,trip.day,trip.deadline,confirmed,needsParse]'),['北京南','上海虹桥','2026-12-18','14:00',false,false]);
  await shot('review');await click('.searchTrains');await active('#serviceCompare');
  await shot('compare');
  if(!await ev("$q('.workAdd18')?.checkVisibility()"))await click('details.plan10>summary');
  await click('.workAdd18');
  await click('#w18add button[type="submit"]');
  await waitFor("!!$q('#planner18[open]')");
  assert.equal(await text('#planner18 .w18date'),'2026-12-18 · 周五','boarding weekday for a morning train in Beijing time');
  assert.equal(await ev("JSON.parse(localStorage.getItem('tc-planner18')).plans[0].items.length===1 && !record.length && !busy && !key"),true);
  await back();
  console.log('PASS unconfigured offline AI path parses, waits for review, compares and stores only a plan');

  }

  // Test real tab order, platform safe-area CSS inputs and a resized layout
  // viewport separately. These checks do not emulate Android screen readers.
  const checks=[];
  const inspect=async(name,scope='main',space=0)=>{
    const result=await ev("("+function(selector){
      const root=document.querySelector(selector);
      const visible=e=>e.getClientRects().length&&e.checkVisibility({checkVisibilityCSS:true});
      const nodes=[...root.querySelectorAll("button,summary,input,select,textarea,a[href],h1,h2,h3,.todayLead strong,.todayTop,.steps07,.nextRide07,.routes07,.coverage08,.cmpTable,.progress07,.aiTitle07")].filter(visible);
      if(selector==='main')nodes.push(...[...document.querySelectorAll("nav button")].filter(visible));
      const label=e=>e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.innerText?.trim()||e.labels?.[0]?.textContent.trim()||e.title||'';
      const bounds=el=>el.getBoundingClientRect();
      const tag=e=>(e.id||e.className||e.tagName)+' '+label(e).slice(0,9);
      const screen=innerWidth,nav=document.querySelector('nav');
      const issues=nodes.filter(e=>bounds(e).left< -1||bounds(e).right>screen+1).map(tag);
      const unnamed=nodes.filter(e=>e.matches("button,summary,input:not([type=hidden]),select,textarea,a[href]")&&!label(e)).map(tag);
      // A rotated background or a decorative pseudo-element can extend beyond
      // a clipped tile. Measure the glyph rectangles against its hit area.
      const textOutside=e=>{
        const walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),r=document.createRange(),box=bounds(e);
        let node;
        while((node=walker.nextNode())){
          if(!node.textContent.trim())continue;
          r.selectNodeContents(node);
          if([...r.getClientRects()].some(x=>x.width>0&&(x.left<box.left-2||x.right>box.right+2||x.bottom>box.bottom+3||x.top<box.top-3)))return true;
        }
        return false;
      };
      const clipped=nodes.filter(e=>e.matches('button,summary,h1,h2,h3,.todayLead strong,.cmpTable,.nextRide07,.progress07')&&textOutside(e)).map(tag);
      return {screen,large:document.body.classList.contains('large09'),issues,unnamed,clipped,
        overflow:Math.max(0,document.documentElement.scrollWidth-screen,root.scrollWidth-root.clientWidth),
        navPadding:parseFloat(getComputedStyle(nav).paddingBottom),count:nodes.length};
    }+")("+JSON.stringify(scope)+")");
    const {issues,unnamed,clipped,overflow,navPadding,screen,large}=result;
    if(issues.length||unnamed.length||clipped.length||overflow>1||navPadding<space)console.log('LAYOUT',name,JSON.stringify(result));
    checks.push({name,...result});
  };
  const tab=async s=>{
    await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
    await call('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
    if(s)await active(s);
  };
  const safe=async bottom=>call('Emulation.setSafeAreaInsetsOverride',{insets:{bottom,bottomMax:bottom}});
  await safe(24);
  for(const width of [320,360,412]){
    for(const large of [false,true]){
      const tag=String(width)+(large?'-large':'');
      const style=large?{large:true,motion:false}:{motion:false};
      const init="localStorage.setItem('tc-style09',"+JSON.stringify(JSON.stringify(style))+");localStorage.setItem('tc-light18',JSON.stringify({contrast:"+large+"}))";
      const height=width===320?710:width===360?780:892;
      await size(width,height);await network(false);await reset(init);
      await inspect('home','main',24);
      if(!large)assert.equal(await ev("$q('[data-explore07]').getBoundingClientRect().bottom<=$q('nav').getBoundingClientRect().top"),true,tag);
      if(width===412&&!large){
        await shot('wide');
        await ev("$q('.board18').scrollIntoView({block:'start',behavior:'instant'})");await shot('guide');
        await ev("window.scrollTo(0,0)");
      }
      await ev("$q('main h1').tabIndex=-1;$q('main h1').focus()");
      await tab('.switch12');await tab('#from');await tab('.swapStations');await tab('#to');
      await ev("dismissCityPicker();document.activeElement.blur()");
      await click('[data-trial07]');await inspect('trial','#trial18');await back('[data-trial07]');
      await click('[data-explore07]');await inspect('explore','#rl18Open');await back('[data-explore07]');
      await save([ride()]);await inspect('future');
      await save([ride(33,'2026-12-17','10:50','12:25')]);await inspect('today');
      await network(true);await delay(100);await inspect('offline');
      await reset(init+';'+personal+';localStorage.setItem("tc-style09",JSON.stringify({...JSON.parse(localStorage.getItem("tc-style09")),large:'+large+'}))');
      await inspect('edited');
      await click('#quick18');await inspect('quick','#quickMenu18');await back('#quick18');
      await click('.board18 [onclick="light18.edit()"]');await inspect('edit','#layout18');await back('.board18 [onclick="light18.edit()"]');
      await click(nav(3));await inspect('ai');await tab('#request07');
      await size(width,Math.floor(height*.54));await delay(100);
      assert.equal(await ev("!$q('nav').getClientRects().length&&$q('#request07').getBoundingClientRect().bottom<=innerHeight"),true,'keyboard '+tag);
      await inspect('keyboard');
      if(width===320&&large)await shot('keyboard');
      await size(width,height);await ev("document.activeElement.blur()");await delay(120);
      assert.equal(await ev("$q('nav').getBoundingClientRect().height>0"),true,'navigation restored');
      await click('.aiScreen08 [onclick="example08(0)"]');await click('.aiScreen08 [onclick="planAI08()"]');
      await inspect('review');await click('.searchTrains');await inspect('compare');
      await ev("window.scrollTo(0,document.body.scrollHeight)");await delay(105);
      const clear=await ev("$all('main button').filter(b=>b.checkVisibility()&&b.getClientRects().length).at(-1).getBoundingClientRect().bottom<=$q('nav').getBoundingClientRect().top+1");
      assert.ok(clear,'last control cannot clear the nav '+tag);
      console.log('PASS viewport and focus',tag);
    }
  }
  await safe(0);
  if(output)fs.writeFileSync(path.join(output,'checks.json'),JSON.stringify(checks,null,2)+'\n');
  assert.deepEqual(checks.filter(r=>r.issues.length||r.unnamed.length||r.clipped.length||r.overflow>1||r.navPadding<24),[]);
  write();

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
  if(path.dirname(profile)===path.resolve(os.tmpdir())&&path.basename(profile).startsWith('tiecheng-access-')){
    fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:250});
  }
});
