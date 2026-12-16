// Door-to-door comparisons operate in Beijing local minutes. No location is sent
// to an external service in this module without a separate explicit action.
const planning17=(()=>{
 const orders={fast:'全程最快',cheap:'全程最低价',early:'最早抵达',safe:'到达余量最大',late:'最晚出门',walk:'接驳步行最少',changes:'全程换乘最少',value:'性价比'};
 const valid=Number.isFinite;
 const now=()=>Math.floor(Date.now()/60000)+480;
 const stamp=m=>new Date(m*60000).toISOString().slice(5,16).replace('T',' ');
 const clock=m=>valid(m)?stamp(m).slice(-5):'待补';
 const money=m=>valid(m)?'¥'+Number(m.toFixed(2)):'待核价';
 const sum=(...n)=>n.every(valid)?n.reduce((v,t)=>v+t,0):null;
 const abs=(d,s)=>connectionMinute(d,s);
 const accessKey=(v,idx,n)=>idx+'|'+n+((idx?v.destination:v.origin)?'|'+(idx?v.destination:v.origin):'');
 function metro(name,place,inbound){
   if(!place||!stationIndex.has(name))return null;
   const g=gateway08(name);
   const route=transferPath08(g,place,inbound);
   if(!route)return null;
   return metroEstimate(g,route,inbound);
 }
 function metroEstimate(g,route,inbound){
   const t=Math.max(0,route.path.length-1);
   const walkChange=typeof travel18==='object'&&travel18.extra()?10:7;
   const w=(valid(route.n.distance)?Math.ceil(route.n.distance/65)+5:12)+walkChange*t;
   const m=w+route.path.length*10+route.stops*3;
   const lines=route.path.map(l=>g.network.lines[l.line].name.split(' · ')[0]).join(' → ');
   const legs=typeof travel18==='object'?travel18.metroLegs(g,route.path):[];
   const note=route.start+' → '+route.end+' · '+(lines||'站内步行')+' · '+route.stops+' 站。按每站 3 分钟、每次换乘步行 '+walkChange+' 分钟'+(route.stops?'、每段候车 10 分钟':'')+'估算，步行合计 '+w+' 分钟。出口需核对。';
   return {t,w,m,note,legs,inbound,walkChange};
 }
 function calculator(v){
   const cfg=pref09('tc-approach16',{})||{},bag=typeof travel18==='object'?travel18.extra():0,buffer=(cfg.buffer??40)+bag,day=abs(v.day,'00:00'),cut=now();
   const by=v.deadline?abs(v.day,v.deadline):null;
   const cap=v.budget!==''&&v.budget!=null?+v.budget:null,cache=new Map();
   function get(n,idx){
     if(!idx&&v.atGate)return {w:0,m:0,y:0,t:0,note:'从车站入口开始估算'};
     const k=accessKey(v,idx,n);
     if(cache.has(k))return cache.get(k);
     const p=cfg.rows?.[k],place=idx?v.destination:v.origin;
     const auto=(!valid(p?.m)||p?.metro===true)&&place?metro(n,place,!idx):null;
     const a={m:auto?.m??p?.m??null,w:auto?.w??p?.w??null,t:auto?.t??p?.t??null,y:p?.y??null,note:auto?.note||p?.note||'',auto};
     cache.set(k,a);return a;
   }
   function set(c){
     if(c.access16?.cache===cache)return;
     const first=c.legs[0],last=c.legs.at(-1);
     let a=get(first.from,0),b=get(last.to,1);
     const out=valid(a.m)?day+c.start-buffer-a.m:null,arrive=sum(day,c.end,b.m);
     const mins=valid(out)&&valid(arrive)?arrive-out:null,access=sum(a.y,b.y);
     const total=sum(c.cost,access),walk=sum(a.w,b.w),changes=sum(a.t,b.t,c.full?0:c.legs.length-1);
     const gap=valid(by)&&valid(arrive)?by-arrive:null;
     const late=valid(out)&&out<=cut;
     const fail=[late?'出门时刻已过':'',gap!=null&&gap<0?'晚到 '+(-gap)+' 分钟':'',valid(cap)&&valid(total)&&total>cap+.00001?'超预算 '+money(total-cap):''].filter(Boolean);
     const missing=[!valid(out)?'出发接驳':'',!valid(arrive)?'到达接驳':'',valid(cap)&&!valid(total)?'预算待核':''].filter(Boolean);
     if(typeof travel18==='object'){
       a=travel18.metroVerify(a,out,'出发地铁');
       b=travel18.metroVerify(b,day+c.end,'到达地铁');
       for(const item of [...a.alerts||[],...b.alerts||[]])(item.fail?fail:missing).push(item.tag);
       if(bag)a={...a,note:(a.note||'按本机填写')+' 进站预留含行李余量 '+bag+' 分钟。'};
     }
     const rank={fast:mins,cheap:total,early:arrive,safe:arrive,late:valid(out)?-out:null,walk,changes,value:valid(total)&&valid(mins)?total+mins*v.hourly/60:null};
     const score=rank[v.order||'fast'];
     if(!valid(score)&&!missing.length)missing.push(({walk:'步行用时',changes:'换乘次数'})[v.order]||'全程费用');
     const group=fail.length?2:missing.length?1:0;
     c.access16={a,b,out,arrive,mins,access,total,walk,changes,score:score??Infinity,group,fail,missing,gap,late,days:cfg.days??22,day,buffer,cap,atGate:v.atGate,dest:v.destination||'目的地',origin:v.atGate?'车站入口':v.origin||'出发地'};
     Object.defineProperty(c.access16,'cache',{value:cache});
   }
   function compare(a,b){
     const x=a.access16,y=b.access16;
     return x.group-y.group||x.missing.length-y.missing.length||x.score-y.score||(x.arrive??Infinity)-(y.arrive??Infinity)||a.duration-b.duration;
   }
   return {set,compare};
 }
 function summary(results,v,limited,hint){
   const ready=results.filter(r=>r.access16.group===0);
   const partial=results.filter(r=>r.access16.group===1).length;
   const fail=results.length-ready.length-partial;
   const r=ready[0],a=r?.access16,by=v.deadline;
   const r2=ready.find(row=>row.legs.at(-1).to!==r.legs.at(-1).to)||ready[1];
   const b=r2?.access16;
   let reason='没有符合全部条件的方案';
   if(!results.length)reason='已收录时刻中未匹配到该区间';
   else if(!r&&partial)reason='条件未核全，暂不推荐';
   else if(!r&&results.every(x=>x.access16.gap!=null&&x.access16.gap<0))reason='现有方案均晚到，请查更早车次';
   if(r){
     const delta=b?({early:b.arrive-a.arrive,safe:b.arrive-a.arrive,late:a.out-b.out,fast:b.mins-a.mins,cheap:b.total-a.total,walk:b.walk-a.walk,changes:b.changes-a.changes,value:b.score-a.score})[v.order]:null;
     const compare=delta>.001?'，比 '+r2.legs[0].code+(({early:' 早到 ',safe:' 多预留 ',late:' 晚出门 ',fast:' 快 ',walk:' 少步行 ',changes:' 少换乘 ',cheap:' 节省 ',value:' 少折合 '})[v.order])+(v.order==='cheap'||v.order==='value'?money(delta):delta+(v.order==='changes'?' 次':' 分钟')):'';
     reason=r.legs[0].code+' 经'+displayStation(r.legs.at(-1).to)+' · '+(ready.length===1?'仅此符合':orders[v.order])+compare;
   }
   const times=by?[-15,0,15].map(n=>serviceMinutes(by)+n).filter(n=>n>=0&&n<1440):[];
   return '<section class="p17sum"><div class="pfHead"><b>'+esc(v.destination||displayStation(v.to))+' · '+(by?'最晚抵达':'估算到达')+'</b><small>'+(limited?'部分匹配 · ':'')+ready.length+' / '+results.length+' 个符合</small></div>'+
     (by?'<div class="p17buttons">'+times.map(t=>'<button data-deadline="'+clock(t)+'" aria-pressed="'+(clock(t)===by)+'">'+clock(t)+'</button>').join('')+'</div>':'')+
     '<b role="status">✦ '+esc(reason)+'</b><div class="p17buttons">'+(partial?'<button data-unknown>待补 '+partial+' 个</button>':'')+(fail?'<button data-failed>不符合 '+fail+' 个</button>':'')+'<button data-door>编辑接驳</button></div>'+
     '<details><summary>查看排序依据与数据范围</summary>'+esc(hint)+' 排序限于已匹配方案。接驳优先用已填数据，地铁站名匹配后可按静态站数估算。换乘次数计铁路中转及两端接驳内部换乘。余量不含晚点及外部风险。</details></section>';
 }
 function detail(c){
   const {a,b,out,arrive,mins,total,days,gap,group,fail,missing,walk,changes,day,buffer,origin,dest}=c.access16;
   const first=c.legs[0],last=c.legs.at(-1);
   const margin=gap===null?'':gap===0?'刚好到达':'提前 '+gap+' 分钟';
   const message=fail.length?fail.join(' · '):missing.length?(margin?margin+' · ':'')+'待补'+missing.join('、').replace('预算待核','报价'):margin||'符合条件';
   const tick=(label,v)=>'<div><small>'+label+'</small><b>'+clock(v)+'</b>'+(valid(v)&&Math.floor((v-day)/1440)!==0?'<small>'+stamp(v).slice(0,5)+'</small>':'')+'</div>';
   const path=(x,title)=>'<p>'+esc(title)+' · '+(x.m==null?'耗时待补':x.m+' 分钟')+' · '+money(x.y)+'</p><small>'+esc(x.note||(x.m==null?'请补充接驳':'按本机填写'))+'</small>';
   return '<section class="door16 p17card" data-group="'+group+'"><div class="pfHead"><b>经'+esc(displayStation(last.to))+'</b><b>'+money(total)+'</b></div>'+
     '<div class="p17line">'+tick(c.access16.atGate?'进站':'出门',out)+tick('火车到站',day+c.end)+tick('到目的地',arrive)+'</div><strong>'+esc(message)+'</strong>'+
     '<details><summary>时间和费用明细</summary>'+path(a,origin+' → '+displayStation(first.from))+'<p>进站预留 '+esc(String(buffer))+' 分钟 · 火车票 '+money(c.cost)+'</p>'+path(b,displayStation(last.to)+' → '+dest)+
     '<p>全程 '+(mins==null?'耗时待补':serviceDuration(mins))+(valid(walk)?' · 接驳步行 '+walk+' 分钟':'')+(valid(changes)?' · 换乘 '+changes+' 次':'')+'</p>'+
     (valid(total)?'<small>'+esc(String(days))+' 次同价单程 '+money(days*total)+'</small>':'')+'<button class="wide" data-door>核对接驳资料</button></details></section>';
 }

 const labels={from:'出发站',to:'到达站',origin:'出发地',destination:'目的地',day:'出行日',deadline:'到达时限',budget:'全程预算',order:'排序',lockFrom:'出发站范围',lockTo:'到达站范围'};
 const blank=()=>({from:copilot16.read().station||trip.from||'',to:trip.to||'',day:trip.day>=offsetDate(0)?trip.day:offsetDate(0),origin:'',destination:'',deadline:'',budget:'',order:'fast',lockFrom:false,lockTo:false});
 function parse(s,before){
   const v={...(before||blank())};
   const text=s.normalize('NFKC').replace(/\s/g,'').replace(/(之前|以前)?(?:一定要|必须|务必|能|要|得)(?=到|抵达)/g,'前');
   const local=parseLocal(text);
   if(local.day)v.day=local.day;
   const when=arrivalDeadline(text)||arrivalDeadline(text.replace(/([点分半]|\d:\d\d)(前)?([,.。]|$)/,'$1前到$3'));
   if(when)v.deadline=when;
   if(/取消时限|不限时间|时间不限/.test(text))v.deadline='';
   const price=text.match(/(?:预算|控制在|不超过|限价|不超|上限|少于)[^\d,。]{0,5}(\d{1,5}(?:\.\d{1,2})?)(?!\d|点|:)/)||text.match(/(\d{1,5}(?:\.\d{1,2})?)[元块]/);
   if(price)v.budget=price[1];
   if(/不限预算|取消预算|预算不限/.test(text))v.budget='';
   const order=[[/少走|少步行|步行最少/,'walk'],[/少换乘|少中转/,'changes'],[/最晚出门|晚些出门/,'late'],[/稳妥|余量大/,'safe'],[/省钱|便宜|最低价/,'cheap'],[/性价比/,'value'],[/最快|用时短/,'fast'],[/早到|最早抵达/,'early']].find(([rx])=>rx.test(text));
   if(order)v.order=order[1];
   const named=[...new Set([...stationBook.flatMap(a=>a.slice(0,2)),...national10.stations])].filter(n=>n&&text.includes(n)).sort((a,b)=>b.length-a.length);
   const from=text.match(/(?:从|由|出发站(?:改为|改成|是)?)([\u3400-\u9fff]+)/)?.[1];
   const to=text.match(/(?:只考虑|只换|仅限|到达站(?:改为|改成|是)?|换成|改到|改为)([\u3400-\u9fff]+站)/)?.[1];
   const arrive=[...text.matchAll(/(?:前往|去往|抵达|到达?|去|至)([\u3400-\u9fff]+)/g)].map(r=>r[1].split(/最晚|预算|当天|上午|下午|中午|晚上|尽量|必须|其他|希望|想要|以后/)[0]).filter(Boolean);
   function apply(raw,from){
     if(!raw)return false;
     const n=named.find(x=>raw.startsWith(x));
     if(!n)return false;
     const lock=raw.slice(n.length).startsWith('站')||rail10.city(n)!==n;
     const selected=lock?n:stationSuggestions[n]||rail10.station(n)||n;
     const k=from?'from':'to';
     if(rail10.city(rail10.normalize(v[k]))!==rail10.city(selected))v[from?'origin':'destination']='';
     v[k]=selected;v[from?'lockFrom':'lockTo']=lock;
     return true;
   }
   const origin=from?.split(/出发|上车|去|到|前往|至|搭乘|乘坐/)[0];
   if(apply(from||local.from,true)&&origin){
     const name=named.find(x=>origin.startsWith(x));
     const tail=name&&origin.slice(name.length).replace(/^市/,'');
     if(tail&&!/^站|^坐|^乘|^转/.test(tail))v.origin=tail.slice(0,32);
   }else if(origin)v.origin=origin.slice(0,32);
   if(to)apply(to,false);
   else for(const raw of arrive){
     const n=named.find(x=>raw.startsWith(x));
     if(n){
       apply(raw,false);
       const rest=raw.slice(n.length).replace(/^市/,'');
       if(rest&&!/^站|^出发|^坐|^乘|^再|^玩|^旅行|^旅游|^转/.test(rest))v.destination=rest.slice(0,32);
     }else if(!/^(了|站|车站|达|市|家|公司以后|时候|时间|那个|这里)/.test(raw))v.destination=raw.slice(0,32);
   }
   const place=text.match(/(?:目的地|终点)(?:改成|改为|在|是)?([\u3400-\u9fff]{1,32})/);
   if(place)v.destination=place[1];
   if(/同城都行|放宽车站/.test(text))v.lockFrom=v.lockTo=false;
   return v;
 }
 function review(before,v){
   const fmt=(k,x)=>k==='order'?orders[x]:k.startsWith('lock')?x?'仅此站':'含同城':x?String(x)+(k==='budget'?' 元':''):'不限';
   return '<article class="p17dialog"><b>'+(before?'已沿用上次条件':'请核对识别结果')+'</b>'+Object.entries(labels).map(([k,label])=>{
     const changed=before&&before[k]!==v[k];
     if(!changed&&!v[k])return '';
     return '<div '+(changed?'class="modified"':'')+'><small>'+label+'</small><span>'+(changed?'<s>'+esc(fmt(k,before[k]))+'</s> → ':'')+esc(fmt(k,v[k]))+'</span></div>';
   }).join('')+'<small>未指定的信息可能取自当前查询或偏好。地铁接驳按站数估算，还需核对乘车条件。</small><button type="button" class="primary wide" data-review17>核对接驳与门到门方案</button></article>';
 }
 function session(d,reset){
   const form=d.querySelector('textarea'),target=d.querySelector('[data-plan17]'),status=d.querySelector('[data-recap17]');
   let memory=null;
   d.querySelector('[data-reset17]').onclick=()=>{memory=null;reset();target.replaceChildren();status.textContent='';form.value='';form.focus();};
   d.querySelector('[data-guide17]').onclick=()=>guide();
   function existing(){
     return memory?Object.fromEntries(Object.keys(labels).filter(k=>{
       if(k==='origin'||k==='destination'||memory[k]==='')return false;
       if(k==='from'||k==='to')return stationIndex.has(rail10.normalize(memory[k]))||national10.stations.includes(memory[k]);
       return true;
     }).map(k=>[labels[k],memory[k]])):null;
   }
   function render(s,order){
     const before=memory,v=parse(s,before);
     if(order&&Object.hasOwn(orders,order)&&v.order===(before?.order||'fast')&&!/不变|保持|最快/.test(s)&&(!before||/排序|优先|倾向|步行|省钱|到达|耗时|性价比/.test(s)))v.order=order;
     memory=v;target.innerHTML=review(before,v);
     d.querySelector('details').open=false;
     target.scrollIntoView({block:'nearest'});
     status.textContent='继续输入修改要求即可。只在本窗口保留条件。';
     target.querySelector('button').onclick=()=>openPlanner11('direct',true,v);
     return v;
   }
   return {existing,render};
 }

 const grid=(a,b)=>'<div class="pair16">'+a+b+'</div>';
 const cmd=(op,label,attr='')=>'<button type="button" data-p17="'+op+'" '+attr+'>'+label+'</button>';
 const input=(k,label,value='',type='text',args='required')=>'<label>'+label+'<input name="'+k+'" value="'+esc(String(value||''))+'" type="'+type+'" maxlength="32" '+args+'></label>';
 const select=(k,label,rows,value)=>'<label>'+label+'<select name="'+k+'">'+rows.map(([v,l])=>'<option value="'+esc(String(v))+'" '+(String(value)===String(v)?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>';
 const read=f=>Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,v.trim()]));
 const rowTitle=r=>r.day+' · '+(r.train||'计划')+' '+r.from+' → '+r.to;
 const diff=(a,b)=>!valid(a)||!valid(b)?'时间待补':a===b?'不变':(a>b?'推迟 ':'提前 ')+Math.abs(a-b)+' 分钟';
 const seats=rail10.seats.map((n,i)=>[i,n]);
 function panel(id,title,markup){
   const d=toolDialog08(title,'<section class="travel16 p17tool">'+markup+'<div class="p17result" role="status"></div><div class="shareImage"></div></section>',id);
   const q=s=>d.querySelector(s),f=q('form'),out=q('.p17result');
   function listen(event,fn){window.addEventListener(event,fn);d.addEventListener('close',()=>window.removeEventListener(event,fn),{once:true});}
   function handle(fn){d.addEventListener('click',e=>{const k=e.target.closest('[data-p17]')?.dataset.p17;if(k==='book')booking();else if(k)fn(k);});}
   return {d,q,f,out,listen,handle};
 }
 function handoff(a,b){
   if(!a||!b||cancelled13(a)||cancelled13(b))return '';
   const g=transferSummary(a,b);
   return '<p>'+esc(g.kind+' · '+g.stations+' · '+g.interval)+'<br>'+esc(transferRisk08(g)[1])+'</p>';
 }
 function change(id){
   const list=record.filter(t=>!trips13.closed(t));
   const current=list.find(t=>t.id===Number(id))||list.find(t=>t.day>=offsetDate(0))||list[0];
   const markup=!current?'<p>请先添加一张乘车卡，再对比改签影响。</p>'+grid(cmd('import','导入车票'),cmd('fees','退改试算')):
   '<form>'+select('saved','原乘车卡',list.map(t=>[t.id,rowTitle(t)]),current.id)+'<article data-old></article>'+
   grid(input('date','新乘车日',current.day>=offsetDate(0)?current.day:offsetDate(0),'date','required min="'+offsetDate(0)+'"'),select('direction','发车方向',[['late','推迟出发'],['early','提前出发'],['any','全部']], 'any'))+
   grid(input('paid','原票实付（元）','','number','min=".01" max="99999" step=".01" placeholder="选填"'),select('seat','新票席别',seats,0))+
   grid(input('leave','到站及进站（分）','40','number','required min="0" max="720"'),input('by','最晚到站','','time',''))+
   '<label class="tick16"><input type="checkbox" name="near">包括同城其他站</label>'+
   '<small>仅比较已收录的直达计划。建议决定时间按新车发车减去交通及进站用时计算，12306 办理截止时间另查。涉及换站请另核对购票资格。</small>'+
   '<button class="primary">比较备选车次</button></form>'+grid(cmd('fees','退改签费用'),cmd('book','12306 核实 ↗'))+cmd('rebook','已完成改签 · 更新乘车卡');
   const {d,q,f,out,listen,handle}=panel('change17','改签决策',markup);
   const chosen=()=>record.find(t=>t.id===Number(f?.elements.saved.value));
   let rows=[],count=5;
   handle(k=>{
     const t=chosen();
     if(k==='import')openBatch16();
     if(k==='rebook'&&t)openRebook(t.id);
     if(k==='fees')openRefund15(t?.id);
     if(k==='more'){count+=5;draw();}
     if(!t)return;
     const [op,i]=k.split('/'),l=rows[Number(i)]?.legs[0];if(!l)return;
     if(op==='quote')openData12('fare',{day:l.day,from:l.from,to:l.to,code:l.code});
     if(op==='confirm'){
       openRebook(t.id);
       const dialog=document.getElementById('rebookDialog');if(!dialog?.rebook)return;
       dialog.rebook.draft={day:l.day,from:l.from,to:l.to,code:'',manual:true,train:l.code,dep:l.dep,arr:l.arr,arrDay:l.arrDay,fixedDay:true};
       rebookForm(dialog);
     }
   });
   if(!current)return;
   function original(){
     const t=chosen();if(!t)return;
     const c=daybookDefaults(t);
     q('[data-old]').innerHTML='<b>'+esc(rowTitle(t))+'</b><small>原票 '+esc(c.dep||'待补')+' → '+esc((c.arrDay||'').slice(5)+' '+(c.arr||'待补'))+'</small>';
   }
   function draw(){
     if(!d.open||!f.checkValidity())return;
     const t=chosen();if(!t||trips13.closed(t)){out.textContent='原乘车卡有变化，请重新选择。';return;}
     const v=read(f),c=daybookDefaults(t),dep=abs(t.day,c.dep),arr=abs(c.arrDay,c.arr),{previous,next}=relatedRebookLegs(record,t);
     if(v.direction!=='any'&&!valid(dep)){out.textContent='请先补充原票发车时间。';return;}
     const all=planner11.search({day:v.date,from:t.from,to:t.to,seat:+v.seat,deadline:v.by,order:'early',near:!!v.near,cutoff:now()-abs(v.date,'00:00')}).results;
     rows=all.filter(r=>{
       const l=r.legs[0],start=abs(l.day,l.dep);
       if(l.code===t.train&&l.day===t.day&&l.from===stationName(t.from)&&l.to===stationName(t.to))return false;
       return v.direction==='any'||(v.direction==='late'?start>dep:start<dep);
     });
     if(valid(dep))rows.sort((a,b)=>Math.abs(abs(v.date,a.legs[0].dep)-dep)-Math.abs(abs(v.date,b.legs[0].dep)-dep));
     out.innerHTML='<b>'+rows.length+' 趟备选 · '+(valid(dep)?'按发车时间差':'按到站时间')+'</b>'+
       (!rows.length?'<p>本机未匹配，请放宽条件或去 12306 查当日。</p>':'')+
       rows.slice(0,count).map(({legs:[l]},i)=>{
         const start=abs(l.day,l.dep),end=abs(l.arrDay,l.arr),price=rail10.fresh(l,+v.seat);
         const proposal={id:t.id,train:l.code,from:l.from,to:l.to,day:l.day,card:{dep:l.dep,arr:l.arr,arrDay:l.arrDay}};
         const swap=[stationName(t.from)!==l.from?'出发站改变':'',stationName(t.to)!==l.to?'到达站改变':''].filter(Boolean);
         const deadline=start-Number(v.leave);
         return '<article><h3>'+esc(l.code+' · '+l.from+' → '+l.to)+'</h3>'+
           '<b>'+l.dep+' → '+(l.day===l.arrDay?'':l.arrDay.slice(5)+' ')+l.arr+'</b>'+
           '<p>发车'+diff(start,dep)+' · 到达'+diff(end,arr)+'</p>'+
           (swap.length?'<p class="flag16">'+swap.join('、')+'，请重新核对交通用时及 12306 规则。</p>':'')+
           '<small>建议 '+stamp(deadline)+' 前决定'+(deadline<=now()?' · 已过建议时间':'')+'</small>'+
           '<p>新票 '+money(price)+(price&&v.paid?' · 票面差 '+money(price-Number(v.paid))+'（不含退改费）':'')+'</p>'+
           handoff(previous,proposal)+handoff(proposal,next)+'<small>'+planner11.sourceInfo(l)+'</small>'+
           grid(cmd('quote/'+i,'核对票价'),cmd('confirm/'+i,'按实票更新'))+'</article>';
       }).join('')+(count<rows.length?cmd('more','再看五趟'):'');
   }
   f.oninput=()=>{count=5;rows=[];out.replaceChildren();};
   f.onchange=e=>{if(e.target.name==='saved'){original();const t=chosen();f.elements.date.value=t?.day>=offsetDate(0)?t.day:offsetDate(0);f.elements.paid.value='';}};
   f.onsubmit=e=>{e.preventDefault();draw();out.scrollIntoView({block:'start'});};
   for(const ev of ['schedule11change','fare12change','fare14expired','delay16','reserve17'])listen(ev,()=>{if(rows.length)draw();});
   original();draw();
 }
 const commuteKey='tc-watch17';
 function commute(id){
   const t=record.find(t=>t.id===Number(id)),watch=pref09(commuteKey,null),m=pref09('tc-month15',null);
   const base=t||watch||(plan15.validMonth(m)?m:trip);
   let day=offsetDate(0);
   while([0,6].includes(new Date(day).getUTCDay()))day=offsetDate(day===offsetDate(0)?1:2);
   const {d,f,out,q,handle,listen}=panel('commute17','通勤管理',
     '<form>'+grid(input('from','家附近车站',base.from),input('to','工作地车站',base.to))+
     grid(input('day','核对日期',day,'date','required min="'+offsetDate(0)+'"'),input('flex','错峰提前（分）','30','number','required min="0" max="240"'))+
     grid(input('by','上班最晚到站',base.by||'09:00','time'),input('after','下班最早发车',base.after||'18:00','time'))+
     '<button class="primary">匹配往返和备用车次</button></form>'+
     grid(cmd('month','月历与费用统计'),cmd('book','12306 核对 ↗'))+
     '<small>常坐车次保留在本机。打开此页及更新时刻时核对计划变化，未匹配不代表停运。错峰选项仅比较时间，不估算拥挤度。</small>'+
     '<div data-alert></div>'+cmd('clear','清除常坐车次'));
   let selected=[];
   function draw(){
     if(!d.open||!f.checkValidity())return;
     const v=read(f),old=pref09(commuteKey,null),from=rail10.normalize(v.from),to=rail10.normalize(v.to);
     if(!from||!to||from===to||v.by>=v.after){out.textContent='请核对车站及上下班时间。';return;}
     q('[data-alert]').textContent='';
     selected=[];
     out.innerHTML=[false,true].map(ret=>{
       const a=ret?to:from,b=ret?from:to;
       const rows=planner11.search({day:v.day,from:a,to:b,order:'early'}).results.map(r=>r.legs[0]).filter(l=>/^[GDC]/.test(l.code)&&l.arrDay===v.day);
       const eligible=rows.filter(l=>ret?l.start>=serviceMinutes(v.after):l.end<=serviceMinutes(v.by));
       if(!ret)eligible.sort((a,b)=>b.start-a.start||a.end-b.end);
       const prev=old?.from===from&&old?.to===to&&old[ret?'ret':'out'];
       const match=prev&&rows.find(l=>l.code===prev.code);
       const upcoming=eligible.filter(l=>abs(l.day,l.dep)>now());
         const first=upcoming.includes(match)?match:upcoming[0];
       const alternate=upcoming.find(l=>l!==first);
       const shift=first&&upcoming.find(l=>l!==first&&(ret?l.start-first.start:first.start-l.start)>=+v.flex);
       const diff=prev?(match?(match.dep===prev.dep&&match.arr===prev.arr?'发到时刻一致':prev.dep+' → '+prev.arr+' 改为 '+match.dep+' → '+match.arr)+(eligible.includes(match)?'':' · 不满足当前通勤时限'):'当天未匹配，请查 12306'):'';
       return '<article><h3>'+(ret?'下班 · ':'上班 · ')+esc(a+' → '+b)+'</h3>'+
       (prev?'<p class="flag16">常坐 '+esc(prev.code+' · '+diff)+'</p>':'')+
       (first?[[first,'首选'],[alternate,alternate===shift?'错峰备用':'备用'],[shift===alternate?null:shift,ret?'错峰晚走':'错峰早走']].map(([l,label])=>{
         if(!l)return '';
         const i=selected.push(l)-1;
         return '<div><b>'+label+'　'+esc(l.code)+'　'+l.dep+' → '+l.arr+'</b><p>'+serviceDuration(l.end-l.start)+' · '+money(rail10.fresh(l,0))+(abs(l.day,l.dep)<=now()?' · 已过点':'')+'</p><small>'+planner11.sourceInfo(l)+'</small>'+cmd('watch/'+i,'记为常坐')+'</div>';
       }).join(''):eligible.length?'<p>符合时限的计划均已过发车时间，请切换日期。</p>':'<p>无匹配的当日 G / D / C 计划。</p>')+'</article>';
     }).join('');
   }
   handle(k=>{
     if(k==='month'){
       const v=read(f);
       openCommute15(id);
       const df=document.querySelector('#commute15 form');
       if(df&&f.checkValidity()){
         for(const k of ['from','to','by','after'])df.elements[k].value=v[k];
         df.elements.month.value=v.day.slice(0,7);df.elements.month.dispatchEvent(new Event('input',{bubbles:true}));df.requestSubmit();
       }
       return;
     }
     try{
       if(k==='clear'){localStorage.removeItem(commuteKey);draw();msg('已清除常坐车次');return;}
       const l=selected[+k.split('/')[1]];if(!l)return;
       const v=read(f),prev=pref09(commuteKey,null),from=rail10.normalize(v.from),to=rail10.normalize(v.to);
       const row={...(prev?.from===from&&prev?.to===to?prev:{}),from,to,by:v.by,after:v.after};
       row[l.from===from?'out':'ret']={code:l.code,dep:l.dep,arr:l.arr,day:l.day};
       localStorage.setItem(commuteKey,JSON.stringify(checkBackupPrivacy(row)));draw();msg('已保存此站对的常坐车次');
     }catch{msg('保存失败，请检查本机存储');}
   });
   f.oninput=()=>{out.replaceChildren();selected=[];};
   f.onsubmit=e=>{e.preventDefault();draw();out.scrollIntoView({block:'start'});};
   for(const ev of ['schedule11change','fare12change','fare14expired'])listen(ev,draw);
   draw();
 }


 const heritage={
  '北京南':'2008 年京津城际铁路通车时，新北京南站启用。站房采用椭圆形平面和大跨度屋面。',
  '上海虹桥':'2010 年沪宁城际铁路开通时启用，与虹桥机场和城市轨道交通共同构成综合交通枢纽。',
  '南京南':'2011 年随京沪高铁开通投入运营。宽阔的屋檐和层叠的屋顶借鉴了传统建筑形态。',
  '广州南':'2010 年投入运营。站房采用高架候车空间，是珠三角重要的高铁枢纽。',
  '杭州东':'2013 年改扩建后重新投入使用，高架候车层连接多个铁路方向。',
  '武汉':'2009 年随武广高铁开通而启用，站房轮廓取意黄鹤展翅。',
  '北京':'1959 年建成现站房，两座钟楼和大屋顶是辨认它的标志。'
 };
 function guide(id){
   const list=record.filter(t=>!cancelled13(t)),cur=list.find(r=>r.id===Number(id))||list[0]||trip;
   const modes=[['station','车站讲解'],['photo','摄影建议'],['review','行程复盘'],['diary','旅行日记']];
   const {d,f,out,q,handle,listen}=panel('guide17','Kimi 旅行顾问',
    '<form>'+select('mode','主题',modes,'station')+select('saved','参考行程',[[0,'当前查询'],...list.map(t=>[t.id,rowTitle(t)])],cur.id||0)+
    '<div data-fields></div><button class="primary">整理本机资料</button></form>'+
    '<small>先预览资料。点击 Kimi 只发送当前条目文字和主题给 Moonshot，可能计费。不会上传照片、车票截图和座位号。</small>');
   const current=()=>list.find(t=>t.id===Number(f.elements.saved.value))||trip;
   let seq=0,facts=[],writing='',mode='';
   function controls(){
     mode=f.elements.mode.value;
     const t=current(),n=stationName(t.to||''),day=t.day||offsetDate(0);
     q('[data-fields]').innerHTML=(mode==='photo'||mode==='station'?input('station','车站',n):'')+
      (mode==='photo'?grid(input('day','拍摄日期',day,'date'),input('time','拍摄时刻','16:30','time')):'')+
      (mode==='diary'?'<label class="tick16"><input name="album" type="checkbox">关联本机摄影册的同日车型记录</label>':'');
     build();
   }
   function show(focus=[],tip=''){
     const idx=[...new Set([...focus,...facts.map((_,i)=>i)])];
     const lines=idx.map(i=>facts[i]);
     writing=lines.join(mode==='diary'?'\n\n':'\n');
     out.innerHTML='<article><h3>'+esc(modes.find(row=>row[0]===mode)[1])+'</h3><small data-note>'+esc(tip)+'</small><p data-writing>'+esc(writing)+'</p>'+
      (mode==='station'&&heritage[stationName(f.elements.station.value)]?sourceLink('https://zh.wikipedia.org/wiki/'+encodeURIComponent(displayStation(f.elements.station.value)),'站房历史 · 参考资料'):'')+
      (lines.length?grid(cmd('ask','Kimi 排重点'),cmd('copy','复制文字')):'')+'</article>'+
      (mode==='station'?cmd('hub','车站图片与周边交通'):mode==='photo'?grid(cmd('light','光线与天气'),cmd('spots','摄影与观景点')):mode==='review'?cmd('plan','重新比较全程'):cmd('album','查看摄影册'));
   }
   async function build(){
     const token=++seq;
     out.replaceChildren();facts=[];writing='';
     if(!f.checkValidity())return;
     const t=current(),v=read(f),name=stationName(v.station||''),c=daybookDefaults(t);
     if(mode==='station'||mode==='photo'){
       if(!stationIndex.has(name)){out.textContent='请使用本机收录的完整车站名。';return;}
       const g=gateway08(name);
       if(mode==='station'){
         facts=[displayStation(name)+' · '+(g.city||'铁路车站')+'。'+(heritage[name]||'本站建筑与历史资料待补。')];
         if(g.near.length)facts.push('周边地铁候选有'+g.near.map(n=>n.name+'（'+[...n.lines].join('、')+'）').join('、')+'，请核实步行通道。');
         if(g.bus.length)facts.push('附近公交站牌有'+g.bus.slice(0,3).map(b=>b.name).join('、')+'。');
         const other=rail10.names(rail10.city(name)).filter(s=>s!==name&&stationIndex.has(s)).slice(0,4);
         if(other.length)facts.push('留意同城其他站，如'+other.map(displayStation).join('、')+'。');
       }else{
         const point=range09.point(name);
         if(!point){out.textContent='本站缺少坐标。';return;}
         const {rise,set,up,down}=sun12.windows(v.day,...point),{alt,az}=sun12.solar(v.day,serviceMinutes(v.time),...point);
         facts=[displayStation(name)+'附近 · '+v.day+' '+v.time+'。'+(alt>0?'太阳方位约 '+Math.round(az)+'°，高度约 '+Math.round(alt)+'°。':'太阳位于地平线下。'),
           '暖光估算时段为 '+clock(rise)+' 至 '+clock(up)+' 和 '+clock(down)+' 至 '+clock(set)+'，未计地形、建筑和云层。',
           '仅在开放公共区域拍摄，请遵守现场管理和隐私要求。'];
         if(name==='香港西九龙')facts.push('可查询西九龙站公共观景台开放时间。');
       }
     }else{
       if(!t.train||!t.day){out.textContent='请先选择含车次和日期的行程。';return;}
       const start=abs(t.day,c.dep),end=abs(c.arrDay,c.arr),elapsed=valid(start)&&valid(end)&&end>=start?end-start:null;
       facts=[t.day+' · '+t.train+'，从'+displayStation(t.from)+'到'+displayStation(t.to)+'。'];
       if(valid(elapsed))facts.push('按乘车卡记录，'+c.dep+' 出发，'+stamp(end)+' 抵达，旅程用时'+serviceDuration(elapsed)+'。');
       if(mode==='diary'){
         const s=data12.snapshot(national10,t);
         if(s?.stops?.length)facts.push('这趟车的计划停站中，有'+s.stops.slice(0,6).join('、')+'。');
         if(t.footprint)facts.push('我把'+t.footprint.from+'到'+t.footprint.to+'这一段点亮在了铁路足迹里。');
         if(v.album){
           try{
             const rows=await lensDB09('list');if(!d.open||token!==seq)return;
             const names=[...new Set(rows.filter(r=>!r.spot&&r.taken?.slice(0,10)===t.day&&r.model).map(r=>r.model))];
             if(names.length)facts.push('同一天的摄影册，还留下了'+names.slice(0,6).join('、')+'的影像。');
             else facts.push('摄影册暂无同日车型记录。');
           }catch{if(!d.open||token!==seq)return;facts.push('本机摄影册暂不可用。');}
         }
       }else{
         const rows=planner11.search({day:t.day,from:t.from,to:t.to,order:'fast',deadline:t.deadline||''}).results;
         const fastest=rows[0];
         if(fastest&&elapsed!=null&&fastest.duration<elapsed)facts.push('已收录同日直达中，'+fastest.legs[0].code+' 比本段少用 '+(elapsed-fastest.duration)+' 分钟，请核对发车时间是否适合。');
         const actual=rows.find(r=>r.legs[0].code===t.train&&r.legs[0].dep===c.dep);
         const lowest=rows.filter(r=>valid(r.cost)).sort((a,b)=>a.cost-b.cost)[0];
         facts.push(actual&&valid(actual.cost)&&lowest?'有效二等座报价中，'+lowest.legs[0].code+' 比当前车次少 '+money(actual.cost-lowest.cost)+'。':'同日有效报价不足，无法比较实际节省金额。');
         facts.push(data12.check(t));
       }
     }
     show();
   }
   f.oninput=()=>{seq++;out.replaceChildren();};
   f.onchange=e=>{if(['mode','saved'].includes(e.target.name))controls();};
   f.onsubmit=e=>{e.preventDefault();build();};
   listen('schedule11change',build);
   handle(async k=>{
     if(k==='copy'){try{await copyShareText(checkBackupPrivacy(writing),d);}catch{msg('请手动选择文字');}return;}
     const v=read(f);
     if(k==='plan'){const t=current();openPlanner11('direct',true,{from:t.from,to:t.to,day:t.day>=offsetDate(0)?t.day:offsetDate(0)});}
     if(k==='album'||k==='spots')openLens09();
     if(k==='light'){
       openPhoto12();const form=document.querySelector('#photo12 form');
       form.elements.name.value=v.station;form.elements.day.value=v.day;form.elements.at.value=v.time;form.requestSubmit();
     }
     if(k==='hub')openStationHub(v.station);
     if(k!=='ask')return;
     const status=q('[data-note]'),b=q('[data-p17=ask]');
     if(!key){status.textContent='未连接 Kimi，已保留本机整理结果。';return;}
     const token=++seq;b.disabled=true;status.textContent='Kimi 正在整理…';
     try{
       const res=await reason12('按主题 '+modes.find(r=>r[0]===mode)[1]+' 对现有资料排序，优先选出重要或有代表性的条目。只返回 {"items":[0,1]}，下标从零开始，不添加事实或解释。'+JSON.stringify(facts));
       if(!d.open||token!==seq)return;
       if(!Array.isArray(res.items)||!res.items.length||res.items.some(n=>!Number.isInteger(n)||!facts[n]))throw Error();
       show(res.items,'Kimi 已按主题整理，内容来自上方所选资料。');
     }catch{if(d.open&&token===seq)status.textContent='Kimi 暂不可用，保留本机结果。';}
     finally{b.disabled=false;}
   });
   controls();
 }

 return {orders,calculator,summary,detail,metro,metroEstimate,accessKey,session,parse,change,commute,guide};
})();
