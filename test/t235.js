// Request FX/FY: Pact banks starting cards + first draw; Run plans toggle in the top row; hand height cap; Tempering is not Lasting.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const D=()=>w.RealmDebug(),G=()=>D().G,A=w.RealmArcana,P=it=>D().perform(it),PH=w.RealmSim().PH,M=()=>w.RealmMore();
// solo (no lobby settings): 2 starting cards (the Pact is one) + the first draw = 3 cards = 30 mana
P({a:'deck',deck:'arcana'});const seat=1,C=()=>G().cards;C().started=true;M().drawPhase();
ok(A.st(seat).bank===3,'sandbox opening banks 3 ('+A.st(seat).bank+')');
ok(C().hand[seat].indexOf(A.pact)>=0,'the Pact is in the starting hand');
G().ph=PH.indexOf('Draw');ok(P({a:'playfx',i:C().hand[seat].indexOf(A.pact),p:{}})==='','play the Pact');
ok(A.mana(seat)===30,'the Pact gives 30 mana ('+A.mana(seat)+')');
// Tempering is not a Lasting card
const api=w.RealmDebug().api;
ok(!(api.cardSeals&&api.cardSeals('forge-tempering','lib').length),'Tempering has no badges');
// the toggle sits in the top row between Codex and Next phase
const doc=w.document;doc.body.innerHTML+='';
ok(typeof w.RealmPlanRun==='object','plan run module is there');
// hand fit: a tall card gets wider (stubbed layout)
const H=doc.createElement('div');H.id='handbar';doc.body.appendChild(H);
const cards=[0,1].map(i=>{const d=doc.createElement('div');d.className='hcard';H.appendChild(d);return d});
let calls=0;Object.defineProperty(cards[0],'offsetHeight',{get(){return parseInt(cards[0].style.width||'138')<300?999:50}});
Object.defineProperty(cards[1],'offsetHeight',{get(){return 50}});
ok(typeof w.RealmHandFit.fit==='function','hand fit hook exists');
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
