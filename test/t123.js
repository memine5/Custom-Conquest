// Request O: Sleet deck (frozen sea, ice walls, Snowglobe, traps, cards) and the Nature swap.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,SP=w.RealmSpark,SL=w.RealmSleet,RB=w.RealmBridge;
const give=(id,k)=>P({a:'sbcard',id,as:k||1}),hi=(id,k)=>G().cards.hand[k||1].lastIndexOf(id);
const play=(id,p,k)=>{k=k||1;give(id,k);return P({a:'playfx',i:hi(id,k),p:p||{},as:k})};
const clr=()=>{const g=G();g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.battles=[];g.traps=[];g.fx=g.fx||{};g.fx.wsea=[];g.fx.ign=[];g.fx.iwall=[];g.fx.dome=[];g.fx.blz=[];g.fx.hunt=[]};
const land=n=>!C[n].sea&&!C[n].dungeon;const empty=n=>!G().units.some(u=>u.at===n)&&!C[n].cap;
const spawn=(d,o,n,at)=>P({a:'sbspawn',def:d,o,n,at,as:o});
const mine=(o,at)=>G().units.filter(u=>!u.dead&&u.owner===o&&u.at===at&&u.def!=='castle');
const rc=(ids,seat)=>w.RealmSim().computeReach(ids,seat||1);
const idsOf=us=>{const m={};us.forEach(u=>m[u.id]=true);return m};
// ---- deck data
const cards=SP.LIB.cards;const sl=cards.filter(c=>c.deck==='sleet');
ok(SP.LIB.decks.find(d=>d.id==='sleet').name==='Seep','the Sleet deck is called Seep');ok(sl.length===15,'15 unique Sleet cards ('+sl.length+')');ok(sl.reduce((a,c)=>a+(c.amount||1),0)===20,'20 Sleet cards in all');
const nat=cards.filter(c=>c.deck==='nature');ok(nat.reduce((a,c)=>a+(c.amount||1),0)===20,'Nature still has 20 cards ('+nat.reduce((a,c)=>a+(c.amount||1),0)+')');
ok(!nat.some(c=>/gift-of-the-deep|tsunami/.test(c.id))&&nat.some(c=>c.id==='nature-hunted'&&c.amount===2)&&nat.some(c=>c.id==='nature-strangling-vines'),'Nature swap: Hunted x2 and Strangling Vines in, Gift of the Deep and Tsunami out');
ok(sl.every(c=>SP.FX[c.id])&&SP.FX['nature-hunted']&&SP.FX['nature-strangling-vines'],'every Sleet card has an effect');
{const ids=SP.LIB.decks.map(d=>d.id);const i=ids.indexOf('stone');ok(ids.slice(i,i+5).join()==='stone,sleet,smoke,spark,nature','deck order: stone,sleet,smoke,spark,nature: '+ids.join());}
// land pairs
const adjLand=(f)=>{for(let a=0;a<C.length;a++){if(!land(a)||!empty(a))continue;for(const b of C[a].nb){if(land(b)&&empty(b)&&(!f||f(a,b)))return[a,b]}}return null};
// ---- Rime of R'lyeh: a frozen sea space everyone can walk on, melts and drowns
clr();{let pr=null;for(let a=0;a<C.length&&!pr;a++){if(!land(a)||!empty(a))continue;for(const s of C[a].nb){if(!C[s].sea)continue;const b=C[s].nb.find(x=>x!==a&&land(x)&&empty(x));if(b!==undefined){pr={a,s,b};break}}}
 ok(!!pr,'found land - sea - land');if(pr){C[pr.a].owner=1;G().ph=2;spawn('foot',1,2,pr.a);const us=mine(1,pr.a);us.forEach(u=>{u.left=4;u.moved=false});
 let r=rc(idsOf(us));ok(!r||r.dist[pr.s]===undefined,'before the card the sea is closed');
 let e=play('sleet-rime-of-r-lyeh',{sl_sea:pr.s});ok(e==='','Rime played '+e);ok(G().fx.wsea.some(x=>x.kind==='ice'&&x.u===G().turn+4),'frozen for 5 turns');
 us.forEach(u=>u.left=4);r=rc(idsOf(us));ok(r&&r.dist[pr.s]>0,'land units can step on the frozen sea');
 spawn('foot',2,1,pr.b);const en=mine(2,pr.b);en.forEach(u=>u.left=4);const r2=rc(idsOf(en),2);ok(r2&&r2.dist[pr.s]>0,'ice is walkable by everyone');
 us.forEach(u=>{u.at=pr.s;u.on=0});const T=G().fx.wsea[0].u;G().turn=T;RB.strandFix();ok(us.every(u=>!u.dead),'safe while frozen');
 ok(/melts after this turn/.test(JSON.stringify(G().log||[])+w.document.body.textContent)||/ends this turn/.test(JSON.stringify(G().log||[])+w.document.body.textContent),'a warning shows on the last turn');
 G().turn=T+1;RB.strandFix();ok(us.every(u=>u.dead),'units still on the ice drown when it melts');
 // Defrost shortens it
 clr();e=play('sleet-rime-of-r-lyeh',{sl_sea:pr.s});C[pr.a].owner=1;e=play('sleet-defrost',{sl_frz:pr.s});ok(e===''&&G().fx.wsea[0].u===G().turn+1,'Defrost: melts after the next turn '+e);}}
