const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-local').click();for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}
const D=w.RealmDebug(),G=D.G,C=D.cells;G.autoSkip=false;D.perform({a:'next'});
const empty=k=>C.findIndex((c,n)=>c.owner===k&&!c.cap&&!c.sea&&!c.dungeon&&!G.units.some(u=>u.at===n));
const a=empty(1),b=empty(2);G.cards.hand[1]=['greed-land-swap'];
const e=D.perform({a:'playfx',i:0,p:{pl:2,mya:a,tha:b},as:1});ok(e==='','land swap played '+e);
const hl=w.document.querySelectorAll('#over .cardhl');ok(hl.length===2,'both target spaces highlighted ('+hl.length+')');
const snap=D.snapshot(2).G;ok(snap.fx&&snap.fx.offer&&snap.fx.offer.a===a,'other player receives the offer data for highlighting');
// trap placement is not highlighted
G.cards.th=G.cards.th||[[],[],[],[],[]];G.cards.th[1]=['nature-sinkhole'];G.ph=5;D.perform({a:'playfx',i:0,p:{tat:a},src:'th',as:1});
ok(!(G.cardHl||[]).some(h=>h.c.includes(a)&&h.n==='Sinkhole'),'hidden trap placement not highlighted');
ok(errs.length===0,errs.join('|'));console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
