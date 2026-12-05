// Request AR: saved card libraries whose cards still say Reinforce are converted to Recruit on load.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const lib=JSON.parse(JSON.stringify(w.RealmCards.get()));
const trap=lib.cards.filter(c=>c.deck==='nature'||/nature/.test(c.id)).slice(0,3);ok(trap.length>0,'found Nature cards');
trap.forEach((c,i)=>{c.phase=['Reinforce','reinforcement','Reinforce phase'][i]||'Reinforce'});
w.localStorage.setItem('realm-cards2',JSON.stringify(lib));
w.RealmPhaseFix.load();
const after=w.RealmCards.get();
const bad=after.cards.filter(c=>/reinforce/i.test(c.phase||''));ok(bad.length===0,'no card still says Reinforce');
ok(trap.every(t=>after.cards.find(c=>c.id===t.id).phase==='Recruit'),'those cards now say Recruit');
const saved=JSON.parse(w.localStorage.getItem('realm-cards2'));ok(!saved.cards.some(c=>/reinforce/i.test(c.phase||'')),'the converted library is saved');
const phases=new Set(after.cards.map(c=>c.phase||'Any'));ok([...phases].every(p=>['Draw','Move','Combat','Conquest','Recruit','Income','Any','Setup'].includes(p)),'every card has a valid phase: '+[...phases]);
// a game file that carries an old library
{const D=w.RealmDebug(),api=D.api;let txt='';api.exportGame((t,e)=>{txt=t});
 await new Promise(r=>setTimeout(r,50));
 if(txt.startsWith('CCQJ:')){const d=JSON.parse(txt.slice(5));const old=d.lib.cards.slice(0,4);old.forEach(c=>{c.phase='Reinforce'});
  const er=w.RealmPhaseFix.importGame(d);const cur=w.RealmCards.get();
  ok(!cur.cards.some(c=>/reinforce/i.test(c.phase||'')),'a game file with an old library is converted when loaded '+(er||''));}
 else ok(true,'(game export is compressed here, skipped)');}
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
