const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,lib=w.RealmCards.get(),cells=D().cells;
const nd=lib.decks.find(d=>/nature/i.test(d.name));D().perform({a:'deck',deck:nd.id});
G().ph=5;G().cards.th=[[],['nature-brambles'],[],[],[]];G().cards.hand[1]=['nature-ambush'];D().perform({a:'deck',deck:nd.id});G().cards.th[1]=['nature-brambles'];G().cards.hand[1]=['nature-ambush'];w.document.getElementById('cd-draw').click();G().cards.hand[1]=['nature-ambush'];
const btns=[...w.document.querySelectorAll('#cd-hand .crd')];console.log('cards shown',btns.length);
ok(btns.some(c=>/Trap · not in hand/.test(c.textContent)),'trap hand section shown');
const trapCard=btns.find(c=>/Trap · not in hand/.test(c.textContent));[...trapCard.querySelectorAll('button')].find(b=>b.textContent==='Play').click();
ok(w.document.querySelectorAll('.cell.fxok').length>0,'valid trap spaces glow');
const n=[...cells.keys()].find(i=>cells[i].g.classList.contains('fxok'));cells[n].g.dispatchEvent(new w.Event('click'));
[...w.document.getElementById('cd-fx').querySelectorAll('button')].find(b=>b.textContent==='Confirm').click();
ok(G().traps&&G().traps.length===1&&G().cards.th[1].length===0,'trap placed from trap hand');
ok(w.document.querySelectorAll('#over,g text').length>0,'rendered');
}catch(e){console.log('EXC',e.stack);fails++}
console.log('fails',fails);process.exit(0)},1500)
