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
const other=cells.findIndex((c,i)=>c.owner===1&&!c.sea&&i!==cap&&!c.dungeon);
const add=(def,a)=>{const u={id:G().nid++,def,owner:1,at:a,hp:1,left:0};G().units.push(u);return u};
const m=add('monster',other),f2=add('fighter',other),f3=add('fighter',cap);
G().ph=5;G().cards.hand[1]=['blood-dissolve'];D().perform({a:'deck',deck:bd.id});G().cards.hand[1]=['blood-dissolve'];w.document.getElementById('cd-draw').click();G().cards.hand[1]=['blood-dissolve'];
const pb=[...w.document.querySelectorAll('#cd-hand .crd button')].find(b=>b.textContent==='Play');pb.click();
let fx=w.document.getElementById('cd-fx');console.log(fx.textContent.slice(0,200));
ok(fx.querySelectorAll('select').length===0&&/click a space first/.test(fx.textContent),'space first, no unit dropdown yet');
ok(document=w.document,'');
const hl=[...w.document.querySelectorAll('.cell.fxok')].length;ok(hl===2,'two spaces have eligible units '+hl);
cells[other].g.dispatchEvent(new w.Event('click'));
fx=w.document.getElementById('cd-fx');const sel=fx.querySelector('select');ok(sel&&sel.options.length===2,'dropdown lists the 2 eligible units there '+(sel&&sel.options.length));
sel.value=String(m.id);sel.dispatchEvent(new w.Event('change'));
const f0=G().units.filter(u=>u.def==='foot'&&u.at===other&&u.owner===1).length;
[...w.document.getElementById('cd-fx').querySelectorAll('button')].find(b=>b.textContent==='Confirm').click();
ok(!G().units.some(u=>u.id===m.id)&&G().units.filter(u=>u.def==='foot'&&u.at===other&&u.owner===1).length===f0+5,'dissolve applied (monster -> 5 foot)');
}catch(e){console.log('EXC',e.stack);fails++}
console.log('fails',fails);process.exit(0)},1500)
