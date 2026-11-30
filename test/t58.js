const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-local').click();for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}
const D=w.RealmDebug(),G=D.G,C=D.cells;const cap=C.findIndex(c=>c.cap===1);
const btn=[...w.document.querySelectorAll('#buy button')].find(b=>/Foot Soldier/.test(b.textContent));btn.click();
ok(G.units.some(u=>u.owner===1&&u.def==='foot'&&u.at===cap),'foot placed at the only castle with nothing selected');
const ws=[...w.document.querySelectorAll('#buy button')].find(b=>/Warship/.test(b.textContent));const n0=G.units.filter(u=>u.def==='warship'&&u.owner===1).length;ws.click();
const wu=G.units.filter(u=>u.def==='warship'&&u.owner===1);ok(wu.length===n0+1&&C[wu[wu.length-1].at].sea&&C[cap].nb.includes(wu[wu.length-1].at),'warship placed on sea next to castle');
ok(/go straight to your castle/.test(w.document.getElementById('bhint').textContent),'hint explains');
ok(errs.length===0,errs.join('|'));console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
