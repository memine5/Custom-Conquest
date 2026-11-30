// Glamor: you can't buy more units until you've chosen a disguise for the last one.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,P=it=>D().perform(it),A=(s,it)=>D().applyIntent(s,it),lib=w.RealmCards.get();
const ild=lib.decks.find(d=>/illusion/i.test(d.name));P({a:'deck',deck:ild.id});
const cap=G().units.find(u=>u.def==='castle'&&u.owner===1).at;
G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);G().ph=5;G().gold[1]=500;
G().cards.hand[1]=['illusion-glamor'];let e=A(1,{a:'playfx',i:0,p:{}});ok(e==='','glamor played '+e);
const n0=G().units.length;
e=P({a:'buy',def:'foot',at:cap,as:1});ok(e===''&&G().units.length===n0+1&&G().ilgq.length===1,'first buy works and waits for a disguise '+e);
const bought=G().units[G().units.length-1];
e=P({a:'buy',def:'foot',at:cap,as:1});ok(e!==''&&G().units.length===n0+1,'second buy is blocked: "'+e+'"');
ok(/disguise/i.test(e),'message mentions the disguise');
e=P({a:'buyN',def:'foot',at:cap,n:5,as:1});ok(e!==''&&G().units.length===n0+1,'batch buy is blocked too');
const g0=G().gold[1];e=P({a:'buy',def:'foot',at:cap,as:1});ok(G().gold[1]===g0,'no gold is spent while blocked');
e=P({a:'ilgl',u:bought.id,d:'',as:1});ok(e===''&&G().ilgq.length===0,'choosing "as itself" clears the wait '+e);
e=P({a:'buy',def:'foot',at:cap,as:1});ok(e===''&&G().units.length===n0+2,'buying works again after choosing '+e);
// another player is not blocked by my pending choice
e=P({a:'ilgl',u:G().units[G().units.length-1].id,d:'',as:1});
G().gold[2]=100;G().ilgq=[{k:1,u:bought.id}];const cap2=G().units.find(u=>u.def==='castle'&&u.owner===2).at;
e=P({a:'buy',def:'foot',at:cap2,as:2});ok(e==='','player 2 can still buy while player 1 is choosing '+e);
// stale entry (unit died) does not block forever
bought.dead=true;e=P({a:'buy',def:'foot',at:cap,as:1});ok(e==='','a dead unit\'s pending choice is dropped '+e);
}catch(e){fails++;console.log('ERR',e.stack)}
console.log('fails',fails);process.exit(fails?1:0)},400);
