const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,lib=w.RealmCards.get(),cells=D().cells;
const md=lib.decks.find(d=>/momentum/i.test(d.name));D().perform({a:'deck',deck:md.id});
const cap=G().units.find(u=>u.def==='castle'&&u.owner===1).at;
G().units.push({id:G().nid++,def:'foot',owner:1,at:cap,hp:1,left:0});G().ph=3;G().battles=[];
const hand=()=>{G().cards.hand[1]=['momentum-reposition'];};
hand();D().perform({a:'deck',deck:md.id});hand();w.document.getElementById('cd-draw').click();hand();
[...w.document.querySelectorAll('#cd-hand .crd button')].find(b=>b.textContent==='Play').click();
let fx=w.document.getElementById('cd-fx');ok(fx.querySelectorAll('select').length===0,'no dropdowns');
ok(w.document.querySelectorAll('.cell.fxok').length>=1,'group spaces glow');
cells[cap].g.dispatchEvent(new w.Event('click'));
const glow=[...w.document.querySelectorAll('.cell.fxok')].length;ok(glow>=1,'destinations glow '+glow);
const dest=[...cells.keys()].find(n=>cells[n].g.classList.contains('fxok'));
cells[dest].g.dispatchEvent(new w.Event('click'));
[...w.document.getElementById('cd-fx').querySelectorAll('button')].find(b=>b.textContent==='Confirm').click();
ok(G().units.some(u=>u.def==='foot'&&u.owner===1&&u.at===dest),'reposition via two map clicks');
}catch(e){console.log('EXC',e.stack);fails++}
console.log('fails',fails);process.exit(0)},1500)
