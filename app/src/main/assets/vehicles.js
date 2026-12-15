/* The lead car skin is a surface of revolution with model-specific sections.
   Its painted texture wraps across both cheeks and the top of the nose. */
const exhibitTypes = {
 CR400AF:{name:'复兴号 · 红神龙',note:'银灰车身上，红色腰线沿车鼻两侧上挑，前灯细长。',accent:'#ad2739',
 sections:[[-6.1,.38,.51,.12],[-5.98,.31,.61,.34],[-5.62,.30,.74,.53],[-5.1,.30,.92,.65],[-4.56,.30,1.24,.72],[-4.08,.30,1.57,.77],[-3.62,.30,1.75,.8],[-3.22,.30,1.81,.82],[5.9,.30,1.81,.82]]},
 CR400BF:{name:'复兴号 · 金凤凰',note:'黑色前窗向下收尖，金色饰带沿窗缘展开，车鼻较为饱满。',accent:'#bc873e',
 sections:[[-6.1,.33,.57,.24],[-6.02,.29,.71,.40],[-5.77,.29,.89,.55],[-5.46,.29,1.09,.66],[-5.08,.29,1.39,.71],[-4.74,.29,1.64,.76],[-4.3,.29,1.78,.81],[-3.91,.29,1.82,.82],[5.9,.29,1.82,.82]]},
 CRH380A:{name:'和谐号 · CRH380A',note:'低矮的长车鼻与驾驶室平滑相接，白色车身配蓝色腰线。',accent:'#24568f',
 sections:[[-6.1,.36,.47,.09],[-5.92,.29,.56,.34],[-5.56,.27,.67,.50],[-4.99,.27,.81,.62],[-4.44,.27,.96,.67],[-4.00,.27,1.20,.71],[-3.57,.27,1.53,.76],[-3.17,.27,1.72,.80],[-2.73,.27,1.78,.82],[5.9,.27,1.78,.82]]}
};
let exhibitAngle='close',exhibitPart='window';
const exhibitPresets={close:[-.78,.25],oblique:[-1.01,.22],front:[-Math.PI/2,.055],side:[0,.035]};
function trainSkin(key){
 const af=key==='CR400AF',bf=key==='CR400BF',crh=!af&&!bf,ink=exhibitTypes[key].accent;
 const c=document.createElement('canvas');c.width=2048;c.height=512;
 const p=c.getContext('2d',{willReadFrequently:true}),half=c.height/2;
 // Texture coordinates are longitudinal metres and radians around the shell.
 const X=x=>(x+6.1)/12*2047,Y=a=>half+a/Math.PI*255;
 const fill=(color,fn)=>{p.beginPath();fn();p.closePath();p.fillStyle=color;p.fill();};
 const m=(x,a)=>p.moveTo(X(x),Y(a)),l=(x,a)=>p.lineTo(X(x),Y(a));
 const b=(x1,a1,x2,a2,x3,a3)=>p.bezierCurveTo(X(x1),Y(a1),X(x2),Y(a2),X(x3),Y(a3));
 const poly=(color,points)=>fill(color,()=>{m(...points[0]);points.slice(1).forEach(t=>l(...t));});
 const rr=(x,a,w,h,r,color)=>{
  p.fillStyle=color;p.beginPath();
  if(p.roundRect)p.roundRect(X(x),Y(a),w*2047/12,h*255/Math.PI,r);
  else p.rect(X(x),Y(a),w*2047/12,h*255/Math.PI);
  p.fill();
 };
 p.fillStyle=af?'#d7d9da':bf?'#e9e8e2':'#edeeeb';p.fillRect(0,0,c.width,c.height);
 for(const side of [1,-1]){
  p.save();if(side<0){p.translate(0,512);p.scale(1,-1);}
  const cab=af?-3.55:bf?-4.13:-3.08;
  poly(af?'#82878d':'#b6b9b5',[[-6.1,2.19],[5.9,2.19],[5.9,3.15],[-6.1,3.15]]);
  // The metallic nose fairing of the 380A curves up toward the cab.
  if(crh)fill('#c2c7ca',()=>{m(-6.1,0);l(cab+.18,0);b(cab+.16,.54,cab-.33,.90,-4.18,1.21);b(-4.90,1.60,-5.55,1.83,-6.10,2.05);});
  // Passenger window ribbon and its reflection.
  fill(af?'#51565d':crh?'#35424a':'#595a5a',()=>{m(cab-.43,1.73);b(cab-.17,1.64,cab+.15,1.12,cab+.77,1.11);l(5.9,1.11);l(5.9,1.67);b(cab+.7,1.67,cab+.4,1.64,cab-.43,1.73);});
  const waist=crh?1.61:1.70;
  fill(ink,()=>{m(af?-5.76:bf?-5.52:-5.86,af?1.92:bf?1.03:1.80);b(cab-.76,af?1.75:1.47,cab-.70,af?1.27:1.64,cab+.28,waist);l(5.9,waist);l(5.9,waist+(crh?.135:.065));l(cab+.25,waist+(crh?.135:.065));b(cab-.50,af?1.40:1.82,cab-.68,af?1.80:1.55,af?-5.76:bf?-5.52:-5.86,af?1.92:bf?1.03:1.80);});
  const front=af?-4.96:bf?-5.64:-4.05,back=af?-3.7:bf?-4.31:-3.18;
  // A continuous front mask on the BF wraps further toward the coupler.
  fill(bf?'#22252a':'#363c44',()=>{m(front,0);b(front+.02,.44,front+.32,.76,back+.05,.97);l(back+.15,.68);b(back+.11,.43,back+.06,.22,back+.04,0);});
  fill('#40535e',()=>{m(front+(bf?.40:.09),.045);b(front+.28,.45,back-.43,.61,back-.09,.72);l(back+.02,.60);b(back-.03,.29,back-.08,.19,back-.09,.045);});
  fill('#72828b',()=>{m(back-.24,.075);b(back-.15,.30,back-.16,.49,back-.1,.63);l(back+.0,.60);b(back-.05,.29,back-.08,.19,back-.09,.075);});
  poly('#29343c',[[back+.15,.87],[back+.62,1.02],[back+.65,1.38],[back+.21,1.27]]);
  const lamp=af?-5.27:bf?-5.62:-4.19,angle=bf?.75:crh?1.10:.91;
  fill('#353b40',()=>{m(lamp,angle+.16);b(lamp+.05,angle-.12,lamp+.24,angle-.34,lamp+.47,angle-.42);b(lamp+.35,angle-.12,lamp+.19,angle+.19,lamp,angle+.16);});
  fill('#f2e9c9',()=>{m(lamp+.065,angle+.08);b(lamp+.14,angle-.11,lamp+.23,angle-.22,lamp+.35,angle-.29);b(lamp+.26,angle-.10,lamp+.16,angle+.07,lamp+.065,angle+.08);});
  // Front coupler cover and the lower nose seam.
  p.strokeStyle='#858d8f';p.lineWidth=1.65;p.beginPath();m(-5.61,0);b(-5.55,.64,-5.51,1.03,-5.57,1.39);b(-5.61,1.62,-5.72,1.83,-5.83,2.01);p.stroke();
  p.strokeStyle='#7c8589';p.lineWidth=1.6;p.beginPath();m(-6.1,1.57);b(-5.91,1.54,-5.73,1.53,-5.60,1.65);l(-5.53,2.32);p.stroke();
  const door=cab+1.00;
  rr(door,.99,.36,1.13,4,'#7a8082');rr(door+.018,1.015,.324,1.08,4,crh?'#e6e7e2':'#d3d2cb');
  rr(door+.063,1.16,.23,.36,5,'#263b46');
  for(let x=door+.58;x<5.4;x+=.55){
   rr(x,1.18,.42,.38,6,'#1f2c35');rr(x+.02,1.208,.38,.24,5,'#405560');
  }
  if(bf)poly('#c29a63',[[cab+.13,1.78],[5.9,1.78],[5.9,1.804],[cab+.15,1.804]]);
  p.save();p.translate(X(cab+2.0),Y(1.99));if(side===1)p.scale(1.28,1);else p.scale(1.28,-1);
  p.fillStyle='#464d52';p.font='italic bold 14px sans-serif';p.fillText(crh?'和谐号':'复兴号',0,3);p.restore();
  p.restore();
 }
 return p.getImageData(0,0,c.width,c.height).data;
}
function drawExhibit(canvas,key,interactive){
 const profiles=exhibitTypes[key].sections,tex=trainSkin(key);
 const ctx=canvas.getContext('2d'),buffer=document.createElement('canvas'),raster=buffer.getContext('2d');
 const verts=[],tris=[];
 function vertex(x,y,z,u,v,light){verts.push({x,y,z,u,v,light});return verts.length-1;}
 function quad(a,b,c,d,color){tris.push([a,b,c,color],[a,c,d,color]);}
 function block(x,y,z,dx,dy,dz,color){
  const a=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]].map(([i,j,k])=>vertex(x+i*dx,y+j*dy,z+k*dz,0,0,1));
  for(const q of [[0,1,2,3],[4,5,6,7],[0,4,7,3],[1,5,6,2],[3,2,6,7],[0,1,5,4]])quad(...q.map(i=>a[i]),color);
 }
 function dims(x){
  let j=0;while(j+2<profiles.length&&profiles[j+1][0]<x)j++;
  const a=profiles[j],b=profiles[j+1],t=Math.min(1,Math.max(0,(x-a[0])/(b[0]-a[0])));
  return a.slice(1).map((v,i)=>v+(b[i+1]-v)*t);
 }
 const signed=(n,k)=>Math.sign(n)*Math.pow(Math.abs(n),k);
 function shell(x,a){
  const [bottom,top,r]=dims(x), blend=Math.min(1,(x+6.1)/2.0);
  return [x,(top+bottom)/2+signed(Math.cos(a),.87-.19*blend)*(top-bottom)/2,signed(Math.sin(a),.94-.34*blend)*r];
 }
 const sections=[...new Set(profiles.map(s=>s[0]).concat(Array.from({length:48},(_,i)=>-6.1+i*.25)))].sort((a,b)=>a-b);
 const rings=sections.map(x=>Array.from({length:65},(_,i)=>{
  const a=(i/64*2-1)*Math.PI,[px,py,pz]=shell(x,a);
  const before=shell(Math.max(-6.1,x-.025),a),after=shell(Math.min(5.9,x+.025),a);
  const lo=shell(x,a-.012),hi=shell(x,a+.012),dy=hi[1]-lo[1],dz=hi[2]-lo[2],dx=after[0]-before[0];
  const nx=(after[1]-before[1])*dz-(after[2]-before[2])*dy,ny=-dx*dz,nz=dx*dy;
  const len=Math.hypot(nx,ny,nz)||1,lit=(nx*.37-ny*.83-nz*.29)/len;
  return vertex(px,py,pz,(x+6.1)/12*2047,(a/Math.PI+1)*255.5,.76+.24*lit);
 }));
 for(let j=1;j<rings.length;j++)for(let i=0;i<64;i++)quad(rings[j-1][i],rings[j][i],rings[j][i+1],rings[j-1][i+1]);
 for(let [j,color] of [[0,key==='CR400AF'?0xb7babc:key==='CR400BF'?0xcacac6:0xaeb4b7],[rings.length-1,0x869091]]){
  const v=vertex(sections[j],(dims(sections[j])[0]+dims(sections[j])[1])/2,0,0,0,1);
  for(let i=0;i<64;i++)tris.push([v,rings[j][i],rings[j][i+1],color]);
 }
 block(-1.85,.15,-.56,4.6,.18,1.12,0x414a4b);
 for(const bogie of [-2.72,4.22]){
  block(bogie-.65,.18,-.31,1.30,.18,.62,0x3b4447);
  for(const x of [bogie-.59,bogie+.59])for(const z of [-.367,.367]){
   const disk=vertex(x,.236,z,0,0,1),rim=[];
   for(let i=0;i<24;i++)rim.push(vertex(x+.235*Math.cos(i*Math.PI/12),.236+.235*Math.sin(i*Math.PI/12),z,0,0,.94));
   for(let i=0;i<24;i++)tris.push([disk,rim[i],rim[(i+1)%24],0x333c40]);
  }
 }
 let yaw,pitch,zoom=1,drag=null,frame=0,closeup=false,img,depth;
 function position(mode){closeup=mode==='close';[yaw,pitch]=exhibitPresets[mode]||exhibitPresets.oblique;if(closeup&&key==='CR400BF')yaw=-Math.PI-yaw;}
 position(exhibitAngle);
 function render(){
  frame=0;const W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;
  const d=Math.min(devicePixelRatio||1,document.body.classList.contains('eco11')?1:1.75,1152/W),w=Math.max(1,Math.round(W*d)),h=Math.max(1,Math.round(H*d));
  if(!img||canvas.width!==w||canvas.height!==h){
   canvas.width=buffer.width=w;canvas.height=buffer.height=h;
   img=raster.createImageData(w,h);depth=new Float32Array(w*h);
  }else{ctx.clearRect(0,0,w,h);img.data.fill(0);}
  const sy=Math.sin(yaw),cy=Math.cos(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  function project(x,y,z){
   const depth=x*sy+z*cy,vertical=y-.86,dist=depth*cp+vertical*sp,k=18/(18-dist);
   return [(x*cy-z*sy)*k,(vertical*cp-depth*sp)*k,dist];
  }
  const pp=verts.map(v=>project(v.x,v.y,v.z));
  let left=Infinity,right=-Infinity,low=Infinity,high=-Infinity;
  for(let i=0;i<pp.length;i++){if(closeup&&verts[i].x>-2.7)continue;const [x,y]=pp[i];left=Math.min(left,x);right=Math.max(right,x);low=Math.min(low,y);high=Math.max(high,y);}
  const scale=Math.min(w*.89/(right-left),h*.70/(high-low))*zoom;
  const ox=w/2-(left+right)*scale/2,oy=h*.51+(high+low)*scale/2;
  const screen=pp.map(([x,y,z])=>[ox+x*scale,oy-y*scale,z]);
  function point(x,y,z){const p=project(x,y,z);return [ox+p[0]*scale,oy-p[1]*scale];}
  // Rails and sleepers sit beneath the transparent mesh.
  ctx.lineCap='butt';
  function line(a,b,width,color){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
  for(let x=-6.6;x<6.8;x+=.42)line(point(x,-.09,-.87),point(x,-.09,.87),Math.max(1,scale*.07),'#8f9e9e');
  for(let z of [-.367,.367]){line(point(-6.8,-.04,z),point(6.8,-.04,z),Math.max(1,scale*.053),'#637577');line(point(-6.8,-.016,z),point(6.8,-.016,z),Math.max(1,scale*.014),'#c1ccc9');}
  const data=img.data;depth.fill(-Infinity);
  for(const [ia,ib,ic,col] of tris){
   const a=screen[ia],b=screen[ib],c=screen[ic],va=verts[ia],vb=verts[ib],vc=verts[ic];
   const ax=a[0],ay=a[1],ux=b[0]-ax,uy=b[1]-ay,vx=c[0]-ax,vy=c[1]-ay,det=ux*vy-uy*vx;if(Math.abs(det)<.014)continue;
   const minX=Math.max(0,Math.floor(Math.min(ax,b[0],c[0]))),maxX=Math.min(w-1,Math.ceil(Math.max(ax,b[0],c[0])));
   const minY=Math.max(0,Math.floor(Math.min(ay,b[1],c[1]))),maxY=Math.min(h-1,Math.ceil(Math.max(ay,b[1],c[1])));
   const db=vy/det,dc=-uy/det;
   for(let y=minY;y<=maxY;y++){
    let tb=((minX+.5-ax)*vy-(y+.5-ay)*vx)/det,tc=(ux*(y+.5-ay)-uy*(minX+.5-ax))/det;
    for(let x=minX;x<=maxX;x++,tb+=db,tc+=dc){
     const ta=1-tb-tc;if(ta<0||tb<0||tc<0)continue;
     const zd=ta*a[2]+tb*b[2]+tc*c[2],offset=y*w+x;if(zd<=depth[offset])continue;
     depth[offset]=zd;const j=offset*4,light=va.light*ta+vb.light*tb+vc.light*tc;
     if(col===undefined){
      const tx=(va.u*ta+vb.u*tb+vc.u*tc)|0,ty=(va.v*ta+vb.v*tb+vc.v*tc)|0,t=(ty*2048+tx)*4;
      data[j]=tex[t]*light;data[j+1]=tex[t+1]*light;data[j+2]=tex[t+2]*light;
     }else{data[j]=(col>>16)*light;data[j+1]=((col>>8)&255)*light;data[j+2]=(col&255)*light;}
     data[j+3]=255;
    }
   }
  }
  raster.putImageData(img,0,0);ctx.drawImage(buffer,0,0);
  const overlay=canvas.parentElement.querySelector('.partOverlay');
  if(overlay){
   for(const [id,entry] of Object.entries(exhibitParts[key].items)){
    const side=cy<0?-1:1,[x,a]=entry.mesh,world=shell(x,a*side),pt=project(...world);
    const px=ox+pt[0]*scale,py=oy-pt[1]*scale;
    const visible=px>=0&&py>=0&&px<w&&py<h&&depth[(py|0)*w+(px|0)]<=pt[2]+.12;
    const pin=overlay.querySelector('[data-part="'+id+'"]');pin.hidden=!visible;
    pin.style.left=px/w*100+'%';pin.style.top=py/h*100+'%';
   }
  }
 }
 function redraw(){if(!frame)frame=requestAnimationFrame(render);}
 if(interactive){
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];};
  canvas.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.009;pitch=Math.max(-.16,Math.min(.90,pitch+(e.clientY-drag[1])*.006));drag=[e.clientX,e.clientY];exhibitAngle='free';markExhibitAngle();redraw();};
  canvas.onpointercancel=canvas.onpointerup=()=>drag=null;
 }
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(redraw):{observe(){window.addEventListener('resize',redraw);},disconnect(){window.removeEventListener('resize',redraw);}};observer.observe(canvas);redraw();
 return {zoom(n){zoom=Math.max(.62,Math.min(1.85,zoom+n));redraw();},preset(mode){exhibitAngle=mode;position(mode);zoom=1;markExhibitAngle();redraw();},reset(){this.preset('oblique');},dispose(){observer.disconnect();cancelAnimationFrame(frame);}};
}
function exhibitButton(key,selected){
 const title=exhibitTypes[key].name;
 return '<button type="button" class="exhibitChoice" aria-pressed="'+(key===selected)+'" onclick="openExhibit(\''+key+'\')"><i style="background:'+exhibitTypes[key].accent+'"></i><span>'+key+'</span><small>'+esc(title.split(' · ')[0])+'</small></button>';
}
function openExhibit(key){if(exhibitAngle==='free')exhibitAngle='close';openModel(fleet.findIndex(f=>f.n===key));}
function markExhibitAngle(){document.querySelectorAll('[data-view-angle]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.viewAngle===exhibitAngle)));}
function exhibitEntry(){
 const cards=Object.keys(exhibitTypes).map(key=>
   `<button class="exhibitChoice" onclick="openExhibit('${key}')">
     <img src="${photos[key].img}" alt="${key} 系列实拍" decoding="async">
     <span>${key}</span><small>${esc(key==='CRH380A'?'和谐号':exhibitTypes[key].name.split(' · ').at(-1))}</small>
   </button>`);
 return `<section class="exhibitPortal"><div class="portalTitle"><h2>3D 识车</h2><span>旋转模型 · 对照实拍</span></div>
   <div class="exhibitChoices">${cards.join('')}</div></section>`;
}
// Photo landmarks use pixels in the original Commons image; model landmarks
// use the same longitudinal and circumferential coordinates as the body texture.
const exhibitPartNames={window:'前窗',light:'头灯',nose:'车鼻'};
const exhibitParts={
 CR400AF:{size:[900,600],crop:[32,300,435,252],items:{
  window:{photo:[188,390],mesh:[-4.24,.34],text:'前窗沿车头斜面向下延伸。实拍中可看到雨刷和前窗下方的红色边线。'},
  light:{photo:[247,414],mesh:[-5.07,.78],text:'细长的灯组嵌在前窗外侧，顺着车头侧面向后上方延伸。'},
  nose:{photo:[147,480],mesh:[-5.88,.62],text:'车鼻前端为圆弧形罩盖。实拍中，罩盖边缘与中间的接缝都很清楚。'}}},
 CR400BF:{size:[900,600],crop:[372,203,510,295.8],items:{
  window:{photo:[641,325],mesh:[-4.81,.32],text:'前窗位于大面积黑色面罩内。沿着玻璃下沿，可以区分实际视窗与外层黑色涂装。'},
  light:{photo:[593,324],mesh:[-5.42,.62],text:'两侧白色灯组贴近黑色面罩的边缘，外侧下方是金色饰带。'},
  nose:{photo:[689,445],mesh:[-5.92,.56],text:'前端罩盖较宽，正面轮廓饱满。罩盖上缘与上方收尖的黑色面罩分开。'}}},
 CRH380A:{size:[489,650],crop:[55,276,188,109.04],items:{
  window:{photo:[139,320],mesh:[-3.53,.34],text:'前窗位于银灰色长鼻的上端。实拍里可以看到深色的窗框和中央分隔。'},
  light:{photo:[153,333],mesh:[-3.99,.97],text:'灯组嵌在前窗下方两侧。照片中的红色光点可用来定位灯组。'},
  nose:{photo:[124,357],mesh:[-5.88,.68],text:'车鼻在驾驶室前向下延伸，前端低而圆。从侧面能看清这段连续的曲线。'}}}
};
function partPin(id,i,side,xy){
 const style=xy?' style="left:'+xy[0]+'%;top:'+xy[1]+'%"':' hidden';
 return '<button class="partPin pin-'+id+'" '+style+' data-part="'+id+'" aria-pressed="'+(exhibitPart===id)+'" aria-label="'+side+'：'+exhibitPartNames[id]+'" onclick="chooseExhibitPart(\''+id+'\')"><span class="pinDot"></span><span class="pinNumber">'+(i+1)+'</span></button>';
}
function modelOverlay(){return '<div class="partOverlay">'+Object.keys(exhibitPartNames).map((id,i)=>partPin(id,i,'模型',null)).join('')+'</div>';}
function photoCrop(key,ref){
 const config=exhibitParts[key],[x,y,w,h]=config.crop,[nw,nh]=config.size;
 const style='width:'+nw/w*100+'%;height:'+nh/h*100+'%;left:'+(-x/w*100)+'%;top:'+(-y/h*100)+'%';
 const pins=Object.keys(exhibitPartNames).map((id,i)=>{
  const [px,py]=config.items[id].photo;return partPin(id,i,'实拍',[(px-x)/w*100,(py-y)/h*100]);
 }).join('');
 return '<div class="exhibitCrop" style="aspect-ratio:'+w+'/'+h+'"><img style="'+style+'" src="'+photos[key].img+'" alt="'+esc(ref)+'，车头局部"><div class="partOverlay">'+pins+'</div></div>';
}
function chooseExhibitPart(id){
 if(!Object.hasOwn(exhibitPartNames,id))return;
 exhibitPart=id;
 document.querySelectorAll('[data-part]').forEach(node=>node.setAttribute('aria-pressed',String(node.dataset.part===id)));
 const info=document.querySelector('.partInsight'),key=info.dataset.model;
 info.querySelector('b').textContent=exhibitPartNames[id];info.querySelector('span').textContent=exhibitParts[key].items[id].text;
 const pin=document.querySelector('.exhibitStage .pin-'+id);
 if(pin?.hidden&&renderer)renderer.preset('close');
}
function exhibitStudio(f){
 const k=f.n,p=photos[k],ref=k==='CR400AF'?'CR400AF-A 系列实拍':k+' 实拍';
 const angles={close:'车头',oblique:'斜前',front:'正面',side:'侧面'};
 const selector='<div class="partSelector" role="group" aria-label="选择外形对照部位">'+Object.entries(exhibitPartNames).map(([id,label],i)=>'<button data-part="'+id+'" aria-pressed="'+(exhibitPart===id)+'" onclick="chooseExhibitPart(\''+id+'\')"><i>'+(i+1)+'</i>'+label+'</button>').join('')+'</div>';
 const insight='<div class="partInsight" data-model="'+k+'" aria-live="polite"><b>'+exhibitPartNames[exhibitPart]+'</b><span>'+esc(exhibitParts[k].items[exhibitPart].text)+'</span></div>';
 return '<div class="exhibitChoices exhibitSwitcher" role="group" aria-label="切换对照车型">'+Object.keys(exhibitTypes).map(n=>exhibitButton(n,k)).join('')+'</div>'+selector+insight+'<div class="exhibitPair"><section class="exhibitStage"><div class="exhibitCaption"><span>三维外形示意</span><b>'+esc(exhibitTypes[k].name)+'</b></div><div class="exhibitCanvas"><canvas id="specimen3d" aria-label="'+k+' 头车三维外形，拖动可旋转"></canvas>'+modelOverlay()+'</div><div class="exhibitTools"><div class="exhibitAngles" role="group" aria-label="观察视角">'+Object.keys(angles).map(a=>'<button data-view-angle="'+a+'" aria-pressed="'+(a===exhibitAngle)+'" onclick="renderer.preset(\''+a+'\')">'+angles[a]+'</button>').join('')+'</div><div class="exhibitScale"><button aria-label="缩小模型" onclick="renderer.zoom(-.15)">−</button><button aria-label="放大模型" onclick="renderer.zoom(.15)">＋</button></div></div></section><figure class="exhibitPhoto">'+photoCrop(k,ref)+'<figcaption><b>'+esc(ref)+' · 车头局部</b><details><summary>摄影与授权</summary><span>'+esc(p.file)+'</span><span>'+esc(p.author)+' · <a href="'+esc(p.licUrl||p.page)+'">'+esc(p.license)+'</a> · <a href="'+esc(p.page)+'">原图</a></span></details></figcaption></figure></div>';
}
