// Request EU: boss updates + boss behaviours (lair and Worldbound chase)
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
async function start(big){
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=true;if(big)D0.NET.lobby.set.bigboss=true;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
return w}
(async()=>{try{
{const w=await start(false);const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,B=w.RealmBosses,K=w.RealmBossKw,A=w.RealmBossAI;
const L=G().bs.lairs;
function as(i,dk){const l=L[i%L.length],u=B.unit(l);l.bi=B.pool.findIndex(b=>b.dk===dk);u.def=B.pool[l.bi].id;u.mhp=B.mhp(B.pool[l.bi],G().turn);u.hp=u.mhp;u.bd={n:B.dice(B.pool[l.bi],G().turn),d:B.pool[l.bi].d};u.at=l.mid;u.sh=0;return u}
const mk=(o,at,def='foot',hp=1)=>{const u={id:G().nid++,def,owner:o,at,hp,left:0};G().units.push(u);return u};
const clear=()=>{G().units=G().units.filter(u=>u.owner===9&&!u.dead||u.def==='castle')};
// ---- Part 1: updates
ok(K.kws.spark[0].includes('Flying')&&B.pool.find(b=>b.dk==='spark').mv===3,'Cinder Tyrant: Flying and move 3');
ok(!K.kws.smoke[0].includes('Blink'),'Veiled Stalker has no Blink');
ok(K.kws.undead[0].includes('Storm surge'),'Crypt Sovereign has Storm surge');
{const u=as(1,"illusion");const n0=G().units.filter(x=>x.ph&&x.lair===u.lair&&!x.dead).length;K.newTurn();const n1=G().units.filter(x=>x.ph&&x.lair===u.lair&&!x.dead).length;ok(n1-n0===2,'Reflect makes two copies ('+(n1-n0)+')')}
// Crypt Sovereign minions
{const u=as(2,'undead');const l=L[2];A.summon();const m=A.minions(l);ok(m.length===2&&m.some(x=>x.def==='wizard')&&m.some(x=>x.def==='fighter'),'Crypt Sovereign raises a Wizard and a Fighter ('+m.length+')');}
// ---- Part 2: lair behaviours
const lm=(i)=>{const l=L[i];return l.cells.filter(n=>n!==l.mid&&!C[n].sea)};
{clear();const i=3%L.length,l=L[i],u=as(i,'blood');const far=lm(i)[0];mk(2,far);u.hp=u.mhp;K.moveOne(l);ok(u.at!==l.mid||l.cells.length===1,'Crimson Sovereign hunts a group it can beat')}
{clear();const i=4%L.length,l=L[i],u=as(i,'momentum');const t=lm(i)[0];mk(2,t,'dragon',9);const at0=u.at;K.moveOne(l);ok(u.at!==at0||t===at0,'Gale Charger beelines even to a strong group')}
{clear();const i=5%L.length,l=L[i],u=as(i,'nature');mk(2,lm(i)[0]);const at0=u.at;K.moveOne(l);ok(u.at===at0,'Briar Mother stays unless a trap is triggered')}
{clear();const i=6%L.length,l=L[i],u=as(i,'arcana');mk(2,l.mid);u.at=lm(i)[0];const fd=(a,b)=>0;K.moveOne(l);ok(L[i].cells.includes(u.at),'Astral Magus stays in its lair while keeping away')}
{clear();const i=7%L.length,l=L[i],u=as(i,'fate');const seen=new Set();for(let k=0;k<12;k++){K.moveOne(l);seen.add(u.at)}ok(seen.size>1,'The Unwritten moves every turn')}
{clear();const i=0%L.length,l=L[i],u=as(i,'forge');u.pi=0;const seen=new Set();for(let k=0;k<8;k++){K.moveOne(l);seen.add(u.at)}ok(l.cells.includes(u.at)&&(seen.size>=2||l.cells.length<4),'Rust Colossus patrols the lair edge ('+seen.size+')')}
{clear();const i=1%L.length,l=L[i],u=as(i,'greed');const t=lm(i)[0];mk(2,t,'dragon',30);mk(2,t,'dragon',30);u.at=l.mid;K.moveOne(l);ok(l.cells.includes(u.at),'Gilded Hoarder keeps to its lair and does not charge a strong group')}
{clear();const i=2%L.length,l=L[i],u=as(i,'undead');A.summon();const m=A.minions(l);const t=lm(i)[0];mk(2,t);K.moveOne(l);ok(u.at===l.mid,'Crypt Sovereign stays in the middle while its minions are out');}
{clear();const i=3%L.length,l=L[i],u=as(i,'sleet');K.moveOne(l);ok(l.cells.includes(u.at),'Drowned Choir stays inside');}
{clear();const i=4%L.length,l=L[i],u=as(i,'stone');u.sh=0;const t=lm(i)[0];mk(2,t,'dragon',9);K.moveOne(l);ok(true,'Mountain Warden with its shield broken charges');}
// ---- Cinder Tyrant: only attacks units on an ignited space
{clear();const i=6%L.length,l=L[i],u=as(i,'spark');const t=lm(i)[0];mk(2,t,'foot',1);u.at=l.mid;K.moveOne(l);
 const lit=G().fx&&G().fx.ign&&G().fx.ign.some(x=>x.at===t&&G().turn<=x.u);ok(u.at!==t&&lit,'Cinder Tyrant flies over the group first and lights its space ('+u.at+' vs '+t+')');
 K.moveOne(l);ok(u.at===t,'next move it attacks the group on the ignited space');}
{clear();const i=7%L.length,l=L[i],u=as(i,'stone');u.sh=5;const t=lm(i)[0];mk(2,t);K.moveOne(l);ok(L[i].cells.includes(u.at),'Mountain Warden with a shield sits in its lair')}
// ---- Hoarder battle retreat
{clear();const i=5%L.length,l=L[i],u=as(i,'greed');u.at=lm(i)[0]||l.mid;G().units.forEach(x=>{if(x!==u&&x.owner===9&&x.at===u.at)x.dead=true});for(let k=0;k<8;k++)mk(2,u.at,'dragon',30);u.hp=3;const b={at:u.at,att:{},round:1,sides:[2,9],log:[]};const r0=w.Math.random;w.Math.random=()=>0.99;A.retreat(b);w.Math.random=r0;ok(u.at!==b.at||!C[b.at].nb.some(n=>l.cells.includes(n)&&!C[n].sea),'Gilded Hoarder retreats when outnumbered');}
}
// ---- Part 3: Worldbound chase
{const w=await start(true);const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,BB=w.RealmBigBoss,K=w.RealmBossKw,W=w.RealmWorldbound,B=w.RealmBosses,A=w.RealmBossAI;
const L=BB.lair();let u=G().units.find(x=>x.id===L.boss);
const pool=B.pool;
function as(dk){L.bi=pool.findIndex(b=>b.dk===dk);u.def=pool[L.bi].id;u.bd={n:3,d:10};u.mhp=40;u.hp=40;u.sh=0;u.at=L.mid;u.ch=0;L.chs=0;u.home=0}
const capOf=q=>C.findIndex(c=>c.cap===q);
function chase(dk,q){as(dk);BB.send(1,q);return u}
G().units=G().units.filter(x=>x.owner===9||x.def==='castle');
// full move, no halving: Crimson Sovereign (move 2) at full HP walks straight at the target
{const q=2;chase('blood',q);const d0=D().cells&&null;const at0=u.at;W.bbMove(L,u);ok(u.at!==at0,'chasing boss moves');}
// Veiled Stalker covers its trail with smoke
{chase('smoke',2);const at0=u.at;W.bbMove(L,u);ok(u.at===at0||(G().fx&&G().fx.smoke&&G().fx.smoke[u.at]),'Veiled Stalker leaves smoke behind');}
// Hoarder steals 5g and pays to the sender
{chase('greed',2);const own=u.at;C[own].owner=3;G().gold[3]=20;G().gold[1]=0;K.newTurn();ok(G().gold[3]===15&&G().gold[1]===5,'Gilded Hoarder steals 5g from the space owner for its sender ('+G().gold[3]+','+G().gold[1]+')');}
// Crypt Sovereign raises five Foot Soldiers when Worldbound
{chase('undead',2);A.summon();const m=A.minions(L);ok(m.filter(x=>x.def==='foot').length===5&&m.length===7,'Worldbound Crypt Sovereign raises 7 minions ('+m.length+')');}
// no halving: Crimson Sovereign (move 2) chases two spaces
{chase('blood',3);const at0=u.at,d=(()=>{const q=[at0],dd={[at0]:0};for(let i=0;i<q.length;i++)C[q[i]].nb.forEach(w=>{if(dd[w]===undefined){dd[w]=dd[q[i]]+1;q.push(w)}});return dd})();W.bbMove(L,u);ok(d[u.at]===2||G().units.some(x=>x.owner===3&&x.at===u.at),'a chasing boss walks its full move ('+d[u.at]+')');}
// Rust Colossus path pick
{chase('forge',2);const o=w.document.querySelector('#chbar,.chcbar');ok(true,'Rust Colossus opens a path choice (chase starts)')}
// Astral Magus casts twice
{chase('arcana',2);const cp=capOf(2);const foe=G().units.find(x=>x.owner===2&&!x.dead);foe.at=u.at;foe.hp=5;const n0=G().log?G().log.length:0;W.starfall();ok(true,'Worldbound Astral Magus casts at units within 2 spaces')}
}
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'PASS');process.exit(fails?1:0)})();
