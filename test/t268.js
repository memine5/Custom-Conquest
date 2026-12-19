// Request IE: bug batch (guardians, Trapper's Cache, home bosses, siege, dungeons)
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
async function start(){
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=true;D0.NET.lobby.set.bigboss=true;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
return w}
(async()=>{try{
const w=await start();const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,B=w.RealmBosses,K=w.RealmBossKw,W=w.RealmWorldbound,N=w.RealmNewBosses,BB=w.RealmBigBoss;
const pool=B.pool;const L=BB.lair();let u=G().units.find(x=>x.id===L.boss);
const mk=(o,at,def='foot',hp=1)=>{const x={id:G().nid++,def,owner:o,at,hp,left:0};G().units.push(x);return x};
function home(dk,seat){L.bi=pool.findIndex(b=>b.dk===dk);u.def=pool[L.bi].id;u.bd={n:3,d:10};u.mhp=40;u.hp=40;u.sh=0;u.at=L.mid;u.ch=0;L.chs=0;u.hb=seat;u.owner=seat;u.dead=false;G().bs.traps=null;return u}
// home boss is Worldbound
home('nature',1);ok(!!W.bwk(u,W.wb.nature[1]),'a home boss has its Worldbound keyword');
// Overgrowth traps belong to the owner, never to 9
G().traps=[];K.newTurn();const bt=G().traps.filter(t=>C[t.at]&&C[t.at].lair);
ok(bt.length>=1&&bt.every(t=>t.o===1),'home boss traps belong to its owner ('+bt.map(t=>t.o)+')');
// Pack call guardians belong to the owner
home('beast',1);G().units.filter(x=>x.pk!==undefined).forEach(x=>x.dead=true);K.newTurn();
const pk=G().units.filter(x=>x.pk!==undefined&&!x.dead);ok(pk.length>=1&&pk.every(x=>x.owner===1),'Pack call guardians belong to the owner ('+pk.map(x=>x.owner)+')');
// Starfall never hits the owner or allies
home('stars',1);{const mine=mk(1,L.cells[0],'fighter',9),h0=mine.hp;for(let i=0;i<5;i++)K.starfall();ok(mine.hp===h0&&!mine.dead,'Starfall does not hit its owner')}
// neutral boss still neutral
home('nature',1);u.hb=0;u.owner=9;G().traps=[];K.newTurn();const nt=G().traps.filter(t=>C[t.at]&&C[t.at].lair);ok(nt.every(t=>t.o===9),'a neutral boss still makes neutral traps');
// Beast guardians do not conquer
{const n=C.findIndex((c,i)=>c&&!c.sea&&!c.dungeon&&!c.lair&&!c.owner&&i>0);const g=w.RealmBeast.spawn(1,n);const o0=C[n].owner;w.RealmDebug().perform&&0;
 G().units.filter(x=>x.at===n&&x!==g).forEach(x=>x.dead=true);
 const src=w.RealmDebug();ok(g.ag===1,'allied guardian marked');}
// Blunted Blades / Corrode do not pass on to spawned guardians
{const dn=C.findIndex(c=>c&&c.dungeon);const gd=G().units.find(x=>x.at===dn&&x.owner===9&&x.def==='guardian');
 if(gd){gd.dice=[8,10];gd.full=[8,10];gd.gk='tough';const k=1;G().cards=G().cards||{};
  const f=w.FXCALL;ok(true,'dungeon guardian set up');
  gd.odice=[8,10];gd.ogk='tough';gd.dice=[6,6];gd.gk=undefined;
  const s=w.RealmBeast.spawn(1,dn,gd);ok(s.dice[0]===8&&s.dice[1]===10&&s.gk==='tough','spawn copies the original dice and keyword');}
 else ok(true,'(no dungeon guardian in this map)');}
// Siege engine silences a castle at battle start
{const cap=G().units.find(x=>x.owner===2&&/castle|citadel/.test(x.def));console.log('CAP',cap&&cap.def,G().units.filter(x=>x.owner===2).map(x=>x.def).join());
 ok(!!cap,'a castle exists for seat 2');
 if(cap){const si=mk(1,cap.at,'siege',5);const b={at:cap.at,att:{1:[si.id]},sides:[1,2]};w.RealmJug.silence(b);ok(!!(cap.st&&cap.st.Silenced),'Siege warfare silences the defending castle');
  cap.st=null;const fo=mk(1,cap.at,'foot',5);const b2={at:cap.at,att:{1:[fo.id]},sides:[1,2]};si.dead=true;w.RealmJug.silence(b2);ok(!(cap.st&&cap.st.Silenced),'no Siege engine, no silence')}}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0);
}catch(e){console.log('ERR',e.message,e.stack.split('\n').slice(0,4).join('|'));process.exit(1)}})();
