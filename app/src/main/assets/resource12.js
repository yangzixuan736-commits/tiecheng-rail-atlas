// Android picker. The offline supplement is generated as ASCII; read in order,
// then optional12 independently checks its pinned size and SHA-256 before parsing.
(()=>{
 const bridge=window.RailAndroid;
 if(location.href!=='file:///android_asset/index.html'||window.top!==window||
    !bridge?.pickResource12||!bridge?.takeResource12)return;
 let current=null,sequence=0;
 function finish(task,error,value){
   if(current!==task)return;
   clearTimeout(task.timer);current=null;
   if(error)task.reject(Error(error));else task.resolve(value);
 }
 window.readOptional12=()=>new Promise((resolve,reject)=>{
   if(current||!document.querySelector('#optional12[open]')||!optionalReady12()){
     reject(Error('picker'));return;
   }
   const task=current={id:'r'+(++sequence),resolve,reject};
   task.timer=setTimeout(()=>finish(task,'timeout'),300000);
   try{bridge.pickResource12(task.id);}catch{finish(task,'picker');}
 });
 window.optionalFile12=async(id,length)=>{
   const task=current;
   if(!task||id!==task.id||task.reading)return;
   if(length===0){finish(task,null,'');return;}
   if(!Number.isInteger(length)||length<100||length>22000000){finish(task,'format');return;}
   task.reading=true;
   try{
     const chunks=[],limit=96*1024;
     for(let i=0;i*limit<length;i++){
       if(current!==task)return;
       const piece=bridge.takeResource12(id,i);
       if(typeof piece!=='string'||piece.length!==Math.min(limit,length-i*limit))throw Error();
       chunks.push(piece);
       if(i%6===5)await new Promise(ok=>setTimeout(ok,0));
     }
     finish(task,null,chunks.join(''));
   }catch{finish(task,'format');}
 };
})();

