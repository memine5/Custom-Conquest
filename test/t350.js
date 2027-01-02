// Request KY: the built-in decks always come from the game; an old saved library never hides a changed deck, own decks stay
const {JSDOM}=require('jsdom');
const h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const open=async(saved)=>{const {window:w}=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){if(saved)w.localStorage.setItem('realm-cards3',JSON.stringify(saved))}});await new Promise(r=>setTimeout(r,150));return w};
const names=(w,d)=>w.RealmCards.get().cards.filter(c=>c.deck===d).map(c=>c.name+c.amount).sort().join();
(async()=>{
const w0=await open(),fresh=JSON.parse(JSON.stringify(w0.RealmCards.get()));
// a copy from before Command, with every "added once" mark set, a changed card, an own deck, an own card in a built-in deck
const old=JSON.parse(JSON.stringify(fresh));
old.cards=old.cards.filter(c=>c.id!=='beast-command');
old.cards.push({id:'beast-bloodscent',deck:'beast',name:'Bloodscent',phase:'Move',text:'Old.',amount:2,cost:0,fx:'',tags:[]},{id:'mine-big-day',deck:'mine',name:'Big day',phase:'Any',text:'Mine.',amount:3,cost:0,fx:'',tags:[]},{id:'stone-my-rock',deck:'stone',name:'My rock',own:1,phase:'Any',text:'Mine too.',amount:1,cost:0,fx:'',tags:[]});
old.cards.find(c=>c.id==='spark-fireball').amount=9;
old.decks.push({id:'mine',name:'Mine',color:'#123456'});
Object.assign(old,{fixBeast:1,fixChord:1,fixEclipse:1,fixArcana:1,fixOath:1,fixPact:1,fixBet:1,fixMason:1});
const w=await open(old),L=w.RealmCards.get();
ok(names(w,'beast')===names(w0,'beast')&&/Command3/.test(names(w,'beast')),'Beast has Command and nothing old');
for(const d of fresh.decks)if(d.id!=='stone'&&names(w,d.id)!==names(w0,d.id))ok(false,d.id+' is not as in the game');
ok(names(w,'mine')==='Big day3'&&L.decks.some(d=>d.id==='mine'),'an own deck stays');
ok(names(w,'stone').includes('My rock1'),'an own card in a built-in deck stays');
ok(L.decks.findIndex(d=>d.id==='mine')<L.decks.findIndex(d=>d.kind),'own decks stand before Chaos and No deck');
// what is saved: only the own ones
w.RealmCards.set(L);const s=JSON.parse(w.localStorage.getItem('realm-cards3'));
ok(s.cards.length===2&&s.decks.length===1,'only own cards are saved '+s.cards.length);
const w2=await open(s);ok(names(w2,'mine')==='Big day3'&&names(w2,'beast')===names(w0,'beast'),'and come back');
// a loaded game
const old2=JSON.parse(JSON.stringify(old)),F=w0.RealmOwnDecks.fresh(old2);
ok(F.cards.some(c=>c.id==='beast-command')&&!F.cards.some(c=>c.id==='beast-bloodscent'),'a loaded game has the current decks');
// cleared and reset
const w3=await open({decks:[],cards:[],cleared:true});ok(!w3.RealmCards.get().cards.length,'a cleared library stays empty');
w3.document.getElementById('cd-reset').click();ok(names(w3,'beast')===names(w0,'beast')&&w3.RealmCards.get().cards.length===fresh.cards.length,'reset brings all cards back');
process.exit(fails?1:0)})();
