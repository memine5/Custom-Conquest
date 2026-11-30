const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-local').click();
const e=w.document.getElementById('ls-w_koth');e.checked=true;e.dispatchEvent(new w.Event('change'));
const n=w.document.getElementById('ls-w_koth_n');n.value=3;n.dispatchEvent(new w.Event('change'));
for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}try{w.RealmDebug().G.autoSkip=false}catch(e){}
const D=w.RealmDebug(),G=D.G,C=D.cells,R=D.regs;
ok(G.win.hill>=0&&!C[G.win.hill].sea,'hill space');

const P=['Setup','Draw','Move','Combat','Conquest','Reinforce','Income'];
const conquest=()=>{let g=0;while(P[G.ph]!=='Draw'&&g++<12)D.perform({a:'next'});while(P[G.ph]!=='Conquest'&&g++<20)D.perform({a:'next'});};
D.perform({a:'next'});
const set=o=>{G.units=G.units.filter(u=>u.def==='castle'||u.owner===9);C[G.win.hill].owner=o};
// player 2 holds, p2 total goes 1 ; then lapse; then hold again
set(2);conquest();ok(G.win.hold.t[2]===1,'t=1 '+G.win.hold.t);
set(0);G.units=G.units.filter(u=>u.def==='castle'||u.owner===9);conquest();ok(G.win.hold.t[2]===1,'non-held turn does not count/reset');
set(2);conquest();ok(G.win.hold.t[2]===2&&!G.win.over,'total 2, not concurrent');
set(2);conquest();ok(G.win.over&&G.win.over.w===2&&/hill/.test(G.win.over.why),'win at 3 total '+JSON.stringify(G.win.over));
ok(errs.length===0,errs.join('|'));
console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
