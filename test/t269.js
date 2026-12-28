// Request IF: lock-in step text, Hoard keeper cap, Worldbound boss default, Sanctuary vs battles, slipstream, Divine Intervention order, Command card
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
async function start(){
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
const D0=w.RealmDebug();
const def=JSON.stringify(D0.NET.lobby.set);
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
w.__def=def;return w}
(async()=>{try{
const w=await start();const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,PH=w.RealmSim().PH;
const mk=(o,at,def='foot',hp=1)=>{const x={id:G().nid++,def,owner:o,at,hp,left:0};G().units.push(x);return x};
// 1 lock-in text
const lbl=()=>{D().api.render();return w.document.getElementById('nextph').textContent};
G().ph=PH.indexOf('Move');G().ms='prep';ok(/^Plan: Next Go$/.test(lbl()),'solo Move Plan: '+lbl());
G().ms='move';ok(/^Go: Next Combat( ?\d+ unmoved)?$/.test(lbl()),'solo Move Go: '+lbl());
G().ph=PH.indexOf('Combat');G().cs='prep';ok(/^Plan: Next Strike$/.test(lbl()),'solo Combat Plan: '+lbl());
G().cs='strike';ok(/^Strike: Next Conquest$/.test(lbl()),'solo Combat Strike: '+lbl());
G().cs=null;G().ph=PH.indexOf('Draw');ok(/^Next: /.test(lbl()),'other phases unchanged: '+lbl());
// 3 bigboss default
ok(JSON.parse(w.__def).bigboss===false,'Worldbound boss is off in the default lobby settings');
// 2 hoard keeper: capped at 20g
{const R=w.RealmTreasure,X=w.RealmTreasureC;G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
 const lnd=C.findIndex((c,n)=>!c.sea&&!c.dungeon&&c.owner===1);
 const give=(k,key)=>{const d=R.TDEF.find(x=>x.k===key);G().tr.hand[k]=[{row:d.row,k:key}];R.tSync()};
 G().tr.hand[1]=[];const i0=X.income(1);
 mk(1,lnd,'castle',20);
 const ds=[];for(let n=0;n<6;n++){const u=mk(1,lnd,'dragon',5);u.moved=false;ds.push(u)}
 G().tr.hand[1]=[];const i1=X.income(1);give(1,'dgold');const i2=X.income(1);
 ok(i2-i1===20,'6 Dragons that did not move give 20g, not 30g ('+(i2-i1)+')');
 ds.slice(2).forEach(u=>{u.dead=true});G().units=G().units.filter(u=>!u.dead);const i3=X.income(1);
 ok(i3-i1===10,'2 Dragons give 10g ('+(i3-i1)+')');G().tr.hand[1]=[];}
// 4 Sanctuary
const k1=1;const cap=G().units.find(u=>u.def==='castle'&&u.owner===1),cap2=G().units.find(u=>u.def==='castle'&&u.owner===2);
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const land=C.map((c,n)=>n).filter(n=>!C[n].sea&&!C[n].dungeon&&!C[n].cap);
const sp=land[0];const a=mk(1,sp),b=mk(2,sp);

const S=w.RealmSim();const con=()=>D().api.contested();
ok(con().indexOf(sp)>=0,'enemies on one space are contested');
G().fx=G().fx||{};G().fx.osn=[{t:G().turn,k:1,at:sp}];
ok(con().indexOf(sp)<0,'a space with Sanctuary this turn is not contested');
G().fx.osn=[{t:G().turn-1,k:1,at:sp}];ok(con().indexOf(sp)>=0,'an old Sanctuary does not count');
G().fx.osn=[];
// 6 Divine Intervention hits the cheapest units first
{const O=w.RealmOath,P=it=>D().perform(it),seat=1;P({a:'deck',deck:'oath'});
 G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
 const EN=land.find(n=>n!==sp&&!C[n].cap&&!G().units.some(u=>u.at===n));
 const cheap=mk(2,EN,'foot',1),big=mk(2,EN,'dragon',99);
 G().ph=PH.indexOf('Draw');G().cards.hand[seat]=[O.id('Sworn Oath')];P({a:'playfx',i:0,p:{}});
 O.st(seat).faith=6;G().ph=PH.indexOf('Any')>=0?G().ph:PH.indexOf('Move');G().cards.hand[seat]=[O.id('Divine Intervention')];
 const r=P({a:'playfx',i:0,p:{oa_mode:'hit',oa_en:EN}});
 ok(r==='','Divine Intervention strike plays '+r);
 ok(cheap.dead&&!big.dead&&big.hp<99,'the cheap unit dies first and the big one is hit after ('+cheap.dead+','+big.hp+')');}
// 5 slipstream
{const M=w.RealmMS;G().milestone=true;G().turn=12;ok(M.slip().length===0,'no slipstream before turn 15');
 G().turn=15;const E=M.slip();ok(E.length>0,'turn 15: slipstream edges exist ('+E.length+')');
 ok(E.every(e=>C[e[0]].sea&&C[e[1]].sea),'a slipstream only crosses sea spaces');
 G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
 const adj={};E.forEach(e=>{(adj[e[0]]=adj[e[0]]||[]).push(e[1]);(adj[e[1]]=adj[e[1]]||[]).push(e[0])});
 const st=Object.keys(adj).map(Number).find(n=>adj[n].length===1)??Number(Object.keys(adj)[0]);
 const dd={[st]:0},q=[st];for(let i=0;i<q.length;i++)(adj[q[i]]||[]).forEach(n=>{if(dd[n]===undefined){dd[n]=dd[q[i]]+1;q.push(n)}});
 const tg=Object.keys(dd).map(Number).find(n=>dd[n]===3);
 if(tg!==undefined){
  const ship=mk(1,st,'warship',3);ship.left=2;
  const r=S.computeReach({[ship.id]:true},1);
  ok(r&&r.dist[tg]!==undefined,'a ship with 2 move reaches a space 3 along the slipstream');
  G().turn=12;const r2=S.computeReach({[ship.id]:true},1);G().turn=15;
  ok(!r2||r2.dist[tg]===undefined||Object.keys(r.dist).length>Object.keys(r2.dist).length,'before turn 15 it reaches less ('+(r2&&r2.dist[tg])+')');
  ship.dead=true;G().units=G().units.filter(u=>!u.dead);
  const sea0=C.findIndex(c=>c.sea);
 } else ok(true,'(no 3-step slipstream on this map)');}
// 7 Command (Beast): orders
{const B=w.RealmBeast,P=it=>D().perform(it),seat=1,RF=w.RealmForge();P({a:'deck',deck:'beast'});
 G().turn=4;G().milestone=false;
 G().units=G().units.filter(u=>u.owner===9&&u.def!=='guardian'||u.def==='castle');
 const play=(p)=>{G().ph=PH.indexOf('Recruit');G().cards.hand[seat]=[B.id('Command')];return P({a:'playfx',i:0,p})};
  const lands=C.map((c,n)=>n).filter(n=>!C[n].sea&&!C[n].dungeon);
 const dist=(a)=>{const d={[a]:0},q=[a];for(let i=0;i<q.length;i++)C[q[i]].nb.forEach(n=>{if(d[n]===undefined&&!C[n].sea&&!C[n].dungeon){d[n]=d[q[i]]+1;q.push(n)}});return d};
 const comp=lands.map(n=>Object.keys(dist(n)).length);const big=Math.max(...comp);let own=lands[comp.indexOf(big)];
 {const dm=dist(own);own=Object.keys(dm).map(Number).sort((a,b)=>dm[b]-dm[a])[0]}
 const d0=dist(own);
 G().units=G().units.filter(u=>u.owner===9||u.owner===1);
 const far=lands.filter(n=>d0[n]>=2).sort((a,b)=>d0[b]-d0[a])[0];
 const gs=[B.spawn(seat,own),B.spawn(seat,own),B.spawn(seat,own)];
 ok(/allied guardians/.test(play({bt_gr:far,bt_od:'go',bt_tg:far})),'Command refuses a space without allied guardians');
 ok(/order/.test(play({bt_gr:own,bt_od:'nope',bt_tg:far})),'Command refuses an unknown order');
 // go to a space
 {const r=play({bt_gr:own,bt_od:'go',bt_tg:far});ok(r==='','Command: go to a space '+r+' far='+far)}
 ok(gs.every(u=>u.ord&&u.ord.t==='go'&&u.ord.at===far),'every guardian of the group got the order');
 B.moveAll();ok(gs.every(u=>d0[u.at]!==undefined&&d0[u.at]>0&&u.moved),'they walk towards it');
 for(let i=0;i<30&&!gs.every(u=>u.at===far);i++){gs.forEach(u=>{u.moved=false});B.moveAll()}
 ok(gs.every(u=>!u.ord),'they arrive, and the order is done');gs.forEach(u=>{u.at=far});
 const foeN=mk(2,lands.find(n=>d0[n]>=1&&n!==far&&n!==own),'foot',3);
 gs.forEach(u=>{u.moved=false});B.moveAll();ok(gs.some(u=>u.at!==far),'then they hunt again');gs.forEach(u=>{u.at=far;delete u.tg});
 // hunt
 ok(play({bt_gr:far,bt_od:'hunt',bt_tg:foeN.at})==='','Command: hunt a group');
 ok(gs.every(u=>!u.ord&&u.tg&&u.tg.ids.includes(foeN.id)),'hunt clears the old order and sets the target');
 // defend
 const dfd=far;ok(play({bt_gr:far,bt_od:'def',bt_tg:dfd})==='','Command: defend a space');
 ok(gs.every(u=>u.ord&&u.ord.t==='def'&&!u.tg),'defend sets the order');
 const dd=dist(dfd);const near=lands.find(n=>dd[n]===2&&n!==foeN.at);
 foeN.at=near;gs.forEach(u=>{u.moved=false});B.moveAll();
 ok(gs.every(u=>u.at!==dfd&&dd[u.at]!==undefined&&dd[u.at]<=2&&dd[u.at]>=1),'defenders go out to an enemy group within 2 spaces');
 foeN.dead=true;G().units=G().units.filter(u=>!u.dead);
 for(let i=0;i<30&&!gs.every(u=>u.at===dfd);i++){gs.forEach(u=>{u.moved=false});B.moveAll()}
 ok(gs.every(u=>u.at===dfd),'with no enemies near they walk back');
 // scatter
 const f1=mk(2,lands.find(n=>dd[n]===3),'foot',3),f2=mk(2,lands.find(n=>dd[n]===4&&n!==f1.at)||lands.find(n=>dd[n]>=5),'foot',3);
 ok(play({bt_gr:dfd,bt_od:'scat',bt_tg:''})==='','Command: scatter');
 const tids=gs.map(u=>u.tg&&u.tg.ids[0]);
 ok(tids.every(Boolean)&&tids.includes(f1.id)&&tids.includes(f2.id),'scatter sends them after different enemy groups ('+tids+')');
 const keep=G().units.slice();G().units=G().units.filter(u=>u.owner===9||u.owner===1);
 ok(/no enemy/.test(play({bt_gr:dfd,bt_od:'scat',bt_tg:''})),'scatter needs an enemy group');G().units=keep.filter(u=>u!==f1&&u!==f2);
 // attack a dungeon
 let dn=C.findIndex(c=>c.dungeon);if(dn<0){dn=C.map((c,n)=>n).filter(n=>!C[n].sea&&!C[n].cap&&C[n].nb.filter(w=>!C[w].sea).length>=2).slice(-1)[0];C[dn].dungeon=true}
 const dnb=C[dn].nb.find(n=>!C[n].sea&&!C[n].dungeon);
 gs.forEach(u=>{u.at=dnb;u.moved=false;delete u.tg;delete u.ord});
 RF.purge();RF.spawnGuardians(dn,2);
 ok(play({bt_gr:dnb,bt_od:'dun',bt_tg:dn})==='','Command: attack a dungeon');
 B.moveAll();ok(gs.every(u=>u.at===dn),'the guardians walk into the dungeon');
 // the dungeon guardians fall: the reward goes to the owner and the group steps out
 G().dd=null;/* without Dungeon depths */const g0=G().gold[seat];G().units.filter(u=>u.at===dn&&u.owner===9).forEach(u=>{u.dead=true});RF.purge();
 RF.dungeons(dn);
 ok(G().gold[seat]>g0,'the owner gets the dungeon reward ('+(G().gold[seat]-g0)+')');
 ok(gs.every(u=>!u.dead&&u.at!==dn&&!C[u.at].dungeon),'the guardians step out of the dungeon');
 B.moveAll();ok(gs.every(u=>!u.ord),'the order is gone once the dungeon is cleared');
}
process.exit(fails?1:0)}catch(e){console.log('FAIL exception',e&&e.stack||e);process.exit(1)}})();
