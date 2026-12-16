// A compact build injects the exact byte length and SHA-256 of a fixed,
// data-only supplement. Neither file names nor URLs are trusted from imports.
const optional12=(()=>{
 const manifest=null; // trim12
 const stock=window.REPLAY_ROUTES11;
 let installed=false,busy=false,note='',panel;
 // Interpolated original geometry, for the static high-detail model only.
 function fine(profiles){
   const dense={};
   for(const [key,item] of Object.entries(profiles)){
     const a=item.sections,out=[];
     for(let i=0;i<a.length-1;i++){
       const p=a[Math.max(i-1,0)],u=a[i],v=a[i+1],q=a[Math.min(i+2,a.length-1)];
       const width=v[0]-u[0],n=width>2?1:5;
       for(let k=0;k<n;k++){
         const t=k/n,t2=t*t,t3=t*t2;
         const row=[u[0]+t*width];
         for(let c=1;c<=3;c++){
           const m=(v[c]-p[c])/(v[0]-p[0]),s=(q[c]-u[c])/(q[0]-u[0]);
           const value=(2*t3-3*t2+1)*u[c]+(t3-2*t2+t)*width*m+(3*t2-2*t3)*v[c]+(t3-t2)*width*s;
           row.push(Math.max(Math.min(u[c],v[c]),Math.min(Math.max(u[c],v[c]),value)));
         }
         out.push(row);
       }
     }
     out.push(a[a.length-1]);dense[key]=out;
   }
   return dense;
 }
 window.fineSections12=manifest||typeof exhibitTypes==='undefined'?null:fine(exhibitTypes);
 function storage(action,text){
   return new Promise((resolve,reject)=>{
     const open=indexedDB.open('tc-rail-additions12',1);
     open.onupgradeneeded=()=>open.result.createObjectStore('packs');
     open.onerror=open.onblocked=()=>reject(Error('storage'));
     open.onsuccess=()=>{
       const db=open.result;
       try{
         const tx=db.transaction('packs',action==='get'?'readonly':'readwrite'),store=tx.objectStore('packs');
         const req=action==='get'?store.get('current'):action==='put'?store.put(text,'current'):store.delete('current');
         tx.oncomplete=()=>{db.close();resolve(req.result);};
         tx.onabort=()=>{db.close();reject(Error('storage'));};
       }catch(e){db.close();reject(e);}
     };
   });
 }
 async function verify(text){
   if(typeof text!=='string'||text.length!==manifest.bytes)throw Error('format');
   const bytes=new TextEncoder().encode(text);
   if(bytes.length!==manifest.bytes)throw Error('format');
   if(!window.crypto?.subtle)throw Error('crypto');
   const sum=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
   if(Array.from(sum,v=>v.toString(16).padStart(2,'0')).join('')!==manifest.digest)throw Error('hash');
   const data=JSON.parse(text);
   // Inputs can only contain the exact offline release. Keep each target data
   // field explicit so author and licence links always come from local assets.
   if(data.version!==12||!data.shapes?.refs||!data.shapes?.parts||!data.fine?.CR400AF)throw Error('invalid');
   for(const [part,source] of [[data.stations,window.STATION_PHOTOS],[data.fleet,manifest.trains]]){
     for(const [n,url] of Object.entries(part)){
       if(!Object.hasOwn(source,n)||typeof url!=='string'||url.length>1450000||!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(url))throw Error('images');
     }
   }
   return data;
 }
 function apply(data){
   for(const n of manifest.stations){
     const ref=window.STATION_PHOTOS[n];
     if(data)ref.img=data.stations[n];else delete ref.img;
   }
   for(const [n,description] of Object.entries(manifest.trains)){
     if(data)photos[n]={...description,img:data.fleet[n]};else delete photos[n];
   }
   window.REPLAY_ROUTES11=data?data.shapes:stock;
   window.fineSections12=data?data.fine:null;
   installed=!!data;
   if(document.getElementById('replay11')?.open)window.dispatchEvent(new Event('schedule11change'));
 }
 async function update(source,restore=false){
   if(busy||!manifest)return;
   busy=true;note=restore?'正在读取上次的资料…':'正在处理…';draw();
   try{
     if(source===null){
       await storage('delete');apply(null);note='已移除补充包。个人资料和单站缓存不受影响。';
     }else{
       const raw=await source();
       if(!raw){note='';return;}
       const checked=await verify(raw);
       if(!restore)await storage('put',raw);
       apply(checked);
       note=restore?'':'已验证并导入。重新进入展厅、车站或沙盘即可使用。';
     }
   }catch(e){
     note=e.message==='crypto'?'当前环境不支持摘要校验。请更新系统 WebView。':
       ['hash','format','images','invalid'].includes(e.message)?'资料包与本版本不符或不完整，原有资料保留。':
       '未完成。请检查文件选择、存储权限和剩余空间。';
   }finally{busy=false;draw();}
 }
 function draw(){
   if(!panel?.isConnected)return;
   const bytes=(manifest.bytes/1e6).toFixed(1);
   panel.innerHTML=`<article><small>轻量版 · 本机资源</small><h3>${installed?'补充包已启用':'使用精简资料'}</h3>
   <p>可补充 ${manifest.stations.length} 张站图、${Object.keys(manifest.trains).length} 张车型实拍、3 款车头精细轮廓与沙盘站间轨迹。</p></article>
   <p>只接受与本安装包配套的 assets12.json（约 ${bytes} MB）。导入前会校验完整的 SHA-256 摘要，文件保存在本机，不上传。</p>
   <p>没有补充包时车头使用基础轮廓，沙盘按站间直线示意。部分车站可在车站页单独下载维基共享资源缩略图。</p>
   <small role="status"></small>
   ${installed?'<button class="wide" data-clear>移除本机补充包</button>':typeof window.readOptional12==='function'?'<button class="wide primary" data-load>选择补充包</button>':'<label>选择补充包<input type="file" accept=".json,application/json"></label>'}`;
   panel.querySelector('[role=status]').textContent=note;
   const el=panel.querySelector('input,button');el.disabled=busy;
   if(el.hasAttribute('data-clear'))el.onclick=()=>update(null);
   else if(el.hasAttribute('data-load'))el.onclick=()=>update(()=>window.readOptional12());
   else el.onchange=()=>{
     const file=el.files?.[0];if(!file)return;
     update(()=>{if(file.size!==manifest.bytes)throw Error('format');return file.text();});
   };
 }
 function open(){
   if(!manifest)return;
   const dlg=toolDialog08('离线补充包','<div class="optional12"></div>','optional12');
   const target=panel=dlg.querySelector('.optional12');draw();
   dlg.addEventListener('close',()=>{if(panel===target)panel=null;},{once:true});
 }
 if(manifest){
   const restore=()=>update(()=>storage('get'),true);
   if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',restore,{once:true});else restore();
 }
 return {open,available:!!manifest,fine};
})();
function optionalReady12(){return optional12.available;}
function openOptional12(){optional12.open();}

