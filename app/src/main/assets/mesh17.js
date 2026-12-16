// Generate a portable, self-contained glTF 2.0 driving trailer, in metres.
// Reuse the museum geometry. No input files, remote textures or user metadata.
const mesh17=(()=>{
 const dense=p=>p?.sections?{...p,sections:optional12.fine({item:p}).item}:p;
 function generate(k){
   const model=dense(fleet15.profile(k));
   if(!model)throw Error('no model');
   const shell=[],gear=[],positions=[],colors=[],uv=[],min=[Infinity,Infinity,Infinity],max=min.map(v=>-v);
   const vertices=new WeakMap();
   const mesh={add(a,b,c,col,light){
     for(const p of [a,b,c]){
       let id=vertices.get(p);
       if(id===undefined||col!==null){
         id=positions.length/3;
         if(col===null)vertices.set(p,id);
         for(let i=0;i<3;i++){
           const val=Math.fround(p[i]);positions.push(val);
           min[i]=Math.min(min[i],val);max[i]=Math.max(max[i],val);
         }
         uv.push(p[3],p[4]);
         if(col===null)colors.push(255,255,255,255);
         else{
           for(const shift of [16,8,0])colors.push(Math.min(255,Math.round(255*Math.pow(((col>>shift)&255)*light/255,2.2))));
           colors.push(255);
         }
       }
       (col===null?shell:gear).push(id);
     }
   }};
   const canvas=document.createElement('canvas');
   canvas.width=canvas.height=4;
   openMuseum08(fleet15.types[model.id],{profile:model,canvas,single:true,floating:true,hd17:true,mesh17:mesh,factor:1});
   if(!gear.length||!shell.length||!mesh.skin||!min.concat(max).every(Number.isFinite))throw Error('mesh');
   canvas.width=2048;canvas.height=512;
   const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(canvas.width,canvas.height);
   pixels.data.set(mesh.skin);
   for(let i=3;i<pixels.data.length;i+=4)pixels.data[i]=255;
   ctx.putImageData(pixels,0,0);
   const png=Uint8Array.from(atob(canvas.toDataURL('image/png').split(',')[1]),c=>c.charCodeAt(0));
   const binary=[new Float32Array(positions),new Float32Array(uv),new Uint8Array(colors),new Uint32Array(shell),new Uint32Array(gear),png];
   const size=n=>(n+3)&~3;
   let total=0;
   const bufferViews=binary.map(a=>{const v={buffer:0,byteOffset:total,byteLength:a.byteLength};total+=size(a.byteLength);return v;});
   const count=positions.length/3;
   const doc={asset:{version:'2.0',generator:'铁程 0.18 · 杨子木 · 系列化头车示意'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:model.name,mesh:0}],
     buffers:[{byteLength:total}],bufferViews,accessors:[
       {bufferView:0,count,type:'VEC3',componentType:5126,min,max},
       {bufferView:1,count,type:'VEC2',componentType:5126},
       {bufferView:2,count,type:'VEC4',componentType:5121,normalized:true},
       ...[shell,gear].map((v,i)=>({bufferView:i+3,count:v.length,type:'SCALAR',componentType:5125}))],
     images:[{bufferView:5,mimeType:'image/png'}],textures:[{source:0}],
     materials:[{doubleSided:true,pbrMetallicRoughness:{baseColorTexture:{index:0},metallicFactor:.14,roughnessFactor:.46}},
       {doubleSided:true,pbrMetallicRoughness:{metallicFactor:.23,roughnessFactor:.61}}],
     meshes:[{primitives:[{attributes:{POSITION:0,TEXCOORD_0:1},indices:3,material:0},{attributes:{POSITION:0,COLOR_0:2},indices:4,material:1}]}]};
   const json=new TextEncoder().encode(JSON.stringify(doc)),n=size(json.length),out=new Uint8Array(28+n+total);
   out.set(new Uint8Array(new Uint32Array([0x46546c67,2,out.length,n,0x4e4f534a]).buffer));
   out.fill(32,20,20+n);out.set(json,20);
   out.set(new Uint8Array(new Uint32Array([total,0x004e4942]).buffer),20+n);
   binary.forEach((a,i)=>out.set(new Uint8Array(a.buffer),28+n+bufferViews[i].byteOffset));
   return out;
 }
 function save(k){
   const bytes=generate(k),name=fleet[k].n.replace(/[^A-Za-z0-9_-]/g,'').slice(0,40);
   if(window.RailAndroid?.saveModel17){
     const chunks=[];
     for(let j=0;j<bytes.length;j+=16384)chunks.push(String.fromCharCode(...bytes.subarray(j,j+16384)));
     if(!RailAndroid.saveModel17(name,btoa(chunks.join(''))))throw Error('busy');
   }else{
     const a=document.createElement('a');a.download=name+'.glb';
     a.href=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}));a.click();
     setTimeout(()=>URL.revokeObjectURL(a.href),30000);
   }
   return (bytes.length/1048576).toFixed(2)+' MB';
 }
 return {generate,save,dense};
})();
