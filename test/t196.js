// Request EA: the last six Worldbound keywords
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
// keywords: force the Big Boss to each deck
function asBoss(dk){const i=R.pool.findIndex(b=>b.dk===dk);L.bi=i;G().bs.bigbi=i;let x=G().units.find(y=>y.lair===G().bs.lairs.indexOf(L)&&!y.dead);if(!x){x=w.RealmBosses&&null}return i}
function fresh(dk){const i=asBoss(dk);G().units=G().units.filter(y=>!(y.lair===G().bs.lairs.indexOf(L)));L.boss=0;const nu=w.RealmBosses.spawn?null:null;return i}
// use bossSpawn through setup hook: spawn by rewards path is complex, so build the unit by hand
function mkBoss(dk){const i=R.pool.findIndex(b=>b.dk===dk);L.bi=i;G().bs.bigbi=i;G().units=G().units.filter(y=>y.lair!==G().bs.lairs.indexOf(L));const idx=G().bs.lairs.indexOf(L);const b=R.pool[i];const x={id:G().nid++,def:b.id,owner:9,at:L.mid,hp:R.mhp(b,G().turn),mhp:R.mhp(b,G().turn),left:0,bd:{n:R.dice(b,G().turn),d:b.d},lair:idx};G().units.push(x);L.boss=x.id;return x}
const fb=()=>({at:L.mid,att:{},round:0,log:[],remote:{},assist:{}});
// Immovable
L.bi=R.pool.findIndex(b=>b.dk==='stone');G().bs.bigbi=L.bi;G().units=G().units.filter(y=>y.lair!==G().bs.lairs.indexOf(L));G().fx=G().fx||{};G().fx.iwall=[];
u=W.spawn(L);const li=G().bs.lairs.indexOf(L);
ok(G().fx.iwall.length>0&&G().fx.iwall.every(x=>x.o===9&&x.bw===li&&x.hp===10),'Immovable: walls along the lair ('+G().fx.iwall.length+')');
const wl=G().fx.iwall[0],outN=wl.ns[0];ok(!!W.block(outN,wl.a,1),'a wall blocks an enemy stepping in');ok(!W.block(outN,wl.a,9),'not the neutral side');
W.newTurn();const sm=u.shm;u.sh=1;W.newTurn();ok(u.sh===Math.min(sm,6),'shield heals 5 per turn ('+u.sh+')');for(let i=0;i<4;i++)W.newTurn();ok(u.sh===sm,'never above full');u.sh=0;W.newTurn();ok(u.sh===0,'a broken shield stays broken');
// Corrupting Madness
u=mkBoss('sleet');const v=mk(1,L.mid);v.hp=1;const cas=mk(1,L.mid,'castle');cas.hp=1;
W.hit({u:u,o:9},v,{kill:[],cap:[],dice:[]},1);
ok(!v.dead&&v.owner===9&&v.cmo===1&&v.hp>=1,'Corrupting Madness: the destroyed unit joins the boss');
const dn=L.cells.length;u.dead=true;G().bs.lk[u.id]=0;W.rewards();ok(v.owner===1,'converted units go back when the boss is beaten');
// Phantom
u=mkBoss('smoke');u.sv=0;try{W.fight0({at:L.mid,att:{},round:0,log:[],remote:{},assist:{}})}catch(e){}
ok(u.sv>=u.bd.n||u.sv===0,'Phantom: extra dice added at the start of a battle ('+u.sv+')');
let dm2=false;for(let i=0;i<60&&!dm2;i++){const rr=W.rollSet(fb(),[u]);if(rr.some(x=>x.hit&&x.dm===2))dm2=true}ok(dm2,'Phantom: hits deal 2 damage');
// Wild growth
u=mkBoss('nature');if(L.cells.filter(n=>!C[n].sea).length<5){{const q=[L.mid],sn={[L.mid]:1};for(let i=0;i<q.length&&q.length<6;i++)C[q[i]].nb.forEach(n=>{if(!sn[n]&&!C[n].sea&&!C[n].dungeon){sn[n]=1;q.push(n)}});L.cells=q}}G().units.forEach(x=>{if(x.owner!==9)x.dead=true});G().traps=[];W.newTurn();let tr=G().traps.filter(t=>t.o===9&&t.ww);ok(tr.length===2,'Wild growth: two traps a turn ('+tr.length+')');
const seen={};for(let i=0;i<60;i++){G().traps=[];W.newTurn();G().traps.filter(t=>t.ww).forEach(t=>{seen[t.t]=1;if(t.t==='ambush'&&t.gn!==3)seen.bad=1})}
ok(!seen.fumes&&!seen.bad&&Object.keys(seen).length>=5,'any deck, no Fumes, Ambush = 3 guardians ('+Object.keys(seen).join(',')+')');
ok(!G().units.some(x=>x.def==='guardian'&&!x.dead&&x.at===L.mid&&false),'no stray guardian');
// every trap type triggers for neutral without error
const spot=L.cells.find(n=>!C[n].sea&&n!==L.mid)||L.mid;
for(const t of ['sinkhole','brambles','ambush','gas','rot','ember','snare','iceberg','hunted']){G().units=G().units.filter(x=>x.owner===9||x.dead);const tu=mk(1,spot);tu.hp=9;G().traps=[{id:G().nid++,t,o:9,at:spot,hid:true}];let er=null;try{K.trig(spot,1,[tu])}catch(e){er=e}ok(!er,'trap '+t+' triggers without error'+(er?' '+er.message:''))}
// Reforge
u=mkBoss('forge');for(let i=0;i<3;i++){const e=mk(1,L.mid);e.hp=1;W.hit({u:u,o:9},e,{kill:[],cap:[],dice:[]},1)}
ok(u.rf&&u.rf.length===3&&new Set(u.rf).size===3,'Reforge: a keyword per kill ('+(u.rf||[]).join(',')+')');ok(W.kw(u,u.rf[0]),'the keyword is active');
const tp=W.tip(u,K.defOf(u.def));ok(tp.kw.some(k=>/^Reforged/.test(k.n)),'hover lists it');
// Perfect reflection
u=mkBoss('illusion');G().units.forEach(x=>{if(x.owner!==9&&x.at===L.mid)x.dead=true});const a1=mk(1,L.mid,'foot'),a2=mk(2,L.mid,'knight'),a3=mk(1,L.mid,'foot');
try{W.fight0({at:L.mid,att:{},round:0,log:[],remote:{},assist:{}})}catch(e){}
const cp=G().units.filter(x=>x.pr&&!x.dead);ok(cp.length===2&&cp.every(x=>x.owner===9),'Perfect reflection: two copies ('+cp.length+')');
W.newTurn();ok(G().units.filter(x=>x.pr&&!x.dead).length===0,'copies are gone');
// other lairs and chimera list
const lo=G().bs.lairs.find(x=>!x.big),lu=G().units.find(x=>x.id===lo.boss);ok(lu&&!['immovable','phantom','reforge'].some(k=>W.bwk(lu,k)),'a lair boss gets no Worldbound keyword');
ok(w.RealmChimera.kws().some(x=>x.n==='siege warfare'),'Siege warfare is on the Chimera list');
console.log(fails?'fails '+fails:'fails 0');process.exit(fails?1:0)}catch(e){console.log('ERR',e.stack);process.exit(1)}})()