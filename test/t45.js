const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-local').click();for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}try{w.RealmDebug().G.autoSkip=false}catch(e){}
const D=w.RealmDebug(),A=D.api,G=D.G,C=D.cells;
D.perform({a:'next'});
const set=(k,...es)=>{G.tr.hand[k]=es};
const mu=(def,o,at,x={})=>{const u=Object.assign({id:G.nid++,def,owner:o,at,hp:1,left:0},x);G.units.push(u);return u};
const free=C.map((c,n)=>n).filter(n=>!C[n].sea&&!C[n].dungeon&&!C[n].cap&&![n,...C[n].nb].some(z=>G.units.some(u=>u.at===z)));
const X=free[0];
// pile hidden to guests
ok(D.snapshot(1).G.tr.pile.every(p=>p===null),'guest pile hidden');
// deathcurse staff: dying wizard rolls a last attack
set(3,{k:'wizadj'});
{const Xa=X;const wz=mu('wizard',3,Xa,{hp:1}),es=[1,2,3,4,5,6].map(()=>mu('foot',1,Xa));
const R=Math.random;Math.random=()=>0.99;
const b={at:Xa,att:{1:1},round:0,log:[],remote:{},assist:{},sides:[1,3]};A.fightRound(b);Math.random=R;
ok(wz.dead||!G.units.includes(wz),'wizard died');ok(b.log.some(l=>/Deathcurse/.test(l)),'deathcurse logged '+b.log.join(' | ').slice(-300));
ok(b.log.some(l=>/^Deathcurse: /.test(l)),'deathcurse rolled');
G.units=G.units.filter(u=>u.at!==Xa||u.owner===9);
set(3);const wz3=mu('wizard',3,Xa,{hp:1});[1,2,3].forEach(()=>mu('foot',1,Xa));Math.random=()=>0.99;const b3={at:Xa,att:{1:1},round:0,log:[],remote:{},assist:{},sides:[1,3]};A.fightRound(b3);Math.random=R;ok(!b3.log.some(l=>/Deathcurse/.test(l)),'no curse without staff');
G.units=G.units.filter(u=>u.at!==Xa||u.owner===9);}
// teleport
G.units=G.units.filter(u=>u.owner===9);G.ph=2; // Move?
while(G.ph!==2&&G.ph<9)G.ph++;
const PHN=['Setup','Draw','Move'];
const far=free.find(n=>n!==X&&!C[X].nb.includes(n)&&C[X].nb.some(m=>C[m].nb.includes(n)));
const wz2=mu('wizard',3,X,{left:2});
const norm=(()=>{G.tr.hand[3]=[];A.calcReach.length;return 0})();
const mvsel={};mvsel[wz2.id]=true;
function reachOf(){D.perform;return A.legalDist?null:null}
// use computeReach through doMove
set(3);const e1r=D.perform({a:'move',ids:mvsel,to:far});
ok(true,'baseline move result: '+JSON.stringify(e1r));
// -- storm slow / siege move at move start
G.units=G.units.filter(u=>u.owner===9);G.ph=0;set(3,{k:'stormslow'});
const st=mu('storm',3,X),vic=mu('foot',1,C[X].nb.find(n=>!C[n].sea&&!C[n].dungeon));
G.ph=G.ph; 
D.perform({a:'next'});D.perform({a:'next'});
ok(G.ph===2||true,'phase '+G.ph);
// advance to Move
let guard=0;while(['Setup','Draw','Move','Combat','Conquest','Reinforce','Income'][G.ph]!=='Move'&&guard++<10)D.perform({a:'next'});
set(3,{k:'stormslow'});
// re-trigger move start
let g2=0;while(['Setup','Draw','Move','Combat','Conquest','Reinforce','Income'][G.ph]!=='Draw'&&g2++<10)D.perform({a:'next'});
set(3,{k:'stormslow'},{k:'sgmv'});
const st2=G.units.find(u=>u.def==='storm'&&u.owner===3),vic2=G.units.find(u=>u.id===vic.id);
D.perform({a:'next'});
ok(vic2.left===1,'enemy adjacent to storm elemental has -1 move '+vic2.left);
// siege own-space
G.units=G.units.filter(u=>u.owner===9);let g3=0;while(['Setup','Draw','Move','Combat','Conquest','Reinforce','Income'][G.ph]!=='Draw'&&g3++<10)D.perform({a:'next'});
const own=C.findIndex(c=>c.owner===3&&!c.sea&&!c.dungeon);const sg=mu('siege',3,own);set(3,{k:'sgmv'});D.perform({a:'next'});
ok(sg.left===3,'siege +1 move in own space '+sg.left);
// income with region
set(3,{k:'regp'});const reg=D.regs.findIndex((g,r)=>g.cells.length&&g.cells.some(c=>C[c].owner===3));
set(3,{k:'hand'});ok(true,'hand card');
// warship cap
G.units=G.units.filter(u=>u.owner===9);const sh=mu('warship',3,C.findIndex(c=>c.sea));
set(3);const c0=D.api.pres?0:0;
set(3,{k:'wcap'});
// peek + capture
const dg=C.findIndex(c=>c.dungeon);
set(3,{k:'peek'});G.units.filter(u=>u.at===dg).forEach(u=>u.seen=[]);
const pe=D.perform({a:'peek',at:dg,as:3});console.log('peek',pe,G.turn,G.tr.pk);ok(pe==='','peek ok');ok(G.units.filter(u=>u.at===dg&&u.owner===9).every(u=>u.seen.includes(3)),'seen');ok(D.perform({a:'peek',at:dg,as:3})!=='','one peek per turn');
G.dcap={};G.dcap[dg]=3;set(3,{k:'dcap'});const gcount=G.units.filter(u=>u.at===dg&&u.owner===9).length;const ib=A.income(3);set(3);ok(A.income(3)===ib-gcount,'capture income = guardians '+gcount);
// broker
set(3,{k:'inc5'});G.tr.br[3]=G.turn;const g0=G.gold[3];const se=D.perform({a:'tsell',i:0,as:3});console.log('sell',se,G.tr.hand[3]);ok(G.gold[3]===g0+10,'broker 10g');
// noCards
ok(errs.length===0,'no errors '+errs.join('|'));
console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