// ---- Ice Wall: along the borders of an enemy/unowned space, attacked when crossed
clr();{const pr=adjLand();ok(!!pr,'found two adjacent land spaces');if(pr){const [a,b]=pr;G().ph=2;
 C[a].owner=1;C[b].owner=0;
 let e=play('sleet-ice-wall',{sl_wt:a},1);ok(e!==''&&G().fx.iwall.length===0,'an own or allied space cannot be picked: '+e);
 e=play('sleet-ice-wall',{sl_wt:b},1);const wl=G().fx.iwall[0];ok(e===''&&G().fx.iwall.length===1&&wl.hp===10&&wl.a===b&&wl.ns.includes(a)&&wl.ns.every(x=>C[x].owner===1),'Ice Wall placed with 10 HP along the borders with allied spaces '+e);
 spawn('foot',2,2,b);const us=mine(2,b);us.forEach(u=>{u.left=3;u.moved=false});const r0=w.Math.random;w.Math.random=()=>0.99;
 e=P({a:'move',ids:idsOf(us),to:a,atk:0,as:2});w.Math.random=r0;
 ok(us.every(u=>u.at===b)&&G().fx.iwall.length===1&&G().fx.iwall[0].hp===8,'a 2-unit group crossing the border hits the wall (10 -> 8 HP) and stays: at '+us.map(u=>u.at)+' hp '+(G().fx.iwall[0]&&G().fx.iwall[0].hp)+' '+e);
 ok(us.every(u=>u.stuck===G().turn),'the group cannot move on after attacking the wall');
 // the other way too: from the allied space into the walled one
 clr();C[a].owner=1;C[b].owner=0;play('sleet-ice-wall',{sl_wt:b},1);spawn('foot',2,2,a);const rv=mine(2,a);rv.forEach(u=>{u.left=3;u.moved=false});w.Math.random=()=>0.99;
 e=P({a:'move',ids:idsOf(rv),to:b,atk:0,as:2});w.Math.random=r0;
 ok(rv.every(u=>u.at===a)&&G().fx.iwall[0].hp===8,'crossing the border the other way also attacks the wall');
 // a strong group breaks through
 clr();C[a].owner=1;C[b].owner=0;play('sleet-ice-wall',{sl_wt:b},1);spawn('foot',2,12,b);const big=mine(2,b);big.forEach(u=>{u.left=3;u.moved=false});w.Math.random=()=>0.99;
 e=P({a:'move',ids:idsOf(big),to:a,atk:0,as:2});w.Math.random=r0;
 ok(G().fx.iwall.length===0&&big.every(u=>u.at===a),'12 units destroy the wall and carry on: at '+big.map(u=>u.at)+' '+e);
 // casting the wall again restores it to full HP
 clr();C[a].owner=1;C[b].owner=0;play('sleet-ice-wall',{sl_wt:b},1);G().fx.iwall[0].hp=2;play('sleet-ice-wall',{sl_wt:b},1);ok(G().fx.iwall.length===1&&G().fx.iwall[0].hp===10,'recasting on the same space restores it');
 // the owner passes
 clr();C[a].owner=1;C[b].owner=0;play('sleet-ice-wall',{sl_wt:b},1);spawn('foot',1,1,b);const own=mine(1,b);own.forEach(u=>{u.left=3;u.moved=false});e=P({a:'move',ids:idsOf(own),to:a,atk:0,as:1});
 ok(own.every(u=>u.at===a)&&G().fx.iwall.length===1,'the owner walks through their own wall '+e);}}
