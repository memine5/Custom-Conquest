// Request ES: boss HP survives Conquest, Big satchel with No deck, castle never batched, manned guns on mixed stacks,
// no send offer after beating a chasing boss, guardians are not the chase sender's allies, the sender's allies are free,
// one hit pick covers a whole enemy stack.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function start(bb,nob){
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=!nob;if(bb)D0.NET.lobby.set.bigboss=true;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
return w}
(async()=>{try{
// ---- 1. boss HP survives the Conquest heal and growth adds to current HP
{const w=await start(false);const D=()=>w.RealmDebug(),G=()=>D().G,B=w.RealmBosses;
const b=B.unit(G().bs.lairs[0]);G().turn=12;B.newTurn();const m=b.mhp;b.hp=m-3;
w.RealmIllusion().conquest();ok(b.hp===m-3&&b.mhp===m,'a boss keeps its HP through the Conquest heal ('+b.hp+'/'+b.mhp+')');
const m0=b.mhp,h0=b.hp;G().turn=15;B.newTurn();ok(b.mhp>m0&&b.hp>=h0+(b.mhp-m0),'growth adds to current HP ('+h0+' -> '+b.hp+', max '+m0+' -> '+b.mhp+')');
const f={id:G().nid++,def:'foot',owner:1,at:0,hp:1,left:2};f.hp=0.5;}
// ---- 2/3. Big satchel with No deck, castle not batched
{const w=await start(false);const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells;
const k=1;const C2=D().G.cards;
w.RealmDebug().NET&&0;
const dk=D().G.cards&&D().G.cards.deck;if(dk)dk[k]='none';
const t0=w.RealmTreasure&&w.RealmTreasure.tmax?w.RealmTreasure.tmax(k):null;
G().tr=G().tr||{hand:[]};(G().tr.hand[k]=G().tr.hand[k]||[]);
const before=w.RealmTreasure.tmax(k);G().tr.hand[k].push({row:'cards',k:'hand2'});
const after=w.RealmTreasure.tmax(k);ok(after===before+2,'Big satchel adds 2 Treasure spaces with No deck ('+before+' -> '+after+')');
G().gold[k]=500;G().tr.hand[k].push({row:'castle',k:'castle2'});
const own=C.map((c,n)=>n).filter(n=>!C[n].sea&&C[n].owner===k&&!G().units.some(u=>u.def==='castle'&&u.at===n));
const e=D().perform({a:'buyN',def:'castle',at:own[0],as:k});
ok(G().units.filter(u=>u.def==='castle'&&u.owner===k&&u.at===own[0]).length===1,'a Castle is bought one at a time even if a batch intent arrives');}
// ---- 5. manned guns with a mixed stack
{const w=await start(false);const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,P=D().perform;const land=n=>!C[n].sea;
const s=C.findIndex((c,n)=>c.sea&&!c.dungeon&&c.nb.some(x=>land(x)));const t=C[s].nb.find(x=>land(x));G().ph=w.RealmSim().PH.indexOf('Move');G().turn=2;
C[t].owner=2;const add=(def,o,at,extra)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:5,left:4},extra||{});G().units.push(u);return u};
add('foot',2,t);const ships=[add('warship',1,s),add('warship',1,s)];
for(let i=0;i<5;i++)add('foot',1,s,{on:ships[0].id});
const ids={};ships.forEach(x=>ids[x.id]=true);
const e=P({a:'move',ids,to:t,atk:0,as:1});
ok(e===''&&ships[0].mg&&ships[0].mg.at===t&&!ships[1].mg&&ships.every(x=>x.at===s),'a stack with one manned ship declares with the manned ship only ('+e+')');}
// ---- 6/7/8. chasing boss
{const w=await start(true,true);const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,B=w.RealmBigBoss;
G().ally=[[1,3]];B.send(1,2);const L=B.lair(),u=G().units.find(x=>x.id===L.boss);
ok(B.allied(9,1)&&B.allied(3,9),'the chasing boss is allied to the sender and the sender’s ally');ok(!B.allied(9,2)&&!B.allied(9,4),'not to the chased kingdom or others');
// a seat with a unit in a dungeon is not allied to owner 9
const dc=C.findIndex(c=>c.dungeon);
if(dc>=0){const f={id:G().nid++,def:'foot',owner:1,at:dc,hp:3,left:2};G().units.push(f);ok(!B.allied(1,9),'a unit in a dungeon: not allied to the guardians');G().units=G().units.filter(x=>x!==f);}
else ok(false,'the map has a dungeon');
const X=C.map((c,i)=>i).filter(n=>!C[n].sea&&!C[n].cap&&!C[n].dungeon&&C[n].nb.some(m=>!C[m].sea))[5];u.at=X;const nb=C[X].nb.find(m=>!C[m].sea);
G().ph=w.RealmSim().PH.indexOf('Move');G().turn=2;
const a3={id:G().nid++,def:'foot',owner:3,at:X,hp:3,left:3};G().units.push(a3);const idm={};idm[a3.id]=true;
const r=w.RealmSim().computeReach(idm,3);ok(r&&r.dist[nb]>0,'the sender’s ally can leave a space with the chasing boss');
G().units=G().units.filter(x=>x!==a3);const a2={id:G().nid++,def:'foot',owner:2,at:X,hp:3,left:3};G().units.push(a2);const i2={};i2[a2.id]=true;
const r2=w.RealmSim().computeReach(i2,2);ok(!(r2&&r2.dist[nb]>0),'the chased kingdom is still pinned');
// beating it while chasing: no new offer
u.hp=0;u.dead=true;G().bs.lk[u.id]=4;
const C0=w.RealmDebug().G;w.RealmBosses.newTurn&&w.RealmBosses.newTurn();
ok(!(G().bs.bt&&G().bs.bt[4]),'beating the chasing boss opens no "send it" choice');}
// ---- 10. one pick covers a whole enemy stack
{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(600);
w.Element.prototype.animate=function(){return {cancel(){},finish(){},onfinish:null,finished:Promise.resolve()}};
w.HTMLCanvasElement.prototype.getContext=function(){return new Proxy({}, {get:(t,k)=>k in t?t[k]:(k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{}),set:(t,k,v)=>{t[k]=v;return true}})};
const D=()=>w.RealmDebug(),G=()=>D().G,c=D().cells;D().api.showScreen('game');
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const X=c.map((cc,i)=>i).filter(n=>!c[n].sea&&!c[n].dungeon&&!c[n].cap&&!G().units.some(u=>u.at===n))[3];
const ad=(def,o)=>{G().units.push({id:G().nid++,def,owner:o,at:X,hp:20,left:3})};
for(let i=0;i<30;i++){ad('dragon',1);ad('fighter',1);ad('dragon',2);ad('fighter',2)}
G().turn=1;G().ph=w.RealmSim().PH.indexOf('Combat');
const bb={at:X,att:{1:1},round:0,log:[],done:false,sides:[1,2],remote:{},assist:{},flk:{1:1,2:1}};G().battles=[bb];G().cs='prep';G().csT=1;
D().perform({a:'ready',as:1});D().perform({a:'ready',as:2});
let picks=0,p0=0;
for(let i=0;i<60&&picks<80;i++){await sleep(100);const b3=G().battles[0];if(!b3||b3.done)break;
 if(G().rwin)G().rwin.need.forEach(k=>D().perform({a:'rwgo',as:k,at:X}));
 if(b3.pk){picks++;if(b3.round===0)p0++;const o=b3.pk.opts[0];D().perform({a:'hitpick',as:b3.pk.o,at:X,o:o.o,d:o.d})}}
ok(p0>0&&p0<=4,'one pick covers a whole stack: '+p0+' picks in round 1 for 60 attackers each side');}
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
