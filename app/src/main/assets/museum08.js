// Train gallery. All geometry and cabin cutaways are procedural illustrations.
// Technical dimensions refer to a representative type, not the rendered mesh.
function museumLaunch(){
 return '<button class="m8Launch" onclick="openMuseum08()"><span><small>TRAIN STUDIO　/　360°</small><b>进入列车博物馆</b><em>整列旋转 · 车厢漫游 · 双车对比</em></span><svg viewBox="0 0 92 72" fill="none" aria-hidden="true"><path d="M8 49 53 65 87 43M8 42 53 58 87 36" stroke="#48e5ff"/><path d="M12 39Q16 8 51 11L84 21V44L54 53 14 42Z" fill="#133b5f" stroke="#5aeaff"/><path d="m14 34 39 11 31-9M23 21 54 30v11L17 30Z" stroke="#f4faff"/><path d="m54 30 30-7v9l-30 8Z" fill="#52d9fc"/></svg></button>';
}
function openMuseum08(initial){
 const stock=[
  ['CR400AF','复兴号 · 红神龙','中车青岛四方',350,'208.95','3.36 × 4.05','4M4T','CR400AF-1',0xc62545,'银灰车体与红色腰线，车鼻向前流畅收束。'],
  ['CR400BF','复兴号 · 金凤凰','中车长客等',350,'209.06','3.36 × 4.05','4M4T','CR400BF-1',0xd0a255,'前窗黑色面罩更宽，金色线条从车头延伸到侧身。'],
  ['CRH380A','和谐号 · 380A','南车青岛四方',380,'203','3.38 × 3.70','6M2T','CRH380A',0x27569c,'前端低而修长，蓝色腰线搭配浅色车身。'],
  ['CR300AF','复兴号 · 蓝暖男','中车青岛四方等',250,'208.95','3.36 × 4.05','4M4T','CR300AF-1',0x277fd0,'蓝色涂装的时速 250 公里级动车组。此处用同系列简化外形表现。'],
  ['前进型','蒸汽机车','大同机车厂等',80,'约 29.2（含煤水车）','','1-5-1','前进型蒸汽机车',0xc74135,'锅炉、烟囱与五对动轮构成辨识特征。车后紧跟煤水车。'],
  ['东风4B','内燃机车 · 客运型','大连机车车辆厂等',120,'21.1','','Co-Co','东风4B型柴油机车',0xf79b41,'两端各设司机室，侧面可见进气格栅。客运型常见橙色涂装。'],
  ['韶山8','电力机车','株洲电力机车厂',170,'17.516','','Bo-Bo','韶山8型电力机车',0x3974c5,'双端司机室、车顶受电弓和双转向架，车体比东风4B短。'],
  ['25B 型','绿皮客车 · 硬座','浦镇车辆厂等',120,'25.5','','无动力客车','中国铁路25B型客车',0x248155,'深绿色车体、黄色腰线与成排车窗。实际开行时由机车牵引。']
 ];
 const d=railDialog('museum08');
 d.setAttribute('aria-label','列车博物馆');
 let left=Math.max(0,stock.findIndex(a=>a[0]===initial)),right=left===1?0:1,mode='car',yaw=-.91,pitch=.2,zoom=1;
 let running='',frame=0,elapsed=0,last=0,paused=false,door=0,shift=0,closed=false;
 const textures=new Map();
 let spread=0,lamp=0;
 const texture=i=>{
   if(i>3)return;
   if(!textures.has(i)){
     const data=trainSkin(i===3?'CR400AF':stock[i][0]);
     if(i===3)for(let n=0;n<data.length;n+=4)if(data[n]>data[n+1]*1.5){data[n+2]=data[n]+24;data[n]=32;data[n+1]=117;}
     textures.set(i,data);
   }
   return textures.get(i);
 };
 const coach=['驾驶室','商务座','一等座','二等座'],types=['驾驶台与前窗','1 + 2 · 宽座与腿托','2 + 2 · 双侧并排','3 + 2 · 通道两侧'];
 let cabin=1;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function source(i){
   const a=stock[i];
   return i<4?'https://www.china-emu.cn/Trains/Model/'+a[7]+'/':'https://zh.wikipedia.org/wiki/'+encodeURIComponent(a[7]);
 }
 function data(i){
   const a=stock[i];
   return `<article class="m8Info"><b>${a[0]}</b><small>${a[1]}</small>
    <dl><dt>${i<4?'设计速度':'最高速度参考'}</dt><dd>${a[3]} km/h</dd>
    <dt>${i<4?'整列长度':'单车长度参考'}</dt><dd>${a[4]} m</dd>
    ${a[5]?'<dt>车宽 × 车高</dt><dd>'+a[5]+' m</dd>':''}
    <dt>${i<4?'编组':'轴式或类型'}</dt><dd>${a[6]}</dd>
    <dt>代表制造厂</dt><dd>${a[2]}</dd></dl><p>${a[9]}</p>
    <a rel="noreferrer" href="${source(i)}">${i<4?'中国动车组资料':'维基百科条目'} ↗</a></article>`;
 }
 function selector(side,selected,exclude){
   return '<select aria-label="'+(side==='left'?'主车型':'对比车型')+'" data-side="'+side+'">'+stock.map((a,i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+(i===exclude?' disabled':'')+'>'+a[0]+'</option>').join('')+'</select>';
 }
 const scenes=['car','all','inside','compare'];
 const stage=(i,side)=>`<div class="m8Stage"><canvas data-train="${i}" aria-label="${mode==='inside'?coach[cabin]:stock[i][0]}三维示意"></canvas>
   <strong>${mode==='inside'?coach[cabin]:stock[i][0]}</strong><span>${mode==='inside'?types[cabin]:mode==='all'?(i<4?'8 辆编组':i===7?'客车组示例':'牵引编组示例'):stock[i][1]}</span></div>`;
 function ui(){
   const duo=mode==='compare',inside=mode==='inside';
   d.innerHTML=`<div class="m8Wrap">
    <div class="m8Head"><div><small>TRAIN STUDIO　/　3D</small><h2>列车博物馆</h2></div><button data-act="close" aria-label="关闭博物馆">关闭</button></div>
    <div class="m8Tabs">${['车头','整列','车内','对比'].map((x,i)=>'<button data-act="'+scenes[i]+'" aria-pressed="'+(mode===scenes[i])+'">'+x+'</button>').join('')}</div>
    ${inside?'<div class="m8Seats">'+coach.map((x,i)=>'<button data-cabin="'+i+'" aria-pressed="'+(cabin===i)+'">'+x+'</button>').join('')+'</div>':'<div class="m8Choice">'+selector('left',left,-1)+(duo?selector('right',right,left):'')+'</div>'}
    <div class="m8Columns ${duo?'m8Pair':''}">${stage(left,'left')}${duo?stage(right,'right'):''}</div>
    <div class="m8Control"><small>${duo?'同步旋转':inside?'拖动查看剖面':'拖动旋转 360°'}</small><button data-act="front">${inside?'俯视':'正面'}</button><button data-act="home">复位</button><button data-act="out" aria-label="缩小">−</button><button data-act="in" aria-label="放大">＋</button></div>
    ${inside||duo?'':`<div class="m8Motion"><button data-act="motion">运行与进站</button><button data-act="door">开关门</button><button data-act="stop">复位</button></div><div class="m8Status" aria-live="polite">动画演示 · 非实时运行</div>`}
    ${inside?'<div class="m8Info"><b>'+coach[cabin]+' · 结构示意</b><p>'+['前窗下方布置操纵台与仪表，侧面为观察窗。','独立座椅间留出较大间距，部分车型提供可调腿托。','过道两侧各两席，靠窗席位通常为 A、F。','常见动车组座椅为 A、B、C 与 D、F，过道位于 C 与 D 之间。'][cabin]+'</p></div>':'<div class="m8Columns '+(duo?'m8Pair':'')+'">'+data(left)+(duo?data(right):'')+'</div>'}
    <p class="m8Fine">外形、比例、车内布局和动画均为教学示意。内饰展示动车组常见结构，老式机车与客车的组合仅演示牵引关系。参数按代表型号列出，实际车型可能有差异。</p></div>`;
   if(mode==='car'&&left<4&&!running){
     const controls=document.createElement('div');
     controls.className='grid08 m8Part11';
     controls.innerHTML=`<label>部件分离<input type="range" min="0" max="100" value="${spread*100}" aria-label="分离车体、车门和转向架"></label><label>灯光方向<input type="range" min="-100" max="100" value="${lamp*100}" aria-label="灯光方向"></label><small>拖动滑杆查看车体、车门和转向架的相对位置，间隔为教学示意。</small>`;
     d.querySelector('.m8Control').after(controls);
     controls.oninput=()=>{const inputs=controls.querySelectorAll('input');spread=inputs[0].valueAsNumber/100;lamp=inputs[1].valueAsNumber/100;requestDraw();};
     controls.onchange=e=>e.stopPropagation();
   }
   for(const canvas of d.querySelectorAll('canvas')){
     let drag;
     canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch,e.pointerId];};
     canvas.onpointermove=e=>{
       if(!drag||drag[4]!==e.pointerId)return;
       yaw=drag[2]+(e.clientX-drag[0])*.014;
       pitch=clamp(drag[3]+(e.clientY-drag[1])*.009,mode==='inside'?.02:-.06,1.48);
       requestDraw();
     };
     canvas.onlostpointercapture=()=>drag=null;
   }
   d.scrollTop=0;requestDraw();
 }
 function reset(){
   running='';paused=false;elapsed=last=shift=door=spread=lamp=0;zoom=1;
   yaw=mode==='inside'?(cabin?-.58:-1.25):mode==='all'?-.25:mode==='compare'?-1.03:-.91;
   pitch=mode==='inside'?.46:mode==='all'?.16:.2;
 }
 d.onchange=e=>{
   if(e.target.dataset.side==='left')left=+e.target.value;else right=+e.target.value;
   if(left===right)right=left===0?1:0;
   reset();ui();
 };
 d.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const act=b.dataset.act;
   if(act==='close'){closeRailDialog(d);dispose();return;}
   if(scenes.includes(act)||b.dataset.cabin!=null){
     if(b.dataset.cabin!=null)cabin=+b.dataset.cabin;else mode=act;
     reset();ui();return;
   }
   if(act==='front'){yaw=-Math.PI/2;pitch=mode==='inside'?1.46:.04;zoom=1;}
   if(act==='in'||act==='out')zoom=clamp(zoom*(act==='in'?1.28:1/1.28),.45,4);
   if(act==='home'||act==='stop'){reset();ui();return;}
   if(act==='door'||act==='motion'){
     if(running===act){paused=!paused;last=0;}
     else{reset();mode='car';running=act;yaw=act==='door'?-.38:-.8;pitch=.13;ui();}
     d.querySelector('[data-act="motion"]').textContent=act==='motion'?(paused?'继续':'暂停'):'运行与进站';
     d.querySelector('[data-act="door"]').textContent=act==='door'?(paused?'继续':'暂停'):'开关门';
   }
   requestDraw();
 };
 function dispose(){closed=true;cancelAnimationFrame(frame);textures.clear();window.removeEventListener('resize',requestDraw);}
 d.addEventListener('close',dispose,{once:true});
 window.addEventListener('resize',requestDraw);
 function requestDraw(){if(!frame&&!closed)frame=requestAnimationFrame(draw);}
 const smooth=t=>{const x=clamp(t,0,1);return x*x*(3-2*x);};
 function draw(now){
   frame=0;
   if(!d.open||!d.isConnected){dispose();return;}
   if(running){
     if(!paused&&last)elapsed+=Math.min(100,now-last)/1000;
     last=now;
     const motion=running==='motion',t=elapsed;
     shift=motion?8*(t<2?t*t/4:t<4?t-1:t<6?4-(6-t)*(6-t)/4:4):0;
     const dt=motion?t-6:t;
     door=smooth(dt/.95)-smooth((dt-2.5)/.95);
     const note=dt<0?(t<2?'启动':t<4?'运行':'进站减速'):dt<.95?'开门':dt<2.5?'停站':'关门';
     const status=d.querySelector('.m8Status');
     const label='模拟 · '+(paused?'暂停':note)+(running==='door'&&left>=4?' · 客车车门':'');
     if(status.textContent!==label)status.textContent=label;
     if(dt>=3.52){
       running='';door=0;status.textContent='演示结束 · 已关门';
       d.querySelector('[data-act="motion"]').textContent='运行与进站';
       d.querySelector('[data-act="door"]').textContent='开关门';
     }else if(!paused)requestDraw();
   }
   d.querySelectorAll('canvas').forEach(c=>paint(c,+c.dataset.train));
 }
 reset();ui();showRailDialog(d);

 // Lightweight depth-buffered triangles. The same projection works without WebGL.
 function paint(canvas,id){
   const cw=canvas.clientWidth,ch=canvas.clientHeight;
   if(!cw||!ch)return;
   const factor=Math.min(Math.max(1.6,devicePixelRatio||1),running?1.05:1.8,940/cw,document.body.classList.contains('eco11')?1:2);
   const w=Math.round(cw*factor),h=Math.round(ch*factor);
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
   const ctx=canvas.getContext('2d'),img=ctx.createImageData(w,h),rgba=img.data,zbuf=new Float32Array(w*h);
   const inside=mode==='inside',all=mode==='all',duo=mode==='compare',modern=id<4;
   const cars=modern?8:5;
   const skin=inside?null:texture(id);
   const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
   const nearDoor=running==='door';
   const center=inside?0:all?(cars-1)*6.1:nearDoor?(modern?-2.5:id===7?-5:7):modern?-3.5:id===4?.2:0;
   const length=inside?6:all?cars*12.2:nearDoor?4:modern?6.8:13;
   const height=inside?3.7:all?3:nearDoor?2.3:modern?2.4+spread*2:3.1;
   const depth=all?215:inside?14:modern?11:23;
   const scale=zoom*Math.min(w*.9/(length*Math.abs(cy)+(inside?3.6:2.25)*Math.abs(sy)),h*.77/(height+Math.abs(sy*sp)*length*.72));
   const focus=inside?1.2:modern?.98+spread*.66:1.05;
   function project(x,y,z,u=0,v=0,light=1){
     x-=center;y-=focus;
     const k=x*sy+z*cy;
     const f=depth/(depth-k*cp-y*sp);
     return [w*.5+(x*cy-z*sy)*f*scale,h*.54-(y*cp-k*sp)*f*scale,f,u,v,light];
   }
   function tri(a,b,c,col,light=1){
     if(a[2]<=0||b[2]<=0||c[2]<=0)return;
     const ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],cy=c[1];
     const minX=Math.max(0,Math.floor(Math.min(ax,bx,cx))),maxX=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx)));
     const minY=Math.max(0,Math.floor(Math.min(ay,by,cy))),maxY=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)));
     if(minX>maxX||minY>maxY)return;
     const ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay,det=ux*vy-uy*vx;
     if(Math.abs(det)<.005)return;
     const db=vy/det,dc=-uy/det;
     for(let y=minY;y<=maxY;y++){
       let sb=((minX+.5-ax)*vy-(y+.5-ay)*vx)/det,sc=(ux*(y+.5-ay)-uy*(minX+.5-ax))/det;
       for(let x=minX;x<=maxX;x++,sb+=db,sc+=dc){
         const sa=1-sb-sc;if(sa<0||sb<0||sc<0)continue;
         const z=sa*a[2]+sb*b[2]+sc*c[2],offset=y*w+x;
         if(z<zbuf[offset])continue;
         zbuf[offset]=z;const j=offset*4;
         if(col===null){
           const u=(a[3]*sa+b[3]*sb+c[3]*sc)|0,v=(a[4]*sa+b[4]*sb+c[4]*sc)|0;
           const t=4*(2048*v+u),lit=a[5]*sa+b[5]*sb+c[5]*sc;
           rgba[j]=skin[t]*lit;rgba[j+1]=skin[t+1]*lit;rgba[j+2]=skin[t+2]*lit;
         }else{
           rgba[j]=(col>>16)*light;rgba[j+1]=((col>>8)&255)*light;rgba[j+2]=(col&255)*light;
         }
         rgba[j+3]=255;
       }
     }
   }
   function quad(a,b,c,d,col,f){tri(a,b,c,col,f);tri(a,c,d,col,f);}
   function box(x,y,z,dx,dy,dz,color){
     const p=project(x,y,z),q=project(x+dx,y,z),r=project(x+dx,y+dy,z),s=project(x,y+dy,z);
     const a=project(x,y,z+dz),b=project(x+dx,y,z+dz),c=project(x+dx,y+dy,z+dz),e=project(x,y+dy,z+dz);
     quad(p,q,r,s,color,.86);quad(a,b,c,e,color,.95);
     quad(p,a,e,s,color,.78);quad(q,b,c,r,color,.74);
     quad(s,r,c,e,color,1.08);quad(p,q,b,a,color,.55);
   }
   function cylinder(x,y,z,len,r,col,axis=0,N=20){
     const center=(t,dy=0,dz=0)=>axis===0?project(x+t,y+dy,z+dz):axis===1?project(x+dy,y+t,z+dz):project(x+dy,y+dz,z+t);
     const a=center(0),b=center(len);
     let prev=center(0,r),top=center(len,r);
     for(let i=1;i<=N;i++){
       const theta=i*2*Math.PI/N,da=r*Math.cos(theta),db=r*Math.sin(theta),p=center(0,da,db),q=center(len,da,db);
       quad(prev,p,q,top,col,.79+.23*Math.cos(theta-.47));tri(a,prev,p,col,.83);tri(b,top,q,col,.95);
       prev=p;top=q;
     }
   }
   if(inside)interior();else train();
   ctx.putImageData(img,0,0);

   function train(){
     const origin=all?-10:Math.floor(center)-20,end=all?cars*12.2:Math.floor(center)+35;
     // Keep rail segments short so sections behind the camera can be culled.
     for(let x=origin;x<end;x+=5){
       for(const z of [-.6,.6])box(x,-.04,z-.04,5,.05,.08,0x8aabbf);
       box(x,-.18,-1.14,5,.05,2.28,0x283f55);
       for(let i=0;i<8;i++)box(x+i*.625+shift%.625,-.13,-.9,.13,.09,1.8,0x546775);
     }
     if(running){
       for(let k=-4;k<6;k++){
         const x=6*k+shift%6;
         box(x,-.14,-2.9,6,.71,1.79,0x697e91);box(x,.57,-1.32,6,.02,.12,0xf0c35a);
         box(x,.57,-2.8,.13,2.7,.13,0x496884);box(x,3.2,-3,6,.11,2.5,0x5b788d);
         box(x,3.16,-.56,6,.06,.1,0x9be0ff);
       }
     }
     for(let j=0;j<cars;j++){
       if(!all&&j>=3)break;
       const x=j*12.2;
       if(j>0)box(x-6.45,.48,-.57,.7,1.16,1.14,0x233445);
       if(modern&&(j===0||j===cars-1)){
         head(x,j===0?1:-1);
         bogies(x);
       }else if(j===0&&!modern&&id!==7){
         if(id===4)steam();else power();
       }else{
         const green=!modern;
         coachBody(x,green);
         bogies(x);
         if(modern&&(j===2||j===5))panto(x);
       }
     }
   }
   function head(x,dir){
     const type=id===3?'CR400AF':stock[id][0],sections=exhibitTypes[type].sections;
     const X=v=>x+dir*v;
     const signed=(n,k)=>Math.sign(n)*Math.pow(Math.abs(n),k);
     let previous;
     for(let j=0;j<sections.length;j++){
       const [u,bottom,top,r]=sections[j],blend=Math.min(1,(u+6.1)/2.0),ring=[];
       const count=all?14:38;
       for(let i=0;i<=count;i++){
         const angle=(i*2/count-1)*Math.PI;
         const y=(top+bottom)*.5+signed(Math.cos(angle),.87-.19*blend)*(top-bottom)*.5;
         const z=signed(Math.sin(angle),.94-.34*blend)*r;
         const px=X(u);
         ring.push(project(px,y+spread*1.32,z,(u+6.1)/12*2047,i/count*511,.86+.22*Math.cos(angle-.36-lamp*2)));
         if(!i)continue;
         if(previous)quad(previous[i-1],previous[i],ring[i],ring[i-1],null);
         if(!j||j===sections.length-1)tri(project(px,(top+bottom)/2+spread*1.32,0),ring[i],ring[i-1],j?0x718392:0xbec7ce);
       }
       previous=ring;
     }
     // Closed and open panels ride on a separate plane above the painted shell.
     const dx=[-2.55,-3.13,-2.08,-2.55][id];
     if(!all&&dir===1)slidingDoor(x+dx,.82,0xd3dce2,.36);
   }
   function slidingDoor(x,half,color,width){
     for(const sign of [-1,1]){
       const outside=sign*(half+spread*.96);
       const add=(d,y,offset,length,height,col)=>box(x+d,y+spread*1.32,outside+sign*offset-.008,length,height,.016,col);
       add(-.02,.46,.012,width+.04,1.04,0x273a48);
       add(.015,.48,.022,width-.03,.08,0xfbd178);
       add(.015,1.34,.021,width-.03,.12,0xb2d8e4);
       const v=sign===1?door*(width+.04):0;
       add(v,.48,.039,width,1,color);
       add(v+.05,.985,.055,width-.10,.38,0x233747);
       add(v+.068,1.21,.066,width-.136,.115,0x6a899f);
       add(v+.02,.78,.055,.023,.09,0x8da3ac);
     }
   }
   function bogies(x){
     box(x-3,.14,-.48,6,.23,.96,0x43505f);
     for(const a of [-4.16,4.16]){
       box(x+a-.68,.14,-.59,1.36,.23,1.18,0x212c36);
       if(!all)for(const j of [-.44,.44]){
         cylinder(x+a+j,.215,-.65,1.30,.215,0x29343f,2,12);
         cylinder(x+a+j,.215,-.67,1.34,.115,0x555f66,2,10);
       }
     }
   }
   function coachBody(x,green){
     const body=green?0x245740:0xd3dde1,accent=green?0xf6d660:stock[id][8];
     box(x-5.98,.34,-.79,11.96,1.28,1.58,body);
     box(x-5.94,1.62,-.73,11.88,.13,1.46,green?0x94a6a8:0xbcc7cc);
     box(x-5.92,1.75,-.61,11.84,.06,1.22,green?0xacb7b6:0xc5d2de);
     for(const sign of [-1,1]){
       const z=sign*.80;
       box(x-5.97,.835,z-.01,11.94,.049,.02,accent);
       if(green)box(x-5.97,1.46,z-.01,11.94,.032,.02,accent);
       if(all)box(x-4.85,1.01,z-.01,9.66,.33,.02,0x233749);
       else for(let i=0;i<14;i++){
         const px=x-4.91+i*.71;
         box(px,1,z-.01,.52,.36,.02,0x1f303c);
         box(px+.02,1.18,z+sign*.018-.01,.48,.15,.02,0x53788a);
       }
     }
     if(!all){
       slidingDoor(x-5.39,.795,body,.44);
       slidingDoor(x+5,.795,body,.44);
     }
   }
   function panto(x){
     box(x-.82,1.81,-.43,1.9,.095,.86,0x455869);
     for(const z of [-.25,.25]){
       quad(project(x-.61,1.9,z),project(x-.46,1.9,z),project(x+.48,2.37,z),project(x+.34,2.37,z),0xb7c9d7);
       quad(project(x+.34,2.37,z),project(x+.48,2.37,z),project(x-.29,2.8,z),project(x-.45,2.8,z),0xe0e6e8);
     }
     box(x-.45,2.78,-.57,.12,.06,1.14,0x22303e);
   }
   function steam(){
     box(-5.94,.55,-.73,7.6,.23,1.46,0x293238);
     cylinder(-5.6,1.16,0,5.72,.59,0x303b46);
     cylinder(-5.74,1.16,-.001,.16,.57,0x192733);
     cylinder(-5.82,1.16,-.001,.11,.23,0xc22c28);
     cylinder(-5.83,1.54,0,.12,.086,0xffdd77);
     for(const i of [-4.91,-2.8,-1.32])cylinder(i,1.64,0,i< -4?.64:.36,.2,0x242b33,1);
     cylinder(-4.91,2.26,0,.095,.25,0x18283a,1);
     box(.06,.76,-.744,1.43,1.26,1.488,0x293946);
     box(-.04,2.02,-.835,1.6,.1,1.67,0x49606d);
     box(1.73,.42,-.77,4.2,1.09,1.54,0x263743);
     box(1.97,1.51,-.68,3.65,.16,1.36,0x1b2330);
     for(const z of [-.758,.758]){
       box(.21,1.31,z-.02,.56,.48,.04,0x9ccedd);
       box(1.73,.77,z-.026,4.2,.05,.052,0xc32728);
       box(-5.89,.75,z-.012,7.33,.052,.024,0xf1eedb);
     }
     for(const x of [-4.14,-3.25,-2.36,-1.47,-.58]){
       cylinder(x,.43,-.676,1.352,.435,0x74828b,2);
       cylinder(x,.43,-.69,1.38,.385,0xbb2e2d,2);
       cylinder(x,.43,-.71,1.42,.135,0xc6bdab,2);
     }
     for(const x of [-5.47,.78,2.18,2.87,4.81,5.5])cylinder(x,.29,-.65,1.3,.29,0x485865,2);
     for(const z of [-.74,.74])box(-4.2+Math.cos(shift/.43)*.22,.4+Math.sin(shift/.43)*.22,z-.03,3.72,.07,.06,0xe4d8c8);
   }
   function power(){
     const electric=id===6,length=electric?8.48:10.3,a=-length*.5;
     const color=stock[id][8];
     box(a,.39,-.78,length,1.45,1.56,color);
     box(a+.06,1.84,-.71,length-.12,.135,1.42,0xcdd5d7);
     box(a,.44,-.79,length,.14,1.58,0x303a45);
     box(a-.02,1,-.805,length+.04,.17,1.61,0xffeed8);
     for(const sign of [-1,1]){
       const z=sign*.79;
       box(a-.03,1.21,sign<0?-.68:.04,.055,.45,.64,0x19384a);
       box(a-.064,1.27,sign<0?-.62:.08,.035,.31,.54,0x5e7481);
       box(a-.074,.81,sign*.5-.075,.092,.103,.15,0xfce19c);
       box(a+.16,1.2,z-.02,.71,.48,.04,0x234259);
       box(-a-.87,1.2,z-.02,.71,.48,.04,0x234259);
       for(let i=0;i<5;i++)box(a+1.26+i*.87,1.32,z-.01,.59,.31,.02,0x313e4c);
       for(let i=0;i<6;i++)box(-a-2.21,1.25+i*.063,z-.01,1.01,.048,.02,0x394854);
       for(let i=0;i<(electric?2:3);i++)cylinder(sign*(length/2-1.04-i*.65),.303,-.65,1.3,.303,0x344355,2);
     }
     cylinder(a-.1,1.755,0,.12,.075,0xffefba);
     if(electric){panto(-2.45);panto(2.45);}
     else{box(-.2,1.97,-.39,.66,.14,.78,0x27323d);box(1.65,1.97,-.59,1.72,.1,1.18,0x4d6373);}
     box(length/2,.54,-.2,6.1-length/2,.22,.4,0x384655);

   }
   function interior(){
     const drive=cabin===0,biz=cabin===1;
     const width=1.73,end=drive?1.82:2.68;
     box(-end,-.12,-width,end*2,.14,width*2,0x5c7582);
     box(-end,.02,-.265,end*2,.01,.53,0x385064);
     for(const sign of [-1,1]){
       const z=sign*width;
       box(-end,.02,z-.055,end*2,.16,.11,0xd0d6dc);
       if(sign*cy>0)continue;
       box(-end,.18,z-.055,end*2,.61,.11,0xc0cbd0);
       box(-end,1.72,z-.055,end*2,.37,.11,0xe9eeef);
       box(-end,1.92,z-sign*.17-.19,end*2,.07,.38,0xafbdc8);
       box(-end,.81,z-.025,end*2,.89,.05,0x396281);
       box(-end,1.42,z-.03,end*2,.24,.06,0x89bacc);
       for(let i=0;i<=3;i++)box(-end+i*end*2/3-.065,.79,z-.066,.13,.93,.132,0xe1e5e0);
     }
     if(drive){
       box(end-.1,0,-width,.19,.84,width*2,0x617784);
       box(end,.84,-width,.1,1.25,width*2,0x7999bb);
       box(end-.05,.84,-.04,.1,1.25,.08,0x243e50);
       box(end-.58,.16,-width,.5,.68,width*2,0x415060);
       box(end-.88,.79,-width,.89,.09,width*2,0x8fa7b7);
       for(let j=-2;j<=2;j++){
         const z=j*.59;
         box(end-.48,.88,z-.27,.14,.41,.54,0x1e3248);
         box(end-.49,.93,z-.22,.015,.31,.44,0x184967);
         for(let k=0;k<3;k++)box(end-.5,.98+k*.091,z-.18,.01,.028,.17+.08*k,k===0?0x8ff6c9:0x75bedb);
         for(let k=0;k<4;k++)box(end-.72,.88,z-.2+k*.102,.065,.03,.065,[0xe6c975,0x525d68,0x65ecad,0xf37063][k]);
       }
       for(const z of [-1.34,1.34]){
         cylinder(.99,.87,z,.23,.026,0xb3cedf,1);
         cylinder(.99,1.08,z-.097,.19,.046,0x1e2f3e,2);
       }
       seat(.32,.04,.72,0x27394b);
       return;
     }
     const zs=biz?[-1.17,.52,1.29]:cabin===2?[-1.25,-.61,.61,1.25]:[-1.43,-.9,-.37,.72,1.25];
     const w=biz?.7:cabin===2?.6:.482;
     for(const x of biz?[-1.6,.68]:cabin===2?[-1.95,-.29,1.37]:[-2.09,-.82,.45,1.72]){
       for(const z of zs)seat(x,z,w,[0,0x99433c,0xb39a70,0x2a6394][cabin]);
     }
   }
   function seat(x,z,w,color){
     const biz=cabin===1,a=z-w*.5;
     box(x-.22,.025,z-.123,.34,.31,.246,0x405367);
     box(x-.38,.33,a,.67,.17,w,color);
     box(x-.39,.5,a,.15,.51,w,color);
     box(x-.44,1,a,.17,.22,w,color);
     box(x-.47,1.125,a+.048,.235,.149,w-.096,cabin?0xf0eee5:0x293749);
     for(const sz of [a,a+w-.06]){
       box(x-.3,.46,sz,.58,.16,.06,0x526475);
       box(x-.31,.62,sz,.6,.051,.06,0xe3e1d9);
     }
     if(biz){
       box(x-.48,.16,a,.081,1.12,w,0xe3d8c3);
       box(x+.31,.23,a+.02,.43,.12,w-.04,color);
       for(const sz of [a-.017,a+w-.028])box(x-.44,.03,sz,.91,.66,.045,0xe3d8c3);
     }
   }
 }
}