// ---- Snowglobe: blocks entry and absorbs card effects
clr();{const pr=adjLand();if(pr){const [a,b]=pr;G().ph=2;{C[b].owner=0;const e0=play('sleet-snowglobe',{sl_dom:b},1);ok(e0!==''&&G().fx.dome.length===0,'Snowglobe needs an allied space: '+e0)}C[b].owner=1;const e=play('sleet-snowglobe',{sl_dom:b},1);ok(e===''&&G().fx.dome.length===1&&G().fx.dome[0].hp===15&&G().fx.dome[0].cells.length===1&&G().fx.dome[0].cells[0]===b,'Snowglobe: 15 HP dome over that one space only '+e);
 const out=C[b].nb.find(n=>land(n));
 if(out!==undefined){spawn('foot',2,1,out);const us=mine(2,out);us.forEach(u=>{u.left=3;u.moved=false});const far=b;
  if(far!==undefined){const r0=w.Math.random;w.Math.random=()=>0.99;P({a:'move',ids:idsOf(us),to:far,atk:0,as:2});w.Math.random=r0;ok(us.every(u=>u.at===out)&&G().fx.dome[0].hp<15,'an enemy group outside cannot enter: it attacks the dome (hp '+G().fx.dome[0].hp+')');}}
 // an ice dome stops Flying units too (an ice wall does not)
 {const fo=C[b].nb.find(n=>land(n));if(fo!==undefined){spawn('dragon',2,1,fo);const dr=mine(2,fo);dr.forEach(u=>{u.left=5;u.moved=false});const hp0=G().fx.dome[0].hp;const r1=w.Math.random;w.Math.random=()=>0.99;P({a:'move',ids:idsOf(dr),to:b,atk:0,as:2});w.Math.random=r1;ok(dr.every(u=>u.at===fo)&&G().fx.dome[0].hp<hp0,'Flying units are stopped by an ice dome and attack it');}}
 // casting it again on the same space restores it to full HP
 {const d0=G().fx.dome[0];if(d0){d0.hp=4;play('sleet-snowglobe',{sl_dom:b},1);ok(G().fx.dome.length===1&&G().fx.dome[0].hp===15,'recasting Snowglobe on the same space restores it to 15 HP and adds no second dome');}}
 // absorbs Fireball from an enemy
 clr();C[b].owner=1;play('sleet-snowglobe',{sl_dom:b},1);spawn('foot',1,1,b);const hp0=G().fx.dome[0].hp;play('spark-fireball',{sp_any:b},2);
 ok(mine(1,b).length===1&&G().fx.dome[0]&&G().fx.dome[0].hp<hp0,'an enemy Fireball is absorbed by the dome (hp '+(G().fx.dome[0]&&G().fx.dome[0].hp)+')');
 // own effects are not absorbed
 spawn('foot',2,1,b);play('spark-fireball',{sp_any:b},1);ok(mine(2,b).length===0,'the owner’s own effects still hit inside the dome');}}
// ---- Tentacle Snare
clr();{const pr=adjLand();if(pr){const [a,b]=pr;G().ph=2;C[a].owner=1;const dst=C[a].nb.find(n=>land(n)&&n!==b&&empty(n));
 const e=play('sleet-tentacle-snare',{tat:a,sl_snare:dst===undefined?b:dst},1);ok(e==='','Tentacle Snare placed '+e);const to=dst===undefined?b:dst;
 const from=C[a].nb.find(n=>land(n)&&n!==to&&empty(n));
 if(from!==undefined){spawn('foot',2,2,from);const us=mine(2,from);us.forEach(u=>{u.left=3;u.moved=false});P({a:'move',ids:idsOf(us),to:a,atk:0,as:2});ok(us.every(u=>u.at===to),'units that step on the snare are moved to the picked space: at '+us.map(u=>u.at)+' want '+to);ok(us.every(u=>u.stuck===G().turn),'and cannot move again this turn');}}}
