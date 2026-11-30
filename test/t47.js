const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-local').click();for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}
const D=w.RealmDebug(),G=D.G;D.perform({a:'next'});
G.cards.hand[1]=['greed-treasure-broker'];G.ph=6;G.tr.hand[1]=[];G.tr.hand[2]=[{k:'inc5'},{k:'sn8'}];G.gold[1]=20;
ok(w.RealmCards.get().cards.find(c=>c.id==='greed-treasure-broker').text.startsWith('Pay 5g'),'text');
ok(D.perform({a:'playfx',i:0,p:{tcard:'1:0'},as:1})!=='','cannot steal own');
const r=D.perform({a:'playfx',i:0,p:{tcard:'2:1'},as:1});ok(r==='','steal ok '+r);
ok(G.gold[1]===15&&G.tr.hand[1][0].k==='sn8'&&G.tr.hand[2].length===1,'5g paid, card moved');
console.log(errs.join('|'));console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
