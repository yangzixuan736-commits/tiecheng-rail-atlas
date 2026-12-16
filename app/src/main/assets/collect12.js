const collect12=(()=>{
 const roster=[
  ['复兴号','CR200J CR300AF CR300BF CR400AF CR400BF CR400AF-A CR400BF-A CR400AF-B CR400BF-B CR400AF-Z CR400BF-Z CR450AF CR450BF'],
  ['和谐号','CRH1A CRH1B CRH1E CRH2A CRH2B CRH2C CRH2E CRH3C CRH3A CRH5A CRH5G CRH6A CRH6F CRH380A CRH380AL CRH380B CRH380BL CRH380CL CRH380D'],
  ['电力机车','韶山1型 韶山3型 韶山4型 韶山7E型 韶山8型 韶山9型 HXD1 HXD1D HXD2 HXD3 HXD3C HXD3D'],
  ['内燃机车','东风4B型 东风4D型 东风5型 东风7型 东风8B型 东风11型 东风11G型 HXN3 HXN5'],
  ['蒸汽机车','前进型 建设型 上游型 人民型 胜利型'],
  ['经典客车','绿皮车 双层客车 卧铺客车 22型 25B型 25G型 25K型 25T型'],
  ['特殊列车','检测列车 旅游专列 动车组检测车 高速综合检测列车']
 ].map(([family,list])=>[family,list.split(' ')]);
 const store='tc-stamps12',labels=['见过','拍过','坐过'];
 function stats(){return passport11.summarize(record,'',pref09('tc-corridors11',[]));}
 function awards(){
   const y=stats(),r=y.stats,coverage=typeof atlas12==='object'?atlas12.coverage():[];
   const points=id=>coverage.find(s=>s.id===id)||{count:0,total:1};
   const nights=record.filter(t=>{
     if(!t.footprint||t.day>offsetDate(0))return false;
     const c=daybookDefaults(t);return c.arrDay>t.day&&c.arrDay<=offsetDate(0)&&c.dep&&c.arr&&stationName(t.footprint.from)===stationName(t.from)&&stationName(t.footprint.to)===stationName(t.to);
   }).length;
   const items=[['初次启程',r.rides,1,'次'],['千里铁道',r.km,1000,'km'],['铁路旅行家',r.km,10000,'km'],
    ['纵贯南北',points('jingguang').count,points('jingguang').total,'京广站间'],['横跨东西',points('hukun').count,points('hukun').total,'沪昆站间'],
    ['雪域天路',points('qingzang').count,1,'青藏站间'],['夜行旅人',nights,10,'跨夜段'],['百站收藏家',y.stations.size,100,'站'],['八纵八横',y.badges.size,16,'通道'],['全国铁路探索者',y.provinces.size,34,'省级地区']];
   return items.map(([name,value,target,unit])=>({name,value,target,unit,done:value>=target,ratio:Math.min(1,value/target)}));
 }
 function badges(){
   const list=awards();
   toolDialog08('铁路探索勋章',`<section class="mod12"><article class="tile12"><small>TRAVEL LOG　/　探索进度</small><h2>已解锁 ${list.filter(v=>v.done).length} 枚</h2><p>按本人已登记足迹计算，跨夜需有完整上下车时刻。同一站间重复乘坐只计一次线路进度。</p></article>
    <div class="badgeWall12">${list.map((v,i)=>`<div class="${v.done?'lit12':''}"><span style="--pct:${v.ratio*100}%"><i>${v.done?'★':String(i+1).padStart(2,'0')}</i></span><b>${v.name}</b><small>${v.done?'已达成　'+journalNum08(v.value):journalNum08(v.value)+' / '+journalNum08(v.target)} ${v.unit}</small></div>`).join('')}</div>
    <small>“八纵八横”按每条通道至少乘过一段计。京广与沪昆需完成图中全部代表站间。其他线路请在未乘地图关联，省级地区按已知城市索引统计。</small>
    <div class="grid08"><button onclick="openAtlas12()">关联实际线路</button><button onclick="passport11.open()">查看护照</button></div></section>`,'badges12');
 }
 async function open(){
   const d=toolDialog08('车型收藏册','<section class="mod12"><div class="grid08"><button onclick="openVision08(\'train\')">拍照识车</button><button onclick="openLens09()">摄影记录</button></div><label>搜索车型<input type="search" maxlength="30" placeholder="如 CR400AF、韶山"></label><select aria-label="筛选收藏状态"><option>全部车型</option><option>我见过的</option><option>我拍过的</option><option>我坐过的</option><option>还未收集</option></select><small>亮色为已收藏。识车收藏、摄影册和乘车足迹会自动关联完全匹配的型号，关联标记需到对应记录修改。其他可手动点亮。</small><div class="shelf12"></div></section>','collect12');
   let files=[];
   try{files=await lensDB09('list');}catch{}
   const sets=[collection08(),files.filter(x=>!x.spot).map(x=>x.model),[...stats().stats.models]].map(a=>new Set(a.filter(Boolean).map(s=>s.toUpperCase())));
   const all=[...new Set(sets.flatMap(s=>[...s]))].filter(s=>!roster.some(([k,x])=>x.includes(s)));
   const groups=all.length?[...roster,['其他记录',all]]:roster,entries=groups.flatMap(([k,l])=>l);
   let selected=pref09(store,[]);if(!Array.isArray(selected))selected=[];
   const search=d.querySelector('input'),filter=d.querySelector('select'),out=d.querySelector('.shelf12');
   function draw(){
     const mark=(n,i)=>sets[i].has(n)||selected.includes(n+'|'+i),has=n=>labels.some((v,i)=>mark(n,i));
     let html='';
     for(const [title,names] of groups){
       const list=names.filter(n=>(title+n).toUpperCase().includes(search.value.trim().toUpperCase())&&(!filter.selectedIndex||(filter.selectedIndex===4?!has(n):mark(n,filter.selectedIndex-1))));
       if(!list.length)continue;
       html+='<h3>'+title+'　'+names.filter(has).length+' / '+names.length+'</h3>'+list.map(n=>`<article class="tile12"><b>${esc(n)}</b><div>${labels.map((w,i)=>`<button data-model="${entries.indexOf(n)}" data-kind="${i}" aria-pressed="${mark(n,i)}" ${sets[i].has(n)?'disabled':''}>${mark(n,i)?'✓ ':''}${w}</button>`).join('')}</div></article>`).join('');
     }
     out.innerHTML=html||'<p>没有符合条件的车型</p>';
   }
   out.onclick=e=>{
     const b=e.target.closest('button[data-model]');if(!b)return;
     const k=entries[+b.dataset.model]+'|'+b.dataset.kind,newList=selected.includes(k)?selected.filter(x=>x!==k):[...selected,k];
     try{checkBackupPrivacy(newList);localStorage.setItem(store,JSON.stringify(newList));selected=newList;draw();}catch{msg('本机未能保存，请检查可用空间');}
   };
   search.oninput=filter.onchange=draw;draw();
 }
 return {badges,awards,open};
})();

