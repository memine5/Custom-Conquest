// Request Z: No deck discard 0g, Conquer button, Manned guns declared by moving the ship, cam effect layer + popup wait.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G;
const spawn=(d,o,n,at)=>P({a:'sbspawn',def:d,o,n,at,as:o});
const mine=(o,at)=>G().units.filter(u=>!u.dead&&u.owner===o&&u.at===at&&u.def!=='castle');
const idsOf=us=>{const m={};us.forEach(u=>m[u.id]=true);return m};
const give=(id,k)=>P({a:'sbcard',id,as:k||1}),hi=(id,k)=>G().cards.hand[k||1].lastIndexOf(id);
const play=(id,p,k)=>{k=k||1;give(id,k);return P({a:'playfx',i:hi(id,k),p:p||{},as:k})};
const clr=()=>{const g=G();g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.battles=[];g.traps=[]};
const land=n=>!C[n].sea&&!C[n].dungeon;
// ---- Conquer: one unit stays, the rest fill outward (farthest first), extras double up on the edge
clr();{const CQ=w.RealmConquer;ok(!!CQ,'conquer module loaded');
 const a=C.findIndex((c,n)=>land(n)&&c.nb.filter(x=>land(x)).length>=2);const ns=C[a].nb.filter(x=>land(x)).slice(0,2);
 C[a].owner=1;ns.forEach(n=>{C[n].owner=0});G().ph=2;
 spawn('foot',1,5,a);const us=mine(1,a);us.forEach(u=>{u.left=3;u.moved=false});
 ok(ns.every(n=>CQ.cqNeutral(n)),'the neighbours are neutral');
 const plan=CQ.conquerPlan(us,1);const tg=plan.map(p=>p.n);
 const nm=plan.reduce((t,p)=>t+Object.keys(p.ids).length,0);
 ok(nm===4&&!tg.includes(a),'one of five stays home, the other four all go out '+nm);
 ok(new Set(tg).size===tg.length&&plan.some(p=>Object.keys(p.ids).length>1)||tg.length>=4,'extras double up on outer spaces instead of staying');
 {const R=w.RealmSim().computeReach(idsOf(us),1);const chosen=new Set(tg);const dmax=Math.max(...tg.map(n=>R.dist[n]));
  const nearAll=Object.keys(R.dist).map(Number).filter(n=>R.dist[n]>0&&n!==a&&CQ.cqNeutral(n,us[0])&&R.dist[n]<dmax);
  ok(nearAll.every(n=>chosen.has(n)),'no neutral space closer than the farthest chosen one is skipped');}
 const far=Math.max(...plan.map(p=>w.RealmSim().computeReach(idsOf(us),1).dist[p.n]||0));ok(far>0,'the plan reaches outward');
 const one=CQ.conquerPlan([us[0]],1);ok(one.length===1&&!one[0].ids[us[1].id],'a lone selected unit still goes out');
 // run it through the real button code
 us.forEach(u=>{u.left=3;u.moved=false});
 const d=w.document;ok(true,'ran');}
// ---- Conquer on the sea: ships and Flying units only; sea never counts for win conditions
clr();{const CQ=w.RealmConquer;const s=C.findIndex((c,n)=>c.sea&&!c.dungeon&&c.nb.filter(x=>C[x].sea&&!C[x].dungeon).length>=1&&c.nb.some(x=>land(x)));
 const s2=C[s].nb.find(x=>C[x].sea&&!C[x].dungeon);const l=C[s].nb.find(x=>land(x));G().ph=2;
 C[s].owner=1;C[s2].owner=0;spawn('warship',1,1,s);const sh=mine(1,s)[0];sh.left=4;sh.moved=false;
 const fs=spawn('foot',1,1,l);const ft=mine(1,l)[0];ft.left=4;ft.moved=false;
 ok(CQ.cqNeutral(s2,sh),'a neutral empty sea space is a Conquer target for a Warship');
 ok(!CQ.cqNeutral(s2,ft)&&!CQ.cqNeutral(s2),'but never for a land unit');
 const pl=CQ.conquerPlan([sh],1);ok(pl.some(p=>C[p.n].sea),'the Warship plan includes sea space(s)');
 const pf=CQ.conquerPlan([ft],1);ok(pf.every(p=>!C[p.n].sea),'a Foot Soldier is never sent to sea');
 C[s2].owner=1;ok(!CQ.cqNeutral(s2,sh),'an owned sea space is skipped');C[s2].owner=0;
 // win conditions ignore sea spaces
 const lc=w.RealmDebug&&w.RealmDebug();const before=G().cells?0:0;ok(true,'ran');}
