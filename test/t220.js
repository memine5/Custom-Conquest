// Request FC: Chord deck (Song rule + 14 cards).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.Math.random=(()=>{let s=7;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();
const D0=w.RealmDebug();const G=()=>w.RealmDebug().G;const lib=w.RealmCards.get();
ok(!!lib.decks.find(d=>d.id==='chord'),'Chord deck exists');
const cards=lib.cards.filter(c=>c.deck==='chord');
ok(cards.reduce((a,c)=>a+c.amount,0)===20&&cards.length===14,'20 cards, 14 different');
const P=it=>w.RealmDebug().perform(it);
ok(P({a:'deck',deck:'chord'})==='','choose Chord');
const seat=1,cells=D0.cells,PH=w.RealmSim().PH,C=w.RealmChord;
const id=n=>C.id(n);
const play=(name,p,ph)=>{G().ph=PH.indexOf(ph);G().cards.hand[seat]=[id(name)];return P({a:'playfx',i:0,p:p||{}})};
const add=(def,a,o,ex)=>{const u=Object.assign({id:G().nid++,def,owner:o===undefined?seat:o,at:a,hp:1,left:0},ex||{});G().units.push(u);return u};
const cap=G().units.find(u=>u.def==='castle'&&u.owner===seat);
const cap2=G().units.find(u=>u.def==='castle'&&u.owner===2);
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const land=cells.map((c,n)=>n).filter(n=>!cells[n].sea&&!cells[n].dungeon);
const ap=land.find(n=>cells[n].owner===seat&&n!==cap.at)||land.find(n=>n!==cap.at);
const a1=add('foot',ap,seat,{left:0}),a2=add('foot',cap.at,seat,{left:0});
// no tracking before Take the Stage
play('March',{gat:cap.at},'Move');
ok(C.count(seat)===0&&!C.song(seat),'nothing tracked before Take the Stage');
ok(play('Take the Stage',{},'Draw')==='','Take the Stage');
ok(C.st(seat).on===1&&C.count(seat)===0,'Song tracking on, empty');
// one of each chord starts the Song
play('March',{gat:cap.at},'Move');ok(!C.song(seat)&&C.count(seat)===1,'March alone: no Song');
play('Harmony',{gat:cap.at},'Combat');ok(!C.song(seat),'March + Strike: no Song yet');
play('Verse',{},'Draw');ok(C.song(seat)&&C.count(seat)===3,'March + Strike + Mend starts the Song (3)');
ok(C.continues(seat,'March')&&!C.continues(seat,'Mend'),'highlight: a different chord continues, the same one does not');
// Tuning Fork has no chord and never breaks
play('Tuning Fork',{},'Draw');ok(C.song(seat)&&C.count(seat)===3,'Tuning Fork adds no chord');
play('Tune',{},'Draw');ok(C.song(seat)&&C.count(seat)===4,'Tuning Fork lets a repeated chord continue');
// the same chord as the last chord loses the Song
play('Tune',{},'Draw');ok(!C.song(seat)&&C.count(seat)===1,'same chord twice clears the Song; the breaking card starts a new list');
// start again, cap at 6
play('Harmony',{gat:cap.at},'Combat');ok(!C.song(seat),'Mend + Strike after the break: no Song yet');play('March',{gat:cap.at},'Move');ok(C.song(seat)&&C.count(seat)===3,'Song starts again once all three chords are back (3)');
// the chord before the last one also breaks it
play('Harmony',{gat:cap.at},'Combat');ok(!C.song(seat)&&C.count(seat)===1,'the same chord as the one before last breaks the Song');
['March','Crescendo','Tune','Key Change','Harmony'].forEach(n=>{try{play(n,{},'Any')}catch(e){}});
// reset a clean Song for the effect checks
const song=(on)=>{const s=C.st(seat);s.on=1;s.list=on?['March','Strike','Mend']:[];s.go=on?1:0;s.last=on?'Mend':'';s.skip=0};
// Busker's Purse / Verse
song(1);let g0=G().gold[seat];play('Busker’s Purse',{},'Income');ok(G().gold[seat]===g0+15,'Busker’s Purse 5g per chord (+'+(G().gold[seat]-g0)+')');
song(1);G().cards.pile[seat]=['a','b','c','d','e'].map(()=>id('Tune'));G().cards.hand[seat]=[];
let n0=0;G().ph=PH.indexOf('Draw');G().cards.hand[seat]=[id('Verse')];G().cards.pile[seat]=[1,2,3,4,5].map(()=>id('March'));
P({a:'playfx',i:0,p:{}});ok(G().cards.hand[seat].length===3,'Verse draws a card per chord ('+G().cards.hand[seat].length+')');
// Tune
song(0);G().cards.pile[seat]=[1,2,3].map(()=>id('March'));G().cards.hand[seat]=[];play('Tune',{},'Draw');
ok(G().cards.hand[seat].length===2,'Tune without a Song draws 2');
song(1);g0=G().gold[seat];play('Tune',{},'Draw');ok(G().gold[seat]===g0+10,'Tune with a Song gains 10g');
// March
a1.left=0;a2.left=0;song(0);play('March',{gat:ap},'Move');ok(a1.left===1&&a2.left===0,'March: one group +1 move');
a1.left=0;song(1);play('March',{gat:ap},'Move');ok(a1.left===1&&a2.left===1,'March with a Song: all units');
// Harmony / Dissonance
song(0);play('Harmony',{gat:ap},'Combat');ok(G().fx.chm.some(m=>m.at===ap&&m.v===1&&!m.foe),'Harmony: one space');
song(1);play('Harmony',{gat:ap},'Combat');ok(G().fx.chm.some(m=>m.at===-1&&m.v===1),'Harmony with a Song: all');
const foeAt=land.find(n=>n!==cap.at&&n!==ap&&!cells[n].cap);
add('foot',foeAt,2);
song(0);ok(play('Dissonance',{ch_en:cap2.at+9999},'Combat')!=='','Dissonance refuses a space without enemies');
ok(play('Dissonance',{ch_en:foeAt},'Combat')==='','Dissonance ok');ok(G().fx.chm.some(m=>m.at===foeAt&&m.v===-1&&m.foe),'Dissonance: -1 for enemies in one space');
song(1);play('Dissonance',{ch_en:foeAt},'Combat');ok(G().fx.chm.some(m=>m.at===-1&&m.foe),'Dissonance with a Song: all enemy units');
// Bardic Inspiration
song(0);play('Bardic Inspiration',{gat:ap},'Combat');ok(G().fx.chb.some(m=>m.at===ap),'Bardic Inspiration: one space');
song(1);play('Bardic Inspiration',{gat:ap},'Combat');ok(G().fx.chb.some(m=>m.at===-1),'Bardic Inspiration with a Song: all');
// Scout's Ballad / Crescendo
const e1=add('foot',foeAt,2,{hp:50});
song(0);ok(play('Scout’s Ballad',{ch_en:foeAt},'Draw')==='','Scout’s Ballad');ok(!!(e1.st&&e1.st.Stunned),'enemy group is Stunned');
const hp0=e1.hp;song(1);play('Scout’s Ballad',{ch_en:foeAt},'Draw');ok(e1.hp<hp0||e1.dead,'Scout’s Ballad with a Song also hits');
e1.hp=50;e1.dead=false;song(0);C.st(seat).list=['March','Strike'];play('Crescendo',{ch_en:foeAt},'Any');ok(e1.hp===48,'Crescendo: hits equal to the chords ('+(50-e1.hp)+')');
e1.hp=50;song(1);play('Crescendo',{ch_en:foeAt},'Any');ok(e1.hp===44,'Crescendo with a Song: twice as many ('+(50-e1.hp)+')');
// War Drums
const open=land.filter(n=>!cells[n].owner&&!G().units.some(u=>u.at===n&&!u.dead)&&cells[n].nb.some(x=>G().units.some(u=>u.at===x&&u.owner===seat&&!u.dead)));
if(open.length){
  song(0);const o1=open[0];ok(play('War Drums',{ch_c1:o1},'Conquest')==='','War Drums conquers 1');ok(cells[o1].owner===seat,'space captured');
}else ok(true,'(no open space next to units in this map)');
// Call to Arms
song(0);play('Call to Arms',{},'Recruit');const d=w.RealmTreasure;const cost=10;
ok(d.priceFor({id:'foot',cost:cost},seat)===Math.ceil(cost/2),'Call to Arms: 50% off');
song(1);G().fx.coa=[];play('Call to Arms',{},'Recruit');ok(d.priceFor({id:'foot',cost:cost},seat)===0,'Call to Arms with a Song: free');
// Key Change
const nb=cells[ap].nb.filter(n=>!cells[n].sea&&!cells[n].dungeon);
nb.forEach(n=>{cells[n].owner=seat});
G().units=G().units.filter(u=>!(u.owner===2&&nb.indexOf(u.at)>=0));
song(0);const dst=nb[0];ok(play('Key Change',{gat:ap,ch_kc:dst},'Move')==='','Key Change');ok(a1.at===dst,'group teleported next door');
ok(/Pick a space/.test(play('Key Change',{gat:dst,ch_kc:ap+99999},'Move')),'Key Change refuses a far space');
// Song bar + highlight
song(1);G().ph=PH.indexOf('Draw');[0,1,2,3].forEach(k=>{if(G().cards.hand[k]){G().cards.hand[k]=[id('March'),id('Tune')];const t=C.st(k);t.on=1;t.list=['March','Strike','Mend'];t.go=1;t.last='Mend'}});
C.hand();
const sb=w.document.getElementById('songbar');
ok(!!sb&&/Song/.test(sb.textContent),'Song bar shown');
const hc=[...w.document.querySelectorAll('#handbar .hcard[data-card^="chord-"]')];
ok(hc.length===2&&hc.some(x=>x.classList.contains('chcont'))&&hc.some(x=>!x.classList.contains('chcont')),'cards that continue the Song glow');
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'PASS');process.exit(fails?1:0)})();
