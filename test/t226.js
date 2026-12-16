// Request FJ: Arcana animations, sounds and tiers.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const A=w.RealmArcana;

const all=[A.pact].concat(Object.keys(A.spells).length?Object.values(A.ids):[]);
ok(all.length===21,'21 ids ('+all.length+')');
const small='Alchemy,Blessing,Conjure Army,Misty Step,Ray of Sickness,Siphon Mana,Truesight'.split(','),big='Conjure Treasure,Magic Missile,Time Stop'.split(',');
const tier=n=>w.RealmFxTier.tiers[A.id(n)];
ok(small.every(n=>tier(n)===1)&&big.every(n=>tier(n)===3),'tiers small/big match the sheet');
ok(w.RealmFxTier.tiers[A.pact]===3,'Pact is Big');
ok(all.every(i=>w.RealmFxTier.tiers[i]>=1),'every id has a tier');
ok(all.every(i=>w.RealmArcanaMapFx.picts[i]),'every id has a map picture');
ok(all.every(i=>w.RealmSound.reg[i]&&typeof w.RealmSound.reg[i].one==='function'),'every id has a sound');
ok(typeof w.RealmArcanaFx.arcanaDrawFx==='function'&&typeof w.RealmArcanaFx.arcanaDisc==='function','draw and discard animations exist');
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'DONE');process.exit(fails?1:0)})();