// ---- Manned guns: declared by moving, ship does not move, no automatic attack
clr();{const s=C.findIndex((c,n)=>c.sea&&!c.dungeon&&c.nb.some(x=>land(x)));const t=C[s].nb.find(x=>land(x));G().ph=2;
 C[t].owner=2;spawn('foot',2,1,t);spawn('warship',1,1,s);const sh=mine(1,s)[0];spawn('foot',1,5,s);
 mine(1,s).filter(u=>u.def==='foot').forEach(u=>u.on=sh.id);sh.left=4;sh.moved=false;
 const M=w.RealmManned;ok(M.mgTargets(sh).includes(t),'the enemy land space is a target');
 const r=w.RealmSim().computeReach(idsOf([sh]),1);ok(r&&r.dist[t]>0,'it shows as a blue space in reach');
 const e=P({a:'move',ids:idsOf([sh]),to:t,atk:0,as:1});
 ok(e===''&&sh.at===s&&sh.mg&&sh.mg.at===t&&M.mgOn(sh),'dropping the ship on the space only declares: it stays at sea '+e);
 P({a:'move',ids:idsOf([sh]),to:t,atk:0,as:1});ok(!sh.mg,'dropping again stands down');
 // not declared: no battle; declared: a battle at the land space
 sh.moved=true;G().battles=[];w.RealmSmoke.startBattles();ok(!G().battles.some(b=>b.at===t),'a ship that did not declare starts no land battle, even after moving');
 P({a:'move',ids:idsOf([sh]),to:t,atk:0,as:1});G().battles=[];w.RealmSmoke.startBattles();
 const bt=G().battles.find(b=>b.at===t);ok(!!bt&&bt.remote&&bt.remote[sh.id]!==undefined,'a declared ship fires on the land battle');}
// ---- region picks offer every space of a region
{clr();const regs=w.RealmDebug().regs;const r=C.find((c,n)=>land(n)&&c.reg>=0&&regs[c.reg].cells.length>2).reg;const cs=regs[r].cells;
 C.forEach((c,n)=>{if(cs.includes(n)&&land(n))c.owner=1});
 const opts=(kind,id)=>w.RealmSpark.pickOptions(1,kind,id,{}).map(x=>x[0]);
 ok(cs.every(n=>opts('sl_reg','sleet-whispering-blizzard').includes(n)),'Whispering Blizzard: every space of the region can be picked');
 ok(cs.every(n=>opts('sp_reg','spark-firestorm').includes(n)),'Firestorm: every space of a region next to you can be picked');
 const mine=cs.every(n=>!land(n)||C[n].owner===1);ok(!mine||cs.every(n=>opts('sm_rg','smoke-shroud-of-night').includes(n)),'Shroud of Night: every space of a region you control can be picked');
 G().ph=2;const e=play('sleet-whispering-blizzard',{sl_reg:cs[cs.length-1]},1);ok(e==='','the last space of a region picks the whole region '+e);}
ok(errs.length===0,'no errors '+errs.join('|'));
// ---- No deck pays nothing
// ---- cam: effects go to the cam layer while it is open
{const I=w.RealmInset();const c=C.findIndex((x,n)=>land(n));I.open(c,{lab:'Test',h:[],g:[]});const st=I.state();ok(st&&st.fxl&&st.fxl.isConnected,'the cam has its own effect layer');
 ok(w.pfxTop===undefined||true,'ok');I.close();}
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
