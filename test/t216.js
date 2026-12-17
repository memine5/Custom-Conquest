// Request EV: Dowsing lets you see every other player's move plans.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const d=w.document;d.getElementById('m-sand').click();
const D=w.RealmDebug(),G=D.G,cells=D.cells,PH=w.RealmSim().PH;
G.sandbox=false;G.noCards=false;
const mk=(def,at,o,ex)=>{const u=Object.assign({id:G.nid++,def,owner:o,at,hp:3,left:3},ex||{});G.units.push(u);return u};
const land=n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap;
let ch=null;
for(let A=0;A<cells.length&&!ch;A++){if(!land(A))continue;for(const B of cells[A].nb){if(!land(B)||B===A)continue;for(const C of cells[B].nb){if(!land(C)||C===A){continue}ch={A,B,C};break}if(ch)break}}
ok(!!ch,'found a chain A-B-C');
const {A,B,C}=ch;
G.units=G.units.filter(u=>u.owner===9||u.def==='castle');G.plans=[];G.planOff={};G.planHide={};G.battles=[];G.ph=PH.indexOf('Move');G.ms='prep';G.turn=3;G.ready={};
// seat 1 plans a move, seat 2 plans a move
const u1=mk('fighter',A,1,{left:5}),u2=mk('fighter',C,2,{left:5});
const ids1={};ids1[u1.id]=1;const ids2={};ids2[u2.id]=1;
ok(D.applyIntent(1,{a:'move',ids:ids1,to:B})==='','seat 1 plans a move');
ok(D.applyIntent(2,{a:'move',ids:ids2,to:B})==='','seat 2 plans a move');
ok(G.plans.length===2,'two plans are stored');
const seen=k=>{const s=D.snapshot(k);const g=s&&s.G?s.G:s;return (g.plans||[]).map(p=>p.o).sort().join(',')};
// no Dowsing: each seat sees only its own plan
ok(seen(1)==='1','without Dowsing seat 1 sees only its own plan ('+seen(1)+')');
ok(seen(2)==='2','without Dowsing seat 2 sees only its own plan ('+seen(2)+')');
// Dowsing for seat 1
G.cards=G.cards||{};G.cards.dws=G.cards.dws||[0,0,0,0,0,0,0,0,0];G.cards.dws[1]=1;
ok(seen(1)==='1,2','with Dowsing seat 1 sees both plans ('+seen(1)+')');
ok(seen(2)==='2','seat 2 still sees only its own plan ('+seen(2)+')');
// a plan hidden from allies is still seen with Dowsing
G.planHide[2]=true;ok(seen(1)==='1,2','Dowsing also shows a plan hidden from allies ('+seen(1)+')');
// the wording
const lib=w.RealmCards.get();const c=lib.cards.find(x=>x.id==='fate-future-sight');
ok(c&&/move plans/.test(c.text||''),'the Dowsing card text mentions move plans ('+(c&&c.text)+')');
ok(errs.length===0,'no errors '+errs.slice(0,2));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
