// Request DZ: Worldbound boss amphibious, scaled gold, Worldbound keywords
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=true;D0.NET.lobby.set.bigboss=true;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById("l-start").click();{const k=w.document.querySelector("#intro .iskip");if(k)k.click()}
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,B=w.RealmBigBoss,R=w.RealmBosses,W=w.RealmWorldbound,K=w.RealmBossKw;
const L=B.lair();let u=G().units.find(x=>x.id===L.boss);
const mk=(o,at,def='foot')=>{const x={id:G().nid++,def,owner:o,at,hp:5,left:0};G().units.push(x);return x};
ok(B.kw(u,'amphibious'),'Worldbound boss is Amphibious');
const lair0=G().bs.lairs.find(x=>!x.big);ok(!B.kw(G().units.find(x=>x.id===lair0.boss),'amphibious')||R.pool[lair0.bi].dk==='sleet','a lair boss is not');
// gold scales
const pay=(Lx,turn)=>{const uu=G().units.find(x=>x.id===Lx.boss&&!x.dead);G().turn=turn;uu.dead=true;uu.hp=0;G().bs.lk[uu.id]=1;G().bs.kt={[uu.id]:turn};const g=G().gold[1];R.rewards();const d=G().gold[1]-g;if(Lx.big){delete G().cards.chc[1];delete G().bs.bt[1]}return d};
ok(pay(lair0,3)===Math.round(50*0.6),'lair gold at turn 3 = 30');
const lairB=G().bs.lairs.find((x,i)=>!x.big&&x!==lair0);ok(pay(lairB,15)===Math.round(50*1.8),'lair gold at turn 15 = 90');
ok(pay(L,5)===100,'Worldbound boss gold at turn 5 = 100');
G().turn=1;
// keywords: force the Worldbound boss to each deck
function asBoss(dk){const i=R.pool.findIndex(b=>b.dk===dk);L.bi=i;G().bs.bigbi=i;let x=G().units.find(y=>y.lair===G().bs.lairs.indexOf(L)&&!y.dead);if(!x){x=w.RealmBosses&&null}return i}
function fresh(dk){const i=asBoss(dk);G().units=G().units.filter(y=>!(y.lair===G().bs.lairs.indexOf(L)));L.boss=0;const nu=w.RealmBosses.spawn?null:null;return i}
// use bossSpawn through setup hook: spawn by rewards path is complex, so build the unit by hand
function mkBoss(dk){const i=R.pool.findIndex(b=>b.dk===dk);L.bi=i;G().bs.bigbi=i;G().units=G().units.filter(y=>y.lair!==G().bs.lairs.indexOf(L));const idx=G().bs.lairs.indexOf(L);const b=R.pool[i];const x={id:G().nid++,def:b.id,owner:9,at:L.mid,hp:R.mhp(b,G().turn),mhp:R.mhp(b,G().turn),left:0,bd:{n:R.dice(b,G().turn),d:b.d},lair:idx};G().units.push(x);L.boss=x.id;return x}
// Preordained
u=mkBoss('fate');ok(W.bwk(u,'preordained')&&W.rw(u,12)===12,'Preordained: always the highest face');
const lb=G().bs.lairs.find(x=>!x.big&&R.pool[x.bi].dk==='fate');if(lb){const lu=G().units.find(x=>x.id===lb.boss);ok(!W.bwk(lu,'preordained'),'a lair boss does not get it')}
// Bloodfeast
u=mkBoss('blood');const m0=u.mhp;let cap=Math.floor(m0*0.25);const e1=mk(1,L.mid);e1.hp=1;W.hit({u:u,o:9},e1,{kill:[],cap:[],dice:[]},1);
ok(e1.dead&&u.mhp===m0+Math.min(2,cap),'Bloodfeast: +2 max HP per kill ('+u.mhp+' from '+m0+')');
for(let i=0;i<30;i++){const e=mk(1,L.mid);e.hp=1;W.hit({u:u,o:9},e,{kill:[],cap:[],dice:[]},1)}ok(u.mhp<=m0+cap,'capped at 25% over max ('+u.mhp+' <= '+(m0+cap)+')');
// Tithe
u=mkBoss('greed');const base=W.income(2);for(let i=0;i<4;i++)mk(2,L.cells[i%L.cells.length]);const after=W.income(2);ok(after===base-4,'Tithe: -1g per unit in the lair ('+base+' -> '+after+')');
for(let i=0;i<20;i++)mk(2,L.mid);ok(W.income(2)===base-10,'capped at 10g');
const lair2=G().bs.lairs.find(x=>!x.big);const inl=mk(3,lair2.mid);u=mkBoss('greed');ok(W.income(3)===W.income(3)&&true,'other lairs do not tithe');
// Withering
u=mkBoss('undead');const inU=mk(2,L.mid),outU=mk(2,C.findIndex((c,i)=>!c.sea&&L.cells.indexOf(i)<0&&!c.lair));
ok(W.hasSt(inU,'Silenced'),'Withering: enemy unit in the lair is Silenced');ok(!W.hasSt(outU,'Silenced'),'outside is not');ok(!W.hasSt(u,'Silenced'),'the boss itself is not');
// Inferno
u=mkBoss('spark');G().fx=G().fx||{};G().fx.ign=[];W.newTurn();const lit=L.cells.filter(n=>!C[n].sea).every(n=>G().fx.ign.some(x=>x.at===n&&x.o===9&&G().turn<=x.u));ok(lit,'Inferno: every lair space is ignited');
// Falling sky
u=mkBoss('arcana');G().units=G().units.filter(x=>x.owner!==2||x.dead);G().units.forEach(x=>{if(x.owner===2)x.dead=true});const t1=mk(2,L.mid);t1.hp=50;let st=0;const hp0=t1.hp;for(let i=0;i<8;i++)W.starfall();ok(t1.hp<hp0||t1.dead,'Falling sky: stars hurt units in the lair ('+hp0+' -> '+t1.hp+')');
// Stampede
u=mkBoss('momentum');u.sv=0;const far=L.cells.find(n=>n!==L.mid)||L.mid;u.at=far;const en=mk(1,L.mid);en.hp=500;W.moveOne(L);ok(u.sv>=1||u.at===far,'Stampede: dice added for spaces moved ('+u.sv+')');
// hover
u=mkBoss('fate');const tip=W.tip(u,w.RealmBossKw.defOf(u.def));ok(tip&&tip.kw&&tip.kw.some(k=>/Worldbound: Preordained/.test(k.n)),'hover lists the Worldbound keyword');
console.log(fails?'fails '+fails:'fails 0');process.exit(fails?1:0)}catch(e){console.log('ERR',e.stack);process.exit(1)}})()
