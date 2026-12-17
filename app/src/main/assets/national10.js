// 铁程 · GTFS 经停查询。只读五个文本表，不执行归档内脚本。
// Data: wensimehrp (Jeremy Gao), Chinese Railway GTFS, CC BY 4.0.
// https://github.com/wensimehrp/chinese-railway-gtfs · https://creativecommons.org/licenses/by/4.0/
// Adapted: selected columns, normalized midnight times/terminal fields and telecodes,
// condensed service calendars and stop indexes. Original timetable via RailGo-Parser.
'use strict';
function releaseDay10(tag){
  if(typeof tag!=='string'||!/^gtfs-20\d{6}-(?:[01]\d|2[0-3])[0-5]\d[0-5]\d$/.test(tag))return '';
  const day=tag.slice(5,9)+'-'+tag.slice(9,11)+'-'+tag.slice(11,13);
  return Number.isFinite(Date.parse(day))&&new Date(day).toISOString().slice(0,10)===day?day:'';
}
const railFeed10=(()=>{
  const source='wensimehrp (Jeremy Gao) · 中国铁路 GTFS';
  const home='https://github.com/wensimehrp/chinese-railway-gtfs';
  const dayMs=86400000, bad=()=>{throw Error('时刻包格式或内容不符合中国铁路 GTFS 规范');};
  const check=ok=>{if(!ok)bad();};
  const integer=(v,max)=>Number.isInteger(v)&&v>=0&&v<max;
  const text=(v,pattern)=>typeof v==='string'&&pattern.test(v);
  const size=(list,max)=>Array.isArray(list)&&list.length>0&&list.length<=max;
  const safeDay=v=>text(v,/^20\d\d-\d\d-\d\d$/)&&Number.isFinite(Date.parse(v))&&
    new Date(v).toISOString().slice(0,10)===v;
  const pretty=v=>v.slice(0,4)+'-'+v.slice(4,6)+'-'+v.slice(6,8);
  const dayNo=v=>Date.parse(v)/dayMs;
  const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
  function minute(s){
    check(text(s,/^\d{2}:[0-5]\d:00$/));
    return Number(s.slice(0,2))*60+Number(s.slice(3,5));
  }
  function compactDay(v){
    check(text(v,/^20\d{6}$/)&&safeDay(pretty(v)));
    return pretty(v);
  }
  // These five upstream tables have simple text fields (no embedded CSV quoting).
  // Reject changes to that format so shifted columns cannot silently become times.
  function rows(files,table,required,max,consume){
    const raw=files[table+'.txt'];
    check(typeof raw==='string'&&raw.length>0&&raw.length<=max*100+1024&&!/["\0\ufffd]/.test(raw));
    let header=null,indices,count=0;
    const lines=/[^\n\r]+/g;
    let line;
    while((line=lines.exec(raw))){
      check(line[0].length<=512);
      const fields=line[0].split(',');
      if(!header){
        fields[0]=fields[0].replace(/^\uFEFF/,'');
        header=fields;
        indices=required.split(' ').map(k=>header.indexOf(k));
        check(new Set(header).size===header.length&&indices.every(i=>i>=0));
      }else{
        check(++count<=max&&fields.length===header.length);
        consume(...indices.map(i=>fields[i]));
      }
    }
    check(count>0);
  }
  // The compact format is JSON-only. A trip contains [code,internalId,calendarIndex,
  // stationIndex,arrivalMinutes,departureMinutes, stationIndex,...] in boarding order.
  function fromCSV(files,updated,url){
    check(files&&typeof files==='object');
    const data={v:1,stops:[],trips:[],calendar:[]};
    rows(files,'feed_info','feed_publisher_url feed_version feed_start_date feed_end_date',1,(publisher,ver,a,b)=>{
      check(publisher===home);
      data.version=compactDay(ver);
      data.updated=updated||data.version;
      data.url=url||home+'/releases';
      data.first=compactDay(a);
      data.last=compactDay(b);
    });
    const stops=new Map(),services=new Map(),trips=new Map();
    rows(files,'stops','stop_id stop_name stop_lon stop_lat',7000,(id,name,lon,lat)=>{
      check(!stops.has(id)&&lon!==''&&lat!=='');
      stops.set(id,data.stops.length);
      // Dec 2026 feed contains "UUH/" for 徐州东.
      data.stops.push([id==='UUH/'&&name==='徐州东'?'UUH':id,name,Number(lon),Number(lat)]);
    });
    const base=dayNo(data.first);
    rows(files,'calendar_dates','service_id date exception_type',100000,(id,d,kind)=>{
      check(/^S\d{1,6}$/.test(id)&&kind==='1');
      if(!services.has(id)){
        services.set(id,data.calendar.length);
        data.calendar.push([]);
      }
      data.calendar[services.get(id)].push(dayNo(compactDay(d))-base);
    });
    rows(files,'trips','trip_id trip_short_name service_id',25000,(id,code,service)=>{
      check(services.has(service)&&!trips.has(id));
      const t=[code,id,services.get(service)];
      trips.set(id,t);
      data.trips.push(t);
    });
    rows(files,'stop_times','trip_id stop_id stop_sequence arrival_time departure_time',300000,(id,stop,seq,arr,dep)=>{
      const t=trips.get(id);
      check(t&&stops.has(stop)&&seq===String(t.length/3)&&t.length<303);
      t.push(stops.get(stop),minute(arr),minute(dep));
    });
    for(const t of data.trips){
      // At termini only arrival is relevant. A stop spanning midnight is tagged
      // with departure's day for both fields. Correct only unambiguous rollovers.
      t[4]=t[5];
      t[t.length-1]=t[t.length-2];
      for(let j=6;j<t.length-3;j+=3){
        const a=t[j+1],d=t[j+2];
        if(a>d&&a-1440>t[j-1]&&d-(a-1440)>=0&&d-(a-1440)<180)t[j+1]-=1440;
      }
    }
    return data;
  }
  // Validate again at the persisted data boundary, not just when reading a ZIP.
  function create(data){
    check(data&&data.v===1&&safeDay(data.version)&&safeDay(data.updated)&&
      safeDay(data.first)&&safeDay(data.last)&&
      text(data.url,/^https:\/\/github\.com\/wensimehrp\/chinese-railway-gtfs\/releases(?:\/latest|\/tag\/gtfs-\d{8}-\d{6})?$/));
    const {stops,calendar,trips,first,last,version,updated,url}=data;
    if(url.includes('/tag/'))check(version===releaseDay10(url.split('/').pop()));
    if(Object.hasOwn(data,'releaseDigest'))check(text(data.releaseDigest,/^sha256:[a-f0-9]{64}$/));
    if(Object.hasOwn(data,'storageDigest'))check(text(data.storageDigest,/^sha256:[a-f0-9]{64}$/)&&
      !!data.releaseDigest&&url.includes('/tag/'));
    const base=dayNo(first),span=dayNo(last)-base+1;
    check(span>=1&&span<=366&&size(stops,7000)&&size(calendar,25000)&&size(trips,25000));
    const dates=Array.from({length:span},(_,n)=>new Date((base+n)*dayMs).toISOString().slice(0,10));
    const dayIndex=new Map(dates.map((d,i)=>[d,i]));
    const all=new Uint32Array(span),G=new Uint32Array(span),GDC=new Uint32Array(span);
    const usage=new Uint32Array(stops.length),points=Object.create(null),telecodes=Object.create(null);
    const names=[],index=new Map(),codes=new Set(),numbers=new Set(),ids=new Set();
    for(const row of stops){
      check(Array.isArray(row)&&row.length===4);
      const [id,name,lon,lat]=row;
      check(text(id,/^[A-Z]{3}$/)&&!ids.has(id)&&text(name,/^[\u3400-\u9fff]{1,15}$/)&&
        Number.isFinite(lon)&&lon>=60&&lon<=150&&Number.isFinite(lat)&&lat>=5&&lat<=60);
      ids.add(id);
      names.push(name);
      if(!index.has(name))index.set(name,[]);
    }
    let total=0;
    const days=calendar.map(list=>{
      check(size(list,span)&&(total+=list.length)<=100000);
      const flags=new Uint8Array(span);
      for(const n of list){
        check(integer(n,span)&&!flags[n]);
        flags[n]=1;
      }
      return flags;
    });
    // The final station has no boarding. A train can still take passengers
    // after the last origin date in the service calendar.
    const lastOrigin=calendar.map(list=>Math.max(...list));
    let calls=0,lastBoard=0;
    for(const t of trips){
      check(Array.isArray(t)&&t.length>=9&&t.length<=303&&t.length%3===0);
      const [code,no,c]=t;
      check(text(code,/^[A-Z]?\d{1,5}$/)&&text(no,/^[A-Za-z0-9]{12}$/)&&
        !numbers.has(no)&&!codes.has(code)&&integer(c,calendar.length)&&integer(t[5],1440));
      codes.add(code);numbers.add(no);
      lastBoard=Math.max(lastBoard,lastOrigin[c]+Math.floor(t[t.length-4]/1440));
      const g=code[0]==='G',fast=g||code[0]==='D'||code[0]==='C';
      for(const n of calendar[c]){
        all[n]++;
        if(g)G[n]++;
        if(fast)GDC[n]++;
      }
      for(let j=3;j<t.length;j+=3){
        const s=t[j],a=t[j+1],d=t[j+2];
        check(++calls<=300000&&integer(s,stops.length)&&integer(a,6000)&&integer(d,6000)&&
          a<=d&&(j===3||t[j-1]<a));
        usage[s]++;
        index.get(names[s]).push(t,j);
      }
    }
    check(all[0]&&all[span-1]);
    const freq=Object.create(null);
    stops.forEach(([id,name,lon,lat],i)=>{
      if(!freq[name]||freq[name]<usage[i]){
        freq[name]=usage[i];points[name]=[lon,lat];telecodes[name]=id;
      }
    });
    const cutoff=Math.max(...all)/2;
    let denseLast='';
    for(let i=0;i<span;i++)if(all[i]>=cutoff)denseLast=dates[i];
    const info={first,last,version,source,url,updated,count:trips.length,denseLast,calls,
      lastBoard:new Date((base+lastBoard)*dayMs).toISOString().slice(0,10),dailyPeak:cutoff*2,
      license:'CC BY 4.0',licenseUrl:'https://creativecommons.org/licenses/by/4.0/'};
    function count(day,mode='all'){
      const i=dayIndex.get(day);
      return (mode==='G'?G:mode==='GDC'?GDC:all)[i]||0;
    }
    function legs(day,stations,back=false){
      // Intermediate stops can board after the calendar's last origin.
    const d=dayIndex.get(day)??(day>last&&day<=info.lastBoard&&safeDay(day)?dayNo(day)-base:undefined),out=[];
      if(d===undefined||!Array.isArray(stations))return out;
      function add(t,i,j){
        const shift=Math.floor(t[i+2]/1440),n=d-shift;
        if(n<0||!days[t[2]][n]||Math.floor(t[j+1]/1440)!==shift)return;
        const start=t[i+2]%1440,end=t[j+1]%1440,from=names[t[i]],to=names[t[j]];
        if(from===to||end<=start)return;
        const via=[];
        for(let k=i+3;k<j;k+=3)via.push(names[t[k]]);
        out.push({day,originDay:dates[n],code:t[0],trainNo:t[1],from,to,dep:clock(start),arr:clock(end),
          start,end,min:end-start,via,url});
      }
      for(const station of new Set(stations)){
        const matches=index.get(station);
        if(!matches)continue;
        for(let m=0;m<matches.length;m+=2){
          const t=matches[m],k=matches[m+1];
          if(back){
            for(let i=3;i<k;i+=3)add(t,i,k);
          }else{
            for(let j=k+3;j<t.length;j+=3)add(t,k,j);
          }
        }
      }
      return out;
    }
    // The optional extended planner reads the same stop postings and origin
    // calendar as legs(). Keep the original same-day shortcut unchanged.
    function stopsAt(name,visit){
      const calls=index.get(name);
      if(calls)for(let i=0;i<calls.length;i+=2)if(visit(calls[i],calls[i+1])===false)break;
    }
    const runsOn=(train,n)=>days[train[2]][n]===1;
    return {data,info,count,legs,stopsAt,runsOn,stations:Array.from(index.keys()),cities:{},points,telecodes,hasDay:day=>count(day)>0};
  }
  return {create,fromCSV};
})();
function createNational10(data){return railFeed10.create(data);}
function nationalFromCSV10(files,updated,url){return railFeed10.fromCSV(files,updated,url);}
// Keep the update and official-query paths reachable if the bundled feed
// could not load. The strict parser still rejects invalid updates and imports.
function initialTimetable10(){
  if(typeof window==='undefined')return null;
  try{return createNational10(window.GTFS10);}
  catch{
    const data={trips:[],stops:[],calendar:[],first:'',last:''};
    window.GTFS10=data;
    return {failed:true,data,info:{first:'',last:'',lastBoard:'',version:'',denseLast:'',count:0,calls:0,
      licenseUrl:'https://creativecommons.org/licenses/by/4.0/',url:'https://github.com/wensimehrp/chinese-railway-gtfs/releases'},stations:[],points:{},cities:{},
      telecodes:{},count:()=>0,hasDay:()=>false,legs:()=>[]};
  }
}
let national10=initialTimetable10();
if(typeof module==='object'&&module.exports)module.exports={createNational10,nationalFromCSV10};

