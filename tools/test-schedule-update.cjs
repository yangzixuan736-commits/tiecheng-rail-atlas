// Node 22+, local Chromium. Optional arguments: screenshot directory and pinned original ZIP.
// No real Android bridge, GTFS endpoint, production profile or credentials are used.
'use strict';
const {spawn}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const chrome=process.env.CHROME_BIN||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'chromium');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'tiecheng-schedule-'));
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
  if(process.argv[3])await verifyPinned(process.argv[3]);
  const base='2026-12-15',a='2026-12-16',b='2026-12-17';
  const t1=fixture('16'),t2=fixture('17','06:32'),t3=fixture('18','06:33');
  const zip1=archive(t1),zip2=archive(t2),zip3=archive(t3);
  const one=release(16,zip1),two=release(17,zip2),three=release(18,zip3);
  const run=action=>ev('schedule11.run('+JSON.stringify(action)+')');
  const note=()=>ev("$test('.su11 .result11').textContent");
  const snap=()=>ev('snapshot()');
  const stub=(fn,...args)=>ev(fn+'(...'+JSON.stringify(args)+')');
  const useWeb=(meta,mode='')=>stub('mockWeb',meta,mode);
  const useNative=(meta,tables,mode='')=>stub('mockNative',meta,tables,mode);
  const supply=bytes=>stub('provide',bytes.toString('base64'));
  const clicks=action=>ev('$test(".su11 [data-sched='+action+']").click()');
  let step=0;
  async function restart(){
    await load(url+'?a04='+ ++step);
    await ev('('+localPage.toString()+')()');
  }
  await restart();
  assert.ok(await ev('persist([{id:Date.now(),from:"北京南",to:"上海虹桥",day:"2026-12-28",train:"G1",deadline:"",card:{dep:"06:30",arr:"11:24"}}])'));
  const trips=(await snap()).trips;
  assert.equal(JSON.parse(trips)[0].train,'G1');
  async function verify(version,dep,events,prior){
    const s=await snap();
    assert.equal(s.version,version);assert.equal(s.dep,dep);assert.equal(s.arr,'11:24');
    assert.deepEqual(s.events,events);assert.equal(s.trips,trips);
    assert.equal(await ev('JSON.stringify(record)'),trips);
    if(prior)assert.deepEqual(s,prior);
    return s;
  }
  async function preserved(before,label,re){
    assert.match(await note(),re,label+' '+await note());
    await verify(before.version,before.dep,before.events,before);
    console.log('PASS unchanged',label,before.version,before.dep);
  }
  const initial=await verify(base,'06:30',[]);
  assert.deepEqual(initial.slots,[]);
  assert.deepEqual(await ev('('+function(){
    const orig=refresh10.built,geo=window.REPLAY_ROUTES11;
    const i=orig.trips.findIndex((t,i)=>t[0]==='G1'&&geo.refs[i][0]);
    const shape=d=>replay11.create(createNational10(d)).path({t:d.trips[i],i},3).mapped;
    const d=structuredClone(orig);d.trips[i][4]++;d.trips[i][5]++;
    return [shape(orig),shape(d)];
  }.toString()+')()'),[true,false]);
  console.log('PASS identical ID/new time rejects stale shape');
  await useNative(one,t1);
  await run('startup');
  assert.deepEqual(await ev('bridgeCalls'),[]);
  await run('check');
  assert.match(await ev('$test(".su11 [data-sched=install]").textContent'),/2026-12-16.*[0-9.]+ MB/);
  assert.deepEqual(await ev('bridgeCalls'),[['check',true]]);
  await verify(base,'06:30',[],initial);
  await shot('01-offer','.su11');
  await ev("Promise.all([schedule11.run('install'),schedule11.run('install')])");
  assert.match(await note(),/已更新至 2026-12-16/);
  assert.deepEqual(await ev('bridgeCalls'),[['check',true],['download',one.digest,true,false,false]]);
  assert.deepEqual(await ev('order'),['put1','put4','commit','refresh']);
  const first=await verify(a,'06:31',[a]);
  assert.deepEqual(first.slots,[[1,a],[4,1]]);
  assert.equal(await ev('redraws'),1);
  assert.match(await ev("$test('#range09 .feed10').textContent"),/2026-12-16/);
  console.log('PASS manual confirmation, concurrent install, one post-commit event and one range redraw');
  await run('check');
  await preserved(first,'already current',/已是最新/);
  await useNative({...one,tag:'gtfs-20261216-080000',digest:two.digest},t2);
  await run('check');
  await preserved(first,'older release from the same day',/早于本机/);
  for(const mode of ['offline','wifi','drop','space','changed']){
    await useNative(two,t2,mode);await run('check');
    if(!['offline','wifi'].includes(mode))await run('install');
    await preserved(first,mode,{offline:/检查失败/,wifi:/等待/,drop:/更新失败/,space:/存储空间不足/,changed:/发布信息不符/}[mode]);
  }
  async function webCheck(meta){
    // Exercise the browser's CSP, CORS, URL and stream reader with the real
    // fetch. The network is offline and DevTools fulfills the request locally.
    const repo='wensimehrp/chinese-railway-gtfs';
    const endpoint='https://api.github.com/repos/'+repo+'/releases/latest';
    const reply={draft:false,prerelease:false,tag_name:meta.tag,assets:[{
      name:'output_gtfs.zip',id:12,size:meta.size,digest:meta.digest,
      browser_download_url:'https://github.com/'+repo+'/releases/download/'+meta.tag+'/output_gtfs.zip'}]};
    let count=0;
    async function intercept(event){
      const {method,params}=JSON.parse(event.data);
      if(method!=='Fetch.requestPaused')return;
      const {requestId,request}=params;
      if(request.url!==endpoint||request.method!=='GET'){
        await call('Fetch.failRequest',{requestId,errorReason:'BlockedByClient'});return;
      }
      count++;
      await call('Fetch.fulfillRequest',{requestId,responseCode:200,
        responseHeaders:[{name:'Content-Type',value:'application/json'},{name:'Access-Control-Allow-Origin',value:'*'}],
        body:Buffer.from(JSON.stringify(reply)).toString('base64')});
    }
    socket.addEventListener('message',intercept);
    await call('Fetch.enable',{patterns:[{urlPattern:'https://*',requestStage:'Request'}]});
    try{
      await call('Network.setBlockedURLs',{urls:['http://*']});
      await ev("delete window.RailAndroid;window.violations=[];window.addEventListener('securitypolicyviolation',e=>violations.push(e.effectiveDirective))");
      await run('check');
      await delay(100);
      assert.deepEqual(await ev('violations'),[]);
      assert.equal(count,1);
      assert.match(await note(),/发现/);
      console.log('PASS real fetch through CSP with local CDP response');
    }finally{
      await call('Network.setBlockedURLs',{urls:['http://*','https://*']});
      await call('Fetch.disable');
      socket.removeEventListener('message',intercept);
    }
  }
  await useNative(two,{...t2,'extra.txt':'ignore'});
  await run('check');await run('install');
  await preserved(first,'unexpected table returned by bridge',/更新失败/);
  await webCheck(two);
  assert.match(await ev("$test('.su11 [name=localzip]').parentNode.innerText"),/2026-12-17.*MB/);
  await ev('('+function(encoded){
    const transfer=new DataTransfer();
    transfer.items.add(new File([Uint8Array.from(atob(encoded),v=>v.charCodeAt(0))],'output_gtfs.zip'));
    const picker=$test('.su11 [name=localzip]');
    picker.files=transfer.files;picker.dispatchEvent(new Event('change',{bubbles:true}));
  }.toString()+')('+JSON.stringify(zip2.toString('base64'))+')');
  await waitFor("!refresh10.writing && !$test('.su11 [data-sched=check]').disabled");
  assert.match(await note(),/已更新至 2026-12-17/);
  const second=await verify(b,'06:32',[a,b]);
  assert.equal(second.previous,a);
  assert.deepEqual(second.slots,[[1,b],[2,a],[3,a],[4,2]]);
  console.log('PASS web release check, SHA-256 + ZIP + CSV, active and previous');
  await shot('02-installed','.su11');
  for(const mode of ['origin','duplicate','offline','oversize','no digest','bad date']){
    const meta={...three};
    if(mode==='oversize')meta.size=165*1024*1024;
    if(mode==='no digest')delete meta.digest;
    if(mode==='bad date')meta.tag='gtfs-20260230-255999';
    await useWeb(meta,mode);await run('check');
    assert.equal(await ev("!!$test('.su11 [name=localzip]')"),false);
    await preserved(second,mode,/检查失败/);
  }
  const rejected=async(label,bytes,match=/更新失败/,meta=release(18,bytes))=>{
    await useWeb(meta);await run('check');assert.match(await note(),/发现/);
    await supply(bytes);
    await preserved(second,label,match);
  };
  const corrupt=Buffer.from(zip3);corrupt[50]^=1;
  await rejected('mismatched SHA-256',corrupt,/发布信息不符/,three);
  await rejected('wrong size',zip3.subarray(0,-1),/发布信息不符/,three);
  await rejected('truncated / matching metadata',zip3.subarray(0,-1));
  await rejected('bad CRC',archive(t3,'crc'));
  await rejected('inflate beyond header',archive(t3,'overrun'));
  await rejected('inflated size limit',archive({...t3,'feed_info.txt':'x'.repeat(4097)}));
  await rejected('missing required table',archive({...Object.fromEntries(Object.entries(t3).filter(([k])=>k!=='stops.txt')),'shapes.txt':'ignore'}));
  await rejected('extra script',archive({...t3,'x.js':'window.executed04=true'}));
  assert.equal(await ev('!!window.executed04'),false);
  const replace=(k,before,after)=>archive({...t3,[k]:t3[k].replace(before,after)});
  await rejected('missing stop reference',replace('stop_times.txt',',VNP,',',ZZZ,'));
  await rejected('invalid calendar day',replace('calendar_dates.txt','20261219','20260230'));
  await rejected('version mismatch',replace('feed_info.txt','20261218','20261219'),/发布信息不符/);
  await rejected('loss of coverage',replace('calendar_dates.txt','S1,20261219,1\n',''),/异常减少/);
  for(const mode of ['quota','abort']){
    await stub('inject',mode);
    await rejected(mode,zip3,mode==='quota'?/存储空间不足/:/更新失败/);
    assert.deepEqual(await ev('order'),mode==='quota'?['put2','put3','put1']:['put2','put3','put1','put4']);
    await shot('03-'+mode,'.su11');
  }
  await stub('inject','ok');
  assert.equal(await ev('redraws'),2);
  assert.match(await ev("$test('#range09 .feed10').textContent"),/2026-12-17/);
  await useNative(three,t3);await run('clear');
  await preserved(second,'clear cache',/已清除/);

  await restart();
  const afterRestart=await verify(b,'06:32',[]);
  assert.deepEqual(afterRestart.checksum,second.checksum);
  assert.equal(afterRestart.previous,a);
  console.log('PASS restart preserves both snapshots after failed writes');

  await useNative(three,t3);await run('check');
  for(const field of ['check','auto','reuse'])await ev('$test(".su11 [name='+field+']").click()');
  assert.equal(await ev("JSON.parse(localStorage.getItem('tc-schedule11')).auto"),true);
  await ev("localStorage.setItem('tc-schedule11',JSON.stringify({...JSON.parse(localStorage.getItem('tc-schedule11')),checked:0}))");
  await restart();
  await useNative(three,t3);
  await run('startup');await run('startup');
  assert.deepEqual(await ev('bridgeCalls'),[['check',true],['download',three.digest,true,true,true]]);
  assert.deepEqual(await ev('order'),['put2','put3','put1','put4','commit','refresh']);
  const c='2026-12-18';
  const third=await verify(c,'06:33',[c]);
  assert.equal(third.previous,b);
  console.log('PASS opted-in startup, Wi-Fi, cache preference, no repeat');

  await clicks('rollback');await preserved(third,'rollback confirmation',/恢复上次/);
  await clicks('rollback');await waitFor("!refresh10.writing && national10.info.version==='2026-12-17'");
  const back=await verify(b,'06:32',[c,b]);
  assert.equal(back.previous,c);
  assert.equal(await ev("JSON.parse(localStorage.getItem('tc-schedule11')).auto"),false);
  await shot('04-rollback','.su11');
  console.log('PASS rollback swaps snapshots and turns auto download off');
  await restart();
  await verify(b,'06:32',[]);
  const readFault=await call('Page.addScriptToEvaluateOnNewDocument',{source:'('+function(){
    const original=IDBObjectStore.prototype.get;
    IDBObjectStore.prototype.get=function(key){
      if(this.transaction.db.name==='rail-schedule-10'&&this.name==='schedule'&&key===1)
        throw new DOMException('test read','UnknownError');
      return original.call(this,key);
    };
  }.toString()+')()'});
  await restart();
  await verify(c,'06:33',[]);
  assert.match(await ev('refresh10.recovery'),/上一份有效资料/);
  await call('Page.removeScriptToEvaluateOnNewDocument',{identifier:readFault.identifier});
  await restart();await verify(b,'06:32',[]);
  console.log('PASS isolated current-slot read error recovers previous without overwriting active');
  await ev("editSlot(1,'badTime')");
  await restart();
  const recovered=await verify(c,'06:33',[]);
  assert.equal(recovered.previous,'');
  assert.match(await ev('refresh10.recovery'),/上一份有效资料/);
  await shot('05-recovered','.su11');
  await ev("editSlot(1,'delete')");
  await restart();
  await verify(c,'06:33',[]);
  assert.match(await ev('refresh10.recovery'),/上一份有效资料/);
  await ev("editSlot(2,'badRef')");
  await restart();
  await verify(base,'06:30',[]);
  assert.match(await ev('refresh10.recovery'),/已使用内置时刻/);
  await shot('06-bundled','.su11');
  console.log('PASS subtle data corruption / missing current / damaged backup => explicit recovery');

  await useWeb(one);await run('check');await supply(zip1);
  await verify(a,'06:31',[a]);
  await stub('inject','abort');await clicks('reset');await clicks('reset');
  await waitFor("!refresh10.writing && /恢复失败/.test($test('.su11 .result11').textContent)");
  await verify(a,'06:31',[a]);
  await stub('inject','ok');
  await clicks('reset');await clicks('reset');
  await waitFor("!refresh10.writing && !refresh10.external");
  const reset=await verify(base,'06:30',[a,base]);
  assert.deepEqual(reset.slots.map(row=>row[0]),[4]);
  await ev("withStore(s=>{s.put(100,4)})");
  const conflict=await snap();
  await useWeb(one);await run('check');await supply(zip1);
  await preserved(conflict,'stale writer',/其他页面更改/);
  await restart();await verify(base,'06:30',[]);
  await ev("withStore(s=>{s.put('corrupt',4)})");
  await restart();await verify(base,'06:30',[]);
  await useWeb(one);await run('check');await supply(zip1);
  const repaired=await verify(a,'06:31',[a]);
  assert.deepEqual(repaired.slots,[[1,a],[4,1]]);
  await ev("withStore(s=>{s.put({v:1},2);s.put('2099-12-31',3)})");
  await restart();
  const noBackup=await verify(a,'06:31',[]);
  assert.equal(noBackup.previous,'');
  assert.match(await ev("refresh10.recovery"),/上一份资料无法读取/);
  assert.equal(await ev("!!$test('.su11 [data-sched=rollback]')"),false);
  console.log('PASS interrupted reset, explicit reset, damaged revision, invalid backup and saved trip');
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
  if(path.dirname(profile)===path.resolve(os.tmpdir())&&path.basename(profile).startsWith('tiecheng-schedule-')){
    fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:250});
  }
});
const {crc32,deflateRawSync}=require('node:zlib');
const hash=bytes=>'sha256:'+require('node:crypto').createHash('sha256').update(bytes).digest('hex');

