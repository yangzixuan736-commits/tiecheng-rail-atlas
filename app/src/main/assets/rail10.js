// Treat published calendars as planning evidence. Only exact dated 12306 records
// may enter the verified trip, reminder, rebooking and assistant flows.
const rail10=(()=>{
 const tele=/^[A-Z]{3}$/,code=/^[GDC]\d{1,5}$/,number=/^[A-Za-z0-9]{12}$/,name=/^[\u3400-\u9fffA-Za-z0-9·（）()-]{1,32}$/;
 const src='https://kyfw.12306.cn/otn/', key='tc-pairs10';
 const seats=['二等座','一等座','商务座'];
 const db=()=>typeof national10==='object'?national10:null;
 const known=n=>stationBook[stationIndex.get(n)];
 const tidy=n=>String(n||'').trim().replace(/\s/g,'');
 const normalize=n=>known(n)||db()?.telecodes[n]?n:stationName(n);
 const codeOf=n=>known(n)?.[2]||db()?.telecodes[n]||'';
 // Open builds have a smaller administrative index. Group only explicit hubs
 // or a directional sibling of an existing station. Never use this guess for fares.
 const hubsByName={'上海虹桥':'上海','上海松江':'上海','广州白云':'广州','北京朝阳':'北京','香港西九龙':'香港','汉口':'武汉','武昌':'武汉','重庆沙坪坝':'重庆','沙坪坝':'重庆','成都天府':'成都'};
 const capitals=new Set('内江 成都 重庆 北京 天津 上海 南京 广州 西安 长沙 昆明 兰州 西宁 乌鲁木齐 南宁 贵阳 沈阳 哈尔滨 银川 呼和浩特 拉萨 石家庄 济南 福州 厦门 杭州 南昌 郑州 武汉 合肥 深圳 宁波 苏州 无锡 常州 镇江 徐州 青岛 秦皇岛 沧州 蚌埠 大同 阳泉 太原 宜宾 长春'.split(' '));
 function city(n){
   const exact=known(n)?.[1]||db()?.cities?.[n];
   if(exact)return exact;
   if(Object.hasOwn(hubsByName,n))return hubsByName[n];
   const stem=n.replace(/[东西南北]$/,'');
   return stem!==n&&stem.length>=2&&(capitals.has(stem)||db()?.telecodes[stem])?stem:n;
 }
 const names=c=>[...new Set([...stationBook.filter(s=>s[1]===c).map(s=>s[0]),...(db()?.stations||[]).filter(n=>city(n)===c),c])];
 const hubs='北京南 上海虹桥 广州南 深圳北 南京南 杭州东 苏州北 徐州东 济南西 成都东 重庆北 长沙南 武汉 南昌西 郑州东 西安北 太原南 石家庄 天津西 福州 厦门北 合肥南 沈阳北 长春西 昆明南 乌鲁木齐 贵阳北 哈尔滨西 青岛北 大连北 南宁东 兰州西'.split(' ');
 const station=n=>codeOf(normalize(n))?normalize(n):hubs.find(s=>city(s)===n&&codeOf(s))||names(n).find(s=>codeOf(s));
 const pairUrl=(day,a,b)=>src+'leftTicketPrice/query?leftTicketDTO.train_date='+day+'&leftTicketDTO.from_station='+a+'&leftTicketDTO.to_station='+b+'&purpose_codes=ADULT';
 const active=day=>/^\d{4}-\d{2}-\d{2}$/.test(day)&&day>=offsetDate(0)&&day<=offsetDate(14)&&Number.isFinite(Date.parse(day))&&new Date(day).toISOString().slice(0,10)===day;
 const match=(s,re)=>typeof s==='string'&&re.test(s);
 function valid(row){
   if(!Array.isArray(row)||row.length!==11)return false;
   const [v,i,a,b,d,t,x,y,z,f,g]=row;
   return match(v,code)&&match(i,number)&&match(a,name)&&match(b,name)&&a!==b&&
     typeof d==='string'&&typeof t==='string'&&serviceMinutes(d)!=null&&serviceMinutes(t)>serviceMinutes(d)&&
     [x,y,z].every(p=>Number.isInteger(p)&&p>=0&&p<100000)&&f!==g&&match(f,tele)&&match(g,tele);
 }
 function decode(json,day){
   if(!json?.status||!Array.isArray(json.data)||json.data.length>4000)throw Error('返回内容不完整');
   const price=n=>typeof n==='string'&&/^\d{5}$/.test(n)?Number(n):0;
   const result=[];
   for(const raw of json.data){
     const t=raw?.queryLeftNewDTO;
     if(!t||t.start_train_date!==day.replaceAll('-','')||t.day_difference!=='0'||t.controlled_train_flag!=='0')continue;
     const r=[t.station_train_code,t.train_no,tidy(t.from_station_name),tidy(t.to_station_name),t.start_time,t.arrive_time,price(t.ze_price),price(t.zy_price),price(t.swz_price),t.from_station_telecode,t.to_station_telecode];
     if(valid(r)&&serviceMinutes(t.lishi)===serviceMinutes(r[5])-serviceMinutes(r[4]))result.push(r);
   }
   return result;
 }
 const inProgress=new Map(), live=new Map(), published=new Map();
 function safeBatch(p){
   return p&&typeof p.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(p.day)&&match(p.a,tele)&&match(p.b,tele)&&p.a!==p.b&&Number.isSafeInteger(p.at)&&p.at>0&&
     Array.isArray(p.rows)&&p.rows.length<=4000&&p.rows.every(valid);
 }
 const batchId=p=>[p.day,p.a,p.b].join('/');
 // Historical quotes never supply a service, an availability or a fare to
 // the planner. They are kept separately for the on-device comparison view.
 const archiveKey='tc-fare-archive12';
 let archive=[],generation=0;
 try{
   const saved=JSON.parse(localStorage.getItem(archiveKey)||'[]');
   if(Array.isArray(saved))archive=saved.slice(-16).filter(p=>safeBatch(p)&&p.at<=Date.now()+60000&&p.day>=offsetDate(-30));
 }catch{}
 function remember(p){
   const old=live.get(batchId(p));
   if(!old)return;
   archive=archive.filter(q=>q.day>=offsetDate(-30)).slice(-15);
   archive.push(old);
   try{
     let size=0;
     for(let i=archive.length-1;i>=0;i--){
       if((size+=JSON.stringify(archive[i]).length)>600000){archive=archive.slice(i+1);break;}
     }
     localStorage.setItem(archiveKey,JSON.stringify(archive));
   }catch{/* Retain the current session's history if storage is full. */}
 }
 function history(day,from,to,code){
   const source=new Map(),f=codeOf(from),g=codeOf(to);
   if(!f||!g)return [];
   for(const p of [...published.values(),...archive,...live.values()]){
     if(p.day!==day)continue;
     const rows=p.rows.filter(r=>r[9]===f&&r[10]===g&&r[2]===from&&r[3]===to);
     if(!rows.length&&(p.a!==f||p.b!==g))continue;
     const row=rows.find(r=>r[0]===code);
     source.set(p.at,{at:p.at,url:pairUrl(day,p.a,p.b),snapshot:published.get(batchId(p))===p,
       trainNo:row?.[1],dep:row?.[4],arr:row?.[5],price:row?.slice(6,9),codes:rows.map(r=>r[0])});
   }
   return [...source.values()].sort((x,y)=>y.at-x.at);
 }
 const stale=at=>!Number.isSafeInteger(at)||at>Date.now()+60000||Date.now()-at>=900000;
 // Keep the absolute query time when routes are cloned for search or comparison.
 // A display label, even one that says "刚刚", is never freshness evidence.
 let revision=0;
 const expired=l=>{
   if(stale(l?.at))return true;
   if(l.revision==null||l.revision===revision)return false;
   const current=byDay(l.day||l.date).all.get([l.from,l.to,l.code].join('/'));
   return !current||current.at!==l.at||current.dep!==l.dep||current.arr!==l.arr||
     current.price.some((v,i)=>v!==l.price?.[i]);
 };
 const fresh=(l,seat=0)=>expired(l)?null:fare(l,seat);
 let expiryTimer,expires=0;
 function watchExpiry(){
   if(typeof document==='undefined'||typeof window.addEventListener!=='function'||typeof setTimeout!=='function'||typeof clearTimeout!=='function')return;
   clearTimeout(expiryTimer);
   const now=Date.now();
   const deadline=Math.min(...[...live.values(),...published.values()].filter(p=>!stale(p.at)).map(p=>p.at+900000));
   expires=deadline;
   if(Number.isFinite(deadline))expiryTimer=setTimeout(checkExpiry,Math.max(20,deadline-now+10));
 }
 function checkExpiry(){
   const due=expires>0&&expires<=Date.now();
   watchExpiry();
   if(!due)return;
   if(typeof data12==='object'&&typeof confirmed!=='undefined')data12.refreshFares();
   window.dispatchEvent(new Event('fare14expired'));
 }
 const store=p=>{
   remember(p);
   live.delete(batchId(p));live.set(batchId(p),p);
   while(live.size>16)live.delete(live.keys().next().value);
   revision++;index.clear();
   watchExpiry();
   try{
     const items=Array.from(live.values());
     while(items.length&&JSON.stringify(items).length>850000)items.shift();
     localStorage.setItem(key,JSON.stringify(items));
   }catch{/* In-memory copy still works on a full device. */}
 };
 function clear(){
   generation++;revision++;live.clear();index.clear();archive=[];watchExpiry();
   try{localStorage.removeItem(key);localStorage.removeItem(archiveKey);}catch{}
 }
 const index=new Map();
 try{
   for(const p of JSON.parse(localStorage.getItem(key)||'[]').slice(-16)){
     if(safeBatch(p)&&p.day>=offsetDate(0)&&p.at<=Date.now()+60000)live.set(batchId(p),p);
   }
 }catch{}
 for(const p of window.FARE10||[])if(safeBatch(p))published.set(batchId(p),p);
 if(typeof document!=='undefined'&&typeof window.addEventListener==='function'){
   watchExpiry();window.addEventListener('pageshow',checkExpiry);
   // Station codes and route matches depend on the active feed. Keep saved
   // 12306 receipts but rebuild their index and ignore old requests.
   window.addEventListener('schedule11change',()=>{
     generation++;revision++;index.clear();inProgress.clear();directory=undefined;
   });
   document.addEventListener?.('visibilitychange',()=>{if(!document.hidden)checkExpiry();});
 }
 const stamp=at=>new Date(at+8*3600000).toISOString().slice(5,16).replace('T',' ')+(stale(at)?' · 报价已过期':'');
 function byDay(day){
   if(index.has(day))return index.get(day);
   const routes=new Map(), all=new Map(), visited=new Set();
   // On refresh discard older responses covering the same stations, even when
   // the new result is empty. Do not resurrect superseded quotes on error.
   const batches=[...[...live.values()].reverse(),...[...published.values()].sort((x,y)=>y.at-x.at)].filter(p=>p.day===day);
   for(const p of batches){
     const current=new Set([p.a+'/'+p.b]);
     for(const [v,i,a,b,d,t,x,y,z,f,g] of p.rows){
       if(visited.has(f+'/'+g)||codeOf(a)&&codeOf(a)!==f||codeOf(b)&&codeOf(b)!==g)continue;
       current.add(f+'/'+g);
       const k=[a,b,v].join('/');
       if(all.has(k))continue;
       const start=serviceMinutes(d),end=serviceMinutes(t);
       const l={day,code:v,trainNo:i,from:a,to:b,dep:d,arr:t,start,end,min:end-start,city:city(b),
         price:[x,y,z],at:p.at,revision,get asOf(){return stamp(p.at);},url:pairUrl(day,p.a,p.b),verified:true};
       all.set(k,l);
       if(!routes.has(a+'/'+b))routes.set(a+'/'+b,[]);
       routes.get(a+'/'+b).push(l);
     }
     for(const k of current)visited.add(k);
   }
   const data={routes,all,visited};
   if(index.size>=8)index.delete(index.keys().next().value);
   index.set(day,data);return data;
 }
 const route=(day,a,b)=>byDay(day).routes.get(a+'/'+b)||[];
 const dated11=day=>byDay(day).all.values();
 async function get(day,a,b){
   if(!active(day))throw Error('请选择今天至 '+offsetDate(14)+' 的日期');
   const f=codeOf(a),g=codeOf(b);
   if(!tele.test(f)||!tele.test(g)||f===g)throw Error('未匹配到不同的铁路车站，请使用完整站名');
   const k=[day,f,g].join('/');
   const token=generation;
   if(inProgress.has(k))return inProgress.get(k);
   if(inProgress.size>=2)throw Error('正在查询其他区段，请稍候');
   const execute=async()=>{
     let rows;
     if(window.RailAndroid?.railData10)rows=JSON.parse(await native08('railData10',day,f,g));
     else{
       const r=await fetch(pairUrl(day,f,g),{credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(18000)});
       if(!r.ok)throw Error('查询失败');
       rows=decode(await r.json(),day);
     }
     const p={day,a:f,b:g,at:Date.now(),rows};
     if(!safeBatch(p))throw Error('数据格式异常');
     // Never attach a different city's fare to a selected train.
     p.rows=rows.filter(r=>(r[9]===f||city(r[2])===city(a))&&(r[10]===g||city(r[3])===city(b)));
     if(rows.length&&!p.rows.length)throw Error('车站与返回数据不一致');
     if(token!==generation)throw Error('查价已取消');
     store(p);return p.rows.length;
   };
   const job=execute().catch(()=>{throw Error(window.RailAndroid?'未收到可核验的 12306 数据，请稍后再试':'浏览器可能限制跨站查询，请在安卓版刷新或去 12306 查询');}).finally(()=>{if(inProgress.get(k)===job)inProgress.delete(k);});
   inProgress.set(k,job);return job;
 }
 let directory;
 async function terminals(day,from,other,mode){
   const token=generation;
   if(!active(day))throw Error('可查询含今天在内 15 天的始发终到目录');
   if(!directory||directory.day!==day||Date.now()-directory.at>900000){
     try{
       let rows;
       if(window.RailAndroid?.railData10)rows=JSON.parse(await native08('railData10',day,'',''));
       else{
         const r=await fetch(src+'queryTrainInfo/getTrainName?date='+day,{credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(18000)});
         if(!r.ok)throw Error();
         rows=(await r.json()).data.flatMap(t=>{
           const g=tidy(t.station_train_code).match(/^([GDC]\d{1,5})\(([^-]+)-([^-]+)\)$/);
           return g?[[g[1],t.train_no,g[2],g[3]]]:[];
         });
       }
       if(!Array.isArray(rows)||!rows.length||rows.length>25000||!rows.every(r=>Array.isArray(r)&&r.length===4&&match(r[0],code)&&match(r[1],number)&&match(r[2],name)&&match(r[3],name)))throw Error();
       if(token!==generation)throw Error('时刻已更新');
       directory={day,rows,at:Date.now()};
     }catch{throw Error('未取得铁路目录，建议用安卓版按城市查价或稍后再试。');}
   }
   const a=new Map(),b=new Map();
   for(const [id,no,x,y] of directory.rows){
     const c=city(x),dest=city(y);
     if(mode==='G'&&id[0]!=='G'||dest===from||dest===other||!codeOf(y))continue;
     const m=c===from?a:c===other?b:null;
     if(m)m.set(y,(m.get(y)||0)+1);
   }
   return [...a].filter(([n])=>!other||b.has(n)).map(([n,count])=>[n,count+(b.get(n)||0)]).sort((x,y)=>y[1]-x[1]);
 }
 function service(t,confirmed){
   const a=normalize(t.from||''),b=normalize(t.to||''),day=t.day;
   const rows=route(day,a,b);if(!rows.length)return confirmed;
   const list=new Map(confirmed.map(r=>[r.code,r])),deadline=serviceMinutes(t.deadline);
   for(const l of rows){
     const old=list.get(l.code),keep=old?.dep===l.dep&&old.arr===l.arr;
     list.set(l.code,{code:l.code,date:day,from:a,to:b,dep:l.dep,arr:l.arr,source:'铁路 12306 · 票价查询',url:l.url,
       durationMinutes:l.min,intermediateStops:keep?old.intermediateStops:[],unknownStops:!keep,
       marginMinutes:deadline==null?null:deadline-l.end,price:l.price,at:l.at,revision:l.revision,asOf:l.asOf});
   }
   return [...list.values()];
 }
 function legs(day,c,back,cutoff,mode,base){
   const start=names(c), rows=new Map(),data=byDay(day),feed=db();
   const add=l=>{
     if(mode!=='all'&&!/^[GDC]\d+$/.test(l.code)||mode==='G'&&l.code[0]!=='G'||l.start<=cutoff||city(l.from)===city(l.to)||city(back?l.to:l.from)!==c)return;
     const id=[l.from,l.to,l.code].join('/');
     const prev=rows.get(id);
     const via=l.via||(prev?.dep===l.dep&&prev?.arr===l.arr?prev.via:null);
     rows.set(id,{...l,city:city(l.to),via,plannedStops:!!(via&&!l.via&&prev?.reference)});
   };
   if(feed)for(const l of feed.legs(day,start,back))add({...l,url:feed.info.url,reference:true});
   for(const l of base)add({...l,verified:true});
   for(const l of data.all.values())add(l);
   return Array.from(rows.values());
 }
 function fare(l,seat=0){const n=l?.price?.[seat];return n>0?n/10:null;}
 function sum(x,y,seat){const a=fresh(x,seat),b=fresh(y,seat);return a&&b?Math.round((a+b)*10)/10:null;}
 function priceText(l,seat){
   return seats.map((s,i)=>(seat===undefined||Number(seat)===i)&&fare(l,i)?s+' ¥'+fare(l,i):'').filter(Boolean).join(' · ');
 }
 return {decode,valid,active,city,names,station,codeOf,normalize,legs,route,service,get,clear,priceText,seats,fare,sum,db,live,terminals,dated11,history,stale,expired,fresh};
})();