function openPhoto12(){
 const d=toolDialog08('铁路摄影助手',`<section class="mod12"><form><div class="grid08">
   <label>附近车站<input name="name" maxlength="32" required value="${esc(trip.from||'南京南')}"></label>
   <label>拍摄日期<input name="day" type="date" required value="${offsetDate(0)}"></label></div>
   <label>取景时间 · 北京时间<input name="at" type="time" required value="16:30"></label>
   <button class="primary wide">计算拍摄光线</button></form><div class="photo12"></div>
   <div class="grid08"><button onclick="openLens09()">相册与观景点</button><button onclick="openVision08('train')">识别车组</button></div>
   <small>选择允许拍摄的公共区域，遵守现场管理。请勿进入封闭区或靠近轨道。仅在分享时勾选才会将拍摄时间、编号和地点加到水印。</small></section>`,'photo12');
 const f=d.querySelector('form'),out=d.querySelector('.photo12');
 function show(){
   const {name,day,at}=Object.fromEntries(new FormData(f)),n=rail10.normalize(name.trim()),point=range09.point(n);
   if(!point){out.textContent='请填写有坐标的完整车站名';return;}
   const [x,y]=point,{rise,set,up,down}=sun12.windows(day,x,y),{alt,az}=sun12.solar(day,serviceMinutes(at),x,y),fmt=m=>m==null?'—':replay11.hhmm(m);
   const bearing=['北','东北','东','东南','南','西南','西','西北'][Math.round(az/45)%8];
   out.innerHTML=`<div class="sunHero12"><small>${esc(n)}站附近　·　日照估算</small><h2>${fmt(rise)}　/　${fmt(set)}</h2>
    <p>日出　/　日落</p><svg viewBox="0 0 288 78" aria-label="全天太阳高度曲线"><path d="M0 70H288" stroke="#98cde2"/><path d="${Array.from({length:145},(_,i)=>(i?'L':'M')+i*2+','+(70-Math.max(0,sun12.solar(day,i*10,x,y).alt)*.72)).join('')}" fill="none" stroke="#ffcc78" stroke-width="2.6"/><circle cx="${serviceMinutes(at)/5}" cy="${70-Math.max(0,alt)*.72}" r="5" fill="#ffe1a6"/></svg>
    <p>${at}　${alt>0?'太阳在'+bearing+'方 '+Math.round(az)+'°，高度 '+Math.round(alt)+'°':'太阳在地平线以下'}</p></div>
    <p>低角度暖光窗口<br>${fmt(rise)} — ${fmt(up)}　/　${fmt(down)} — ${fmt(set)}</p>
    <small>按太阳高度约 −0.83° 至 6° 估算，不含建筑或山体遮挡。</small>
    <button class="wide" data-wx>联网查天气和能见度</button><p role="status"></p><small>按需向 Open-Meteo 发送站点坐标，CC BY 4.0。只提供未来 16 天内小时预报。</small>
    ${n==='香港西九龙'?'<p>公共观景台 · 站区休憩空间，通常 07:00–22:00，受天气及活动影响。'+sourceLink('https://www.highspeed.mtr.com.hk/sc/services-facilities/station-facilities.html','港铁指引')+'</p>':''}`;
   const b=out.querySelector('button'),p=out.querySelector('[role=status]');
   b.onclick=async()=>{
     if(day<offsetDate(0)||day>offsetDate(15)){p.textContent='不在预报日期范围';return;}
     const url='https://api.open-meteo.com/v1/forecast?latitude='+y.toFixed(4)+'&longitude='+x.toFixed(4)+'&timezone=Asia%2FShanghai&hourly=visibility,weather_code&forecast_days=16';
     try{
       b.disabled=true;
       const data=window.RailAndroid?.optionalData?JSON.parse(await native08('optionalData',url)):await (await fetch(url,{redirect:'error',signal:AbortSignal.timeout(15000)})).json();
       const h=data.hourly,i=h.time.indexOf(day+'T'+at.slice(0,2)+':00');
       if(i<0||!Number.isFinite(h.visibility[i]))throw Error();
       p.textContent=h.time[i].slice(-5)+'　'+weatherName08(h.weather_code[i])+' · 能见度约 '+(h.visibility[i]/1000).toFixed(1)+' km';
     }catch{p.textContent='暂时未取得预报，请稍后重试';}finally{b.disabled=false;}
   };
 }
 f.onsubmit=e=>{e.preventDefault();show();};f.oninput=()=>out.replaceChildren();show();
}
async function watermark12(row,photo,include){
 try{
   const img=new Image();img.src=photo;await img.decode();
   const c=document.createElement('canvas'),factor=Math.min(1,1440/Math.max(img.width,img.height));c.width=img.width*factor;c.height=img.height*factor;
   const g=c.getContext('2d'),w=c.width,h=c.height,s=Math.min(h/9,w/24),fade=g.createLinearGradient(0,h-s*4,0,h);
   g.drawImage(img,0,0,w,h);fade.addColorStop(0,'#03112500');fade.addColorStop(1,'#031125ef');g.fillStyle=fade;g.fillRect(0,h-s*4,w,s*4);
   g.fillStyle='#80eaff';g.fillRect(s,h-s*2.61,s*.13,s*1.88);g.fillStyle='#fff';g.font='bold '+s+'px sans-serif';
   g.fillText(row.model||'铁程 · 铁路摄影',s*1.55,h-s*1.75,w-s*3);g.font=s*.56+'px sans-serif';
   g.fillText(include?[row.taken.replace('T',' '),row.unit,lensPlace09(row)].filter(Boolean).join('　·　'):'铁程　 /　 RAIL DIARY',s*1.55,h-s*.67,w-s*3);
   const pic=c.toDataURL('image/png');
   const d=toolDialog08('水印预览','<img style="width:100%" alt="水印成片" src="'+pic+'"><p>请确认照片及水印中没有不希望公开的信息。</p><button class="primary wide">分享或保存</button>','water12');
   d.querySelector('.primary').onclick=()=>window.RailAndroid?.shareCardImage?RailAndroid.shareCardImage(pic):download08(pic,'铁程-水印.png');
 }catch{msg('照片处理失败，请重新导入');}
}
