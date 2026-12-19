// Request EN: boss fixes (Starfall picture, Reflect spread, Bulwark ring), Plan step always, keyword wording, no boss move line
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=true;D0.NET.lobby.set.bigboss=false;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById("l-start").click();{const k=w.document.querySelector("#intro .iskip");if(k)k.click()}
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,B=w.RealmBosses,K=w.RealmBossKw;
const L=G().bs.lairs;
function as(i,dk){const l=L[i],u=B.unit(l);l.bi=B.pool.findIndex(b=>b.dk===dk);u.def=B.pool[l.bi].id;u.mhp=B.mhp(B.pool[l.bi],G().turn);u.hp=u.mhp;u.bd={n:B.dice(B.pool[l.bi],G().turn),d:B.pool[l.bi].d};u.at=l.mid;return u}
const mk=(o,at,def='foot')=>{const u={id:G().nid++,def,owner:o,at,hp:1,left:0};G().units.push(u);return u};
// Starfall queues the Meteor shower picture
as(0,'arcana');G().fx=G().fx||{};G().fx.tq=[];mk(1,L[0].cells[0]);mk(1,L[0].cells[1]);
for(let i=0;i<5&&!(G().fx.tq||[]).length;i++)K.starfall();
const q=(G().fx.tq||[]);ok(q.length>0&&q.every(e=>e.cid==='stars-meteor-shower'&&e.q&&e.q.s_hit===e.at[0]&&e.x&&e.x.h>=1),'Starfall queues the Meteor shower effect '+q.length);
// Reflect copies spread over the lair
const rf=as(2,'illusion');const cps=()=>G().units.filter(u=>u.ph&&u.lair===rf.lair&&!u.dead);
G().turn++;K.newTurn();const n1=new Set(cps().map(u=>u.at)).size;ok(cps().length===2&&n1===2,'two new copies stand on two different spaces '+n1);
const sp=L[2].cells.length;
for(let i=0;i<4;i++){G().turn++;K.newTurn()}
const used=new Set(cps().map(u=>u.at));ok(L[2].cells.every(n=>n===rf.at||used.has(n)),'the copies fill out the whole lair ('+used.size+'/'+sp+')');
ok(cps().every(u=>L[2].cells.includes(u.at)),'copies stay in the lair');
// Bulwark covers the neighbours
const bw=as(1,'stone');bw.shm=K.shield(G().turn);bw.sh=bw.shm;G().ph=w.RealmSim().PH.indexOf('Move');
const nb=C[bw.at].nb[0],far=C.findIndex((c,n)=>n!==bw.at&&!C[bw.at].nb.includes(n)&&!c.sea&&!c.dungeon);
const a=mk(2,far);const msgIn=K.move(far,nb,2);ok(/covers that space/.test(msgIn||''),'enemies can not enter a space next to the boss: '+msgIn);
const b2=mk(2,nb);const msgOut=K.move(nb,bw.at,2);ok(/holds this space/.test(msgOut||''),'enemies in an adjacent space can not leave: '+msgOut);
bw.sh=0;const m3=K.move(far,nb,2);ok(!/covers that space/.test(m3||''),'broken shield lets them in');
// keyword wording
const kws=w.RealmKW?w.RealmKW():[];const tx=n=>(kws.find(x=>(x.n||x[0]||'').toLowerCase()===n)||{});
const text=n=>{const x=tx(n);return x.d||x.t||x[1]||''};
ok(/^When attacking nullify/.test(text('siege warfare')),'Siege warfare text: '+text('siege warfare'));
ok(/^When defending gain/.test(text('battlement')),'Battlement text: '+text('battlement'));
// Plan step always
// Plan step always comes first in Move, even with no Move card in hand
G().ph=1;G().turn=G().turn+1;G().ms=null;G().msT=0;D().perform({a:'next'});
ok(w.RealmSim().PH[G().ph]==='Move'?G().ms==='prep':true,'Move starts with the Plan step ('+G().ms+', phase '+G().ph+')');
console.log(fails?'fails '+fails:'fails 0');process.exit(fails?1:0)}catch(e){console.log('ERR',e.stack);process.exit(1)}})()
