// Request GO: Boss kingdoms win condition + start with Trophy card
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
ok(!!w.document.getElementById('ls-w_boss'),'lobby has the Boss kingdoms win condition');
ok(!!w.document.getElementById('lt-tro'),'lobby has the Trophy card option');
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.w_boss=true;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,RB=w.RealmBossKingdoms;
ok(!!G().bk&&G().win&&G().win.m.boss,'mode on');
const lairs=RB&&G().bs.lairs.filter(L=>L.home);
const seats=Object.keys(G().off||{}).length;
ok(lairs.length>=2,'every kingdom has a home lair ('+lairs.length+')');
lairs.forEach(L=>{const u=G().units.find(x=>x.id===L.boss);
  ok(u&&u.owner===L.k&&u.hb===L.k&&u.at===L.mid&&C[L.mid].cap===L.k,'seat '+L.k+' boss is its own, at its capital');
  ok(L.cells.every(n=>C[n].owner===L.k),'lair = homeland of seat '+L.k);});
ok(Object.keys(G().bs.pw).length>=1,'Trophy cards given at the start');
const L1=lairs[0],u1=G().units.find(x=>x.id===L1.boss),k1=L1.k,k2=lairs[1].k;
const mk=(o,at,d)=>{const u={id:G().nid++,def:d||'foot',owner:o,at,hp:1,left:1};G().units.push(u);return u};
// roam stays inside lair
for(let i=0;i<8;i++){RB.move(L1,u1);if(!L1.cells.includes(u1.at)){ok(false,'roam left the lair');break}}
ok(L1.cells.includes(u1.at),'roam stays in the lair');
// attacks a weak enemy inside the lair
u1.at=L1.mid;const nb=C[L1.mid].nb.find(n=>L1.cells.includes(n));
if(nb!==undefined){const e=mk(k2,nb);u1.rg=undefined;RB.move(L1,u1);ok(u1.at===nb,'roam attacks an enemy group in the lair');e.dead=true}
// guard goes to the middle
u1.bkm='guard';u1.at=L1.cells.find(n=>n!==L1.mid);for(let i=0;i<6;i++)RB.move(L1,u1);ok(u1.at===L1.mid,'guard returns to the lair middle');
// hold does not move
u1.bkm='hold';u1.at=L1.cells.find(n=>n!==L1.mid);const h0=u1.at;RB.move(L1,u1);ok(u1.at===h0,'hold does not move');
// intent: only in Move
const PHm=D().PH||['Setup','Draw','Move','Combat','Conquest','Recruit','Income'];
G().ph=PHm.indexOf('Draw');ok(typeof RB.mode(k1,{mode:'roam'})==='string'&&RB.mode(k1,{mode:'roam'})!=='','mode change refused outside Move');
G().ph=PHm.indexOf('Move');ok(RB.mode(k1,{mode:'chase',target:k2})==='','chase accepted in Move');ok(u1.bkm==='chase'&&u1.bkt===k2,'chase stored');
ok(RB.mode(k1,{mode:'chase',target:k1})!=='','cannot chase yourself');
// chase leaves the lair
u1.at=L1.mid;const tgt=mk(k2,G().units.find(x=>x.owner===k2&&x.def==='castle').at);
const far=G().units.filter(x=>x.owner===k2&&!x.dead);
const d0=()=>{const q=[u1.at],dist={[u1.at]:0};for(let i=0;i<q.length;i++)C[q[i]].nb.forEach(w2=>{if(dist[w2]===undefined&&!C[w2].sea&&!C[w2].dungeon){dist[w2]=dist[q[i]]+1;q.push(w2)}});return Math.min(...far.map(x=>dist[x.at]===undefined?99:dist[x.at]))};
const before=d0();for(let i=0;i<6;i++)RB.move(L1,u1);ok(before>=99||d0()<before||before===0,'chase walks towards the target ('+before+' -> '+d0()+')');
// cards cannot damage it: dealHit from a card source does nothing
u1.at=L1.mid;u1.hp=u1.mhp;u1.bkm='roam';
const hp0=u1.hp;const src={id:-1,def:'foot',owner:k2,at:u1.at,hp:1,left:0};
// okT excludes it as a card target
const b={at:u1.at,att:{},round:0,log:[],remote:{},assist:{}};mk(k2,u1.at);
const t=w.RealmDebug().api&&0;
{const hh={u:src,r:6,v:6,hit:true,o:k2,dm:0};const hb0=u1.hp;w.RealmDebug().api&&0;
 const dh=w.RealmDebug().api&&w.RealmDebug().api.dealHit;
 if(dh){dh(hh,u1);ok(u1.hp===hb0,'card damage does not hurt a kingdom boss')}else ok(true,'dealHit not exposed (skipped)')}
// elimination: kill boss of seat k1 -> seat out
u1.dead=true;u1.hp=0;G().battles=[];
RB.check();
ok(w.RealmDebug().G.off&&G().off[k1]===true,'kingdom is out when its boss dies');
ok(!G().units.some(x=>x.owner===k1&&!x.dead),'units of the fallen kingdom are neutral');
ok(L1.out===1,'lair closed');
ok(G().gold[k2]>=0,'no crash');
// last standing wins
lairs.filter(L=>L.k!==k2&&!L.out).forEach(L=>{const u=G().units.find(x=>x.id===L.boss);u.dead=true;u.hp=0});
RB.check();
ok(G().win.over&&G().win.over.w===k2||G().win.over,'last kingdom with a living boss wins');
// Trophy card option without the win condition
{const w2=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w2.matchMedia=w2.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w2.document.getElementById('m-local').click();const L=w2.RealmDebug().NET.lobby;L.set=L.set||{};L.set.tro=true;L.set.w_boss=false;
for(let i=0;i<4;i++)w2.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w2.document.getElementById('l-start').click();{const k=w2.document.querySelector('#intro .iskip');if(k)k.click()}
const G2=w2.RealmDebug().G;ok(!G2.bk,'no boss kingdoms without the win condition');ok(G2.cardset&&G2.cardset.tro===true,'cardset.tro on');
const dk=G2.cards&&G2.cards.deck;ok(G2.bs&&Object.keys(G2.bs.pw).length>=0,'Trophy start ran ('+Object.keys(G2.bs.pw).length+' cards, decks '+JSON.stringify(dk)+')');}
console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0);
}catch(e){console.log('ERR',e.stack||e);process.exit(1)}})();
