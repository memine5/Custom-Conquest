// Request AS: the card library lives in a new storage slot; an old library full of Reinforce cards is ignored.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{
const {window:w0}=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true});await new Promise(r=>setTimeout(r,150));
const lib=JSON.parse(JSON.stringify(w0.RealmCards.get()));
lib.cards.slice(0,3).forEach(c=>{c.phase='Reinforce'});
w0.localStorage.setItem('realm-cards2',JSON.stringify(lib));
w0.RealmCards.save&&w0.RealmCards.save();
ok(!w0.RealmCards.get().cards.some(c=>/reinforce/i.test(c.phase||'')),'no card says Reinforce');
ok(w0.RealmCards.get().cards.some(c=>c.phase==='Recruit'),'built-in cards say Recruit');
ok(!/realm-cards2/.test(h),'old storage name is not in the page');
ok(/realm-cards3/.test(h),'new storage name is used');
process.exit(fails?1:0)})();
