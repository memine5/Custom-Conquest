const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.document.getElementById('m-local').click();
ok(w.document.getElementById('la-fighter').value==='2'&&/2 units each/.test(w.document.getElementById('la-n').textContent),'lobby shows 2 fighters by default');
for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}const G=w.RealmDebug().G,C=w.RealmDebug().cells;
ok([1,2,3,4].every(k=>{const cap=C.findIndex(c=>c.cap===k);return G.units.filter(u=>u.owner===k&&u.def==='fighter'&&u.at===cap).length===2}),'every kingdom starts with 2 fighters at its capital');
console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
