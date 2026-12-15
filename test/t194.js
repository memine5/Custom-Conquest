// Request DY: the Worldbound boss
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
async function start(big){
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=true;if(big)D0.NET.lobby.set.bigboss=true;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById("l-start").click();{const k=w.document.querySelector("#intro .iskip");if(k)k.click()}
return w}
(async()=>{try{
let w=await start(false);let D=()=>w.RealmDebug(),G=()=>D().G;
ok(!w.RealmBigBoss.lair(),'toggle off: no Worldbound boss');
w=await start(true);D=()=>w.RealmDebug();G=()=>D().G;const C=D().cells,B=w.RealmBigBoss,R=w.RealmBosses;
const L=B.lair();ok(!!L&&L.big,'toggle on: a Worldbound boss lair exists');
const u=G().units.find(x=>x.id===L.boss);const pool=R.pool[L.bi];
ok(u&&u.mhp===R.mhp(pool,G().turn)&&u.mhp>=Math.round(pool.hp*0.6*2),'Worldbound boss has double max HP ('+u.mhp+')');
ok(u.bd.n===R.dice(pool,G().turn)&&u.bd.n>=Math.round(pool.n*0.8*1.5)-1,'and 50% more dice ('+u.bd.n+')');
const others=G().bs.lairs.filter(x=>!x.big).map(x=>x.bi);ok(!others.includes(L.bi),'its boss is not used by any lair');
ok(u.at===L.mid&&C[L.mid].lair===G().bs.lairs.indexOf(L)+1,'it sits in the centre lair');
// beaten in the centre: gold, artifact, trophy, target choice
const g0=G().gold[1];u.dead=true;u.hp=0;G().bs.lk[u.id]=1;
G().bs.pw[L.nm]=0;R.rewards();
ok(G().gold[1]===g0+Math.round(100*R.str(G().turn)),'beating it pays 100g scaled');
ok(Object.values(G().bs.pw).includes(1),'and gives its Trophy card');
const ch=G().cards.chc&&G().cards.chc[1];ok(ch&&ch.kind==='bbtarget'&&ch.opts.length===3,'the winner is offered the other 3 players');
ok(/Choose who the Worldbound boss/.test(D().applyIntent(1,{a:'ready',as:1})||''),'cannot lock in before choosing');
// ally pick breaks the alliance
G().ally=[[1,2]];D().applyIntent(1,{a:'chcpick',as:1,j:ch.opts.findIndex(o=>o.v===2)});
ok(!(G().ally||[]).some(p=>p[0]===1&&p[1]===2),'sending it after an ally breaks the alliance');
const u2=G().units.find(x=>x.id===L.boss&&!x.dead);ok(u2&&u2.ch===2&&u2.at===L.mid,'the Worldbound boss is back at the centre and chasing player 2');
// chase: half move, closest unit, no heal
const mk=(o,at,def='foot')=>{const x={id:G().nid++,def,owner:o,at,hp:1,left:0};G().units.push(x);return x};
const hops=(a,b)=>{const d={[a]:0},q=[a];for(let i=0;i<q.length;i++)C[q[i]].nb.forEach(x=>{if(d[x]===undefined&&!C[x].sea){d[x]=d[q[i]]+1;q.push(x)}});return d[b]};const capC=C.findIndex(c=>c.cap===2);u2.hp=Math.max(1,u2.mhp-5);const hp0=u2.hp;
const ok2=hops=>0;const from=u2.at;L.cells.length;const reach=hops(from,capC)!==undefined;B.move(L,u2);ok(!reach||u2.at!==from,'chasing: it moves towards player 2 (or heads home when unreachable)');if(!u2.ch){ok(!reach,'unreachable by land: it gave up and heads home');console.log(fails?'fails '+fails:'fails 0');process.exit(fails?1:0)}
const hopsX=(a,b)=>{const d={[a]:0},q=[a];for(let i=0;i<q.length;i++)C[q[i]].nb.forEach(x=>{if(d[x]===undefined&&!C[x].sea){d[x]=d[q[i]]+1;q.push(x)}});return d[b]};
const hopsS=(a,b)=>{const d={[a]:0},q=[a];for(let i=0;i<q.length;i++)C[q[i]].nb.forEach(x=>{if(d[x]===undefined){d[x]=d[q[i]]+1;q.push(x)}});return d[b]};
ok(!reach||hopsS(from,u2.at)<=Math.max(1,Math.ceil(R.pool[L.bi].mv/2)),'at most half its move ('+hopsS(from,u2.at)+')');
G().turn+=1;B.newTurn();ok(u2.hp===hp0,'it does not heal while chasing');
// chasing boss beaten: no trophy
G().bs.pw[L.nm]=0;u2.dead=true;u2.hp=0;G().bs.lk[u2.id]=3;const g3=G().gold[3];R.rewards();
ok(G().gold[3]===g3+Math.round(100*R.str(G().turn))&&G().bs.pw[L.nm]===0,'beaten while chasing: gold only, no Trophy card');
const ch3=G().cards.chc&&G().cards.chc[3];ok(!(ch3&&ch3.kind==='bbtarget'),'beating a chasing boss gives no choice to send it again');
G().bs.lairs.forEach(l=>{if(l.big){l.resp=0;}});B.offer(3,L);D().applyIntent(3,{a:'chcpick',as:3,j:0});
// capital destroyed: walks home
const u3=G().units.find(x=>x.id===L.boss&&!x.dead);ok(u3&&u3.ch>0,'chasing again');
if(!u3.ch){console.log('ok (target unreachable by land, chase skipped)');process.exit(fails?1:0)}const tq=u3.ch;G().units.forEach(x=>{if(x.owner===tq&&x.def==='castle')x.dead=true});u3.at=C[L.mid].nb[0];B.move(L,u3);
ok(!u3.ch&&!L.chs,'capital destroyed: the chase ends and it heads home');
for(let i=0;i<12&&u3.at!==L.mid;i++)B.move(L,u3);ok(u3.at===L.mid&&!u3.home,'it reaches the centre and stops');
console.log(fails?'fails '+fails:'fails 0');process.exit(fails?1:0)}catch(e){console.log('ERR',e.stack);process.exit(1)}})()
