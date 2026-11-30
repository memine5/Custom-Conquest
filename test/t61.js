const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));w.document.getElementById('m-local').click();
const offb=[...w.document.querySelectorAll('#l-seats section')].map(s=>[...s.querySelectorAll('label')].find(l=>/Remove this kingdom/.test(l.textContent)));const c=offb[3].querySelector('input');c.checked=true;c.dispatchEvent(new w.Event('change'));
for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}
const D=w.RealmDebug(),G=D.G,C=D.cells;G.autoSkip=false;
// mercenary in reinforce
G.ph=5;G.cards.hand[1]=['greed-mercenary'];const own=C.findIndex(c=>c.owner===1&&!c.sea&&!c.dungeon);
const n0=G.units.filter(u=>u.owner===1&&u.def==='wizard').length;
ok(D.perform({a:'playfx',i:0,p:{own,mtype:'wizard'},as:1})==='','mercenary plays');ok(G.units.filter(u=>u.owner===1&&u.def==='wizard').length===n0+1,'wizard hired');
// truce picker excludes removed kingdom 4: play truce at 4 refused, pick list via UI
G.cards.hand[1]=['greed-truce'];ok(D.perform({a:'playfx',i:0,p:{pl:4},as:1})!=='','cannot truce a removed kingdom');
ok(errs.length===0,errs.join('|'));console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
