function normalizeConnectionRecords(rows) {
  const members=new Map();
  for (const t of rows) {
    const g=t.connection;
    if (!g || !Number.isSafeInteger(g.id)) continue;
    if (!members.has(g.id)) members.set(g.id,[]);
    members.get(g.id).push(t);
  }
  const normalized=new Map();
  for (const [id,legs] of members) {
    if (legs.length<2) continue;
    legs.sort((a,b)=>a.connection.order-b.connection.order || a.id-b.id);
    const title=String(legs[0].connection.title||'').slice(0,40);
    legs.forEach((t,order)=>normalized.set(t.id,{id,order,title}));
  }
  return rows.map(t=>{
    if (normalized.has(t.id)) return {...t,connection:normalized.get(t.id)};
    if (!t.connection) return t;
    const {connection,...rest}=t;
    return rest;
  });
}
function groupedConnections() {
  const groups=new Map();
  for (const t of normalizeConnectionRecords(record)) {
    if (!t.connection) continue;
    const id=t.connection.id;
    if (!groups.has(id)) groups.set(id,[]);
    groups.get(id).push(t);
  }
  for (const legs of groups.values()) legs.sort((a,b)=>a.connection.order-b.connection.order);
  return groups;
}
function connectionMinute(day,time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const d=new Date(day+'T'+time+':00Z');
  return Number.isFinite(+d)&&d.toISOString().slice(0,10)===day ? +d/60000 : null;
}
function suggestArrivalDate(form,id) {
  const t=record.find(r=>r.id===id), day=form.elements.namedItem('arrDay');
  if (!t || day.dataset.userDay==='yes') return;
  const dep=fieldValue(form,'dep'), arr=fieldValue(form,'arr');
  const start=connectionMinute(t.day,'00:00');
  if (start!==null) day.value=new Date((start+(dep&&arr&&arr<dep?1440:0))*60000).toISOString().slice(0,10);
}
function sameSeatLeg16(prev,next,gap){
  return !!(prev?.train&&next?.train&&prev.train===next.train&&stationName(prev.to)===stationName(next.from)&&gap!==null&&gap>=0&&gap<=60);
}
function seatNext16(t){
  if(!t?.connection||!t.train)return null;
  const next=record.find(r=>r.connection?.id===t.connection.id&&r.connection.order===t.connection.order+1);
  if(!next||typeof trips13==='object'&&trips13.closed(next))return null;
  return transferSummary(t,next).sameSeatLeg?next:null;
}
function transferSummary(prev,next) {
  const a=daybookDefaults(prev),b=daybookDefaults(next);
  const arrival=connectionMinute(a.arrDay,a.arr),departure=connectionMinute(next.day,b.dep);
  const from=stationName(prev.to||''),to=stationName(next.from||'');
  const city=name=>{
    if(typeof stationIndex==='undefined')return '';
    const i=stationIndex.get(name);
    return i===undefined?'':stationBook[i][1];
  };
  let kind;
  if (from && from===to) kind='同站换乘';
  else {
    const ca=city(from),cb=city(to);
    kind=ca&&cb?(ca===cb?'同城跨站换乘':'跨城衔接'):'跨站 · 城市待核对';
  }
  const mins=arrival===null||departure===null?null:departure-arrival;
  let interval='换乘间隔待补时刻';
  if (mins===0) interval='时刻冲突 · 换乘间隔 0 分钟';
  else if (mins<0) interval='时刻冲突 · 后段提前 '+(-mins)+' 分钟发车';
  else if (mins>0) interval='换乘间隔 '+mins+' 分钟';
  if(sameSeatLeg16(prev,next,mins))return {sameSeatLeg:true,kind:'同车分段',interval:'计划停站 '+mins+' 分钟',mins,stations:prev.to};
  const reserve=typeof reliable17==='object'?reliable17.reserve(kind==='同站换乘',prev,next):kind==='同站换乘'?20:90;
  const late=typeof reliable17==='object'&&prev.id?reliable17.info(prev,a).late:0;
  const missingTravel=kind!=='同站换乘'&&!(prev.id&&next.id&&typeof reliable17==='object'&&reliable17.savedPair(prev,next));
  return {kind,interval,mins,reserve,late,missingTravel,stations:from===to?prev.to:prev.to+' → '+next.from};
}
function transferRisk08(gap) {
  if(gap.sameSeatLeg)return ['check','请核实是否同一列车，按下一段车票核对座位。'];
  if(gap.mins===null)return ['unknown','请补齐两段时刻后评估'];
  if(gap.mins<=0)return ['danger','无法按所填时刻衔接，请更换车次'];
  const same=gap.kind==='同站换乘';
  if(gap.missingTravel)return ['unknown','待补跨站交通、出站及进站安检用时，请另核实停检。'];
  const reserve=gap.reserve??(typeof copilot16==='object'?copilot16.reserve(same):same?20:90),diff=gap.mins-reserve-(gap.late||0);
  const check=same?'核对换乘通道及停检时间':'请另查交通耗时和二次安检';
  return [diff<0?'danger':'check','计划试算 · '+(gap.late?'计入晚点 '+gap.late+' 分钟，':'')+(diff<0?'预留不足 '+(-diff)+' 分钟':diff===0?'已无余量':'余量 '+diff+' 分钟')+
    '。按 '+reserve+' 分钟预留（含停检），'+check+'。'];
}
function connectionTimeline(legs) {
  return legs.map((t,i)=>{
    const c=daybookDefaults(t), gap=i?transferSummary(legs[i-1],t):null;
    const [level,hint]=gap?transferRisk08(gap):[];
    const seats=gap?.sameSeatLeg?[daybookDefaults(legs[i-1]),c].map(v=>(v.carriage?v.carriage+' 车 ':'')+(v.seat||'待核座位')).join(' → '):'';
    const join=gap?`<div class="connGap ${level==='danger'?'connConflict':''}"><b>${esc(gap.kind)} · ${esc(gap.stations)}</b><span>${esc(gap.interval)}</span>${seats?'<strong class="privateSeat17">'+esc(seats)+'</strong>':''}<small>${esc(hint)}</small><button type="button" onclick="reliable17.steps(${Number(legs[i-1].id)},${Number(t.id)})">${gap.sameSeatLeg?'换座指引':'换乘引导'}</button></div>`:'';
    return join+`<div class="connStop"><strong>${esc(t.train||'车次待选')}　${esc(t.from)} → ${esc(t.to)}</strong>
    <span>出发　${esc(t.day)}　${esc(c.dep||'待填')}${c.dep?' · '+(c.verified?'时刻表':'手填'):''}</span>
    <span>到达　${esc(c.arrDay||'')}　${esc(c.arr||'待填')}${c.arr?' · '+(c.arrVerified?'时刻表':'手填'):''}</span>
    <button type="button" onclick="editConnectionTimes(${Number(t.id)})">编辑乘车时刻</button></div>`;
  }).join('');
}
function editConnectionTimes(id) {
  const card=document.getElementById('trip-card-'+id), editor=card?.querySelector('.diaryDetails');
  if (!editor) return;
  editor.open=true;
  editor.scrollIntoView({block:'center'});
  editor.querySelector('input')?.focus({preventScroll:true});
}
function connectionsPanel() {
  const groups=groupedConnections(),free=record.filter(t=>!t.connection).length;
  return `<section class="connPanel" id="connections"><div class="row"><h2>联程行程</h2>
    <button onclick="openConnectionEditor()" ${free<2?'disabled':''}>组合行程</button></div>
    ${groups.size?'':('<p class="help">'+(free<2?'保存至少两段行程后，可按乘车顺序组合。':'选择已保存的乘车段，查看换乘车站和间隔。')+'</p>')}
    ${[...groups].map(([id,legs])=>`<article class="field connection"><div class="row"><h3>${esc(legs[0].connection.title||legs[0].from+' → '+legs.at(-1).to)}</h3><small>${legs.length} 段</small></div>
      ${connectionTimeline(legs)}<div class="actions"><button onclick="openConnectionEditor(${id})">编辑联程</button><button onclick="openShareCard(${id},true)">分享联程卡</button></div></article>`).join('')}</section>`;
}
function railDialog(id) {
  const previous=document.getElementById(id);
  // A popup may be replaced while its opener (for example the editable board)
  // is redrawn. Never transfer focus out of a newer, still open modal.
  const trigger=previous?.railOpener||document.activeElement;
  const owner=trigger?.closest?.('dialog');
  const action=trigger?.getAttribute?.('onclick');
  const identity=trigger?.id;
  previous?.remove();
  const d=document.createElement('dialog');
  d.railOpener=trigger;
  d.id=id;d.className='connDialog';document.body.appendChild(d);
  d.addEventListener('close',()=>{
    d.remove();
    const current=document.activeElement;
    if(current&&current!==document.body&&current.isConnected)return;
    const modal=Array.from(document.querySelectorAll('dialog[open]')).at(-1)||null;
    if(modal!==owner)return;
    const scope=owner||document;
    const target=trigger?.isConnected?trigger:identity?document.getElementById(identity):
      action&&Array.from(scope.querySelectorAll('button[onclick]')).find(el=>el.getAttribute('onclick')===action);
    if(target?.getClientRects?.().length)target.focus({preventScroll:true});
  },{once:true});
  return d;
}
function showRailDialog(d) {
  if (typeof d.showModal==='function') d.showModal(); else d.setAttribute('open','');
}
function closeRailDialog(d) {
  if (!d) return;
  if (typeof d.close==='function') d.close(); else d.remove();
}
let connectionDraft=null;
function openConnectionEditor(id=null) {
  const legs=groupedConnections().get(id)||[];
  connectionDraft={id,title:legs[0]?.connection.title||'',ids:legs.map(t=>t.id)};
  const d=railDialog('connectionEditor');
  renderConnectionEditor(d);
  showRailDialog(d);
}
function renderConnectionEditor(d=document.getElementById('connectionEditor')) {
  const draft=connectionDraft, left=record.filter(t=>(!t.connection || t.connection.id===draft.id) && !draft.ids.includes(t.id));
  const legLabel=t=>[t.day,t.train,t.from+' → '+t.to].filter(Boolean).join('　');
  d.innerHTML=`<div class="row"><h2>组合联程</h2><button onclick="closeRailDialog(this.closest('dialog'))">关闭</button></div>
    <label>行程名称（选填）<input maxlength="40" value="${esc(draft.title)}" oninput="connectionDraft.title=this.value"></label>
    <ol class="connEditorRows">${draft.ids.map((id,i)=>{const t=record.find(t=>t.id===id);return !t?'':`<li><strong>${esc(legLabel(t))}</strong><div>
    <button aria-label="前移第${i+1}段" ${i===0?'disabled':''} onclick="moveConnectionLeg(${i},-1)">上移</button>
    <button aria-label="后移第${i+1}段" ${i===draft.ids.length-1?'disabled':''} onclick="moveConnectionLeg(${i},1)">下移</button>
    <button onclick="dropConnectionLeg(${i})">移出</button></div></li>`;}).join('')}</ol>
    ${left.length?'<label>添加已保存的乘车段<select id="availableLeg">'+left.map(t=>'<option value="'+Number(t.id)+'">'+esc(legLabel(t))+'</option>').join('')+'</select></label><button onclick="addConnectionLeg()">添加乘车段</button>':''}
    <div class="actions">${draft.id!==null?'<button onclick="disbandConnection()">解除组合</button>':''}<button class="primary" ${draft.ids.length<2?'disabled':''} onclick="saveConnection()">保存联程</button></div>`;
}
function moveConnectionLeg(i,direction) {
  const ids=connectionDraft.ids, j=i+direction;
  if (j<0||j>=ids.length) return;
  [ids[i],ids[j]]=[ids[j],ids[i]];renderConnectionEditor();
}
function dropConnectionLeg(i) {connectionDraft.ids.splice(i,1);renderConnectionEditor();}
function addConnectionLeg() {
  const id=Number(document.getElementById('availableLeg').value);
  if (record.some(t=>t.id===id)&&!connectionDraft.ids.includes(id)) connectionDraft.ids.push(id);
  renderConnectionEditor();
}
function writeConnection(id,title,ids) {
  if (new Set(ids).size!==ids.length || (ids.length && ids.length<2)) return false;
  if (ids.some(key=>!record.some(t=>t.id===key&&(!t.connection||t.connection.id===id)))) return false;
  const rows=record.map(t=>{
    const order=ids.indexOf(t.id);
    if (order>=0) return {...t,connection:{id,title,order}};
    if (t.connection?.id!==id) return t;
    const {connection,...rest}=t;return rest;
  });
  return persist(normalizeConnectionRecords(rows));
}
function saveConnection() {
  const d=connectionDraft;
  let id=d.id;
  if (id===null) {const groups=groupedConnections();id=Date.now();while(groups.has(id))id++;}
  if (!writeConnection(id,d.title.trim(),d.ids)) {msg('无法保存，请核对所选乘车段');return;}
  closeRailDialog(document.getElementById('connectionEditor'));render();msg('已保存联程');
}
function disbandConnection() {
  if (!writeConnection(connectionDraft.id,'',[])) return;
  closeRailDialog(document.getElementById('connectionEditor'));render();msg('已解除组合，各段行程仍可查看');
}
function shareLegLines(t,includeSeat=false,includeDate=false) {
const c=daybookDefaults(t);
const station=s=>(stationIndex.has(stationName(s))||national10.data.stops.some(v=>v[1]===stationName(s)))?s:'站名待确认';
const code=/^[A-Za-z]?\d{1,5}(?:\/[A-Za-z]?\d{1,5})?$/.test(t.train)?t.train:'车次待确认';
const lines=[(includeDate?(t.day||'日期待确认')+'　':'')+code,
station(t.from)+' → '+station(t.to),
c.arr?'到达　'+(!c.arrDay||c.arrDay===t.day?'':includeDate?c.arrDay+'　':'跨日　')+c.arr:'到达时间待确认'];
  if (includeSeat) {
    const seat=[c.carriage && '车厢 '+c.carriage,c.seat && '座位 '+c.seat].filter(Boolean);
    if (seat.length) lines.push(seat.join('　'));
  }
  return lines;
}
function openShareCard(id,group=false) {
  const legs=group?(groupedConnections().get(id)||[]):record.filter(t=>t.id===id);
  if (!legs.length) return;
  try {checkBackupPrivacy(legs.map(t=>shareLegLines(t,true)));}
  catch {msg('行程卡中可能含有密钥，请移除后再分享');return;}
  const d=railDialog('shareCard');
  d.setAttribute('aria-label','行程分享预览');
  d.innerHTML=`<div class="row"><h2>分享行程卡</h2><button onclick="closeRailDialog(this.closest('dialog'))">关闭</button></div>
    <div class="sharePaper" aria-live="polite"></div>
<label class="connSeat"><input type="checkbox" data-seat>本次包含车厢及座位</label>
<label class="connSeat"><input type="checkbox" data-date>本次包含具体乘车日期</label>
<div class="shareActions"><button class="primary" data-action="image">预览图片</button><button data-action="copy">复制文字</button>
${window.RailAndroid?.shareCard||navigator.share?'<button data-action="text">分享文字</button>':''}</div>`;
const checkbox=d.querySelector('[data-seat]'),dates=d.querySelector('[data-date]'),paper=d.querySelector('.sharePaper');
const selected=()=>legs.map(t=>shareLegLines(t,checkbox.checked,dates.checked));
  function repaint() {
const content=selected();
    paper.innerHTML='<h3>铁路行程</h3>'+content.map(lines=>'<div>'+lines.map(s=>'<p>'+esc(s)+'</p>').join('')+'</div>').join('');
  }
  checkbox.onchange=dates.onchange=repaint;
  d.querySelector('.shareActions').onclick=async e=>{
    const action=e.target.dataset.action;
    if (!action) return;
const sections=selected();
    const text='铁路行程\n'+sections.map(lines=>lines.join('\n')).join('\n\n');
const sensitive=checkbox.checked||dates.checked;
checkbox.checked=dates.checked=false;repaint();
try {
if(action==='image'){
publicPreview09(makeSharePng(sections),'铁路行程',sensitive?'本次选择了私人信息，请仔细核对后再发给可信的人。':'含车次、站名与到达时刻，未收录的站名已隐藏。');
return;
}
if(action==='text'){
        if (window.RailAndroid?.shareCard) {RailAndroid.shareCard(text);return;}
        if (navigator.share) {
          try {await navigator.share({text});return;}
          catch(err) {if (err.name==='AbortError') return;throw err;}
        }
      }
      await copyShareText(text,d);
    } catch {msg('此设备暂时无法导出，请复制行程文字');}
  };
  repaint();showRailDialog(d);
}
async function copyShareText(text,d) {
  if (window.RailAndroid?.copyConditions) {RailAndroid.copyConditions(text);msg('已复制分享卡');return;}
  try {
    if (navigator.clipboard?.writeText) {await navigator.clipboard.writeText(text);msg('已复制分享卡');return;}
  } catch {}
  const box=document.createElement('textarea');
  box.value=text;box.readOnly=true;box.setAttribute('aria-label','长按复制本次分享内容');
  d.querySelector('.shareImage').appendChild(box);box.focus();box.select();
  let copied=false;try {copied=document.execCommand('copy');} catch {}
  if (copied) {box.remove();msg('已复制分享卡');} else msg('请长按选中的文字复制');
}
function makeSharePng(sections) {
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  if (!ctx) throw Error('canvas');
  const width=720,pad=48,lineHeight=40;
  const rows=[];
  for (const section of sections) {
    section.forEach((s,i)=>{
      const font=i===1?'bold 31px sans-serif':'24px sans-serif';
      ctx.font=font;
      let line='';
      for (const char of s) {
        if (line && ctx.measureText(line+char).width>width-pad*2) {rows.push([line,font]);line='';}
        line+=char;
      }
      rows.push([line,font]);
    });
    rows.push(['','']);
  }
  const height=112+rows.length*lineHeight,scale=Math.min(1,8192/height);
  canvas.width=Math.ceil(width*scale);canvas.height=Math.ceil(height*scale);
  ctx.scale(scale,scale);ctx.fillStyle='#f6f5ed';ctx.fillRect(0,0,width,height);
  ctx.fillStyle='#24483e';ctx.fillRect(0,0,width,76);ctx.fillStyle='#fffef5';
  ctx.font='bold 31px sans-serif';ctx.fillText('铁路行程',pad,49);
  let y=122;
  for (const [line,font] of rows) {
    if(line) {ctx.font=font;ctx.fillStyle='#193b35';ctx.fillText(line,pad,y);}
    y+=lineHeight;
  }
  const result=canvas.toDataURL('image/png');
  if (!result.startsWith('data:image/png;base64,')) throw Error('PNG');
  return result;
}
