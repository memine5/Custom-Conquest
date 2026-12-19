// Request HX: Pact laugh in draw/discard and the met/failed result on the judgement pop-up
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const D0=w.RealmDebug();const G=()=>w.RealmDebug().G;const PA=w.RealmPact;
const P=it=>w.RealmDebug().perform(it);
const S=w.RealmPactSound;
ok(S&&typeof S.laugh==='function'&&typeof S.result==='function','laugh and result sounds exist');
ok(w.RealmSound.deck&&true,'sound kit present');
// resolve a met and a failed Demand
P({a:'deck',deck:'pact'});
const seat=1,PH=w.RealmSim().PH;
G().ph=PH.indexOf('Draw');G().cards.hand[seat]=[PA.id('Seal the Bargain')];G().cards.chc=G().cards.chc||[];
P({a:'playfx',i:0,p:{}});P({a:'chcpick',j:0});
const s=PA.st(seat);
const d=s.dems[0];
PA.resolve(seat,d,true);
ok(s.pop&&s.pop.ok===1&&/^Met/.test(s.pop.res),'a met Demand sets ok on the pop-up data');
const s2=PA.st(seat);s2.dems.push({id:d.id,x:d.x,t0:1,end:1,n:0,b:d.b});
PA.resolve(seat,s2.dems[s2.dems.length-1],false);
ok(s.pop.ok===0&&/^Failed/.test(s.pop.res),'a failed Demand sets ok 0');
// pop-up classes and effect nodes
const doc=w.document;
PA.pop({seq:9,ok:1,res:'Met: x Boon: y'});
let e=doc.getElementById('papop');
ok(e&&e.classList.contains('ok')&&e.querySelectorAll('.pasp').length>=8,'met pop-up has the ok class and sparkles');
PA.pop({seq:10,ok:0,res:'Failed: x Bane: y'});
e=doc.getElementById('papop');
ok(e&&e.classList.contains('bad')&&e.querySelector('.pacr')&&e.querySelector('.paflash'),'failed pop-up has the bad class, cracks and a flash');
PA.pop({seq:11,dems:['a Demand']});
e=doc.getElementById('papop');
ok(e&&!e.classList.contains('ok')&&!e.classList.contains('bad')&&!e.querySelector('.paresfx'),'a new Demand pop-up has no result effect');
// the laugh is called by the draw and discard sounds
const src=require('fs').readFileSync(require('path').join(__dirname,'../src/js/998-pact-sound.js'),'utf8');
ok((src.match(/laugh\(B,/g)||[]).length>=2,'draw and discard recipes call the laugh');
let n=0;const old=w.RealmSound.deck;
try{old('pact','draw');old('pact','disc');n=1}catch(x){errs.push(x.message)}
ok(n===1,'draw and discard sounds run');
ok(errs.length===0,'no errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0);
})();
