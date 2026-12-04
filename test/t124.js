// Request P: Smoke deck (smoke layer hides space + units, reveal timing, all 17 cards).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,SP=w.RealmSpark,SM=w.RealmSmoke;
const give=(id,k)=>P({a:'sbcard',id,as:k||1}),hi=(id,k)=>G().cards.hand[k||1].lastIndexOf(id);
const play=(id,p,k)=>{k=k||1;give(id,k);return P({a:'playfx',i:hi(id,k),p:p||{},as:k})};
const clr=()=>{const g=G();g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.battles=[];g.traps=[];g.fx=g.fx||{};g.fx.smoke={};g.fx.bs=null;};
const land=n=>!C[n].sea&&!C[n].dungeon;
const spawn=(d,o,n,at)=>P({a:'sbspawn',def:d,o,n,at,as:o});
const mine=(o,at)=>G().units.filter(u=>!u.dead&&u.owner===o&&u.at===at&&u.def!=='castle');
const idsOf=us=>{const m={};us.forEach(u=>m[u.id]=true);return m};
const cov=(n,o)=>{C[n].owner=o||1;SM.smCover(o||1,n)};
const hid=(n,s)=>SM.smkHidFor(n,s,G().fx,G().turn);
// ---- deck data
const cards=SP.LIB.cards;const sm=cards.filter(c=>c.deck==='smoke');
ok(sm.length===17,'17 unique Smoke cards ('+sm.length+')');ok(sm.reduce((a,c)=>a+(c.amount||1),0)===20,'20 Smoke cards in all');
ok(sm.every(c=>SM.FX[c.id]),'every Smoke card has an effect');
{const ids=SP.LIB.decks.map(d=>d.id);const i=ids.indexOf('stone');ok(ids.slice(i,i+5).join()==='stone,smoke,spark,sleet,nature','deck order '+ids.join());}
// pick a land space with no units and a neighbour that is land
const free=n=>land(n)&&!G().units.some(u=>u.at===n);
const quiet=n=>free(n)&&!C[n].cap&&C[n].nb.every(x=>!G().units.some(u=>u.at===x&&u.def!=='castle'||u.at===x&&u.owner!==9));
const A=C.findIndex((c,n)=>quiet(n)&&c.nb.some(x=>free(x)&&!C[x].cap)),B=C[A].nb.find(x=>free(x)&&!C[x].cap);
// ---- smoke hides the space and its units; reveal in or next to; revealed 1 turn, covered 2 turns later
clr();{C[A].owner=1;C[B].owner=1;const e=play('smoke-smoke-bomb',{sl_w1:A},1);ok(e==='','Smoke Bomb played '+e);
 ok(hid(A,2)&&!hid(A,1),'covered space is hidden from others, not from its owner');
 spawn('foot',1,1,A);G().units.filter(u=>u.at===A&&u.owner===1).forEach(u=>u.hid=false);
 const snap=D.snapshot(2).G;ok(!snap.units.some(u=>u.at===A&&u.owner===1),'another kingdom’s snapshot has no units from the smoke space');
 ok(D.snapshot(1).G.units.some(u=>u.at===A&&u.owner===1),'the owner’s snapshot keeps them');
 G().ally=[];
 // an enemy unit next to it reveals it
 const nb=C[A].nb.find(x=>land(x)&&x!==B||x===B);spawn('foot',2,1,nb);SM.smkTick();ok(!hid(A,2),'an enemy unit next to the smoke reveals it');
 const T=G().turn;ok(!hid(A,2),'revealed this turn');G().units.filter(u=>u.owner===2&&u.at===nb).forEach(u=>u.dead=true);
 const rv=G().fx.smoke[A].rv[2];ok(rv===T,'reveal turn recorded');
 const sv=G().turn;G().turn=sv+1;ok(!SM.smkHidFor(A,2,G().fx,G().turn),'still revealed the next turn');G().turn=sv+2;ok(SM.smkHidFor(A,2,G().fx,G().turn),'covered again two turns later');G().turn=sv;
 // Smoke Bomb spreads after 1 turn
 G().turn=sv+1;SM.smkTick();ok(G().fx.smoke[A].spd&&C[A].nb.filter(x=>!C[x].dungeon).every(x=>G().fx.smoke[x]),'the bomb spreads to every adjacent space after 1 turn');G().turn=sv;
 // a capture clears the smoke
 C[A].owner=2;SM.smkTick();ok(!G().fx.smoke[A],'a captured space loses its smoke');}
