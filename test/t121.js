// Request M: deck order, Spark dice hit on 6, Root Bridge (walkable sea with a drown warning), 8 lobby cards.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,SP=w.RealmSpark,RB=w.RealmBridge;
const give=(id,k)=>P({a:'sbcard',id,as:k||1}),hi=(id,k)=>G().cards.hand[k||1].lastIndexOf(id);
const play=(id,p,k)=>{k=k||1;give(id,k);return P({a:'playfx',i:hi(id,k),p:p||{},as:k})};
const clr=()=>{const g=G();g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.battles=[];g.traps=[];g.fx=g.fx||{};g.fx.wsea=[];g.fx.ign=[]};
const land=n=>!C[n].sea&&!C[n].dungeon;const empty=n=>!G().units.some(u=>u.at===n)&&!C[n].cap;
// ---- deck order: Stone, Spark, Nature side by side (Smoke and Sleet slot in between when they exist)
{const ids=SP.LIB.decks.map(d=>d.id);const i=ids.indexOf('stone');ok(ids.slice(i,i+5).join()==='stone,sleet,smoke,spark,nature','Stone, Spark, Nature sit side by side: '+ids.join());ok(ids[ids.length-1]==='none'||SP.LIB.decks[ids.length-1].kind,'No deck / Chaos stay last');}
// ---- Spark: attacks hit on a 6
clr();{const A=C.findIndex(c=>land(c.id===undefined?0:0)&&!c.sea&&!c.dungeon&&!c.cap);
 const n=C.findIndex(c=>!c.sea&&!c.dungeon&&!c.cap);P({a:'sbspawn',def:'foot',o:2,n:6,at:n,as:2});SP.spIgnite(n,1,3);
 const r0=w.Math.random;w.Math.random=()=>0.5;SP.spTickAt(n);ok(G().units.filter(u=>!u.dead&&u.owner===2&&u.at===n).length===6,'a roll of 4 no longer hits');
 w.Math.random=()=>0.99;SP.spTickAt(n);w.Math.random=r0;ok(G().units.filter(u=>!u.dead&&u.owner===2&&u.at===n).length===0,'a roll of 6 hits');}
// ---- Volcanic Fumes wording
ok(/deals its ignite damage at once/.test(SP.LIB.cards.find(c=>c.id==='spark-volcanic-fumes').text),'Volcanic Fumes says "deals its ignite damage"');
// ---- Root Bridge
clr();let pair=null;
for(let a=0;a<C.length&&!pair;a++){if(!land(a)||!empty(a))continue;for(let b=0;b<C.length;b++){if(b===a||!land(b)||!empty(b))continue;const ch=RB.rbChain(a,b);if(ch.length===1&&!C[a].nb.includes(b)){pair={a,b,ch};break}}}
ok(!!pair,'found two land spaces with one sea space between them');
let pair2=null;
for(let a=0;a<C.length&&!pair2;a++){if(!land(a)||!empty(a))continue;for(let b=0;b<C.length;b++){if(b===a||!land(b)||!empty(b))continue;const ch=RB.rbChain(a,b);if(ch.length===2){pair2={a,b,ch};break}}}
ok(!!pair2,'found two land spaces with two sea spaces between them');
const rc=(ids)=>w.RealmSim().computeReach(ids,1);
function runBridge(pr,label){
 clr();C[pr.a].owner=1;C[pr.b].owner=1;G().ph=2;
 P({a:'sbspawn',def:'foot',o:1,n:2,at:pr.a,as:1});const us=G().units.filter(u=>u.at===pr.a&&u.owner===1&&u.def==='foot');us.forEach(u=>{u.left=4;u.moved=false});
 const ids={};us.forEach(u=>ids[u.id]=true);
 let r=rc(ids);const before=r&&r.dist[pr.b];ok(r&&pr.ch.every(s=>r.dist[s]===undefined),label+': before the card, land units cannot step on the sea');
 const e=play('nature-root-bridge',{sp_rb1:pr.a,sp_rb2:pr.b});ok(e==='',label+': card played '+e);
 ok(G().fx.wsea.length===1&&G().fx.wsea[0].u===G().turn+2,label+': bridge lasts 3 turns');
 us.forEach(u=>{u.left=4});r=rc(ids);ok(r&&pr.ch.every(s=>r.dist[s]>0)&&r.dist[pr.b]>0&&(before===undefined||r.dist[pr.b]<=before),label+': the owner’s land group can walk and stop on the bridge and reach the far side');
 // the enemy cannot use it
 P({a:'sbspawn',def:'foot',o:2,n:1,at:pr.a,as:2});const en=G().units.filter(u=>u.at===pr.a&&u.owner===2&&u.def==='foot');en.forEach(u=>{u.left=4});
 const r2=w.RealmSim().computeReach({[en[0].id]:true},2);ok(!r2||pr.ch.every(s=>r2.dist[s]===undefined),label+': enemy land units cannot use it');
 en.forEach(u=>u.dead=true);
 // walk onto the bridge and stop there
 us.forEach(u=>{u.at=pr.ch[0];u.on=0});
 G().units=G().units.filter(u=>!u.dead);
 // last turn: warning, then drowning
 G().turn=G().fx.wsea[0].u;RB.strandFix();
 ok(us.every(u=>!u.dead),label+': units survive while the bridge stands');
 return us;
}
if(pair){const us=runBridge(pair,'1 sea space');const T=G().fx.wsea[0].u;
 const lg=JSON.stringify(G().log||[])+w.document.body.textContent;ok(/ends this turn\. Land units still on it will drown/.test(lg),'a warning is shown on the last turn');
 G().turn=T+1;RB.strandFix();ok(us.every(u=>u.dead),'land units still on the bridge drown when it ends');ok(!(G().fx.wsea||[]).length,'the bridge is removed');}
if(pair2){runBridge(pair2,'2 sea spaces');}
// not separated: two neighbouring land spaces
clr();{const a=C.findIndex(c=>!c.sea&&!c.dungeon&&c.nb.some(n=>land(n)));const b=C[a].nb.find(land);C[a].owner=1;C[b].owner=1;const e=play('nature-root-bridge',{sp_rb1:a,sp_rb2:b});ok(e!=='','neighbouring land spaces are refused: '+e);}
ok(errs.length===0,'no errors '+errs.join('|'));console.log('fails',fails);process.exit(0)})();
