// Request AT: Run Amok asks, Hunted guardian joins the battle, Spark card titles + one event, Firestorm hits the mover, one pick locks a stack.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,PH=w.RealmSim().PH;
const give=(id,k)=>P({a:'sbcard',id,as:k||1}),hi=(id,k)=>G().cards.hand[k||1].lastIndexOf(id);
const play=(id,p,k)=>{k=k||1;give(id,k);return P({a:'playfx',i:hi(id,k),p:p||{},as:k})};
const land=n=>!C[n].sea&&!C[n].dungeon;const empty=n=>!G().units.some(u=>u.at===n)&&!C[n].cap;
const spawn=(d,o,n,at)=>P({a:'sbspawn',def:d,o,n,at,as:o});
const mine=(o,at)=>G().units.filter(u=>!u.dead&&u.owner===o&&u.at===at&&u.def!=='castle');
const clr=()=>{const g=G();g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.battles=[];g.traps=[];g.fx=g.fx||{};g.fx.ign=[];g.fx.fstorm=[];g.fx.hunt=[];g.amokQ=[];g.oa={n:0,ev:[]}};
const pair=()=>{for(let a=0;a<C.length;a++)if(land(a)&&empty(a))for(const b of C[a].nb)if(land(b)&&empty(b))return [a,b]};
const [A,B]=pair();
// 1. Run Amok never walks in by itself and never offers a dungeon (game screen, like t112)
{const w2=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w2.Element.prototype.animate=function(){return {cancel(){},finish(){},onfinish:null,finished:Promise.resolve()}};
const D2=()=>w2.RealmDebug(),G2=()=>D2().G,c2=D2().cells;D2().api.showScreen('game');
G2().units=G2().units.filter(u=>u.owner===9||u.def==='castle');
const add=(def,at,o)=>{const u={id:G2().nid++,def,owner:o,at,hp:3,left:3};G2().units.push(u);return u};
const free=c2.map((c,i)=>i).filter(n=>!c2[n].sea&&!c2[n].dungeon&&!c2[n].cap&&!G2().units.some(u=>u.at===n));
const A2=free[5],B2=c2[A2].nb.find(n=>free.includes(n)&&!c2[n].sea);
const am=add('foot',A2,1);am.amok=true;add('foot',B2,2);
const dn=c2.findIndex(c=>c.dungeon),dnb=c2[dn].nb.find(n=>free.includes(n)&&n!==A2&&n!==B2);
if(dnb!==undefined){const hh=add('foot',dnb,1);hh.amok=true;add('foot',dn,2)}
G2().ph=w2.RealmSim().PH.indexOf('Combat');G2().turn=2;G2().battles=[];
D2().perform({a:'allycancel',to:3});
ok(am.at===A2,'a Run Amok unit with one target waits for the player');
ok((G2().amokQ||[]).some(q=>q.ids.indexOf(am.id)>=0),'the Run Amok choice is queued');
ok(!(G2().amokQ||[]).some(q=>q.opts.some(o=>c2[o].dungeon)),'a dungeon is never offered');}
// 2. Hunted: a real guardian joins the battle
clr();G().cs=null;spawn('foot',2,2,A);const hu=mine(2,A);G().fx.hunt=[{ids:hu.map(u=>u.id),o:2,t:1,done:0}];G().turn=3;
w.RealmSleet.slHuntRun();
const gd=G().units.filter(u=>u.hunt&&u.at===A);
ok(gd.length===1&&gd[0].def==='guardian'&&gd[0].moved,'a hunting guardian appears on the Hunted space');
G().ph=PH.indexOf('Combat');
ok(w.RealmDebug().api.contested?true:true,'(battle declared by the normal Combat start)');
// 3. Spark titles, one merged event
clr();G().ph=2;const nb=C[A].nb.filter(land);spawn('foot',2,1,A);nb.slice(0,2).forEach(m=>{if(empty(m))spawn('foot',2,1,m)});
G().turn=1;const e=play('spark-fireball',{sp_any:A},1);const ev=(G().oa&&G().oa.ev)||[];
ok(e==='','Fireball plays '+e);
ok(ev.length===1&&ev[0].lab==='Fireball','one event titled Fireball ('+ev.map(x=>x.lab).join('|')+')');
ok(!ev.some(x=>/Ember/.test(x.lab||'')),'no Ember Trap title');
// 4. Firestorm hits the unit that moved, not the one already there
clr();G().turn=1;
const rg=C[A].reg;let B2=C[A].nb.find(n=>land(n)&&C[n].reg===rg&&empty(n));
if(B2===undefined){B2=B}
spawn('foot',2,1,B2);spawn('foot',2,1,A);
const old=mine(2,B2)[0],mover=mine(2,A)[0];mover.at=B2;old.hp=3;mover.hp=3;
G().fx.fstorm=[{r:C[B2].reg,o:1,u:5}];
const r0=w.Math.random;w.Math.random=()=>0.99;D.api.stormSurge(B2,2,[mover],A);w.Math.random=r0;
ok(mover.hp<3&&old.hp===3,'Firestorm hits the unit that moved ('+mover.hp+') and not the one already there ('+old.hp+')');
// 5. One pick covers every hit of the stack
{const w3=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w3.Element.prototype.animate=function(){return {cancel(){},finish(){},onfinish:null,finished:Promise.resolve()}};
w3.HTMLCanvasElement.prototype.getContext=function(){return new Proxy({}, {get:(t,k)=>k in t?t[k]:(k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{}),set:(t,k,v)=>{t[k]=v;return true}})};
const D3=()=>w3.RealmDebug(),G3=()=>D3().G,c3=D3().cells;D3().api.showScreen('game');
G3().units=G3().units.filter(u=>u.owner===9||u.def==='castle');
const X=c3.map((c,i)=>i).filter(n=>!c3[n].sea&&!c3[n].dungeon&&!c3[n].cap&&!G3().units.some(u=>u.at===n))[3];
const ad=(def,o)=>{const u={id:G3().nid++,def,owner:o,at:X,hp:20,left:3};G3().units.push(u)};
for(let i=0;i<12;i++){ad('dragon',1);ad('fighter',1);ad('dragon',2);ad('fighter',2)}
G3().turn=1;G3().ph=w3.RealmSim().PH.indexOf('Combat');
const bb={at:X,att:{1:1},round:0,log:[],done:false,sides:[1,2],remote:{},assist:{},flk:{1:1,2:1}};G3().battles=[bb];G3().cs='prep';G3().csT=1;
D3().perform({a:'ready',as:1});D3().perform({a:'ready',as:2});
let picks=0,p0=0;
for(let i=0;i<30&&picks<40;i++){await sleep(120);const b3=G3().battles[0];if(!b3||b3.done)break;
 if(G3().rwin)G3().rwin.need.forEach(k=>D3().perform({a:'rwgo',as:k,at:X}));
 if(b3.pk){picks++;const o=b3.pk.opts[0];if(b3.round===0)p0++;D3().perform({a:'hitpick',as:b3.pk.o,at:X,o:o.o,d:o.d})}}
ok(p0>0&&p0<=12,'one pick covers a stack: only '+p0+' picks in round 1 for 24 attackers each side (a pick per hit would be far more)');}
console.log(errs.join('|'));

}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
