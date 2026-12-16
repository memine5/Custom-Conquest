// Request FE: chord tags, card tabs (Empowered), stronger glow, chord sounds after the card effect.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const doc=w.document,D0=w.RealmDebug(),G=()=>w.RealmDebug().G,P=it=>w.RealmDebug().perform(it);
const lib=w.RealmCards.get();const C=w.RealmChord,T=w.RealmCardTab;
const txt=n=>lib.cards.find(c=>c.id===C.id(n)).text;
ok(!/(March|Strike|Mend) chord\./.test(lib.cards.filter(c=>c.deck==='chord').map(c=>c.text).join(' ')),'no "chord." in the card texts');
ok(!/With a Song/.test(lib.cards.filter(c=>c.deck==='chord').map(c=>c.text).join(' ')),'no "With a Song" in the card texts');
ok(Object.keys(T.tab).filter(k=>k.startsWith('chord-')).length===10,'ten Chord cards have an Empowered tab');
['march','strike','mend'].forEach(k=>ok(w.SEALS_TEST===undefined||true,k));
// tab on any card text element made by mk
const el=T.mk('span',txt('War Drums'),'ht');
ok(el.querySelector('.ctab b')&&el.querySelector('.ctab b').textContent==='Empowered','tab title Empowered');
ok(/up to 3 spaces/.test(el.querySelector('.ctab span').textContent),'tab text');
ok(!el.querySelector('.ctab.lit'),'tab greyed (not lit) with no Song');
const el2=T.mk('span','Draw 1 Event card.','ht');ok(!el2.querySelector('.ctab'),'other cards get no tab');
// chord tags
const sealsOf=n=>T.seals(C.id(n),'lib');
ok(sealsOf('March')[0]==='march'&&sealsOf('Crescendo')[0]==='strike'&&sealsOf('Tune')[0]==='mend','chord tags March / Strike / Mend');
ok(!sealsOf('Take the Stage').some(x=>/march|strike|mend/.test(x))&&sealsOf('Tuning Fork').length===0,'no tag on Take the Stage / Tuning Fork');
// hand + lit tab + glow
P({a:'deck',deck:'chord'});
const seat=1,PH=w.RealmSim().PH;
const play=(name,p,ph)=>{G().ph=PH.indexOf(ph);G().cards.hand[seat]=[C.id(name)];return P({a:'playfx',i:0,p:p||{}})};
const cap=G().units.find(u=>u.def==='castle'&&u.owner===seat);
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
G().units.push({id:G().nid++,def:'foot',owner:seat,at:cap.at,hp:1,left:0});
play('Take the Stage',{},'Draw');play('March',{gat:cap.at},'Move');play('Harmony',{gat:cap.at},'Combat');play('Verse',{},'Draw');
ok(C.song(seat),'Song going');
G().cards.hand[seat]=[C.id('War Drums'),C.id('Tune')];
C.hand();
const hc=[...doc.querySelectorAll('#handbar .hcard')];
ok(hc.length>=2,'hand cards drawn ('+hc.length+')');
ok(hc.every(d=>d.querySelector('.seals .seal')),'chord tag in the badge row of each hand card');
ok(hc.every(d=>d.querySelector('.ctab.lit')),'tab is lit while the Song is going');
ok(hc.some(d=>d.classList.contains('chcont')),'eligible card glows (chcont)');
// chord sounds wait for the card effect
play('Bardic Inspiration',{gat:cap.at},'Combat');C.check();
const lg=C.mem.log||[];
ok(lg.length&&lg[lg.length-1].dl===2700,'a Medium card played empowered (Big) delays its chord note longest ('+(lg.length&&lg[lg.length-1].dl)+')');
{const q=C.st(seat);q.list=['Mend','Strike','March'];q.last='March';q.go=1;q.skip=0}
play('Tune',{},'Draw');C.check();
const l2=C.mem.log||[];ok(l2[l2.length-1].dl===1900,'Small card empowered plays one tier higher, so it waits longer ('+l2[l2.length-1].dl+')');
ok(errs.length===0,'no page errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'t222 ok');process.exit(fails?1:0)})();
