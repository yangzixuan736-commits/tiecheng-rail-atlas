const passport11=(()=>{
 const corridors=window.BUILD_ROUTES10.items.filter(r=>r.stage===2&&r.cite&&r.name.endsWith('通道'));
 const key='tc-corridors11',identity=t=>JSON.stringify([t.id,t.day,t.footprint.from,t.footprint.to]);
 function stamp(t){
   const f=t.footprint,from=stationName(f.from),to=stationName(f.to);
   const km=Number(f.km)||trackKm08(storedTrack(t));
   const heights=[from,to].map(n=>[n,altitude11(n)]).filter(x=>x[1]!=null);
   const route=({'jinghu':'京沪通道','jingguang':'京哈～京港澳通道'})[f.line];
   return {from,to,km,heights,route,fixedRoute:!!route,id:identity(t),model:confirmedModel09(f.model),manual:!!f.km,day:t.day,train:t.train};
 }
 function summarize(rows,year='',saved=[]){
const rides=confirmedRides09(rows,year)
     .sort((a,b)=>b.day.localeCompare(a.day)).map(stamp);
   const logged=new Map(Array.isArray(saved)?saved.filter(i=>Array.isArray(i)&&i.length===2):[]);
   const badges=new Set(),stations=new Set(),provinces=new Set(),stats=journalFacts08(year,rows);
   let longest,high;
   for(const t of rides){
     if(!t.route)t.route=logged.get(t.id);
     if(corridors.some(c=>c.name===t.route))badges.add(t.route);
     if(t.km>0&&(!longest||longest.km<t.km))longest=t;
     for(const n of [t.from,t.to]){
       const area=journalRegions08.get(rail10.city(n));
       if(area)provinces.add(area);
       stations.add(n);
     }
     for(const p of t.heights)if(!high||p[1]>high[1])high=p;
   }
   return {rides,badges,stations,provinces,stats,longest,high};
 }
 function open(){
   const d=toolDialog08('铁路电子护照','<div class="pass11"></div>','passport11');
   const el=d.querySelector('.pass11'),today=offsetDate(0);
   const years=[...new Set([today.slice(0,4),...confirmedRides09().map(t=>t.day.slice(0,4))])].sort().reverse();
   let year='',limit=9;
   function draw(){
     const tags=pref09(key,[]);
     const {rides,badges,stations,provinces,stats,longest,high}=summarize(record,year,tags);
     const chips=(set,lit)=>[...set].map(n=>'<span class="'+(!lit||lit.has(n)?'lit':'')+'">'+esc(n)+'</span>').join('')||'<small>待点亮</small>';
     const medal=(num,n)=>'<div><b>'+num+'</b><small>'+n+'</small></div>';
     const stampCard=(t,i)=>`<article><div class="seal11"><small>${esc(t.day.replaceAll('-','.'))}</small><b>${esc(t.train||'已乘')}</b><small>铁 程</small></div>
      <div><b>${esc(t.from)} → ${esc(t.to)}</b><p>${esc(t.model||'车型未知')}${t.km?' · '+journalNum08(t.km)+' km':' · 里程未知'}</p>
      ${t.fixedRoute?'<small>'+esc(t.route)+' · 已乘区段</small>':
       '<select data-index="'+i+'" aria-label="关联实际乘坐通道"><option value="">关联已乘通道（选填）</option>'+corridors.map(c=>'<option '+(c.name===t.route?'selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select>'}
      </div></article>`;
     el.innerHTML=`<section class="passCover11"><small>RAIL PASSPORT　 /　${year||'ALL'}</small><h2>${stats.withKm?journalNum08(stats.km)+' <small>km · 参考</small>':rides.length?'里程未知':'等待第一次乘车'}</h2>
        <small>${rides.length-stats.withKm} 段里程未知 · ${rides.length-stats.withModel} 段车型未知</small>
<div class="trio11">${medal(rides.length,'乘车')+medal(provinces.size,'省级地区')+medal(stations.size,'上下车站')}</div></section>
       <div class="grid08"><select aria-label="护照年份"><option value="">全部年份</option>${years.map(y=>'<option '+(y===year?'selected':'')+'>'+y+'</option>').join('')}</select><button data-report>年度报告与海报</button></div>
       <div class="grid08"><button onclick="openReplay14()">年度回放与动图</button><button onclick="openReunion14()">车组重逢</button></div><h3>旅行印章 · ${rides.length}</h3>
       ${rides.length?rides.slice(0,limit).map(stampCard).join(''):'<p>在「我的」打开已结束的乘车卡，记录实际乘坐区段，即可自动盖章。</p>'}
       ${rides.length>limit?'<button class="wide" data-next>更多印章</button>':''}
       <h3>个人纪录</h3><p>最长一段　${longest?esc(longest.from+' → '+longest.to)+' · '+journalNum08(longest.km)+' km'+(longest.manual?'（自填）':'（轨迹估算）'):'暂无里程'}</p>
       <p>最高站周边地形　${high?esc(high[0])+' 约 '+high[1]+' m':'暂缺采样'}</p>
       <small>仅统计已登记的上下车站。海拔为已有地形采样中的最高值，轨面高度可能不同。</small>
       <h3>八纵八横 · ${badges.size} / 16</h3><div class="tags11">${chips(corridors.map(r=>r.name),badges)}</div>
       <p>点亮表示坐过其中一段。京沪、京广按已登记线路归组，其他由你按实际路径选择。通道标记只保存在本机。</p>
       <h3>省级地区 · ${provinces.size}</h3><div class="tags11">${chips(new Set(journalRegions08.values()),provinces)}</div>
       <h3>我的车站</h3><div class="tags11">${chips(stations)}</div>
       <h3>坐过的车型</h3><div class="tags11">${chips(stats.models)}</div>
       <p>${sourceLink('https://open-meteo.com/en/docs/elevation-api','Open-Meteo 高程')} · CC BY 4.0</p>`;
     el.querySelector('select').onchange=e=>{year=e.target.value;limit=9;draw();};
     el.querySelector('[data-report]').onclick=()=>{
       openJournal08('year');
       if(year){const s=document.querySelector('#journal08 select');s.value=year;s.dispatchEvent(new Event('change'));}
     };
     const more=el.querySelector('[data-next]');if(more)more.onclick=()=>{limit+=9;draw();};
     for(const sel of el.querySelectorAll('[data-index]'))sel.onchange=()=>{
       try{
         const id=rides[+sel.dataset.index].id;
         const rows=summarize(record,'',tags).rides.filter(r=>r.id!==id&&corridors.some(c=>c.name===r.route)).map(r=>[r.id,r.route]);
         if(sel.value)rows.push([id,sel.value]);
         localStorage.setItem(key,JSON.stringify(rows));
       }catch{msg('标记未保存，请检查存储空间');}
       draw();
     };
   }
   draw();
 }
 function prune(rows){
   const tags=pref09(key,[]);if(!Array.isArray(tags)||!tags.length)return;
   const ids=new Set(rows.filter(t=>t.footprint).map(identity));
   try{localStorage.setItem(key,JSON.stringify(tags.filter(a=>Array.isArray(a)&&ids.has(a[0]))));}catch{}
 }
 return {open,prune,summarize,corridors};
})();

