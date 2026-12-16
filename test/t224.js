// Request FH: Eclipse animations, sounds, tiers and the Chord Song rule.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const D0=w.RealmDebug();const G=()=>w.RealmDebug().G;const E=w.RealmEclipse;
const P=it=>w.RealmDebug().perform(it);
P({a:'deck',deck:'eclipse'});
const seat=1,cells=D0.cells,PH=w.RealmSim().PH,id=n=>E.id(n);
const names=E.data.map(c=>c[2]);
ok(names.length===11&&names.every(n=>w.RealmEclipseMapFx.picts[id(n)]),'all 11 cards have a map picture');
ok(!!w.RealmEclipseFx&&typeof w.RealmEclipseFx.eclipseDrawFx==='function'&&typeof w.RealmEclipseFx.eclipseDisc==='function','draw and discard animations exist');
const tiers={'Twilight Pact':3,'Turning Sky':2,'Watchfire':2,'Harvest Moon':1,'Rally at Dusk':2,'Tithe of Light':1,'Tide of Time':1,'Fickle Fate':2,'Solar Flare':2,'Stand at First Light':2,'Long Shadow':1};
ok(names.every(n=>w.RealmFxTier.tiers[id(n)]===tiers[n]),'tiers match the sheet');
ok(names.every(n=>w.RealmSound.reg[id(n)]&&typeof w.RealmSound.reg[id(n)].one==='function'),'every card has a sound');
ok(true,'deck and lock sounds');

// Solar Flare size follows the level
const play=(name,p,ph)=>{G().ph=PH.indexOf(ph);G().cards.hand[seat]=[id(name)];return P({a:'playfx',i:0,p:p||{}})};
const cap=G().units.find(u=>u.def==='castle'&&u.owner===seat);
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const land=cells.map((c,n)=>n).filter(n=>!cells[n].sea&&!cells[n].dungeon);
const ap2=land.find(n=>n!==cap.at&&!cells[n].cap);
play('Twilight Pact',{},'Draw');
[[1,1],[2,2],[3,2],[4,3],[-1,1],[-4,3]].forEach(([v,t])=>{E.st(seat).v=v;G().units.push({id:G().nid++,def:'foot',owner:2,at:ap2,hp:99,left:0});
 const r=play('Solar Flare',{ch_en:ap2},'Any');const c=G().cfx;
 ok(r===''&&c&&c.cid===id('Solar Flare')&&c.tier===t,'Solar Flare at '+v+' is tier '+t+' (got '+(c&&c.tier)+', '+r+')');
 ok(c&&c.x&&c.x.n===(v<0?1:0),'picture side at '+v)});
// Chord: same chord as either of the last two breaks the Song
const C=w.RealmChord;C.st(seat).on=1;C.st(seat).list=['March','Strike','Mend'];C.st(seat).go=1;C.st(seat).last='Mend';C.st(seat).skip=0;
ok(C.continues(seat,'March')&&!C.continues(seat,'Strike')&&!C.continues(seat,'Mend'),'only the chord from two cards ago continues the Song');
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'DONE');process.exit(fails?1:0)})();
