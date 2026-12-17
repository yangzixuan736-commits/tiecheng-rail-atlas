// Synthetic receipts only. Exercise the actual calendar, wait-list form and trip lifecycle in isolation.
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const asset=f=>fs.readFileSync(path.join(__dirname,'../app/src/main/assets',f),'utf8');
const trip={id:1,day:'2030-01-01',train:'G81',from:'甲',to:'乙',card:{dep:'03:00',arr:'04:15',arrDay:'2030-01-01'}};
const next={...trip,id:2,day:'2030-01-02',card:{...trip.card,arrDay:'2030-01-02'}};
const storage=new Map(),noop=()=>{};
let dialog,bridge,requests=0,now=Date.parse('2029-12-30T00:00:00+08:00');
function open(title,html,id){
 const nodes=new Map();
 const q=k=>{
  if(!nodes.has(k))nodes.set(k,{elements:{day:{}},setAttribute:noop,addEventListener(type,fn){this[type]=fn;},checkValidity:()=>true,querySelector:()=>null});
  return nodes.get(k);
 };
 return dialog={title,html,id,querySelector:q};
}
const context=vm.createContext({window:{},document:{addEventListener:noop,getElementById:()=>null,querySelector:()=>null},
 Date:class extends Date {static now(){return now;}},setTimeout:noop,clearTimeout:noop,
 localStorage:{getItem:key=>storage.get(key)??null,setItem:(key,v)=>storage.set(key,v)},
 pref09:(key,fallback)=>storage.has(key)?JSON.parse(storage.get(key)):fallback,
 record:[trip,next],trip,daybookDefaults:t=>t.card,offsetDate:()=>new Date(now+28800000).toISOString().slice(0,10),
 checkBackupPrivacy:v=>v,stationName:s=>s,displayStation:s=>s,esc:String,toolDialog08:open,
 reminderBridge:()=>bridge,reminderStatuses:{},reminderLeads:[60,30,15,5],nextBackupID:ids=>ids.size+7,
 msg:noop,closeRailDialog:noop,reconcileReminders:noop,render:noop,ridesChanged09:noop,
 FormData:class{constructor(f){return Object.entries(f.values);}}
});
for(const f of ['trip13.js','buy14.js','vault15.js'])vm.runInContext(asset(f),context,{filename:f});
const {trips13:tr,purchase14:p}=vm.runInContext('({trips13,purchase14})',context);
function sale(t,day,time,lead,confirmed=true){
 tr.sale(t.id);
 const form=dialog.querySelector('form'),values={date:day,time,lead};
 form.elements={...Object.fromEntries(Object.entries(values).map(([k,value])=>[k,{value}])),confirmed:{checked:confirmed}};
 form.onsubmit({preventDefault:noop});
}
function wait(t,extras={}){
 p.open(t.id,null,'wait');
 dialog.querySelector('[data-page14]').onclick({target:{closest:()=>({dataset:{what:'new',key:'0'}})}});
 assert.match(dialog.html,/name="end"[^>]+value=""/);
 const form=dialog.querySelector('form');
 form.values={from:t.from,to:t.to,train:t.train,day:t.day,dep:t.card.dep,arr:t.card.arr,arrDay:t.day,
  time:'00:03',end:t.day,lead:'15',backup:'',owner:String(t.id),decision:'保留备用票',...extras};
 form.elements=Object.fromEntries(Object.entries(form.values).map(([k,value])=>[k,{value}]));
 form.input();
 assert.match(dialog.querySelector('[data-alarm-preview]').textContent,/23:48/);
 form.onsubmit({preventDefault:noop});
}
p.open(1);
assert.doesNotMatch(dialog.querySelector('[data-page14]').innerHTML,/起售参考|data-span|默认 15 天/);
assert.match(dialog.querySelector('[data-page14]').innerHTML,/手填/);
console.log('PASS calendar shows no guessed sale date');
sale(trip,'2029-12-31','00:05',0,false);
assert.equal(p.forTrip(trip).sale,null);
sale(trip,'2029-12-31','00:05',0);
assert.equal(p.forTrip(trip).sale.day,'2029-12-31');
assert.equal(p.forTrip(trip).sale.lead,0);
assert.equal(tr.saleRow(trip),null);
assert.equal(p.forTrip(next).sale,null);
sale(trip,'2030-01-01','03:00',0);
assert.equal(p.forTrip(trip).sale.day,'2029-12-31');
console.log('PASS explicit manual sale, guest record, no invented alert, no sale after departure');
bridge={remindersAllowed:()=>false,requestReminderPermission:()=>{requests++;}};
sale(next,'2030-01-01','00:05',15);
assert.equal(requests,1);
const r=tr.saleRow(next);
assert.equal(r.id,'p2');
const alarm=v=>new Date(Date.parse(v.day+'T'+v.dep+':00+08:00')-v.lead*60000+28800000).toISOString().slice(0,16);
assert.equal(alarm(r),'2029-12-31T23:50');
assert.equal(tr.saleRow(trip),null);
console.log('PASS same train on two days, Shanghai midnight across year, denied permission requests only');
wait(trip);wait(next);
assert.equal(p.read().length,2);
assert.equal(p.forTrip(trip).waits.length,1);
assert.equal(p.forTrip(next).waits[0].decision,'保留备用票');
assert.equal(p.alerts().length,2);
assert.equal(alarm(p.alerts()[0]),'2029-12-31T23:48');
assert.equal(p.valid({...p.read()[0],decision:'自动申请'}),false);
console.log('PASS explicit card association, decision, cutoff and separate reminder IDs');
p.open(trip.id,null,'wait');
dialog.querySelector('[data-page14]').onclick({target:{closest:()=>({dataset:{what:'edit',key:String(p.read()[0].id)}})}});
const edit=dialog.querySelector('form');
edit.elements={end:{value:trip.day},time:{value:'00:09'},lead:{value:'5'}};
edit.change();
assert.match(dialog.querySelector('[data-alarm-preview]').textContent,/2029-12-31 23:48.*2030-01-01 00:04/);
console.log('PASS waitlist preview compares previous and new Beijing timestamps across year boundary');
Object.assign(context,{backupText:String,backupTime:String,backupDate:String});
const packed=vm.runInContext("vault15.pack('wait',purchase14.read())",context);
assert.equal(packed.data.length,2);
assert.ok(packed.data.every(r=>p.valid(r)&&r.lead===0&&!r.owner&&!r.ownerKey&&!r.decision));
assert.match(asset('vault15.js'),/行程关联和备选决定/);
console.log('PASS existing v1 waitlist export omits device-only association and disables alarms');
next.card.dep='03:10';tr.prune();
assert.equal(tr.saleRow(next),null);
assert.equal(p.alerts().length,1);
assert.equal(p.forTrip(next).waits[0].stale,true);
next.card.dep='03:00';tr.prune();
assert.equal(p.alerts().length,1);
assert.equal(tr.saleRow(next),null);
tr.change(1,{value:'4'});
assert.equal(p.alerts().length,0);
tr.change(1,{value:'0'});
assert.equal(p.alerts().length,0);
assert.equal(p.forTrip(trip).sale,null);
console.log('PASS edited times and cancellation suppress old alerts even after undo');
const legacy={id:33,train:'D31',day:trip.day,dep:'01:30',from:'甲',to:'丙',end:trip.day,time:'00:10',lead:5,state:0};
storage.set('tc-buy14',JSON.stringify([legacy]));
assert.equal(p.alerts()[0].id,'w33');
assert.equal(p.forTrip(trip).waits.length,0);
now=Date.parse('2030-01-01T00:11:00+08:00');
assert.equal(p.alerts().length,0);
assert.equal(p.read()[0].state,0);
console.log('PASS unbound legacy order remains independent, cutoff never implies fulfilment');
const key=JSON.stringify([next.id,next.day,next.from,next.to,next.train]);
storage.set('tc-state13',JSON.stringify({2:{key,sale:{day:'2030-01-01',dep:'12:05',lead:5}}}));
assert.equal(tr.saleRow(next).lead,5);
const before=structuredClone(context.record);
next.card.arr='04:16';
tr.prune(before);
assert.equal(tr.saleRow(next),null);
console.log('PASS previous release sale is readable and withdrawn after a same-number time edit');
wait(next);
assert.equal(p.alerts().length,1);
const save=context.localStorage.setItem;
context.localStorage.setItem=(k,v)=>{if(k==='tc-buy14')throw Error('write blocked');save(k,v);};
tr.change(next.id,{value:'4'});
assert.equal(p.alerts().length,0);
context.localStorage.setItem=save;
tr.change(next.id,{value:'0'});
assert.equal(p.alerts().length,0);
console.log('PASS reopening after a failed waitlist cleanup does not revive a cancelled alert');