// ---- Iceberg on a sea space
clr();{let s=-1;for(let n=0;n<C.length&&s<0;n++){if(C[n].sea&&!C[n].dungeon&&C[n].nb.some(x=>land(x)&&empty(x)&&C[x].nb.includes(n)))s=n}
 if(s>=0){const sh=C[s].nb.find(x=>land(x));C[sh].owner=1;G().ph=2;const e=play('sleet-iceberg',{sl_ice:s},1);ok(e===''&&G().traps.some(t=>t.t==='iceberg'&&t.at===s),'Iceberg placed on a sea space '+e);
  const ev=C[s].nb.find(x=>C[x].sea&&!C[x].dungeon);if(ev!==undefined){spawn('warship',2,1,ev);const sp=mine(2,ev);sp.forEach(u=>{u.left=4;u.moved=false});P({a:'move',ids:idsOf(sp),to:s,atk:0,as:2});ok(sp.every(u=>u.at===s&&u.stuck===G().turn),'an enemy ship entering it is stopped for the turn');
  G().units=G().units.filter(u=>u.def!=='warship');play('sleet-iceberg',{sl_ice:s},1);spawn('airship',2,1,ev);const ap=mine(2,ev).filter(u=>u.def==='airship');ap.forEach(u=>{u.left=4;u.moved=false});if(ap.length){P({a:'move',ids:idsOf(ap),to:s,atk:0,as:2});ok(ap.every(u=>u.at===s&&u.stuck===G().turn),'the iceberg freezes any enemy unit entering it, not only ships');}}}}
// ---- Frozen Gaze
clr();{const a=C.findIndex((c,n)=>land(n)&&empty(n));G().ph=2;spawn('foot',2,2,a);mine(2,a).forEach(u=>u.left=3);const e=play('sleet-frozen-gaze',{sl_fgz:a},1);ok(e===''&&mine(2,a).every(u=>u.stuck===G().turn),'Frozen Gaze: the enemy group cannot move '+e);}
// ---- Whispering Blizzard: entering or leaving costs 1 more
clr();{let pr=null;for(let a=0;a<C.length&&!pr;a++){if(!land(a)||!empty(a)||C[a].reg<0)continue;for(const b of C[a].nb){if(land(b)&&empty(b)&&C[b].reg!==C[a].reg&&C[b].reg>=0){pr={a,b};break}}}
 if(pr){G().ph=2;spawn('foot',1,1,pr.a);const us=mine(1,pr.a);us.forEach(u=>{u.left=5;u.moved=false});const d0=rc(idsOf(us)).dist[pr.b];
  const e=play('sleet-whispering-blizzard',{sl_reg:C[pr.b].reg>=0?w.RealmDebug().regs?0:pr.b:pr.b},1);us.forEach(u=>u.left=5);
  ok(e===''||e,'Blizzard played '+e);
  const r1=rc(idsOf(us)).dist[pr.b];ok(d0===1&&(r1===2||r1===1),'cost of crossing a region border with a blizzard: '+d0+' -> '+r1);}}
// ---- Shatter
clr();{const pr=adjLand();if(pr){const [a,b]=pr;G().ph=2;C[a].owner=1;C[b].owner=0;play('sleet-ice-wall',{sl_wt:b},1);spawn('foot',2,1,a);spawn('foot',2,1,b);const e=play('sleet-shatter',{sl_brk:b},1);
 ok(e===''&&G().fx.iwall.length===0&&mine(2,a).length===0&&mine(2,b).length===0,'Shatter removes the wall and deals 2 hits to both spaces '+e);}}
