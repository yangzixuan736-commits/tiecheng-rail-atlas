// A tiny software depth-buffer renderer for offline WebViews. Coordinates use
// metres. Only the gallery models are to scale; stations are spatial diagrams.
const museum13=(()=>{
 const tau=Math.PI*2,cos=Math.cos,sin=Math.sin,PI=Math.PI;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const eco=()=>document.body.classList.contains('eco11');
 const few=()=>eco()||document.body.classList.contains('still09')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const models=['CR400AF','CR400BF','CRH380A','CR300AF','前进型','东风4B','韶山8','25B 型'];
 const label=['红神龙','金凤凰','和谐号','蓝暖男','蒸汽机车','内燃机车','电力机车','绿皮客车'];
 const ask=(key,selected,items=models)=>`<select class="m13Select" data-m="${key}" aria-label="选择${key==='station'?'车站':'车型'}">${items.map((n,i)=>`<option value="${i}" ${i===selected?'selected':''}>${n}</option>`).join('')}</select>`;
 const tabs=(name,titles,k=0)=>`<div class="m13Tabs">${titles.map((t,i)=>`<button data-${name}="${i}" aria-pressed="${i===k}">${t}</button>`).join('')}</div>`;
 const slider=(name,label,max,v,step=1)=>`<input type="range" min="0" max="${max}" step="${step}" aria-label="${label}" data-range="${name}" value="${v}">`;
 function frame(id,title,kicker,html){
   const d=railDialog(id);d.classList.add('m13');d.setAttribute('aria-label',title);
   d.innerHTML=`<div class="m13Wrap"><div class="m13Header"><div><small>${kicker}</small><h2>${title}</h2></div>
    <button data-close="13" aria-label="关闭${title}">${railIcon('close')}</button></div>${html}</div>`;
   d.querySelector('[data-close]').onclick=()=>closeRailDialog(d);
   showRailDialog(d);
   return d;
 }
 function shade(col,f,r=1,b=1){
   return Math.min(255,(col>>16)*f*r)<<16|Math.min(255,((col>>8)&255)*f)<<8|Math.min(255,(col&255)*f*b);
 }
 function mesh(){
   const faces=[];
   function quad(col,a,b,c,d){faces.push([col,a,b,c,d]);}
   function box(x,y,z,w,h,l,col){
     const a=[x,y,z],b=[x+w,y,z],c=[x+w,y+h,z],d=[x,y+h,z];
     const e=[x,y,z+l],f=[x+w,y,z+l],g=[x+w,y+h,z+l],i=[x,y+h,z+l];
     quad(col,a,b,c,d);quad(shade(col,.94),f,e,i,g);
     quad(shade(col,.86),e,a,d,i);quad(shade(col,.79),b,f,g,c);
     quad(shade(col,1.08),d,c,g,i);quad(shade(col,.62),e,f,b,a);
   }
   // Soft corners catch the ceiling strips. x/y define the panel centre.
   function cushion(x,y,z,w,h,l,r,col,tilt=0){
     const pts=[],bevel=r*.35;
     for(let j=0;j<4;j++)for(let a=0;a<=2;a++){
       const t=PI*.5*(j+a/2),u=(j===0||j===3?1:-1)*(w*.5-r),v=(j<=1?1:-1)*(h*.5-r);
       const point=(size,off)=>[x+u+size*cos(t),y+v+size*sin(t),z+off+(v+size*sin(t))*tilt];
       pts.push([point(r-bevel,0),point(r,bevel),point(r,l-bevel),point(r-bevel,l)]);
     }
     for(let i=0;i<pts.length;i++){
       const a=pts[i],b=pts[(i+1)%pts.length],f=.86+.23*sin((i+.5)*tau/pts.length);
       quad(col,a[0],b[0],[x,y,z]);
       quad(shade(col,f*1.11),a[0],a[1],b[1],b[0]);
       quad(shade(col,f*.81),a[1],a[2],b[2],b[1]);
       quad(shade(col,f*.96),a[2],a[3],b[3],b[2]);
       quad(shade(col,.92),a[3],b[3],[x,y,z+l]);
     }
   }
   function beam(x1,y1,z1,x2,y2,z2,r,col){
     const dx=x2-x1,dy=y2-y1,dz=z2-z1,l=Math.hypot(dx,dy,dz);
     if(!l)return;
     const a=Math.hypot(dx,dy)||1,p=dx||dy?dy/a:1,q=-dx/a;
     const add=(x,y,z)=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>[
      x+r*(p*i-q*dz/l*j),y+r*(q*i+p*dz/l*j),z+r*(q*dx-p*dy)/l*j]);
     const u=add(x1,y1,z1),v=add(x2,y2,z2);
     for(let i=0;i<4;i++)quad(shade(col,1-.085*i),u[i],v[i],v[(i+1)%4],u[(i+1)%4]);
     quad(col,...u);quad(col,...v);
   }
   return {faces,box,quad,beam,cushion};
 }
 // Near-plane clipping permits free turns at close distances.
 function draw(canvas,scene,camera,style=0,fast=false){
   const cw=canvas.clientWidth,ch=canvas.clientHeight;if(!cw||!ch)return;
   const factor=Math.min(eco()?.97:fast?1.02:Math.max(1.6,devicePixelRatio||1),(fast?590:1060)/Math.max(cw,ch));
   const w=Math.round(cw*factor),h=Math.round(ch*factor),ctx=canvas.getContext('2d');
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
   const img=ctx.createImageData(w,h),rgba=new Uint32Array(img.data.buffer),depth=new Float32Array(w*h);
   const {x,y,z,yaw,pitch}=camera,c=cos(yaw),s=sin(yaw),u=cos(pitch),v=sin(pitch),F=Math.max(w*.63,h*.615)*(camera.lens||1);
   const near=.055;
   function vertex(point){
     const px=point[0]-x,py=point[1]-y,pz=point[2]-z,k=s*px+c*pz;
     return [c*px-s*pz,u*py-v*k,v*py+u*k];
   }
   function cross(a,b){
      const t=(near-a[2])/(b[2]-a[2]);
      return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),near];
   }
   function project(q){return [w*.5+q[0]*F/q[2],h*.5-q[1]*F/q[2],1/q[2]];}
   function tri(a,b,d,col){
     const left=Math.max(0,Math.floor(Math.min(a[0],b[0],d[0]))),right=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],d[0])));
     if(left>right)return;
     const top=Math.max(0,Math.floor(Math.min(a[1],b[1],d[1]))),bottom=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],d[1])));
     if(top>bottom)return;
     const bx=b[0]-a[0],by=b[1]-a[1],dx=d[0]-a[0],dy=d[1]-a[1],det=bx*dy-by*dx;
     if(Math.abs(det)<.045)return;
     const du=dy/det,dv=-by/det;
     for(let j=top;j<=bottom;j++){
       let su=((left+.5-a[0])*dy-(j+.5-a[1])*dx)/det,sv=(bx*(j+.5-a[1])-by*(left+.5-a[0]))/det;
       for(let i=left;i<=right;i++,su+=du,sv+=dv){
         if(su<-.00001||sv<-.00001||su+sv>1.00001)continue;
         const n=j*w+i,k=a[2]+su*(b[2]-a[2])+sv*(d[2]-a[2]);
         if(k>=depth[n]){depth[n]=k;rgba[n]=col;}
       }
     }
   }
   for(const face of scene.faces){
     const a=vertex(face[1]),b=vertex(face[2]),d=vertex(face[3]),e=face[4]?vertex(face[4]):null;
     if(a[2]<near&&b[2]<near&&d[2]<near&&(!e||e[2]<near))continue;
     let pts=e?[a,b,d,e]:[a,b,d];
     if(pts.some(p=>p[2]<near)){
       const keep=[];
       for(let i=0;i<pts.length;i++){
          const here=pts[i],next=pts[(i+1)%pts.length];
          if(here[2]>=near)keep.push(here);
          if((here[2]<near)!==(next[2]<near))keep.push(cross(here,next));
       }
       pts=keep;
     }
     const col=face[0],color=0xff000000|col>>16|(col&0xff00)|(col&255)<<16;
     const first=project(pts[0]);let p=project(pts[1]);
     for(let i=2;i<pts.length;i++){const q=project(pts[i]);tri(first,p,q,color);p=q;}
   }
   ctx.putImageData(img,0,0);
   // Warm cabin lighting, gentle sensor grain and rim falloff.
   if(style>=0){
     if(!fast&&!eco()){
       const rgb=img.data;
       for(let i=0;i<rgba.length;i++){
         if(!depth[i])continue;
         const noise=(((i*32767)^((i*5220277)>>>8))%13)*.29;
         const k=i*4;
         rgb[k]+=noise;rgb[k+1]+=noise;rgb[k+2]+=noise;
       }
       ctx.putImageData(img,0,0);
     }
     const fade=ctx.createRadialGradient(w*.5,h*.46,h*.17,w*.5,h*.5,Math.hypot(w,h)*.52);
     fade.addColorStop(0,'#091e3100');fade.addColorStop(1,style===2?'#020415ba':'#071e395e');
     ctx.fillStyle=fade;ctx.fillRect(0,0,w,h);
     if(style===2){ctx.fillStyle='#091b45a4';ctx.fillRect(0,0,w,h);}
     if(style===1){ctx.fillStyle='#f2995a2c';ctx.fillRect(0,0,w,h);}
   }
   return point=>{const p=vertex(point);if(p[2]<=near)return;const [a,b]=project(p);return [100*a/w,100*b/h];};
 }

 const seats=[
  ['商务座','1 + 2','独立座舱与腿托','座椅间距较大，靠背两侧的包围结构增加私密性。观察扶手、腿托和小桌的相对位置。'],
  ['一等座','2 + 2','双侧并排布局','每排四席。两侧成组的独立座椅共用一条中间通道。'],
  ['二等座','3 + 2','五席与偏置过道','过道两侧座位数不同，向上看可观察行李架与连续灯带。'],
  ['卧铺','上下铺','纵向双层铺位','用纵向布置示范上下铺、铺帘、护栏和踏梯。其他卧铺可能采用包厢。']
 ];
 function coach(k,lighting){
   const m=mesh(),{quad,beam,box,cushion}=m;
   const bed=k===3,lux=k===0,tw=k===2,warm=lighting===1,night=lighting===2;
   const aisle=tw?.258:lux?-.367:0;
   const l=-1.685-aisle,r=1.685-aisle;
   const full=17.8,beige=0xdfd5c3,dark=0x2a3c51,steel=0x8699a6;
   const wall=warm?0xd8bfa3:0xd2d9df,deck=bed?0x5c615e:lux?0x342f3c:tw?0x19304f:0x412936;
   const white=night?0x506993:warm?0xffe5c5:0xf4f7fc;
   const lamp=night?0xffcd8d:warm?0xffe0b2:0xe9feff;
   const fabric=[0x984c3c,0x8c4055,0x286491,0x578b85][k];
   box(l,-.04,0,r-l,.04,full,deck);
   for(let i=0;i<27;i++)box((i-13)*.024,.003,0,.011,.002,full,shade(deck,1.30));
   box(l,2.43,0,r-l,.08,full,white);
   for(let side of [-1,1]){
     const a=side===1?r:l;
     const panel=(inset,y,z,w,h,len,col)=>box(a-side*inset-(side>0?w:0),y,z,w,h,len,col);
     panel(0,0,0,.028,2.43,full,wall);
     panel(.03,.07,0,.035,.086,full,steel);
     panel(.03,.69,0,.033,.029,full,0x899496);
     panel(.04,1.69,0,.06,.21,full,wall);
     if(!bed){
       panel(.02,1.875,0,.47,.053,full,0x919caa);
       panel(.47,1.857,0,.079,.086,full,0xe7e9e7);
       panel(.55,1.94,0,.033,.035,full,steel);
       panel(.06,1.817,0,.31,.029,full,lamp);
       panel(.344,1.817,0,.11,.018,full,dark);
       for(let i=0;i<16;i++){
         panel(.065,1.792,.6+i*1.08,.26,.026,.039,0x646d72);
         for(let j=0;j<2;j++)panel(.376,1.80,.61+j*.083+i*1.08,.05,.015,.048,lamp);
       }
     }
     const radius=.58;
     for(let i=0;i<7;i++){
       const arc=j=>[a-side*radius*(1-cos(PI*j/14)),2.43-radius+radius*sin(PI*j/14)];
       quad(shade(white,.72+i*.039),[...arc(i),0],[...arc(i+1),0],[...arc(i+1),full],[...arc(i),full]);
     }
     panel(.585,2.373,0,.16,.055,full,0x938d85);
     panel(.598,2.354,0,.138,.027,full,lamp);
     panel(.75,2.394,0,.036,.031,full,0xc4bbaa);
     panel(.93,2.398,0,.048,.035,full,0x52626f);
     panel(.975,2.405,0,.065,.025,full,lamp);
     panel(1.37,2.41,0,.035,.018,full,0xc9c8c4);
     for(let j=0;j<11;j++){
       const z=.28+j*1.56;
       panel(.031,.803,z,.032,.927,1.41,0x5a7385);
       panel(.065,.853,z+.035,.015,.824,1.34,night?0x091b45:warm?0xf3a880:0x72c9ea);
       panel(.081,.854,z+.043,.009,.477,1.32,night?0x1d395a:warm?0xfeddaf:0xdffbff);
       panel(.093,.854,z+.054,.006,.311,1.29,night?0x275467:warm?0x8d6367:0x537b8e);
       for(let p=0;p<5;p++){
         const oz=z+.058+p*.25;
         const point=(h,v)=>[a-side*.105,h,oz+v];
         const top=1.10+.055*(1+sin(j*3+p*2.1));
         quad(night?0x16243d:warm?0x794967:0x346962,point(.857,0),point(top,.146),point(1.01,.268),point(.857,.269));
         if(night)panel(.11,.99,oz+.12,.011,.033,.05,0xfde496);
       }
       panel(.065,.795,z,.116,.063,1.411,beige);
       for(let a=0;a<5;a++)panel(.092+.013*(a%2),.83,z+a*.029,.012,.85,.03,shade(k===2?0x7596ab:beige,a%2?.89:1));
       panel(.067,.813,z+1.358,.065,.909,.059,wall);
       if(j%2===0){
         panel(.54,1.89,z+.85,.02,.043,.15,dark);
         if(!bed)panel(.023,1.93,z+.61,.371,.25,.67,j%4?0x2c5169:0xa9633a);
       }
     }
   }
   for(let j=0;j<=8;j++){
     box(l+.81,2.398,j*2.18,1.74,.018,.015,0x9ea9ac);
     box(-aisle-.021,2.404,j*2.18+.67,.042,.017,.08,steel);
   }
   for(const end of [false,true]){
     const z=end?full-.044:0,panel=(x,y,w,h,offset,c)=>box(x,y,z+(end?-offset:offset),w,h,.04,c);
     panel(l,0,r-l,2.43,0,0xd7d9d7);
     panel(-.54,.012,1.08,2.038,.041,0x637487);
     panel(-.498,.016,.996,1.981,.081,0xc3cfd6);
     panel(-.42,.604,.84,1.33,.124,0x234259);
     panel(-.397,.66,.794,1.208,.166,0x48718d);
     panel(-.024,.021,.048,1.96,.21,0x506a7b);
     panel(-.31,2.093,.62,.14,.055,0x113047);
     for(let j=0;j<7;j++)panel(-.213+j*.066,2.132,.049,.054,.098,j<4?0x5beecb:0xffdb93);
   }
   if(!bed){
     const positions=lux?[-.721,.728,1.60]:tw?[-1.608,-1.085,-.562,.558,1.08]:[-1.28,-.648,.648,1.28];
     const step=lux?1.93:tw?1.03:1.295,sw=lux?.762:tw?.478:.569;
     for(let j=0,cz=1.72;cz<full-1;j++,cz+=step){
       for(const px of positions){
         const col=shade(fabric,.94+.07*cos(cz*.92+px*.78));
         box(px-.112,.012,cz-.05,.224,.35,.277,dark);
         box(px-sw*.47,.30,cz-.135,sw*.94,.093,.594,0x313f4d);
         box(px-sw*.48,.39,cz-.149,sw*.96,.12,.611,col);
         if(lux){
           cushion(px,.79,cz-.246,sw,.929,.18,.08,0xf3e6d3,-.077);
           box(px-sw*.42,.10,cz+.43,sw*.84,.232,.35,0x753d30);
           box(px-sw*.42,.332,cz+.406,sw*.84,.073,.4,0xae7255);
           for(const sign of [-1,1])box(px+sign*sw*.47-.015,.247,cz-.223,.037,.775,.63,0xdbd2c9);
         }
         cushion(px,.886,cz-.117,sw*.959,.879,.117,.075,col,-.108);
         cushion(px,1.229,cz-.144,sw*.86,.294,.156,.047,shade(col,1.18),-.08);
         cushion(px,1.282,cz-.165,sw*.62,.194,.205,.021,white,-.075);
         for(const sign of [-1,1]){
           const a=px+sign*sw*.412;
           box(a-.022,.457,cz-.007,.044,.655,.086,shade(col,.845));
           box(px+sign*sw*.47-.024,.4,cz+.023,.045,.289,.109,steel);
           box(px+sign*sw*.47-.024,.641,cz-.068,.048,.069,.522,0x354659);
           box(px+sign*sw*.47-.024,.706,cz-.068,.048,.011,.522,0x8092ac);
           if(lux)cushion(px+sign*sw*.432,1.179,cz-.075,.105,.315,.19,.041,shade(col,.80));
         }
         if(!lux){
           cushion(px,.822,cz-.148,sw*.73,.328,.047,.021,0xbcc5cd,-.087);
           cushion(px,.822,cz-.155,sw*.66,.296,.022,.014,0xe1e3df,-.087);
           box(px-.035,.952,cz-.178,.07,.029,.018,0x626d7a);
           box(px-sw*.253,.533,cz-.116,sw*.506,.106,.019,0x213349);
           for(let j=0;j<4;j++)box(px-sw*.26,.533+.026*j,cz-.125,sw*.52,.009,.009,steel);
         }
       }
     }
   }else{
     for(const side of [-1,1]){
       const gap=.385*side,xx=side<0?-1.52:.385;
       for(let z=.6,j=0;j<7;j++,z+=2.282){
         box(xx,0,z,1.149,2.301,.066,0xb68a61);
         box(xx,2.26,z,1.139,.066,2.28,0xdbc8ad);
         for(let y of [.37,1.41]){
           box(xx,y-.144,z,1.14,.144,2.228,0x926546);
           box(xx+.03,y,z+.051,1.09,.10,2.058,white);
           cushion(xx+.586,y+.148,z+.22,.71,.147,.324,.048,0xfdfcf1);
           box(xx+.052,y+.1,z+.944,1.062,.106,1.097,0x638b99);
           for(let p=0;p<6;p++)box(xx+.051,y+.205,z+1+p*.156,1.069,.007,.008,0xadc6ce);
           box(xx+.264,y+.622,z+.068,.543,.044,.041,white);
           for(let p=0;p<7;p++)box(gap-.039+.023*(p%2),y+.058,z+1.658+p*.074,.043,.768,.079,p%2?0x42665f:0x769692);
           if(y>1)for(let k=0;k<2;k++)box(gap-.018,y+.221+.092*k,z+.068,.036,.044,1.203,steel);
         }
         for(const a of [z+.075,z+.405])box(gap-.024,.061,a,.053,1.862,.039,steel);
         for(let a=0;a<6;a++)box(gap-.04,.164+a*.243,z+.097,.087,.039,.31,0xbdc6d2);
       }
     }
   }
   return m;
 }

 const hubs=[
  ['南京南','金陵檐影','借用大屋顶与层叠出檐的形态。看柱顶如何将屋盖的荷载分散。'],
  ['北京南','弧顶天光','参考北京南站的椭圆屋盖，用连续弧形桁架表现跨越候车空间的结构。'],
  ['上海虹桥','通透大跨','参考虹桥综合交通枢纽的开阔空间，用成组采光带和分叉柱表现大跨屋盖。']
 ];
 function hall(k,lighting){
   const m=mesh(),{quad,beam,box}=m;
   const steel=0x7992a9,truss=[0xa75c38,0xe3ecf0,0xb1bace][k],floor=[0xbdb7ad,0xa1b2bf,0xb5c3d3][k],glass=lighting===2?0x23446d:0x9cceed;
   const far=58;
   box(-16,-.23,-4,32,.22,far+4,floor);
   for(let i=-14;i<=14;i+=2)box(i,0,-4,.021,.004,far+4,steel);
   for(let j=-4;j<far;j+=2)box(-16,0,j,32,.003,.022,steel);
   const height=x=>k===0?10-Math.abs(x)*.23:k===1?6.2+Math.sqrt(1-(x/20)**2)*5.1:8.26;
   for(const s of [-1,1]){
     box(s*1.97-.14,.005,-4,.28,.005,far+4,0xf1be4e);
     const face=16*s;
     box(face,0,-4,.1,9.5,63,glass);
     for(let j=-4;j<far;j+=2)box(face-.12,0,j,.25,8.36,.084,steel);
     for(let j=1;j<10;j++)box(face-.13,j,-4,.26,.058,62,steel);
     for(let x=0;x<16;x+=2){
       const a=x*s,b=a+2*s,ya=height(a),yb=height(b);
       quad(x===0||x==10?glass:k===0?0xc8a37a:0xcdd4db,[a,ya,-4],[b,yb,-4],[b,yb,far],[a,ya,far]);
       box(a,ya-.18,-4,.088,.1,62,0xf5ffe9);
       for(let j=-4;j<=far;j+=6){
         beam(a,ya,j,b,yb,j,.093,truss);
         beam(a,ya-.82,j,b,yb-.82,j,.084,truss);
         beam(a,ya-.82,j,b,yb,j,.059,steel);
         beam(a,ya,j,b,yb-.82,j,.036,steel);
       }
     }
     for(let j=2;j<=far;j+=6){
       const a=8.8*s;
       box(a-.28,0,j-.28,.56,4.1,.56,0xe1e4e6);
       box(a-.314,0,j-.314,.628,1.11,.628,steel);
       for(const sign of [-1,1]){
         beam(a,3.5,j,a+sign*(k===2?3.7:2.7),height(a+sign*(k===2?3.7:2.7))-.78,j,.188,truss);
         beam(a,3.55,j,a,height(a)-.7,j+sign*2.41,.085,truss);
       }
       if(j>=18&&j<46)for(let row=0;row<3;row++)for(let col=0;col<7;col++){
         const xx=(3.0+col*.662)*s,cz=j+row*1.78;
         box(xx-.05,0,cz,.10,.41,.1,steel);
         box(xx-.295,.41,cz-.22,.59,.105,.515,0x23557b);
         box(xx-.295,.467,cz+.217,.59,.50,.107,0x35648b);
       }
       if(j%12===2&&j>=12){
         box(s>0?2.8:-7.7,3.54,j,4.9,1.025,.29,0x143859);
         for(let p=0;p<9;p++)box((3.1+p*.47)*s-.15,3.78,j-.04,.3,.52,.048,p>3?0xe7faee:0xffd659);
         for(let p of [3,7.4])box(p*s,4.5,j,.051,height(p)-5,.046,steel);
       }
     }
     for(let z of [13,46]){
       for(let p=0;p<6;p++){
         const a=(1.65+p*1.14)*s;
         box(a-.23,0,z,.46,1,1.42,steel);
         box(a-.17,.592,z-.022,.34,.317,.024,0x1f6c64);
         box(a-.124,.73,z-.053,.248,.04,.04,0x84f5c7);
         box(a-.21,.99,z,.42,.051,1.42,0x284754);
       }
       const hue=z<20?0x1c566e:0x154581;
       box(s<0?-8.4:0,2.68,z,8.4,.74,.56,hue);
       for(let p=0;p<7;p++)box(s*(p+.97)-.25,2.84,z-.03,.5,.362,.063,0xd3f8ff);
       for(const x of [1,6])box(x*s-.082,3.2,z+.214,.154,height(x)-3.2,.134,steel);
     }
   }
   for(const z of [-4,58]){
     box(-16,0,z,32,10,.081,glass);
     for(let x=-16;x<=16;x+=2)box(x-.16,0,z-.17,.32,10,.28,steel);
     for(let y=.6;y<11;y+=1.9)box(-16,y,z-.196,32,.119,.45,steel);
   }
   box(-5.4,1.19,53,10.8,4,.39,0x12283e);
   for(let i=0;i<6;i++)for(let j=0;j<10;j++)box(-4.74+j,.58*i+1.48,52.93,.59,.178,.106,i%2?0xfcd568:0x68e3c7);
   return m;
 }
 function walk(initial=0,station=false){
   let k=station?hubs.findIndex(it=>String(initial).includes(it[0])):seats.findIndex(it=>it[0]===initial);
   k=Number.isInteger(initial)?initial:k;
   const titles=(station?hubs:seats).map(v=>v[0]);k=clamp(k,0,titles.length-1);
   const final=station?51:15.9;
   const d=frame(station?'hub13':'interior13',station?'车站漫游':'3D 车厢漫游',station?'STATION　 /　 SPACE':'TRAIN　 /　 INTERIOR',`
    ${tabs('kind',titles,k)}
    <div class="m13Stage"><canvas aria-label="拖动改变观察方向"></canvas>
     <div class="m13Legend"></div><button data-full aria-label="切换大画面">全屏</button>
     <span class="m13Hint">拖动环视 · 滑杆移动</span>
    </div>
    <div class="m13Row">
     <button data-walk>漫游</button>${slider('walk','漫游位置',final,0,.02)}
     <button data-reset>复位</button>
    </div>
    ${tabs('spot',station?['进站','闸机','候车区','检票口']:['过道','坐席视角','看窗外','回头看'])}
    <div class="m13Move"><span>自由移动</span><button data-move="left">左移</button><button data-move="right">右移</button><button data-move="back">后退</button><button data-move="go">前进</button></div>
    ${tabs('lamp',['日光','暖灯','夜灯'])}
    <div class="m13Text"></div>
   `);
   const q=s=>d.querySelector(s),c=q('canvas'),bar=q('input'),btn=q('[data-walk]');
   let playing=false,scene,cam,lamp=0,last=0,id=0,drag,refine,dirty=true,quick=false,spot=0;
   function set(group,pos){d.querySelectorAll('[data-'+group+']').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset[group])===pos)));}
   function pause(){playing=false;btn.textContent='漫游';last=0;}
   function reset(which=0){
     pause();spot=which;
     cam={x:0,y:station?1.69:1.445,z:station?1.25:.72,yaw:0,pitch:station?.012:-.118,lens:station?.96:1};
     if(station){
       cam.z=[.65,9.6,20.76,40.3][which];cam.yaw=[0,.24,.71,.1][which];
     }else if(which===1||which===2){
       const step=[1.93,1.295,1.03,2.282][k];
       cam.x=[1.59,1.28,1.08,.992][k];cam.y=k===3?.97:1.16;
       cam.z=k===3?3.71:1.72+step*3+.245;cam.yaw=which===2?1.20:-.23;cam.pitch=-.066;
     }else if(which===3){cam.z=14.6;cam.yaw=PI;}
     set('spot',which);askDraw();
   }
   function explain(){
     q('.m13Legend').textContent=station?titles[k]+'站 · 概念示意':titles[k]+'　'+seats[k][1];
     q('.m13Text').innerHTML=station?
       `<h3>${hubs[k][1]}</h3><p>${hubs[k][2]}</p><small>为观察建筑形态而创作，闸机、座椅和步行顺序均为示意，不可用于实际导航。</small>
        <div class="m13Row"><button data-guide>查看车站指南</button><button data-photo>车站资料</button></div>`:
       `<h3>${seats[k][2]}</h3><p>${seats[k][3]}</p><small>通用布局与灯光示意。实际座椅、间距和服务设施因车型而异。可自由观察，未模拟碰撞。</small>`;
   }
   function askDraw(fast=false){
     if(!d.open)return;
     quick=fast;
     if(!id)id=requestAnimationFrame(paint);
     if(fast){clearTimeout(refine);refine=setTimeout(()=>askDraw(),170);}
   }
   function paint(now){
     id=0;if(!d.open||!d.isConnected)return;
     if(playing&&last&&now-last<50){askDraw();return;}
     if(playing){
       cam.z+=Math.min(.18,(now-(last||now))*.001)*(station?2.3:1);
       if(cam.z>=final){cam.z=final;pause();}else last=now;
     }
     if(dirty){scene=station?hall(k,lamp):coach(k,lamp);dirty=false;}
     bar.value=cam.z;
     draw(c,scene,cam,lamp,playing||quick);
     if(playing)askDraw();
   }
   function resize(){askDraw();}
   function vis(){if(document.hidden)pause();}
   window.addEventListener('resize',resize);document.addEventListener('visibilitychange',vis);
   d.addEventListener('close',()=>{clearTimeout(refine);cancelAnimationFrame(id);window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',vis);scene=null;c.width=c.height=1;},{once:true});
   c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,cam.yaw,cam.pitch];};
   c.onpointermove=e=>{if(!drag)return;cam.yaw=drag[2]-(e.clientX-drag[0])*.009;cam.pitch=clamp(drag[3]+(e.clientY-drag[1])*.007,-1.14,1.17);askDraw(true);};
   c.onlostpointercapture=()=>{drag=null;askDraw();};
   bar.oninput=()=>{pause();cam.z=+bar.value;askDraw(true);};
   d.onclick=e=>{
     const b=e.target.closest('button');if(!b)return;
     const {kind,walk,spot,move,lamp:val,reset:home,full,guide,photo}=b.dataset;
     if(kind!=null){k=+kind;dirty=true;set('kind',k);reset();explain();}
     else if(val!=null){lamp=+val;set('lamp',lamp);dirty=true;}
     else if(spot!=null)reset(+spot);
     else if(move){
       pause();
       const side=move==='left'?-1:move==='right'?1:0,forward=move==='go'?1:move==='back'?-1:0;
       const stride=station?1.21:.234;
       cam.x=clamp(cam.x+stride*(side*cos(cam.yaw)+forward*sin(cam.yaw)),station?-14.2:[-1.19,-1.5,-1.8,-1.5][k],station?14.2:[1.84,1.5,1.31,1.5][k]);
       cam.z=clamp(cam.z+stride*(-side*sin(cam.yaw)+forward*cos(cam.yaw)),.33,final);set('spot',-1);
     }else if(walk!=null){
       if(playing)pause();else{if(cam.z>=final)reset();playing=true;btn.textContent='暂停';}
     }else if(home!=null)reset();
     else if(full!=null){b.textContent=d.classList.toggle('m13Full')?'还原':'全屏';d.scrollTop=0;}
     else if(guide!=null){pause();openInside08(titles[k]);}
     else if(photo!=null){pause();openStationHub(titles[k]);}
     askDraw();
   };
   reset();explain();
 }

 const lengths=[208.95,209.06,203,208.95,29.2,21.1,17.516,25.5];
 const source=i=>i<4?'https://www.china-emu.cn/Trains/Model/'+['CR400AF-1','CR400BF-1','CRH380A','CR300AF-1'][i]+'/':'https://zh.wikipedia.org/wiki/'+encodeURIComponent(['前进型蒸汽机车','东风4B型柴油机车','韶山8型电力机车','中国铁路25B型客车'][i-4]);
 function preview(canvas,model,opts={}){
   const name=String(model||'').toUpperCase().replace('25B型','25B 型');
   const index=models.findIndex(n=>name===n||name.startsWith(n+'-'));
   if(index<0||!canvas?.getContext)return false;
   return openMuseum08(models[index],{floating:true,single:true,zoom:index<4?.86:.96,...opts,canvas});
 }
 function compare(index=0){
   const d=frame('size13','同比例对比','TRAIN　 /　 SCALE',`<div class="m13Pair">${ask('A',index)}${ask('B',index===0?1:0)}</div>
   <div class="m13Scale"></div><div class="m13Text"></div>`);
   const draw=()=>{
     const [a,b]=Array.from(d.querySelectorAll('select'),s=>+s.value),width=Math.max(180,d.querySelector('.m13Scale').clientWidth);
     const longest=Math.max(lengths[a],lengths[b]),pixels=width*.91/longest;
     const area=d.querySelector('.m13Scale');
     area.innerHTML=[a,b].map((i,j)=>`<article><div><b>${models[i]}</b><span>${lengths[i]} m</span></div><canvas aria-label="${models[i]}侧视"></canvas><small>${i<4?'8 辆整列':i===4?'含煤水车 · 约长':'单车'}　·　${sourceLink(source(i),'参数来源')}</small></article>`).join('');
     Array.from(area.querySelectorAll('canvas')).forEach((c,j)=>{
       const i=j?b:a,pp=Math.min(3,1960/width);
       preview(c,models[i],{single:i>=4,all:i<4,ortho:true,factor:pp,yaw:0,pitch:.012,scale:2*pixels*pp});
       const g=c.getContext('2d'),h=c.height;
       const L=lengths[i]*pixels*pp,x=(c.width-L)/2;
       g.strokeStyle='#75dbf1';g.lineWidth=1.1*pp;g.beginPath();g.moveTo(x,h*.88);g.lineTo(x+L,h*.88);
       for(const u of [x,x+L]){g.moveTo(u,h*.83);g.lineTo(u,h*.93);}g.stroke();
     });
     d.querySelector('.m13Text').innerHTML=`<h3>长度相差 ${Number(Math.abs(lengths[a]-lengths[b]).toFixed(3))} 米</h3>
      <p>两车按相同米尺居中，标尺表示代表型号的总长。相差不足一个像素时，车身可能看起来一样长。</p>
      <small>动车组按整列，机车与客车按单车。数据用于外形比较，不反映载客量。</small>`;
   };
   d.onchange=draw;draw();window.addEventListener('resize',draw);d.addEventListener('close',()=>window.removeEventListener('resize',draw),{once:true});
 }
 function open(){
   const d=frame('museum13','列车博物馆','TRAIN MUSEUM　 /　 3D',`
    <button class="m13Hero" data-visit="0"><canvas aria-label="CR400AF 车头"></canvas><small>01　 /　 CR400AF</small><strong>车体展厅 ↗</strong></button>
    <div class="m13Grid">${[['车厢漫游','商务 · 一等 · 二等 · 卧铺'],['漫游车站','南京南 · 北京南 · 上海虹桥'],['铁路科技','轮轨 · 牵引 · 气动'],['车型进化史','蒸汽时代 → CR450'],['同比例对比','按米尺比较代表车型'],['桌面列车','相机与照片合成'],['驾驶室','京沪印象模拟'],['动车组图鉴','车型家族 · 编组 · 动态展台']].map(([title,desc],i)=>`<button data-visit="${i+1}"><small>0${i+2}　／</small><b>${title}</b><span>${desc}</span></button>`).join('')}</div>
   `);
   const list=[()=>openMuseum08('CR400AF'),()=>walk(),()=>walk(0,true),science,history,()=>compare(),desk,openCab12,()=>openFleet15()];
   d.onclick=e=>{const b=e.target.closest('[data-visit]');if(b)list[+b.dataset.visit]();};
   preview(d.querySelector('canvas'),'CR400AF',{single:false,floating:false,zoom:1,pitch:.22});
 }

 function science(){
   const names=['轮轨关系','电力牵引','空气动力'];
   const notes=[
    ['滚动接触','轮对旋转一周，理想无滑动下前进一个轮周。留意转动的亮点与下方刻度。钢轨与踏面承担主要接触，轮缘在需要时辅助导向。'],
    ['从电能到车轮','接触网通过受电弓向列车供电，经变压、变流后驱动牵引电机。亮点表示能量传递的方向。'],
    ['流线型车头','列车前进时，车头前方的空气被分开。细长、平顺的外形可以减小压力突变。曲线只说明绕流方向。']
   ];
   const d=frame('tech13','铁路科技','RAIL　 /　 LAB',tabs('topic',names)+`<div class="m13Stage"><canvas aria-label="铁路原理动画"></canvas></div><div class="m13Row"><button data-on>播放</button>${slider('phase','演示进度',1000,0)}</div><div class="m13Text"></div>`);
   const c=d.querySelector('canvas'),g=c.getContext('2d'),play=d.querySelector('[data-on]'),input=d.querySelector('input');
   c.width=860;c.height=624;c.style.height='auto';
   const nose=document.createElement('canvas');nose.width=740;nose.height=286;
   preview(nose,'CR400AF',{yaw:0,pitch:0,factor:1});
   let scene=0,t=.18,active=!few(),last=0,id;
   function render(now=0){
     if(!d.open||!d.isConnected)return;
     cancelAnimationFrame(id);play.textContent=active?'暂停':'播放';
     if(active){if(last&&now)t=(t+Math.min(70,now-last)*.00017)%1;last=now;id=requestAnimationFrame(render);}
     input.value=Math.round(t*1000);
     const label=(s,x,y,size=14,color='#bcdcf3')=>{g.fillStyle=color;g.font='bold '+size+'px system-ui';g.textAlign='center';g.fillText(s,x,y);};
     const disc=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,tau);g.fill();};
     const line=(points,col,width=1)=>{g.strokeStyle=col;g.lineWidth=width;g.beginPath();points.forEach(([x,y])=>g.lineTo(x,y));g.stroke();};
     const cyan='#7ff7e6',gold='#ffca72';
     g.setTransform(2,0,0,2,0,0);g.fillStyle='#0b1c33';g.fillRect(0,0,430,312);
     for(let i=0;i<430;i+=24){line([[i,0],[i,312]],'#15314c');line([[0,i],[430,i]],'#15314c');}
     if(scene===0){
       line([[0,238],[430,238]],'#678ba3',20);line([[0,227],[430,227]],'#ecf5ff',4);
       for(let i=0;i<=13;i++){const x=(i+1)*38-(t*tau*82)%38;line([[x,252],[x,262]],cyan,3);}
       disc(215,143,82,'#c8daea');disc(215,143,73,'#4f7094');disc(215,143,62,'#1c3650');
       for(let i=0;i<8;i++){
         const u=tau*(i/8+t);
         line([[215,143],[215+62*cos(u),143+62*sin(u)]],'#537694',8);
       }
       disc(215,143,27,'#9ab3c7');disc(215,143,14,'#273c54');
       disc(215-77*sin(t*tau),143+77*cos(t*tau),7,gold);
       label('轮对旋转　↻',215,36);label('钢轨',55,208);label('相对移动　←',215,291);
       disc(215,225,5,cyan);
     }else if(scene===1){
       line([[8,56],[422,56]],gold,3);label('接触网',109,40);label('受电弓',312,99);
       line([[179,60],[249,60]],'#e1e7eb',6);line([[216,61],[274,96],[207,130]],'#e5895a',5);
       line([[54,136],[376,136],[376,212],[54,212],[54,136]],'#8dc8df',2);
       for(const x of [118,310]){disc(x,243,29,'#597690');disc(x,243,22,'#1a3a52');line([[x,243],[x+20*cos(t*tau*4),243+20*sin(t*tau*4)]],cyan,4);}
       for(const [x,title] of [[116,'变压'],[215,'变流'],[310,'电机']]){g.fillStyle='#214c6c';g.fillRect(x-34,153,68,44);label(title,x,181,16,cyan);}
       const flow=[[216,60],[274,96],[207,130],[116,130],[116,175],[215,175],[310,175],[310,243]];
       line(flow,'#9dd5fa55',3);for(let i=0;i<7;i++){const a=flow[i],b=flow[i+1];disc(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,4,gold);}
       label('牵引电机驱动车轮',215,301);
     }else{
       g.drawImage(nose,78,97,408,157);
       for(let j=0;j<6;j++){
         const y=x=>198-j*19-79/(1+Math.exp(-(x-157)*.034));
         const p=Array.from({length:55},(_,i)=>[i*8,y(i*8)]);
         line(p,'#51c9dc88',1.7);
         for(let i=0;i<4;i++){const x=(i+t)*110;disc(x,y(x),3,cyan);}
       }
       label('来流方向　→',77,68);label('←　列车行驶方向',215,286);
     }
   }
   function choose(i){
     scene=i;d.querySelectorAll('[data-topic]').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
     d.querySelector('.m13Text').innerHTML=`<h3>${notes[i][0]}</h3><p>${notes[i][1]}</p><small>原理动画 · 未进行工程仿真</small>`;render();
   }
   d.addEventListener('close',()=>cancelAnimationFrame(id),{once:true});
   d.querySelectorAll('[data-topic]').forEach((b,i)=>b.onclick=()=>choose(i));
   play.onclick=()=>{active=!active;render();};input.oninput=()=>{active=false;t=+input.value/1000;render();};choose(0);
 }
 function history(){
   const data=[
     ['1956','前进型的前身',4,'我国开始试制国产大功率干线蒸汽机车，锅炉产生蒸汽，再通过活塞和连杆带动车轮。'],
     ['1980 年代','东风4B',5,'柴油机驱动发电机，再通过牵引电机驱动车轮。干线内燃牵引逐步普及。'],
     ['1990 年代','韶山8',6,'电力机车牵引旅客列车，电气化与铁路提速相互促进。'],
     ['2010','CRH380A',2,'和谐号高速动车组家族的代表之一，采用动力分散布局。'],
     ['2017','复兴号',0,'中国标准动车组投入运营。CR400AF 和 CR400BF 分别以红色和金色饰带为代表。'],
     ['2020','CR300AF',3,'时速 250 公里级复兴号进一步丰富了动车组家族。'],
     ['2024','CR450 样车',8,'CR450AF、CR450BF 样车于 2024 年 12 月亮相。样车展示与常态商业运营分开看待。']
   ];
   const d=frame('history13','车型进化史','TRAIN　 /　 TIMELINE',`<div class="m13Stage"></div><div class="m13Row"><button data-prev>上一代</button>${slider('year','时代',6,0)}<button data-next>下一代</button></div><div class="m13Text"></div>`);
   const bar=d.querySelector('input'),stage=d.querySelector('.m13Stage');
   function show(){
     const [year,title,i,copy]=data[+bar.value],photo=photos.CR450AF;
     stage.innerHTML=i===8&&photo?`<img src="${photo.img}" alt="CR450AF 资料图">`:i===8?'':`<canvas style="height:260px"></canvas>`;
     if(i<8)preview(stage.querySelector('canvas'),models[i],{single:i>3,floating:false});
     const cite=i<8?source(i):'https://www.china-emu.cn/Trains/Model/Detail-9001-101-S.html';
     d.querySelector('.m13Text').innerHTML=`<h3>${year}　${title}</h3><p>${copy}</p>
      ${i===8&&photo?'<p>'+esc(photo.author)+' · '+sourceLink(photo.licUrl||photo.page,photo.license)+' · '+sourceLink(photo.page,'实拍来源')+'</p>':''}
      <small>代表性阶段 · ${sourceLink(cite,'车型资料')}</small>`;
     d.querySelector('[data-prev]').disabled=bar.value==='0';d.querySelector('[data-next]').disabled=bar.value==='6';
   }
   bar.oninput=show;d.querySelector('[data-prev]').onclick=()=>{bar.stepDown();show();};d.querySelector('[data-next]').onclick=()=>{bar.stepUp();show();};show();
 }
 function desk(){
   const d=frame('desk13','桌面列车','MODEL　 /　 PHOTO',`${ask('model',0)}
    <div class="m13Stage"><canvas aria-label="照片叠加预览，可拖动车身"></canvas></div>
    <div class="m13Row"><button data-take>拍照</button><button data-pick>选照片</button>${!window.RailAndroid&&navigator.mediaDevices?.getUserMedia?'<button data-live>实时取景</button>':''}</div>
    <div class="m13Row">大小${slider('zoom','大小',140,79)} 角度${slider('yaw','角度',360,136)}</div>
    <div class="m13Row"><button data-reset>复位</button><button data-save>分享合成图</button></div>
    <input hidden type="file" accept="image/jpeg,image/png,image/webp">
    <div class="m13Text"><p>拍摄桌面或导入一张照片，拖动放置，调整朝向与大小。仅在本机合成，无空间锚定或真实比例测量。</p><small role="status">相机仅在点击后启动。分享前请检查背景隐私。</small></div>`);
   const q=s=>d.querySelector(s),c=q('canvas'),g=c.getContext('2d'),fg=document.createElement('canvas'),status=q('[role=status]'),file=q('input[type=file]'),cam=q('[data-live]');
   fg.width=840;fg.height=394;c.width=840;c.height=920;c.style.height='auto';
   const zoom=q('[data-range=zoom]'),angle=q('[data-range=yaw]'),select=q('select'),cache=new Map();
   let x=.5,y=.6,photo=null,stream=null,id=0,drag,texture=true,seq=0;
   function draw(){
     if(!d.open||!d.isConnected)return;
     if(texture){
       preview(fg,models[+select.value],{cache,factor:1,yaw:(+angle.value-180)*PI/180,pitch:.23,ortho:true,scale:54});
       texture=false;
     }
     const W=c.width,H=c.height;
     const b=g.createLinearGradient(0,0,0,H);b.addColorStop(0,'#17486a');b.addColorStop(.44,'#4f9cae');b.addColorStop(.45,'#244462');b.addColorStop(1,'#061427');
     g.fillStyle=b;g.fillRect(0,0,W,H);
     if(photo){
       const a=photo.videoWidth||photo.width,h=photo.videoHeight||photo.height;
       if(a&&h){const f=Math.max(W/a,H/h);g.drawImage(photo,(W-a*f)/2,(H-h*f)/2,a*f,h*f);}
     }
     const z=Math.max(.15,+zoom.value/100);
     g.save();g.translate(x*W,y*H);g.scale(z,z);g.shadowColor='#030d1ee3';g.shadowBlur=23;g.shadowOffsetY=20;
     g.drawImage(fg,-420,-197);g.restore();g.fillStyle='#06192ce0';g.fillRect(0,H-60,W,60);
     g.font='bold 28px system-ui';g.fillStyle='white';g.fillText('铁程 · '+models[+select.value]+'　模型合成示意',20,H-20);
   }
   function request(){if(!id)id=requestAnimationFrame(()=>{id=0;draw();if(stream)request();});}
   function stop(){
     seq++;
     if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;photo=null;}
     if(cam)cam.textContent='实时取景';
   }
   async function use(read){
     stop();const ticket=seq;
     try{
       const data=await read();if(!d.open||ticket!==seq)return;
       const pic=new Image();pic.src=await jpeg08(data);await pic.decode();
       if(!d.open||ticket!==seq)return;
       photo=pic;request();status.textContent='已导入，仅本机可见。';
     }catch{status.textContent='未导入照片。可使用 8 MB 内的 JPEG、PNG 或 WebP。';}
   }
   const pick=take=>{
     const name=take?'takePhoto':'chooseImage';
     if(window.RailAndroid?.[name])return use(()=>native08(name));
     if(take)file.setAttribute('capture','environment');else file.removeAttribute('capture');
     file.value='';file.click();
   };
   q('[data-take]').onclick=()=>pick(true);q('[data-pick]').onclick=()=>pick(false);
   file.onchange=()=>{if(file.files?.length)use(()=>read08(file.files[0]));};
   if(cam)cam.onclick=async()=>{
     if(stream){stop();request();return;}
     const ticket=++seq;
     try{
       const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
       if(!d.open||document.hidden||ticket!==seq){s.getTracks().forEach(t=>t.stop());return;}
       stream=s;photo=document.createElement('video');photo.muted=true;photo.playsInline=true;photo.srcObject=s;await photo.play();
       cam.textContent='停止取景';request();
     }catch{stop();status.textContent='实时取景不可用，可改用照片。';}
   };
   c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drag=[x,y,e.clientX,e.clientY];};
   c.onlostpointercapture=()=>drag=null;
   c.onpointermove=e=>{if(!drag)return;x=clamp(drag[0]+(e.clientX-drag[2])/c.clientWidth,0,1);y=clamp(drag[1]+(e.clientY-drag[3])/c.clientHeight,.01,.92);request();};
   zoom.oninput=request;angle.oninput=()=>{texture=true;request();};select.onchange=()=>{cache.clear();texture=true;request();};
   q('[data-reset]').onclick=()=>{x=.5;y=.6;zoom.value=79;angle.value=136;texture=true;request();};
   q('[data-save]').onclick=()=>{draw();const pic=c.toDataURL('image/png');if(window.RailAndroid?.shareCardImage)RailAndroid.shareCardImage(pic);else download08(pic,'铁程-桌面列车.png');};
   function vis(){if(document.hidden)stop();request();}
   document.addEventListener('visibilitychange',vis);
   d.addEventListener('close',()=>{stop();photo=null;cache.clear();cancelAnimationFrame(id);document.removeEventListener('visibilitychange',vis);},{once:true});request();
 }

 return {open,walk,compare,preview,desk};
})();
function openMuseum13(){museum13.open();}
function openInterior13(seat=0){museum13.walk(seat);}
function openHub13(hub=0){museum13.walk(hub,true);}
function showcase13(canvas,model){return museum13.preview(canvas,model);}

