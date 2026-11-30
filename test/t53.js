const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const P=['Setup','Draw','Move','Combat','Conquest','Reinforce','Income'];
async function boot(f){const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));w.document.getElementById('m-local').click();{const e=w.document.getElementById('la-fighter');e.value=0;e.dispatchEvent(new w.Event('change'))}if(f)f(w);w.document.querySelectorAll('#lobby .rdy').forEach(function(b){if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();return{w,errs,D:w.RealmDebug()}}
(async()=>{
let {w,errs,D}=await boot();let G=D.G;
ok(w.document.getElementById('ls-autoskip').checked,'skip idle phases on by default');
ok(w.document.getElementById('cd-draw').parentNode.hidden,'manual draw button hidden');
// no movers at start: Setup -> straight to Reinforce
D.perform({a:'next'});
ok(P[G.ph]==='Reinforce','idle Draw/Move/Combat/Conquest skipped, stops at Reinforce: '+P[G.ph]);
ok(D.G.tr&&[1,2,3,4].every(k=>G.tr.hand[k].length===1),'treasure still drawn during skipped Draw phase');
const hb=w.document.getElementById('handbar');ok(!hb.hidden&&hb.querySelectorAll('.hcard.tre').length===1,'hand bar shows treasure');
// buy a unit -> next turn should stop at Move
const cap=D.cells.findIndex(c=>c.cap===1);D.perform({a:'buy',def:'foot',at:cap});
[1,2,3,4].forEach(k=>G.gold[k]=0);
D.perform({a:'next'}); // Income -> auto
ok(P[G.ph]==='Move'&&G.turn===2,'stops at Move when a unit can move: '+P[G.ph]+' t'+G.turn);
// event card in hand for Draw keeps Draw open
({w,errs,D}=await boot());G=D.G;G.cards.hand[1]=['greed-truce'];D.perform({a:'next'});
ok(P[G.ph]==='Draw','Draw stays open when someone holds a Draw card');
const hb2=w.document.getElementById('handbar');ok(hb2.querySelectorAll('.hcard').length>=2,'hand bar shows event + treasure');
const pb=[...hb2.querySelectorAll('.hcard button')].find(b=>b.textContent==='Play');ok(pb&&!pb.disabled,'Play enabled in Draw');
// turned off
({w,errs,D}=await boot(w=>{const c=w.document.getElementById('ls-autoskip');c.checked=false;c.dispatchEvent(new w.Event('change'))}));G=D.G;
D.perform({a:'next'});ok(P[G.ph]==='Draw','with skipping off, Draw waits');
// noCards hides bar
({w,errs,D}=await boot(w=>{const c=w.document.getElementById('ls-nocards');c.checked=true;c.dispatchEvent(new w.Event('change'))}));
ok(w.document.getElementById('handbar').hidden,'hand bar hidden when cards disabled');
ok(errs.length===0,errs.join('|'));
console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
