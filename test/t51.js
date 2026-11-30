const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));w.document.getElementById('m-local').click();
const e=w.document.getElementById('ls-expand');e.checked=true;e.dispatchEvent(new w.Event('change'));
const offb=[...w.document.querySelectorAll('#l-seats section')].map(s=>[...s.querySelectorAll('label')].find(l=>/Remove this kingdom/.test(l.textContent)));
for(const i of [2,3]){const c=offb[i].querySelector('input');c.checked=true;c.dispatchEvent(new w.Event('change'))}
for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}const D=w.RealmDebug(),C=D.cells;
const cnt={};C.forEach(c=>{if(!c.sea&&!c.dungeon)cnt[c.owner]=(cnt[c.owner]||0)+1});console.log(JSON.stringify(cnt),errs);process.exit(0)})()
