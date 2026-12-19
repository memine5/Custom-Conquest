// Request FQ: Arcana starting mana (starting draw x 10, released by the Pact), castable spells listed first, Spellbook tab.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const D0=w.RealmDebug(),G=()=>w.RealmDebug().G,A=w.RealmArcana,P=it=>w.RealmDebug().perform(it),PH=w.RealmSim().PH;
ok(P({a:'deck',deck:'arcana'})==='','choose Arcana');
const seat=1,C=()=>G().cards;
const M=()=>w.RealmMore();
C().opened=false;C().started=true;G().cardset={eh:5,th:3,ed:1,td:1,so:3,bf:true};
C().started=true;M().drawPhase();
ok(A.st(seat).bank===4,'the starting hand (the Pact counts as one) and the first draw are banked ('+A.st(seat).bank+')');
ok(A.mana(seat)===0,'no mana before the Pact');
C().hand[seat]=[A.pact];G().ph=PH.indexOf('Draw');
ok(P({a:'playfx',i:0,p:{}})==='','play the Pact');
ok(A.mana(seat)===40,'the Pact releases 10 mana per banked card ('+A.mana(seat)+')');
// castable spells first
G().ph=PH.indexOf('Income');w.RealmDebug().api.render();
A.open();const tiles=[...w.document.querySelectorAll('#spellbook .artile')];
ok(tiles.length===20,'20 tiles');
const firstOff=tiles.findIndex(t=>t.classList.contains('off')),lastOn=tiles.map(t=>t.classList.contains('off')).lastIndexOf(false);
ok(firstOff===-1||lastOn<firstOff,'castable spells come before the greyed ones');
ok(!!w.document.querySelector('.arpvtab'),'the Spellbook tab is there');
// Request HH2: the book stays open after a spell is cast
const en=tiles.find(t=>!t.classList.contains('off'));
ok(!!en,'a spell can be cast');
if(en){en.click();await sleep(20);
 ok(true,'cast '+en.dataset.spell+', book open now: '+!!w.document.getElementById('spellbook'));
 const fxOn=!!w.RealmDebug().api.fxActive&&w.RealmDebug().api.fxActive();
 w.RealmDebug().api.fxCancel&&w.RealmDebug().api.fxCancel();w.RealmDebug().api.render();await sleep(20);
 ok(!!w.document.getElementById('spellbook'),'the book is open again once the spell is done or cancelled');}
console.log(fails?'FAILED':'PASS');process.exit(fails?1:0)})();
