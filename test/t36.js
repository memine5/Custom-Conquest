const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const dom=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true});
const w=dom.window;let fails=0;
function ok(c,m){if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)}
setTimeout(()=>{
try{
const R=w.RealmDebug();const G=()=>w.RealmDebug().G;const lib=w.RealmCards.get();
const ss=lib.cards.filter(c=>c.name==='Summon Storm');ok(ss.length===1&&ss[0].amount===1,'summon storm x1');
const nat=lib.decks.filter(d=>/nature/i.test(d.name))[0];console.log('nature total',lib.cards.filter(c=>c.deck===nat.id).reduce((a,c)=>a+c.amount,0));
const bl=lib.decks.filter(d=>/blood/i.test(d.name))[0];
const ids=lib.cards.filter(c=>c.deck===bl.id).map(c=>c.id);console.log(ids.join(','));
const P=(it)=>w.RealmDebug().perform(it);
let g=G();
ok(P({a:'deck',deck:bl.id})==='','choose blood');
const ck=(n)=>lib.cards.filter(c=>c.deck===bl.id&&c.id.endsWith(n))[0].id;
// give seat1 hand
function setHand(ids){G().cards.hand[0+1]=ids.slice();}
const seat=1;const cap=G().units.filter(u=>u.def==='castle'&&u.owner===seat)[0];const at=cap.at;
function foot(n){for(let i=0;i<n;i++)w.RealmDebug().api.addUnit?0:0}
const add=(def,a,o)=>{const u={id:G().nid++,def,owner:o||seat,at:a,hp:1,left:0};G().units.push(u);return u};
const cnt=(def,a,o)=>G().units.filter(u=>!u.dead&&u.owner===(o||seat)&&u.at===a&&u.def===def).length;
// advance to Draw phase then tests via phase manipulation
G().ph=1;
for(let i=0;i<12;i++)add('foot',at);
const base=cnt('foot',at);
// Offering (Draw)
G().cards.hand[seat]=[ids.find(i=>/offering/.test(i))];
G().cards.pile[seat]=lib.cards.filter(c=>c.deck===bl.id).map(c=>c.id);
let e=P({a:'playfx',i:0,p:{at}});ok(e==='','offering ok '+e);ok(cnt('foot',at)===base-1,'offering sacrificed');ok(G().cards.hand[seat].length===2,'drew 2 '+G().cards.hand[seat].length);
// Fresh meat
G().cards.hand[seat]=[ids.find(i=>/fresh-meat/.test(i))];e=P({a:'playfx',i:0,p:{}});ok(e===''&&G().fx.fresh[seat]===3,'fresh meat');
const b0=cnt('foot',at);w.RealmDebug().api.drawPhase&&0;
// transforms (any phase)
G().cards.hand[seat]=[ids.find(i=>/arcane/.test(i))];e=P({a:'playfx',i:0,p:{at}});ok(e===''&&cnt('wizard',at)===1,'wizard '+e);
G().cards.hand[seat]=[ids.find(i=>/martial/.test(i))];e=P({a:'playfx',i:0,p:{at}});ok(e===''&&cnt('fighter',at)===1,'fighter '+e);
G().cards.hand[seat]=[ids.find(i=>/monstrous/.test(i))];e=P({a:'playfx',i:0,p:{at}});ok(e===''&&cnt('monster',at)===1,'monster');
G().cards.hand[seat]=[ids.find(i=>/draconic/.test(i))];e=P({a:'playfx',i:0,p:{at}});ok(e===''&&cnt('dragon',at)===1,'dragon');
// Reinforce phase: dissolve / transmutation
G().ph=5;
const mon=G().units.find(u=>u.def==='monster'&&u.owner===seat);const f1=cnt('foot',at);
G().cards.hand[seat]=[ids.find(i=>/dissolve/.test(i))];e=P({a:'playfx',i:0,p:{uid:mon.id}});ok(e==='','dissolve '+e);ok(cnt('foot',at)===f1+5,'dissolve +5 foot (monster cost 5)');
const f2=cnt('foot',at);G().cards.hand[seat]=[ids.find(i=>/transmutation/.test(i)&&!/monstrous|vaporous|draconic/.test(i))];

{const hid=()=>ids.find(i=>/transmutation/.test(i)&&!/monstrous|vaporous|draconic/.test(i));const dc=n=>w.RealmDebug().def?w.RealmDebug().def(n).cost:null;
const rs=w.RealmDebug().roster?w.RealmDebug().roster():null;const wz=rs?rs.find(u=>u.id==='wizard').cost:3,fg=rs?rs.find(u=>u.id==='fighter').cost:3;console.log('costs',wz,fg,!!rs);
const fb=cnt('foot',at),gold0=G().gold[seat];G().cards.hand[seat]=[hid()];
e=P({a:'playfx',i:0,p:{at,mix:{fighter:1,wizard:1,foot:0}}});ok(e==='','mix transmute '+e);
ok(cnt('foot',at)===fb-(fg+wz)&&cnt('wizard',at)>=1&&G().gold[seat]===gold0,'mix cost '+(fg+wz)+' foot, no gold');
G().cards.hand[seat]=[hid()];e=P({a:'playfx',i:0,p:{at,mix:{fighter:99}}});ok(e!=='','mix too many rejected: '+e);
G().cards.hand[seat]=[hid()];e=P({a:'playfx',i:0,p:{at,mix:{castle:1}}});ok(e!=='','mix castle rejected');
G().cards.hand[seat]=[hid()];e=P({a:'playfx',i:0,p:{at,mix:{}}});ok(e!=='','empty mix rejected: '+e);
}
const f3=cnt('foot',at),fi3=cnt('fighter',at);G().cards.hand[seat]=[ids.find(i=>/transmutation/.test(i)&&!/monstrous|vaporous|draconic/.test(i))];e=P({a:'playfx',i:0,p:{at,type:'fighter',n:2}});ok(e==='','transmute '+e);ok(cnt('foot',at)===f3-6&&cnt('fighter',at)===fi3+2,'transmute exact cost 6 foot->2 fighters');
G().cards.hand[seat]=[ids.find(i=>/transmutation/.test(i)&&!/monstrous|vaporous|draconic/.test(i))];
e=P({a:'playfx',i:0,p:{at,type:'dragon',n:99}});ok(e!=='','transmute too many rejected: '+e);
// wrong phase
G().cards.hand[seat]=[ids.find(i=>/blood-money/.test(i))];e=P({a:'playfx',i:0,p:{uid:mon.id}});ok(e!=='','money wrong phase rejected');
G().ph=6;const gold=G().gold[seat];const fi=G().units.find(u=>u.def==='fighter'&&u.owner===seat);
e=P({a:'playfx',i:0,p:{uid:fi.id}});ok(e===''&&G().gold[seat]===gold+6,'blood money 2x cost '+e+' '+(G().gold[seat]-gold));
// Blood Gate
G().ph=2;const caps=G().units.filter(u=>u.def==='castle'&&u.owner===seat);
const far=add('foot',at);
// make second castle
const c2=add('castle',cells2());function cells2(){const R=w.RealmDebug();return R.cells.findIndex((c,n)=>!c.sea&&c.owner===seat&&n!==at)}
G().cards.hand[seat]=[ids.find(i=>/blood-gate/.test(i))];const wz=G().units.find(u=>u.def==='wizard'&&u.owner===seat);
e=P({a:'playfx',i:0,p:{at,to:c2.at}});ok(e===''&&wz.at===c2.at,'gate teleports '+e);

// battle cards
G().ph=3;G().units=G().units.filter(u=>u.owner!==2||u.def==='castle');
const en=[];for(let i=0;i<6;i++)en.push(add('foot',at,2));
const mk=()=>{const b={at,att:{[seat]:1},round:0,log:[],done:false,sides:[]};b.sides=w.RealmDebug().api.sidesOf(b);G().battles=[b];return b};
let b=mk();for(let i=0;i<8;i++)add("foot",at);
G().cards.hand[seat]=[ids.find(i=>/boiling/.test(i))];e=P({a:'playfx',i:0,p:{bat:at}});ok(e===''&&b.mods.length===1&&b.mods[0].v===1&&b.mods[0].o===seat,'boiling '+e);
G().cards.hand[seat]=[ids.find(i=>/blinding/.test(i))];e=P({a:'playfx',i:0,p:{bat:at}});ok(e===''&&b.mods.some(m=>m.o===2&&m.v===-1),'blinding '+e);
const eb=cnt('foot',at,2);G().cards.hand[seat]=[ids.find(i=>/pact/.test(i))];e=P({a:'playfx',i:0,p:{bat:at,n:4}});ok(e==='','pact '+e);ok(cnt('foot',at,2)===eb-4,'pact 4 hits killed 4 foot: '+(eb-cnt('foot',at,2)));
G().cards.hand[seat]=[ids.find(i=>/pact/.test(i))];e=P({a:'playfx',i:0,p:{bat:at+1000,n:2}});ok(e!=='','pact no battle rejected');
w.RealmDebug().api.fightRound(b);ok(b.mods.length===0,'mods cleared after round');
// revert + fresh meat via real phase flow
G().ph=0;
console.log('done');

// vaporous reverting
G().ph=2;G().cards.hand[seat]=[ids.find(i=>/vaporous/.test(i))];e=P({a:'playfx',i:0,p:{at:c2.at}});
// no foot at c2? add
console.log('vapor',e);
// revert test
const dr=G().units.find(u=>u.def==='dragon'&&u.owner===seat);ok(!!dr&&dr.rv,'dragon has revert');
G().ph=6;w.RealmDebug().api.nextPhase&&0;
console.log(Object.keys(w.RealmDebug().api).join(','));
console.log("COSTS",JSON.stringify(w.RealmRoster().map(d=>[d.id,d.cost,d.hp])));
}catch(e){console.log('EXC',e.stack);fails++}
console.log('fails',fails);process.exit(0)},1500);
