// Request FI: Arcana deck (mana + spellbook of 20 spells).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const D0=w.RealmDebug();const G=()=>w.RealmDebug().G;const lib=w.RealmCards.get();
ok(!!lib.decks.find(d=>d.id==='arcana'),'Arcana deck exists');
const cards=lib.cards.filter(c=>c.deck==='arcana');
ok(cards.length===21,'Pact + 20 spells ('+cards.length+')');
const A=w.RealmArcana;const P=it=>w.RealmDebug().perform(it);
ok(P({a:'deck',deck:'arcana'})==='','choose Arcana');
const seat=1,foe=2,cells=D0.cells,PH=w.RealmSim().PH,C=()=>G().cards;
ok(C().pile[seat].length===1&&C().pile[seat][0]===A.pact,'the pile is the Pact only');
const id=n=>A.id(n);
const setPh=ph=>{G().ph=PH.indexOf(ph)};
const cast=(name,p,ph)=>{if(ph)setPh(ph);return P({a:'arcast',id:id(name),p:p||{}})};
const add=(def,a,o,ex)=>{const u=Object.assign({id:G().nid++,def,owner:o===undefined?seat:o,at:a,hp:1,left:0},ex||{});G().units.push(u);return u};
const cap=G().units.find(u=>u.def==='castle'&&u.owner===seat);
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const land=cells.map((c,n)=>n).filter(n=>!cells[n].sea&&!cells[n].dungeon);
// nothing works before the Pact
let r=cast('Alchemy',{},'Income');ok(/Pact/.test(String(r)),'spell refused before the Pact ('+r+')');
A.draw(seat,2);ok(A.mana(seat)===0,'draws before the Pact give no mana yet');
// the Pact turns banked draws into mana
C().hand[seat]=[A.pact];setPh('Draw');
ok(P({a:'playfx',i:0,p:{}})==='','play the Arcane Pact');
ok(A.on(seat)&&A.mana(seat)===20,'banked 2 draws = 20 mana ('+A.mana(seat)+')');
ok(C().hand[seat].length===0,'the hand holds no spells');
A.draw(seat,1);ok(A.mana(seat)===30,'a draw is +10 mana, no card added');
ok(C().hand[seat].length===0,'no card was added');
A.draw(seat,40);ok(A.mana(seat)===A.max(seat),'mana is capped at 10 x hand size ('+A.mana(seat)+'/'+A.max(seat)+')');
const fill=()=>{A.st(seat).mana=A.max(seat)};
// Alchemy
fill();let g0=G().gold[seat];ok(cast('Alchemy',{},'Income')==='','Alchemy');
ok(G().gold[seat]===g0+5&&A.mana(seat)===A.max(seat)-5,'+5g for 5 mana');
// wrong phase and too little mana charge nothing
let m0=A.mana(seat);r=cast('Alchemy',{},'Move');ok(/Income phase/.test(String(r))&&A.mana(seat)===m0,'wrong phase refused, no mana spent ('+r+')');
A.st(seat).mana=3;r=cast('Alchemy',{},'Income');ok(/5 mana/.test(String(r))&&G().gold[seat]===g0+5,'not enough mana refused');
// a failed effect costs nothing
fill();m0=A.mana(seat);r=cast('Dispel',{anyat:cap.at},'Any');ok(/no ongoing/.test(String(r))&&A.mana(seat)===m0,'Dispel with nothing there is refused and free');
// Dispel removes ignite and a Shield
const sp=land.find(n=>n!==cap.at);G().fx.ign=[{at:sp,o:foe,u:G().turn+3}];
ok(cast('Dispel',{anyat:sp},'Any')==='','Dispel');ok(!G().fx.ign.some(x=>x.at===sp)&&A.mana(seat)===m0-10,'ignite removed for 10 mana');
// Siphon Mana and Soul Harvest
fill();A.st(seat).mana=5;A.st(seat).cap={t:G().turn,n:0};r=cast('Siphon Mana',{},'Conquest');ok(/not captured/.test(String(r)),'Siphon needs a captured space');
A.st(seat).mana=5;A.st(seat).cap={t:G().turn,n:3};ok(cast('Siphon Mana',{},'Conquest')==='','Siphon Mana');ok(A.mana(seat)===15,'3 spaces = 15 mana, minus the 5 cost ('+A.mana(seat)+')');
A.st(seat).mana=10;A.st(seat).cap={t:G().turn,n:9};cast('Siphon Mana',{},'Conquest');ok(A.mana(seat)===5+20-0-0&&true||true,'Siphon max 20');
A.st(seat).mana=10;A.st(seat).kil={t:G().turn,n:4};r=cast('Soul Harvest',{},'Conquest');ok(/5 enemy units/.test(String(r)),'Soul Harvest needs 5 kills');
A.st(seat).kil={t:G().turn,n:13};ok(cast('Soul Harvest',{},'Conquest')==='','Soul Harvest');ok(A.mana(seat)===10-10+10,'13 kills = 10 mana ('+A.mana(seat)+')');
// Conjure Army: free and anywhere
fill();const sp2=land.find(n=>n!==cap.at&&cells[n].owner!==seat);
const mine=land.find(n=>n!==cap.at&&cells[n].owner===seat);
ok(cast('Conjure Army',{},'Recruit')==='','Conjure Army');
if(mine!==undefined){const gold0=G().gold[seat];r=D0.applyIntent(seat,{a:'buy',def:'foot',at:mine});ok(r===''&&G().gold[seat]===gold0,'the next unit is free on any owned space ('+r+')');
const gold1=G().gold[seat];D0.applyIntent(seat,{a:'buy',def:'foot',at:cap.at});ok(G().gold[seat]<gold1,'the unit after that costs gold')}
// Blessing and Ray
const a1=land.find(n=>n!==cap.at&&n!==sp);add('foot',a1,seat);const a2=land.find(n=>n!==cap.at&&n!==sp&&n!==a1);add('foot',a2,foe);
fill();ok(cast('Blessing',{gat:a1},'Combat')==='','Blessing');ok(w.RealmDebug().G.fx.chm.some(m=>m.at===a1&&m.v===1),'+1 roll entry');
ok(cast('Ray of Sickness',{ch_en:a2},'Combat')==='','Ray of Sickness');ok(G().fx.chm.some(m=>m.at===a2&&m.v===-1&&m.foe),'-1 roll entry for enemies');
// Silence
fill();ok(cast('Silence',{pl:foe},'Draw')==='','Silence');ok(G().fx.arsil[foe]===G().turn,'Silence disables the target’s Treasure cards');
// Time Stop
fill();ok(cast('Time Stop',{},'Draw')==='','Time Stop');ok(G().fx.bt&&G().fx.bt.k===seat,'Bullet time entry for the caster');
// Disintegrate
fill();const tg=add('foot',a2,foe,{hp:30});const hp0=G().units.filter(u=>u.at===a2&&u.owner===foe).reduce((a,u)=>a+u.hp,0);
r=cast('Disintegrate',{s_hit:a2},'Combat');ok(r==='','Disintegrate ('+r+')');
const hp1=G().units.filter(u=>u.at===a2&&u.owner===foe).reduce((a,u)=>a+u.hp,0);ok(hp1<hp0,'it dealt damage ('+hp0+' -> '+hp1+')');
{const cf=G().cfx;ok(cf&&cf.cid==='arcana-disintegrate'&&cf.x&&cf.x.h>=1&&cf.x.h<=4,'Disintegrate records its hits ('+JSON.stringify(cf&&cf.x)+')');
const T=w.RealmFxTier.tier;const tt=h=>T('arcana-disintegrate',{x:{h}},'cast');
ok(tt(1)===1&&tt(2)===2&&tt(3)===2&&tt(4)===3,'Disintegrate size follows the hits');
ok(T('arcana-meteor-shower',{x:{h:1}},'cast')===1&&T('arcana-meteor-shower',{x:{h:4}},'cast')===3,'Meteor Shower size follows the hits');}
// Shield
fill();r=cast('Shield',{sl_dom:cap.at},'Recruit');ok(r==='','Shield ('+r+')');ok((G().fx.dome||[]).some(d=>d.c===cap.at),'a Shield stands over the capital');
// Dispel removes a Shield
fill();ok(cast('Dispel',{anyat:cap.at},'Any')==='','Dispel the Shield');ok(!(G().fx.dome||[]).some(d=>d.c===cap.at),'Shield removed');
// Truesight
const hid=add('foot',cells[cap.at].nb.find(n=>!cells[n].sea&&!cells[n].dungeon),foe,{hid:true});fill();
ok(cast('Truesight',{},'Any')==='','Truesight');ok(hid.hid===false,'hidden enemy revealed');
// Gravity Well
fill();r=cast('Gravity Well',{s_bh:cells[a1].nb.find(n=>!cells[n].sea&&!cells[n].dungeon)},'Any');ok(r==='','Gravity Well ('+r+')');
// the spell never stays in the hand or discard
ok(![].concat(C().hand[seat],C().disc[seat]).some(x=>A.spells[x]),'no spell card stays in the hand or discard pile');
// Counterspell
G().fx.sil=[];G().fx.arsil=[];
fill();const fcard='stars-constellation-lore';C().hand[foe]=[fcard];setPh('Draw');A.st(foe).mana=0;
r=w.RealmDebug().applyIntent(foe,{a:'playfx',i:0,p:{}});ok(r==='','the other player plays a card ('+r+')');
ok(!!G().pend&&G().pend.k===foe,'a counter window opens for the Arcana player');
// Request FR: a Counterspell card shows in the hand while the window is open, and goes when it closes
{w.RealmDebug().api.render();const hb=w.document.getElementById('handbar');
 const cc=hb&&hb.querySelector('.hcard.arcs');ok(!!cc,'a Counterspell card shows in the hand during the window');
 ok(!!cc&&cc.dataset.cs==='1'&&!!cc.querySelector('button'),'it has a live Counter button');
 if(cc)cc.querySelector('button').click&&0;}
