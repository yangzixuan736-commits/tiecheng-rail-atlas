// Local synthetic records. No network, personal data, Android, or 12306 account.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const card={id:73,day:'2030-01-02',train:'D204',from:'甲',to:'乙',card:{dep:'07:10',arr:'08:55',arrDay:'2030-01-02'}};
const storage=new Map(),noop=()=>{};
let current,now=Date.parse('2029-12-31T15:58:00Z'),official=0;
const dialog=(title,html,id)=>{
 const nodes=new Map(),q=key=>{
  if(!nodes.has(key))nodes.set(key,{elements:{day:{}},addEventListener:noop,setAttribute:noop,querySelector:()=>null});
  return nodes.get(key);
 };
 return current={html,id,querySelector:q};
};
const ctx=vm.createContext({
 Date:class extends Date{static now(){return now;}},window:{},document:{querySelector:()=>null,addEventListener:noop},
 localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
 pref09:(k,def)=>storage.has(k)?JSON.parse(storage.get(k)):def,checkBackupPrivacy:v=>v,
 reminderLeads:[60,30,15,5],reminderBridge:()=>({remindersAllowed:()=>true}),reminderStatuses:{},
 record:[card],trip:card,daybookDefaults:t=>t.card,stationName:String,displayStation:String,offsetDate:()=>'2029-12-31',
 toolDialog08:dialog,reconcileReminders:noop,closeRailDialog:noop,msg:noop,render:noop,clearTimeout:noop,setTimeout:noop,
 nextBackupID:()=>777,booking:()=>official++,esc:String,FormData:class{constructor(form){return Object.entries(form.fields);}}
});
for(const name of ['trip13.js','buy14.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../app/src/main/assets',name),'utf8'),ctx,{filename:name});
const {trips13:s,purchase14:p}=vm.runInContext('({trips13,purchase14})',ctx);
const row=()=>p.read()[0],sale=()=>s.saleInfo(card);
const click=(page,what,key=777)=>page.onclick({target:{closest:()=>({dataset:{what,key:String(key)}})}});
function receipt(what){
 p.open(card.id,null,'wait');
 const page=current.querySelector('[data-page14]');
 if(what)click(page,what);
 return page;
}
function write(fields,confirmed){
 const f=current.querySelector('form');
 f.fields=fields;
 f.elements={...Object.fromEntries(Object.entries(fields).map(([k,value])=>[k,{value}])),confirmed:{checked:true},checkConfirmed:{checked:confirmed}};
 f.onsubmit({preventDefault:noop});
}
function enterSale(source='',ok=false,time='08:45'){
 s.sale(card.id);
 write({date:'2030-01-01',time,lead:'15',checkSource:source},ok);
}
function enterWait(source='',ok=false,time='23:40'){
 receipt(row()?'edit':'new');
 write({from:'甲',to:'乙',day:card.day,train:card.train,dep:'07:10',arr:'08:55',arrDay:card.day,end:'2030-01-01',time,
  owner:'73',backup:'',decision:'待决定',lead:'15',checkSource:source},ok);
}
function result(state,source='',ok=false){
 receipt('result');
 write({state:String(state),checkSource:source},ok);
}
enterSale();
assert.equal(sale().check,undefined);
enterSale('web',false,'08:55');
assert.equal(sale().dep,'08:45','selecting a source alone must not confirm or overwrite a saved fact');
enterSale('app',true);
assert.equal(sale().check.source,'app');
assert.equal(sale().check.at,now);
assert.match(s.checkText(sale()),/本人.*12306.*2029-12-31 23:58/);
assert.equal(s.saleRow(card).check,undefined);
console.log('PASS sale attestation requires explicit consent, uses Beijing time and stays out of alarms');
now+=3*60000;
enterSale('web',true);
assert.match(s.checkText(sale()),/官网.*2030-01-01 00:01/);
enterSale('clear');
assert.equal(sale().check,undefined);
assert.equal(s.saleRow(card).lead,15);
enterSale('app',true);
enterSale('',false,'08:50');
assert.equal(sale().check,undefined);
assert.match(s.checkText(sale()),/待核对/);
console.log('PASS sale source replacement, revocation, year rollover and changed time remove stale proof');
const check={source:'web',at:now};
for(const bad of [null,{...check,source:'other'},{...check,at:0},{...check,at:'1'},{...check,at:now+0.5},{...check,extra:'unwanted'}])
 assert.equal(s.validCheck(bad),false);
assert.doesNotMatch(s.checkText({check:{...check,at:now+1}}),/已核对/);
enterWait('app',false);
assert.equal(row(),undefined);
enterWait('app',true);
assert.equal(row().check.source,'app');
assert.equal(row().check.at,now);
assert.equal(row().state,0);
assert.equal(row().checkSource,undefined);
assert.equal(p.alerts()[0].check,undefined);
assert.equal(p.valid({...row(),check:{...check,extra:'unwanted'}}),false);
assert.equal(p.forTrip(card).waits[0].check.at,now);
const before=storage.get('tc-buy14');
click(receipt(),'query');assert.equal(official,1);assert.equal(storage.get('tc-buy14'),before);
console.log('PASS strict source/time validation, waitlist linked to trip, official jump alone cannot confirm');
enterWait('',false,'23:45');
assert.equal(row().check,undefined);
assert.equal(row().time,'23:45');
enterWait('app',true);
result(1,'web',false);
assert.equal(row().state,0);
result(1);
assert.equal(row().state,1);
assert.equal(row().check,undefined);
assert.equal(row().lead,0);
assert.equal(p.alerts().length,0);
result(1,'web',true);
assert.match(receipt().innerHTML,/本人.*官网.*2030-01-01 00:01/);
result(1,'clear');
assert.equal(row().check,undefined);
assert.equal(row().state,1);
console.log('PASS deadline and result changes invalidate prior attestation, recheck or clear after fulfilment');
result(3,'app',true);
const original=storage.get('tc-buy14');
receipt('result');
const changed=JSON.parse(original);changed[0].state=2;delete changed[0].check;
storage.set('tc-buy14',JSON.stringify(changed));
write({state:'1',checkSource:'web'},true);
assert.equal(row().state,2);
assert.equal(row().check,undefined);
assert.match(receipt().innerHTML,/待核对/);
console.log('PASS old or changed records cannot gain a false verification mark from a stale dialog');
enterSale('app',true);
const alarms=[];
ctx.reconcileReminders=()=>alarms.push(s.saleRow(card));
now=Date.parse('2030-01-01T08:42:00+08:00');
enterSale('clear',false,'08:50');
assert.equal(sale().dep,'08:45','reject changing to another elapsed alarm');
assert.equal(sale().check.source,'app');
enterSale('clear');
assert.equal(sale().check,undefined,'allow revocation after the original 08:30 reminder');
assert.equal(sale().dep,'08:45');
assert.equal(sale().lead,0);
assert.deepEqual(alarms,[null],'cancel the elapsed reminder without rearming');
enterSale('web',true);
assert.equal(sale().check,undefined,'reject adding a new 08:30 reminder');
assert.deepEqual(alarms,[null]);
enterSale('app',true,'09:00');
s.sale(card.id);
now=Date.parse('2030-01-01T08:45:00+08:00');
write({date:'2030-01-01',time:'09:00',lead:'15',checkSource:'web'},true);
assert.equal(sale().check.source,'web','recheck when the reminder becomes due while editing');
assert.equal(sale().lead,0);
assert.equal(alarms.at(-1),null);
console.log('PASS revocation and recheck of expired sale reminders without enabling a past alarm');
