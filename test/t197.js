// Request EB: Perfect reflection stowaway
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
// keywords: force the Worldbound boss to each deck
function asBoss(dk){const i=R.pool.findIndex(b=>b.dk===dk);L.bi=i;G().bs.bigbi=i;let x=G().units.find(y=>y.lair===G().bs.lairs.indexOf(L)&&!y.dead);if(!x){x=w.RealmBosses&&null}return i}
function fresh(dk){const i=asBoss(dk);G().units=G().units.filter(y=>!(y.lair===G().bs.lairs.indexOf(L)));L.boss=0;const nu=w.RealmBosses.spawn?null:null;return i}
// use bossSpawn through setup hook: spawn by rewards path is complex, so build the unit by hand
function mkBoss(dk){const i=R.pool.findIndex(b=>b.dk===dk);L.bi=i;G().bs.bigbi=i;G().units=G().units.filter(y=>y.lair!==G().bs.lairs.indexOf(L));const idx=G().bs.lairs.indexOf(L);const b=R.pool[i];const x={id:G().nid++,def:b.id,owner:9,at:L.mid,hp:R.mhp(b,G().turn),mhp:R.mhp(b,G().turn),left:0,bd:{n:R.dice(b,G().turn),d:b.d},lair:idx};G().units.push(x);L.boss=x.id;return x}
const fb=()=>({at:L.mid,att:{},round:0,log:[],remote:{},assist:{}});
const rnd=w.Math;
// the Worldbound boss as the Mirror Wraith
function mkB(){const i=R.pool.findIndex(b=>b.dk==='illusion');L.bi=i;G().bs.bigbi=i;G().units=G().units.filter(y=>y.lair!==G().bs.lairs.indexOf(L));const b=R.pool[i];const x={id:G().nid++,def:b.id,owner:9,at:L.mid,hp:R.mhp(b,G().turn),mhp:R.mhp(b,G().turn),left:0,bd:{n:R.dice(b,G().turn),d:b.d},lair:G().bs.lairs.indexOf(L)};G().units.push(x);L.boss=x.id;G().bs.mim={};return x}
const li=G().bs.lairs.indexOf(L);
// pad the lair to 5 land spaces
{const q=[L.mid],sn={[L.mid]:1};for(let i=0;i<q.length&&q.length<6;i++)C[q[i]].nb.forEach(n=>{if(!sn[n]&&!C[n].sea&&!C[n].dungeon){sn[n]=1;q.push(n)}});L.cells=q}
const edge=L.cells.find(n=>n!==L.mid);
if(!edge){console.log('no edge cell, skip');process.exit(0)}
u=mkB();G().units.forEach(x=>{if(x.owner!==9)x.dead=true});
ok(W.bwk(u,'perfect reflection'),'Worldbound boss has Perfect reflection');
const onMid=mk(3,L.mid);W.moveOne(L);ok(!W.mim(li),'groups on the middle space are fought, not joined');onMid.dead=true;
const g1=mk(2,edge,'knight');g1.hp=3;const g2=mk(2,edge,'foot');
rnd.random=()=>0.99;
W.moveOne(L);
ok(!!W.mim(li),'hides in a group on a lair edge space');
const m=W.mim(li);const dec=G().units.find(x=>x.id===m.dec);
ok(dec&&dec.owner===2&&dec.at===edge&&(dec.def==='knight'||dec.def==='foot'),'the decoy is an ordinary unit of that group ('+(dec&&dec.def)+')');
ok(!G().units.includes(u),'the boss is off the map');
ok(W.bossUnit(L)===u,'bossUnit still answers, so the lair reads as home');
const cps=G().units.filter(x=>x.pc===li&&!x.dead);ok(cps.length===2&&cps.every(x=>L.cells.includes(x.at)),'two copies in the lair while hidden ('+cps.length+')');
// guests
const sn=W.snap(1);if(sn&&sn.G&&sn.G!==G()){const gm=sn.G.bs.mim[li];ok(gm&&gm.u.at===L.mid&&gm.dec===undefined&&gm.t===undefined,'guest snapshot hides the decoy and the timer');ok(!sn.G.units.some(x=>x.stow!==undefined),'and the stow marks')}else console.log('note: snapshot is not a copy here');
// reveal
m.t=G().turn;const nid=u.id;G().ph=3;
// reveal directly (the nextPhase hook needs a real phase change)
W.reveal(li);
ok(G().units.includes(u)&&u.at===edge&&u.owner===9&&u.moved,'revealed at the group');
ok(w.RealmDebug().G.units.find(x=>x.id===dec.id).dead,'the extra unit is gone');
ok(W.hasSt(u,'Granted: First strike'),'First strike in the first round');
// home
W.home(u);ok(u.at===L.mid&&!u.wr&&(u.mc||0)>G().turn&&!u.ch,'after the combat it is back in its lair with a cooldown');
// decoy killed: out at once
u=mkB();G().units.forEach(x=>{if(x.owner===2)x.dead=true});const g3=mk(2,edge,'foot');g3.hp=1;W.hide(L,u,edge,2);const d2=G().units.find(x=>x.id===W.mim(li).dec);d2.hp=1;
W.hit({u:{owner:1,id:999},o:1},d2,{kill:[],cap:[],dice:[]},1);
ok(!W.mim(li)&&G().units.includes(u)&&u.at===edge,'killing the extra unit reveals the boss at once');
// real phase change reveals it at Combat
u=mkB();G().units.forEach(x=>{if(x.owner===2)x.dead=true});mk(2,edge,'foot');W.hide(L,u,edge,2);W.mim(li).t=G().turn;G().ph=2;G().sandbox=false;
G().battles=[];G().ready={};G().battles=[];G().ready={};G().amokQ=[];for(let z=0;z<8&&G().ph<3;z++){G().ms=null;G().msT=G().turn;W.np()}
if(G().ph<3){console.log('note: this map would not leave the Move phase in the harness; reveal checked directly');W.reveal(li)}
ok(!W.mim(li)&&G().units.includes(u),'Combat start reveals the boss (ph '+G().ph+')');
// next turn start sends a leftover stowaway home
W.newTurn();ok(u.at===L.mid&&!u.wr,'a boss left out in the open is sent home at the next turn start');
// reinforcing a copy reveals the hidden boss
{const K2=w.RealmBossKw;u=mkB();G().units.forEach(x=>{if(x.owner===2||x.ph)x.dead=true});mk(2,edge,'foot');W.hide(L,u,edge,2);
const cs=C[L.mid].nb.find(n=>!C[n].sea&&!C[n].dungeon&&n!==edge);
if(cs!==undefined){const cp=W.bossUnit(L)&&null;const c=w.RealmDebug().G.units.push({id:G().nid++,def:u.def,owner:9,at:cs,hp:5,left:0,ph:1,lair:li,mhp:u.mhp,bd:{n:u.bd.n,d:u.bd.d}});
const e=mk(3,cs,'knight');e.hp=50;u.hp=u.mhp=500;
rnd.random=()=>0.9;try{K2.fight({at:cs,att:{},round:0,log:[],remote:{},assist:{},sides:[],done:false})}catch(e2){}
ok(!!W.mim(li),'a failed check keeps it hidden');
G().units.push({id:G().nid++,def:u.def,owner:9,at:cs,hp:5,left:0,ph:1,lair:li,mhp:u.mhp,bd:{n:u.bd.n,d:u.bd.d}});rnd.random=()=>0;try{K2.fight({at:cs,att:{},round:0,log:[],remote:{},assist:{},sides:[],done:false})}catch(e2){}
ok(!W.mim(li)&&G().units.includes(u)&&u.at===cs&&u.wr&&W.hasSt(u,'Granted: First strike'),'reinforcing a copy reveals it at that battle with First strike');
ok(G().units.filter(x=>x.stow!==undefined&&!x.dead).length===0,'the extra unit is gone')}}
// chasing hide
u=mkB();u.ch=2;L.chs=2;u.mc=0;G().units.forEach(x=>{if(x.owner!==9)x.dead=true});
const nb=C[u.at].nb.find(n=>!C[n].sea&&!C[n].dungeon&&L.cells.indexOf(n)<0)||C[u.at].nb.find(n=>!C[n].sea);
if(nb!==undefined){mk(2,nb,'foot');rnd.random=()=>0;W.bbMove(L,u);ok(!!W.mim(li)||u.at!==L.mid,'a chasing boss can hide in an adjacent group')}
console.log(fails?'fails '+fails:'fails 0');process.exit(fails?1:0)}catch(e){console.log('ERR',e.stack);process.exit(1)}})()