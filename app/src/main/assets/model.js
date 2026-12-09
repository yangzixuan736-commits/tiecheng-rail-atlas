// CPU-rendered mesh. Longitudinal sections define the body, glazing and livery.
function drawTrain(canvas, kind, interactive, series='') {
 if(typeof exhibitTypes!=='undefined' && Object.hasOwn(exhibitTypes,series))return drawExhibit(canvas,series,interactive);
 const g=canvas.getContext('2d'); if(!g)return;
 let yaw=-0.66,pitch=.25,zoom=1, pointer=null;
 const loco=kind===2, red=kind===0, accent=/400BF/.test(series)?'#ce9642':/300/.test(series)?'#648abd':/700T/.test(series)?'#d87c2a':red?'#b84440':loco?'#d8c9a4':'#245e98';
 const mesh=[];
 function face(points,color){
  const [a,b,c]=points;
  const u=b.map((v,i)=>v-a[i]),v=c.map((n,i)=>n-b[i]);
  let ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0],nx=u[1]*v[2]-u[2]*v[1];
  const length=Math.hypot(nx,ny,nz)||1;
  const light=.82+.17*Math.abs(ny/length)-.04*nz/length;
  const rgb=[1,3,5].map(i=>Math.min(255,Math.round(parseInt(color.slice(i,i+2),16)*light)));
  mesh.push({points,color:'rgb('+rgb.join(',')+')'});
 }
 function box(x,y,z,l,h,w,color){
  const p=[[x,y,z],[x+l,y,z],[x+l,y,z+w],[x,y,z+w]].map(v=>v.slice());
  const top=p.map(([a,b,c])=>[a,b+h,c]);face(top,color);
  for(let i=0;i<4;i++){let j=(i+1)%4;face([p[i],p[j],top[j],top[i]],color);}
 }
 function body(profiles,paint){
  const N=32;
  function at(s,i){
   const a=i*2*Math.PI/N,cs=Math.cos(a),sn=Math.sin(a);
   return [s[0],s[1]+Math.sign(cs)*Math.pow(Math.abs(cs),.64)*s[2],Math.sign(sn)*Math.pow(Math.abs(sn),.65)*s[3]];
  }
  for(let t=0;t<profiles.length-1;t++)for(let i=0;i<N;i++){
   const a=(i+.5)*2*Math.PI/N,level=Math.cos(a);
   let color=paint(t,level,Math.sin(a),profiles[t][0]);
   face([at(profiles[t],i),at(profiles[t],i+1),at(profiles[t+1],i+1),at(profiles[t+1],i)],color);
  }
  for(const s of [profiles[0],profiles[profiles.length-1]])face(Array.from({length:N},(_,i)=>at(s,i)),'#83968f');
 }
 if(!loco){
  const cab=red?[[-5.2,.53,.13,.21],[-4.97,.55,.22,.47],[-4.52,.64,.34,.64],[-4.02,.78,.50,.72],[-3.47,.92,.65,.76]]:[[-5.2,.54,.21,.33],[-4.88,.6,.28,.53],[-4.58,.68,.38,.64],[-4.18,.83,.55,.73],[-3.82,.93,.65,.76]];
  const nose=/CRH1|CRH5|CRH6/.test(series)?.70:/380A|CRH2|450/.test(series)?1.22:/400BF/.test(series)?.90:1;
  for(const s of cab)s[0]=-3.15+(s[0]+3.15)*nose;
  const sections=cab.concat([[-3.15,.95,.67,.77]]);
  for(let x=-3;x<4.78;x+=.42){sections.push([x,.95,.67,.77],[x+.31,.95,.67,.77]);}
  sections.push([5.0,.95,.67,.77]);
  body(sections,(t,y,z,x)=>{
   if(t>=2&&t<=3&&y>.36&&y<1)return '#253e48';
   if(x>=-3.01&&y>.13&&y<.63&&t%2===0)return y>.48?'#526d79':'#203c49';
   if(y>-.25&&y<.12)return accent;
   return y<-.53?'#8b9b99':y>.83?'#e7ece4':'#d1dcd6';
  });
  for(const side of [-1,1]){
   const z=.776*side;
   for(const x of [-2.86,4.45]){
    face([[x,.47,z],[x+.32,.47,z],[x+.32,1.43,z],[x,1.43,z]],'#99aaa9');
    face([[x+.018,.49,z*1.003],[x+.302,.49,z*1.003],[x+.302,1.41,z*1.003],[x+.018,1.41,z*1.003]],'#d4dcd6');
    face([[x+.06,1.02,z*1.006],[x+.26,1.02,z*1.006],[x+.26,1.34,z*1.006],[x+.06,1.34,z*1.006]],'#334c57');
   }
   const q=cab[2],u=cab[1];
   face([[q[0],q[1]+.08,side*(q[3]+.015)],[u[0],u[1]+.025,side*(u[3]+.015)],[u[0]+.07,u[1]+.13,side*(u[3]+.015)]],'#fff6ce');
  }
  box(.55,1.59,-.37,1.34,.08,.74,'#9ea9a4');
  for(let x=.62;x<1.82;x+=.13)box(x,1.672,-.3,.045,.018,.6,'#596d70');
  box(-1.8,.18,-.49,3.9,.15,.98,'#53605c');
 }else{
  const p=[[-5,.91,.63,.68],[-4.66,.98,.73,.73],[-4.3,.98,.73,.76],[-3.8,.98,.73,.76],[-3.45,.98,.73,.76],[-3.05,.98,.73,.76],[-2.64,.98,.73,.76],[-2.2,.98,.73,.76],[-1.82,.98,.73,.76],[-1.38,.98,.73,.76],[-1,.98,.73,.76],[-.58,.98,.73,.76],[-.16,.98,.73,.76],[.25,.98,.73,.76],[.55,.91,.63,.68]];
  body(p,(t,y)=>y>.88?'#a5b0a6':y>.17&&y<.7&&(t<2||t===12||t%2===0)?'#314649':y<.05&&y>-.28?accent:y<-.55?'#555f5b':'#a53d35');
  const coach=[];for(let x=.82;x<4.83;x+=.42){coach.push([x,.96,.66,.73],[x+.3,.96,.66,.73]);}
  body(coach,(t,y)=>y>.86?'#a5aea1':y>.08&&y<.62&&t%2===0?'#233f40':y<.08&&y>-.18?'#ddbc66':'#526b4e');
  box(-2,1.71,-.41,1,.14,.82,'#57635c');
  const arm=(x1,y1,x2,y2)=>face([[x1,y1,.05],[x2,y2,.05],[x2,y2+.06,.05],[x1,y1+.06,.05]],'#34453f');
  arm(-3.7,1.71,-2.93,2.08);arm(-2.93,2.08,-3.55,2.4);box(-3.71,2.4,-.37,.35,.04,.74,'#c1c8af');
 }
 for(let x of (loco?[-4.35,-3.45,-.94,-.13,1.35,2.12,4.13]:[-3.16,-2.52,3.29,3.96])){
  for(let z of [-.60,.60]){
   let rim=Array.from({length:16},(_,i)=>[x+.255*Math.cos(i*Math.PI/8),.25+.255*Math.sin(i*Math.PI/8),z]);
   face(rim,'#273832');
  }
 }
 for(let z of [-.60,.60])box(-5.6,-.12,z-.045,11.2,.12,.09,'#909e91');
 for(let x=-5.4;x<5.6;x+=.5)box(x,-.20,-.91,.16,.08,1.82,'#697b6e');
 function render(){
  let W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;
  const d=Math.min(devicePixelRatio||1,2);canvas.width=W*d;canvas.height=H*d;g.scale(d,d);
  const scale=Math.min(W/12.5,H/4.4)*zoom;
  let cs=Math.cos(yaw),sn=Math.sin(yaw),ct=Math.cos(pitch),st=Math.sin(pitch);
  function proj([x,y,z]){y-=.72;let h=x*sn+z*cs;return [W/2+(x*cs-z*sn)*scale,H*.53+(-y*ct+h*st)*scale,h*ct+y*st];}
  let sorted=mesh.map(f=>{let p=f.points.map(proj);return {p,c:f.color,d:p.reduce((a,v)=>a+v[2],0)/p.length};}).sort((a,b)=>a.d-b.d);
  for(let {p,c} of sorted){
   let area=0;for(let i=0;i<p.length;i++){let j=(i+1)%p.length;area+=p[i][0]*p[j][1]-p[j][0]*p[i][1];}
   if(Math.abs(area)<.04)continue;
   g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);g.closePath();g.fillStyle=c;g.fill();g.lineWidth=.5;g.strokeStyle=c;g.stroke();
  }
 }
 if(interactive){
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointer=[e.clientX,e.clientY];};
  canvas.onpointermove=e=>{if(!pointer)return;yaw+=(e.clientX-pointer[0])*.012;pitch=Math.max(-.12,Math.min(.92,pitch+(e.clientY-pointer[1])*.006));pointer=[e.clientX,e.clientY];render();};
  canvas.onpointerup=canvas.onpointercancel=()=>pointer=null;
 }
 const observer=new ResizeObserver(()=>{if(canvas.isConnected)render();else observer.disconnect();});observer.observe(canvas);
 render();return {zoom(n){zoom=Math.min(1.55,Math.max(.65,zoom+n));render();},reset(){yaw=-.66;pitch=.25;zoom=1;render();},dispose(){observer.disconnect();}};
}
