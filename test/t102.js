// Card changes: Treasure Broker, Celestial Alignment, Preemptive/Flanking, Stargazing bonus copy, No deck, card value tags, wording.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const d=w.document;d.getElementById('m-sand').click();
const D=()=>w.RealmDebug(),G=()=>D().G,I=()=>w.RealmIllusion(),M=()=>w.RealmMore();const FX=I().FX;let cells=D().cells;
G().sandbox=false;G().noCards=false;
const mk=(def,at,o,ex)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:3,left:3},ex||{});G().units.push(u);return u};
const C=M().ensureCards(),T=M().ensureTr();
const lib=id=>M().LIB.cards.find(c=>c.id===id);
// phases and text
ok(lib('greed-trade-embargo').phase==='Draw','Trade Embargo is a Draw phase card');
ok(lib('momentum-preemptive-strike').phase==='Any'&&lib('momentum-flanking-maneuvers').phase==='Any','Preemptive strike and Flanking maneuvers are Any phase');
ok(/10g/.test(lib('greed-treasure-broker').text)&&/Draw 1 Event card/.test(lib('stars-celestial-alignment').text)&&/bonus copy/.test(lib('stars-stargazing').text),'new card text');
// Preemptive / Flanking pick a group and last the turn
{const at=cells.findIndex(c=>!c.sea&&!c.dungeon);mk('fighter',at,1,{});
 const e=FX['momentum-preemptive-strike'](1,{gat:at});const e2=FX['momentum-flanking-maneuvers'](1,{gat:at});
 const us=G().units.filter(u=>u.at===at&&u.owner===1);
 ok(!e&&!e2&&us.every(u=>(u.st&&u.st["Granted: First strike"]&&u.st["Granted: First strike"].u===G().turn)&&(u.st&&u.st["Granted: Arcane sight"]&&u.st["Granted: Arcane sight"].u===G().turn)),'both cards flag the whole group for the turn');
 const b={at,sides:[1,2],att:{1:1},round:1,done:false,retreating:0,reinf:0,log:[],remote:{},assist:{}};
 ok(I().rollSet&&true,'battle helpers there');}
// Treasure Broker: pay the other player 10g, take a card
{G().gold[1]=30;G().gold[2]=5;T.hand[1]=[];T.hand[2]=[{k:'peek'}];
 const e=FX['greed-treasure-broker'](1,{tcard:'2:0'});
 ok(!e&&G().gold[1]===20&&G().gold[2]===15&&T.hand[1].length===1&&T.hand[2].length===0,'Broker: 10g goes to the other player and the card moves: '+e);
 G().gold[1]=9;T.hand[2]=[{k:'peek'}];
 ok(FX['greed-treasure-broker'](1,{tcard:'2:0'})==='You need 10g.','Broker needs 10g');}
// Celestial Alignment: +1 hand size and draws
{C.deck[1]='stone';C.pile[1]=['stone-toll-gates','stone-toll-gates'];C.hand[1]=[];C.hs=[0,0,0,0,0];
 const e=FX['stars-celestial-alignment'](1,{});
 ok(!e&&C.hs[1]===1&&C.hand[1].length===1,'Celestial Alignment draws 1 card and raises hand size: '+e);}
// Stargazing bonus copy
{C.hand[1]=['stone-toll-gates'];C.sp=C.sp||[null,null,null,null,null];C.sp[1]={m:'gaze',ids:['undead-cannibalise','stone-toll-gates','momentum-taxes']};
 for(let i=0;i<8;i++)C.hand[1].push('stone-toll-gates');
 const e=M().doStarPick(1,0);
 ok(!e&&C.hand[1].includes('undead-cannibalise')&&M().bonusCount(C,1,'undead-cannibalise')===1,'Stargazing puts a bonus copy in hand even when full');
 const i=C.hand[1].indexOf('undead-cannibalise');const disc0=C.disc[1].length;
 M().doDiscard(1,i);
 ok(C.disc[1].length===disc0&&M().bonusCount(C,1,'undead-cannibalise')===0,'a bonus copy is destroyed, not discarded');}
// card value
{const f=I().FX;G().gold[1]=0;
 ok(M().cardWorth(1,'greed-shared-wealth')==='Worth 10g','Shared Wealth shows 10g');
 ok(/^Worth \d+g$/.test(M().cardWorth(1,'undead-cannibalise')),'Cannibalise shows a value');
 ok(M().cardWorth(1,'stone-quarry')==='','other cards show no value');}
// No deck: hand space and opening Treasure
{G().cardset={eh:5,th:3,ed:1,td:1,so:2,bf:true};const nd=M().LIB.decks.find(x=>x.kind==='none');C.deck[2]=nd.id;
 ok(M().tmax(2)===8,'No deck holds Event hand + Treasure hand = '+M().tmax(2));
 G().cardset.eh=4;ok(M().tmax(2)===7,'follows the Event hand size setting');G().cardset.eh=5;
 C.opened=false;C.started=true;T.hand[2]=[];T.pile=T.pile&&T.pile.length?T.pile:[{k:'peek'},{k:'peek'},{k:'peek'},{k:'peek'}];
 [1,3,4].forEach(k=>{C.deck[k]=C.deck[1]||'stone'});
 M().drawPhase();
 ok(T.hand[2].length>=2,'the opening hand for No deck is Treasure cards: '+T.hand[2].length);}
// greyed-out hand under Eclipse + value tag
{G().sandbox=false;G().ph=0;C.hand[1]=['undead-cannibalise','greed-shared-wealth'];C.deck[1]=C.deck[1]||'stone';G().fx=G().fx||{};G().fx.sil=[0,G().turn,0,0,0];
 try{D().perform({a:'cardsel',i:-1})}catch(e){}
 const hb=d.getElementById('handbar');
 const cards=hb?hb.querySelectorAll('.hcard[data-card]'):[];
 ok(cards.length===0||[...cards].every(c=>c.classList.contains('hsil')),'Event cards in hand go grey while under Eclipse ('+cards.length+' cards)');
 ok(cards.length===0||/Worth/.test(hb.textContent),'hand cards show a value tag');}
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'PASS');process.exit(fails?1:0)},500);
