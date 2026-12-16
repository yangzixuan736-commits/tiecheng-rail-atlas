// All coordinates are measured in pixels of the decoded image. Leave a small
// opaque margin around every selection on screen and in the flattened result.
function maskBounds08(a,b,width,height){
 const left=Math.max(0,Math.floor(Math.min(a.x,b.x))-4);
 const top=Math.max(0,Math.floor(Math.min(a.y,b.y))-4);
 const right=Math.min(width,Math.ceil(Math.max(a.x,b.x))+4);
 const bottom=Math.min(height,Math.ceil(Math.max(a.y,b.y))+4);
 return {left,top,w:right-left,h:bottom-top};
}
function maskJpeg08(flat){
 // Resize only after drawing the solid blocks. No original pixels, image
 // metadata, additional layers, or restoration instructions are attached.
 const small=document.createElement('canvas');
 try{
   for(const ratio of [1,.8,.6,.45]){
     const canvas=ratio===1?flat:small;
     if(ratio!==1){
       small.width=Math.max(1,Math.round(flat.width*ratio));
       small.height=Math.max(1,Math.round(flat.height*ratio));
       small.getContext('2d').drawImage(flat,0,0,small.width,small.height);
     }
     for(const quality of [.9,.8,.68]){
       const data=canvas.toDataURL('image/jpeg',quality);
       if(data.startsWith('data:image/jpeg;base64,')&&data.length<2400000)return data;
     }
   }
   throw Error('jpeg');
 }finally{small.width=small.height=0;}
}
function maskImage08(jpeg,apply){
 const d=toolDialog08('遮挡个人信息',`
  <p class="help">用手指拖出实心方框，盖住姓名、手机号、证件号、订单号和完整票码。可分多次遮挡。</p>
  <div class="maskStage08">
    <canvas hidden aria-label="在图片上拖动选择遮挡区域"></canvas>
  </div>
  <div class="maskTools08">
    <span role="status">正在读取图片…</span>
    <button type="button" data-mask="auto">预遮上下栏</button><button type="button" data-mask="undo" disabled>撤销</button>
    <button type="button" data-mask="clear" disabled>清空</button>
  </div>
  <p class="help">请确认敏感信息已完全遮住。处理仅在本机完成，应用后返回预览，原文件不变。</p>
  <div class="maskActions08"><button type="button" data-mask="cancel">取消</button>
    <button type="button" data-mask="apply" class="primary" disabled>应用遮挡</button></div>`,'mask08');
 const canvas=d.querySelector('canvas'),message=d.querySelector('[role=status]');
 const btn=action=>d.querySelector('[data-mask="'+action+'"]');
 const image=new Image(),boxes=[];
 let ctx=null,drag=null,ready=false,busy=false;
 function point(event){
   const r=canvas.getBoundingClientRect();
   const x=Math.max(0,Math.min(1,(event.clientX-r.left)/r.width));
   const y=Math.max(0,Math.min(1,(event.clientY-r.top)/r.height));
   return {x:x*canvas.width,y:y*canvas.height};
 }
 function paint(){
   ctx.drawImage(image,0,0,canvas.width,canvas.height);
   ctx.fillStyle='#061326';
   const block=r=>ctx.fillRect(r.left,r.top,r.w,r.h);
   for(const box of boxes)block(box);
   if(drag)block(maskBounds08(drag.a,drag.b,canvas.width,canvas.height));
 }
 function update(note){
   btn('undo').disabled=btn('clear').disabled=btn('apply').disabled=!ready||busy||!!drag||!boxes.length;
   message.textContent=note||(boxes.length?'已遮挡 '+boxes.length+' 处':'拖动开始遮挡');
 }
 function stop(){
   const id=drag?.id;drag=null;
   if(id!==undefined&&canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id);
 }
 function abort(event){
   if(!drag||event.pointerId!==drag.id)return;
   stop();paint();update('本次框选中断，请重画。');
 }
 canvas.onpointerdown=e=>{
   if(!ready||busy||drag||e.button!==0||e.isPrimary===false)return;
   e.preventDefault();
   const a=point(e);
   canvas.setPointerCapture?.(e.pointerId);
   drag={id:e.pointerId,a,b:a};paint();update('松开手指完成遮挡');
 };
 canvas.onpointermove=e=>{
   if(!drag||e.pointerId!==drag.id)return;
   e.preventDefault();drag.b=point(e);paint();
 };
 canvas.onpointerup=e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const a=drag.a,b=point(e),r=canvas.getBoundingClientRect();
   stop();
   const small=Math.abs(a.x-b.x)*r.width/canvas.width<2||Math.abs(a.y-b.y)*r.height/canvas.height<2;
   if(!small)boxes.push(maskBounds08(a,b,canvas.width,canvas.height));
   paint();update(small?'选区太小，请斜向拖动。':'');
 };
 canvas.onpointercancel=canvas.onlostpointercapture=abort;
 btn('auto').onclick=()=>{
   if(!ready||busy||drag)return;
   const w=canvas.width,h=canvas.height;
   boxes.push({left:0,top:0,w,h:Math.ceil(h*.13)},{left:0,top:Math.floor(h*.68),w,h:Math.ceil(h*.32)});
   paint();update('已按常见布局预遮上下栏，仍请手动核查姓名、订单与二维码。');
 };
 btn('undo').onclick=()=>{boxes.pop();paint();update();};
 btn('clear').onclick=()=>{boxes.length=0;paint();update();};
 btn('cancel').onclick=()=>closeRailDialog(d);
 btn('apply').onclick=()=>{
   if(!d.open||busy||!ready||drag||!boxes.length)return;
   busy=true;update('正在合成…');
   try{
     paint();
     const value=maskJpeg08(canvas);
     if(value===jpeg)throw Error('unchanged');
     apply(value);
     closeRailDialog(d);
   }catch{
     busy=false;update('合成未完成。请重新框选或改用其他图片。');
   }
 };
 d.addEventListener('close',()=>{
   ready=false;busy=true;stop();
   boxes.length=0;canvas.width=canvas.height=0;
   image.onload=image.onerror=null;image.removeAttribute('src');
   jpeg='';apply=null;ctx=null;
 },{once:true});
 const failed=()=>{ready=false;canvas.hidden=true;update('无法读取这张图片，请取消并重新选择。');};
 image.onerror=failed;
 image.onload=()=>{
   if(!d.open||!d.isConnected)return;
   try{
     if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth*image.naturalHeight>36000000)throw Error('dimensions');
     const scale=Math.min(1,1600/Math.max(image.naturalWidth,image.naturalHeight));
     canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
     canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
     ctx=canvas.getContext('2d',{alpha:false});
     paint();canvas.hidden=false;ready=true;update();
   }catch{failed();}
 };
 if(typeof jpeg==='string'&&jpeg.startsWith('data:image/jpeg;base64,')&&jpeg.length<2600000)image.src=jpeg;
 else failed();
 return d;
}
