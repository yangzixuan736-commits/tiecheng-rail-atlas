// Original teaching scene. Coordinates are in metres. The path, events and
// dashboard are fictional, never derived from operational train telemetry.
function openCab12(){
 const d=railDialog('cab12');
 d.setAttribute('aria-label','沉浸驾驶室');
 const chapters=[
  [0,'郊野','从田野出发，观察邻线和远方的接触网支柱。'],
  [1920,'跨江','钢桁梁把荷载分散给桥墩，侧面相连的三角形提供了刚度。'],
  [4320,'山地','列车沿缓弯穿过山前。高速铁路通常采用较大的曲线半径。'],
  [6000,'隧道','两侧的检修通道和拱形衬砌随线路延伸。'],
  [7200,'城区','高架铁路从城市中穿过，桥下可以留出地面通行空间。'],
  [10320,'进站','邻线和站台逐渐靠近，注意观察雨棚和站台边缘的黄色标线。']
 ];
 const stations=['田野','江桥','山地','隧道','城区','进站'];
 const E=10800, A=.73, v=70, ramp=v*v/(2*A), duration=E/v+v/A;
 const at=t=>t<=v/A?A*t*t*.5:t>=duration-v/A?E-A*(duration-t)**2*.5:v*t-ramp;
 const seek=x=>x<=ramp?Math.sqrt(2*x/A):x>=E-ramp?duration-Math.sqrt(2*(E-x)/A):(x+ramp)/v;
 const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
 const rank=x=>chapters.reduce((n,it,i)=>x>=it[0]?i:n,0);
 const eco=document.body.classList.contains('eco11');
 d.innerHTML=`<div class="cbPage">
   <div class="cbHead"><div><small>TRAIN CAB　 /　01</small><h2>驾驶室 · 京沪印象</h2></div><button data-key="close" aria-label="关闭驾驶室">关闭</button></div>
   <div class="cbGlass">
    <canvas role="img" aria-label="模拟列车驾驶室前窗与实时速度仪表"></canvas>
    <div class="cbOverlay"><span>虚构线路 · 模拟</span><button data-key="expand" aria-label="切换沉浸画面">
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 4H4v4m12-4h4v4M8 20H4v-4m12 4h4v-4"/></svg></button></div>
    <div class="cbCaption" role="status" hidden></div>
   </div>
   <div class="cbUnder">
    <div class="cbInfo"><strong></strong><span></span></div>
    <input class="cbSeek" type="range" min="0" max="${E}" step="1" aria-label="模拟位置（米）">
    <div class="cbActions">
      <button data-key="start">起点</button><button data-key="play">播放</button>
      <select data-rate aria-label="播放倍速"><option value="1">1×</option><option value="2">2×</option><option value="4">4×</option></select>
      <button data-key="audio" aria-pressed="false">声音</button>
    </div>
    <div class="cbOptions"><select aria-label="光照时间" data-light><option value="0">白天</option><option selected value="1">黄昏</option><option value="2">夜晚</option></select>
      <select aria-label="模拟天气" data-weather><option value="0">晴朗</option><option value="1">下雨</option><option value="2">下雪</option></select>
    </div>
    <div class="cbChapters">${stations.map((x,i)=>`<button data-section="${i}">${x}</button>`).join('')}</div>
    <p class="cbNotes"></p><div class="cbDetail">京沪沿线风貌创作 · 全程 10.8 公里。画面、仪表和广播均为科普模拟。语音依赖系统中文朗读，有字幕。</div>
    <div class="cbMessage" role="status"></div>
   </div></div>`;
 const q=s=>d.querySelector(s);
 const surface=q('canvas'),ctx=surface.getContext('2d',{alpha:false}),slider=q('.cbSeek'),cap=q('.cbCaption');
 const buttons=[...d.querySelectorAll('[data-section]')];
 let t=seek(2890),rate=1,light=1,weather=0,play=false,phase=0,audio=false;
 let prev=-1,sound=null,speaking=false,tick=0,raf=0,closed=false,showUntil=-1,stationNote=false;
 let slow=eco,lag=0,w,h,k,x,speed,chapter,night,wet,inTube;
 const finish='江南新城站到了。感谢乘坐本次模拟列车。';
 function label(){
   const name=t>=duration?'重播':play?'暂停':'播放';
   q('[data-key=play]').textContent=name;
   q('[data-key=audio]').setAttribute('aria-pressed',String(audio));
 }
 // A filtered wheel-bed noise, quiet traction harmonics and a two-tone bell.
 // Nothing is started without a separate press on the audio button.
 function turnOn(){
   try{
     const ac=new (window.AudioContext||window.webkitAudioContext)();
     const volume=ac.createGain(),tone=ac.createOscillator(),low=ac.createBiquadFilter(),hum=ac.createGain();
     const noise=ac.createBufferSource(),buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
     const data=buf.getChannelData(0);
     for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
     sound={ac,volume,tone,low};volume.gain.value=0;volume.connect(ac.destination);
     noise.buffer=buf;noise.loop=true;noise.connect(low);low.connect(volume);noise.start();
     hum.gain.value=.034;tone.connect(hum);hum.connect(volume);tone.start();
     if(ac.state==='suspended')ac.resume().catch(()=>{});
     audio=true;
     if(!window.speechSynthesis&&!window.RailAndroid?.speak12)q('.cbMessage').textContent='本机不支持语音播报，进站时将显示字幕。';
     if(play)announce(chapter===5?'列车即将到达江南新城站。':'欢迎乘坐本次模拟列车。');
   }catch{turnOff();q('.cbMessage').textContent='此设备暂不支持合成声音，可使用字幕。';}
 }
 function quiet(){
   if(speaking&&window.RailAndroid?.speak12)RailAndroid.speak12('');
   if(speaking&&window.speechSynthesis)speechSynthesis.cancel();
   speaking=false;
   if(sound)sound.volume.gain.setTargetAtTime(0,sound.ac.currentTime,.03);
 }
 function turnOff(){quiet();audio=false;if(sound){sound.ac.close().catch(()=>{});sound=null;}}
 function announce(message){
   cap.textContent=message;cap.hidden=false;showUntil=t+Math.max(6,rate*4);
   if(!sound||!audio||!play)return;
   const ac=sound.ac;
   for(const [freq,wait] of [[784,0],[659,.21]]){
     const tone=ac.createOscillator(),gain=ac.createGain(),u=ac.currentTime+wait;
     tone.connect(gain);gain.connect(ac.destination);tone.frequency.value=freq;
     gain.gain.setValueAtTime(0,u);gain.gain.linearRampToValueAtTime(.055,u+.02);gain.gain.exponentialRampToValueAtTime(.0001,u+.65);
     tone.start(u);tone.stop(u+.7);
   }
   if(window.RailAndroid?.speak12){RailAndroid.speak12(message);speaking=true;return;}
   if(window.speechSynthesis&&window.SpeechSynthesisUtterance)try{
     const say=new SpeechSynthesisUtterance(message);say.lang='zh-CN';say.volume=.7;
     say.onend=()=>{speaking=false;};say.onerror=()=>{speaking=false;if(d.open&&audio)q('.cbMessage').textContent='未能播放语音，请查看进站字幕。';};
     speechSynthesis.speak(say);speaking=true;
   }catch{}
 }
 function quietPause(){play=false;tick=0;quiet();label();request();}
 function jump(m){
   t=seek(m);tick=0;quiet();cap.hidden=true;showUntil=-1;stationNote=false;
   if(m>=E)play=false;
   label();request();
 }
 function changeFocus(){
   d.classList.toggle('cbBig');d.scrollTop=0;
   q('[data-key=expand]').setAttribute('aria-pressed',String(d.classList.contains('cbBig')));
   request();
 }
 d.onclick=e=>{
   const button=e.target.closest('button');if(!button)return;
   if(button.hasAttribute('data-section')){
     const i=+button.dataset.section;
     jump([620,2890,4810,6320,7950,10475][i]);
     return;
   }
   switch(button.dataset.key){
     case 'close':dispose();closeRailDialog(d);return;
     case 'start':play=false;jump(0);break;
     case 'expand':changeFocus();break;
     case 'play':
       if(play){quietPause();return;}
       if(t>=duration)jump(0);
       play=true;tick=0;
       if(t<.01||audio)announce(chapter===5&&t>0?'列车即将到达江南新城站。':'欢迎乘坐本次模拟列车。');
       if(chapter===5&&t>0)stationNote=true;
       break;
     case 'audio':
       q('.cbMessage').textContent='';
       if(audio)turnOff();else turnOn();
   }
   label();request();
 };
 q('[data-rate]').onchange=e=>{rate=+e.target.value;tick=0;};
 q('[data-light]').onchange=e=>{light=+e.target.value;request();};
 q('[data-weather]').onchange=e=>{weather=+e.target.value;request();};
 slider.oninput=()=>jump(+slider.value);
 function vis(){if(document.hidden){quietPause();if(audio){turnOff();label();}}}
 function dispose(){
   if(closed)return;
   closed=true;cancelAnimationFrame(raf);turnOff();
   document.removeEventListener('visibilitychange',vis);window.removeEventListener('resize',request);
   surface.width=1;surface.height=1;
 }
 d.addEventListener('close',dispose,{once:true});
 window.addEventListener('resize',request);document.addEventListener('visibilitychange',vis);
 function request(){if(!closed&&!raf)raf=requestAnimationFrame(frame);}
 function frame(now){
   raf=0;
   if(!d.open||!d.isConnected){dispose();return;}
   if(play&&tick&&now-tick<(slow?56:29)){request();return;}
   const begin=performance.now();
   if(play){
     const dt=tick?Math.min(.18,(now-tick)*.001):0;
     t=Math.min(duration,t+dt*rate);phase+=dt;tick=now;
   }
   x=at(t);speed=Math.max(0,Math.min(t*A,(duration-t)*A,v));chapter=rank(x);
   night=light===2;wet=weather!==0;inTube=x>=6000&&x<7200;
   if(showUntil>=0&&t>=showUntil)cap.hidden=true;
   if(play&&t>=duration){
     announce(finish);play=false;label();
   }else if(play&&chapter===5&&!stationNote){
     announce('列车即将到达江南新城站，请带好随身物品。');stationNote=true;
   }
   if(sound){
     const {volume,tone,ac,low}=sound;
     volume.gain.setTargetAtTime(play?speed/v*(inTube?.28:.18):0,ac.currentTime,.06);
     tone.frequency.setTargetAtTime(57+speed*2.2,ac.currentTime,.08);
     low.frequency.setTargetAtTime((inTube?260:490)+speed*6,ac.currentTime,.07);
   }
   const y=Math.round(x);
   slider.value=y;
   slider.style.setProperty('--fill',y/E*100+'%');
   const s=(x*.001).toFixed(2)+' / 10.80 km';
   slider.setAttribute('aria-valuetext',s);
   q('.cbInfo span').textContent=s;
   q('.cbInfo strong').textContent=(t>=duration?'已到站':chapters[chapter][1])+'　'+Math.round(speed*3.6)+' km/h';
   if(chapter!==prev){
     q('.cbNotes').textContent=chapters[chapter][2];
     buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===chapter)));prev=chapter;
   }
   w=surface.clientWidth;h=surface.clientHeight;
   if(w&&h){
     k=Math.min(Math.max(devicePixelRatio||1,1.5),slow?1:1.8,1536/w,1080/h);
     if(surface.width!==Math.round(w*k)||surface.height!==Math.round(h*k)){
       surface.width=Math.round(w*k);surface.height=Math.round(h*k);
     }
     ctx.setTransform(k,0,0,k,0,0);
     world();desk();
   }
   if(!slow&&play){lag=Math.max(0,lag+(performance.now()-begin>41?1:-.25));if(lag>=7)slow=true;}
   if(play)request();
 }
 const TAU=Math.PI*2,cos=Math.cos,sin=Math.sin;
 const rnd=n=>{const u=sin(n*78.231+9.29)*24531.313;return u-Math.floor(u);};
 function gradient(x1,y1,x2,y2,...colors){
   const g=ctx.createLinearGradient(x1,y1,x2,y2);
   colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
 }
 const vertical=(top,bottom,...colors)=>gradient(0,top,0,bottom,...colors);
 function glow(px,py,r,c){
   const g=ctx.createRadialGradient(px,py,0,px,py,r);
   g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');
   ctx.fillStyle=g;ctx.fillRect(px-r,py-r,2*r,2*r);
 }
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 function pill(x,y,w,h,r,c){
   ctx.fillStyle=c;ctx.beginPath();
   if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);
   ctx.fill();
 }
 function ellipse(px,py,rx,ry,c){
   ctx.beginPath();ctx.ellipse(px,py,rx,ry,0,0,TAU);ctx.fillStyle=c;ctx.fill();
 }
 const poly=(color,...pts)=>{
   ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);
   for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);
   ctx.fillStyle=color;ctx.fill();
 };
 function line(a,b,col,width=1){
   ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);
   ctx.lineWidth=width;ctx.strokeStyle=col;ctx.stroke();
 }
 function labelAt(msg,px,py,size,color,weight=650,align='center'){
   ctx.textAlign=align;ctx.textBaseline='middle';ctx.font=weight+' '+size+'px system-ui,"Microsoft YaHei",sans-serif';ctx.fillStyle=color;ctx.fillText(msg,px,py);
 }
 function world(){
   const f=Math.max(.795*w,.805*h),cx=w*.5,cy=h*.40,low=h*.746;
   const dusk=light===1;
   const sky=night?['#01091d','#13376c','#8e6a88']:wet?['#53667d','#95abbf','#d8dfe0']:dusk?['#253c73','#ab8ca6','#ffc584']:['#1164a5','#52b5ee','#e1f6ff'];
   const snow=weather===2;
   const path=s=>69*sin((s-1980)/825)+12*sin(s/570),slope=69/825*cos((x-1980)/825)+12/570*cos(x/570);
   const center=path(x);
   const sun=cx-w*.245-slope*w*.30,sh=cy-h*(night?.195:dusk?.096:.204);
   ctx.save();ctx.beginPath();ctx.rect(0,0,w,low);ctx.clip();
   rect(0,0,w,cy+1,vertical(0,cy,...sky));
   if(!wet){
     if(night)for(let i=0;i<76;i++)ellipse(w*rnd(i),cy*rnd(i-42),.6,.62,'#e4faff9a');
     glow(sun,sh,h*.33,night?'#76cfff62':dusk?'#ffbb67fe':'#fff7cfaa');
     ellipse(sun,sh,h*.028,h*.028,night?'#f0feff':'#fff9cf');
     glow(sun,sh,h*.077,night?'#b7ffff73':'#fff3aeb3');
   }
   for(let i=0;i<16;i++){
     const px=(w*(rnd(i+45)*1.4+.3)-slope*w*.45)% (1.25*w),py=cy*(.25+.60*rnd(i));
     const len=.03+.23*rnd(i-2),color=night?'#6984ae14':dusk?'#ffd8af43':'#e2f2f958';
     ellipse(px,py,len*w,.005*h,color);ellipse(px+.13*w*len,py-.004*h,.32*len*w,.009*h,color);
   }
   const river=chapter===1;
   rect(0,cy,w,h-cy,vertical(cy,low,...(river?(night?['#626384','#061d41']:dusk?['#d89b80','#624d68','#183550']:['#79bcdb','#125d82']):snow?['#bfc9d1','#d2d5db']:night?['#12324a','#071428']:['#758968','#3f5639'])));
   // Parallax layers on the far bank, with warm window reflections.
   if(river){
     for(let i=0;i<(slow?60:128);i++){
       const z=rnd(i+.5),px=i%2?(sun+(.03+.35*z)*w*(rnd(i)-.5)):w*rnd(i+5);
       const py=cy+(low-cy)*z;
       rect(px,py,(.003+z*.046)*w,1+z*.8,i%2?'#ffe6b782':'#c2eaf134');
     }
   }
   for(let r=0;r<3;r++){
     const baseline=cy+r*1.1;
     ctx.beginPath();ctx.moveTo(-4,baseline+3);
     for(let u=-6;u<=w+9;u+=5){
       const q=(u/w+slope*1.3)*(2.5+r*.66)+x*.00014+r*1.62;
       const value=(.57+.21*sin(q*4.6)+.10*cos(q*8)+.10*sin(q*22)+.04*cos(q*58));
       ctx.lineTo(u,baseline-value*h*(chapter===2||chapter===3?.21:.081)*(1-r*.21));
     }
     ctx.lineTo(w+10,baseline+4);ctx.lineTo(-6,baseline+4);
     ctx.fillStyle=(night?['#425170','#233654','#122339']:dusk?['#bb8381','#966d76','#634e67']:['#86afc3','#60909e','#3a7385'])[r];ctx.fill();
   }
   if(chapter===1||chapter===4||chapter===0||chapter===5){
     for(let i=0;i<65;i++){
       const width=w*(.009+.025*rnd(i+8)),u=(w*rnd(i*16)+w*(1-slope*.7))%w;
       const top=cy-h*(.012+.085*rnd(i)**2);
       const col=night?'#142940':dusk?'#4e4961':'#598397';
       rect(u,top,width,cy-top+1,col);rect(u,top,width*.26,cy-top,night?'#204059':dusk?'#c68875':'#aecfdf');
       for(let row=0;row<4;row++)if(rnd(i+row)>.44)rect(u+width*.4,top+3+row*3,width*.5,.9,night?'#ffd585':'#ffdfa35a');
       if(i%6===1)rect(u+width/2,top-6,1,6,col);
     }
   }
   const far=slow?432:600,step=12,first=Math.floor(x/step),length=far/step;
   // Each station is a plane perpendicular to the virtual railway. The camera
   // follows the horizontal alignment; apparent lateral shift includes its yaw.
   const slice=s=>{
     const z=s-x,dx=path(s)-center-slope*z;
     const m=f/Math.max(z,.6);
     const point=(u,y)=>[cx+(u+dx)*m,cy+(3.14-y)*m];point.m=m;return point;
   };
   function strip(a,b,u,v,Y,Z,c){
     poly(c,a(u,Y),a(v,Z),b(v,Z),b(u,Y));
   }
   function ribbon(a,b,u,v,y,c){strip(a,b,u,v,y,y,c);}
   const rail=night?'#708da7':'#b5c9d7',edge=night?'#b4e5ff':dusk?'#ffe8c9':'#effaff';
   const truss=night?'#101e31':dusk?'#443143':'#3c5366',rim=night?'#488bab':dusk?'#d98b6a':'#96bdd2';
   const mid=night?'#203448':dusk?'#90615e':'#5c778e';
   const wire=night?'#61758c':'#27354b';
   const traffic=6240-x;
   for(let i=length;i>=0;i--){
     const n=first+i,s=n*step,z=s-x,seg=rank(s);
     if(z+step<1)continue;
     const near=slice(s),back=slice(s+step),p=near.m,pw=Math.min(p,f/8);
     const tunnel=seg===3,bridge=seg===1,terminal=seg===5;
     const dark=night||tunnel;
     if(i===Math.round(length*.68))rect(0,0,w,low,night?'#24386542':dusk?'#ffd5a631':'#cfeeff36');
     if(!tunnel&&!bridge&&!terminal){
       for(let side of [-1,1]){
         const urban=seg===4;
         const ux=2.3+side*((urban?19:10)+rnd(n+side)*38);
         if((urban||n%4===0)&&seg!==2){
           const high=(urban?58:15)*rnd(n*side)+4;
           const c=night?'#071d33':dusk?'#785865':'#7f9fb1',sunlit=night?'#153851':dusk?'#bd8273':'#bbd1d8';
           const a=near(ux,high),b=near(ux+side*9,high);
           poly(side<0?sunlit:c,near(ux,-6),a,b,near(ux+side*9,-6));
           poly(side<0?c:sunlit,near(ux,-6),a,back(ux,high),back(ux,-6));
           for(let r=high-2;r>-2;r+=z>(slow?130:230)?-6:-3){
             const win=(night||dusk)&&rnd(n+side+r)>.47?'#ffd087':night?'#27435a':'#32435c87';
             line(near(ux+side*.5,r),near(ux+8*side,r),win,Math.max(.48,1.05*p));
             if(z<180)line(near(ux,r),back(ux,r),win,Math.max(1,.74*p));
           }
           if(n%3===0)line(near(ux+side*5,high),near(ux+side*5,high+6),c,.4+p*.12);
         }
         if(seg!==4||n%3===0){
           const px=side*(9+8*rnd(n+2))+2.3,ht=2+6*rnd(n+side*2);
           const peak=near(px,ht),base=near(px,-5);
           line(base,peak,'#3e3b43',Math.max(.5,.34*p));
           const tree=night?'#0e2a35':snow?'#aec2c3':dusk?'#374644':seg===2?'#1b5a49':'#4c7834';
           if(slow||z>115)poly(tree,near(px-3,-2),peak,near(px+3,-2));
           else for(let j=0;j<3;j++){
             const width=2.8-j*.69,y=ht-(1-j*.5)*(ht+1)*.57;
             poly(tree,near(px-width,y-ht*.49),near(px,y),near(px+width,y-ht*.49));
             poly(night?'#132630':'#10212248',near(px,y-ht*.49),near(px,y),near(px+width,y-ht*.49));
             if(snow)poly('#eff8ffba',near(px-width*.47,y-ht*.24),near(px,y),near(px+width*.47,y-ht*.24));
           }
         }
       }
     }
     if(tunnel){
       // Darken the portal behind the open bore without hiding its exit.
       const ring=[[-5,-2],[-5,5.8],[-4.4,7.55],[-2.1,9.3],[.6,10.3],[4,10.3],[6.7,9.3],[9,7.55],[9.6,5.8],[9.6,-2]];
       if(s===6000){
         for(let j=1;j<ring.length;j++){
           const a=ring[j-1],b=ring[j];
           const outer=r=>near(2.3+(r[0]-2.3)*16,3.5+(r[1]-3.5)*16);
           poly('#3a4241',outer(a),near(...a),near(...b),outer(b));
         }
       }
       for(let j=1;j<ring.length;j++){
         const a=ring[j-1],b=ring[j];
         strip(near,back,a[0],b[0],a[1],b[1],i%2?'#212a37':'#232c38');
         line(near(...a),near(...b),'#455368',Math.max(.45,p*.052));
       }
       for(let u of [-4.86,9.46]){
         line(near(u,1.6),back(u,1.6),'#818e99',p*.055);
         line(near(u,2.4),back(u,2.4),'#a66936',p*.05);
         const dot=near(u,4.2);
         glow(...dot,.95*p,'#ffc68497');ellipse(...dot,.06*p,.12*p,'#fffcd3');
       }
     }
     ribbon(near,back,-4.55,9.15,-.25,dark?'#192638':dusk?'#86736e':'#797e84');
     // Ballast shoulders and solid track plinth, two separate running lines.
     for(const lane of [0,4.6]){
       ribbon(near,back,lane-1.51,lane+1.51,-.18,dark?'#384150':'#586473');
       if(z<(slow?88:150)){
         const tieCount=z>64?8:18;
         for(let t=1;t<=tieCount;t++){
           const d=s+t*step/tieCount;
           if(d-x<3)continue;
           const a=slice(d);
           const size=3.2*a.m/(d-x);
           line(a(lane-1.2,-.09),a(lane+1.2,-.09),dark?'#72808a':snow?'#dbe1ed':'#aaa7a3',Math.max(.28,size*.265));
           if(z<43)for(const m of [-.716,.716])line(a(lane+m-.16,-.04),a(lane+m+.16,-.04),'#3b3b40',Math.max(.45,size*.218));
         }
       }
       for(let r of [lane-.716,lane+.716]){
         strip(near,back,r-.115,r+.075,-.13,-.13,'#2a2e36');
         ribbon(near,back,r-.046,r+.046,0,rail);
         line(near(r-.027,0),back(r-.027,0),edge,Math.max(.58,pw*.022));
       }
       for(let yy of [5.6,6.85])line(near(lane,yy),back(lane,yy),wire,Math.max(.43,pw*.021));
       if(n%2===0)line(near(lane,5.6),near(lane,6.85),wire,.45);
     }
     // Passing train, its body fixed in world coordinates until each frame.
     if(traffic>=s-198&&traffic<=s+12)passing(s);
     for(const side of [-1,1]){
       const u=2.3+4.85*side;
       if(terminal){
         const e=side<0?-1.9:6.5,j=u+side*.9;
         strip(near,back,e,e,-.2,1.25,'#424c57');
         ribbon(near,back,e,e+side*16,1.25,dark?'#60798d':'#bdb2a5');
         ribbon(near,back,e+.25*side,e+.42*side,1.28,'#f4c152');
         ribbon(near,back,e-side*.9,e+side*16,7.26,dark?'#31475f':'#758794');
         line(near(e,7.19),back(e,7.19),'#fef4cd',Math.max(.9,p*.1));
         line(near(j,1.25),near(j,7.25),rail,p*.35);
         line(near(j,5.6),near(e,7.2),rail,p*.25);
         if(!(n%3)){
           line(near(j,5.2),near(j+side*3,5.2),'#104988',p*1.2);
           if(z<150)labelAt('江南新城',...near(j+1.5*side,5.2),p*.5,'white');
         }
       }
       if(tunnel)continue;
       const tone=night?'#48637b':'#9aa1aa';
       strip(near,back,u,u,-.35,.21,dark?'#324758':'#6f777e');
       if(!terminal){
         for(const y of [.34,.74,1.12])line(near(u,y),back(u,y),tone,Math.max(.46,p*.047));
         const postCount=z>120?1:4;
         for(let j=0;j<postCount;j++){
           const a=slice(s+j*12/postCount);
           line(a(u,.1),a(u,1.17),tone,Math.max(.55,a.m*.062));
         }
       }
       if(bridge){
         const a=u+side*.9,b=11.55,span=.255,lo=n%2?-.1:b,hi=n%2?b:-.1;
         strip(near,back,a,a,b-.45,b+.3,mid);
         poly(truss,near(a,lo-.32),near(a,lo+.32),back(a,hi+.32),back(a,hi-.32));
         line(near(a,lo-.3),back(a,hi-.3),rim,Math.max(.58,p*.042));
         ribbon(near,back,a-span,a+span,b-.45,truss);
         poly(mid,near(a-span,-.4),near(a+span,-.4),near(a+span,b+.32),near(a-span,b+.32));
         poly(truss,near(a-side*span,-.4),near(a-side*span,b),slice(s+.51)(a-side*span,b),slice(s+.51)(a-side*span,-.4));
         line(near(a-side*span,0),near(a-side*span,b),rim,Math.max(.52,p*.046));
         line(near(a,b-2.25),near(a-side*2.8,b),truss,p*.38);
         line(near(a,b),back(4.6-a,b),mid,Math.max(.86,p*.18));
         if(side===1){
           poly(truss,near(a,b-.46),near(4.6-a,b-.46),near(4.6-a,b+.06),near(a,b+.06));
           line(near(a,b-.42),near(4.6-a,b-.42),rim,Math.max(.54,p*.049));
         }
         if(!slow&&z<80)for(let row of [1.1,1.33,9.6,9.82])ellipse(...near(a,row),.05*p,.05*p,rim);
       }
       if(n%4===0){
         const H=bridge?9.18:8.24;
         const col=dark?'#253856':'#30445a';
         line(near(u,.3),near(u,H),col,Math.max(.85,p*.18));
         line(near(u-.075,.3),near(u-.075,H),rail,Math.max(.45,p*.056));
         line(near(u,H),near(2.3,H),col,Math.max(.88,p*.21));
         line(near(u,H-1.5),near(u-side*1.1,H),col,Math.max(.53,p*.11));
         const arm=side<0?0:4.6;
         line(near(arm,H),near(arm,6.85),col,Math.max(.6,p*.083));
         line(near(u,7.3),near(arm,5.6),col,Math.max(.5,p*.079));
         if(night||bridge)glow(...near(u,3.6),.72*p,'#ffd98c9a');
         ellipse(...near(u,3.6),.086*p,.105*p,'#ffefc8');
       }
     }
   }
   if(inTube||night)glow(cx,h*.675,h*.31,'#96d2fb42');
   if(wet&&!inTube)precipitation();
   ctx.restore();
   function passing(s){
     const a=slice(Math.max(traffic,s)),b=slice(Math.min(traffic+198,s+12));
     strip(a,b,3,3,.32,3.63,'#d2d8e0');strip(a,b,3,3,1.75,2.96,'#182c40');strip(a,b,3,3,1.50,1.67,'#da3f36');
     if(traffic>s&&traffic>=x+2){
       const pts=[[3,.6],[3,3.03],[3.43,3.63],[5.76,3.63],[6.2,3.03],[6.2,.6]];
       poly('#d3d9df',...pts.map(it=>a(...it)));
       poly('#243248',a(3,3),a(3.53,3.45),a(5.67,3.45),a(6.2,3),a(5.54,1.96),a(3.66,1.96));
       for(const e of [3.55,5.65]){glow(...a(e,1.5),.7*a.m,'#fff5c7b0');ellipse(...a(e,1.5),.23*a.m,.1*a.m,'#ffef99');}
     }
   }
 }
 function precipitation(){
   const rain=weather===1;
   if(rain)rect(0,0,w,h,'#22334b1f');
   for(let i=0;i<(slow?65:150);i++){
     const r=.32+rnd(i+35);
     const py=(((phase+t*.009)*r*(rain?1.36:.23))+rnd(i-76))%.78*h;
     const px=(rnd(i)*w+py*.09+w*.036*sin(i+phase))%w;
     if(rain)line([px,py],[px+r*1.1,py+r*11],'#dcefff68',.6*r);
     else ellipse(px,py,1.54*r,1.54*r,'#fcffffb3');
   }
   if(rain){
     for(let i=0;i<30;i++){
       const a=rnd(i),b=rnd(i+5);
       if(a>.17&&a<.8&&b>.17)continue;
       ellipse(a*w,b*h,1+rnd(i+2),2.5,'#f2ffff98');
     }
     const a=[w*.17,h*.71],u=1.08+cos(phase*4)*.72,b=[a[0]+.60*units()*cos(u),a[1]-.60*units()*sin(u)];
     line(a,b,'#10202e',3);line([b[0]-.13*units()*cos(u),b[1]+.13*units()*sin(u)],[b[0]+.06*units()*cos(u),b[1]-.06*units()*sin(u)],'#131d26',5);
   }
 }
 function units(){return Math.min(w,h);}
 function desk(){
   const u=units(),r=w/2,top=h*.696,ww=Math.min(w,2*h);
   // Windshield gasket, sun shield and curved metallic sill.
   for(let s of [-1,1]){
     const g=gradient(r+s*w*.36,0,r+s*w*.50,0,'#8795a3','#1a2b3c','#142236','#09121e');
     const pt=(a,b)=>[r+s*w*a,h*b];
     poly('#111b23',pt(.5,.01),pt(.445,.025),pt(.386,.628),pt(.332,.72),pt(.5,.74));
     poly(g,pt(.5,.03),pt(.455,.04),pt(.396,.642),pt(.348,.7),pt(.5,.74));
     line(pt(.415,.62),pt(.476,.047),'#617582ad',1.4);
     line(pt(.422,.618),pt(.483,.043),'#0f1b2a',2.4);
     poly('#cbe8ff0c',pt(.446,.02),pt(.338,.016),pt(.112,.714),pt(.222,.68));
   }
   poly(vertical(0,h*.085,'#162b43','#0c1723','#06101c'),[0,0],[w,0],[w,h*.093],[w*.81,h*.071],[w*.21,h*.071],[0,h*.093]);
   line([.21*w,.073*h],[.81*w,.073*h],'#809bb79c',1.9);
   for(let i=0;i<8;i++)rect(w*.46+i*ww*.014,h*.03,ww*.007,2,i<5?'#5ce7ea':'#223951');
   ctx.beginPath();ctx.moveTo(0,h*.615);ctx.quadraticCurveTo(r,h*.734,w,h*.615);ctx.lineTo(w,h);ctx.lineTo(0,h);
   ctx.fillStyle=vertical(h*.63,h*.735,'#68788b','#314760','#101e2c');ctx.fill();
   const left=r-ww*.43,right=r+ww*.43;
   poly('#31435a',[0,h*.727],[left,top-.007*h],[right,top-.007*h],[w,h*.727],[w,h],[0,h]);
   rect(0,top,w,h*.317,vertical(top,h,'#172738','#273b50','#132438','#0d192a'));
   const dial=Math.min(ww*.153,.126*h),gx=r-ww*.205,gy=h*.838;
   const screens=ww*.377,blocks=h*.24,from=gy-blocks*.5;
   for(const sx of [gx,r+ww*.205]){
     pill(sx-screens*.5-5,from-5,screens+10,blocks+10,9,'#071422');
     pill(sx-screens*.5-3,from-3,screens+6,blocks+6,8,vertical(from,gy+blocks*.5,'#455669','#192d40','#415165'));
     pill(sx-screens*.5,from,screens,blocks,6,vertical(from,gy+blocks*.5,'#07162b','#0e2d43','#05152a'));
   }
   const arc=(a,b,R,l,color)=>{ctx.beginPath();ctx.arc(gx,gy+2,R,a,b);ctx.strokeStyle=color;ctx.lineWidth=l;ctx.stroke();};
   const min=Math.PI*.74,span=Math.PI*1.52,max=min+span;
   arc(min,max,dial*.80,dial*.066,'#28506a');
   if(speed>.1)arc(min,min+span*speed*3.6/300,dial*.80,dial*.066,'#60effe');
   for(let i=0;i<=30;i++){
     const a=min+i*span/30;
     const P=t=>[gx+t*dial*cos(a),gy+2+t*dial*sin(a)];
     line(P(i%5?.89:.85),P(.961),i>=28?'#f9aa65':'#b8e5fa',i%5?.7:1.75);
   }
   labelAt(Math.round(speed*3.6),gx,gy,dial*.602,'#f0fdff',740);
   labelAt('km/h',gx,gy+dial*.44,dial*.205,'#89d9ee');
   labelAt('SIM',gx,gy+dial*.774,dial*.175,'#6bf7e7');
   const rx=r+ww*.205,fd=Math.min(.028*h,ww*.033);
   labelAt(t>=duration?'终点站':'距江南新城',rx,gy-blocks*.308,fd*.86,'#abd4ee');
   labelAt(((E-x)/1000).toFixed(2)+' km',rx,gy-blocks*.082,fd*1.5,'#fbfbfd');
   const ly=gy+blocks*.14;
   line([rx-screens*.36,ly],[rx+screens*.36,ly],'#688fa7',1.4);
   line([rx-screens*.36,ly],[rx+screens*(x/E-.5)*.72,ly],'#58e6eb',2.4);
   for(let j=0;j<=6;j++){
     const u=j===6?1:chapters[j][0]/E;
     ellipse(rx+(u-.5)*screens*.72,ly,2,2,u<=x/E?'#62eecf':'#9caec4');
   }
   labelAt((play?'运行中':t>=duration?'已抵达':'已暂停')+'  ·  '+chapters[chapter][1],rx,gy+.315*blocks,.86*fd,'#71f2c2');
   for(let side of [-1,1])for(let i=0;i<4;i++){
     const px=r+side*ww*.46,yy=gy+blocks*(i-1.5)*.24;
     ellipse(px,yy,dial*.127,dial*.127,'#0a1727');
     ellipse(px,yy,dial*.08,dial*.08,['#53deb3','#efa451','#91d9fa','#354759'][i]);
   }
   rect(0,h*.982,w,h*.02,'#091420');
 }
 showRailDialog(d);request();
}

