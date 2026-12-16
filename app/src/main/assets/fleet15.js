// Offline procedural paint. The canvas is a UV map for an actual 3D shell,
// independent of the Commons photographs. Each half is painted separately.
function fleetSkin15(id,profile){
 const sheet=document.createElement('canvas');sheet.width=2048;sheet.height=512;
 const p=sheet.getContext('2d',{willReadFrequently:true}),n=profile?.name||['CR400AF','CR400BF','CRH380A','CR300AF'][id];
 const bf=id===1,crh=n.startsWith('CRH'),future=n.startsWith('CR450'),short=profile?.shape==='short';
 const winter=n.includes('冬奥版'),violet=n.includes('亚运版'),ztrain=/CR400[AB]F-\w*[ZS]/.test(n);
 const stripe='#'+(profile?.accent||[0xcb2339,0xd3a04c,0x28609b,0x217fc4][id]).toString(16).padStart(6,'0');
 const X=x=>(x+6.1)/12*2047,Y=a=>256+a*255/Math.PI;
 const pen=(x,y)=>p.moveTo(X(x),Y(y)),to=(x,y)=>p.lineTo(X(x),Y(y));
 const curve=(a,b,c,d,e,f)=>p.bezierCurveTo(X(a),Y(b),X(c),Y(d),X(e),Y(f));
 const fill=(color,draw)=>{p.beginPath();draw();p.closePath();p.fillStyle=color;p.fill();};
 const line=(color,w,draw)=>{p.beginPath();draw();p.strokeStyle=color;p.lineWidth=w;p.stroke();};
 const grad=(x,y,a,b,...colors)=>{const g=p.createLinearGradient(X(x),Y(y),X(a),Y(b));colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;};
 const pane=(x,y,w,h,r,c)=>{
  const a=X(x),b=Y(y),e=X(x+w),f=Y(y+h);r=Math.min(r,(f-b)/2,(e-a)/2);
  fill(c,()=>{p.moveTo(a+r,b);p.arcTo(e,b,e,f,r);p.arcTo(e,f,a,f,r);p.arcTo(a,f,a,b,r);p.arcTo(a,b,e,b,r);});
 };
 const cab=[-3.55,-4.13,-3.08,-3.55][id];
 const front=short?-5.68:future?-4.29:bf?-5.59:crh?-4.16:-4.92;
 const back=short?-4.59:future?-3.48:bf?-4.2:crh?-3.10:-3.75;
 const door=cab+1.0;
 const metal=crh||bf?'#f4f5f3':'#e2e7e8';
 p.fillStyle=metal;p.fillRect(0,0,2048,512);
 for(const sign of [1,-1]){
  p.save();if(sign<0){p.translate(0,512);p.scale(1,-1);}
  fill(grad(0,0,0,3.15,'#c2d0dc','#e3edf2',metal,'#d6e0e5','#7c8994'),()=>{pen(-6.1,0);to(5.91,0);to(5.91,3.16);to(-6.1,3.16);});
  fill(grad(0,2.12,0,3.14,'#99a5ae','#5b6975','#435565'),()=>{pen(-6.1,2.32);curve(-5,2.10,-3.65,2.16,-3.2,2.16);to(5.91,2.16);to(5.91,3.16);to(-6.1,3.16);});
  line('#88939b',1.2,()=>{pen(-5.6,2.24);to(5.9,2.18);});
  if(n.startsWith('CRH380A'))fill('#9eabb5',()=>{pen(-6.1,0);to(cab+.22,0);curve(cab+.13,.49,cab-.33,.96,-4.10,1.21);curve(-4.83,1.59,-5.55,1.82,-6.1,2.02);});
  const waist=crh?1.70:1.764;
  if(!crh||/^CRH380/.test(n))fill(grad(0,1,0,1.78,'#5b6a76','#22313f','#415365'),()=>{pen(cab-.4,1.69);curve(cab+.02,1.48,cab+.26,1.075,cab+.81,1.075);to(5.9,1.075);to(5.9,1.687);to(cab+.4,1.687);});
  const bow=(lift=0)=>{
    pen(-5.91,(bf?1.08:1.92)+lift);
    curve(-5.54,(bf?.84:1.91)+lift,cab-.85,(bf?1.61:1.50)+lift,cab+.40,waist+lift);
    to(6,waist+lift);
  };
  line(stripe,crh?10:7,bow);
  if(bf||future||ztrain)line(stripe,2,()=>bow(.092));
  if(ztrain||winter||violet){
   fill(grad(-5,0,4,2,stripe,winter?'#8cd9ef':violet?'#e697ed':'#faf9ec',stripe),()=>{
    pen(-5.86,2);curve(-3.82,2.45,-1.23,1.53,.08,1.77);curve(1.78,2.18,3.33,1.84,6,1.62);
    to(6,2.17);curve(3.6,2.28,1.79,2.13,-.37,2.02);curve(-2.34,1.84,-3.54,2.38,-5.86,2.1);
   });
   if(winter)for(let i=0;i<22;i++){p.save();p.translate(X(-4.84+i*.48),Y(1.88+i%4*.06));p.strokeStyle='#fcffff';p.lineWidth=1.6;for(let t=0;t<6;t++){p.rotate(Math.PI/3);p.beginPath();p.moveTo(0,0);p.lineTo(10,0);p.moveTo(5,0);p.lineTo(8,3);p.stroke();}p.restore();}
  }
  const visor=(margin)=>{pen(front+margin,0);curve(front+.04+margin,.4,front+.33+margin,.75,back+.07-margin,.93-margin);to(back+.14-margin,.67-margin);curve(back+.12-margin,.41,back+.06-margin,.16,back+.04-margin,0);};
  fill('#142332',()=>visor(0));fill('#728999',()=>visor(.026));fill(grad(front,0,back,.3,'#182432','#092037','#2b425a','#5585a0','#122a3d'),()=>visor(.068));
  line('#8eafbf',3,()=>{pen(front+.2,.02);curve(front+.21,.13,front+.35,.58,back-.03,.74);});
  line('#131d28',5,()=>{pen(front+.19,.16);to(back-.23,.55);pen(front+.43,.30);to(back-.17,.61);});
  if(!future)line('#1d3044',5,()=>{pen(front,0);to(back,0);});
  fill('#192936',()=>{pen(back+.18,.86);to(back+.56,.99);to(back+.58,1.39);to(back+.24,1.28);});
  fill(grad(back,.95,back+.6,1.47,'#709bb3','#082336'),()=>{pen(back+.21,.92);to(back+.52,1.02);to(back+.54,1.34);to(back+.28,1.24);});
  const lamp=short?-5.83:future?-5.32:bf?-5.61:crh?-4.72:-5.31,a=bf?.91:crh?1.14:1.03;
  const light=(margin)=>{pen(lamp+margin,a+.10-margin);curve(lamp+.11,a-.20,lamp+.37,a-.35+margin,lamp+.53-margin,a-.39+margin);curve(lamp+.41,a-.1,lamp+.25,a+.09-margin,lamp+margin,a+.10-margin);};
  fill('#101927',()=>light(0));fill('#7d9dad',()=>light(.041));fill('#fff7ce',()=>light(.077));
  line('#647780',1.6,()=>{pen(-5.56,0);curve(-5.61,.56,-5.53,1.12,-5.69,1.67);to(-5.69,2.18);pen(-6.1,1.61);to(-5.69,1.67);});
  const type=n.split(' ')[0];
  for(let i=0,x=door+.598;x<5.39;x+=.581,i++){
   pane(x,1.13,.47,.454,8,'#8c9ca9');pane(x+.009,1.148,.453,.42,7,'#10202c');
   pane(x+.023,1.171,.425,.363,6,grad(x,1.174,x+.19,1.609,'#648eab','#193245','#0b2235'));
   pane(x+.038,1.195,.389,.02,1,'#a5bed1');pane(x+.033,1.377,.405,.012,1,'#6d8294');
   if(i%2===0)pane(x+.07,1.434,.045,.087,2,'#648596');
  }
  for(let i=0;i<21;i++)pane(-1.26+i*.116,.15,.067,.35,1,'#8195a2');
  for(let i=0;i<7;i++)pane(-1.88+i*1.07,2.174,.97,.281,5,'#697b8a');
  for(let i=0;i<7;i++)pane(-1.86+i*1.07,2.195,.93,.228,4,'#8294a3');
  line('#8c939a',1.4,()=>{pen(5.72,.11);to(5.72,2.22);});
  p.save();p.translate(X(door+1.1),Y(1.998));p.scale(1.16,sign);
  p.fillStyle='#354053';p.font='italic bold 16px sans-serif';p.fillText(crh?'和谐号':'复兴号',0,3);
  p.font='bold 13px sans-serif';p.fillText(type,369,4);p.restore();
  p.restore();
 }
 const skin=p.getImageData(0,0,2048,512).data;
 for(let i=0;i<skin.length;i+=4){
  if(skin[i]<100&&skin[i+1]<141&&skin[i+2]>skin[i]+12)skin[i+3]=254;
  if(skin[i]>240&&skin[i+1]>228&&skin[i+2]<217)skin[i+3]=253;
 }
 return skin;
}
const fleet15=(()=>{
 const facts=/*facts15*/{"2":[211.35,3360,3850,25650,17800,null,null,12000,"2024年11月"],"3":[211.35,3360,3850,25650,17800,null,null,12000,"2026年11月"],"4":[416.55,3360,3850,25650,17800,null,null,24000,"2026年11月"],"5":[211.4,3360,3850,25650,17800,2500,920,12000,"2024年12月"],"6":[211.4,3360,3850,25650,17800,2500,920,null,null],"7":[416.6,3360,3850,25650,17800,2500,920,24000,null],"8":[208.8,3360,4050,25650,17800,2500,920,10000,"2015年05月"],"9":[208.95,3360,4050,25650,17800,2500,920,10000,"2017年07月"],"10":[208.95,3360,4050,25650,17800,2500,920,10000,"2018年05月"],"11":[414.15,3360,4050,25650,17800,2500,920,20000,"2017年12月"],"12":[439.8,3360,4050,25650,17800,2500,920,20800,"2018年07月"],"13":[208.95,3360,4050,25650,17800,2500,920,10000,"2020年09月"],"14":[208.95,3360,4050,25650,null,null,null,12320,"2020年10月"],"15":[208.95,3360,4050,25650,17500,2500,920,14080,"2022年09月"],"16":[208.95,3360,4050,25650,17800,2500,920,10000,"2018年08月"],"21":[209.06,3360,4050,25650,17800,2500,920,10000,"2019年12月"],"22":[209.06,3360,4050,25650,17800,2500,920,10000,"2021年05月"],"23":[414.26,3360,4050,25650,17800,2500,920,20000,"2023年09月"],"24":[439.8,3360,4050,25650,17800,2500,920,20800,"2021年05月"],"25":[209.06,3360,4050,25650,17800,2500,920,10000,"2024年04月"],"26":[414.26,3360,4050,25650,17800,2500,920,20000,"2025年09月"],"27":[439.91,3360,4050,25650,17800,2500,920,20800,"2024年04月"],"28":[414.26,3360,4050,25650,17800,2500,920,20000,"2024年09月"],"29":[209.06,3360,4050,25650,17800,2500,920,10000,"2026年05月"],"33":[208.08,3360,4050,25650,17800,2500,920,10400,"2015年05月"],"34":[209.06,3360,4050,25650,17800,2500,920,10400,"2017年07月"],"35":[414.26,3360,4050,25650,17800,2500,920,20800,"2017年12月"],"36":[413.28,3360,4050,25650,17800,2500,920,20800,"2017年02月"],"37":[439.91,3360,4050,25650,17800,2500,920,20800,"2018年07月"],"38":[209.06,3360,4050,25650,17800,2500,920,10400,"2019年05月"],"39":[414.26,3360,4500,25650,17800,2500,920,20800,"2020年06月"],"42":[210.9,3360,4050,25650,17500,2500,920,13040,"2020年08月"],"43":[211.06,3360,4050,25650,17500,2500,920,12800,"2020年10月"],"44":[211.31,3360,4050,25650,17800,2500,920,10400,"2018年12月"],"45":[211.31,3360,4050,25650,17800,2500,920,10400,"2020年11月"],"46":[211.31,3360,4050,25650,17800,2500,920,10400,"2021年05月"],"47":[211.31,3360,4050,25650,17800,2500,920,10400,"2023年07月"],"48":[416.51,3360,4050,25650,17800,2500,920,20800,"2022年08月"],"49":[442.16,3360,4050,25650,17800,2500,920,20800,"2021年05月"],"50":[211.31,3360,4050,25650,17800,2500,920,10400,"2021年05月"],"51":[211.31,3360,4050,25650,17500,2500,920,14560,"2021年06月"],"52":[211.31,3360,4050,25650,17800,2500,920,10400,"2023年04月"],"55":[211.31,3360,4050,25650,17800,2500,920,10400,"2024年05月"],"56":[416.51,3360,4050,25650,17800,2500,920,20800,"2025年05月"],"57":[442.16,3360,4050,25650,17800,2500,920,20800,"2024年06月"],"58":[211.31,3360,4050,25650,17800,2500,920,10400,"2024年07月"],"59":[211.31,3360,4050,25650,17800,2500,920,10400,"2026年05月"],"62":[211.31,3360,4050,25650,17800,2500,920,10400,"2026年09月"],"64":[208.95,3360,4050,25650,17800,2500,920,5600,"2018年10月"],"65":[208.95,3360,4050,25650,17800,2500,920,5600,"2020年08月"],"66":[208.95,3360,4050,25650,null,null,null,10000,"2026年02月"],"68":[208.95,3360,4050,25650,17800,2500,920,5600,"2018年10月"],"69":[208.95,3360,4050,25650,17800,2500,920,5600,"2020年08月"],"70":[209.06,3360,4050,25650,null,null,null,10400,"2026年02月"],"75":[234.66,3360,4180,26300,null,null,null,null,"2024年03月"],"78":[234.66,3360,4180,26300,null,null,null,null,"2024年04月"],"84":[465.17,3105,4433,26576,null,null,null,11440,"2018年05月"],"85":[234.5,3105,4433,26576,null,null,null,5720,"2018年12月"],"86":[465.17,3105,4433,26576,null,null,null,11440,"2019年01月"],"87":[233.9,3105,4433,26576,null,null,null,5720,"2018年04月"],"88":[465.17,3105,4433,26576,null,null,null,11440,"2018年08月"],"89":[234.5,3105,4433,26576,null,null,null,5720,"2018年12月"],"90":[234.5,3105,4433,26576,null,null,null,5720,"2017年03月"],"91":[465.17,3105,4433,26576,null,null,null,11440,"2018年05月"],"92":[234.5,3105,4433,26576,null,null,null,5720,"2018年12月"],"93":[465.17,3105,4433,26576,null,null,null,11440,"2019年01月"],"94":[310.29,3104,4433,26576,null,null,null,null,"2019年08月"],"95":[232.4,3360,4436,26300,null,null,null,5720,"2020年04月"],"97":[232.4,3360,4436,26300,null,null,null,5720,"2020年04月"],"98":[232.4,3360,4436,26300,null,null,null,5720,"2020年04月"],"99":[232.4,3360,4436,26300,null,null,null,5720,"2021年10月"],"100":[232.4,3360,4436,26300,10055,2800,915,5720,"2021年05月"],"102":[302.96,3360,4436,26300,10055,2800,915,null,null],"103":[309.0,3360,4433,26300,null,null,null,12920,"2021年04月"],"104":[232.4,3360,4433,26300,null,null,null,5720,"2023年11月"],"105":[459.46,3360,4433,26300,null,null,null,11440,"2023年11月"],"106":[485.76,3360,4433,26300,null,null,null,11440,"2026年01月"],"107":[153.5,3360,4433,26300,null,null,null,null,"2025年11月"],"108":[236.46,3360,4433,26300,null,null,null,7344,"2022年10月"],"109":[459.46,3360,4433,26300,null,null,null,11440,"2025年09月"],"110":[232.4,3360,4433,26300,null,null,null,5720,"2022年12月"],"111":[459.46,3360,4433,26300,null,null,null,11440,"2023年11月"],"112":[485.76,3360,4433,26300,null,null,null,11440,"2025年09月"],"113":[153.5,3360,4433,26300,null,null,null,null,"2024年12月"],"115":[153.5,3360,4433,26300,10055,2800,915,5720,"2025年09月"],"116":[153.5,3360,4433,26300,10055,2800,915,5720,"2026年05月"],"117":[153.5,3360,4433,26300,null,null,null,5720,"2026年05月"],"119":[203.0,3380,3700,25000,17500,2500,860,9600,"2010年09月"],"120":[203.0,3380,3700,25000,17500,2500,860,9600,"2013年10月"],"121":[203.0,3380,3700,25000,17500,2500,860,9600,"2013年11月"],"122":[203.0,3380,3700,25000,17500,2500,860,12320,"2011年03月"],"123":[203.0,3380,3700,25000,17500,2500,860,12320,"2014年06月"],"124":[203.0,3380,3700,25000,17500,2500,860,9600,"2014年06月"],"125":[403.0,3380,3700,25000,17500,2500,860,21560,"2010年10月"],"126":[403.0,3380,3700,25000,17500,2500,860,21560,"2011年07月"],"127":[403.0,3380,3700,25000,17500,2500,860,21560,"2015年12月"],"128":[153.5,2950,3650,25000,17500,2800,920,22800,"2011年12月"],"129":[203.0,3380,3700,25000,17500,2500,860,11040,"2015年07月"],"130":[200.67,3257,3890,24825,17375,2500,920,9376,"2011年05月"],"131":[202.95,3265,3890,25000,17375,2500,920,9376,"2013年12月"],"132":[202.95,3265,3890,25000,17375,2500,920,9376,"2013年12月"],"133":[202.95,3257,3890,25000,17375,2500,920,9376,"2016年04月"],"134":[399.27,3257,3890,24825,17375,2500,920,18752,"2010年05月"],"135":[399.27,3257,3890,24825,17375,2500,920,18752,"2013年12月"],"136":[399.27,3257,3890,24825,17375,2500,920,18752,"2015年12月"],"137":[202.95,3265,3890,25000,17375,2500,920,9376,"2015年01月"],"138":[200.8,3257,3910,24825,17375,2500,920,13800,"2011年04月"],"139":[400.47,3257,3890,24825,17375,2500,920,19680,"2011年05月"],"140":[215.3,3368,4160,26600,18800,2700,920,10080,"2012年06月"],"141":[215.3,3368,4160,26600,18800,2700,920,10080,"2015年02月"],"142":[428.1,3368,4160,26600,18800,2700,920,20160,null],"143":[304.7,3380,3650,25000,17500,2500,860,10260,"2004年01月"],"144":[304.7,3360,3600,25000,17500,2500,860,12200,"2026年04月"],"145":[213.5,3328,4040,26600,19000,2700,915,5300,"2006年08月"],"146":[213.5,3328,4040,26600,19000,2700,915,5300,"2010年09月"],"147":[426.3,3328,4040,26600,19000,2700,915,11000,"2009年03月"],"148":[428.96,3328,4040,26600,18800,2700,915,11000,"2009年03月"],"149":[428.96,3328,4040,26600,18800,2700,915,11000,"2012年10月"],"150":[207.89,3358,4160,25650,18000,2700,915,5500,"2015年01月"],"151":[413.09,3358,4160,25650,18000,2700,915,11000,"2015年08月"],"154":[201.4,3380,3700,25000,17500,2500,860,4800,"2006年03月"],"155":[201.4,3380,3700,25000,17500,2500,860,4800,"2007年01月"],"156":[201.4,3380,3700,25000,17500,2500,860,4800,"2013年09月"],"157":[401.4,3380,3700,25000,17500,2500,860,9600,"2008年06月"],"158":[401.4,3380,3700,25000,17500,2500,860,9600,"2017年11月"],"159":[401.4,3380,3700,25000,17500,2500,860,9600,"2008年09月"],"160":[201.4,3380,3700,25000,17500,2500,860,4800,"2015年07月"],"161":[201.4,3380,3700,25000,17500,2500,860,4800,"2013年09月"],"162":[201.4,3380,3700,25000,17500,2500,860,7200,"2007年12月"],"165":[201.4,3380,3700,25000,17500,2500,860,8760,"2010年01月"],"166":[201.4,3380,3700,25000,17500,2500,860,8760,"2010年04月"],"167":[201.4,3330,3700,25000,17500,2500,860,4800,"2015年12月"],"168":[401.4,3330,3700,25000,17500,2500,860,9600,"2015年08月"],"169":[401.4,3330,3700,25000,17500,2500,860,9600,"2015年08月"],"170":[412.75,3330,4050,25650,17500,2500,860,10304,"2017年03月"],"171":[201.4,3330,3860,25000,17500,2500,860,5840,"2014年09月"],"172":[201.4,3330,3860,25000,17500,2500,860,5840,"2016年01月"],"174":[200.67,3265,3890,24825,17375,2500,920,8992,"2007年12月"],"175":[200.67,3265,3890,24825,17375,2500,920,8960,"2009年10月"],"176":[202.0,3300,3900,24825,17375,2500,860,5280,"2013年06月"],"177":[209.75,3300,3900,25650,17800,2500,920,5888,"2016年10月"],"178":[209.75,3300,3900,25650,17800,2500,920,5888,"2016年10月"],"179":[104.1,3300,3900,25650,17800,2500,920,2800,"2018年11月"],"180":[101.4,3300,3900,25000,17800,2500,920,2800,"2021年12月"],"181":[414.95,3300,3900,25650,17800,2500,920,11776,"2016年11月"],"182":[201.3,3300,3900,24700,null,null,null,5520,"2013年04月"],"183":[207.0,3360,4500,25650,null,null,null,null,"2017年02月"],"185":[211.5,3200,4270,25900,19000,2700,890,5680,"2006年12月"],"186":[211.5,3200,4270,25900,19000,2700,890,5680,"2013年12月"],"189":[211.5,3200,4270,25900,19000,2700,890,5680,"2008年06月"],"190":[418.7,3300,4050,25900,19000,2700,890,11360,"2015年12月"],"191":[418.7,3300,4050,25900,19000,2700,890,11360,"2016年11月"],"192":[211.5,3300,3900,25900,19000,2700,890,7480,"2016年12月"],"196":[103.0,3300,4350,25000,17500,2500,860,2400,"2024年07月"],"197":[100.67,3300,3950,25000,17500,2500,860,null,"2021年09月"],"198":[201.4,3300,3860,25000,17500,2500,860,5520,"2012年11月"],"199":[201.4,3300,3860,25000,17500,2500,860,5520,"2017年03月"],"200":[201.4,3300,3860,25000,17500,2500,860,5520,"2019年12月"],"201":[201.4,3300,3860,25000,17500,2500,860,5520,"2018年01月"],"202":[200.5,3300,3860,25000,17500,2500,860,5520,"2022年05月"],"203":[101.4,3300,3860,25000,17500,2500,860,2760,"2017年09月"],"204":[100.5,3300,3860,25000,17500,2500,860,2760,"2021年11月"],"205":[201.4,3300,3860,25000,17500,2500,860,5152,"2013年07月"],"206":[101.4,3300,3860,25000,17500,2500,860,2576,"2017年09月"],"207":[100.5,3300,3860,25000,17500,2500,860,2576,"2021年11月"],"208":[102.66,3300,3880,25420,17500,2500,860,2200,"2014年11月"],"209":[76.14,2820,3860,25000,16500,2400,null,2616,"2021年03月"],"218":[100.5,3300,3880,25000,17500,2500,920,null,"2013年07月"],"221":[100.0,3300,3900,25000,null,null,null,2760,"2015年05月"],"222":[70.0,3091,3842,22800,null,null,null,2450,"2018年04月"],"230":[103.7,3300,3930,25000,17500,2500,860,2760,"2018年11月"],"231":[104.1,3300,3900,25000,17800,2500,920,2760,"2019年10月"],"232":[78.3,3300,3930,25000,17500,2500,860,1280,"2024年01月"],"233":[95.3,3000,3842,21880,15700,2500,840,3600,"2024年03月"],"235":[100.5,3300,3880,25000,17500,2500,920,3000,"2023年06月"],"237":[100.5,3300,3880,25000,17500,2500,920,3000,"2026年09月"],"239":[200.5,3300,3880,25000,null,null,null,null,"2026年07月"],"240":[100.5,3300,3880,25000,null,null,null,null,"2026年01月"],"244":[100.3,3300,3880,25000,17500,2500,920,2576,"2016年11月"],"245":[100.3,3300,3880,25000,17500,2500,920,2576,"2019年12月"],"246":[60.756,2860,4318,16800,null,null,null,1800,"2015年07月"],"247":[60.756,2860,4236,16800,null,null,null,null,"2014年10月"],"248":[206.98,3360,4500,25650,17500,2500,920,6400,"2018年06月"],"249":[158.0,2800,4500,25650,null,null,null,null,"2021年05月"],"250":[111.5,2860,4300,16800,null,null,null,2200,"2019年09月"],"251":[227.275,3360,4050,25650,10170,3000,915,5600,"2018年09月"],"252":[265.0,2850,3860,26600,null,2900,null,6400,"2018年11月"],"258":[107.2,3360,4050,25650,17800,2500,null,2920,"2019年09月"],"263":[256.0,2905,4130,26600,8200,1900,null,4380,"2014年04月"],"265":[168.0,3000,4200,null,null,null,null,3440,"2025年08月"],"272":[225.18,3105,4433,26600,null,null,null,4240,"2008年07月"],"273":[254.78,3105,4433,26600,null,null,null,4240,"2019年08月"],"275":[130.7,3700,4200,null,null,null,null,null,"2021年07月"]};
  const byId=i=>facts[i]||[],types=['CR400AF','CR400BF','CRH380A','CR300AF'],dates=['展厅','晨光','夜行','动车所','典藏馆'];
 const groups=['全部','复兴号','和谐号','城际','其他','收藏'];
 const category=r=>/^CR\d/.test(r.n)?1:/^CRH/.test(r.n)?2:/城际|Cinova/.test(r.g)?3:4;
 const count=r=>{const m=r.c.match(/^(\d+)M(?:(\d+)T)?$/);return m?+m[1]+(+m[2]||0):0;};
 const key='tc-fleet15';
 const favorites=()=>{const v=pref09(key,[]);return Array.isArray(v)?v.filter(a=>typeof a==='string'):[];};
 const tag=r=>r.n+'|'+r.u.split('/').slice(-2,-1)[0];
 const eco=()=>document.body.classList.contains('eco11');
 const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
 const names=['车头','整列','逐车','车门','车底','连接','车顶'];
 const families=[
  [/^CR450AF/,'CR450AF',0,0xd22b42,'长车鼻与较低的车顶，关注低阻力外形。','long'],
  [/^CR450BF/,'CR450BF',1,0xe6b152,'观察长鼻锥与过渡到车侧的金色饰带。','long'],
  [/^CR400AF/,'CR400AF',0,0xca203b,'银灰车体，红色腰线从车鼻向车身过渡。'],
  [/^CR400BF/,'CR400BF',1,0xc39549,'饱满的前端与黑色面罩，注意窗下的金色线条。'],
  [/^CR300AF/,'CR300AF',3,0x2075bf,'蓝色线条的 250 公里级动车组，车身比例与 CR400AF 接近。'],
  [/^CR300BF/,'CR300BF',1,0x147ec2,'关注蓝色饰带与较宽的前窗。'],
  [/^CRH380A/,'CRH380A',2,0x286293,'流线型低车鼻，银色头罩与蓝色饰带。'],
  [/^CRH380[BC]/,'CRH380B / C',1,0x23659d,'较宽的前窗与蓝色侧带，长短编组有别。','round'],
  [/^CRH380D/,'CRH380D',0,0x285ea0,'观察宽车身和流线型车头的过渡。','round'],
  [/^CRH1/,'CRH1',1,0x316994,'注意车体断面、车端的短鼻轮廓和车窗比例。','short'],
  [/^CRH2/,'CRH2',2,0x285c9e,'宽车身与低重心轮廓，观察同一系列的不同编组。','bullet'],
  [/^CRH3/,'CRH3',1,0x2b558e,'观察向前下方收窄的鼻部。','round'],
  [/^CRH5/,'CRH5',1,0x2964a2,'较高的车体断面，观察较短车头的过渡。','short'],
  [/^CRH6/,'CRH6',0,0x238ec2,'面向城际出行的车型，注意短编组与长编组的差别。','round']
 ];
 const group=i=>families.find(([re])=>re.test(fleet[i].n));
 function profile(i){
   const row=fleet[i],metric=byId(i),g=group(i),cars=count(row);
   if(!g||!metric[0]||!metric[1]||!metric[2]||cars<4||cars>18||/380AM|试验|实验|检测|货运|双层|^CRH380AJ|^CRH380BJ|^CRH2J|^CRH5J/.test(row.n))return null;
   const [,family,id,ink,note,shape]=g,name=row.n;
   const accent=name.includes('冬奥')?0x148ec9:name.includes('亚运')?0x9134c7:ink;
   let sections;
   if(shape){
     const radii={short:[.38,.61,.69,.752,.79,.82],round:[.19,.44,.59,.70,.79,.82],bullet:[.2,.41,.57,.675,.76,.82],long:[.09,.31,.47,.67,.765,.82]}[shape];
     const tops={short:[.811,1.055,1.31,1.58,1.735,1.814],round:[.625,.813,1.09,1.405,1.705,1.814],bullet:[.56,.745,.933,1.07,1.52,1.78],long:[.46,.58,.79,1.17,1.62,1.813]}[shape];
     const len={short:1.72,round:2.43,bullet:2.85,long:3.44}[shape];
     sections=radii.map((r,j)=>[-6.1+len*[0,.065,.22,.47,.77,1][j],j?.285:.33,tops[j],r]);
     sections.push([5.9,.285,tops[5],.82]);
   }
   return {name,family,id,shape,sections,cars,metric,accent,note};
 }
 function scene(c,k,shift){
  const g=c.getContext('2d'),w=c.width,h=c.height;
  g.save();g.scale(w/760,h/510);
  const bg=g.createLinearGradient(0,0,0,510);
  const colors=[['#06172e','#275270','#10263d','#051326'],['#25679c','#ffe3b2','#6c929d','#153b57'],['#030e28','#363869','#121c3e','#040e23'],['#05132b','#173959','#11253b','#040a18'],['#231415','#89522d','#523328','#170f12']][k];
  [0,.53,.61,1].forEach((v,i)=>bg.addColorStop(v,colors[i]));g.fillStyle=bg;g.fillRect(0,0,760,510);
  const lamp=g.createRadialGradient(540,102,12,540,102,232);lamp.addColorStop(0,['#c3fcff77','#fff2cedd','#5676d99c','#009bec88','#ffc775bb'][k]);lamp.addColorStop(1,'#c7faff00');g.fillStyle=lamp;g.fillRect(0,0,760,340);
  if(k>=3){
   const antique=k===4;
   const metal=antique?'#40251e':'#0d1c30',beam=antique?'#ffd688':'#97eaff';
   for(let i=0;i<7;i++){
    const x=124*i-9;g.fillStyle=metal;g.fillRect(x,0,9,302);g.fillRect(x-4,248,17,54);
    g.fillStyle=antique?'#fcb56c33':'#1c557a';g.fillRect(x+10,94,114,129);
    g.fillStyle=metal;
    for(let j=1;j<5;j++)g.fillRect(x+10+j*23,94,2,129);
    for(let j=0;j<6;j++)g.fillRect(x+10,94+j*26,114,2);
    g.fillRect(x,0,124,9);g.strokeStyle=metal;g.lineWidth=7;
    g.beginPath();g.moveTo(x+5,95);g.quadraticCurveTo(x+66,antique?-34:28,x+129,95);g.stroke();
    g.save();g.fillStyle=beam;g.shadowColor=beam;g.shadowBlur=18;
    g.fillRect(x+(antique?52:20),70,antique?28:93,antique?9:3);g.fillRect(x+9,292,115,2);g.restore();
   }
   g.fillStyle=beam+'2a';
   for(let i=-6;i<7;i++){g.beginPath();g.moveTo(380,297);g.lineTo(380+i*138,510);g.lineTo(388+i*138,510);g.fill();}
   for(let j=0;j<8;j++)g.fillRect(0,301+4*j*j,760,1);
  }else if(k===0){
   for(let i=-6;i<10;i++){g.fillStyle='#9ae8ff17';g.beginPath();g.moveTo(395,286);g.lineTo(390+i*156,510);g.lineTo(393+i*156,510);g.fill();}
   for(let i=0;i<12;i++)g.fillRect(0,292+i*i*2,760,1.3);
   for(let i=0;i<7;i++){g.fillStyle='#85cefc23';g.fillRect(44+111*i,0,3,301);g.fillRect(51+111*i,0,1,301);}
   g.shadowBlur=13;g.shadowColor='#8deeff';g.fillStyle='#acf2ff';g.fillRect(50,282,660,2);g.fillRect(237,18,289,3);
  }else{
   g.fillStyle=k===1?'#fffcdf':'#d1e5ff';g.beginPath();g.arc(589,94,k===1?45:28,0,Math.PI*2);g.fill();
   if(k===1)for(let j=0;j<3;j++){
    g.fillStyle=['#82a2afa1','#4e7b91a0','#284c69b8'][j];g.beginPath();g.moveTo(0,311);
    for(let x=0;x<=768;x+=8){const a=x-shift*(1+j);g.lineTo(x,163+j*47+27*Math.cos(.041*a+j)+14*Math.sin(.015*a)+8*Math.sin(.087*a+j));}
    g.lineTo(768,311);g.fill();
   }else for(let j=0;j<3;j++){
    for(let i=0;i<28;i++){
     const x=(i*34+shift*(2+j))%952-85,y=103+32*j+((i*73+j*43)%101);
     g.fillStyle=['#243658','#142545','#0a1731'][j];g.fillRect(x,y,32,317-y);
     for(let f=y+9;f<305;f+=14)for(let h=0;h<3;h++){
      g.fillStyle=(i+f+h)%5===0?'#ffcb85':(i+f+h)%3===0?'#6fb4dfaa':'#5995ba32';g.fillRect(x+3+h*10,f,5,4);
     }
    }
   }
   g.fillStyle='#d6eff66b';g.fillRect(0,312,760,2);
   for(let j=0;j<18;j++){g.fillStyle=j%2?'#c1ebff3b':'#181b4570';g.fillRect((86*j+shift*27)%1010-210,317+9*j,187+j*3,1.7);}
  }
  g.restore();
 }
 function open(initial='CR400AF'){
  let active=typeof initial==='number'&&fleet[initial]?initial:Math.max(0,fleet.findIndex(r=>r.n===initial));
  if(typeof initial!=='number'&&!fleet.some(r=>r.n===initial))active=9;
  const d=toolDialog08('动车组图鉴',`<section class="f15"><div class="fnav15">${['三维展台','车型家族','收藏车库'].map((v,i)=>`<button data-page="${i}">${v}</button>`).join('')}</div>
   <div class="fbody15"></div></section>`,'fleet15');
  const $=s=>d.querySelector(s),on=(s,f)=>{const b=$(s);if(b)b.onclick=f;},each=(k,f)=>d.querySelectorAll('[data-'+k+']').forEach(b=>b.onclick=()=>f(+b.dataset[k],b));
  const root=$('.fbody15'),texture=new Map(),buffers=new WeakMap();
  let view=0,family=0,focus='',model=profile(active),page=0,k=0,motion=false,clock=0,last=0,timer=0,shift=0,door=0,frame=0,spin=0,drag=null,closed=false,paintId=-1;
  let zoom=1,yaw=-.88,pitch=.22,lamp=.15,car=0,expanded=false,filter='',only3d=false;
  function reset(){
    stop();zoom=view===1?.86:1;yaw=[-.87,-.31,-.08,-.29,-.36,.35,-.4][view];pitch=[.22,.16,.11,.13,.09,.21,.24][view];lamp=.15;door=shift=spin=0;
  }
  function stop(){
    motion=false;last=clock=0;
    clearTimeout(timer);timer=0;
    if($('[data-play]'))$('[data-play]').textContent=['环绕','环绕','巡览','开关门','分离','环绕','环绕'][view];
  }
  function release(){
   closed=true;stop();cancelAnimationFrame(frame);texture.clear();
   document.removeEventListener('visibilitychange',visibility);window.removeEventListener('resize',askDraw);
  }
  function visibility(){if(document.hidden)stop();else if(d.open)askDraw();}
  d.addEventListener('close',release,{once:true});document.addEventListener('visibilitychange',visibility);window.addEventListener('resize',askDraw);
  function askDraw(){if(!closed&&d.open&&!frame&&!page&&model&&!document.hidden)frame=requestAnimationFrame(render);}
  function render(now){
   frame=0;if(!d.isConnected){release();return;}
   const c=$('[data-render]'),bg=$('[data-backdrop]');
   if(!d.open||page||!model||!c||!c.clientWidth)return;
   if(motion&&document.querySelectorAll('dialog[open]').length&&[...document.querySelectorAll('dialog[open]')].at(-1)!==d)stop();
   if(motion){
    const dt=last?Math.min(.17,(now-last)/1000):0;last=now;clock+=dt;
    if(view===3){door=clamp(Math.min(clock/1.1,(4-clock)/1.1),0,1);if(clock>4)stop();}
    else if(view===4)spin=.49-.48*Math.cos(clock*1.7);
    else if(view===2){
     const i=(car+clock*.49)%model.cars;
     if($('[data-unit]'))$('[data-unit]').textContent=String(Math.min(model.cars,1+Math.floor(i))).padStart(2,'0')+' / '+model.cars;
    }else yaw+=dt*.26;
    if(k)shift+=dt*11;
    if(k&&view===0)lamp=Math.sin(clock*.9)*.59;
   }
   const quick=motion||!!drag,ratio=eco()?1:quick?1.1:Math.min(2.2,1180/c.clientWidth);
   const w=Math.max(1,Math.round(c.clientWidth*ratio)),h=Math.max(1,Math.round(c.clientHeight*ratio));
    const redraw=bg.width!==w||bg.height!==h||paintId!==k||(k===1||k===2)&&motion;
   if(redraw){if(bg.width!==w||bg.height!==h){bg.width=w;bg.height=h;}scene(bg,k,shift);paintId=k;}
   const part=['shell','shell','shell','door','under','joint','roof'][view];
   const index=motion&&view===2?Math.min(model.cars-1,(car+clock*.49)%model.cars):car;
   const opts={canvas:c,profile:model,cache:texture,buffers,environment:k,factor:ratio,all:view===1,fast:quick,reflect:k===0||k>=3,yaw,pitch,zoom,lamp,door,part,shift,spread:view===4?.50+spin*.41:0};
   if(view===2){opts.center=index*12.2;opts.length=13.95;}
   try{openMuseum08(types[model.id],opts);}
   catch{stop();c.parentElement.innerHTML='<p>当前设备暂时无法渲染三维图，可继续查看下方参数或实拍。</p>';return;}
   if(motion)timer=setTimeout(askDraw,eco()?85:18);
  }
  function select(i){
   active=i;page=0;model=profile(i);car=Math.min(car,(model?.cars||1)-1);
   stop();drag=null;door=shift=spin=0;texture.clear();draw();d.scrollTop=0;
  }
  function familyList(){
   const fav=favorites(),q=filter.trim().toUpperCase(),rows=fleet.map((r,i)=>({r,i})).filter(({r,i})=>
    (page===2?fav.includes(tag(r)):!family||category(r)===family)&&(!q||(r.n+' '+r.g+' '+r.v+' '+r.c).toUpperCase().includes(q))&&(!only3d||profile(i)));
   const groups=new Map();
   for(const {r,i} of rows){const g=r.g||'其他型号';if(!groups.has(g))groups.set(g,[]);groups.get(g).push(i);}
   $('[data-matches]').textContent=groups.size+' 个系列 · '+rows.length+' 条车型资料';
   $('[data-rows]').innerHTML=[...groups.entries()].map(([g,ids],idx)=>`<details ${q||page===2||g===focus||!focus&&!idx?'open':''}>
    <summary>${esc(g)} <small>${ids.length} 款</small></summary>
    ${ids.map(i=>`<button class="frow15" data-id="${i}"><div><b>${esc(fleet[i].n)}</b>
     <small>${esc([fleet[i].c,fleet[i].v,byId(i)[8]].filter(Boolean).join(' · '))||'参数待补'}</small></div><em>${profile(i)?'3D ':''}›</em></button>`).join('')}</details>`).join('')||'<p>未找到对应车型。可清除筛选，或在三维展台中收藏喜欢的车型。</p>';
   each('id',select);
  }
  function draw(){
   stop();paintId=-1;
   d.querySelectorAll('[data-page]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.page===page)));
   if(page){
    root.innerHTML=`<div class="fsearch15"><input type="search" aria-label="搜索车型、系列或编组" placeholder="车型、系列、速度或编组" value="${esc(filter)}" maxlength="60">
      <button data-mesh aria-pressed="${only3d}">仅 3D</button></div>
    ${page===2?'':`<div class="fshort15">${groups.slice(0,5).map((g,i)=>`<button data-family="${i}" aria-pressed="${i===family}">${g}</button>`).join('')}</div>`}
    ${page===2?'<button class="primary wide" onclick="openGarage16()">我的三维车库　›</button>':''}<small data-matches></small><div data-rows></div><small>按资料目录系列归类，包含样车与历史型号。标示速度为资料值，不代表日常运营速度。</small>`;
    $('input').oninput=e=>{filter=e.target.value;familyList();};each('family',i=>{family=i;focus='';draw();});
    on('[data-mesh]',()=>{only3d=!only3d;draw();});familyList();return;
   }
   const r=fleet[active],m=byId(active),starred=favorites().includes(tag(r));
   const item=(a,b)=>b?'<div><span>'+a+'</span><b>'+esc(String(b))+'</b></div>':'';
   const measure=(v,u)=>v?v+' '+u:'';
   const photo=Object.hasOwn(photos,r.n)?r.n:'';
   const rows=fleet.map((v,i)=>v.g===r.g?i:-1).filter(i=>i>=0);
   const metrics=[item('整列长度',measure(m[0],'m')),item('车体宽 × 高',m[1]&&m[2]?m[1]+' × '+m[2]+' mm':''),item('中间车车钩中心距',measure(m[3],'mm')),item('转向架中心距',measure(m[4],'mm')),item('转向架轴距',measure(m[5],'mm')),item('新轮直径',measure(m[6],'mm')),item('资料功率',measure(m[7],'kW')),item('资料所列问世时间',m[8])].join('');
   const status=['拖动旋转，双指缩放','按参考总长与编组绘制','左右切换，查看各节车厢','点开关门查看滑动与踏板','上抬车体后可观察轴箱和轮对','折棚与车钩连接相邻车厢','车顶受电弓与电气设备'][view];
   root.innerHTML=`<div class="ftop15"><div><small>${esc(r.g)} · ${model?'三维示意':'资料档案'}</small><h2>${esc(r.n)}</h2></div><button data-star aria-pressed="${starred}">${starred?'★ 已收藏':'☆ 收藏'}</button></div>
    ${model?`<div class="fstage15"><canvas data-backdrop aria-hidden="true"></canvas><canvas data-render aria-label="${esc(r.n)} 立体模型"></canvas>
     <span>${names[view]}　/　${dates[k]}</span><b>${eco()?'低负载':'3D'}</b><em>${status}</em></div>
     <div class="fshort15 fviews15">${names.map((v,i)=>`<button data-view="${i}" aria-pressed="${i===view}">${v}</button>`).join('')}</div>
     ${view===2?`<div class="fstep15"><button data-prev>上一节</button><strong data-unit>${String(car+1).padStart(2,'0')} / ${model.cars}</strong><button data-next>下一节</button></div>`:''}
     <div class="fstep15"><select aria-label="切换场景">${dates.map((v,i)=>`<option value="${i}" ${k===i?'selected':''}>${v}</option>`).join('')}</select>
      <button data-play class="primary"></button><button data-reset>复位</button></div>
     <details class="fextra15" ${expanded?'open':''}><summary>视角、缩放与灯光</summary>
      <div class="fstep15"><button data-pose="0">正面</button><button data-pose="1">侧面</button><button data-pose="2">俯视</button></div>
      <label>倍率<input data-zoom aria-label="缩放倍率" type="range" min=".5" max="3" step=".05" value="${zoom}"></label><label>灯光<input data-light aria-label="灯光方向" type="range" min="-1" max="1" step=".02" value="${lamp}"></label>
      <small>按参考外廓与辆数绘制，车头、涂装、客室、车门和受电弓为系列化示意。参数缺项使用相近车型比例。场景与动作均为演示。</small></details>`:
     '<p>本条目暂未配置可核对的三维外形与编组参数。</p>'}
    <button class="wide gLaunch16" data-garage16>我的三维车库　·　双车同步对比　›</button>
    <div class="finfo15"><div><strong>${esc(r.v||'—')}</strong><small>资料速度</small></div><div><strong>${esc(r.c||'—')}</strong><small>编组</small></div><div><strong>${m[0]?m[0]+' m':'—'}</strong><small>资料长度</small></div></div>
     <div class="fquick15">${[9,34,119,65,2,5,12,45,47,154,131].map(i=>`<button data-quick="${i}" aria-pressed="${active===i}">${esc(fleet[i].n)}</button>`).join('')}</div>
     <div class="fpanel15"><h3>识车笔记</h3><p>${model?model.note:'请查阅该车型资料，核实不同批次的外观与编组。'}</p>
      ${model?`<small>${model.cars} 辆 · M 为动车，T 为拖车。下图只表示辆数和头尾方位，按格切换车厢。</small>
       <div class="fset15">${Array.from({length:model.cars},(_,i)=>`<button data-car="${i}" aria-pressed="${view===2&&car===i}" aria-label="查看第 ${i+1} 节">${i+1}</button>`).join('')}</div>`:''}
      <div class="fmetrics15">${metrics}</div>
      <small>资料速度与问世日期仅供技术参考，不代表实际开行速度或首发日期。${sourceLink(r.u,'中国动车组 · 参数依据')}</small></div>
     ${photo?`<details><summary>同型号实拍与署名</summary><div data-real></div></details>`:''}
     <details open><summary>${esc(r.g)} 家族 · ${rows.length} 条</summary>
      ${rows.map(i=>`<button class="frow15" data-peer="${i}" aria-pressed="${active===i}"><div><b>${esc(fleet[i].n)}</b><small>${esc([fleet[i].v,fleet[i].c].filter(Boolean).join('　'))}</small></div><em>${profile(i)?'3D ':''}›</em></button>`).join('')}</details>
     <div class="grid08"><button data-collect>见过、坐过、拍过</button><button data-friends>车组重逢</button><button data-room>车厢漫游</button><button data-compare>同尺度对照</button></div>
     <small>收藏车库只记录想回看的资料，与实际拍摄和乘坐经历分开保存。仅在本机可见。</small>`;
   if(photo)$('[data-real]').parentElement.ontoggle=e=>{if(e.target.open&&!$('[data-real]').innerHTML)$('[data-real]').innerHTML=photoBlock(photo);};
   each('quick',select);each('peer',select);
   on('[data-garage16]',()=>{stop();openGarage16(active,{yaw,pitch,k,zoom});});
   on('[data-star]',()=>{
    const list=favorites(),t=tag(r),has=list.includes(t);
    try{localStorage.setItem(key,JSON.stringify(has?list.filter(a=>a!==t):[...list,t]));const b=$('[data-star]');b.textContent=has?'☆ 收藏':'★ 已收藏';b.setAttribute('aria-pressed',String(!has));}
    catch{msg('本机存储空间不足，收藏未保存');}
   });
   on('[data-collect]',()=>{stop();collect12.open();});on('[data-friends]',()=>{stop();openReunion14(active===45?'CR400BF-C-5162':active===47?'CR400BF-Z-0524':'');});
   on('[data-room]',()=>{stop();openInterior13();});on('[data-compare]',()=>{stop();museum13.compare(model?.id||0);});
   if(!model)return;
   const changeCar=i=>{view=2;car=(model.cars+i)%model.cars;reset();draw();};
   each('car',i=>{changeCar(i);d.scrollTop=0;});on('[data-prev]',()=>changeCar(car-1));on('[data-next]',()=>changeCar(car+1));
   each('view',i=>{view=i;reset();draw();});
   each('pose',i=>{stop();yaw=i?0:-Math.PI/2;pitch=i===2?1.48:.025;askDraw();});
   $('select').onchange=e=>{k=+e.target.value;$('.fstage15 span').textContent=names[view]+'　/　'+dates[k];askDraw();};
   $('.fextra15').ontoggle=e=>{expanded=e.target.open;};
   $('[data-zoom]').oninput=e=>{zoom=e.target.valueAsNumber;askDraw();};$('[data-light]').oninput=e=>{lamp=e.target.valueAsNumber;askDraw();};
   on('[data-reset]',()=>{reset();draw();});
   on('[data-play]',()=>{if(motion){stop();askDraw();return;}motion=true;clock=last=0;$('[data-play]').textContent='暂停';askDraw();});stop();
   const c=$('[data-render]'),pts=new Map();
   const span=()=>{const [a,b]=[...pts.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])||1;};
   c.onpointerdown=e=>{stop();c.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);drag=[e.clientX,e.clientY,yaw,pitch,zoom,pts.size===2?span():0];};
   c.onpointermove=e=>{
    if(!drag||!pts.has(e.pointerId))return;
    pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size===2&&drag[5]){zoom=clamp(drag[4]*span()/drag[5],.5,3);$('[data-zoom]').value=zoom;}
    else if(pts.size===1){yaw=drag[2]+(e.clientX-drag[0])*.012;pitch=clamp(drag[3]+(e.clientY-drag[1])*.009,-.06,1.45);}
    askDraw();
   };
   c.onlostpointercapture=e=>{pts.delete(e.pointerId);drag=pts.size===1?[...[...pts.values()][0],yaw,pitch,zoom,0]:null;askDraw();};askDraw();
  }
  each('page',i=>{page=i;family=0;only3d=false;filter='';focus=fleet[active].g;draw();d.scrollTop=0;});
  reset();draw();return d;
 }
 return {open,profile,byId,types,scene,dates,tag,favorites};
})();
window.openFleet15=fleet15.open;

