// Request DA stage 3: Juggernaut (Ram / Artillery) and Citadel (replaces a castle, Walls, Shield, +10g)
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,G=()=>w.RealmDebug().G,S=()=>w.RealmSim(),E=w.RealmElite,J=w.RealmJug;
const cap=k=>G().units.find(u=>u.def==='castle'&&u.owner===k).at;
const R=w.RealmRoster(),f=id=>R.find(r=>r.id===id);
ok([f('juggernaut').dmg,f('juggernaut').move,f('juggernaut').hp,f('juggernaut').lvl,f('juggernaut').cost].join('/')==='2d20/1/5/2/50','Juggernaut stats');
ok([f('citadel').dmg,f('citadel').move,f('citadel').hp,f('citadel').lvl,f('citadel').cost].join('/')==='2d20/0/7/4/50','Citadel stats');
const A=cap(1);const g=G();g.sandbox=false;g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.battles=[];g.ph=5;g.gold[1]=300;g.art[1]=1;
const inc0=w.RealmDebug().G&&null;
let e=D.applyIntent(1,{a:'buy',def:'citadel',at:A});ok(e==='','Citadel bought on the castle: '+e);
const ci=G().units.find(u=>u.def==='citadel'&&u.owner===1);
ok(ci&&ci.hp===7&&ci.at===A,'Citadel stands on the capital with 7 HP');
ok(!G().units.some(u=>u.def==='castle'&&u.owner===1&&u.at===A),'it replaced the castle');
const fx=G().fx||{};
const adjLand=C[ci.at].nb.filter(n=>!C[n].sea&&!C[n].dungeon);
ok((fx.iwall||[]).filter(x=>x.o===1&&x.cit===ci.id&&!C[x.a].sea).length>=1,'Walls on land spaces of the ring; '+'Walls raised on buying around the adjacent land spaces ('+((fx.iwall||[]).length)+')');
const seaN=C[ci.at].nb.filter(n=>C[n].sea&&!C[n].dungeon);
if(seaN.length)ok((fx.iwall||[]).some(x=>x.cit===ci.id&&seaN.indexOf(x.a)>=0),'Walls also on sea spaces next to it');
G().sandbox=true;D.perform({a:'sbspawn',def:'foot',o:2,n:1,at:A+0,as:2});G().sandbox=false;
const wallPaths=[...w.document.querySelectorAll('.sleet-wall path[stroke-width="11"]')].length;
ok(wallPaths>=1,'Walls are drawn as joined chains ('+wallPaths+')');
const dm=(fx.dome||[]).find(x=>x.o===1&&x.c===ci.at);ok(dm&&dm.hp===15,'Shield over its own space');
dm.hp=2;(fx.iwall||[]).forEach(x=>x.hp=1);E.turnStart();
ok(G().fx.dome.find(x=>x.c===ci.at).hp===2&&G().fx.iwall.filter(x=>x.cit===ci.id).every(x=>x.hp===1),'Shield and Walls do not regenerate');
// income
const i1=w.RealmDebug().G&&null;
// Juggernaut
G().units=G().units.filter(u=>u.def!=='citadel');
const Bn=C[A].nb.filter(n=>!C[n].sea)[0];
G().sandbox=true;D.perform({a:'sbspawn',def:'juggernaut',o:1,n:1,at:A,as:1});
const jg=G().units.find(u=>u.def==='juggernaut');
ok(J.mode(jg)==='ram'&&S().kw(jg,'grit')===true,'Ram mode by default, can only be hit on 7+');
G().ph=3;e=D.applyIntent(1,{a:'jmode',uid:jg.id});ok(/Plan step/.test(e),'switch only in the Plan step of the Move phase: '+e);
G().ph=2;G().ms='prep';jg.left=1;e=D.applyIntent(1,{a:'jmode',uid:jg.id});ok(e===''&&J.mode(jg)==='art'&&jg.left===0,'switch to Artillery: move 0 ('+e+')');
ok(S().kw(jg,'grit')===false,'Artillery is not Tough');
e=D.applyIntent(1,{a:'jmode',uid:jg.id});ok(/already switched/.test(e),'one switch per turn: '+e);
jg.jsw=0;e=D.applyIntent(1,{a:'jmode',uid:jg.id});ok(e===''&&J.mode(jg)==='ram'&&jg.left===1,'back to Ram with its move');
// the mode popup opens by itself in the Plan step
{const sb1=G().sandbox;jg.jsw=0;G().ph=2;G().ms='prep';G().sandbox=false;D.perform({a:'cardsel',i:-1,as:1});ok(!!w.document.getElementById('jbar'),'the mode popup opens by itself in the Plan step of the Move phase');G().ms='move';D.perform({a:'cardsel',i:-1,as:1});ok(!w.document.getElementById('jbar'),'and closes when the Plan step ends');G().ms='prep';G().sandbox=sb1;}
// Artillery strike from range
{const jt=jg;jt.jm='art';jt.ag=null;
const two=C[jt.at].nb.map(n=>C[n].nb).flat().find(n=>n!==jt.at&&!C[n].sea&&!C[n].dungeon&&!C[jt.at].nb.includes(n));
const sb0=G().sandbox;G().sandbox=true;D.perform({a:'sbspawn',def:'foot',o:2,n:1,at:two,as:2});G().sandbox=sb0;
G().ph=3;G().cs='prep';
ok(J.targets(jt).includes(two),'a space 2 away with enemies is a target');
e=D.applyIntent(1,{a:'jstrike',uid:jt.id,at:two});ok(e===''&&G().battles.some(b=>b.at===two&&b.remote[jt.id]===0&&b.att[1]),'the strike opens a battle with the Juggernaut as a remote attacker ('+e+')');
e=D.applyIntent(1,{a:'jstrike',uid:jt.id,at:two});ok(/already struck/.test(e),'one strike per turn');
jt.jm='ram';jt.ag=null;e=D.applyIntent(1,{a:'jstrike',uid:jt.id,at:two});ok(/Artillery mode/.test(e),'only in Artillery mode');
jt.jm='ram';G().battles=[];G().units=G().units.filter(u=>u.owner!==2||u.def==='castle');}
// Ram destroys constructions and castles
D.perform({a:'sbspawn',def:'castle',o:2,n:1,at:A,as:2});D.perform({a:'sbspawn',def:'foot',o:2,n:1,at:A,as:2});
const ec=G().units.find(u=>u.def==='castle'&&u.owner===2&&u.at===A);
G().fx=G().fx||{};G().fx.iwall=[{id:9001,a:A,ns:[Bn],hp:10,o:2}];G().fx.dome=[{id:9002,c:A,cells:[A],hp:15,o:2}];
J.ram({at:A,att:{1:1}});
ok(!G().units.some(u=>u.id===ec.id&&!u.dead),'enemy castle destroyed');
ok(G().fx.iwall.length===0&&G().fx.dome.length===0,'enemy Wall and Shield destroyed');
G().elites=true;G().art[1]=1;G().gold[1]=200;G().ph=5;
D.perform({a:"sbspawn",def:"foot",o:2,n:1,at:A,as:2});
{const rt=w.document.getElementById('eliterow');ok(rt&&rt.querySelectorAll('button').length>=8,'Elites section lists the elites when you hold an artifact');
const mb=[...w.document.querySelectorAll('#buy button')].map(b=>b.textContent).join('|');ok(!/Juggernaut|Raider/.test(mb),'elites are not in the main unit list');
G().art[1]=0;D.perform({a:"sbspawn",def:"foot",o:2,n:1,at:A,as:2});ok(!w.document.getElementById('eliterow'),'no Elites section without an artifact');}
ok(!errs.length,'no page errors '+errs.slice(0,2).join(';'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