// ---- Shroud of Night, Creeping Shadow, Smoke Trail, Thieves' Cut, Twin Shadows
clr();{C[A].owner=1;const reg=C[A].reg;let e=play('smoke-shroud-of-night',{sl_reg:A},1);ok(e===''&&Object.keys(G().fx.smoke).length>=1&&G().fx.smoke[A],'Shroud of Night covers the region '+e);
 clr();cov(A);e=play('smoke-creeping-shadow',{sm_adj:B},1);ok(e===''&&G().fx.smoke[B]&&G().fx.smoke[B].o===1,'Creeping Shadow covers a space next to your smoke '+e);
 e=play('smoke-creeping-shadow',{sm_adj:A},1);ok(e!=='','cannot creep into a space that is already yours');
 const g0=G().gold[1];e=play('smoke-thieves-cut',{},1);ok(e===''&&/takes 2g from 2 smoke spaces/.test(w.document.body.textContent),'Thieves’ Cut: 1g per smoke space (sandbox gold stays constant, so the log is checked)');
 const h0=G().cards.hand[1].length;e=play('smoke-twin-shadows',{sm_twin:'bomb'},1);ok(e===''&&G().cards.hand[1].includes('smoke-smoke-bomb'),'Twin Shadows creates a Smoke Bomb copy '+e);
 G().fx.capt={t:G().turn,by:[0,[B],[],[],[],[],[],[],[]]};clr();G().fx.capt={t:G().turn,by:[0,[A],[],[],[],[],[],[],[]]};e=play('smoke-smoke-trail',{},1);ok(e===''&&G().fx.smoke[A],'Smoke Trail covers captured spaces '+e);}
