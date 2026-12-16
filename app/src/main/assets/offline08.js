// Generate a static, self-contained reference sheet. No user records or
// active query values are copied into the file.
function offlineCity08(city){
 const i=metroCatalog().indexOf(city);
 if(i<0)return '';
 return `<div class="offlineCity08"><button onclick="saveCity08(this,${i})">保存${esc(city.name)}离线交通资料</button><small role="status">单独保存为 HTML · 线网、换乘与已收录的站周公交</small></div>`;
}
function citySheet08(city){
 const m=window.METRO_DATA,b=window.BUS_DATA||{},stops=new Map();
 for(const line of city.lines){
   const label=line.name.split(' · ')[0];
   for(const [n] of line.stops){
     if(!stops.has(n))stops.set(n,new Set());
     stops.get(n).add(label);
   }
 }
 const lines=city.lines.map((l,i)=>{
   const label=l.name.split(' · ')[0];
   const list=l.stops.map(([stop])=>{
     const others=[...stops.get(stop)].filter(name=>name!==label);
     return `<li>${esc(stop)}${others.length?'<small>换乘候选　'+esc(others.join(' · '))+'</small>':''}</li>`;
   }).join('');
   return `<details><summary><i style="background:${lineTint(l)}"></i>${esc(l.name)} · ${l.stops.length} 站${l.loop?' · 环线':''}</summary>${metroDiagram(city,{line:i})}<ol>${list}</ol></details>`;
 }).join('');
 const byRail=stationBook.filter(row=>row[1]===city.name||row[1]===city.name+'市');
 const rail=byRail.map(row=>{
   const buses=Object.hasOwn(b.byStation||{},row[0])?b.byStation[row[0]]:[];
   const nearby=stationNearby({cityIndex:metroCatalog().indexOf(city),name:row[0]});
   if(!buses.length&&!nearby.length)return '';
   return `<details><summary>${esc(displayStation(row[0]))}</summary>
     ${nearby.length?'<p>附近城轨候选<br>'+nearby.map(v=>esc(v.name)+' · '+esc([...v.lines].join('、'))).join('<br>')+'</p>':''}
     ${buses.length?'<ul>'+buses.map(t=>'<li>'+esc(t.name)+' · 直线约 '+esc(t.metres)+' 米<small>'+esc(t.routes?.join(' · ')||'线路号未收录')+'</small></li>').join('')+'</ul>':'<p>公交尚未收录</p>'}
     </details>`;
 }).join('');
 const title=esc(city.name)+' · 离线交通资料';
 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';base-uri 'none';form-action 'none'">
 <title>${title} · 铁程</title><style>
 *{box-sizing:border-box}body{background:#081628;color:#e2f3ff;font:15px/1.65 system-ui,sans-serif;margin:auto;padding:24px 16px 60px;max-width:730px}
 h1{font-size:26px;line-height:1.35;margin:12px 0}h2{font-size:20px;margin:20px 0 8px}p,small{font-size:13px;color:#b0c6df}a,b{color:#6ce6ff}small{display:block}
 .metroPlot,details{background:#0e233a;border:1px solid #233d57;border-radius:13px;margin:8px 0;padding:8px 13px}
 .metroPlot{padding:5px}.metroPlot small{text-align:right}svg{display:block;width:100%;max-height:55vh}
 summary{cursor:pointer;min-height:38px;padding-block:6px;font-weight:600}i{display:inline-block;width:6px;height:20px;vertical-align:middle;margin:0 8px 0 3px;border-radius:5px}
 li{margin-block:4px;padding:4px 0;border-bottom:1px solid #28415a}li::marker{color:#7fdcf0}footer{font-size:12px;color:#91aac6;margin-top:23px;overflow-wrap:anywhere}
 </style></head><body>
 <b>铁程　/　城市接驳</b><h1>${title}</h1>
 <p>${esc(m.asOf)} · ${city.lines.length} 条线路记录 · 含支线及部分其他轨道交通。点击下方线路展开站序。</p>
 <a href="#rail">查看火车站周边公交与城轨 ↓</a>
 ${metroDiagram(city,{line:-1})}
 <h2>线路与换乘</h2><p>同名站换乘仅供参考。线路运行及换乘通道请查当地公告。</p>${lines}
 <h2 id="rail">火车站周边接驳</h2>
 <p>直线距离不等于步行距离。公交同名站牌合并展示，乘车前请核对方向。</p>
 ${rail||'<p>本机暂无该城市匹配的站周接驳资料。</p>'}
 <footer>铁程 · 杨子木<br>轨道资料　${esc(m.source)} · ${esc(m.asOf)}<br>${esc(m.url)}
 <br>公交资料　${esc(b.source)} · ${esc(b.asOf)}<br>${esc(b.url)}
 <br>© OpenStreetMap 贡献者 · ODbL 1.0<br>https://www.openstreetmap.org/copyright<br>个人离线查询使用</footer></body></html>`;
}
function saveCity08(button,index){
 const status=button.nextElementSibling;
 try{
   const city=metroCatalog()[index],html=citySheet08(city);
   if(html.length>2000000){status.textContent='资料超出导出大小限制，请在应用内查看。';return;}
   if(window.RailAndroid?.stationFile){
     window.RailAndroid.stationFile(html);
     status.textContent='请在系统文件选择器中确认保存。';return;
   }
   const a=document.createElement('a'),url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
   a.href=url;a.download='铁程-'+city.name+'-离线交通.html';
   button.parentNode.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
   status.textContent='已请求下载，可在浏览器的下载记录中查看。';
 }catch{status.textContent='无法保存离线资料，请检查本机存储。';}
}
function stationDownload08(s,photo){
 if(!photo?.thumb||photo.img)return '';
 return `<details class="stationCache08" data-place="${esc(s.name)}" ontoggle="if(this.open)stationCachePanel08(this)">
  <summary>车站照片 · 离线保存与查看</summary>
  <small>仅在下载时访问维基共享资源。缩略图保存在本机，清理应用数据后需重新下载。</small>
  <div role="status"></div><div class="cacheButtons08"></div><div class="cachePreview08"></div>
  </details>`;
}
function photoStorage08(url,op='read',payload){
 return new Promise((resolve,reject)=>{
   const request=indexedDB.open('tc-station-pictures-v1',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('photos');
   request.onerror=()=>reject(Error('storage'));
   request.onblocked=()=>reject(Error('blocked'));
   request.onsuccess=()=>{
     const db=request.result;
     try{
       const tx=db.transaction('photos',op==='read'?'readonly':'readwrite'),store=tx.objectStore('photos');
       const task=op==='read'?store.get(url):op==='delete'?store.delete(url):store.put(payload,url);
       tx.oncomplete=()=>{db.close();resolve(task.result);};
       tx.onabort=()=>{db.close();reject(Error('transaction'));};
     }catch(e){db.close();reject(e);}
   };
 });
}
async function fetchStationThumb08(url){
 const u=new URL(url);
 if(!['https://thumb.wikimedia.org','https://upload.wikimedia.org'].includes(u.origin)||!u.pathname.startsWith('/wikipedia/commons/thumb/')||u.username||u.password)throw Error('url');
 let value;
 if(window.RailAndroid?.optionalData)value=await native08('optionalData',url);
 else{
   const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(25000)});
   if(!response.ok||Number(response.headers.get('content-length'))>1048576)throw Error('download');
   const blob=await response.blob();
   if(blob.size>1048576)throw Error('size');
   value=await read08(blob);
 }
 if(!validThumbnail08(value))throw Error('format');
 const image=new Image();image.src=value;await image.decode();
 if(!image.naturalWidth||image.naturalWidth*image.naturalHeight>6000000)throw Error('resolution');
 return value;
}
function validThumbnail08(value){
 return typeof value==='string'&&value.length<1450000&&/^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(value);
}
async function stationCachePanel08(area,op='read'){
 if(area.dataset.busy)return;
 const name=area.dataset.place,photo=window.STATION_PHOTOS?.[name];
 if(!photo?.thumb)return;
 const status=area.querySelector('[role=status]'),preview=area.querySelector('.cachePreview08'),buttons=area.querySelector('.cacheButtons08');
 const url=photo.thumb;
 const action=(title,fn)=>{
   const b=document.createElement('button');b.textContent=title;b.type='button';b.onclick=fn;buttons.appendChild(b);
 };
 buttons.replaceChildren();preview.replaceChildren();area.dataset.busy='1';
 status.textContent=op==='save'?'正在下载…':'正在核对本机缓存…';
 try{
   if(op==='save')await photoStorage08(url,'write',await fetchStationThumb08(url));
   if(op==='delete')await photoStorage08(url,'delete');
   const value=await photoStorage08(url);
   if(validThumbnail08(value)){
     const show=()=>{
       const img=document.createElement('img');img.alt=photo.caption||name;img.src=value;
       preview.replaceChildren(img);
       const note=document.createElement('small');note.textContent=photo.credit;preview.appendChild(note);
     };
     status.textContent='已保存至本机 · 约 '+Math.round(value.length*.75/1024)+' KB';
     action('查看本机照片',show);
     action('删除缓存',()=>stationCachePanel08(area,'delete'));
     if(op==='save')show();
   }else{
     status.textContent=op==='delete'?'本机照片已移除。':'尚未下载。';
     action('下载离线照片',()=>stationCachePanel08(area,'save'));
   }
 }catch{
   status.textContent=op==='save'?'下载或保存失败，请核对网络及存储空间，亦可直接查看图片来源。':'无法访问本机图片缓存。';
   action('重试',()=>stationCachePanel08(area,op));
 }finally{delete area.dataset.busy;}
}
