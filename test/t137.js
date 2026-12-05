// Request AR: saved card libraries whose cards still say Reinforce are converted to Recruit on load.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const lib=JSON.parse(JSON.stringify(w.RealmCards.get()));delete lib.fix26;
const trap=lib.cards.filter(c=>c.deck==='nature'||/nature/.test(c.id)).slice(0,3);ok(trap.length>0,'found Nature cards');
trap.forEach((c,i)=>{c.phase=['Reinforce','reinforcement','Reinforce phase'][i]||'Reinforce'});
w.localStorage.setItem('realm-cards2',JSON.stringify(lib));
w.RealmPhaseFix.load();
const after=w.RealmCards.get();
const bad=after.cards.filter(c=>/reinforce/i.test(c.phase||''));ok(bad.length===0,'no card still says Reinforce');
ok(trap.every(t=>after.cards.find(c=>c.id===t.id).phase==='Recruit'),'those cards now say Recruit');
const saved=JSON.parse(w.localStorage.getItem('realm-cards2'));ok(!saved.cards.some(c=>/reinforce/i.test(c.phase||'')),'the converted library is saved');
const phases=new Set(after.cards.map(c=>c.phase||'Any'));ok([...phases].every(p=>['Draw','Move','Combat','Conquest','Recruit','Income','Any','Setup'].includes(p)),'every card has a valid phase: '+[...phases]);
// one time only: the library is marked, so later loads leave it alone
const l2=JSON.parse(w.localStorage.getItem('realm-cards2'));ok(l2.fix26===1,'the fixed library is marked');
l2.cards[0].phase='Reinforce';w.localStorage.setItem('realm-cards2',JSON.stringify(l2));w.RealmPhaseFix.load();
ok(w.RealmCards.get().cards[0].phase==='Reinforce','a later load does not touch it again (the fix is a one-time change)');
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
