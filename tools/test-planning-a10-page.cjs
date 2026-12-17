// Node 22+, local Chromium. Pass an optional directory for screenshots and measurement output.
// No real Android bridge, GTFS endpoint, production profile or credentials are used.
'use strict';
const {spawn}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const chrome=process.env.CHROME_BIN||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'chromium');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'tiecheng-plans-'));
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
  const f=k=>'#planA10 [name="'+k+'"]';
  const btn=k=>'#planA10 [data-a10="'+k+'"]';
  const val=k=>ev(dom(f(k))+'.value');
  const close=id=>ev("closeRailDialog(document.getElementById("+JSON.stringify(id)+"))");
  const input=async obj=>{for(const [k,v] of Object.entries(obj))await field(f(k),v);};
  const row='#planA10 [data-result]',out='#planA10 [data-output]';
  async function compare(obj={}){
    await input(obj);await click(btn('run'));await waitFor("!!$q('#planA10 [data-summary]')");
    const result=await ev("(()=>{const h=$q('#planA10 [data-summary]');return h.dataset.count?[h.dataset.count,h.dataset.elapsed,h.dataset.truncated]:null})()");
    if(result)console.log('SAMPLE',await val('from'),await val('to'),await val('earliest'),await val('offset'),await val('latest'),...result);
  }
  const fits=async()=>{
    assert.equal(await ev("Array.from($q('#planA10').querySelectorAll('article,form,.w18,.w18pair,table,details')).every(e=>e.scrollWidth<=e.clientWidth+2)"),true,'no horizontal scrolling');
  };
  await ev("Object.assign(trip,{from:'北京',to:'上海',day:'2026-12-17',deadline:'',train:''});confirmTrip()");
  await click('#serviceCompare [data-open-a10]');
  assert.ok(await ev(dom(btn('enable'))+'.getClientRects().length'));
  await click(btn('enable'));
  await compare({from:'北京',to:'上海',day:'2026-12-17',earliest:'19:00',latest:'07:40',offset:'1'});
  assert.match(await text(out),/D7\b/);assert.match(await text(out),/12-18/);
  assert.ok(await ev("$all('#planA10 [data-result]').length<=6"));
  await fits();await shot('overnight');
  await click('#planA10 .a10summary summary');
  assert.equal(await ev("$all('#planA10 .a10summary tbody tr').length===$all('#planA10 [data-result]').length"),true);
  await ev("$q('#planA10 .a10summary').scrollIntoView({block:'start'})");
  await fits();await shot('table');
  await click('#planA10 [data-jump="0"]');
  assert.equal(await ev("document.activeElement.dataset.result"),'0');
  console.log('PASS opt-in from local query, overnight arrival and bounded results');
  await compare({from:'哈尔滨',to:'上海'});
  assert.match(await text(out),/同名/);
  await compare({from:'南京',to:'上海',earliest:'04:58',latest:'07:25',offset:'0'});
  assert.match(await text(out),/12-16/);assert.match(await text(out),/D7\b/);
  await shot('previous-origin');
  await compare({from:'北京南',to:'上海虹桥',earliest:'16:40',latest:'21:30',reserve:'20',minSlack:'0'});
  assert.match(await text(out),/G25/);assert.match(await text(out),/余量不足/);
  await compare({earliest:'23:40',latest:'23:59'});
  assert.equal(await ev("$all('#planA10 [data-result]').length"),0);
  await compare({day:'2029-12-17'});assert.match(await text(out),/范围/);
  console.log('PASS ambiguous name, boarding after midnight, short connection, empty and date beyond coverage');
  await compare({from:'北京西',to:'广州南',day:'2026-12-17',earliest:'22:00',latest:'13:40',offset:'1',budget:'100'});
  assert.match(await text(row),/同城跨站/);
  assert.match(await text(row),/余量待核/);assert.match(await text(row),/预算待核/);
  await shot('pending-cross');await click(f('excludeCross'));await compare();
  assert.match(await text(out),/排除/);assert.equal(await ev("$all('#planA10 [data-result]').length"),0);
  await click(f('excludeCross'));await compare();
  const card=i=>'#planA10 [data-result="'+i+'"] ';
  const fillRow=async(obj,i=0)=>{
    const prefix=card(i);
    await ev(dom(prefix+'.a10edit')+'.open=true');
    for(const [k,v] of Object.entries(obj))await field(prefix+'[name="'+k+'"]',v);
    await click(prefix+'[data-a10=apply]');await waitFor("!!$q('#planA10 [data-summary]')");
  };
  await fillRow({fare0:'25.50',fare1:'40',change:'90',crossFee:'0'});
  assert.match(await text(row),/¥65.50/);
  assert.doesNotMatch(await text(row),/预算待核|余量待核/);
  await shot('filled-cross');
  console.log('PASS cross-station unknown, excluded and manual supplement, zero-cost connection');
  await ev("$q('#planA10 [data-door]').open=true");
  await click(f('door'));
  await compare({from:'北京南',to:'上海虹桥',earliest:'16:40',latest:'21:30',offset:'0',budget:'100',
    firstMin:'20',firstCost:'0',lastMin:'15',lastCost:'2',buffer:'40'});
  assert.match(await text(row),/预算待核/);assert.match(await text(row),/门到门/);
  await fillRow({fare0:'99'});
  assert.match(await text(out),/超预算/);
  assert.equal(await ev("$all('#planA10 [data-result]').length"),0);
  await compare({budget:'0',lastCost:'0'});
  await fillRow({fare0:'0'});assert.match(await text(row),/预算余 ¥0/);
  await compare({budget:'100',lastCost:'2'});
  await fillRow({fare0:'85.50'});assert.match(await text(row),/预算余 ¥12.50/);
  await ev(dom(row)+".scrollIntoView({block:'start'})");await fits();await shot('door');
  const save=card(0)+'[data-a10=save]';
  await ev(`window.writeA10=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='tc-plan-a10-saved')throw new DOMException('quota','QuotaExceededError');return writeA10.call(this,k,v)}`);
  await click(save);assert.match(await text(row),/无法保存/);assert.equal(await ev("localStorage.getItem('tc-plan-a10-saved')"),null);
  await ev("Storage.prototype.setItem=writeA10");
  await click(save);
  const key="JSON.parse(localStorage.getItem('tc-plan-a10-saved'))";
  assert.deepEqual(await ev('(()=>{const r='+key+'[0].row;return [r.railCost,r.total,r.doorMinutes-r.railMinutes]})()'),[8550,8750,75]);
  const savedText=await text('#basisA10');
  assert.match(savedText,/85.50/);assert.match(savedText,/87.50/);
  await shot('saved');
  console.log('PASS station versus door costs, zero / missing / over budget, failed save and saved inputs');
  await click('#basisA10 [data-a10=board]');
  await shot('preview');
  await click('#w18experiment button[type=submit]');
  await waitFor("!!$q('#planner18 [data-x18=basis]')");
  const plans="JSON.parse(localStorage.getItem('tc-planner18'))";
  assert.deepEqual(await ev(plans+'.plans[0].items.map(v=>v.cost)'),[0,8550,200]);
  assert.equal(await ev("planner18.valid("+plans+")&&record.length===0"),true);
  await shot('board');
  await call('Page.reload',{ignoreCache:true});
  await waitFor("document.readyState==='complete'&&!!$q('.homeScreen')&&!$q('#planner18')");
  await ev("refresh10.ready.then(()=>planner18.open())");
  await click('#planner18 [data-x18=basis]');
  assert.equal(await text('#basisA10'),savedText);
  const before=await ev("localStorage.getItem('tc-plan-a10-saved')");
  await ev("window.oldDigest=national10.data.releaseDigest;national10.data.releaseDigest='sha256:'+'b'.repeat(64);window.dispatchEvent(new Event('schedule11change'))");
  assert.match(await text('#basisA10'),/时刻版本已变化/);
  assert.match(await ev("$q('#planner18 [data-x18=basis]').textContent"),/需复核/);
  await close('basisA10');await click(btn('read0'));
  assert.match(await text('#basisA10'),/重新核对/);
  assert.equal(await ev("!!$q('#basisA10 [data-a10=board]')"),false);
  assert.equal(await ev("localStorage.getItem('tc-plan-a10-saved')"),before);
  await shot('version');await close('basisA10');
  await ev('national10.data.releaseDigest=oldDigest');
  await click(btn('disable'));
  await click('#planner18 [data-x18=experiment]');
  assert.equal(await ev('experimentA10.enabled()'),false);
  assert.equal(await ev('!!$q("#planA10 form")'),false);
  await click(btn('direct'));
  assert.equal(await ev("$q('#planner11 [name=deadline]').value"),'23:59');
  await close('planner11');await close('planner18');
  console.log('PASS A06 preview and independent v1 plan, reopen, changed release digest and disabled fallback');
  await ev("openPlanner11('direct',false,{from:'北京南',to:'上海虹桥',day:'2026-12-17'})");
  await click('#planner11 [data-open-a10]');await click(btn('enable'));
  assert.equal(await val('from'),'北京南');assert.equal(await val('to'),'上海虹桥');
  await size(320,720);await fits();await shot('compact');
  await compare({earliest:'00:00',latest:'23:59',offset:'2'});
  assert.match(await text(out),/已截断/);await click('#planA10 .a10summary summary');await fits();await shot('truncated');
  assert.equal(await ev("$q('#planA10 [data-summary]').dataset.truncated"),'true');
  console.log('PASS 320 px, original planner handoff and visible dense-route truncation',await ev("$q('#planA10 [data-summary]').dataset.elapsed"));
  await size(390,844);
  await ev("$q('#planA10 [data-door]').open=true");
  await compare({earliest:'19:24',latest:'23:55',offset:'0',firstPlace:'西单',lastPlace:'人民广场'});
  assert.match(await text(row),/G35/);
  assert.match(await text(row),/晚于末班/);
  assert.match(await text(row),/地铁估算/);
  await ev(dom(row)+".querySelector('details').open=true;"+dom(row)+".scrollIntoView({block:'start'})");
  await fits();await shot('last-metro');
  await click(save);
  assert.equal(await ev("!!$q('#basisA10 [data-a10=board]')"),false,'a missed metro is not verified');
  await close('basisA10');
  await click(f('door'));await compare({from:'杭州东',to:'天津西',earliest:'07:54',latest:'15:20',offset:'0'});
  assert.match(await text(out),/上海南/);assert.match(await text(out),/上海虹桥/);assert.match(await text(out),/间隔 71 分/);
  await ev("window.dispatchEvent(new Event('fare14expired'))");
  assert.match(await text(out),/重新比较/);
  assert.equal(await ev("$all('#planA10 [data-result]').length"),0);
  console.log('PASS local first and final metro, last train warning, cross-city station pair, expired price invalidation');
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
  if(path.dirname(profile)===path.resolve(os.tmpdir())&&path.basename(profile).startsWith('tiecheng-plans-')){
    fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:250});
  }
});
