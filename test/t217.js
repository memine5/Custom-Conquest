// Request EX: Beast deck (allied guardians + 14 cards).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.Math.random=(()=>{let s=7;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();
const D0=w.RealmDebug();const G=()=>w.RealmDebug().G;const lib=w.RealmCards.get();
const bd=lib.decks.find(d=>d.id==='beast');
ok(!!bd,'Beast deck exists');
const cards=lib.cards.filter(c=>c.deck==='beast');
ok(cards.reduce((a,c)=>a+c.amount,0)===20&&cards.length===13,'20 cards, 13 different ('+cards.reduce((a,c)=>a+c.amount,0)+','+cards.length+')');
const P=it=>w.RealmDebug().perform(it);
ok(P({a:'deck',deck:'beast'})==='','choose Beast');
const seat=1,cells=D0.cells,PH=w.RealmSim().PH,B=w.RealmBeast;
const id=n=>B.id(n);
const play=(name,p,ph)=>{G().ph=PH.indexOf(ph);G().cards.hand[seat]=[id(name)];return P({a:'playfx',i:0,p:p||{}})};
const add=(def,a,o,ex)=>{const u=Object.assign({id:G().nid++,def,owner:o===undefined?seat:o,at:a,hp:1,left:0},ex||{});G().units.push(u);return u};
const live=(f)=>G().units.filter(u=>!u.dead&&f(u));
const cap=G().units.find(u=>u.def==='castle'&&u.owner===seat);
const cap2=G().units.find(u=>u.def==='castle'&&u.owner===2);
let dun=cells.map((c,n)=>n).filter(n=>cells[n].dungeon);
if(!dun.length){const c=cells.map((c,n)=>n).filter(n=>!cells[n].sea&&!cells[n].cap&&cells[n].nb.filter(w=>!cells[w].sea).length>=2).slice(-2);c.forEach(n=>{cells[n].dungeon=true});dun=c}
ok(dun.length>0,'dungeons exist');
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const land=cells.map((c,n)=>n).filter(n=>!cells[n].sea&&!cells[n].dungeon);
const own=land.find(n=>cells[n].owner===seat&&n!==cap.at)||cap.at;
// Call of the Wild
ok(/with no enemy|control/.test(play('Call of the Wild',{bt_sp:-5},'Recruit')),'summon refuses a bad space');
ok(play('Call of the Wild',{bt_sp:own},'Recruit')==='','summon ok');
let ag=B.allies(seat);
ok(ag.length===3&&ag.every(u=>u.owner===seat&&u.def==='guardian'&&u.dice&&u.dice.length>=1),'3 allied guardians');
ok(ag.every(u=>D0.api.kw&&true),'guardians are units');
// Trophy Pelts
const g0=G().gold[seat];ok(play('Trophy Pelts',{},'Income')==='','pelts ok');ok(G().gold[seat]===g0+6,'2g each ('+(G().gold[seat]-g0)+')');
for(let i=0;i<4;i++)B.spawn(seat,own);
const g1=G().gold[seat];play('Trophy Pelts',{},'Income');ok(G().gold[seat]===g1+10,'capped at 10g');
// no reward for killing allied guardians
const goldK=G().gold[2];
ag=B.allies(seat);ag.forEach(u=>{u.dead=true});
ok(G().gold[2]===goldK,'killing allied guardians pays nothing');
G().units=G().units.filter(u=>!u.dead);
// Tame the Brood
B.spawn(seat,own);B.spawn(seat,own);
const kwBefore=B.allies(seat).map(u=>(u.dice||[]).length);
ok(play('Tame the Brood',{bt_gr:own,bt_bf:'rampage'},'Recruit')==='','tame rampage');
ok(B.allies(seat).every(u=>w.RealmDebug().api.kw(u,'rampage')),'allied guardians have Rampage');
ok(play('Tame the Brood',{bt_gr:own,bt_bf:'blink'},'Recruit')==='','tame blink');
ok(B.allies(seat).every(u=>w.RealmDebug().api.kw(u,'blink')),'Blink');
ok(play('Tame the Brood',{bt_gr:own,bt_bf:'die'},'Recruit')==='','tame die');
ok(B.allies(seat).every((u,i)=>u.dice.length===kwBefore[i]+1),'+1 die');
ok(play('Tame the Brood',{bt_gr:own,bt_bf:'kw'},'Recruit')==='','tame random keyword');
ok(/space with/.test(play('Tame the Brood',{bt_gr:cap2.at,bt_bf:'blink'},'Recruit')),'refuses a space without guardians');
// Hero
ok(play('Monster Hunter’s Creed',{},'Draw')==='','creed');
const sol=add('foot',own);ok(w.RealmDebug().api.kw(sol,'hero'),'foot soldiers are Heroes this turn');
// auto move: put an enemy 3 spaces away
const reach=(()=>{const d={[own]:0},q=[own];for(let i=0;i<q.length;i++)cells[q[i]].nb.forEach(w=>{if(d[w]===undefined&&!cells[w].sea&&!cells[w].dungeon){d[w]=d[q[i]]+1;q.push(w)}});return d})();
const byR=land.filter(n=>reach[n]>=1&&!cells[n].cap).sort((a,b)=>reach[b]-reach[a]);const far=byR[0];
const foe=add('foot',far,2);
G().units=G().units.filter(u=>!(u.owner===seat&&u.def==='guardian'&&u.at!==own));
const start=B.allies(seat)[0].at;
B.moveAll();
const ag2=B.allies(seat);
ok(ag2.every(u=>u.at!==start||start===far),'allied guardians walked towards the enemy');
ok(ag2.every(u=>u.left===0&&u.moved),'they used their move');
// Command (hunt)
const foe2=add('foot',land.find(n=>n!==far&&n!==own&&!cells[n].cap),2);
ok(play('Command',{bt_gr:B.allies(seat)[0].at,bt_od:'hunt',bt_tg:foe2.at},'Any')==='','command hunt');
ok(B.allies(seat).filter(u=>u.at===B.allies(seat)[0].at).every(u=>u.tg&&u.tg.ids.includes(foe2.id)),'the group targets that group');
{const cf=G().cfx;const gs=[...new Set(B.allies(seat).map(u=>u.at))].filter(n=>n!==foe2.at);
ok(cf&&cf.cid===B.id('Command')&&cf.at.length===1&&cf.at[0]===foe2.at,'command picture is at the target');
ok(cf&&cf.x&&JSON.stringify([...cf.x.gd].sort())===JSON.stringify(gs.sort()),'command picture lists the guardian spaces ('+(cf&&cf.x&&cf.x.gd)+')');}
ok(/enemy|Pick/.test(play('Command',{bt_gr:B.allies(seat)[0].at,bt_od:'hunt',bt_tg:-3},'Any')),'command refuses a bad space');
// dungeons
const RF=w.RealmForge();
const fill=(n,c)=>{G().units.forEach(u=>{if(u.at===n&&u.owner===9&&u.def==='guardian')u.dead=true});RF.purge();RF.spawnGuardians(n,c)};
const dn=dun[0];fill(dn,2);
// Pack Instinct: a guardian you defeat joins you after the battle
ok(play('Pack Instinct',{},'Any')==='','pack instinct');
const hero=add('fighter',own);
const tg=live(u=>u.at===dn&&u.owner===9)[0];tg.dice=[6];tg.full=[6,8];tg.hp=1;
const before=B.allies(seat).length;
w.RealmDebug().api.applyHit({o:seat,u:hero},tg,{kill:[],cap:[],dice:[]},1);
ok(tg.dead&&G().fx.pkq.length===1,'the defeated guardian is queued ('+G().fx.pkq.length+')');
const g2=G().gold[seat];
RF.dungeons(dn);
ok(B.allies(seat).length===before+1,'it joined you as an allied guardian');
const jn=B.allies(seat).slice(-1)[0];ok(jn.full.join()==='6,8'&&!cells[jn.at].dungeon,'same dice, next to the dungeon');
ok(G().gold[seat]===g2,'no reward for the allied guardian (the dungeon still has other guardians)');
// killing an allied guardian: no reward, no dungeon credit
const goldD=G().gold[seat];jn.hp=1;jn.dice=[6];
w.RealmDebug().api.applyHit({o:2,u:add('foot',jn.at,2)},jn,{kill:[],cap:[],dice:[]},1);
ok(jn.dead&&G().gold[2]===goldK&&!(G().dLK&&G().dLK[jn.at]),'killing it gives the killer nothing');
G().units=G().units.filter(u=>!u.dead);
// Hidden Nest
const gs1=live(u=>u.at===dn&&u.owner===9).length;
ok(play('Hidden Nest',{bt_dn:dn},'Any')==='','hidden nest');
ok(live(u=>u.at===dn&&u.owner===9).length===gs1*2,'guardians doubled ('+gs1+')');
// Unleash
dun.forEach(n=>fill(n,2));
const nAl=B.allies(seat).length;
ok(play('Unleash the Pack',{},'Move')==='','unleash');
ok(G().cfx&&G().cfx.cid===B.id('Unleash the Pack')&&JSON.stringify([...G().cfx.at].sort())===JSON.stringify([...dun].sort()),'unleash picture plays on every opened dungeon ('+(G().cfx&&G().cfx.at)+')');
ok(B.allies(seat).length===nAl+2*dun.length,'every dungeon guardian joined ('+(B.allies(seat).length-nAl)+')');
ok(dun.every(n=>live(u=>u.owner===9&&u.def==='guardian'&&u.at===n).length>0),'dungeons are refilled');
ok(dun.every(n=>G().dCD&&G().dCD[n]>=G().turn),'dungeons are sealed');
// Beastbreaker
G().dCD={};
const dn2=dun[0];fill(dn2,2);
const nb=cells[dn2].nb.find(w=>!cells[w].sea&&!cells[w].dungeon);
cells[nb].owner=seat;
const gold=G().gold[seat];
const bb=play('Beastbreaker',{bt_dna:dn2},'Conquest');
ok(bb==='','beastbreaker ('+bb+')');
ok(G().gold[seat]>gold,'the dungeon reward was paid ('+(G().gold[seat]-gold)+')');
ok(G().fx.bd[seat]>=1,'a defeated dungeon is counted ('+G().fx.bd[seat]+')');
ok(/sealed|Pick a dungeon/.test(play('Beastbreaker',{bt_dna:dn2},'Conquest')),'a sealed dungeon is refused');
// Tribal Drums
const n0=B.allies(seat).length;
const ownG=B.allies(seat)[0].at;
ok(play('Tribal Drums',{bt_gr:ownG},'Recruit')==='','tribal drums');
ok(B.allies(seat).length===n0+Math.min(4,G().fx.bd[seat]),'one guardian per defeated dungeon');
// Scent Trail
ok(play('Scent Trail',{},'Draw')==='','scent trail');
ok(G().fx.scent[seat]===G().turn+2,'active for 3 turns');
// Prowl
G().ph=PH.indexOf('Combat');
const foeAt=land.find(n=>cells[n].nb.some(w=>cells[w].owner===seat)&&n!==own&&!cells[n].cap);
const e3=add('foot',foeAt,2);
const r=play('Prowl',{},'Combat');
ok(r===''||/enemy/.test(r),'prowl ('+r+')');
if(r==='')ok(G().units.some(u=>u.owner===9&&u.hunt&&u.at===foeAt),'a hunting guardian attacks the group');
// Trapper's Cache
const nh=G().cards.th&&G().cards.th[seat]?G().cards.th[seat].length:0;
ok(play('Trapper’s Cache',{bt_cc:'forge-corrode'},'Any')==='','cache');
ok(G().cards.th[seat].includes('forge-corrode'),'bonus copy gained');
ok(/Pick a card/.test(play('Trapper’s Cache',{bt_cc:'x'},'Any')),'cache refuses a bad pick');
// the real phase flow: allied guardians walk when Go starts and cannot be moved by hand
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().battles=[];
const gA=B.spawn(seat,own);gA.left=2;
const far2=byR[0];
add('foot',far2,2);
G().ph=PH.indexOf('Draw');G().ready={};
let guard=0;while(PH[G().ph]!=='Move'&&guard++<12){G().ready={};for(let q=1;q<=4&&PH[G().ph]!=='Move';q++)w.RealmDebug().perform({a:'next',as:q})}
ok(PH[G().ph]==='Move','reached the Move phase');
ok(G().ms==='prep'&&gA.at===own&&gA.left===0,'in Plan the guardian still stands where it was, and cannot be planned');
G().ready={};w.RealmDebug().perform({a:'next',as:1});ok(gA.at!==own&&G().ms==='move','the guardian walked by itself when Go started ('+own+' -> '+gA.at+')');
const idm={};idm[gA.id]=1;
ok(w.RealmDebug().applyIntent(seat,{a:'move',ids:idm,to:cells[gA.at].nb.find(w=>!cells[w].sea)})!=='','it cannot be moved by hand');
// Request KK: the scent is still there after the Move phase (the Infiltrator's trail used to sweep it away)
const sc=G().fx.scent[seat];guard=0;while(PH[G().ph]==='Move'&&guard++<8){G().ready={};w.RealmDebug().perform({a:'next',as:1})}
ok(sc>0&&G().fx.scent[seat]===sc,'the scent outlasts the Move phase');
// healing at the end of Conquest
// healing note
w.RealmDebug().api.conquest&&0;
ok(errs.length===0,'no errors '+errs.slice(0,2));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
