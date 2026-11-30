const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,P=it=>D().perform(it),lib=w.RealmCards.get();
const bl=lib.decks.find(d=>/blood/i.test(d.name)),seat=1;
// as host, acting seat: ensure acting=1
P({a:'deck',deck:bl.id});
const at=G().units.find(u=>u.def==='castle'&&u.owner===seat).at;
const add=(def,a)=>{const u={id:G().nid++,def,owner:seat,at:a,hp:1,left:0};G().units.push(u);return u};
for(let i=0;i<6;i++)add('foot',at);
const ids=lib.cards.filter(c=>c.deck===bl.id).map(c=>c.id);
G().ph=1;G().cards.hand[seat]=[ids.find(i=>/draconic/.test(i)),ids.find(i=>/fresh/.test(i))];
w.document.getElementById('nextph').click();w.document.getElementById('nextph').click?0:0;
G().ph=1;G().cards.hand[seat]=[ids.find(i=>/draconic/.test(i)),ids.find(i=>/fresh/.test(i))];
w.RealmDebug().G.cards.hand[seat]=G().cards.hand[seat];
// UI: render hand
const btn=[...w.document.querySelectorAll('#cd-hand .crd button')].filter(b=>b.textContent==='Play');
console.log('play buttons',btn.length,'acting?');
// direct flow
P({a:'playfx',i:0,p:{at}});
const dr=G().units.find(u=>u.def==='dragon');ok(!!dr,'dragon exists');
G().ph=6;const t=G().turn;w.document.getElementById('nextph').click();
ok(G().turn===t+1,'turn advanced '+G().turn);
ok(G().units.some(u=>u.def==='dragon'),'dragon still there after one turn (lasts 2 turns)');G().ph=6;w.document.getElementById('nextph').click();ok(!G().units.some(u=>u.def==='dragon'),'dragon reverted after its second turn');
// fresh meat
G().cards.hand[seat]=[ids.find(i=>/fresh/.test(i))];G().ph=2;P({a:'playfx',i:0,p:{}});
const caps=G().units.filter(u=>u.def==='castle'&&u.owner===seat).length,f0=G().units.filter(u=>u.def==='foot'&&u.owner===seat).length;
for(let r=0;r<4;r++){G().ph=6;w.document.getElementById('nextph').click();w.document.getElementById('nextph').click();}
console.log('turn',G().turn,'fresh left',G().fx.fresh[seat],'foot delta',G().units.filter(u=>u.def==='foot'&&u.owner===seat).length-f0);
// UI wizard
G().cards.hand[seat]=[ids.find(i=>/offering/.test(i))];G().ph=1;D().perform({a:'draw'});

G().ph=1;G().cards.hand[seat]=[ids.find(i=>/transmutation/.test(i)&&!/monstrous|vaporous|draconic/.test(i))];G().ph=5;w.document.getElementById('nextph').click?0:0;
G().ph=5;D().perform({a:'discard',i:0});G().cards.hand[seat]=[ids.find(i=>/transmutation/.test(i)&&!/monstrous|vaporous|draconic/.test(i))];G().ph=5;
w.document.querySelector('#cd-draw').disabled=false;
// force render via a harmless intent
D().perform({a:'draw'});
let pb=[...w.document.querySelectorAll('#cd-hand .crd button')].find(b=>b.textContent==='Play');
for(let i=0;i<6;i++)add('foot',at);
pb.click();
const fx=w.document.getElementById('cd-fx');console.log('wizard text:',fx.textContent.slice(0,200));
const g0=G().units.filter(u=>u.def==='foot'&&u.owner===seat).length;
const cg=D().cells[at].g;cg.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const mi=[...fx.querySelectorAll('input[type=number]')];ok(mi.length>=3,'mix inputs shown '+mi.length);
const lab=n=>mi.find(i=>i.getAttribute('aria-label')==='How many '+n);
lab('Fighter').value=1;lab('Fighter').dispatchEvent(new w.Event('input'));lab('Wizard').value=2;lab('Wizard').dispatchEvent(new w.Event('input'));
ok(/Total cost 9/.test(fx.textContent),'summary total cost 9: '+fx.textContent.slice(-80));
lab('Wizard').value=0;lab('Wizard').dispatchEvent(new w.Event('input'));lab('Wizard').value=0;
const fx2=w.document.getElementById('cd-fx');
[...fx2.querySelectorAll('button')].find(b=>b.textContent==='Confirm').click();
ok(G().units.filter(u=>u.def==='foot'&&u.owner===seat).length===g0-3,'UI transmute used 3 foot');
ok(w.document.getElementById('cd-fx').children.length===0,'wizard closed');
}catch(e){console.log('EXC',e.stack);fails++}
console.log('fails',fails);process.exit(0)},1500);
