const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));w.document.getElementById('m-local').click();
const set=(id,v)=>{const i=w.document.getElementById('la-'+id);i.value=v;i.dispatchEvent(new w.Event('change'))};
ok(w.document.getElementById('la-n').textContent==='2 units each','defaults to 2 fighters');set('fighter',0);
set('foot',3);set('fighter',1);set('warship',1);
ok(/5 units each/.test(w.document.getElementById('la-n').textContent),'summary counts');
const offb=[...w.document.querySelectorAll('#l-seats section')].map(s=>[...s.querySelectorAll('label')].find(l=>/Remove this kingdom/.test(l.textContent)));const c=offb[3].querySelector('input');c.checked=true;c.dispatchEvent(new w.Event('change'));
w.document.querySelectorAll('#lobby .rdy').forEach(function(b){if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();
const D=w.RealmDebug(),G=D.G,C=D.cells;
[1,2,3].forEach(k=>{const cap=C.findIndex(c=>c.cap===k);const at=u=>u.owner===k&&u.def;
ok(G.units.filter(u=>u.owner===k&&u.def==='foot'&&u.at===cap).length===3&&G.units.filter(u=>u.owner===k&&u.def==='fighter'&&u.at===cap).length===1,'kingdom '+k+' foot+fighter at capital');
const ws=G.units.filter(u=>u.owner===k&&u.def==='warship');ok(ws.length===1&&C[ws[0].at].sea&&C[cap].nb.includes(ws[0].at),'kingdom '+k+' warship beside capital')});
ok(!G.units.some(u=>u.owner===4),'removed kingdom gets nothing');ok(G.gold[1]===20,'gold unchanged');
ok(errs.length===0,errs.join('|'));console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
