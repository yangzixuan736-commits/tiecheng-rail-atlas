// Never render arbitrary partial model text. Preview only a whitelisted code
// matched against the current 12306 set. Final actions require the grounded reply.
function kimiPanel11(){
 if(busy&&pendingRevision===draftRevision)return '<section class="field stack" id="aiProgress11" role="status"><h3>Kimi · 正在对比</h3><div class="loading11"></div><p>等待返回候选车次…</p></section>';
 if(!reply)return '';
 const candidates=recommendations08(trip,serviceEvidence(trip).confirmed);
 const hit=candidates.find(c=>reply.includes('可考虑 '+c.code+'（'+c.date+'）'));
 return `<div id="aiReply" class="field stack" role="status"><h3>${candidates.length?'Kimi 行程建议':'本机核对 · 未调用 Kimi'}</h3>
 <small>${esc(railCoverage.brief(railCoverage.read(trip)))}</small>
      ${candidates.length?'<small>仅比较已选、未过点的本机 12306 记录 · '+candidates.length+' 趟</small>':''}
    <p class="answer">${esc(reply)}</p>
 ${hit?`<div class="notice11"><small>${esc(hit.from)} → ${esc(hit.to)} · ${esc(hit.date)}</small><strong>${esc(hit.code)}　${hit.dep} → ${hit.arr}</strong>
 ${esc(rail10.priceText(hit))}<small>12306 · ${hit.asOf?esc(hit.asOf)+' 已查':'乘车日时刻，未记录查询时间'}</small>
 <button class="wide primary" data-code="${esc(hit.code)}" onclick="chooseComparedService(this.dataset.code)">选定这趟车</button></div>`:''}
 <div class="grid08"><button onclick="openPlanner11()">查省钱方案</button><button onclick="booking()">去 12306 ↗</button></div></div>`;
}
window.previewKimi11=raw=>{
 if(!busy||!confirmed||pendingRevision!==draftRevision)return;
 const p=document.querySelector('#aiProgress11 p');if(!p)return;
 const code=String(raw).match(/"code"\s*:\s*"([A-Z]?\d{1,5})"/)?.[1];
 const c=code&&recommendations08(trip,serviceEvidence(trip).confirmed).find(t=>t.code===code);
 p.textContent=c?'正在核对 '+c.code+' · '+c.dep+' → '+c.arr:'正在接收建议…';
};
async function readKimi11(response){
 if(!response.body||!response.headers.get('Content-Type')?.includes('text/event-stream')){
   const data=await response.json(),message=data.choices?.[0]?.message?.content;
   if(typeof message!=='string'||message.length>4096)throw Error('answer');
   return message;
 }
 const reader=response.body.getReader(),decoder=new TextDecoder();
 let buffer='',answer='',received=0,finished=false;
 try{
   for(;;){
     const {value,done}=await reader.read();if(done)break;
     received+=value.length;if(received>1048576)throw Error('size');
     buffer+=decoder.decode(value,{stream:true});
     const lines=buffer.split('\n');buffer=lines.pop();
     for(const line of lines){
       if(!line.startsWith('data:'))continue;
       const payload=line.slice(5).trim();if(!payload)continue;
       if(payload==='[DONE]'){finished=true;break;}
       const text=JSON.parse(payload).choices?.[0]?.delta?.content;
       if(typeof text==='string'&&text){
         answer+=text;
         if(answer.length>4096)throw Error('answer');
         if(answer.length<=128)window.previewKimi11(answer);
       }
     }
     if(finished)break;
   }
   if(!finished&&buffer.trim()!=='data: [DONE]')throw Error('incomplete');
   return answer;
 }finally{try{await reader.cancel();}catch{}}
}

