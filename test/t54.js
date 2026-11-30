const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.document.getElementById('m-local').click();for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}
const D=w.RealmDebug(),G=D.G,C=D.cells;G.autoSkip=false;G.ph=5;
const own=C.findIndex(c=>c.owner===1&&!c.sea&&!c.dungeon&&!G.units.some(u=>u.at===C.indexOf(c)&&u.owner!==1));
const adj=C.findIndex((c,n)=>!c.sea&&!c.dungeon&&c.owner!==1&&c.nb.some(w=>C[w].owner===1)&&!G.units.some(u=>u.at===n));
const far=C.findIndex((c,n)=>!c.sea&&!c.dungeon&&c.owner!==1&&!c.nb.some(w=>C[w].owner===1)&&!G.units.some(u=>u.at===n));
const play=at=>{G.cards.th=G.cards.th||[[],[],[],[],[]];G.cards.th[1]=['nature-sinkhole'];G.traps=[];return D.perform({a:'playfx',i:0,p:{tat:at},src:'th',as:1})};
ok(play(far)!=='','far space rejected');const r1=play(own);ok(r1==='','own space ok '+r1);if(adj>=0){const r2=play(adj);ok(r2==='','adjacent space ok '+r2+' adj='+adj+' own='+C[adj].owner)}else console.log('no adjacent neutral land on this map');
console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