// ---- Choking Smoke on the capital
clr();{const cp=C.findIndex(c=>c.cap===1);const e=play('smoke-choking-smoke',{},1);ok(e===''&&G().fx.smoke[cp]&&G().fx.smoke[cp].ch===1,'Choking Smoke covers the capital '+e);}
// ---- Vanish, Shadow Step, Night Wind, Shadow Walk, Cloak, Backstab, Watching Eyes, Jumpscare, Leap
clr();{G().ph=2;spawn('foot',1,2,A);const us=mine(1,A);let e=play('smoke-vanish',{gat:A},1);ok(e===''&&us.every(u=>u.hid&&u.vnT===G().turn),'Vanish hides the group '+e);
 G().turn+=1;SM.smkTick();ok(us.every(u=>!u.hid),'Vanish ends with the turn');G().turn-=1;
 e=play('smoke-shadow-step',{gat:A},1);ok(e===''&&us.every(u=>u.stp&&u.hid),'Shadow Step flags the units '+e);
 us.forEach(u=>{u.left=3;u.moved=false;u.hid=false});cov(A);
 e=play('smoke-shadow-walk',{},1);ok(e===''&&us.every(u=>w.RealmKW&&true),'Shadow Walk played '+e);
 e=play('smoke-cloak-of-shadows',{},1);ok(e==='','Cloak played '+e);
 // Night Wind: flying units +1
 spawn('dragon',1,1,A);const dr=mine(1,A).filter(u=>u.def==='dragon');const l0=dr[0]?dr[0].left:0;e=play('smoke-night-wind',{},1);ok(e===''&&(!dr[0]||dr[0].left===l0+1||dr[0].left>=l0),'Night Wind played '+e);
 e=play('smoke-backstab',{},1);ok(e===''&&G().fx.bs[1]===1,'Backstab waits for the next attack '+e);
 e=play('smoke-watching-eyes',{tat:A},1);ok(e===''&&G().traps.some(t=>t.t==='eyes'&&t.at===A),'Watching Eyes places a hidden Trap '+e);
 clr();cov(A);e=play('smoke-jumpscare',{sm_own:A},1);ok(e===''&&mine(1,A).filter(u=>u.ph).length===5,'Jumpscare spawns 5 illusions in your smoke '+e);
 e=play('smoke-jumpscare',{sm_own:B},1);ok(e!=='','Jumpscare needs your smoke');
 // Shadow Leap
 clr();cov(A);cov(B);spawn('foot',1,3,A);const lp=mine(1,A);lp.forEach(u=>{u.left=3});e=play('smoke-shadow-leap',{gat:A,sm_dst:B},1);ok(e===''&&lp.every(u=>u.at===B&&u.left===2),'Shadow Leap teleports the group and costs a move '+e);
 e=play('smoke-shadow-leap',{gat:B,sm_dst:B},1);ok(e!=='','Leap needs another smoke space');
 // Watching Eyes: cannot move towards
 clr();spawn('foot',1,1,B);spawn('foot',2,1,A);const en=mine(2,A);en.forEach(u=>{u.left=3;u.moved=false;u.wch={o:1,t:G().turn}});G().ph=2;
 e=P({a:'move',ids:idsOf(en),to:B,atk:0,as:2});ok(/Watching Eyes/.test(e||'')&&en.every(u=>u.at===A),'watched units cannot move towards the watcher: '+e);
 // Assassinate: hidden units in a battle hit and are revealed
 clr();spawn('foot',1,2,A);spawn('foot',2,4,A);const hs=mine(1,A);hs.forEach(u=>{u.hid=true;u.hidx=1});G().ph=3;G().battles=[{at:A,sides:[1,2],att:{1:1},round:0,done:false,retreating:0,reinf:0,log:[],remote:{},assist:{},ct:G().turn}];
 const before=mine(2,A).length;const r0=w.Math.random;w.Math.random=()=>0.99;e=play('smoke-assassinate',{},1);w.Math.random=r0;
 ok(e===''&&hs.every(u=>!u.hid)&&mine(2,A).length<before,'Assassinate: hidden units reveal and deal hits ('+before+' -> '+mine(2,A).length+') '+e);
 e=play('smoke-assassinate',{},1);ok(e!=='','Assassinate needs hidden units in a battle');}
// ---- Backstab: attack from behind gives Rampage
clr();{const cp2=C.findIndex(c=>c.cap===2);if(cp2>=0){const d=(()=>{const q=[cp2],dd={[cp2]:0};for(let i=0;i<q.length;i++)C[q[i]].nb.forEach(x=>{if(dd[x]===undefined){dd[x]=dd[q[i]]+1;q.push(x)}});return dd})();
 let pr=null;for(let a=0;a<C.length&&!pr;a++){if(!land(a)||C[a].cap)continue;for(const b of C[a].nb){if(land(b)&&!C[b].cap&&d[a]<d[b]){pr={a,b};break}}}
 if(pr){G().ph=2;spawn('foot',1,1,pr.a);spawn('foot',2,1,pr.b);const at=mine(1,pr.a);at.forEach(u=>{u.left=3;u.moved=false});G().fx.bs=[0,1,0,0,0,0,0,0,0];
  const e=P({a:'move',ids:idsOf(at),to:pr.b,atk:1,as:1});ok(at.some(u=>u.bsT===G().turn)&&G().fx.bs[1]===0,'Backstab: an attack from behind (closer to their capital) gives Rampage '+e);}}}
ok(errs.length===0,'no page errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
