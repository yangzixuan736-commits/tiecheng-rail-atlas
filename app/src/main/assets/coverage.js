// A date in the GTFS calendar is the train's origin date. Segment lookup
// rebases it at the boarding stop. Do not use a national count as a gate.
const railCoverage=(()=>{
  const add=(day,n)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
  const version=()=>national10.failed?'中国铁路 GTFS · 版本不可用':
    '中国铁路 GTFS · 第三方 · '+national10.info.version+' 版'+(typeof national10.data.releaseDigest==='string'?' · '+national10.data.releaseDigest.slice(7,15):'');
  const recovery=()=>!national10.failed&&typeof refresh10==='object'?refresh10.recovery:'';
  const labels={error:'加载失败',station:'未识别',outside:'超范围',empty:'未收录',filtered:'筛选后为空',sparse:'资料较少',ok:'已收录'};
  function failed(day){
    return {day,state:'error',title:'本机时刻加载失败',note:'无法统计区间计划。请重新加载或更新时刻。',count:null,total:null};
  }
  function read(t,{explore=false}={}){
    const {day}=t;
    try{
      const feed=national10;
      if(feed.failed)return failed(day);
      const {first,last,lastBoard,dailyPeak}=feed.info;
      const total=feed.count(day),sparse=total<dailyPeak/2;
      const base={day,total,sparse,count:null};
      const group=(name,lock)=>[...planner11.stationSet(rail10.normalize(name),t.near,lock)]
        .filter(n=>Object.hasOwn(feed.telecodes,n));
      const from=group(t.from,t.lockFrom||t.atGate),to=explore?[]:group(t.to,t.lockTo);
      if(!from.length||(!explore&&!to.length)){
        const field=!from.length?'from':'to';
        return {...base,state:'station',field,title:'当前时刻库未识别'+(field==='from'?'出发站':'到达站'),
          note:'请核对「'+t[field]+'」的完整站名，或更新时刻。'};
      }
      if(!/^\d{4}-\d\d-\d\d$/.test(day)||!Number.isFinite(Date.parse(day))||add(day,0)!==day||day<first||day>lastBoard){
        return {...base,state:'outside',title:'上车日超出资料范围',note:'本库可查上车日 '+first+' 至 '+lastBoard+'，各站覆盖不同。'};
      }
      if(explore)return {...base,state:sparse?'sparse':'ok',title:'目的地待选'+(sparse?' · 资料较少':''),
        note:'按出发地推荐，尚未指定站对。'};
      let count=0,fromEarlier=0,overnight=0;
      for(const a of from)for(const b of to){
        if(a===b)continue;
        for(const {train,j,shift} of nova17.segments({from:a,to:b,day})){
          count++;
          if(shift)fromEarlier++;
          if(Math.floor(train[j+1]/1440)>shift)overnight++;
        }
      }
      if(!count)return {...base,count,state:'empty',title:'该上车日未收录直达计划',
        note:'两站均已识别，未匹配到依次停靠的列车。'+(sparse?'同日全国始发收录也偏少。':'')+'可换日或查中转。'};
      const notes=[];
      const expanded=from.length>1||to.length>1,unit=expanded?' 个区段':' 趟';
      if(fromEarlier)notes.push(fromEarlier+unit+'在上车日前始发');
      if(overnight)notes.push(overnight+unit+'跨日到达');
      if(sparse)notes.push(day>last?'已超过始发日范围，仅能查到较早始发的列车':'同日全国始发收录偏少，可能遗漏其他车次');
      return {...base,count,fromEarlier,overnight,expanded,state:sparse?'sparse':'ok',
        title:(expanded?'同城范围直达 ':'区间直达 ')+count+unit+(sparse?' · 资料较少':''),
        note:notes.join(' · ')};
    }catch{return failed(day);}
  }
  // Filter only the current view. A failed read or an unknown station
  // cannot be interpreted as a zero count.
  function filtered(s,note){
    return s.count>0?{...s,state:'filtered',title:'有 '+s.count+(s.expanded?' 个直达区段':' 趟直达计划')+' · 筛选后为空',
      note:[note,s.note].filter(Boolean).join(' ')}:s;
  }
  function explore(city,day,back,lockFrom=false){
    return [day,back].map(d=>read({day:d,from:city,near:true,lockFrom},{explore:true}));
  }
  function brief(s){
    return version()+' · 上车日 '+s.day+' · '+s.title+(s.note?'。'+s.note:'');
  }
  function focus(button,field){
    const root=button.closest('dialog');
    const input=root?root.querySelector('form [name="'+field+'"]'):document.getElementById(field);
    if(!input)return;
    input.scrollIntoView({block:'center'});
    input.focus({preventScroll:true});
    if(input.type==='date'){try{input.showPicker();}catch{/* native date control stays focused */}}
    else input.select();
  }
  function card(s,{scope='home',detail='',action=''}={}){
    const warn=s.state!=='ok',station=s.state==='station';
    const field=station?s.field:'day';
    const edit='<button type="button" onclick="railCoverage.focus(this,\''+field+'\')">'+(station?'修改站名':'改日期')+'</button>';
    const all='<button type="button" onclick="openPlanner11()">查各类车次</button>';
    const update='<button type="button" onclick="openSchedule11()">更新时刻</button>';
    const book='<button type="button" onclick="booking()">铁路 12306 ↗</button>';
    const actions=(action||(!warn&&scope==='home'?all:''))+(warn&&s.state!=='error'?edit:'')+
      (warn&&s.state!=='filtered'?update:'')+book;
    return '<aside class="railCoverage" role="status" data-state="'+s.state+'">'+
      '<small>'+esc(version())+'</small><strong>'+esc(s.title)+'</strong>'+
      '<span>上车日 '+esc(s.day)+' · 开行及余票待核对</span>'+
      (recovery()?'<p>'+esc(recovery())+'</p>':'')+
      (s.note?'<p>'+esc(s.note)+'</p>':'')+(detail?'<p>'+esc(detail)+'</p>':'')+
      '<div class="coverageActions">'+actions+'</div></aside>';
  }
  function watch(d,draw){
    const refresh=()=>{if(d.open)draw();};
    window.addEventListener('schedule11change',refresh);
    d.addEventListener('close',()=>window.removeEventListener('schedule11change',refresh),{once:true});
  }
  return {read,explore,filtered,failed,version,recovery,labels,brief,card,focus,watch,add};
})();
