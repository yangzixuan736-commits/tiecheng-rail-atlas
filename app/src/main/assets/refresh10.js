// Only load typed timetable data. No web content, arbitrary sources, or code in updates.
const refresh10=(()=>{
 const page='https://github.com/wensimehrp/chinese-railway-gtfs/releases/latest';
 const tables={'feed_info.txt':4096,'trips.txt':1400000,'stop_times.txt':7500000,'stops.txt':400000,'calendar_dates.txt':900000};
 const fallback=national10, built=window.GTFS10;
 let busy=false,loaded=false,previous='',recovery='';
 function activate(data,feed,external,restoring=false){
   // Loading a previously installed feed at startup is not a new revision.
   if(!restoring&&typeof data12==='object'){
     try{data12.compareUpdate(national10,feed);}catch{/* A secondary alert cannot invalidate an installed feed. */}
   }
   national10=feed;window.GTFS10=data;loaded=external;
   if(typeof window.dispatchEvent==='function')window.dispatchEvent(new Event('schedule11change'));
 }
 async function storage(op,data){
   const db=await new Promise((resolve,reject)=>{
     const r=indexedDB.open('rail-schedule-10',1);
     r.onupgradeneeded=()=>r.result.createObjectStore('schedule');
     r.onsuccess=()=>resolve(r.result);
     r.onerror=r.onblocked=()=>reject(Error('时刻库不可用'));
   });
   try{
     return await new Promise((resolve,reject)=>{
       const t=db.transaction('schedule',op==='get'?'readonly':'readwrite'),s=t.objectStore('schedule');
       let r;
       if(op==='put'){
         // Rotate only the active verified feed. Both writes commit together.
         if(loaded){s.put(window.GTFS10,2);s.put(national10.info.version,3);}
         else {s.delete(2);s.delete(3);}
         r=s.put(data,1);
       }else if(op==='delete'){s.delete(2);s.delete(3);r=s.delete(1);}
       else r=s.get(data||1);
       t.oncomplete=()=>resolve(r.result);
       t.onabort=t.onerror=()=>reject(Error('未保存'));
     });
   }finally{db.close();}
 }
 function acceptable(feed){
   return feed.info.version>=fallback.info.version&&feed.info.denseLast>=fallback.info.denseLast&&
     feed.info.count>=5000&&feed.stations.length>=1500&&!regression(fallback,feed);
 }
 const ready=(async()=>{
   try{
     // offsetDate and the schedule change handlers are defined by later
     // scripts. A fast database read can finish before those scripts load.
     if(typeof document!=='undefined'&&document.readyState==='loading')
       await new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}));
     for(const slot of [1,2]){
       if(slot===2&&loaded){
         const label=await storage('get',3);
         if(label==null)return;
         if(typeof label==='string'&&/^\d{4}-\d\d-\d\d$/.test(label)){previous=label;return;}
       }
       const data=await storage('get',slot);
       if(!data){if(slot===1)return;continue;}
       try{
         const feed=createNational10(data);
         if(!acceptable(feed))throw Error('coverage');
         if(slot===1)activate(data,feed,true,true);
         else if(loaded)previous=feed.info.version;
         else {activate(data,feed,true,true);recovery='当前时刻校验未通过，已回退到上一份通过校验的资料。';}
       }catch{if(slot===1)recovery='本机更新包未通过校验，已使用内置时刻。';}
     }
   }catch{if(!loaded)recovery='无法读取时刻库，正在使用内置资料。';}
 })();
 // Web edition reads only five bounded CSV records. Skip the large shape layer.
 async function unpack(file){
   if(file.size<100||file.size>165*1024*1024||!window.DecompressionStream)throw Error('zip');
   const read=async(start,n)=>{
     if(start<0||n<0||start+n>file.size)throw Error('size');
     return new DataView(await file.slice(start,start+n).arrayBuffer());
   };
   const end=await read(file.size-22,22);
   if(end.getUint32(0,true)!==0x06054b50||end.getUint16(10,true)>40||end.getUint32(12,true)>65536)throw Error('format');
   const dir=await read(end.getUint32(16,true),end.getUint32(12,true));
   const files=Object.create(null),decoder=new TextDecoder('utf-8',{fatal:true});
   for(let i=0;i<dir.byteLength;){
     if(dir.getUint32(i,true)!==0x02014b50)throw Error('dir');
     const n=dir.getUint16(i+28,true),name=decoder.decode(new Uint8Array(dir.buffer,i+46,n));
     const pos=dir.getUint32(i+42,true),size=dir.getUint32(i+20,true),raw=dir.getUint32(i+24,true);
     const method=dir.getUint16(i+10,true),expected=dir.getUint32(i+16,true);
     i+=46+n+dir.getUint16(i+30,true)+dir.getUint16(i+32,true);
     if(!Object.hasOwn(tables,name))continue;
     if(files[name]||size>tables[name]||raw>tables[name]||method!==8)throw Error('entry');
     const header=await read(pos,30),start=pos+30+header.getUint16(26,true)+header.getUint16(28,true);
     if(header.getUint32(0,true)!==0x04034b50||start+size>file.size)throw Error('entry');
     const reader=file.slice(start,start+size).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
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
   return files;
 }
 function summary(day,mode){
   const {info}=national10, n=national10.count(day,mode),low=!n||day>info.denseLast;
   return `<details class="db10" ${low?'open':''}><summary><span>${n?esc(day.slice(5))+' 始发 · '+n.toLocaleString('zh-CN')+' 趟'+(low?' · 资料较少':''):'该日暂无全国计划'}</span><b>更新时刻</b></summary>
      <p>全国计划 · ${info.version} 版 · ${national10.stations.length} 站。按始发日统计 ${mode==='G'?'G':mode==='all'?'全部':'G/D/C'} 车次，按上车日匹配区段。${info.denseLast} 后资料较少。计划可能调整，购票请看 12306。</p>
      <p>${sourceLink(info.url,'Jeremy Gao · 中国铁路 GTFS')} · ${sourceLink(info.licenseUrl,'CC BY 4.0')}，经 RailGo-Parser 整理，铁程按站建索引。坐标含估计点。</p>
      ${window.RailAndroid?.scheduleMeta11?'<button type="button" onclick="openSchedule11()">检查更新与 Wi-Fi 设置</button>':'<p>下载 '+sourceLink(page,'最新 GTFS 压缩包')+'，选择原始 ZIP 更新。</p><input aria-label="导入 GTFS 压缩包" type="file" accept=".zip" data-zip10>'}
      ${loaded&&!window.RailAndroid?.scheduleMeta11?'<button type="button" data-reset10>恢复内置时刻</button>':''}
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
       await storage('delete');previous=recovery='';activate(built,fallback,false);return '已恢复内置时刻';
     }
     if(kind==='rollback'&&previous){
       const data=await storage('get',2),feed=createNational10(data);
       if(!acceptable(feed)||feed.info.version!==previous)return '旧版时刻已不适用，已保留当前资料';
       await storage('put',data);
       previous=national10.info.version;recovery='';
       activate(data,feed,true);return '已恢复上一份时刻 · '+feed.info.version;
     }
     const native=kind==='verified11';
     if(!native&&kind!=='web')throw Error('请先检查时刻版本');
     const tables=native?file.tables:await unpack(file);
     const data=nationalFromCSV10(tables,undefined,native?'https://github.com/wensimehrp/chinese-railway-gtfs/releases/tag/'+file.meta.tag:undefined);
     if(native){
       if(!/^sha256:[0-9a-f]{64}$/.test(file.meta.digest))throw Error('digest');
       data.releaseDigest=file.meta.digest;
       data.updated=offsetDate(0);
     }
     const feed=createNational10(data);
     if(feed.info.version<national10.info.version)return '所选版本早于本机，已保留当前时刻';
     if(feed.info.count<5000||feed.stations.length<1500||feed.info.denseLast<offsetDate(0)||
        feed.info.denseLast<national10.info.denseLast||feed.count(offsetDate(0))<national10.count(offsetDate(0))*.5)
       return '更新包覆盖不足，已保留当前时刻';
     const bad=regression(national10,feed);
     if(bad)return bad+' 始发车次异常减少，已保留当前时刻';
     await storage('put',data);
     previous=loaded?national10.info.version:'';recovery='';
     activate(data,feed,true);
     return '时刻已更新至 '+feed.info.version+' 版 · '+feed.stations.length+' 站';
   }catch{return '更新失败，原时刻已保留。请检查网络、空间或中国铁路 GTFS 压缩包。';}
   finally{busy=false;}
 }
 return {summary,update,ready,unpack,built,get external(){return loaded;},get previous(){return previous;},get recovery(){return recovery;},get writing(){return busy;}};
})();

