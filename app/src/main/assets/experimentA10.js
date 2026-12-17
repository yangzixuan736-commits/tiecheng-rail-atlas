// A10 is opt-in. Its immutable comparisons are separate from editable v1 plans.
const experimentA10=(()=>{
'use strict';
const C=compareA10,FLAG='tc-plan-a10-on',KEY='tc-plan-a10-saved';
const h=x=>esc(String(x??'')),small=x=>'<small>'+h(x)+'</small>';
const money=c=>c==null?'待核价':'¥'+(c/100).toFixed(2).replace(/\.00$/,'');
const mins=n=>n==null?'待补':(n>=60?Math.floor(n/60)+'小时':'')+(n%60||!n?n%60+'分':'');
const moment=(day,m)=>m==null?'待补':C.stamp(day,m).slice(5).replace('T',' ');
const beijing=t=>new Date(t+28800000).toISOString().slice(0,16).replace('T',' ');
const button=(k,title,main=false)=>'<button type="button" data-a10="'+h(k)+'"'+(main?' class="w18primary"':'')+'>'+h(title)+'</button>';
const pair=(...v)=>'<div class="w18pair">'+v.join('')+'</div>';
const field=(k,label,v='',type='text',attr='')=>'<label>'+h(label)+'<input name="'+k+'" type="'+type+'" value="'+h(v)+'" autocomplete="off" '+attr+'></label>';
const duration=(k,label,v='')=>field(k,label,v,'text','inputmode="numeric" maxlength="4" placeholder="分钟"');
const cash=(k,label,c)=>field(k,label,c==null?'':c/100,'text','inputmode="decimal" placeholder="元 · 可留空" maxlength="10"');
const check=(k,label,checked=false)=>'<label class="a10check"><input name="'+k+'" type="checkbox" '+(checked?'checked':'')+'>'+h(label)+'</label>';
const tag=()=>({version:national10.info.version||'',url:national10.info.url||'',digest:national10.data.releaseDigest||'',storage:national10.data.storageDigest||''});
const signature=x=>JSON.stringify(x);
function enabled(){try{return localStorage.getItem(FLAG)==='1';}catch{return false;}}
function stale(s){
 if(national10.failed||signature(s.tag)!==signature(tag()))return '时刻版本已变化，请重新核对。下方保留保存时的计算依据。';
 for(const [i,f] of s.row.fares.entries())if(f.at!=null){
  const live=C.fare(s.row.legs[i]);
  if(!live||live.at!==f.at||live.c!==f.c)return '引用报价已过期或已更新，请重新核对。';
 }
 return '';
}
function library(){
 const raw=localStorage.getItem(KEY);
 if(!raw)return [];
 const a=JSON.parse(raw);
 if(!Array.isArray(a)||a.length>20||a.some(s=>!s||s.v!==1||!/^x10-[a-z0-9-]{1,39}$/.test(s.id)||
  !Number.isFinite(new Date(s.saved).getTime())||!s.tag||!s.q||!s.row||!Array.isArray(s.row.legs)||
  ![1,2].includes(s.row.legs.length)||s.row.legs.some(l=>!l||typeof l.code!=='string'||typeof l.arrDay!=='string')||
  !Array.isArray(s.row.fares)||s.row.fares.length!==s.row.legs.length||s.row.fares.some(f=>!f)||
  !Array.isArray(s.row.missing)||!Array.isArray(s.notes)||!s.stats||!Number.isFinite(Date.parse(s.q.day))||
  ![s.q.earliest,s.q.latest].every(m=>Number.isInteger(m)&&m>=0&&m<=4319)||s.q.door&&(!s.q.first||!s.q.last)))throw Error('本机实验方案无法读取，原数据已保留。');
 return a;
}
function storePlan(s){
 try{
  const list=library();
  const old=list.find(v=>v.id===s.id);
  if(old)return old;
  if(list.length>=20)throw Error('最多保留 20 份依据，请先移除不再需要的记录。');
  localStorage.setItem(KEY,JSON.stringify(checkBackupPrivacy([s,...list])));
  return s;
 }catch(e){throw Error(e.message?.startsWith('最多保留')?e.message:'无法保存，请检查本机存储或输入内容。原记录已保留。');}
}
function integer(s,label,lo=0,hi=1440){
 s=String(s??'').trim();if(!s)return null;
 if(!/^\d+$/.test(s)||+s<lo||+s>hi)throw Error(label+'请填 '+lo+'–'+hi+' 的整数分钟。');
 return +s;
}
function cost(s){
 const c=planner18.cents(String(s??''));
 if(Number.isNaN(c))throw Error('金额请填非负数，最多两位小数，未知时留空。');
 return c;
}
function identify(value,list){
 const input=value.trim(),id=input.toUpperCase();
 const found=list.filter(s=>s.id===id||s.name+' · '+s.id===input||s.name===input);
 if(found.length===1)return found[0];
 if(found.length>1)throw Error('有同名站，请按站码选择。'+found.map(s=>s.name+' · '+s.id).join('、'));
 if(input.endsWith('站')&&input.length>1)return identify(input.slice(0,-1),list);
 throw Error('本版没有匹配「'+input+'」，请填写完整站名或三位站码。');
}
function knownStation(name,id){
 return stationBook[stationIndex.get(name)]?.[2]===id;
}
function access(data,k,station){
 const first=k==='first',place=data[k+'Place'].trim();
 const side={place,m:integer(data[k+'Min'],'接驳时长'),c:cost(data[k+'Cost'])};
 const saved=place&&knownStation(station.name,station.id)?pref09('tc-approach16',{})?.rows?.[planning17.accessKey({origin:place,destination:place},first?0:1,station.name)]:null;
 side.timeSource=side.m==null?'待补':'手填';
 side.costSource=side.c==null?'待核价':'手填';
 if(side.c==null&&Number.isFinite(saved?.y)&&saved.y>=0&&saved.y<10000000){
  side.c=Math.round(saved.y*100);side.costSource='本机同站接驳记录';
 }
 if(side.m==null&&saved?.metro!==true&&Number.isInteger(saved?.m)&&saved.m>=0&&saved.m<=1440){
  side.m=saved.m;side.timeSource='本机同站接驳记录';
 }
 if(side.m==null&&place&&knownStation(station.name,station.id)){
  const route=planning17.metro(station.name,place,first);
  if(route&&Number.isInteger(route.m)&&route.m>0){
   side.m=route.m;side.timeSource='地铁估算';return {side,route};
  }
 }
 return {side};
}
function details(q,r,routes){
 const base=connectionMinute(q.day,'00:00'),notes=[];
 for(const [idx,x] of routes.entries()){
  if(!x)continue;
  const at=idx?r.legs.at(-1).end:r.out;
  const v=travel18.metroVerify({auto:x,note:x.note},base+at,idx?'末段地铁':'首段地铁');
  notes.push((idx?'末段':'首段')+'地铁估算 · '+v.note);
  if(v.alerts?.length)r.missing.push(...v.alerts.map(a=>a.tag));
 }
 if(r.cross){
  const [a,b]=r.legs;
  if(knownStation(a.to,a.toId)&&knownStation(b.from,b.fromId)){
   const stop=gateway08(b.from).near?.find(n=>n.matches)?.name;
   const line=stop&&planning17.metro(a.to,stop,false);
   if(line){
    const metro=travel18.metroVerify({auto:line,note:line.note},base+a.end,'跨站');
    notes.push('跨站地铁参考约 '+line.m+' 分钟。未含下一枢纽进站、安检和停检，不代填总预留。'+metro.note);
   }
  }
 }
 if(r.missing.length)r.status='pending';
 return notes;
}
function terms(q){
 return q.day+' 上车 · 铁路最早 '+moment(q.day,q.earliest)+' · 最晚 '+moment(q.day,q.latest)+
  ' · '+(q.excludeCross?'排除跨站':'允许已知同城跨站')+' · 同站预留 '+mins(q.reserve)+' · 最低余量 '+mins(q.minSlack)+
  ' · '+(q.door?'门到门':'站到站')+'预算 '+(q.budget==null?'不限':money(q.budget));
}
function rail(l){
 return '<div class="a10leg"><b>'+h(l.code)+'</b><div><strong>'+h(l.dep)+' → '+h(l.arr)+'</strong>'+
  (l.arrDay===l.day?'':' <b>+'+((Date.parse(l.arrDay)-Date.parse(l.day))/86400000)+'天</b>')+
  small(l.from+' '+l.fromId+' → '+l.to+' '+l.toId)+
  small(l.day+' 上车 · '+l.arrDay.slice(5)+' 到达'+(l.originDay===l.day?'':' · '+l.originDay+' 始发'))+'</div></div>';
}
function info(q,r,notes){
 const any=r.fares.some(f=>f.c!=null)||r.cross&&r.crossFee!=null||q.door&&(q.first.c!=null||q.last.c!=null);
 const missing=r.total==null?(any?' · 已知 '+money(r.known)+'，仍有缺价':' · 费用未核实'):'';
 const line=(name,value)=>'<div class="a10line"><span>'+h(name)+'</span><b>'+h(value)+'</b></div>';
 let html='';
 for(const [i,l] of r.legs.entries()){
  if(i)html+='<div class="a10gap">'+h((r.cross?'同城跨站 '+r.legs[0].to+' → '+l.from:'同站换乘 '+l.from)+' · 间隔 '+mins(r.gap))+
   small('间隔 '+r.gap+' 分 − '+(r.cross?(r.reserve==null?'跨站总预留 ':'跨站总预留（手填） '):'同站预留 ')+(r.reserve==null?'待补':r.reserve+' 分')+' = '+(r.slack==null?'余量待核':'余量 '+r.slack+' 分'))+'</div>';
  const f=r.fares[i];
  html+=rail(l)+small((f.c==null?'该段票价待核实':f.source+' · '+money(f.c))+(f.at?' · 查询于 '+beijing(f.at):''));
 }
 if(r.cross)html+=line('跨站接驳费',money(r.crossFee))+small('跨站交通需自行核实，预留不代表实际可赶上。');
 html+=line(r.cross?'站到站 · 含跨站费':'站到站',mins(r.railMinutes)+' / '+money(r.railCost));
 if(q.door){
  for(const [label,s] of [['首段',q.first],['末段',q.last]])html+=small(label+' '+s.place+' · '+mins(s.m)+'（'+s.timeSource+'） · '+money(s.c)+(s.c==null?'':'（'+s.costSource+'）'));
  html+=small('另留进站 '+q.buffer+' 分钟 · '+moment(q.day,r.out)+' 出门 → '+moment(q.day,r.home)+' 抵达')+
   line('门到门 · 含接驳',mins(r.doorMinutes)+' / '+money(r.total));
 }
 html+=small((q.budget==null?'未设预算':r.total==null?'预算待核':'按所填预算余 '+money(q.budget-r.total))+missing);
 if(r.missing.length)html+='<b class="w18alert">'+h('待核对 · '+r.missing.join('、'))+'</b>';
 if(notes.length)html+='<details><summary>接驳路线与首末班依据</summary>'+notes.map(small).join('')+'</details>';
 return html;
}
function overview(items,q){
 if(items.length<2)return '';
 const names=['车次','用时','费用','余量'];
 return '<details class="a10summary"><summary>对照 '+items.length+' 组方案 · '+(q.door?'门到门':'站到站')+'</summary>'+
  '<table><thead><tr>'+names.map(n=>'<th scope="col">'+n+'</th>').join('')+'</tr></thead><tbody>'+
  items.map(({row:r},i)=>'<tr><th scope="row"><button type="button" data-jump="'+i+'">'+
   r.legs.map(l=>h(l.code)).join('<br>')+(r.status==='pending'?'<small class="w18alert">待核</small>':'')+'</button></th>'+
   '<td>'+h(mins(q.door?r.doorMinutes:r.railMinutes))+'</td><td>'+h(money(r.total))+'</td><td>'+
   h(r.legs.length===1?'直达':r.slack==null?'待补':r.slack+'分')+'</td></tr>').join('')+
  '</tbody></table>'+small('点车次查看各段。余量已扣除换乘预留，待核组合未确认可行。')+'</details>';
}
function open(preset={},savedId=''){
 const d=toolDialog08('扩展规划','<section class="w18 a10"></section>','planA10');
 const box=d.querySelector('section'),find=s=>box.querySelector(s),on=(k,fn)=>{const b=find('[data-a10="'+k+'"]');if(b)b.onclick=fn;};
 const close=()=>closeRailDialog(d);
 const back=()=>{close();if(!document.getElementById('planner18')?.open)planner18.open();};
 const source={...trip,...preset};
 let generation=0,form,output,chosen=[],feed=null,changed=false;
 function message(text){
  const target=find('[data-notice]');
  if(target)target.textContent=text;
 }
 function saved(){
  const section=find('[data-library]');
  let list;
  try{list=library();}catch{section.textContent='实验记录无法读取，原数据已保留。';return;}
  section.innerHTML='<b>已保存的计算依据 · '+list.length+' / 20</b>'+small('仅在本机，独立于工作台及其备份。关闭实验仍可查看。')+
   list.map((s,i)=>button('read'+i,(stale(s)?'需复核 · ':'')+s.q.day+' · '+s.row.legs.map(l=>l.code).join(' → '))).join('');
  list.forEach((s,i)=>on('read'+i,()=>show(s)));
 }
 function show(s){
  const warn=stale(s),r=s.row;
  const view=toolDialog08('保存时的计算依据','<section class="w18 a10">'+
   (warn?'<b class="w18alert">'+h(warn)+'</b>':'')+
   small('保存于 '+beijing(s.saved)+' · 第三方 GTFS '+s.tag.version)+
   '<details><summary>时刻来源与版本</summary>'+small(s.tag.url||'本机时刻库')+
   (s.tag.digest?small('来源摘要 '+s.tag.digest):'')+'</details>'+small(terms(s.q))+
   '<article>'+info(s.q,r,s.notes)+'</article>'+small(s.stats)+
   small('仅保存当时的计划。实际开行、余票及价格请向 12306 核实。')+
   (!warn&&enabled()&&r.status==='plan'?button('board','预览加入工作台',true):small('资料变化、待补条件或实验关闭时不能写入工作台。'))+
   (enabled()?button('again','按原条件重新比较'):'')+
   '<details><summary>移除这份计算依据</summary>'+button('delete','确认移除 · 保留独立工作台方案')+'</details><small role="status"></small></section>','basisA10');
  const q=k=>view.querySelector('[data-a10="'+k+'"]'),hint=view.querySelector('[role=status]');
  const refresh=()=>{if(view.open&&stale(s)){hint.textContent=stale(s);if(q('board'))q('board').disabled=true;}};
  for(const ev of events)window.addEventListener(ev,refresh);
  view.addEventListener('close',()=>events.forEach(ev=>window.removeEventListener(ev,refresh)),{once:true});
  if(q('board'))q('board').onclick=()=>{
   if(stale(s)||!enabled())return refresh();
   planner18.addExperiment(s,()=>enabled()&&!stale(s)&&library().some(a=>a.id===s.id),()=>{
    closeRailDialog(view);close();planner18.open();
   });
  };
  if(q('again'))q('again').onclick=()=>{
   closeRailDialog(view);close();open({a10:s.q});
  };
  q('delete').onclick=()=>{
   try{
    localStorage.setItem(KEY,JSON.stringify(library().filter(v=>v.id!==s.id)));
    closeRailDialog(view);saved();
   }catch{hint.textContent='无法移除，原数据已保留。';}
  };
 }
 function switchTo(v){
  try{localStorage.setItem(FLAG,v?'1':'0');}
  catch{return message('本机存储不可用，开关未更改。');}
  generation++;chosen=[];
  if(v)draw();else close();
 }
 function quick(){
  const v=form?Object.fromEntries(new FormData(form)):source;
  const strip=s=>String(s||'').split(' · ')[0];
  const asName=v=>names.find(s=>s.id===strip(v).toUpperCase())?.name||strip(v);
  const names=pathsA10.stations(national10);
  const from=asName(v.from),to=asName(v.to);
  if([from,to].some(n=>names.filter(s=>s.name===n).length>1)){
   message('原查询按名称检索，同名站请留在实验中选择站码。');return;
  }
  close();openPlanner11('direct',false,{from,to,day:v.day,sameDay:true});
 }
 function editFields(r,edit){
  return '<details class="a10edit"><summary>补录费用与换乘预留</summary>'+
   small('仅用于此组合。金额留空使用有效报价，免费填 0。跨站总预留需包含出站、交通、进站安检与停检。')+
   pair(...r.legs.map((l,i)=>cash('fare'+i,l.code+' 票价',edit['fare'+i])))+
   (r.cross?pair(duration('change','跨站总预留',edit.change),cash('crossFee','跨站接驳费',edit.crossFee)):
   r.legs.length===2?duration('reserve','本组同站预留',edit.reserve):'')+
   button('apply','应用并重新比较')+'<small role="status"></small></details>';
 }
 function draw(){
  const active=enabled(),p=source.a10;
  const side=(k,label)=>'<div class="a10access">'+field(k+'Place',label+'地铁站（选填）',p?.[k]?.place||'','text','maxlength="28" placeholder="仅填站名，不填住址"')+
   pair(duration(k+'Min',label+'用时',p?.[k]?.timeSource==='手填'?p[k].m:''),cash(k+'Cost',label+'费用',p?.[k]?.costSource==='手填'?p[k].c:null))+'</div>';
  const station=(k,label)=>field(k,label,p?p[k]:source[k]||'','text','list="a10names" maxlength="32" required');
  const end=p?p.latest:source.deadline?serviceMinutes(source.deadline):4319;
  const clock=m=>String(Math.floor(m%1440/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  box.innerHTML='<div class="w18hero"><small>LOCAL  /  01　'+(active?'实验已开启':'实验已关闭')+'</small><strong>跨夜与一次换乘</strong>'+small('本机计划 · 仅供比较。开行、价格和余票请向铁路 12306 核实。')+'</div>'+
   (active?pair(button('direct','当天直达'),button('disable','关闭实验并返回')):
    small('开启后可按乘客上车日比较跨夜、一次铁路换乘和门到门接驳。不会自动保存或联网。')+
    pair(button('direct','当天直达'),button('enable','开启扩展规划',true)))+
   '<small data-notice role="status"></small>'+
   (active?'<form>'+pair(station('from','上车站'),station('to','下车站'))+'<datalist id="a10names"></datalist>'+
    pair(field('day','乘客上车日',p?.day||source.day||offsetDate(0),'date','required'),field('earliest','铁路最早出发',p?clock(p.earliest):'','time'))+
    pair('<label>最晚抵达日期<select name="offset">'+['上车当天','次日','第三天'].map((v,i)=>'<option value="'+i+'" '+(i===Math.floor(end/1440)?'selected':'')+'>'+v+'</option>').join('')+'</select></label>',
     field('latest','铁路最晚到站',end===4319?'':clock(end),'time'))+
    pair(duration('reserve','同站预留',p?p.reserve??'':copilot16.reserve(true)),duration('minSlack','最低衔接余量',p?.minSlack??0))+
    pair(cash('budget','预算上限',p?.budget),check('excludeCross','排除跨站',p?.excludeCross))+
    '<details data-door '+(p?.door?'open':'')+'><summary>门到门 · 首末段与接驳费用</summary>'+
    check('door','按门到门总费用比较预算',p?.door)+
    small('填分钟数可直接试算，也可输入地铁站，按本机接驳记录或地铁路线估算。已含进站时间时把额外预留填 0。')+
    side('first','首段')+duration('buffer','另加进站预留',p?.buffer??((pref09('tc-approach16',{})?.buffer??40)+travel18.extra()))+side('last','末段')+'</details>'+
    '<button data-a10="run" class="w18primary" type="submit">比较本地方案</button>'+
    small('北京时间。留空按 00:00 出发下限、所选日 23:59 到达上限。余量等于换乘间隔减总预留。默认预算含跨站费，不含首末段。')+
    '</form><div data-output aria-live="polite"></div>':'')+
   '<div data-library></div>'+button('manual','去工作台手动编排多段');
  on('enable',()=>switchTo(true));on('disable',()=>switchTo(false));on('direct',quick);on('manual',back);
  saved();
  if(!active)return;
  form=find('form');output=find('[data-output]');
  const list=pathsA10.stations(national10);
  const names=find('#a10names');
  const suggest=e=>{
   const value=e.target.value.trim().toUpperCase();
   names.innerHTML=list.filter(s=>s.name.includes(value)||s.id.startsWith(value)).slice(0,32).map(s=>'<option value="'+h(s.name+' · '+s.id)+'"></option>').join('');
  };
  for(const k of ['from','to'])form.elements[k].onfocus=suggest;
  form.oninput=e=>{
   const k=e.target.name;
   if(k==='from'||k==='to')suggest(e);
   if(e.target.closest('[data-door]')&&k!=='door')form.elements.door.checked=true;
   generation++;chosen=[];edits.clear();output.textContent='条件已更改，请重新比较。';
  };
  form.onsubmit=e=>{e.preventDefault();edits.clear();run();};
  if(p)run();
 }
 const edits=new Map();
 function query(){
  if(national10.failed)throw Error('时刻资料不可用，请回到原查询更新或恢复本机资料。');
  const v=Object.fromEntries(new FormData(form));
  const list=pathsA10.stations(national10),from=identify(v.from,list),to=identify(v.to,list);
  const q={day:v.day,from:from.id,to:to.id,earliest:serviceMinutes(v.earliest)??0,latest:1440*Number(v.offset)+(serviceMinutes(v.latest)??1439),
   reserve:integer(v.reserve,'同站预留',1),minSlack:integer(v.minSlack,'最低余量')??0,budget:cost(v.budget),
   excludeCross:!!v.excludeCross,door:!!v.door,buffer:v.door?integer(v.buffer,'额外进站预留'):0};
  const routes=[];
  if(q.door){
   if(q.buffer==null)throw Error('请填写进站预留，已包含请填 0。');
   for(const [k,s] of [['first',from],['last',to]]){
    const {side,route}=access(v,k,s);
    q[k]=side;routes.push(route);
   }
  }
  return {q,routes};
 }
 function run(){
  const token=++generation;
  feed=national10;chosen=[];changed=false;
  output.textContent='正在比较本机时刻…';
  requestAnimationFrame(()=>{
   if(!d.open||token!==generation||!enabled())return;
   try{
    const {q,routes}=query(),top=C.selection();
    const quotes=new Map();
    const quote=l=>{
     const id=C.key([l]);
     if(!quotes.has(id)){
      if(quotes.size>=1024)quotes.clear();
      quotes.set(id,C.fare(l));
     }
     return quotes.get(id);
    };
    const stats=pathsA10.search(feed,q,legs=>top.add(C.calculate(q,legs,edits.get(C.key(legs)),quote)));
    const {budget,slack}=top.stats;
    const header=stats.count+' 组候选 · '+stats.direct+' 组直达 · '+stats.transfers+' 组换乘 · 搜索 '+stats.elapsed+' ms';
    chosen=top.rows().map(row=>({
     v:1,id:'x10-'+Array.from(crypto.getRandomValues(new Uint32Array(3)),v=>v.toString(36)).join(''),tag:tag(),q,row,notes:details(q,row,routes),
     stats:header+(stats.truncated?' · 已截断 · '+stats.reason:'')
    }));
    chosen.sort((a,b)=>Number(a.row.status==='pending')-Number(b.row.status==='pending'));
    const warn=stats.truncated?'已截断 · '+stats.reason:stats.reason;
    const empty=chosen.length?'':budget&&budget===stats.count?'已检查的候选全部超预算，请调整预算。':stats.reason?'':'没有保留下来的组合，请调整时间、预算或预留。';
    const sparse=national10.count(q.day)<national10.info.dailyPeak/2;
    output.innerHTML='<div data-summary tabindex="-1" class="w18checkup"><b>'+h(header)+'</b>'+
     (warn?'<b class="w18alert">'+h(warn)+'</b>':'')+small(railCoverage.version()+' · '+q.day+' 上车'+(sparse?' · 当日始发资料较少':'')+' · 不含余票')+
     (slack||budget||stats.excluded?small('已排除 · '+[slack&&'余量不足 '+slack+' 组',budget&&'已知超预算 '+budget+' 组',stats.excluded&&'跨站 '+stats.excluded+' 组'].filter(Boolean).join(' · ')):'')+
     (empty?'<b>'+h(empty)+'</b>':'')+small('最多列 6 组代表方案。只连接站码相同或有明确同城资料的车站，间隔限 1–720 分钟。未知费用不参与低价排序。')+'</div>'+
     overview(chosen,q)+chosen.map(({row:r,notes},i)=>'<article tabindex="-1" data-result="'+i+'"><div class="a10line"><b>'+h(r.label)+'</b><strong>'+h(mins(q.door?r.doorMinutes:r.railMinutes))+' · '+h(money(r.total))+'</strong></div>'+
      (Date.parse(q.day+'T00:00:00+08:00')+r.legs[0].start*60000<=Date.now()?small('已过计划出发时间 · 仅供回顾'):'')+
      info(q,r,notes)+editFields(r,edits.get(C.key(r.legs))||{})+button('save','保存方案与计算依据',true)+'<small role="status"></small></article>').join('')+
     small('计划可能已过时。地铁资料与首末班仅作估算。最终以车站、运营方和铁路 12306 为准。');
    const summary=find('[data-summary]');
    summary.dataset.count=stats.count;summary.dataset.elapsed=stats.elapsed;summary.dataset.truncated=stats.truncated;
    for(const b of output.querySelectorAll('[data-jump]'))b.onclick=()=>{
     const card=output.querySelector('[data-result="'+b.dataset.jump+'"]');
     card.scrollIntoView({block:'start'});card.focus({preventScroll:true});
    };
    for(const card of output.querySelectorAll('[data-result]')){
     const s=chosen[+card.dataset.result],key=C.key(s.row.legs),err=card.lastElementChild;
     const save=card.querySelector('[data-a10=save]');
     card.oninput=()=>{save.disabled=true;err.textContent='请先应用修改并重新比较。';};
     card.querySelector('[data-a10=apply]').onclick=()=>{
      try{
       const values={};
       for(const input of card.querySelectorAll('input')){
        const k=input.name;
        values[k]=['change','reserve'].includes(k)?integer(input.value,'总预留',1):cost(input.value);
       }
       if(edits.size>=60&&!edits.has(key))throw Error('本次最多补录 60 组，请重新查询。');
       edits.set(key,values);run();
      }catch(e){err.textContent=e.message;}
     };
     save.onclick=()=>{
      try{
       if(token!==generation||changed||feed!==national10||!enabled()||stale(s))throw Error('依据已变化，请重新比较。');
       const result=storePlan({...s,saved:Date.now()});
       saved();show(result);
      }catch(e){err.textContent=e.message;}
     };
    }
    summary.scrollIntoView({block:'start'});summary.focus({preventScroll:true});
   }catch(e){output.innerHTML='<b data-summary class="w18alert">'+h(e.message||'缺少可用时刻或接驳资料。')+'</b>';}
  });
 }
 function invalidate(){
  if(!d.open)return;
  generation++;changed=true;chosen=[];edits.clear();
  if(output)output.textContent='时刻或票价已经变化，请重新比较。';
  saved();
 }
 const events=['schedule11change','fare12change','fare14expired'];
 events.forEach(ev=>window.addEventListener(ev,invalidate));
 d.addEventListener('close',()=>events.forEach(ev=>window.removeEventListener(ev,invalidate)),{once:true});
 draw();
 if(savedId){
  try{const s=library().find(v=>v.id===savedId);if(s)show(s);else message('此工作台方案的本机计算依据已移除或未随备份迁移。');}
  catch{message('无法打开本机计算依据，请保留原数据。');}
 }
}
function basisLabel(id){
 try{
  const s=library().find(v=>v.id===id);
  if(!s)return '本机计算依据未保留';
  return (stale(s)?'需复核 · ':'')+'查看保存时的计算依据';
 }catch{return '计算依据需复核';}
}
return {open,enabled,basisLabel};
})();