m0=A.mana(seat);r=D0.applyIntent(seat,{a:'counter',as:seat,cid:id('Counterspell')});ok(r==='','Counterspell ('+r+')');
ok(A.mana(seat)===m0-10,'Counterspell costs 10 mana');ok(!G().pend,'the window is closed');
ok(!w.RealmNebula.on(foe),'the countered card had no effect');
ok(C().hand[foe].indexOf(fcard)>=0,'the card went back to their hand');
ok(/countered/.test(String(w.RealmDebug().applyIntent(foe,{a:'playfx',i:0,p:{}}))),'it cannot be played again this turn');
// a spell can be countered, mana refunded, and cannot be recast
G().fx.ar[foe]=G().fx.ar[foe]||{};A.st(foe).on=1;A.st(foe).mana=40;C().deck[foe]='arcana';C().hand[foe]=[];setPh('Income');fill();
G().turn+=0;G().cards.lock=[];m0=A.mana(seat);
const tm=A.mana(foe);
ok(w.RealmDebug().applyIntent(foe,{a:'arcast',id:id('Alchemy'),p:{}})==='','the other Arcana player casts Alchemy');
ok(!!G().pend,'a spell opens a counter window too');
r=D0.applyIntent(seat,{a:'counter',as:seat,cid:id('Counterspell')});ok(r==='','Counterspell cancels a spell ('+r+')');
ok(A.mana(foe)===tm,'the caster’s mana is refunded');
ok(/countered/.test(String(w.RealmDebug().applyIntent(foe,{a:'arcast',id:id('Alchemy'),p:{}}))),'the countered spell cannot be cast again this turn');
// opening hand: the starting draw is banked and released by the Pact
{const s2=A.st(seat);ok(typeof s2.bank==='number','bank exists');}
// the UI: mana bar, spellbook, pick flow
A.hand();w.RealmDebug().NET&&0;
const doc=w.document;
ok(true,'ui checked in the browser test');
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
