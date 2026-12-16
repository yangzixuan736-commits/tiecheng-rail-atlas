// Explicit network actions only. Weather is scoped to one station and one session.
const sky16=(()=>{
 let scene=null,nonce=0;
 const source=()=>stationName((page==='plan'&&currentJourneys().selected?.t.from)||trip.from||'');
 function sync(){
  const stamp=document.querySelector('.departureTitle>span'),body=document.body;
  if(!scene){delete body.dataset.weather16;return;}
  const valid=source()===scene.name&&Date.now()-scene.at<1800000;
  if(!valid){scene=null;delete body.dataset.weather16;stamp?.parentElement.querySelector('.now16')?.remove();return;}
  body.dataset.weather16=scene.effect;
  if(stamp&&!document.querySelector('.has-ticket')&&innerWidth>=360){
   let info=stamp.parentElement.querySelector('.now16');
   if(!info){info=document.createElement('button');info.className='now16';info.onclick=open;stamp.parentElement.append(info);}
   info.textContent=scene.desc+'　'+scene.temp+'°';
  }
 }
 function open(){
  const name=source(),xy=name&&range09.point(name);
  const d=toolDialog08('出发站天气',`<section class="mod12"><article class="tile12"><small>OPEN-METEO　/　北京时间</small><h3>${esc(name?displayStation(name):'请先选择出发站')}</h3><p>点查询仅向 Open-Meteo 发送本站参考坐标，不获取手机定位。当前天气用于模拟首页雨雪，保留 30 分钟。省电模式关闭动效。</p><p role="status"></p></article>
  <button class="primary" data-go ${xy?.every(Number.isFinite)?'':'disabled'}>查询并应用到首页</button><button data-out>清除天气</button>
  <small>当前天气为网格估算。出行安全请核对气象部门公告。</small></section>`,'weather16');
  const b=d.querySelector('[data-go]'),r=d.querySelector('[role=status]');
  r.textContent=b.disabled?'未收录本站坐标。':scene?.name===name?scene.text:'未查询';
  d.querySelector('[data-out]').onclick=()=>{nonce++;scene=null;sync();document.querySelector('.now16')?.remove();r.textContent='已清除';b.disabled=!xy;};
  b.onclick=async()=>{
    const token=++nonce;
    b.disabled=true;r.textContent='正在获取本站天气…';
    try{
      const url='https://api.open-meteo.com/v1/forecast?'+new URLSearchParams({latitude:xy[1].toFixed(3),longitude:xy[0].toFixed(3),current:'temperature_2m,weather_code',timezone:'Asia/Shanghai'});
      const data=window.RailAndroid?.optionalData?JSON.parse(await native08('optionalData',url)):await(await fetch(url,{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(14000)})).json();
      if(!d.open||nonce!==token)return;
      const c=data.current,v=c.weather_code;
      if(!Number.isInteger(v)||v<0||v>99||!Number.isFinite(c.temperature_2m)||Math.abs(c.temperature_2m)>80||!/^\d{4}-\d{2}-\d{2}T\d\d:\d\d$/.test(c.time)||Math.abs(Date.now()-Date.parse(c.time+':00+08:00'))>7200000)throw Error();
      const effect=v>=71&&v<=77||v===85||v===86?'snow':v>=51?'rain':'clear';
      const desc=v>=95?'雷暴':effect==='snow'?'雪':effect==='rain'?'雨':v>=45?'雾':v===0?'晴':'多云';
      const temp=Math.round(c.temperature_2m),text=desc+' · '+temp+'℃　'+c.time.replace('T',' ');
      scene={name,desc,temp,effect,text,at:Date.now()};sync();r.textContent=text;
    }catch{if(nonce===token)r.textContent='未获得有效天气，保留原背景。';}
    finally{if(nonce===token)b.disabled=false;}
  };
 }
 function verify(){
  const entries=record.filter(t=>!trips13.closed(t)&&t.day>=offsetDate(0)&&t.day<=offsetDate(14)&&/^[A-Z]?[0-9]{1,5}$/.test(t.train||'')&&daybookDefaults(t).arrDay===t.day).sort((a,b)=>a.day.localeCompare(b.day));
  const d=toolDialog08('核对近期车次',`<section class="mod12"><small>未来 15 天 · 仅同日到达、全程同车次号的已存行程。逐条确认后只发送车次和始发日给铁路 12306。不会改动票面和提醒。</small><div class="verify16"></div>
   <button onclick="openSchedule11()">查看时刻更新</button><button onclick="timetableLookup08()">按车次手动核对</button></section>`,'verify16');
  const el=d.querySelector('.verify16');
  if(!entries.length)el.textContent='没有符合条件的近期行程。';
  for(const t of entries){
   const item=document.createElement('article'),c=daybookDefaults(t);
   item.className='tile12';el.appendChild(item);
   item.innerHTML=`<small>${esc(t.day)}　${esc(t.train)}</small><h3>${esc(t.from)} → ${esc(t.to)}</h3><p>已存时刻　${esc(c.dep||'—')} 至 ${esc(c.arr||'—')}</p><p role="status"></p><button class="wide">确认始发日并核对</button>`;
   const status=item.querySelector('[role=status]'),b=item.querySelector('button');
   b.onclick=async()=>{
    b.disabled=true;status.textContent='核对中…';
    try{
     const train=await getTrain08(t.day,t.train);
     if(!d.open)return;
     const leg=serviceLeg(train,t);
     if(!leg){status.textContent='本次查询未匹配所选停靠区间，未保存。请在 12306 核对。';return;}
     const same=c.dep===leg.dep&&c.arr===leg.arr;
     status.textContent='12306 查询　'+leg.dep+' 至 '+leg.arr+' · '+(same?'发到时间一致':'与已存信息有差异，请核对');
     b.textContent='仅写入查询资料';
     b.onclick=()=>{
      try{if(offsetDate(0)>t.day)throw Error();storeTrain08(train);status.textContent+=' · 已缓存，乘车卡未变';b.disabled=true;}
      catch{msg('日期已过或本机存储不可用。');}
     };
    }catch{status.textContent='未核实。可能为跨日、变号或服务暂不可用，不能据此判断停运。';}
    finally{b.disabled=false;}
   };
  }
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync();});
 setInterval(()=>{if(!document.hidden&&scene)sync();},60000);
 return {open,sync,verify};
})();