const trainset11=(()=>{
 // Model-level batches, not individual build dates. Exclusions follow the source.
 const bands={
 CR400AF:['CR400AF-1','银灰车身，红色腰线上挑。','4 动 4 拖',
 [2001,2034,'中车青岛四方','首批 2017 年 5 月出厂',[2018,2019,2020,2021,2029]],[2213,2213,'中车青岛四方','原编号 2021，所属批次首批 2017 年出厂'],
 [2035,2064,'中车青岛四方','首批 2018 年 2 月出厂'],[2222,2248,'中车青岛四方','首批 2021 年 5 月出厂'],
 [1006,1025,'青岛四方庞巴迪','首批 2017 年 12 月出厂'],[1039,1040,'青岛四方庞巴迪','2021 年 6 月出厂']],
 CR400BF:['CR400BF-1','宽幅前窗与金色腰线，车鼻轮廓饱满。','4 动 4 拖',
 [3001,3023,'中车唐山','首批 2018 年 6 月出厂'],[3034,3049,'中车唐山','首批 2018 年 12 月出厂'],[3059,3091,'中车唐山','首批 2019 年 4 月出厂'],[3106,3107,'中车唐山','2021 年 9 月出厂'],
 [5001,5025,'中车长客','首批 2017 年 5 月出厂'],[5026,5047,'中车长客','首批 2018 年出厂'],[5068,5081,'中车长客','首批 2018 年出厂'],[5106,5112,'中车长客','首批 2019 年出厂']],
 CRH380A:['CRH380A','低矮长车鼻，蓝色饰带。','6 动 2 拖',[2501,2540,'中车青岛四方','首批 2010 年 9 月投运']],
 CR300AF:['CR300AF-1','蓝色饰带，流线形前端。','4 动 4 拖',[2001,2047,'中车青岛四方','首批 2020 年 12 月投运'],[6001,6004,'中车南京浦镇','2020 年 12 月投运'],[1011,1013,'青岛四方庞巴迪','2021 年 2 月投运'],[1005,1009,'青岛四方庞巴迪','2021 年 2 月投运']]
 };
 const count=Object.values(bands).reduce((n,v)=>n+v.slice(3).reduce((x,[a,b,,,skip])=>x+b-a+1-(skip||[]).length,0),0);
 function find(value){
   const match=value.toUpperCase().replace(/[\s–—－]/g,'-').match(/^(CRH?\d{1,3}[A-Z]{1,4}(?:-[A-Z]{1,3})?)-(\d{4})$/);
   if(!match)return null;
   const [,model,suffix]=match,a=bands[model],n=Number(suffix),full=model+'-'+suffix;
   const photo=Object.keys(photos).find(k=>photos[k].file?.toUpperCase().includes(full));
   return {model,full,a,photo,batch:a?.slice(3).find(([lo,hi,,,exceptions])=>n>=lo&&n<=hi&&!exceptions?.includes(n))};
 }
 function open(){
   const d=toolDialog08('车组编号档案',`<form><label>车组编号<input value="CR400AF-2001" maxlength="24" autocomplete="off" aria-label="车组编号"></label>
      <button class="wide primary">查询车组</button></form><div class="chips08">${['CR400BF-5021','CR300AF-2001','CRH380A-2501','CR400AF-A-1004'].map(s=>'<button>'+s+'</button>').join('')}</div><div class="unit11"></div>`,'unit11');
   const input=d.querySelector('input'),out=d.querySelector('.unit11');
   function update(){
     const item=find(input.value.trim());
     if(!item){out.textContent='请使用完整编号，例如 CR400AF-2001。';return;}
     const {a,model,full,batch,photo}=item;
     out.innerHTML=`<h2>${esc(full)}</h2>
      ${batch?'<b>'+esc(batch[2])+'</b><p>'+esc(batch[3])+' · '+a[2]+'</p><p>'+a[1]+'</p><small>按型号批次匹配。首批时间不代表每组出厂日期，投运时间与制造时间可能不同。</small>':'<p>当前批次表未核实该编号，无法确定制造厂及制造年份。</p>'}
      ${a?'<p>'+sourceLink('https://www.china-emu.cn/Trains/Model/'+a[0]+'/','中国动车组 · 厂商及批次')+'</p><button class="wide" data-model>在 3D 展厅看同型车</button>':''}
      ${photo?'<h3>文件名标注了该编号的实拍</h3>'+photoBlock(photo):a?'<h3>同系列参考图 · 非本车组确证</h3>'+photoBlock(model):''}
      <p>当前收录 4 种车型的部分批次，共覆盖 ${count} 个编号。另可匹配馆藏照片标注的编号。</p>`;
     const btn=out.querySelector('[data-model]');if(btn)btn.onclick=()=>openMuseum08(model);
   }
   d.querySelector('form').onsubmit=e=>{e.preventDefault();update();};
   d.querySelectorAll('.chips08 button').forEach(b=>b.onclick=()=>{input.value=b.textContent;update();});update();
 }
 return {find,open,count};
})();

