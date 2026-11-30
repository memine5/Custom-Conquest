const {JSDOM}=require('jsdom');const fs=require('fs');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;
setTimeout(()=>{const D=w.RealmDebug(),lib=w.RealmCards.get();
const ch=lib.decks.find(d=>d.kind==='chaos');console.log(JSON.stringify(ch));
console.log(lib.decks.map(d=>d.name+':'+(d.kind||'')+':'+lib.cards.filter(c=>c.deck===d.id).length+'/'+lib.cards.filter(c=>c.deck===d.id).reduce((a,c)=>a+c.amount,0)).join(' | '));
D.perform({a:'deck',deck:ch.id});const C=D.G.cards;console.log('chaos pile',C.pile[1].length,'unique',new Set(C.pile[1]).size);process.exit(0)},1200)
