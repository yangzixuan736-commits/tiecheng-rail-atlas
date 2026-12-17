// A10. Only GTFS plan geometry in time. No assumptions about fares,
// interchange feasibility, ticket availability or station gate closure.
const pathsA10=(()=>{
  const DAY=1440,WAIT=720,MS=86400000;
  const bounds={ms:140,maxScans:160000,maxLinks:12000,maxResults:6000};
  const now=()=>typeof performance==='object'?performance.now():Date.now();
  const hhmm=m=>String(Math.floor(m%DAY/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  const valid=d=>typeof d==='string'&&/^20\d\d-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
  function stations(feed){
    const stops=feed?.data?.stops;
    if(feed?.failed||!Array.isArray(stops)||stops.length>7000)return [];
    const known=new Map(),unique=new Set(),duplicates=new Set(),out=new Map();
    if(typeof stationBook!=='undefined')for(const [name,city,id] of stationBook)known.set(id,{name,city});
    for(const [,name] of stops){
      if(unique.has(name))duplicates.add(name);
      unique.add(name);
    }
    for(const [id,name] of stops){
      const exact=known.get(id);
      // A homonym must have its own code-level evidence. Never infer a city
      // from directional suffixes or from two stations sharing a spelling.
      const city=feed.cities?.[id]||(exact?.name===name?exact.city:'')||
        (!duplicates.has(name)&&feed.cities?.[name]);
      out.set(id,{id,name,city:typeof city==='string'?city.trim():''});
    }
    return [...out.values()];
  }
  function search(feed,q,visit,limits={}){
    const began=now();
    const cap=k=>Number.isFinite(limits[k])?Math.max(0,Math.min(Math.floor(limits[k]),bounds[k])):bounds[k];
    const scans=cap('maxScans'),maxLinks=cap('maxLinks'),maxResults=cap('maxResults'),ms=cap('ms');
    const stats={truncated:false,reason:'',scanned:0,elapsed:0,count:0,direct:0,transfers:0,cross:0,
      boardings:0,early:0,late:0,excluded:0,links:0};
    function done(reason=''){
      stats.elapsed=Math.round((now()-began)*10)/10;
      if(!stats.reason)stats.reason=reason;
      return stats;
    }
    function stop(reason){
      stats.truncated=true;stats.reason=reason+'，只列出已检查的组合';return false;
    }
    function budget(){
      if(stats.truncated)return false;
      if(stats.scanned>=scans)return stop('达到搜索步数上限');
      if((stats.scanned++&31)===0&&now()-began>=ms)return stop('达到搜索时间上限');
      return true;
    }
    const {day,earliest=0,latest=2879,excludeCross=false}=q;
    const data=feed?.data;
    if(!data||feed.failed||!valid(data.first)||!data.trips?.length)return done('本机时刻资料不可用，请检查资料版本');
    if(!valid(day))return done('请选择有效的乘客上车日');
    if(day<data.first||day>feed.info?.lastBoard)return done('上车日超出本机时刻资料范围');
    if(!Number.isInteger(earliest)||!Number.isInteger(latest)||earliest<0||earliest>=DAY||latest<=earliest||latest>=3*DAY)
      return done('请核对上车日、最早出发与最晚到达的时间范围');
    const list=stations(feed),codes=new Map(list.map(s=>[s.id,s]));
    const from=codes.get(String(q.from).trim().toUpperCase()),to=codes.get(String(q.to).trim().toUpperCase());
    if(!from||!to)return done('所选站码不在本机时刻库，请重新选站');
    if(from===to)return done('请分别选择不同的上下车站');
    const zero=Date.parse(day),offset=(zero-Date.parse(data.first))/MS;
    const dates=new Map([[0,day]]);
    function date(n){
      if(!dates.has(n))dates.set(n,new Date(zero+n*MS).toISOString().slice(0,10));
      return dates.get(n);
    }
    const runs=(t,d)=>feed.runsOn?feed.runsOn(t,d):data.calendar[t[2]].includes(d);
    function calls(stop,fn){
      const at=(t,j)=>budget()&&(list[t[j]].id!==stop.id||fn(t,j)!==false);
      if(feed.stopsAt)return feed.stopsAt(stop.name,at);
      // Tiny standalone feeds without the indexed adapter use the same cap.
      for(const t of data.trips)for(let j=3;j<t.length;j+=3)if(!at(t,j))return;
    }
    function leg(t,i,j,delta){
      const start=t[i+2]+delta*DAY,end=t[j+1]+delta*DAY;
      const a=list[t[i]],b=list[t[j]];
      return {from:a.name,fromId:a.id,to:b.name,toId:b.id,code:t[0],trainNo:t[1],start,end,
        originDay:date(delta),day:date(Math.floor(start/DAY)),arrDay:date(Math.floor(end/DAY)),dep:hhmm(start),arr:hhmm(end)};
    }
    function emit(legs,cross=false){
      if(stats.count>=maxResults)return stop('达到候选组合上限');
      if(now()-began>=ms)return stop('达到搜索时间上限');
      stats.count++;
      if(legs.length===1)stats.direct++;
      else{stats.transfers++;if(cross)stats.cross++;}
      visit(legs);
      return true;
    }
    // Search by stop ID within name postings. Enumerate direct trips before
    // storing any first-leg transfer calls. No calendar-day expansion here.
    function departures(fn){
      calls(from,(t,i)=>{
        if(i+3>=t.length)return;
        const delta=-Math.floor(t[i+2]/DAY);
        if(!runs(t,offset+delta))return;
        return fn(t,i,delta,t[i+2]%DAY);
      });
    }
    departures((t,i,d,start)=>{
      stats.boardings++;
      if(start<earliest){stats.early++;return;}
      for(let j=i+3;j<t.length;j+=3){
        if(!budget())return false;
        if(t[j+1]+d*DAY>latest){stats.late++;break;}
        if(list[t[j]].id===to.id&&!emit([leg(t,i,j,d)]))return false;
      }
    });
    if(stats.truncated)return done();
    if(!stats.boardings)return done('上车日未收录从该站开出的列车，含前日始发列车');
    if(stats.early===stats.boardings)return done('已收录的列车均早于最早出发时间');
    const byId=new Map(),byCity=new Map();
    function remember(map,key,v){
      if(!map.has(key))map.set(key,[]);
      map.get(key).push(v);
    }
    departures((t,i,d,start)=>{
      if(start<earliest)return;
      for(let j=i+3;j<t.length;j+=3){
        if(!budget())return false;
        const end=t[j+1]+d*DAY,station=list[t[j]];
        if(end>=latest)break;
        if(station===from||station===to)continue;
        if(stats.links>=maxLinks)return stop('达到换乘索引容量上限');
        const v={t,i,j,d,end,station};
        remember(byId,station.id,v);
        if(station.city)remember(byCity,station.city,v);
        stats.links++;
      }
    });
    if(stats.truncated)return done();
    // Binary search the incoming calls by arrival minute. Only calls in
    // [outgoing departure - 720, outgoing departure) can be paired.
    for(const map of [byId,byCity])for(const group of map.values())group.sort((a,b)=>a.end-b.end);
    function join(group,t,i,j,d,station,cross){
      if(!group)return true;
      const start=t[i+2]+d*DAY;
      let lo=0,hi=group.length;
      while(lo<hi){
        const k=(lo+hi)>>1;
        if(group[k].end<start-WAIT)lo=k+1;else hi=k;
      }
      for(let k=lo;k<group.length&&group[k].end<start;k++){
        if(!budget())return false;
        const a=group[k];
        if(a.t[1]===t[1]||cross&&a.station===station)continue;
        if(cross&&excludeCross){stats.excluded++;continue;}
        if(!emit([leg(a.t,a.i,a.j,a.d),leg(t,i,j,d)],cross))return false;
      }
      return true;
    }
    if(stats.links)calls(to,(t,j)=>{
      if(j===3)return;
      for(let arrival=0;arrival<=Math.floor(latest/DAY);arrival++){
        const d=arrival-Math.floor(t[j+1]/DAY),end=t[j+1]+d*DAY;
        if(end<=earliest||!runs(t,offset+d))continue;
        if(end>latest){stats.late++;continue;}
        for(let i=j-3;i>=3;i-=3){
          if(!budget())return false;
          if(t[i+2]+d*DAY<=earliest)break;
          const station=list[t[i]];
          if(station===from||station===to)continue;
          if(!join(byId.get(station.id),t,i,j,d,station,false))return false;
          if(station.city&&!join(byCity.get(station.city),t,i,j,d,station,true))return false;
        }
      }
    });
    if(stats.count||stats.truncated)return done();
    if(stats.excluded)return done('时间窗内找到跨站衔接，已按条件排除');
    return done('时间窗内未找到直达或间隔不超过 12 小时的一次换乘，请放宽到达时间或核对车站和资料覆盖');
  }
  return {stations,search,bounds:Object.freeze(bounds)};
})();
if(typeof module==='object'&&module.exports)module.exports=pathsA10;
