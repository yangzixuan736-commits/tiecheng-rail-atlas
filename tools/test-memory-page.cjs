// Node 22+, local Chromium. Pass an optional directory for screenshots and measurement output.
// No real Android bridge, GTFS endpoint, production profile or credentials are used.
'use strict';
const {spawn}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const chrome=process.env.CHROME_BIN||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'chromium');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'tiecheng-memory-'));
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
  await ev(`window.sample09=(id,day='2026-12-11',extra={})=>({id,day,train:'G'+id,from:'北京南',to:'南京南',deadline:'',footprint:{from:'北京南',to:'南京南',model:'CR400AF',line:'',km:100},...extra});
  window.total09=(rows,year='')=>{const s=journalFacts08(year,rows);return [s.rides,s.km,s.cities.size,s.models.size,s.withModel,s.withKm]};`);
  assert.deepEqual(await ev("total09([])"),[0,0,0,0,0,0]);
  assert.deepEqual(await ev(`(()=>{
    const a=sample09(1),b=sample09(2),c=sample09(3);
    localStorage.setItem('tc-state13',JSON.stringify({3:{key:JSON.stringify([3,c.day,c.from,c.to,c.train]),state:4}}));
    const result=total09([a,a,b,c,sample09(4,''),sample09(5,'2026-12-31'),sample09(6,'2026-02-30'),sample09(7,undefined,{footprint:null})]);
    localStorage.removeItem('tc-state13');return result;
  })()`),[2,200,2,1,2,2]);
  assert.deepEqual(await ev("total09([sample09(8,'2025-12-31'),sample09(9,'2026-01-01',{footprint:{from:'北京南',to:'上海虹桥',model:'车型未知'}})],'2026')"),[1,0,2,0,0,0]);
  console.log('PASS zero, confirmed only, duplicate, separate journeys, invalid date, cancellation, year and unknown values');
  const close=id=>ev("closeRailDialog(document.getElementById("+JSON.stringify(id)+"))");
  await ev(`window.one09=sample09(11,'2025-12-31',{train:'',card:{dep:'07:00',arr:'08:00',carriage:'SYNTH-CAR',seat:'SYNTH-SEAT',gate:'SYNTH-GATE'}});
  one09.footprint.line='other';
  window.two09={...one09,id:12,card:{dep:'15:00',arr:'16:30'},footprint:{...one09.footprint,model:'CR400BF',km:55.5}};
  window.merge09=(trips,src)=>planBackupMerge({trips,favorites:[]},readBackupDocument(JSON.stringify(src)));
  window.back09=merge09([],[one09,two09]);`);
  assert.deepEqual(await ev('total09(back09.trips)'),[2,155.5,2,2,2,2]);
  assert.deepEqual(await ev('merge09(back09.trips,[two09,one09]).counts.footprints'),{added:0,updated:0,duplicate:2});
  assert.equal(await ev('merge09([one09],[two09]).trips.length'),2);
  assert.equal(await ev("merge09([one09],[{...one09,deadline:'12:01'}]).trips.length"),1);
  assert.equal(await ev("merge09([],[one09,one09]).trips.length"),1);
  assert.equal(await ev("merge09([],[one09,{...one09,id:13}]).trips.length"),2);
  assert.deepEqual(await ev('merge09([two09,one09],[one09,two09]).targets'),[1,0]);
  console.log('PASS v1 and legacy merge by ride, two on same route, repeated import and reversed binding');
  await ev("explore18.memoir()");
  assert.equal(await ev("$q('#rl18Memoir [data-rail18=share]').disabled"),true);
  await close('rl18Memoir');
  await ev("persist([{...one09,footprint:null}]);go('trips')");
  const form='#trip-card-11 .diaryDetails form[onsubmit*=saveFootprint]';
  const editRide=async(to,km,model)=>{
    await ev(dom(form)+".closest('details').open=true");
    for(const [name,value] of Object.entries({to,km,model}))await field(form+' [name='+name+']',value);
    await click(form+' [type=submit]');
  };
  await editRide('南京南','100','cr400af');
  await editRide('南京南','100','cr400af');
  assert.deepEqual(await ev('total09(record)'),[1,100,2,1,1,1]);
  await editRide('上海虹桥','','未知');
  assert.deepEqual(await ev('total09(record)'),[1,0,2,0,0,0]);
  await ev('passport11.open()');
  assert.match(await text('#passport11'),/车型未知/);
  assert.match(await text('#passport11'),/里程未知/);
  await shot('unknown');await close('passport11');
  await ev("window.realWrite09=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='tc-trips')throw new DOMException('full','QuotaExceededError');return realWrite09.call(this,k,v)}");
  await editRide('南京南','123','CR400AF');
  assert.deepEqual(await ev('total09(record)'),[1,0,2,0,0,0]);
  await ev('Storage.prototype.setItem=realWrite09');
  await click(form+' [onclick*=removeFootprint]');
  assert.deepEqual(await ev('total09(record)'),[0,0,0,0,0,0]);
  console.log('PASS confirm twice, edit, unknown, storage full, undo without losing the trip');
  await ev("openReplay16()");
  assert.match(await text('#replay16'),/暂无已确认足迹/);
  await close('replay16');
  await ev("window.restore09=()=>showBackupPreview(readBackupDocument(JSON.stringify([one09,two09])));restore09()");
  await click('#backupPreview [data-confirm]');
  await waitFor("record.length===2");
  assert.deepEqual(await ev('total09(record)'),[2,155.5,2,2,2,2]);
  assert.deepEqual(await ev('total09(readBackupDocument(JSON.stringify(backupPayload())).trips)'),[2,155.5,2,2,2,2]);
  await ev("restore09()");await click('#backupPreview [data-confirm]');
  await waitFor("!$q('#backupPreview[open]')");
  assert.equal(await ev('passport11.summarize(record).rides.length'),2);
  await ev("openShareCard(11)");
  assert.doesNotMatch(await text('#shareCard .sharePaper'),/2025|SYNTH/);
  await close('shareCard');
  await ev("openReplay16(11)");
  await waitFor("$q('#replay16 .xContent16').innerText.length>12");
  assert.match(await text('#replay16'),/示意|资料不足|停站/);
  await shot('history');await close('replay16');
  console.log('PASS private backup restoration, repeat import, zero and historical replay, sharing defaults');
  const dir=fs.mkdtempSync(path.join(profile,'saves-'));
  await call('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir});
  await ev(`window.print09=[];const originalText09=CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText=function(...args){print09.push(String(args[0]));return originalText09.apply(this,args)};`);
  const preview='#preview09';
  async function inspect(name,kind='png'){
    await waitFor("$q('#preview09 img')?.naturalWidth>0 && !$q('#preview09 [data-save]').disabled");
    const data=Buffer.from((await ev("$q('#preview09 img').src")).split(',')[1],'base64');
    const target=fs.mkdtempSync(path.join(dir,'card-'));
    await call('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:target});
    await click('#preview09 [data-save]');
    let file;
    for(let i=0;i<90&&!file;i++){
      await delay(85);
      file=fs.readdirSync(target).find(f=>f.endsWith('.'+kind));
    }
    assert.ok(file,'download '+name);
    const bytes=fs.readFileSync(path.join(target,file));
    assert.ok(bytes.equals(data),'saved file must equal preview');
    assert.doesNotMatch(bytes.toString('latin1'),/SYNTH|2025-12-31|Exif|GPSLatitude|XMP|2025:12:31/);
    if(kind==='png'){
      const chunks=[],parts=[];
      assert.equal(bytes.toString('hex',0,8),'89504e470d0a1a0a');
      for(let i=8;i<bytes.length;){
        const n=bytes.readUInt32BE(i),key=bytes.toString('ascii',i+4,i+8);
        assert.ok(['IHDR','IDAT','IEND','sRGB','pHYs','gAMA','cHRM'].includes(key),key);
        if(key==='IDAT')parts.push(bytes.subarray(i+8,i+8+n));else chunks.push(key);
        i+=12+n;
      }
      assert.ok(require('node:zlib').inflateSync(Buffer.concat(parts)).length>300000);
      assert.equal(chunks.at(-1),'IEND');
      console.log('PNG',name,bytes.readUInt32BE(16),bytes.readUInt32BE(20),chunks.join('/'),bytes.length);
    }else assert.equal(bytes.toString('ascii',0,6),'GIF89a');
    if(output)fs.writeFileSync(path.join(output,name+'.'+kind),bytes);
    await close('preview09');
  }
  await ev("explore18.sign()");
  const sign='#rl18Sign ',send='[data-rail18=share]';
  await field(sign+'input','龘');
  assert.equal(await ev(dom(sign+send)+'.disabled'),true);
  await field(sign+'input','北京山河南京上海');
  assert.match(await text(sign+'[role=status]'),/仅拼字/);
  assert.match(await text(sign+'[role=status]'),/已到访/);
  await shot('spelling');
  await click(sign+send);await waitFor("$q('#preview09 img')?.naturalWidth>0");
  await shot('preview');await click('#preview09 [data-cancel]');
  assert.deepEqual(fs.readdirSync(dir),[]);
  await click(sign+send);await inspect('postcard');await close('rl18Sign');
  await ev("print09=[];explore18.memoir()");
  assert.ok((await ev("print09")).includes('155.5 km'));
  assert.doesNotMatch(await ev("print09.join('|')"),/SYNTH|2025-12-31|北京|南京|07:00|15:00|CR400/);
  await click('#rl18Memoir '+send);await inspect('memoir');await close('rl18Memoir');
  console.log('PASS no invented station, 8 characters, visited versus spelling, cancellation, local PNG and metadata');
  await ev("openReplay16(11)");
  await waitFor("!!$q('#replay16 [data-x16=poster]')");
  await click('#replay16 [data-x16=poster]');await inspect('journey');await close('replay16');
  await ev("openReplay14()");
  await click('#replay14 [data-action=png]');await inspect('annual');
  await click('#replay14 [data-action=gif]');await inspect('annual','gif');
  await close('replay14');
  await ev("openJournal08()");
  await click('#jPreview');await click('#jShare button');await inspect('journal');await close('journal08');
  console.log('PASS offline journey poster, yearly still and animation, annual report');
  await ev(`window.exports09=[];window.RailAndroid={
    saveCardImage:()=>{exports09.push('save');return false},
    shareCardImage:()=>exports09.push('share')
  };explore18.sign();`);
  await field(sign+'input','香港西九龙');
  await ev(`for(const opt of $all('#rl18Sign select')){
    opt.value='香港西九龙';opt.dispatchEvent(new Event('change'));
    if(opt.value!=='香港西九龙')throw Error('missing long name');
  }`);
  await click(sign+send);await waitFor("$q('#preview09 img')?.naturalWidth>0");
  assert.deepEqual(await ev('exports09'),[]);
  await shot('long-name');
  await click('#preview09 [data-save]');
  assert.match(await text('#preview09 [role=status]'),/未启动/);
  await click('#preview09 [data-share]');
  assert.deepEqual(await ev('exports09'),['save','share']);
  assert.doesNotMatch(await text('#preview09'),/已分享|已保存/);
  await close('preview09');await close('rl18Sign');
  await ev("delete window.RailAndroid");
  await ev("openJournal08();removeFootprint(11)");
  assert.deepEqual(await ev('total09(record)'),[1,55.5,2,1,1,1]);
  assert.equal(await ev("!!$q('#journal08[open]')"),false);
  console.log('PASS long station name, explicit bridge calls only, save rejection, no false success, stale view invalidation');
  await ev("document.getElementById('trip-card-12').scrollIntoView()");
  await click('#trip-card-12 [data-again]');
  await click('#again09 [data-create]');
  assert.deepEqual(await ev("[record.length,...total09(record)]"),[3,1,55.5,2,1,1,1]);
  const otherId=await ev('record.at(-1).id');
  assert.equal(await ev("record.at(-1).card?.seat||record.at(-1).footprint||null"),null);
  const other='#trip-card-'+otherId+' .diaryDetails form[onsubmit*=saveFootprint]';
  await ev(dom(other)+".closest('details').open=true");
  await click(other+' [type=submit]');
  assert.deepEqual(await ev('total09(record)'),[2,55.5,2,1,1,1]);
  assert.deepEqual(await ev('total09(merge09([],backupPayload().trips).trips)'),[2,55.5,2,1,1,1]);
  assert.equal(await ev("confirmedRides09([sample09(66,'2026-12-01',{footprint:{from:'乌鲁木齐',to:'兰州西'}})]).length"),1);
  assert.equal(await ev("journalFacts08('',[sample09(66,'2026-12-01',{footprint:{from:'乌鲁木齐',to:'兰州西'}})]).dots.length"),2);
  console.log('PASS separate same-day boarding, no inherited private fields, legacy round trip and locally known station dots');
  await ev(`window.group09=async()=>{
    const set=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
    set('tc-models08',['CRH380A']);
    const visits=confirmedRides09();
    const links=visits.map((t,i)=>[JSON.stringify([t.id,t.day,t.footprint.from,t.footprint.to]),i?'京沪通道':'京哈～京港澳通道']);
    set('tc-corridors11',links);
    const raw=await archive13.pack(['map','models'],[]);
    if(raw.trips.some(t=>t.card.seat||t.card.carriage||t.card.gate))throw Error('private card details in collection');
    const saved=JSON.stringify(raw);set('tc-corridors11',[]);
    persist([...record].reverse().map(t=>({...t,footprint:null})));
    await archive13.preview(saved);
    return links;
  };`);
  const bindings=await ev("group09()");
  assert.deepEqual(await ev('total09(record)'),[0,0,0,0,0,0]);
  assert.deepEqual(await ev("Array.from(garage16.flags([{model:'CR400AF',thumb:'fixture'}]).values(),v=>v.auto)"),[[true,false,false],[false,true,false]]);
  await click('#merge13 section .primary');
  await waitFor("!$q('#merge13[open]')");
  assert.deepEqual(await ev('total09(record)'),[2,55.5,2,1,1,1]);
  assert.deepEqual(await ev("JSON.parse(localStorage.getItem('tc-corridors11'))"),bindings);
  const cancelled=await ev(`(async()=>{
    const t=record.find(t=>t.id===12),key=rideKey14(t);
    localStorage.setItem('tc-state13',JSON.stringify({12:{key,state:4}}));
    const o=await archive13.pack(['map'],[]);
    localStorage.removeItem('tc-state13');
    return o.trips.map(t=>t.id);
  })()`);
  assert.deepEqual(cancelled,[otherId]);
  await ev("medal15.ticket(11)");
  assert.equal(await ev("$q('[data-stamp16]').disabled"),true);
  assert.equal(await ev("$all('#ticket15 input:checked').length"),0);
  await close('ticket15');
  await ev("medal15.ticket(12)");
  assert.equal(await ev("$q('[data-stamp16]').disabled"),false);
  await close('ticket15');
  await ev("openShareCard(11)");
  await click('#shareCard [data-action=image]');
  await inspect('itinerary');
  await close('shareCard');
  console.log('PASS restored collection, reversed bindings, canceled ride excluded, independent observations and private ticket defaults');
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
  if(path.dirname(profile)===path.resolve(os.tmpdir())&&path.basename(profile).startsWith('tiecheng-memory-')){
    fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:250});
  }
});
