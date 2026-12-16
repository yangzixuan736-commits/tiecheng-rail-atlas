// Train gallery. All geometry and cabin cutaways are procedural illustrations.
// Technical dimensions refer to a representative type, not the rendered mesh.
function museumLaunch(){
 return '<button class="m8Launch" onclick="openMuseum08()"><span><small>TRAIN STUDIO　/　360°</small><b>进入列车博物馆</b><em>整列旋转 · 车厢漫游 · 双车对比</em></span><svg viewBox="0 0 92 72" fill="none" aria-hidden="true"><path d="M8 49 53 65 87 43M8 42 53 58 87 36" stroke="#48e5ff"/><path d="M12 39Q16 8 51 11L84 21V44L54 53 14 42Z" fill="#133b5f" stroke="#5aeaff"/><path d="m14 34 39 11 31-9M23 21 54 30v11L17 30Z" stroke="#f4faff"/><path d="m54 30 30-7v9l-30 8Z" fill="#52d9fc"/></svg></button>';
}
function openMuseum08(initial,preview){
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
 const d=preview?null:railDialog('museum08');
 if(d)d.setAttribute('aria-label','列车博物馆');
 let left=Math.max(0,stock.findIndex(a=>a[0]===initial)),right=left===1?0:1,mode='car',yaw=-.91,pitch=.2,zoom=1;
 let running='',frame=0,elapsed=0,last=0,paused=false,door=0,shift=0,closed=false;
 const textures=preview?.cache||new Map(),buffers=new WeakMap(),profile=preview?.profile;
 const eco=()=>document.body.classList.contains('eco11');
 let spread=0,lamp=0,part='shell';
 const parts={
   shell:['车头','拖动滑杆查看车壳、车门和转向架，部件间距为教学示意。'],
   under:['转向架','车轮、轴箱、悬挂与构架。拖动部件分离滑杆可抬起车身。'],
   joint:['连接处','两车之间的贯通道设有柔性折棚，车钩位于其下方。'],
   roof:['受电弓','升弓示意。上方的滑板与接触线滑动接触，电力从车顶引入。']
 };
 const texture=i=>{
   if(i>3)return;
   if(!textures.has(i)){
     const key=i===3?'CR400AF':stock[i][0];
     const data=typeof fleetSkin15==='function'?fleetSkin15(i,profile):trainSkin(key);
     if(i===3&&typeof fleetSkin15!=='function')for(let n=0;n<data.length;n+=4)if(data[n]>data[n+1]*1.5){data[n+2]=data[n]+24;data[n]=32;data[n+1]=117;}
     if(textures.size>=(eco()?1:2))textures.delete(textures.keys().next().value);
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
    <button class="m8Cab12" data-act="fleet"><span>动车组图鉴 · 动态展台</span><strong>选车 ›</strong></button>
    <div class="m8New"><button data-act="hall">博物馆导览</button><button data-act="walk">车厢漫游</button><button data-act="size">同比例对比</button></div>
    <div class="m8Tabs">${['车头','整列','车内','对比'].map((x,i)=>'<button data-act="'+scenes[i]+'" aria-pressed="'+(mode===scenes[i])+'">'+x+'</button>').join('')}</div>
    ${inside?'<div class="m8Seats">'+coach.map((x,i)=>'<button data-cabin="'+i+'" aria-pressed="'+(cabin===i)+'">'+x+'</button>').join('')+'</div>':'<div class="m8Choice">'+selector('left',left,-1)+(duo?selector('right',right,left):'')+'</div>'}
    <div class="m8Columns ${duo?'m8Pair':''}">${stage(left,'left')}${duo?stage(right,'right'):''}</div>
    <div class="m8Control"><small>${duo?'同步旋转':inside?'拖动查看剖面':'拖动旋转 360°'}</small><button data-act="front">${inside?'俯视':'正面'}</button><button data-act="home">复位</button><button data-act="out" aria-label="缩小">−</button><button data-act="in" aria-label="放大">＋</button></div>
    ${inside||duo?'':`<div class="m8Motion"><button data-act="motion">运行与进站</button><button data-act="door">开关门</button><button data-act="stop">复位</button></div><div class="m8Status" aria-live="polite">动画演示 · 非实时运行</div>`}
    ${inside?'<div class="m8Info"><b>'+coach[cabin]+' · 结构示意</b><p>'+['前窗下方布置操纵台与仪表，侧面为观察窗。','独立座椅间留出较大间距，部分车型提供可调腿托。','过道两侧各两席，靠窗席位通常为 A、F。','常见动车组座椅为 A、B、C 与 D、F，过道位于 C 与 D 之间。'][cabin]+'</p></div>':'<div class="m8Columns '+(duo?'m8Pair':'')+'">'+data(left)+(duo?data(right):'')+'</div>'}
    <button class="m8Cab12" data-act="cab"><span>沉浸驾驶室 · 京沪印象</span><strong>上车 ›</strong></button>
    <p class="m8Fine">外形、比例、车内布局和动画均为教学示意。内饰展示动车组常见结构，老式机车与客车的组合仅演示牵引关系。参数按代表型号列出，实际车型可能有差异。</p></div>`;
   if(mode==='car'&&left<4&&!running){
     const controls=document.createElement('div');
     controls.className='grid08 m8Part11';
     const separate=part==='shell'||part==='under';
     controls.innerHTML=`<div class="m8Details">${Object.keys(parts).map(n=>'<button data-detail="'+n+'" aria-pressed="'+(n===part)+'">'+parts[n][0]+'</button>').join('')}</div>
       ${separate?'<label>部件分离<input type="range" min="0" max="100" value="'+spread*100+'" aria-label="分离车体、车门和转向架"></label>':''}
       <label class="${separate?'':'m8Solo'}">灯光方向<input type="range" min="-100" max="100" value="${lamp*100}" aria-label="灯光方向"></label><small>${parts[part][1]}</small>`;
     d.querySelector('.m8Control').after(controls);
     controls.oninput=()=>{const inputs=controls.querySelectorAll('input');if(separate)spread=inputs[0].valueAsNumber/100;lamp=inputs[inputs.length-1].valueAsNumber/100;requestDraw();};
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
   running='';paused=false;elapsed=last=shift=door=spread=lamp=0;zoom=1;part='shell';
   yaw=mode==='inside'?(cabin?-.58:-1.25):mode==='all'?-.25:mode==='compare'?-1.03:-.91;
   pitch=mode==='inside'?.46:mode==='all'?.16:.2;
 }
 if(preview){
   mode=preview.all?'all':'car';yaw=preview.yaw??-.94;pitch=preview.pitch??.18;
   zoom=preview.zoom||1;lamp=preview.lamp||0;
   part=preview.part||'shell';shift=preview.shift||0;door=preview.door||0;spread=preview.spread||0;
   paint(preview.canvas,left);return true;
 }
 d.onchange=e=>{
   if(e.target.dataset.side==='left')left=+e.target.value;else right=+e.target.value;
   if(left===right)right=left===0?1:0;
   reset();ui();
 };
 d.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const act=b.dataset.act;
   if(['hall','walk','size'].includes(act)){
     if(running){paused=true;last=0;d.querySelector('[data-act="'+running+'"]').textContent='继续';}
     if(act==='hall')openMuseum13();
     if(act==='walk')openInterior13(cabin?cabin-1:0);
     if(act==='size')museum13.compare(left);
     return;
   }
   if(act==='cab'||act==='fleet'){
     if(running){paused=true;last=0;d.querySelector('[data-act="'+running+'"]').textContent='继续';}
     if(act==='fleet')openFleet15(left<4?stock[left][0]:'CR400AF');else openCab12();return;
   }
   if(parts[b.dataset.detail]){
     reset();part=b.dataset.detail;
     if(part==='under'){yaw=-.34;pitch=.081;spread=.57;}
     if(part==='joint'){yaw=.4;pitch=.24;}
     if(part==='roof'){yaw=-.4;pitch=.27;}
     ui();return;
   }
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
 function onVisibility(){if(document.hidden){last=0;cancelAnimationFrame(frame);frame=0;}else requestDraw();}
 function dispose(){closed=true;cancelAnimationFrame(frame);textures.clear();window.removeEventListener('resize',requestDraw);document.removeEventListener('visibilitychange',onVisibility);}
 document.addEventListener('visibilitychange',onVisibility);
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
   const cw=canvas.clientWidth||canvas.width,ch=canvas.clientHeight||canvas.height;
   if(!cw||!ch)return;
   const factor=preview?.factor??Math.min(Math.max(1.6,devicePixelRatio||1),running?1.05:1.8,940/cw,document.body.classList.contains('eco11')?1:2);
   const w=Math.round(cw*factor),h=Math.round(ch*factor);
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
   const ctx=canvas.getContext('2d'),pool=preview?.buffers||buffers;
   let buf=pool.get(canvas);
   if(!buf||buf.img.width!==w||buf.img.height!==h){
     buf={img:ctx.createImageData(w,h),zbuf:new Float32Array(w*h)};pool.set(canvas,buf);
   }else{buf.img.data.fill(0);buf.zbuf.fill(0);}
   const {img,zbuf}=buf,rgba=img.data;
   const inside=mode==='inside',all=mode==='all',duo=mode==='compare',modern=id<4;
   const cars=modern?(profile?.cars||8):5;
   const env=preview?.environment||0,sun=env===1||env===4,night=env===2||env===3,fast=!!(running||preview?.fast||eco());
   const skin=inside?null:texture(id);
   const pearl18=preview?.coat18==='pearl',soft18=preview?.coat18==='matt',cabin18=preview?.coat18==='lit'&&modern;
   // Match the UV start and pitch of the window panes in fleetSkin15.
   const firstWindow18=cabin18?[-3.55,-4.13,-3.08,-3.55][id]+1.598:0;
   const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
   const nearDoor=running==='door'||preview?.part==='door';
   const under=part==='under',roof=part==='roof',joint=part==='joint';
   const doors=[-2.55,-3.13,-2.08,-2.55];
   const center=preview?.center??(preview?.single?(id===4?-.01:-.1):under?-3.97:roof?24.4:joint?6.08:inside?0:all?(cars-1)*6.1:nearDoor?(modern?doors[id]+.29:id===7?-5:7):modern?-3.5:id===4?.2:0);
   const length=preview?.length??(under?2.65:roof?2.9:joint?2.88:inside?6:all?cars*12.2:nearDoor?4:modern?6.8:13);
   const height=under?1.27:roof?1.82:joint?2.38:inside?3.7:all?3:nearDoor?2.3:modern?2.4+spread*2:3.1;
   const depth=preview?.ortho?1e5:all?cars*28:inside?14:modern?Math.max(13,length*1.5):23;
   const scale=preview?.scale||zoom*Math.min(w*.9/(length*Math.abs(cy)+(inside?3.6:2.25)*Math.abs(sy)),h*.77/(height+Math.abs(sy*sp)*length*.72));
   const focus=under?.55:roof?2.08:inside?1.2:modern?.98+spread*.66:1.05;
   const keyLight=lamp*.085;
   // x spans 97.6 model units for the full eight-car set. One scene unit
   // represents two metres. Scale each axis against the stated envelope.
   const [metres,widthMM,highMM,pitchMM,baseMM,axleMM,wheelMM]=profile?.metric||[];
   const end=modern?Number(metres||stock[id][4]):0,space=(pitchMM||(id===2?25000:25650))/1000;
   const fx=inside?1:modern?end/(24.4*cars):[29.2/23.72,21.1/20.6,17.516/16.96,25.5/23.92][id-4];
   const fy=!inside&&modern?(highMM/1000||(id===2?3.7:4.05))/(2*[1.81,1.82,1.78,1.81][id]):1;
   const fz=!inside&&modern?(widthMM/1000||(id===2?3.38:3.36))/3.28:1;
   const middle=space/24.4,outer=(end-(cars-2)*space)/48.8;
   // Distances are measured to the middle of each inter-car gap.
   function scaled(v){
     if(!modern||inside||!pitchMM||outer<.72||outer>1.55)return v*fx;
     const tail=(cars-1)*12.2-6.1;
     if(v<=6.1)return v*outer;
     return outer*6.1+(Math.min(tail,v)-6.1)*middle+Math.max(0,v-tail)*outer;
   }
   const target=scaled(center);
   const gauge=modern?.37625/fz:.6;
   function project(x,y,z,u=0,v=0,light=1){
     if(preview?.mesh17)return [2*scaled(x),2*y*fy,2*z*fz,u/2047,v/511];
     x=scaled(x)-target;y=(y-focus)*fy;z*=fz;
     const k=x*sy+z*cy;
     const f=depth/(depth-k*cp-y*sp);
     return [w*.5+(x*cy-z*sy)*f*scale,h*.54-(y*cp-k*sp)*f*scale,f,u,v,light];
   }
   function tri(a,b,c,col,light=1){
     if(preview?.mesh17){preview.mesh17.add(a,b,c,col,light);return;}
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
           const wa=sa*a[2]/z,wb=sb*b[2]/z,wc=1-wa-wb;
           const u=Math.max(0,Math.min(2047,a[3]*wa+b[3]*wb+c[3]*wc))|0,v=Math.max(0,Math.min(511,a[4]*wa+b[4]*wb+c[4]*wc))|0;
           const t=4*(2048*v+u),lit=a[5]*wa+b[5]*wb+c[5]*wc;
           const glass=skin[t+3]===254;
           const gloss=glass||pearl18?Math.max(0,1-Math.abs((y+x*.22)/h-.6-lamp*.26)*(pearl18?10:6))*(soft18?.18:pearl18?1.52:1):0;
           const paneX=cabin18&&glass?(12*u/2047-6.1-firstWindow18)%.581:-1;
           const shine=(night&&skin[t+3]===253)||(paneX>.024&&paneX<.446&&u<1965&&Math.abs(v-256)>95&&Math.abs(v-256)<125);
           const l=(soft18?.6*lit+.26:lit)*(night?.76:sun?.97:1);
           rgba[j]=shine?255:skin[t]*l+(sun?18:0)+gloss*(sun?110:44);
           rgba[j+1]=shine?218:skin[t+1]*l+(night?6:0)+gloss*69;
           rgba[j+2]=shine?155:skin[t+2]*l+(night?19:sun?-8:1)+gloss*(sun?56:89);
         }else{
           const lit=light*(night?.79:1);
           rgba[j]=(col>>16)*lit+(sun?14:0);rgba[j+1]=((col>>8)&255)*lit+(night?7:0);rgba[j+2]=(col&255)*lit+(night?16:sun?-6:0);
         }
         rgba[j+3]=255;
       }
     }
   }
   function quad(a,b,c,d,col,f=1){const level=col===null?f:f+keyLight;tri(a,b,c,col,level);tri(a,c,d,col,level);}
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
   if(preview?.mesh17){preview.mesh17.skin=skin;return;}
   // Project the visible fragments back through the plane of the dark floor.
   if((!preview||preview.reflect)&&!inside&&!all&&!fast&&pitch>.04){
     for(let n=0;n<w*h;n++){
       const f=zbuf[n];if(!f)continue;
       const dz=depth*(1-1/f),dy=(h*.54-((n/w)|0))/(f*scale),elevation=dy*cp+dz*sp+(focus+.18)*fy;
       if(elevation<=.1)continue;
       const df=depth/(depth-dz+2*elevation*sp);
       const xx=Math.round(w*.5+(n%w-w*.5)*df/f),yy=Math.round(h*.54-(dy-2*elevation*cp)*df*scale);
       const ix=4*(xx+yy*w);
       if(xx<0||xx>=w||yy>=h||yy<0||rgba[ix+3]>90)continue;
       rgba[ix]=rgba[n*4];rgba[ix+1]=rgba[n*4+1];rgba[ix+2]=rgba[n*4+2];
       rgba[ix+3]=60/(1+elevation*1.7);
     }
   }
   if(!preview)canvas.parentNode.style.setProperty('--key-pos',50+lamp*42+'%');
   ctx.putImageData(img,0,0);

   function train(){
     const origin=all?-10:Math.floor(center)-20,end=all?cars*12.2:Math.floor(center)+35;
     // Keep rail segments short so sections behind the camera can be culled.
     for(let x=origin;x<end&&!preview?.floating;x+=5){
       for(const z of [-gauge,gauge]){
         box(x,-.05,z-.018,5,.055,.036,0xb3c2cf);
         if(!fast&&!all)box(x,-.064,z-.039,5,.014,.078,0x667884);
       }
       box(x,-.18,-.91,5,.05,1.82,0x283f55);
       const num=all?3:fast?8:16;
       for(let i=0;i<num;i++){
         const u=x+i*5/num+shift%(5/num);
         box(u,-.13,-.64,.13,.08,1.28,0x546775);
         if(under&&!fast&&Math.abs(u-center)<2.35)for(const sign of [-1,1]){
           box(u,-.052,sign*gauge-.087,.13,.009,.174,0x83939f);
           for(const side of [-1,1])cylinder(u+.068,-.049,sign*gauge+side*.062,.029,.013,0xba9478,1,6);
         }
       }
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
       if(preview?.single&&j>0)break;
       if(!all&&preview?.center==null&&j>=3)break;
       const x=j*12.2;
       if(!all&&preview?.center!=null&&Math.abs(x-center)>length*1.25+11)continue;
       if(roof&&j<2)continue;
       if(under&&j>0)break;
       if(j>0){
         box(x-6.45,.48,-.57,.7,1.16,1.14,0x233445);
         if(!all){
           const start=x-6.31;
           box(start,.36,-.19,.35,.12,.38,0x22303d);
           box(start+.10,.34,-.23,.16,.15,.46,0x465461);
           for(let i=0;i<8;i++){
             const k=start+.042*i,r=.6+.07*Math.sin((i+1)*Math.PI/9);
             box(k,.51,-r,.027,1.16,2*r,0x46525f);
             box(k,.515,-r-.005,.013,1.14,.012,0x84929e);
           }
           for(let sign of [-1,1]){
             box(start,.44,sign*.53,.34,.043,.04,0x151c29);
             if(joint&&!fast)for(const u of [start-.012,start+.337]){
               box(u,.49,sign*.687-.007,.03,1.2,.014,0x8295a3);
               for(let j=0;j<8;j++)cylinder(u+.015,.54+j*.153,sign*.7-.009,.018,.008,0xc3d7df,2,6);
             }
           }
         }
       }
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
     const type=id===3?'CR400AF':stock[id][0];
     const detail=!all&&!fast&&part==='shell'&&window.fineSections12?.[type];
     const sections=profile?.sections||detail||exhibitTypes[type].sections;
     const X=v=>x+dir*v;
     const signed=(n,k)=>Math.sign(n)*Math.pow(Math.abs(n),k);
     let previous;
     for(let j=0;j<sections.length;j++){
       const [u,bottom,top,r]=sections[j],blend=Math.min(1,(u+6.1)/2.0),ring=[];
       const count=all?16:fast?32:preview?.hd17?96:detail?68:48;
       for(let i=0;i<=count;i++){
         const angle=(i*2/count-1)*Math.PI;
         const y=(top+bottom)*.5+signed(Math.cos(angle),.87-.19*blend)*(top-bottom)*.5;
         const z=signed(Math.sin(angle),.94-.34*blend)*r;
         const px=X(u);
         const highlight=Math.pow(Math.max(0,Math.cos(angle-.68-lamp*1.2)),47);
         const edge=Math.pow(Math.max(0,Math.cos(angle+1.22+lamp*.56)),87);
         ring.push(project(px,y+spread*1.32,z,(u+6.1)/12*2047,i/count*511,.818+.204*Math.cos(angle-.36-lamp*2)+highlight*.22+edge*.19));
         if(!i)continue;
         if(previous)quad(previous[i-1],previous[i],ring[i],ring[i-1],null);
         if(!j||j===sections.length-1)tri(project(px,(top+bottom)/2+spread*1.32,0),ring[i],ring[i-1],j?0x718392:0xbec7ce);
       }
       previous=ring;
     }
     // Closed and open panels ride on a separate plane above the painted shell.
     if(!all)slidingDoor(X(doors[id])-(dir<0?.36:0),.82,0xd3dce2,.36);
   }
   function slidingDoor(x,half,color,width){
     for(const sign of [-1,1]){
       const outside=sign*(half+spread*.96);
       const add=(d,y,offset,length,height,col)=>box(x+d,y+spread*1.32,outside+sign*offset-.008,length,height,.016,col);
       add(-.02,.46,.012,width+.04,1.04,0x273a48);
       add(.015,.48,.022,width-.03,.08,0xfbd178);
       add(.015,1.34,.021,width-.03,.12,0xb2d8e4);
       const v=sign===(cy>=0?1:-1)?door*(width+.04):0;
       add(v,.48,.039,width,1,color);
       add(v+.05,.985,.055,width-.10,.38,0x233747);
       add(v+.068,1.21,.066,width-.136,.115,0x6a899f);
       add(v+.02,.78,.055,.023,.09,0x384456);
       add(v+.023,.789,.067,.014,.068,0xd4dbde);
       add(v+.015,.49,.055,width-.03,.017,0x6f8593);
       add(v+.032,1.41,.055,.035,.014,0xff9d59);
       add(v+.045,1.26,.073,.012,.081,0xa8c4de);
       if(nearDoor&&!fast){
         add(.007,.48,.014,.018,1.023,0x7a8a99);
         add(.042,.562,.026,.018,.668,0xeaba45);
         add(.042,.563,.026,.018,.029,0x9c711f);
         for(let i=0;i<5;i++)add(.024,.498+i*.012,.028,width-.048,.004,0x7e6b51);
         add(v+.068,1.024,.072,.015,.25,0x485969);
         for(const a of [v+.006,v+width-.011])add(a,.506,.059,.006,.96,0x70818c);
         add(-.07,.423,.015,width+.14,.025,0x283543);
         for(let m=0;m<3;m++)add(-.062,.416-m*.015,.045+.019*m,width+.12,.012,0x8b9aaa);
         add(width+.048,.87,.02,.048,.08,0x293741);
         add(width+.059,.899,.035,.024,.025,door>.4?0xff6c4d:0x43edb2);
         add(v+.042,1.369,.062,width-.084,.017,0xf1f6f9);
         add(v+.045,.866,.058,width-.09,.022,profile?.accent||stock[id][8]);
       }
     }
   }
   function bogies(x){
     const span=modern?(baseMM||(id===2?17500:17800))/4000/(pitchMM?(x===0||x===(cars-1)*12.2?outer:middle):fx):4.16;
     const axle=modern?(axleMM||2500)/4000/(pitchMM?(x===0||x===(cars-1)*12.2?outer:middle):fx):.45;
     const radius=modern?(wheelMM||(id===2?860:920))/4000/fy:.215;
     const wz=gauge/.596;
     box(x-3,.14,-.52,6,.23,1.04,0x43505f);
     if(modern&&!all&&!fast){
       for(let k=0;k<5;k++){
         const off=x-2.93+k*1.18;
         box(off,.12,-.56,1.15,.27,1.12,k%2?0x657384:0x5c6778);
         for(const a of [-1,1]){
           box(off+.062,.154,a*.563-.006,1.04,.181,.012,0x374451);
           if(k%2===0)for(let j=0;j<6;j++)box(off+.08,.161+j*.027,a*.574-.006,.992,.013,.012,0x748598);
           else box(off+.077,.164,a*.573-.006,1.01,.16,.012,0x788595);
         }
       }
     }
     for(const a of [-span,span]){
       const base=x+a;
       if(!under||a>0)box(base-.68,.16,-.305,1.36,.20,.61,0x212c36);
       if(under&&a>0)continue;
       const N=fast?10:preview?.hd17?40:under?30:16;
       for(const j of [-axle,axle]){
         const q=base+j;
         if(!all)cylinder(q,radius,-.706*wz,1.412*wz,.041,0x5d6d80,2,N);
         for(const side of [-1,1]){
           const disk=(z,len,r,col,b=N)=>cylinder(q,radius,(z*side-len*.5)*wz,len*wz,r*radius/.215,col,2,b);
           if(all){disk(.596,.11,.215,0x333b4a,7);continue;}
           disk(.596,.118,.215,0x919ea8);
           disk(.531,.021,.232,0x596374);
           disk(.623,.07,.186,0x273341);
           disk(.65,.035,.113,0x586477);
           disk(.694,.053,.078,0x152032);
           if(!under)continue;
           disk(.369,.056,.141,0x9da9ab);
           disk(.369,.06,.123,0x536272);
           disk(.418,.08,.055,0x414757);
           disk(.736,.035,.062,0x8a9cab);
           for(let m=0;m<6;m++){
             const theta=m*Math.PI/3+shift/radius;
             cylinder(q+.039*Math.cos(theta),radius+.039*Math.sin(theta),side*.76*wz-.01,.020,.009,0x252c39,2,7);
             cylinder(q+.145*Math.cos(theta),radius+.145*Math.sin(theta),side*.661*wz-.004,.008,.012,0x131e2b,2,7);
           }
           const z=side*.669*wz;
           if(!fast){
             disk(.724,.024,.088,0x465667);
             disk(.76,.013,.034,0x455465);
             for(let m=0;m<12;m++){
               const theta=m*Math.PI/6,off=side*.402*wz;
               cylinder(q+.123*Math.cos(theta),radius+.123*Math.sin(theta),off-.006,.012,.006,0x253546,2,6);
             }
             for(const side2 of [-1,1]){
               const u=q+side2*.058;
               cylinder(u,.299,z,.173,.009,0xb4c3c9,1,9);
               cylinder(u,.469,z,.021,.015,0x536472,1,6);
             }
           }
           for(let m=0;m<5;m++)cylinder(q,.328+m*.021,z,.013,.062,0x768c9b,1,12);
           box(q-.072,.305,z-.07,.144,.024,.14,0x303c47);
           box(q-.072,.436,z-.07,.144,.034,.14,0x536170);
         }
       }
       if(under)for(const side of [-1,1]){
         const z=.654*side*wz;
         box(base-axle-.15,.465,z-.05,2*axle+.30,.069,.10,0x36414d);
         box(base-axle-.16,.5,z-.051,2*axle+.32,.013,.102,0x778da0);
         box(base-.275,.233,z-.05,.55,.098,.10,0x394857);
         for(const l of [-1,1]){
           const a=base+l*.217,b=base+l*.328;
           for(const out of [-1,1]){
             const d=z+out*.052;
             quad(project(a,.235,d),project(b,.465,d),project(b-l*.08,.475,d),project(a-l*.089,.326,d),0x445161);
           }
         }
         box(base-.095,.278,z-.06,.19,.192,.12,0x596e82);
         for(let r=0;r<3;r++)cylinder(base,.535+r*.035,side*.47*wz,.038,.148,r===1?0x252e38:0x414954,1,16);
         box(base-.26,.645,-.64,.52,.047,1.28,0x566a7f);
         for(const j of [-.187,-.103,.103,.187])cylinder(base+j,.284,side*.709*wz-.01,.02,.019,0xb3c5d8,2,8);
         if(!fast){
           cylinder(base-.34,.568,z,.68,.019,0xabb5bf,0,10);
           cylinder(base-.32,.568,z,.34,.04,0xc78355,0,14);
           for(const end of [-1,1]){
             box(base+end*.34-.035,.528,z-.026,.07,.095,.052,0x38455a);
             cylinder(base+end*.34,.568,z-.038,.076,.019,0xd1d8dd,2,8);
           }
         }
       }
     }
   }
   function coachBody(x,green){
     const body=green?0x245740:0xdbe1e7,accent=green?0xf6d660:profile?.accent||stock[id][8];
     if(!green&&!all){
       // Rounded cross-section, continuous belt, roof trim and air-conditioning grilles.
       const section=[[0,1.807],[.53,1.795],[.664,1.756],[.733,1.68],[.785,1.55],[.809,1.391],[.809,.64],[.787,.497],[.713,.363],[.57,.312],[0,.312]];
       for(const s of [-1,1])for(let j=1;j<section.length;j++){
         const [az,ay]=section[j-1],[bz,by]=section[j];
         quad(project(x-5.96,ay,s*az),project(x+5.96,ay,s*az),project(x+5.96,by,s*bz),project(x-5.96,by,s*bz),body,[0,1.05,1.09,1.13,1.04,.95,.96,.79,.7,.62,.54][j]);
       }
       for(const sign of [-1,1]){
         box(x+sign*5.947-.009,.448,-.72,.018,1.227,1.44,0x909da9);
         box(x-5.93,1.624,sign*.775-.006,11.86,.021,.012,0xecf3fa);
         box(x-5.95,.51,sign*.798-.006,11.90,.027,.012,0x89939c);
         const r=x+sign*3.79;
         box(r-.92,1.79,-.45,1.84,.055,.90,0xaab9c8);
         if(!fast)for(let j=0;j<17;j++)box(r-.81+j*.1,1.845,-.39,.06,.011,.78,0x778798);
       }
     }else{
       box(x-5.98,.34,-.79,11.96,1.28,1.58,body);
       box(x-5.94,1.62,-.73,11.88,.13,1.46,green?0x94a6a8:0xbcc7cc);
       box(x-5.92,1.75,-.61,11.84,.06,1.22,green?0xacb7b6:0xc5d2de);
     }
     for(const sign of [-1,1]){
       const z=sign*(green||all?.80:.824);
       box(x-5.97,green?.835:.805,z-.01,11.94,.063,.02,accent);
       if(green)box(x-5.97,1.46,z-.01,11.94,.032,.02,accent);
       if(all){
         box(x-4.85,1.01,z-.01,9.66,.33,.02,night?0xe3b380:0x233749);
         for(let i=1;i<14;i++)box(x-4.85+i*.69,1.01,z-.02,.081,.33,.04,body);
         for(const offset of [-5.4,5.01]){
           box(x+offset,.46,z-.012,.42,1.04,.024,0xbfc9d1);
           box(x+offset+.086,1.01,z-.024,.247,.328,.048,0x354659);
         }
       }
       else for(let i=0;i<14;i++){
         const px=x-4.91+i*.71;
         box(px,1,z-.01,.52,.36,.02,0x1f303c);
         box(px+.02,1.18,z+sign*.018-.01,.48,.15,.02,night?0xffd29a:sun?0xb3988a:0x53788a);
         if(!green&&!fast){
           box(px+.026,1.03,z+sign*.016-.008,.46,.14,.016,night?0xa97e57:0x364857);
           box(px+.04,1.153,z+sign*.03-.005,.43,.012,.01,night?0xffce76:0x99bfd4);
           box(px+.129,1.01,z+sign*.032-.005,.044,.157,.01,0x253449);
         }
         box(px+.04,1.29,z+sign*.031-.005,.44,.023,.01,0x8daec0);
         box(px,1.37,z-.01,.52,.015,.02,0x7e929d);
       }
     }
     if(!all){
       slidingDoor(x-5.39,green?.795:.818,body,.44);
       slidingDoor(x+5,green?.795:.818,body,.44);
     }
   }
   function panto(x){
     box(x-.82,1.81,-.43,1.9,.095,.86,0x455869);
     if(!all){
       for(const a of [-.71,.78])for(const side of [-1,1]){
         const z=side*.309;
         cylinder(x+a,1.9,z,.152,.032,0x535b6c,1,10);
         for(let j=0;j<4;j++)cylinder(x+a,1.918+j*.03,z,.013,.052,0x83544f,1,16);
       }
       box(x-.82,2.045,-.38,1.72,.041,.76,0x27374b);
       if(roof&&!fast){
         for(const a of [-.56,.41]){
           const y=a<0?2.08:2.42;
           cylinder(x+a,y,-.33,.66,.024,0x9baec1,2,14);
           for(const s of [-1,1]){
             cylinder(x+a,y,s*.335-.012,.024,.038,0x394451,2,12);
             cylinder(x+a,y,s*.353-.01,.02,.019,0xdfad65,2,6);
           }
         }
         for(const s of [-1,1]){
           box(x-.49,2.76,s*.42-.015,.295,.051,.03,0x8e9dab);
           for(const u of [-.46,-.20])cylinder(x+u,2.764,s*.42,.025,.013,0x5a6979,1,8);
         }
         cylinder(x-1.12,1.84,.26,.16,.024,0xb8976b,1,10);
         for(let m=0;m<5;m++)cylinder(x-1.12,1.85+m*.029,.26,.015,.055,0x8b5346,1,12);
         cylinder(x-1.12,1.99,.26,.32,.012,0xb97d35,0,12);
       }
       for(let i=0;i<9;i++)box(x+1.44+i*.096,1.811,-.49,.043,.012,.98,0x737f8b);
       box(x-2.2,1.81,-.45,.79,.11,.90,0x7f93a3);
       for(let i=0;i<8;i++)box(x-2.19+i*.092,1.92,-.44,.039,.016,.88,0x355166);
     }
     for(const z of [-.25,.25]){
       const beam=(a,y,b,w,r,c)=>{
         const len=Math.hypot(b-a,w-y),ux=(w-y)*r/len,uy=(a-b)*r/len;
         const ring=(p,v)=>[project(x+p+ux,v+uy,z-r),project(x+p+ux,v+uy,z+r),project(x+p-ux,v-uy,z+r),project(x+p-ux,v-uy,z-r)];
         const A=ring(a,y),B=ring(b,w);
         for(let j=0;j<4;j++)quad(A[j],A[(j+1)%4],B[(j+1)%4],B[j],c,.7+.135*j);
       };
       beam(-.56,2.08,.41,2.42,.034,0xb85335);
       beam(.41,2.42,-.36,2.8,.023,0xe89a65);
       beam(.34,2.38,-.45,2.746,.014,0x525c6e);
       beam(-.23,2.075,.15,2.34,.019,0x7e8f9f);
       if(!all){
         for(const [a,y] of [[-.56,2.08],[.41,2.42],[-.36,2.8]])cylinder(x+a,y,z-.057,.114,.054,0x536478,2,12);
         box(x-.55,2.79,z-.032,.38,.027,.064,0xb4bec8);
       }
     }
     for(const a of [-.484,-.222]){
       box(x+a,2.80,-.54,.046,.046,1.08,0x273749);
       if(!all)box(x+a+.005,2.846,-.54,.036,.009,1.08,0x919da4);
       for(const sign of [-1,1])quad(project(x+a,2.84,sign*.54),project(x+a,2.80,sign*.54),project(x+a,2.727,sign*.648),project(x+a,2.755,sign*.648),0x40596e);
     }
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
     if(!preview?.single)box(length/2,.54,-.2,6.1-length/2,.22,.4,0x384655);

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