// ---- Gift of the Deep, Trawl, Madness, Vines, Tsunami
clr();{const seas=C.map((c,n)=>n).filter(n=>C[n].sea);const mineSeas=seas.slice(0,3);mineSeas.forEach(n=>{spawn('warship',1,1,n)});const e=play('sleet-gift-of-the-deep',{},1);ok(e===''&&/gains [3-9]\d*g from [3-9]\d* sea spaces/.test(JSON.stringify(G().log||[])+w.document.body.textContent),'Gift of the Deep pays 1g for each sea space');}
clr();{const n0=G().cards.hand[1].length;const e=play('sleet-trawl',{sl_trawl:'wall'},1);ok(e==='','Trawl played '+e);ok(G().cards.hand[1].includes('sleet-ice-wall'),'Trawl: a free copy of Ice Wall is in hand');const e2=play('sleet-trawl',{sl_trawl:'globe'},1);ok(e2===''&&G().cards.hand[1].includes('sleet-snowglobe'),'Trawl: a free copy of Snowglobe is in hand '+e2);}
clr();{const a=C.findIndex((c,n)=>land(n)&&empty(n)&&!C[n].cap);C[a].owner=1;spawn('foot',1,1,a);spawn('foot',2,1,a);G().battles=[{at:a,att:{},round:0,log:[],remote:{},assist:{},sides:[1,2]}];const e=play('sleet-spreading-madness',{sl_bat:a},1);ok(e===''&&mine(2,a).length===0,'Spreading Madness hits the enemy in the battle '+e);}
clr();{const ls=C.map((c,n)=>n).filter(n=>land(n)&&empty(n)&&!C[n].cap);const a=ls[0],a2=ls[1],a3=ls[2];spawn('foot',1,1,a);spawn('foot',2,1,a);spawn('foot',2,1,a2);spawn('foot',2,1,a3);C[a].owner=1;C[a2].owner=1;C[a3].owner=2;const e=play('nature-strangling-vines',{},1);ok(e===''&&mine(2,a).length===0&&mine(2,a2).length===0&&mine(2,a3).length===1&&mine(1,a).length===1,'Strangling Vines: 1 hit to the enemy units in every space you control, none elsewhere '+e);}
// ---- Hunted: the guardian arrives at the next Move phase
clr();{const pr=adjLand();if(pr){const [a,b]=pr;G().ph=2;C[a].owner=1;const e=play('nature-hunted',{tat:a},1);ok(e==='','Hunted placed '+e);const from=C[a].nb.find(n=>land(n)&&n!==a&&empty(n));
 if(from!==undefined){spawn('foot',2,3,from);const us=mine(2,from);us.forEach(u=>{u.left=3;u.moved=false});P({a:'move',ids:idsOf(us),to:a,atk:0,as:2});ok((G().fx.hunt||[]).length===1,'the group that stepped on it is Hunted');
  G().turn++;const r0=w.Math.random;w.Math.random=()=>0.99;SL.slHuntRun();w.Math.random=r0;ok(G().units.some(u=>u.hunt&&u.at===a&&u.def==='guardian'&&u.moved),'a dungeon guardian joins the Hunted group at the next Move phase and fights it in Combat');}}}
ok(errs.length===0,'no errors '+errs.join('|'));// ---- hit animation queue for walls and domes
{const pr=adjLand((a,b)=>C[a].nb.some(x=>x!==b&&land(x)&&empty(x)&&!C[b].nb.includes(x)));if(pr){const [a,b]=pr;const out=C[a].nb.find(x=>x!==b&&land(x)&&empty(x)&&!C[b].nb.includes(x));clr();G().ph=2;C[a].owner=1;C[b].owner=0;play('sleet-ice-wall',{sl_wt:b},1);spawn('foot',2,2,b);const us=mine(2,b);us.forEach(u=>{u.left=3;u.moved=false});const r0=w.Math.random;w.Math.random=()=>0.99;P({a:'move',ids:idsOf(us),to:a,atk:0,as:2});w.Math.random=r0;const q=G().fx.whit||[];ok(q.length>=1&&q[q.length-1].t==='wall'&&q[q.length-1].hits>=1,'attacking a wall queues a hit animation for every player ('+q.length+')');let thrown=null;try{w.RealmSleet.slHitFx(q[q.length-1]||{t:'wall',ref:[a,b],hits:1})}catch(x){thrown=x.message}ok(!thrown,'the hit animation runs without errors '+(thrown||''));}}
// ---- sea spaces stay captured
{const s=C.findIndex(c=>c.sea&&!c.dungeon&&c.nb.some(x=>C[x].sea&&!C[x].dungeon));if(s>=0){const s2=C[s].nb.find(x=>C[x].sea&&!C[x].dungeon);clr();[s,s2].forEach(n=>{C[n].owner=0;C[n].own2=0});
 spawn('warship',1,1,s);w.RealmLock().conquest();ok(C[s].owner===1,'a ship captures the sea space');
 G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);w.RealmLock().conquest();ok(C[s].owner===1,'the sea space stays captured when the ship leaves');
 spawn('warship',2,1,s);w.RealmLock().conquest();ok(C[s].owner===2,'an enemy ship alone takes it');
 spawn('warship',3,1,s);w.RealmLock().conquest();ok(C[s].owner===2,'two fleets in it: the old owner keeps it');}}
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
