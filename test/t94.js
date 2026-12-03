// Card options: hand sizes, draws per turn, opening hand (+ permanent buff toggle), unlimited discards, Celestial Alignment +1.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,api=D().api,I=w.RealmIllusion();
api.showScreen('game');G().sandbox=false;G().noCards=false;G().cardset=undefined;
const lib=w.RealmCards.get();const deck=n=>lib.decks.find(x=>new RegExp(n,'i').test(x.name));
const C=()=>G().cards;
ok(I.hmax(1)===5&&I.tmax(1)===3,'defaults: event hand 5, Treasure hand 3: '+I.hmax(1)+'/'+I.tmax(1));
G().cardset={eh:7,th:2,ed:1,td:1,so:2,bf:true};ok(I.hmax(1)===7&&I.tmax(1)===2,'custom sizes read from the settings');
// opening hand with the Stars deck (Celestial Alignment is a permanent buff)
function fresh(cs){G().cardset=cs;D().perform({a:'deck',deck:deck('stars').id});C().started=false;C().opened=false;C().hand[1]=[];C().disc[1]=[]}
fresh({eh:5,th:3,ed:0,td:0,so:2,bf:true});
const buffs=['stars-stargazing','stars-celestial-alignment'].filter(id=>C().pile[1].includes(id));
G().ph=0;I.drawPhase();
const hand=C().hand[1];
ok(buffs.every(b=>hand.includes(b)),'permanent buff cards are in the opening hand: '+hand.join(','));
ok(hand.length===2,'the buff counts as a starting card: hand '+hand.length+' (buffs '+buffs.length+')');
fresh({eh:5,th:3,ed:0,td:0,so:2,bf:false});I.drawPhase();
ok(C().hand[1].length===2,'toggle off: just 2 cards ('+C().hand[1].length+')');
fresh({eh:5,th:3,ed:0,td:0,so:0,bf:false});I.drawPhase();
ok(C().hand[1].length===0,'start with 0 cards');
// draws per turn
fresh({eh:5,th:3,ed:3,td:1,so:0,bf:false});C().opened=true;I.drawPhase();
ok(C().hand[1].length===3,'draws 3 event cards per turn: '+C().hand[1].length);
C().hand[1]=C().hand[1].concat(C().pile[1].splice(0,5));I.drawPhase();
ok(C().hand[1].length>=5,'hand limit respected / full hand draws no more: '+C().hand[1].length);
// unlimited discards
G().ph=1;C().hand[1]=C().pile[1].slice(0,3);C().disc[1]=[];
const r1=I.doDiscard(1,0),r2=I.doDiscard(1,0),r3=I.doDiscard(1,0);
ok(r1===''&&r2===''&&r3===''&&C().disc[1].length===3,'discard as many cards as you like in one round: '+[r1,r2,r3].join('|'));
// Celestial Alignment
G().cardset={eh:5,th:3,ed:1,td:1,so:0,bf:false};C().hs=[0,1,0,0,0];
ok(I.hmax(1)===6,'Celestial Alignment: +1 hand size ('+I.hmax(1)+')');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'PASS');process.exit(fails?1:0)},400);
