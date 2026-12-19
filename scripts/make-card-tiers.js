// Builds docs/card-tiers.html (the "Card animation tier" artifact) from the card library of the assembled game.
const fs=require('fs'),path=require('path');const {JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..');
const h=require(path.join(root,'test/lib')).html();
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,virtualConsole:new (require('jsdom').VirtualConsole)()}).window;
setTimeout(()=>{
 const L=w.RealmSpark.LIB;
 const order=['pact','oath','arcana','eclipse','chord','beast','spark','sleet','smoke','stone','nature','momentum','fate','undead','stars','forge','illusion','blood','greed','chaos','none'];
 const decks=L.decks.filter(d=>L.cards.some(c=>c.deck===d.id)).sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id)).map(d=>({id:d.id,name:d.name}));
 const cards=L.cards.map(c=>({id:c.id,deck:c.deck,name:c.name,phase:c.phase,text:c.text}));
 let t=fs.readFileSync(path.join(__dirname,'card-tiers.tpl.html'),'utf8');
 t=t.replace('/*CARDS*/[]',()=>JSON.stringify(cards).replace(/</g,'\\u003c')).replace('/*DECKS*/[]',()=>JSON.stringify(decks));
 fs.writeFileSync(path.join(root,'docs/card-tiers.html'),t);
 console.log('docs/card-tiers.html',cards.length,'cards',decks.length,'decks');process.exit(0)},400);
