const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,lib=w.RealmCards.get(),cells=D().cells;
const bd=lib.decks.find(d=>/blood/i.test(d.name));D().perform({a:'deck',deck:bd.id});
const cap=G().units.find(u=>u.def==='castle'&&u.owner===1).at;
for(let i=0;i<4;i++)G().units.push({id:G().nid++,def:'foot',owner:1,at:cap,hp:1,left:0});
G().ph=1;G().cards.hand[1]=['blood-offering'];D().perform({a:'draw'});G().cards.hand[1]=['blood-offering'];
// force a render
D().perform({a:'deck',deck:bd.id});G().cards.hand[1]=['blood-offering'];w.document.getElementById('cd-draw').click();G().cards.hand[1]=['blood-offering'];
// re-render by discarding nothing: call perform draw
let pb=[...w.document.querySelectorAll('#cd-hand .crd button')].find(b=>b.textContent==='Play');
pb.click();
const f=w.document.getElementById('cd-fx');console.log('wizard:',f.textContent.slice(0,150));
ok(f.querySelectorAll('select').length===0,'no dropdown');
const hl=[...w.document.querySelectorAll('.cell.fxok')].length;ok(hl>=1,'valid spaces highlighted '+hl);
const other=cells.findIndex((c,i)=>i!==cap&&!c.sea);
cells[other].g.dispatchEvent(new w.Event('click'));
ok(/glowing/.test(w.document.getElementById('cd-fx').textContent),'invalid space rejected');
const h0=G().units.filter(u=>u.def==='foot'&&u.owner===1&&u.at===cap).length;
// confirm before pick
let cf=[...w.document.getElementById('cd-fx').querySelectorAll('button')].find(b=>b.textContent==='Confirm');cf.click();
ok(G().units.filter(u=>u.def==='foot'&&u.at===cap).length===h0,'confirm without pick does nothing');
cells[cap].g.dispatchEvent(new w.Event('click'));
ok(/Picking|Change/.test(w.document.getElementById('cd-fx').textContent)&&G().cards.hand[1].length===1,'picked');
cf=[...w.document.getElementById('cd-fx').querySelectorAll('button')].find(b=>b.textContent==='Confirm');cf.click();
ok(G().units.filter(u=>u.def==='foot'&&u.owner===1&&u.at===cap).length===h0-1,'offering applied via map click');
ok([...w.document.querySelectorAll('.cell.fxok')].length===0,'highlights cleared');
}catch(e){console.log('EXC',e.stack);fails++}
console.log('fails',fails);process.exit(0)},1500)
