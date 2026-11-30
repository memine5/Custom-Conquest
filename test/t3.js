const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;
setTimeout(()=>{const D=w.RealmDebug(),lib=w.RealmCards.get();
const ch=lib.decks.find(d=>d.kind==='chaos');console.log(JSON.stringify(ch));
console.log(lib.decks.map(d=>d.name+':'+(d.kind||'')+':'+lib.cards.filter(c=>c.deck===d.id).length+'/'+lib.cards.filter(c=>c.deck===d.id).reduce((a,c)=>a+c.amount,0)).join(' | '));
D.perform({a:'deck',deck:ch.id});const C=D.G.cards;console.log('chaos pile',C.pile[1].length,'unique',new Set(C.pile[1]).size);process.exit(0)},1200)
