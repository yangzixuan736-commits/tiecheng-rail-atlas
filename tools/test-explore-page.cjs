// Node 22+, local Chromium. Pass an optional directory for screenshots and measurement output.
// No real Android bridge, GTFS endpoint, production profile or credentials are used.
'use strict';
const {spawn}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const chrome=process.env.CHROME_BIN||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'chromium');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'tiecheng-explore-'));
const output=process.argv[2]&&path.resolve(process.argv[2]);
// --baseline accepts a local copy of the pre-change assets for the standalone chart benchmark.
const assets=process.argv[3]==='--baseline'&&process.argv[4]?path.resolve(process.argv[4]):path.join(__dirname,'../app/src/main/assets');
const url=pathToFileURL(path.join(assets,'index.html')).href;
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
  assert.equal(await ev('navigator.onLine'),false);
  const day='2026-12-18',from='北京南',to='上海虹桥';
  if(!process.argv.includes('--baseline')){
    assert.equal(await ev("Object.keys(photos).length"),20);
    assert.equal(await ev(`Object.keys(photos).every(k=>{
      const t=document.createElement('template');t.innerHTML=photoBlock(k);
      const links=[...t.content.querySelectorAll('a')];
      return links.length===2&&links.every(a=>a.protocol==='https:')&&links[0].hostname==='creativecommons.org';
    })`),true,'all photoBlock source and license links must be supported by the HTTPS-only WebView bridge');
    console.log('PASS 20 local series credit links use Android-supported HTTPS');
  }
  const sample=await ev(`(()=>{
    const names=atlas12.full(atlas12.routes[0]);
    return [false,true].map(reverse=>{
      const a=explore18.runs('${day}',names,reverse);
      const row=r=>[r.code,r.start,r.end,r.calls.map(c=>c.name)];
      return {count:a.length,first:row(a[0]),ninth:row(a[8])};
    });
  })()`);
  console.log('SAMPLE',JSON.stringify(sample));
  // Warm lookup index, two warm-up iterations. Force layout, exclude later frames and the time to close.
  const measure=async arg=>ev(`(async()=>{
    const times=[];let nodes,curves,summary;
    for(let j=-2;j<15;j++){
      const t=performance.now();
      explore18.diagram(${arg});
      const d=$q('#rl18Chart[open]');
      d.getBoundingClientRect();
      const ms=performance.now()-t;
      if(j>=0)times.push(ms);
      nodes=d.querySelectorAll('*').length;curves=d.querySelectorAll('[data-run]').length;
      summary=d.querySelector('[role=status]').textContent;
      await new Promise(resolve=>{d.addEventListener('close',()=>resolve(),{once:true});closeRailDialog(d)});
    }
    times.sort((a,b)=>a-b);
    return {medianMs:+times[7].toFixed(2),p90Ms:+times[13].toFixed(2),nodes,curves,summary};
  })()`);
  const base=await measure('');console.log('BENCH standard',JSON.stringify(base));
  await delay(240);assert.equal(base.curves,8);
  if(process.argv.includes('--baseline')){assert.deepEqual(errors,[]);return;}
  const outbound={id:48,train:'G1',from,to,day,deadline:'',card:{dep:'06:30',arr:'11:24',arrDay:day}};
  const target=await measure(JSON.stringify(outbound));
  console.log('BENCH journey',JSON.stringify(target));
  await delay(240);
  if(output){
    fs.mkdirSync(output,{recursive:true});
    fs.writeFileSync(path.join(output,'measure.json'),JSON.stringify({base,target,sample},null,2)+'\n');
  }
  const chart='#rl18Chart[open] ',selected=chart+'.rTabs18 [aria-pressed=true]';
  await ev('explore18.diagram('+JSON.stringify(outbound)+')');await delay(200);
  assert.equal(await ev(dom(chart+'[name=dir]')+'.value'),'out','forward booking should select only the outbound direction');
  const pick=async(code,dir,original=true)=>{
    const current=await text(selected);
    assert.equal(current.split(/\s/)[0],code);
    assert.equal(current.includes('原行程'),original);
    assert.equal(await ev(dom(chart+'[name=dir]')+'.value'),dir);
    assert.equal(await ev(dom(chart+'input')+'.value'),day);
  };
  const action=(s,k)=>s+'[data-rail18="'+k+'"]';
  const back=async()=>{
    assert.equal(await ev("window.backToHome()"),true);await delay(175);
  };
  const change=async(k,v)=>{
    await ev("(()=>{const b="+dom(chart+'[name='+k+']')+";b.value="+JSON.stringify(v)+";b.dispatchEvent(new Event('change'))})()");
    await delay(80);
  };
  const open=async t=>{
    await ev('explore18.diagram('+JSON.stringify(t)+')');await delay(165);
  };
  const view=async s=>{
    await ev(dom(s)+".scrollIntoView({block:'center',behavior:'instant'})");await delay(155);
  };
  const state=()=>ev(`(()=>{
    const d=$q('#rl18Chart'),q=s=>d.querySelector(s),p=q('.rScroll18');
    return [$all('#rl18Chart select').map(el=>el.value),q('input').value,q('output').textContent,
      q('[aria-pressed=true]')?.textContent,d.scrollTop,p.scrollLeft,p.scrollTop,q('[data-cursor18]').innerText];
  })()`);
  const detail=chart+'article',map='#rl18Segment[open] ',hub='#rl18Hub[open] ',models='#rl18Models[open] ';
  const stopNames=()=>ev("$all('#rl18Chart article .rCalls18 b').map(b=>b.innerText)");
  const count=async s=>ev('$all('+JSON.stringify(s)+').length');
  const fits=async s=>assert.ok(await ev(dom(s)+'.scrollWidth<='+dom(s)+'.clientWidth+1'),s+' overflow');
  await pick('G1','out');
  assert.deepEqual(await stopNames(),['北京南','沧州西','德州东','曲阜东','南京南','苏州北','上海虹桥']);
  assert.match(await text(detail),/上车 06:30 发[\s\S]+下车 11:24 到/);
  assert.match(await text(chart+'[data-credit18]'),/2026-12-15.*Jeremy Gao.*CC BY 4.0/);
  assert.equal(await count(chart+'[data-end]'),2);
  // Exercise a scroll position where the chart's sticky time axis intersects the dialog toolbar.
  const toolbarClear=await ev(`(()=>{
    const d=$q('#rl18Chart'),box=s=>d.querySelector(s).getBoundingClientRect();
    const close=box('.toolHeader08 button'),x=close.left+close.width/2,y=close.top+close.height/2;
    d.scrollTop+=box('.rTicks18').top-y+8;
    const h=box('.rTicks18'),visible=document.elementFromPoint(x,y)?.closest('.toolHeader08 button');
    d.scrollTop=0;
    return h.top<=y&&h.bottom>y&&!!visible;
  })()`);
  assert.ok(toolbarClear,'time axis must not cover the close control');
  console.log('PASS sticky time axis stays below the dialog toolbar');
  assert.equal(await count(chart+'[data-run]'),8);
  await fits('#rl18Chart');await shot('01-forward');await view(detail);await shot('02-calls');
  console.log('PASS selected G1, 7 planned stops, sources, both endpoints');
  await back();

  // Existing standalone entry points must not interpret a click event as a trip or a station.
  await ev('explore18.museum()');
  await click(action('#rl18Museum ','hub'));
  assert.equal(await count(hub+'canvas'),1,'independent hub still opens');
  assert.equal(await ev(dom(hub+'select')+'.disabled'),false);
  assert.equal(await count(hub+'select:first-child option'),4);
  await back();await back();
  await ev('explore18.open()');await click(action('#rl18Open ','0'));
  assert.equal(await count(chart+'.rTrip18'),0);
  assert.equal(await ev(dom(chart+'[name=dir]')+'.value'),'all');
  await back();await back();
  console.log('PASS existing standalone hub and diagram');
  // Refuse a real map request in the browser via its error callback. No real location is read.
  await ev(`window.requests08=0;window.confirm=()=>true;
    Object.defineProperty(navigator,'geolocation',{configurable:true,value:{
      watchPosition(ok,fail){requests08++;setTimeout(()=>fail({code:1}),1);return 11;},
      clearWatch(){},getCurrentPosition(){requests08++;throw Error('unexpected GPS');}
    }});
    selectTab('atlas')`);
  await delay(360);await click('[data-act15=location]');await delay(200);
  assert.equal(await ev('requests08'),1);
  assert.equal(await ev(dom('[data-act15=location]')+".getAttribute('aria-pressed')"),'false');
  await ev("selectTab('plan')");
  const originalMap=await ev("JSON.stringify([map15.snapshot(),camera])");
  await open(outbound);
  await click(action(chart,'map'));
  assert.match(await text(map+'.rLab18'),/位置示意[\s\S]+未使用设备定位[\s\S]+OpenStreetMap[\s\S]+ODbL[\s\S]+Natural Earth/);
  assert.equal(await ev(dom(map+'canvas')+'.hidden'),false);
  assert.equal(await count(map+'.rCalls18 span'),7);
  await fits('#rl18Segment');await shot('03-offline-map');await back();
  assert.equal(await ev("JSON.stringify([map15.snapshot(),camera])"),originalMap);
  console.log('PASS offline and denied geolocation, shared map, no preset or camera changes');

  await click(action(chart,'call0'));
  assert.match(await text(hub+'.rLab18'),/北京南站[\s\S]+车站教学示意[\s\S]+现场路线以车站指引为准/);
  await waitFor(dom(hub+'img')+'.naturalWidth>0');
  assert.match(await text(hub+'[data-photo]'),/Max Farrell.*CC BY-SA 3.0/);
  assert.equal(await ev(dom(hub+'canvas')+'.hidden'),false);
  await shot('04-hub');await click(action(hub,'hall'));await delay(280);
  assert.match(await text('#hub13'),/弧顶天光/);
  await back();await back();
  await click(action(chart,'call6'));assert.equal(await ev(dom(hub+'select')+'.value'),'1');
  assert.match(await text(hub+'[data-photo]'),/bergmann.*CC BY-SA 3.0/);await back();
  await click(action(chart,'call1'));
  assert.match(await text(hub+'.rLab18'),/沧州西站[\s\S]+暂未收录教学模型/);
  assert.equal(await count(hub+'canvas'),0);await shot('05-no-hub');await back();
  console.log('PASS Beijing and Shanghai exact hub, teaching hall, credits and missing Cangzhou West model');

  await click(action(chart,'models'));
  assert.equal(await ev(dom(models+'input')+'.value'),'');
  assert.match(await text(models+'.rLab18'),/没有当日配属依据/);
  assert.equal(await count('#garage16[open]'),0);
  const inspect=async name=>{
    await field(models+'input',name);
    const idx=await ev("$all('#rl18Models .rPair18 button').findIndex(b=>b.textContent==="+JSON.stringify(name)+")");
    assert.ok(idx>=0,name);await click(action(models,'model'+idx));
  };
  await inspect('CR400AF');await waitFor(dom(models+'img')+'.naturalWidth>0');
  assert.match(await text(models+'article'),/CR400AF[\s\S]+TrainGuyHK102[\s\S]+CC0/);
  await view(models+'article');await shot('06-model');await click(action(models,'garage'));await delay(390);
  assert.match(await text('#garage16 [data-slot="0"]'),/CR400AF/);
  await back();await back();await pick('G1','out');
  assert.equal(await ev('requests08'),1);
  console.log('PASS optional search only, manually selected CR400AF, credited series photo, original garage');

  await change('dir','in');await pick('G532','in',false);
  await change('dir','all');await pick('G1','all');
  await change('space','2');await change('zoom','4');
  await click(action(chart,'next'));await click(action(chart,'r2'));
  await ev(`const sc=$q('#rl18Chart .rScroll18');sc.scrollLeft=160;sc.scrollTop=180;
    sc.dispatchEvent(new MouseEvent('click',{clientX:190,bubbles:true}));`);
  await view(detail);
  const saved=await state();
  assert.ok(saved[4]>50&&saved[5]>50&&saved[6]>50&&saved[7].length>0,JSON.stringify(saved));
  for(const k of ['map','compare','call0','models']){
    await click(action(chart,k));await back();assert.deepEqual(await state(),saved,k+' return');
  }
  await click(action(chart,'reset'));await pick('G1','out');
  assert.deepEqual((await state())[0].slice(-2),['4','2']);
  await back();
  console.log('PASS direction, page, selection, cursor, both zoom axes and all three scroll offsets on back');

  // A simulated one-shot device fix in the main map is explicitly labelled and cleared.
  const deviceLabel=await ev(`(async()=>{
    const printed=[],old=CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText=function(s,...a){if(s==='设备单次定位')printed.push(s);return old.call(this,s,...a)};
    const denied=navigator.geolocation.watchPosition;
    navigator.geolocation.watchPosition=ok=>{setTimeout(()=>ok({coords:{latitude:39.865,longitude:116.38,accuracy:60}}),2);return 12};
    selectTab('atlas');
    const button=$q('[data-act15=location]');
    button.click();await new Promise(r=>setTimeout(r,400));button.click();
    navigator.geolocation.watchPosition=denied;CanvasRenderingContext2D.prototype.fillText=old;
    return printed.length>0&&button.getAttribute('aria-pressed')==='false';
  })()`);
  assert.ok(deviceLabel);
  await ev("selectTab('plan')");
  console.log('PASS synthetic main map device label and clearing the fix');

  const missingModel=await ev("fleet.find((r,i)=>!fleet15.profile(i)).n");
  await open(outbound);await click(action(chart,'models'));await inspect(missingModel);
  assert.match(await text(models+'article'),/目录标注速度[\s\S]+暂无可用三维模型/);
  assert.equal(await count(action(models,'garage')),0);await back();await back();
  console.log('PASS catalog entry without a renderable model keeps its own parameters');
  const inbound={train:'G670',from:to,to:from,day};
  const book={v:1,active:'rail',plans:[{id:'rail',title:'京沪测试',budget:null,items:[
    {id:'out',kind:'铁路',title:'G1',from,to,start:day+'T06:30',end:day+'T11:24',cost:null},
    {id:'in',kind:'铁路',title:'G670',from:to,to:from,start:day+'T09:43',end:day+'T15:51',cost:null},
    {id:'walk',kind:'步行',title:'步行',from:'',to:'',start:day+'T16:20',end:day+'T16:30',cost:null}
  ]}],watch:[],claims:[]};
  await ev("localStorage.setItem('tc-planner18',"+JSON.stringify(JSON.stringify(book))+");go('plan')");
  await click('[data-work07]');await view('#planner18 [data-x18=chart1]');
  const boardTop=await ev("$q('#planner18').scrollTop");
  assert.equal(await count('#planner18 [data-x18^=chart]'),2);
  await click('#planner18 [data-x18=chart1]');await pick('G670','in');
  assert.match(await text(chart+'output'),/^9–16 \/ 31$/);
  assert.match(await text(detail),/上海虹桥 → 北京南[\s\S]+09:43 发[\s\S]+15:51 到/);
  assert.equal(await ev(dom(chart+'.rScroll18')+'.scrollTop>0'),true);
  await view(chart+'.rTabs18');await shot('07-reverse');
  await back();assert.equal(await ev("$q('#planner18').scrollTop"),boardTop);
  assert.equal(await ev("document.activeElement.dataset.x18"),'chart1');
  assert.equal(await ev("localStorage.getItem('tc-planner18')"),JSON.stringify(book));
  await click('#planner18 [data-x18=chart0]');await pick('G1','out');await back();await back();
  console.log('PASS actual workbench entries, reverse G670 in second group, original board focus, scroll and data');

  assert.equal(await ev('persist('+JSON.stringify([outbound])+')'),true);
  const savedData=await ev('localStorage.getItem(backupKeys.trips)');
  await ev("go('plan')");await delay(200);await click('[data-upcoming]');
  await click('#trip-card-48 .tools17 summary');
  const ticket='#trip-card-48 [onclick^="explore18.diagram"]';
  await view(ticket);const top=await ev('window.scrollY');
  await click(ticket);await pick('G1','out');await back();
  assert.equal(await ev('window.scrollY'),top);
  await click('#trip-card-48 [onclick^="light18.cabin"]');
  await click('#cabin18 [onclick^="explore18.diagram"]');await pick('G1','out');await back();await back();
  assert.equal(await ev('localStorage.getItem(backupKeys.trips)'),savedData);
  await ev("go('plan');trip="+JSON.stringify({from,to,train:'G1',day,deadline:''})+";confirmTrip()");
  await click('button[onclick*="currentConfirmation()"][onclick*="explore18.diagram"]');
  await pick('G1','out');await back();
  console.log('PASS saved ticket, context menu and confirmed search, preserved scroll and original local record');

  const unlisted={train:'G2',from,to,day};
  await open(unlisted);
  assert.match(await text(chart+'[role=status]'),/未收录原车次/);
  assert.equal(await count(selected),0);assert.equal(await count(chart+'[data-run]'),0);
  assert.match(await text(chart+'.rTrip18'),/G2.*北京南.*上海虹桥/);
  await shot('08-unlisted');await click(action(chart,'browse'));await pick('G531','out',false);
  await click(action(chart,'reset'));assert.equal(await count(selected),0);await back();
  for(const [args,note] of [[{day:'2026-02-30'},/有效的上车日期/],[{day:'2031-12-18'},/超出/],
    [{from:'',to:'上海虹桥'},/缺少完整/],[{from:'上海虹桥'},/不同车站/],[{train:''},/未指定/]]){
    await open({...outbound,...args});
    assert.match(await text(chart+'[role=status]'),note);
    assert.equal(await count(selected),0);await back();
  }
  await open({...outbound,from:'北京南站',to:'南京南站'});
  assert.deepEqual(await stopNames(),['北京南','沧州西','德州东','曲阜东','南京南']);
  assert.match(await text(detail),/10:13 到/);await back();
  console.log('PASS absent same-day code, invalid/out-of-range dates, incomplete selection and exact subsegment');

  await open({train:'D11',from:'明光',to:'杭州',day});
  assert.match(await text(chart+'[role=status]'),/参考线路未收录/);
  assert.match(await text(detail),/始发日 2026-12-17[\s\S]+05:52 发[\s\S]+11:20 到/);
  await click(action(chart,'compare'));
  assert.equal(await ev("$q('#ex17Compare input').value"),'2026-12-17');await back();await back();
  await open({train:'D11',from:'北京南',to:'杭州',day:'2026-12-17'});
  assert.match(await text(detail),/11:20\+1 到/);await back();
  console.log('PASS missing reference corridor, D11 late boarding, originating date to comparison and next-day arrival');

  await open(outbound);await change('zoom','2');await click(action(chart,'map'));
  // Only in this temporary context. Exercise the app's actual index builder, event and source attribution.
  await ev(`window.built08=national10;
    window.switch08=feed=>{national10=feed;window.GTFS10=feed.data;dispatchEvent(new Event('schedule11change'))};
    const reduced08={...built08.data,trips:built08.data.trips.filter(t=>t[0]!=='G1'),releaseDigest:'sha256:'+'a'.repeat(64)};
    switch08(createNational10(reduced08))`);
  assert.match(await text(map+'.rLab18'),/已切换/);assert.equal(await count(map+'canvas'),0);await back();
  assert.equal(await count(selected),0);assert.match(await text(chart+'[data-credit18]'),/aaaaaaaa/);
  assert.match(await text(chart+'[role=status]'),/已切换.*未收录/);
  assert.equal(await count(chart+'.rCalls18 button'),0);
  await shot('09-switched-test');await ev('switch08(built08)');await pick('G1','out');
  assert.equal(await ev(dom(chart+'[name=zoom]')+'.value'),'2');
  assert.doesNotMatch(await text(chart+'[data-credit18]'),/aaaaaaaa/);
  await click(action(chart,'call0'));await ev("switch08({...built08,failed:true})");
  assert.match(await text(hub+'[data-visit18]'),/已切换/);await back();
  assert.match(await text(chart+'[role=status]'),/加载失败/);
  assert.equal(await count(selected),0);await ev('switch08(built08)');await pick('G1','out');await back();
  assert.equal(await ev('localStorage.getItem(backupKeys.trips)'),savedData);
  assert.equal(await ev("localStorage.getItem('tc-planner18')"),JSON.stringify(book));
  console.log('PASS same-version feed replacement, stale detail cleared, failure and recovery; records unchanged');

  await size(320,680);
  await ev(`window.ResizeObserver=undefined;window.SVGSVGElement=undefined;
    HTMLCanvasElement.prototype.getContext=()=>null;window.STATION_PHOTOS['北京南'].img='';
    photos.CR400AF.img='data:image/png;base64,AAAA'`);
  await open(outbound);
  await fits('#rl18Chart');assert.match(await text(chart+'[data-cursor18]'),/绘制不可用/);
  assert.equal((await stopNames()).length,7);
  await click(action(chart,'map'));assert.match(await text(map+'[role=status]'),/绘图能力不足/);
  assert.equal(await count(map+'.rCalls18 span'),7);await back();
  await click(action(chart,'call0'));
  assert.match(await text(hub+'.rLab18'),/椭圆形屋盖[\s\S]+无法绘制[\s\S]+暂无可用照片/);
  await shot('10-no-drawing');await back();
  await click(action(chart,'models'));await inspect('CR400AF');
  await waitFor(dom(models+'[data-photo]')+".textContent.includes('暂无可用照片')");
  assert.match(await text(models+'article'),/4M4T[\s\S]+暂无可用三维模型/);
  assert.equal(await count(action(models,'garage')),0);await back();await back();
  console.log('PASS 320 px, absent SVG, ResizeObserver and canvas, missing and undecodable photos, text alternatives');
  assert.equal(await count('dialog[open]'),0);
  assert.equal(await ev('requests08'),1);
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
  if(path.dirname(profile)===path.resolve(os.tmpdir())&&path.basename(profile).startsWith('tiecheng-explore-')){
    fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:250});
  }
});