// Synthetic times, station codes and release metadata for offline tests only.
function fixture(day,depart='06:31'){
  const tables={
    'feed_info.txt':'feed_publisher_url,feed_version,feed_start_date,feed_end_date\n'+
      'https://github.com/wensimehrp/chinese-railway-gtfs,202612'+day+',20261217,20261231\n',
    'stops.txt':'stop_id,stop_name,stop_lon,stop_lat\nVNP,北京南,116,40\nAOH,上海虹桥,121,31\n',
    'calendar_dates.txt':'service_id,date,exception_type\n',
    'trips.txt':'trip_id,trip_short_name,service_id\n',
    'stop_times.txt':'trip_id,stop_id,stop_sequence,arrival_time,departure_time\n'
  };
  const letter=i=>String.fromCharCode(65+i%26);
  for(let i=0;i<1500;i++){
    const id=letter(Math.floor(i/676))+letter(Math.floor(i/26))+letter(i);
    if(id!=='AOH')tables['stops.txt']+=id+',模拟'+String.fromCharCode(0x4e00+i)+',108,30\n';
  }
  for(let i=17;i<=31;i++)tables['calendar_dates.txt']+='S1,202612'+i+',1\n';
  for(let i=1;i<=8000;i++){
    const id=String(i).padStart(12,'0');
    tables['trips.txt']+=id+','+(i===1?'G1':'T'+i)+',S1\n';
    tables['stop_times.txt']+=id+','+(i===1?'VNP':'AAA')+',1,'+depart+':00,'+depart+':00\n'+
      id+','+(i===1?'AOH':'AAB')+',2,11:24:00,11:24:00\n';
  }
  return tables;
}
function archive(files,defect=''){
  const chunks=[],directory=[];
  let pos=0;
  for(const [name,text] of Object.entries(files)){
    const raw=Buffer.from(text),packed=deflateRawSync(raw),n=Buffer.from(name);
    const h=Buffer.alloc(30),d=Buffer.alloc(46);
    h.writeUInt32LE(0x04034b50);h.writeUInt16LE(20,4);h.writeUInt16LE(8,8);
    h.writeUInt32LE(defect==='crc'&&!pos?0:crc32(raw),14);
    h.writeUInt32LE(packed.length,18);
    h.writeUInt32LE(raw.length-(defect==='overrun'&&!pos?1:0),22);
    h.writeUInt16LE(n.length,26);
    d.writeUInt32LE(0x02014b50);d.writeUInt16LE(20,4);h.copy(d,6,4,30);
    d.writeUInt32LE(pos,42);
    chunks.push(h,n,packed);directory.push(d,n);pos+=h.length+n.length+packed.length;
  }
  const dir=Buffer.concat(directory),e=Buffer.alloc(22);
  e.writeUInt32LE(0x06054b50);e.writeUInt16LE(directory.length/2,8);e.writeUInt16LE(directory.length/2,10);
  e.writeUInt32LE(dir.length,12);e.writeUInt32LE(pos,16);
  return Buffer.concat([...chunks,dir,e]);
}
function release(day,bytes){
  return {tag:'gtfs-202612'+day+'-090000',size:bytes.length,digest:hash(bytes)};
}

