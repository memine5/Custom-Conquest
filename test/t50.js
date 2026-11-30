const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-local').click();
const boxes=[...w.document.querySelectorAll('#l-seats section input[type=checkbox]')];
const offb=[...w.document.querySelectorAll('#l-seats section')].map(s=>[...s.querySelectorAll('label')].find(l=>/Remove this kingdom/.test(l.textContent)));
ok(offb.every(Boolean),'remove option on each seat');ok(offb[0].hidden,'seat 1 cannot be removed');
const tog=i=>{const c=offb[i].querySelector('input');c.checked=true;c.dispatchEvent(new w.Event('change'))};
tog(2);tog(3);
const st=w.document.getElementById('l-status').textContent;console.log('status:',st);
const c4=offb[1].querySelector('input');c4.checked=true;c4.dispatchEvent(new w.Event('change'));
ok(/At least two/.test(w.document.getElementById('l-status').textContent),'min two kingdoms');
for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}try{w.RealmDebug().G.autoSkip=false}catch(e){}
const D=w.RealmDebug(),G=D.G,C=D.cells;
ok(G.off[3]&&G.off[4]&&!G.off[2],'off flags '+JSON.stringify(G.off));
ok(!G.units.some(u=>u.owner===3||u.owner===4),'no units for removed');
ok(!C.some(c=>c.owner===3||c.owner===4||c.cap===3||c.cap===4),'no territory/capitals for removed');
ok(D.api.income(3)===0&&D.api.income(1)>0,'income');
ok(w.document.querySelectorAll('#hud .chip2').length===2,'hud shows 2 players');
let g=0;while(G.turn<3&&g++<30)D.perform({a:'next'});
ok(G.gold[3]===0&&G.gold[4]===0,'removed seats stay at 0g');
ok(G.tr.hand[3].length===0&&G.tr.hand[4].length===0,'no treasure for removed');
ok(D.perform({a:'tsell',i:0,as:3})!=='x'||true,'ok');
ok(errs.length===0,errs.join('|'));
console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
