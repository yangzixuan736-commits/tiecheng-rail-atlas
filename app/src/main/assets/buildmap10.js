// Each event uses its publication date. A community tag alone never establishes
// passenger service or official project status. No shape is treated as a schedule.
function renderConstruction10(host){
 const db=window.BUILD_ROUTES10;
 if(!db?.items?.length){host.textContent='建设地图资料尚未载入。';return;}
 const stages=['已运营','建设','规划'], base=host.closest('dialog');
 const norm=s=>s.toLowerCase().replace(/高速铁路|高速线|高铁/g,'高').replace(/[（）～· /-]/g,'');
 const rows=db.items.map((r,id)=>{
   const box=[180,90,-180,-90];
   for(const p of r.paths)for(let i=1;i<p.length;i+=2){
     const x=p[i]/1e5,y=p[i+1]/1e5;
     box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);
     box[2]=Math.max(box[2],x);box[3]=Math.max(box[3],y);
   }
   const text=norm([r.name,r.alias,r.keywords,...r.regions,r.labels,r.note,r.cite?.[1]].join(' '));
   return {...r,id,box,text,osm:!!r.paths[0][0]};
 });
 const regions=[...new Set(rows.flatMap(r=>r.regions))].sort((a,b)=>a.localeCompare(b,'zh-CN'));
 const root=document.createElement('section');root.className='build10';host.replaceChildren(root);
 const q=s=>root.querySelector(s);
 root.innerHTML=`<div class="raPicks">${['全部',...stages].map((s,i)=>`<button data-phase="${i-1}" aria-pressed="${!i}">${s}</button>`).join('')}</div>
   <div class="bm10filter"><input type="search" maxlength="45" aria-label="搜索建设地图" placeholder="线路、地名或工程">
   <select aria-label="按地区筛选"><option value="">全国</option>${regions.map(s=>`<option>${esc(s)}</option>`).join('')}</select></div>
   <div class="bm10head"><h3 aria-live="polite"></h3><button data-proof aria-pressed="false">只看有文献</button></div>
   <div class="bm10frame"><canvas role="img" aria-label="铁路工程分布示意，详细资料见下方列表"></canvas>
   <div class="bm10zoom"><button data-magnify="2" aria-label="放大">＋</button><button data-magnify=".5" aria-label="缩小">−</button><button data-magnify="0">复位</button></div></div>
   <div class="bm10legend">${stages.map((s,i)=>`<span class="phase${i}">${s}</span>`).join('')}<span>点线选项目</span></div>
   <div class="bm10detail"></div>
   <small>按历史资料与地图标注分组，非实时进度。<br>${esc(db.date)} · ${sourceLink('https://www.openstreetmap.org/copyright','© OpenStreetMap 贡献者')}</small>
   <div class="bm10list"></div><small>示意图 · ${sourceLink('https://opendatacommons.org/licenses/odbl/1-0/','ODbL 1.0')} · 地区筛选参考 Natural Earth</small>`;
 const canvas=q('canvas'), search=q('input'), province=q('select'), detail=q('.bm10detail'), list=q('.bm10list');
 let phase=-1,proof=false,shown=rows,selected,limit=10,scale=1,near=[],hit=[],panX=0,panY=0;
 const status=r=>engineering11.phase(r);
 const stage=document.createElement('select');stage.setAttribute('aria-label','筛选工程节点');
 stage.innerHTML='<option value="">全部工程节点</option>'+[...new Set(rows.map(status))].map(k=>'<option>'+esc(k)+'</option>').join('');
 q('.bm10filter').after(stage);
 stage.onchange=filter;
 const short=r=>r.labels?.replaceAll(' ',' · ')||r.regions.join(' · ')||'地区待补';
 function draw(){
   if(!canvas.clientWidth)return;
   const light=document.body.dataset.theme==='silver';
   const ratio=Math.min(2.5,window.devicePixelRatio||1);
   const w=canvas.clientWidth,h=canvas.clientHeight;
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
   const ctx=canvas.getContext('2d');ctx.scale(ratio,ratio);
   const visible=selected?[selected]:shown;
   let [l,b,r,t]=[73,17,135,54];
   if(visible.length&&visible.length!==rows.length){
     l=Math.min(...visible.map(k=>k.box[0]));b=Math.min(...visible.map(k=>k.box[1]));
     r=Math.max(...visible.map(k=>k.box[2]));t=Math.max(...visible.map(k=>k.box[3]));
   }
   const z=scale*Math.min((w-76)/Math.max(.08,r-l),(h-44)/Math.max(.08,t-b)/1.21);
   const xx=x=>(w-27)/2+(x-(l+r)/2)*z+panX,yy=y=>h/2-(y-(b+t)/2)*z*1.21+panY;
   const colors=light?['#007a91','#ac4700','#7735a4']:['#62eeff','#ffb965','#c0a0ff'];
   ctx.fillStyle=light?'#e8f3ff':'#041425';ctx.fillRect(0,0,w,h);
   ctx.beginPath();
   for(const ring of network.borders){
     let u,v;
     for(const [x,y] of ring){
       const a=xx(x),b=yy(y);
       if(u===undefined)ctx.moveTo(a,b);
       else if(Math.abs(u-a)+Math.abs(v-b)<1)continue;
       else ctx.lineTo(a,b);
       u=a;v=b;
     }
     ctx.closePath();
   }
   ctx.fillStyle=light?'#cfdfed':'#0b2b44';ctx.fill('evenodd');
   ctx.strokeStyle=light?'#a1bcd2':'#26516b';ctx.lineWidth=.8;ctx.stroke();
   ctx.beginPath();for(let i=0;i<w;i+=24){ctx.moveTo(i,0);ctx.lineTo(i,h);}
   for(let i=0;i<h;i+=24){ctx.moveTo(0,i);ctx.lineTo(w,i);}
   ctx.strokeStyle=light?'#6c91ad30':'#599dc425';ctx.stroke();
   hit=[];ctx.lineCap='round';ctx.lineJoin='round';
   for(const row of [...visible].sort((a,b)=>b.stage-a.stage)){
     if(xx(row.box[0])>w||xx(row.box[2])<0||yy(row.box[1])<0||yy(row.box[3])>h)continue;
     ctx.beginPath();
     for(const shape of row.paths){
       let a,b;
       for(let i=1;i<shape.length;i+=2){
         const x=xx(shape[i]/1e5),y=yy(shape[i+1]/1e5);
         if(i===1)ctx.moveTo(x,y);
         else{
           ctx.lineTo(x,y);
           if(!selected)hit.push([a,b,x,y,row]);
         }
         a=x;b=y;
       }
     }
     ctx.strokeStyle=colors[row.stage];
     ctx.globalAlpha=selected?1:row.stage===2 ? .64 : .92;
     ctx.lineWidth=selected?3:row.stage===2?1.3:1.85;
     ctx.setLineDash(row.stage===2?[1,4]:row.stage===1?[6,3]:[]);ctx.stroke();
   }
   ctx.globalAlpha=1;ctx.setLineDash([]);
   if(selected?.labels){
     const p=selected.places||selected.paths[0],labels=selected.labels.split(' ');
     ctx.font='bold 12px sans-serif';ctx.textBaseline='middle';
     const taken=[];
     for(const i of [0,labels.length-1,...labels.slice(1,-1).map((_,k)=>k+1)]){
       const x=xx(p[1+2*i]/1e5),y=yy(p[2+2*i]/1e5);
       if(x<0||x>w||y<0||y>h)continue;
       ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fillStyle=selected.osm?(light?'#073746':'#eaf9ff'):colors[selected.stage];ctx.fill();
       const width=ctx.measureText(labels[i]).width;
       const u=Math.min(w-width-39,Math.max(3,x-width/2));
       for(const v of [y-14,y+14]){
         if(v<8||v>h-8||taken.some(([a,b,j])=>Math.abs(v-b)<16&&u<a+j+4&&a<u+width+4))continue;
         ctx.strokeStyle=light?'#e6f8ff':'#071929';ctx.lineWidth=3;ctx.strokeText(labels[i],u,v);
         ctx.fillStyle=light?'#003451':'#f2f9ff';ctx.fillText(labels[i],u,v);
         taken.push([u,v,width]);break;
       }
     }
   }
 }
 function controls(){
   q('h3').textContent=selected?'线路详情':shown.length+' 条资料';
   root.querySelectorAll('[data-phase]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.phase===phase)));
   q('[data-proof]').setAttribute('aria-pressed',String(proof));
   q('[data-magnify="2"]').disabled=scale>=16;
   q('[data-magnify=".5"]').disabled=scale<=1;
   q('.bm10legend span:last-child').textContent=scale>1?'拖动查看':selected?'选中区段':'点线选项目';
   canvas.style.touchAction=scale>1?'none':'pan-y';
 }

 function render(){
   controls();draw();
   if(selected){
     const r=selected;
     detail.innerHTML=`<article><button class="bm10back" data-return>返回列表</button>
       <b>${esc(r.name)}</b><small>${status(r)} · ${r.osm?'地图线段':'城市连线示意'}</small>
       <p>${r.osm&&r.labels?'地名参照 · ':''}${esc(short(r))}</p>
       ${r.cite?`<p>${esc(r.note)}</p>${sourceLink(r.cite[2],r.cite[0]+' · '+r.cite[1])}`:''}
       ${r.osm?`<small>${esc(r.alias||r.name)} · ${r.paths.length} 个地图线段<br>${esc(db.date)} · ${sourceLink('https://www.openstreetmap.org/way/'+r.paths[0][0],'查看首段 OSM 标注')}</small><p>地图标签可能滞后，线段可能不连续，不能据此推断整线进度。</p>`:'<p>节点仅示意方向，不表示实际走线或停站。</p>'}</article>`;
     detail.querySelector('article').insertAdjacentHTML('beforeend',engineering11.archive(r));
     list.innerHTML='';return;
   }
   detail.innerHTML=near.length?`<div class="bm10near"><small>附近线路</small>${near.map(r=>`<button data-project="${r.id}">${esc(r.name)}</button>`).join('')}<button data-return>收起</button></div>`:'';
   list.innerHTML=shown.length?shown.slice(0,limit).map(r=>`<button class="bm10card" data-project="${r.id}">
       <b>${esc(r.name)}</b><span class="phase${r.stage}">${status(r)}</span>
       <small>${esc(r.note||short(r))}</small>
       <small>${esc(r.cite?r.cite[0]+' · '+r.cite[1]:db.date+' · OSM · '+r.paths.length+' 段')}　›</small></button>`).join('')
      +(shown.length>limit?`<button data-next>继续查看 · 余 ${shown.length-limit} 条</button>`:''):'<p>没有匹配的资料。可尝试关键词或调整筛选。</p><button data-showall>查看全部</button>';
 }
 function reset(){scale=1;panX=panY=0;}
 function filter(){
   const terms=search.value.trim().split(/\s+/).map(norm);
   shown=rows.filter(r=>(phase<0||r.stage===phase)&&(!stage.value||status(r)===stage.value)&&(!proof||r.cite)&&(!province.value||r.regions.includes(province.value))&&terms.every(k=>r.text.includes(k)));
   selected=null;near=[];reset();limit=10;render();
 }
 search.oninput=filter;province.onchange=filter;
 let drag,moved=false,frame=0;
 canvas.onpointerdown=e=>{
   moved=false;
   if(scale>1){drag=[e.clientX-panX,e.clientY-panY];canvas.setPointerCapture(e.pointerId);}
 };
 canvas.onpointermove=e=>{
   if(!drag)return;
   const x=e.clientX-drag[0],y=e.clientY-drag[1];
   if(!moved&&Math.hypot(x-panX,y-panY)<4)return;
   moved=true;
   const clamp=(d,w)=>Math.max(-w*(scale-1)/2,Math.min(w*(scale-1)/2,d));
   panX=clamp(x,canvas.clientWidth);panY=clamp(y,canvas.clientHeight);
   if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw();});
 };
 canvas.onpointercancel=canvas.onpointerup=()=>{drag=null;};
 canvas.onclick=e=>{
   if(selected||moved)return;
   const x=e.offsetX,y=e.offsetY,closest=new Map();
   for(const [a,b,c,d,r] of hit){
     const u=c-a,v=d-b,k=Math.min(1,Math.max(0,((x-a)*u+(y-b)*v)/(u*u+v*v||1)));
     const dist=Math.hypot(x-a-u*k,y-b-v*k);
     if(dist<=13&&(!closest.has(r)||dist<closest.get(r)))closest.set(r,dist);
   }
   near=[...closest].sort((a,b)=>a[1]-b[1]).slice(0,4).map(t=>t[0]);
   if(near.length===1){selected=near.pop();reset();}
   render();
 };
 root.onclick=e=>{
   const btn=e.target.closest('button');if(!btn)return;
   const d=btn.dataset;
   if('phase'in d){phase=+d.phase;stage.value='';filter();}
   if('proof'in d){proof=!proof;filter();}
   if('showall'in d){proof=false;phase=-1;search.value=province.value=stage.value='';filter();}
   if('next'in d){limit+=15;render();}
   if('project'in d||'return'in d){
     selected=rows[d.project];near=[];reset();
     render();if(base)base.scrollTop=0;
   }
   if('magnify'in d){
     const old=scale;
     scale=Math.min(16,Math.max(1,scale*Number(d.magnify)));
     if(scale===1)reset();else{panX*=scale/old;panY*=scale/old;}
     controls();draw();
   }
 };
 engineering11.panel(root,render);
 root.querySelector('.bm10legend').after(root.querySelector('.news11'));
 render();
 if(window.ResizeObserver){
   const observer=new ResizeObserver(()=>{if(!canvas.isConnected||!canvas.clientWidth)observer.disconnect();else draw();});
   observer.observe(canvas);
 }
}