function localPage(){
  const dbName='rail-schedule-10';
  const write=IDBObjectStore.prototype.put;
  // Attach before the application can register oncomplete. Chromium can
  // process a Promise continuation between two listeners on the same event.
  const openTx=IDBDatabase.prototype.transaction;
  IDBDatabase.prototype.transaction=function(...args){
    const t=openTx.apply(this,args);
    if(this.name===dbName&&t.mode==='readwrite')t.addEventListener('complete',()=>order.push('commit'));
    return t;
  };
  const changes=window.changes=[];
  window.order=[];
  window.bridgeCalls=[];
  window.addEventListener('schedule11change',()=>{changes.push(national10.info.version);order.push('refresh');});
  window.withStore=fn=>new Promise((resolve,reject)=>{
    const r=indexedDB.open(dbName,1);
    r.onerror=()=>reject(r.error);
    r.onsuccess=()=>{
      const db=r.result,t=openTx.call(db,'schedule','readwrite');
      const getResult=fn(t.objectStore('schedule'));
      t.onabort=()=>{db.close();reject(t.error);};
      t.oncomplete=()=>{db.close();resolve(getResult?.());};
    };
  });
  window.snapshot=()=>withStore(s=>{
    const q=s.getAll(),keys=s.getAllKeys();
    return async()=>{
      const raw=new TextEncoder().encode(JSON.stringify([keys.result,q.result]));
      const checksum=[...new Uint8Array(await crypto.subtle.digest('SHA-256',raw))];
      const l=national10.legs('2026-12-28',['北京南']).find(l=>l.code==='G1'&&l.to==='上海虹桥');
      return {version:national10.info.version,dep:l?.dep,arr:l?.arr,previous:refresh10.previous,
        slots:keys.result.map((k,i)=>[k,q.result[i]?.version||q.result[i]]),checksum,
        trips:localStorage.getItem(backupKeys.trips),events:[...changes]};
    };
  });
  window.inject=mode=>{
    IDBObjectStore.prototype.put=function(value,key){
      if(this.transaction.db.name!==dbName||this.name!=='schedule')return write.call(this,value,key);
      order.push('put'+key);
      if(mode==='quota'&&key===1)throw new DOMException('synthetic','QuotaExceededError');
      const result=write.call(this,value,key);
      if(key===4&&mode==='abort')this.transaction.abort();
      return result;
    };
    order.length=0;
  };
  window.mockNative=(meta,tables,mode)=>{
    window.RailAndroid={
      scheduleMeta11(id,wifi){
        bridgeCalls.push(['check',wifi]);
        toolResult08(id,mode==='offline'?'':JSON.stringify(mode==='wifi'?{wifi:false}:meta));
      },
      syncSchedule11(id,digest,wifi,auto,reuse){
        bridgeCalls.push(['download',digest,wifi,auto,reuse]);
        const reply={meta,reused:0,cached:reuse,tables};
        if(mode==='changed')reply.meta={...meta,size:meta.size+1};
        toolResult08(id,mode==='drop'?'':JSON.stringify(mode==='space'?{error:'space'}:reply));
      },
      clearSchedule11(id){bridgeCalls.push(['clear']);toolResult08(id,'ok');}
    };
  };
  window.mockWeb=(meta,mode)=>{
    delete window.RailAndroid;
    const repo='wensimehrp/chinese-railway-gtfs';
    const api='https://api.github.com/repos/'+repo+'/releases/latest';
    window.fetch=async(url,opts)=>{
      if(url!==api||opts.credentials!=='omit'||opts.redirect!=='error'||mode==='offline')throw Error('offline');
      const asset={id:12,name:'output_gtfs.zip',size:meta.size,digest:meta.digest,
        browser_download_url:'https://github.com/'+repo+'/releases/download/'+meta.tag+'/output_gtfs.zip'};
      if(mode==='origin')asset.browser_download_url='https://example.invalid/file.zip';
      const info={tag_name:meta.tag,draft:false,prerelease:false,assets:mode==='duplicate'?[asset,asset]:[asset]};
      const result=new Response(JSON.stringify(info));
      Object.defineProperty(result,'url',{value:api});
      return result;
    };
  };
  window.provide=bytes=>{
    const file=new File([Uint8Array.from(atob(bytes),v=>v.charCodeAt(0))],'output_gtfs.zip');
    return schedule11.run('web',file);
  };
  window.editSlot=(k,kind)=>withStore(s=>{
    if(kind==='delete'){s.delete(k);return;}
    const q=s.get(k);
    q.onsuccess=()=>{
      const data=q.result;
      if(kind==='badTime'){data.trips[0][4]++;data.trips[0][5]++;}
      if(kind==='badRef')data.trips[0][3]=999999;
      s.put(data,k);
    };
  });
  inject('ok');
  if(location.search==='?a04=1'){
    openRange09();
    window.redraws=0;
    new MutationObserver(records=>{window.redraws+=records.length;})
      .observe($test('#range09 .raForm'),{childList:true});
  }
  openSchedule11();
}
// Optional local copy of the exact archive pinned by tools/national10/build.py.
// All inputs stay in memory. No updater, network, or write to bundled assets.
async function verifyPinned(filename){
  const vm=require('node:vm');
  const original=fs.readFileSync(filename);
  assert.equal(hash(original),'sha256:2bf50b04a29749e5b8e28b30d9e3f086b925c5735490f1f5464705a25b003bb7');
  const ctx=vm.createContext({window:{DecompressionStream},Blob,DecompressionStream,TextDecoder,TextEncoder,
    offsetDate:n=>new Date(Date.UTC(2026,11,17+n)).toISOString().slice(0,10),zip:new Blob([original])});
  for(const name of ['gtfs10','national10','refresh10'])
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../app/src/main/assets/'+name+'.js'),'utf8'),ctx);
  const counts=await vm.runInContext('(async()=>{const tables=await refresh10.unpack(zip);'+
    'const f=createNational10(nationalFromCSV10(tables,"2026-12-16",national10.info.url));'+
    'return [Object.keys(tables).length,f.info.version,f.info.count,f.stations.length,f.info.calls]})()',ctx);
  assert.deepEqual([...counts],[5,'2026-12-15',12101,3267,111683]);
  console.log('PASS pinned original ZIP',original.length,...counts);
}
