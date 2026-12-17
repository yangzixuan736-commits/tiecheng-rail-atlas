// Only load typed timetable data. No web content, arbitrary sources, or code in updates.
const refresh10=(()=>{
 const page='https://github.com/wensimehrp/chinese-railway-gtfs/releases/latest';
 const tables={'feed_info.txt':4096,'trips.txt':1400000,'stop_times.txt':7500000,'stops.txt':400000,'calendar_dates.txt':900000};
 const fallback=national10, built=window.GTFS10;
 let busy=false,loaded=false,previous='',recovery='';
 function activate(data,feed,external,restoring=false){
   // Loading a previously installed feed at startup is not a new revision.
   if(!restoring&&!national10.failed&&typeof data12==='object'){
     try{data12.compareUpdate(national10,feed);}catch{/* A secondary alert cannot invalidate an installed feed. */}
   }
   national10=feed;window.GTFS10=data;loaded=external;
   if(typeof window.dispatchEvent==='function')window.dispatchEvent(new Event('schedule11change'));
 }
 // Slots 1/2 contain complete snapshots. 3 is a legacy label, never proof
 // that the backup is usable. 4 detects competing writers across WebViews.
 let revision=0;
// Older databases don't contain a revision. A malformed counter can be
// repaired by a confirmed write only if it is still malformed at commit.
const revisionOf=value=>value===undefined?0:
  Number.isSafeInteger(value)&&value>=0&&value<Number.MAX_SAFE_INTEGER?value:-1;
 async function storage(op,data){
   const db=await new Promise((resolve,reject)=>{
     const r=indexedDB.open('rail-schedule-10',1);
     let stopped=false;
     r.onupgradeneeded=()=>r.result.createObjectStore('schedule');
     r.onsuccess=()=>stopped?r.result.close():resolve(r.result);
     r.onerror=r.onblocked=()=>{stopped=true;reject(Error('时刻库不可用'));};
   });
   try{
     return await new Promise((resolve,reject)=>{
       const read=op==='get',t=db.transaction('schedule',read?'readonly':'readwrite'),s=t.objectStore('schedule');
       let result,failure;
     const nextRevision=revision===-1||revision===Number.MAX_SAFE_INTEGER-1?1:revision+1;
       const abort=err=>{failure=err;try{t.abort();}catch{/* already aborting */}};
       t.oncomplete=()=>{
         if(!read)revision=nextRevision;
         resolve(result?.result);
       };
       t.onabort=()=>reject(failure||t.error||Error('未保存'));
       if(read){result=s.get(data);return;}
       const token=s.get(4);
       token.onsuccess=()=>{
         try{
           if(revisionOf(token.result)!==revision)throw Error('stale');
           if(op==='put'){
             if(loaded){s.put(national10.data,2);s.put(national10.info.version,3);}
             else {s.delete(2);s.delete(3);}
             s.put(data,1);
           }else if(op==='delete'){
             s.delete(1);s.delete(2);s.delete(3);
           }else throw Error('operation');
           s.put(nextRevision,4);
         }catch(error){
           // A synchronous put/clone exception does not abort prior requests.
           abort(error);
         }
       };
     });
   }finally{db.close();}
 }
 async function sha256(bytes){
   const raw=await crypto.subtle.digest('SHA-256',bytes);
   return 'sha256:'+Array.from(new Uint8Array(raw),b=>b.toString(16).padStart(2,'0')).join('');
 }
 // This local checksum detects damaged records. It does not authenticate a
 // release. Archive authentication is a separate check before CSV parsing.
 async function fingerprint(data){
   const {v,version,updated,url,first,last,releaseDigest,stops,calendar,trips}=data;
   return sha256(new TextEncoder().encode(JSON.stringify([v,version,updated,url,first,last,releaseDigest,stops,calendar,trips])));
 }
 function acceptable(feed){
   return feed.info.version>=fallback.info.version&&feed.info.denseLast>=fallback.info.denseLast&&
     feed.info.count>=5000&&feed.stations.length>=1500&&!regression(fallback,feed);
 }
 async function restored(data){
   const feed=createNational10(data);
   if(!acceptable(feed))throw Error('coverage');
   // Older installations have no compact checksum. Still validate every row.
   if(Object.hasOwn(data,'storageDigest')&&data.storageDigest!==await fingerprint(data))throw Error('damaged');
   return feed;
 }
 const ready=(async()=>{
   if(typeof document!=='undefined'&&document.readyState==='loading')
     await new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}));
   try{
     revision=revisionOf(await storage('get',4));
   }catch{revision=null;}
   let damaged=revision===null||revision===-1;
   for(const slot of [1,2]){
     try{
       const data=await storage('get',slot);
       if(data===undefined)continue;
       const feed=await restored(data);
       if(loaded){previous=feed.info.version;continue;}
       if(slot===2)recovery='当前时刻缺失或校验失败，已使用上一份有效资料 · '+feed.info.version+' 版。';
       activate(data,feed,true,true);
     }catch{
       if(loaded)recovery='上一份资料无法读取或校验失败。继续使用已安装的 '+national10.info.version+' 版。';
       else damaged=true;
     }
   }
   if(loaded&&!recovery&&damaged)recovery=revision===null?
     '未能读取时刻库写入记录。已加载有效时刻，更新前请重新打开。':
     '时刻库写入记录异常，已核对当前时刻。下次成功写入时将修复。';
   if(!loaded&&damaged)recovery=fallback.failed?'已安装和内置时刻均无法加载，请重新获取资料。':
     '已安装资料不可用，已使用内置时刻 · '+fallback.info.version+' 版。';
 })();
 // Only a check against the fixed publisher can issue an installable offer.
 // The ZIP's own feed_info and filenames are not sources of trust.
 const repo='wensimehrp/chinese-railway-gtfs';
 const latest='https://api.github.com/repos/'+repo+'/releases/latest';
 const maxZip=165*1024*1024;
 let pending=null;
 const native=()=>!!(window.RailAndroid?.scheduleMeta11&&window.RailAndroid?.syncSchedule11);
 function valid(o){
   return !!releaseDay10(o?.tag)&&typeof o.digest==='string'&&/^sha256:[0-9a-f]{64}$/.test(o.digest)&&
     Number.isSafeInteger(o.size)&&o.size>=100&&o.size<maxZip;
 }
 async function webOffer(){
   const response=await fetch(latest,{credentials:'omit',cache:'no-store',redirect:'error',
     headers:{Accept:'application/vnd.github+json'},signal:AbortSignal.timeout(20000)});
   if(response.status!==200||response.redirected||response.url!==latest)throw Error('metadata');
   const reader=response.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});
   let text='',n=0;
   for(;;){
     const {done,value}=await reader.read();
     if(done)break;
     n+=value.length;
     if(n>3*1024*1024){await reader.cancel();throw Error('size');}
     text+=decoder.decode(value,{stream:true});
   }
   const json=JSON.parse(text+decoder.decode()),tag=json.tag_name;
   if(json.draft!==false||json.prerelease!==false||!Array.isArray(json.assets))throw Error('metadata');
   const files=json.assets.filter(a=>a?.name==='output_gtfs.zip'),asset=files[0];
   if(files.length!==1||!Number.isSafeInteger(asset.id)||asset.id<=0||
      asset.browser_download_url!=='https://github.com/'+repo+'/releases/download/'+tag+'/output_gtfs.zip')throw Error('metadata');
   return {tag,size:asset.size,digest:asset.digest};
 }
 function releaseState(offer){
   const local=national10.info,tag=local.url.split('/').pop();
   if(releaseDay10(offer.tag)<local.version||releaseDay10(tag)&&offer.tag<tag)return 'older';
   const digest=national10.data?.releaseDigest;
   return (digest?digest===offer.digest:tag===offer.tag)?'same':'new';
 }
 async function check(wifi){
   if(busy)throw Error('busy');
   busy=true;pending=null;
   try{
     await ready;
     const android=native();
     const meta=android?JSON.parse(await native08('scheduleMeta11',wifi)):await webOffer();
     if(android&&meta?.wifi===false)return {wifi:false};
     if(!valid(meta))throw Error('metadata');
     const checked=Object.freeze({tag:meta.tag,size:meta.size,digest:meta.digest,android});
     if(releaseState(checked)==='new')pending=checked;
     return checked;
   }finally{busy=false;}
 }
 async function download(offer,options){
   const {auto,wifi,reuse}=options;
   const reply=JSON.parse(await native08('syncSchedule11',offer.digest,wifi||auto,auto,reuse));
   if(reply?.wifi===false)throw Error('wifi');
   if(reply?.error==='space')throw Error('space');
   const m=reply?.meta;
   if(!valid(m)||m.tag!==offer.tag||m.digest!==offer.digest||m.size!==offer.size||
      !Number.isInteger(reply.reused)||reply.reused<0||reply.reused>offer.size||
      typeof reply.cached!=='boolean')throw Error('changed');
   return reply;
 }
 // Web edition reads only five bounded CSV records. Skip the large shape layer.
 async function unpack(file){
   if(!(file instanceof Blob)||file.size<100||file.size>=maxZip||!window.DecompressionStream)throw Error('zip');
   const read=async(start,n)=>{
     if(start<0||n<0||start+n>file.size)throw Error('size');
     return new DataView(await file.slice(start,start+n).arrayBuffer());
   };
   const end=await read(file.size-22,22),entries=end.getUint16(10,true);
   const offset=end.getUint32(16,true),length=end.getUint32(12,true);
   if(end.getUint32(0,true)!==0x06054b50||end.getUint32(4,true)!==0||end.getUint16(20,true)!==0||
      end.getUint16(8,true)!==entries||entries<5||entries>40||length>65536||offset+length!==file.size-22)throw Error('format');
   const dir=await read(offset,length),names=new Set(),ranges=[];
   const files=Object.create(null),decoder=new TextDecoder('utf-8',{fatal:true});
   let remaining=10000000;
   for(let i=0;i<dir.byteLength;){
     if(i+46>length||dir.getUint32(i,true)!==0x02014b50||dir.getUint16(i+34,true)!==0)throw Error('dir');
     const n=dir.getUint16(i+28,true),name=decoder.decode(new Uint8Array(dir.buffer,i+46,n));
     if(!/^[A-Za-z0-9_]{1,96}\.txt$/.test(name)||names.has(name)||names.size>=entries)throw Error('name');
     names.add(name);
     const pos=dir.getUint32(i+42,true),size=dir.getUint32(i+20,true),raw=dir.getUint32(i+24,true);
     const flags=dir.getUint16(i+8,true),method=dir.getUint16(i+10,true),expected=dir.getUint32(i+16,true);
     i+=46+n+dir.getUint16(i+30,true)+dir.getUint16(i+32,true);
     if(i>length||(flags&~0x806)!==0||![0,8].includes(method))throw Error('entry');
     const header=await read(pos,30+n),start=pos+30+n+header.getUint16(28,true);
     if(header.getUint32(0,true)!==0x04034b50||header.getUint16(26,true)!==n||
        decoder.decode(new Uint8Array(header.buffer,30,n))!==name||header.getUint16(6,true)!==flags||
        header.getUint16(8,true)!==method||header.getUint32(14,true)!==expected||
        header.getUint32(18,true)!==size||header.getUint32(22,true)!==raw||
        start+size>offset||ranges.some(([a,b])=>pos<b&&start+size>a))throw Error('entry');
     ranges.push([pos,start+size]);
     if(!Object.hasOwn(tables,name))continue;
     if(!size||!raw||size>tables[name]||raw>tables[name]||(remaining-=raw)<0)throw Error('size');
     const stream=file.slice(start,start+size).stream();
     const reader=(method===8?stream.pipeThrough(new DecompressionStream('deflate-raw')):stream).getReader();
     const bytes=new Uint8Array(raw);let count=0,crc=0xffffffff;
     for(;;){
       const {value,done}=await reader.read();if(done)break;
       if(count+value.length>raw){await reader.cancel();throw Error('size');}
       bytes.set(value,count);count+=value.length;
       for(const byte of value){
         crc^=byte;
         for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
       }
     }
     if(count!==raw||((~crc)>>>0)!==expected)throw Error('crc');
     files[name]=decoder.decode(bytes);
   }
   if(names.size!==entries||Object.keys(files).length!==Object.keys(tables).length)throw Error('tables');
   return files;
 }
 function summary(day,mode){
   const {info}=national10, n=national10.count(day,mode),low=!n||national10.count(day)<info.dailyPeak/2;
   return `<details class="db10" ${low?'open':''}><summary><span>${n?esc(day.slice(5))+' 始发 · '+n.toLocaleString('zh-CN')+' 趟'+(low?' · 资料较少':''):national10.failed?'本机时刻加载失败':'该日未收录全国始发，途中上车另查'}</span><b>更新时刻</b></summary>
      <p>${national10.failed?'请更新时刻或到铁路 12306 核对。':'全国计划 · '+info.version+' 版 · '+national10.stations.length+' 站。'}按始发日统计 ${mode==='G'?'G':mode==='all'?'全部':'G/D/C'} 车次，按上车日匹配区段。全国始发总量仅供参考，各站覆盖不同。计划可能调整，购票请看 12306。</p>
      <p>${sourceLink(info.url,'Jeremy Gao · 中国铁路 GTFS')} · ${sourceLink(info.licenseUrl,'CC BY 4.0')}，经 RailGo-Parser 整理，铁程按站建索引。坐标含估计点。</p>
      <button type="button" onclick="openSchedule11()">${native()?'检查更新与 Wi-Fi 设置':'检查版本、导入与恢复'}</button>
      <p>查价仅向铁路 12306 发送日期和车站电报码。目的地留空时只查当日 G / D / C 始发终到目录。站间记录仅保存在本机。</p>
      <button type="button" data-clear10>清除联网查价及历史记录</button></details>`;
 }
 // Reject holes in an otherwise plausible calendar before replacing the local feed.
 function regression(old,feed){
   for(let i=0;i<14;i++){
     const day=offsetDate(i),before=old.count(day),after=feed.count(day);
     if(day>feed.info.denseLast)break;
     if(!after||before>=500&&after<before*.65)return day;
   }
   return '';
 }
 async function update(kind,file){
   const before=national10;
   const result=await install(kind,file);
   if(typeof plan13==='object'&&!result.startsWith('正在更新'))plan13.log(kind,before,result);
   return result;
 }
 async function install(kind,file){
   if(busy)return '正在更新时刻，请稍候';
   busy=true;
   try{
     await ready;
     if(kind==='reset'){
      if(fallback.failed)return '内置时刻加载失败，已保留当前资料';
       await storage('delete');pending=null;previous=recovery='';activate(built,fallback,false);return '已恢复内置时刻';
     }
     if(kind==='rollback'&&previous){
       const data=await storage('get',2),feed=await restored(data);
       if(feed.info.version!==previous)return '旧版时刻已不适用，已保留当前资料';
       await storage('put',data);
       pending=null;previous=national10.info.version;recovery='';
       activate(data,feed,true);return '已恢复上一份时刻 · '+feed.info.version;
     }
     const offer=pending;
     pending=null;
     if(!offer||file?.offer!==offer||!valid(offer)||releaseState(offer)!=='new'||offer.android!==native()||
        kind!==(offer.android?'verified11':'web'))return '请先重新检查时刻版本，当前资料未变。';
     let csv,stats='';
     if(offer.android){
       const answer=await download(offer,file);
       csv=answer.tables;
       const mb=bytes=>(bytes/1000000).toFixed(1)+' MB';
       stats='。下载 '+mb(offer.size-answer.reused)+(answer.reused?'，复用 '+mb(answer.reused):'')+
         (file.reuse&&!answer.cached?'。本次未能保留增量缓存':'');
     }else{
       const zip=file.zip;
       if(!(zip instanceof Blob)||zip.size!==offer.size)throw Error('digest');
       const bytes=await zip.arrayBuffer();
       if(await sha256(bytes)!==offer.digest)throw Error('digest');
       csv=await unpack(new Blob([bytes]));
     }
     if(!csv||Object.keys(csv).length!==Object.keys(tables).length)throw Error('tables');
     let remaining=10000000;
     for(const [name,limit] of Object.entries(tables)){
       const value=csv[name];
       if(typeof value!=='string'||!value.length||value.length>limit)throw Error('tables');
       const bytes=new TextEncoder().encode(value).length;
       if(bytes>limit||(remaining-=bytes)<0)throw Error('tables');
     }
     const data=nationalFromCSV10(csv,offsetDate(0),page.replace(/latest$/,'tag/'+offer.tag));
     if(data.version!==releaseDay10(offer.tag))throw Error('changed');
     data.releaseDigest=offer.digest;
     const feed=createNational10(data);
     if(feed.info.version<national10.info.version)return '所选版本早于本机，已保留当前时刻';
     if(feed.info.count<5000||feed.stations.length<1500||feed.info.denseLast<offsetDate(0)||
        feed.info.denseLast<national10.info.denseLast||feed.count(offsetDate(0))<national10.count(offsetDate(0))*.5)
       return '更新包覆盖不足，已保留当前时刻';
     const bad=regression(national10,feed);
     if(bad)return bad+' 始发车次异常减少，已保留当前时刻';
     if(!acceptable(feed))return '更新包覆盖不足，已保留当前时刻';
     data.storageDigest=await fingerprint(data);
     await storage('put',data);
     previous=loaded?national10.info.version:'';recovery='';
     activate(data,feed,true);
     return '时刻已更新至 '+feed.info.version+' 版 · '+feed.stations.length+' 站'+stats;
   }catch(e){
     if(e.message==='wifi')return file?.auto?'等待非计费 Wi-Fi，未更新。':'等待已联网的 Wi-Fi，未更新。';
     if(e.name==='QuotaExceededError'||e.message==='space')return '存储空间不足，当前时刻未变。请释放空间后重试。';
     if(e.message==='stale')return '时刻库已在其他页面更改，请重新打开后核对。';
     if(e.message==='digest'||e.message==='changed')return '版本、大小或 SHA-256 与发布信息不符，已保留原时刻。请重新检查版本。';
     if(kind==='rollback')return '回退失败，当前时刻未变。请核对上份资料和存储空间。';
     if(kind==='reset')return '恢复失败，当前时刻未变。请重新打开后重试。';
     return '更新失败，原时刻已保留。请检查网络、空间或中国铁路 GTFS 压缩包。';
   }
   finally{busy=false;}
 }
 return {summary,update,check,releaseState,ready,unpack,built,get external(){return loaded;},get previous(){return previous;},get recovery(){return recovery;},get writing(){return busy;}};
})();

