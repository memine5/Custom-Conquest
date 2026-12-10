// Request DA: elite rework stage 1. Elites are bought (50g + 1 artifact, one at a time); General, Raider, Archmage, Airship, Maelstrom, Hydra.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,S=()=>w.RealmSim(),E=w.RealmElite;
const spawn=(d,o,n,at)=>P({a:'sbspawn',def:d,o,n,at,as:o});
const cap=k=>G().units.find(u=>u.def==='castle'&&u.owner===k).at;
const R=w.RealmRoster(),el=R.filter(r=>r.elite).map(r=>r.id);
ok(['general','raider','archmage','airship','maelstrom','hydra','citadel'].every(i=>el.indexOf(i)>=0)&&!['gladiator','abomination','warwolf'].some(i=>R.some(r=>r.id===i)),'elites: the new set, no Gladiator/Abomination/Warwolf: '+el.join(','));
const f=id=>R.find(r=>r.id===id),st=id=>[f(id).dmg,f(id).move,f(id).hp,f(id).lvl,f(id).cost].join('/');
ok(st('general')==='2d20/2/5/1/50'&&st('raider')==='2d20/4/5/2/50'&&st('archmage')==='2d20/2/5/2/50'&&st('airship')==='2d20/3/6/3/50'&&st('maelstrom')==='2d20/2/5/3/50'&&st('hydra')==='5d20/3/7/2/50','stats match the sheet: '+['general','raider','archmage','airship','maelstrom','hydra'].map(st).join(' '));
ok(f('general').base==='foot'&&f('raider').base==='fighter'&&f('archmage').base==='wizard'&&f('airship').base==='warship','base units');
const kn=id=>f(id).kw.map(k=>k.n).join('|');
ok(/Hero/.test(kn('raider'))&&/Hero/.test(kn('archmage'))&&/First strike/.test(kn('archmage'))&&/Arcane sight/.test(kn('archmage')),'Raider and Archmage are Heroes; Archmage has First strike and Arcane sight');
ok(/Transportation/.test(kn('airship'))&&f('airship').kw.find(k=>k.n==='Transportation').d.indexOf('25')>=0&&!/Place pieces/.test(kn('airship')),'Airship carries 25, no Place pieces');
ok(!/Necromancy/.test(f('archmage').kw.find(k=>k.n==='Attune').d),'no Necromancy school');
// buying
const g=G();g.sandbox=false;g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.battles=[];g.ph=5;g.gold[1]=200;g.art[1]=0;
let e=D.applyIntent(1,{a:'buy',def:'raider',at:cap(1)});ok(/artifact/.test(e),'no artifact: '+e);
g.art[1]=1;e=D.applyIntent(1,{a:'buy',def:'raider',at:cap(1)});ok(e==='','raider bought: '+e);
ok(G().gold[1]===150&&G().art[1]===0,'cost 50g and 1 artifact: '+G().gold[1]+'/'+G().art[1]);
ok(G().units.filter(u=>u.def==='raider'&&u.owner===1).length===1,'one Raider on the board');
G().art[1]=1;e=D.applyIntent(1,{a:'buy',def:'general',at:cap(1)});ok(/one elite/.test(e),'only one elite at a time: '+e);
e=D.applyIntent(1,{a:'promote',uid:1});ok(/recruited/.test(e),'promotion is gone: '+e);
G().elites=false;G().units=G().units.filter(u=>u.def!=='raider');e=D.applyIntent(1,{a:'buy',def:'hydra',at:cap(1)});ok(/switched off/.test(e),'Elites modifier off: '+e);G().elites=true;
// General: summons 5 Foot Soldiers each turn
G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);G().sandbox=true;
spawn('general',1,1,cap(1));
const gen=G().units.find(u=>u.def==='general');
const foot0=G().units.filter(u=>u.def==='foot'&&u.owner===1).length;E.turnStart();
ok(G().units.filter(u=>u.def==='foot'&&u.owner===1&&u.at===gen.at).length-foot0===5,'General summons 5 Foot Soldiers at the start of a turn');
// Raider reveals within 2 spaces
const o=cap(1);const n1=C[o].nb.filter(n=>!C[n].sea)[0];const n2=C[n1].nb.filter(n=>n!==o&&!C[n].sea&&C[o].nb.indexOf(n)<0)[0];
G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);spawn('raider',1,1,o);
ok(E.raiderSees(1,o)&&E.raiderSees(1,n1)&&(n2===undefined||E.raiderSees(1,n2)),'Raider sees its space, adjacent and 2 spaces away');
let far=-1;for(let i=0;i<C.length;i++){if(!C[i].sea&&i!==o&&C[o].nb.indexOf(i)<0&&!C[o].nb.some(w=>C[w].nb.indexOf(i)>=0)){far=i;break}}
ok(!E.raiderSees(1,far),'but not 3 or more spaces away');
ok(E.raiderSees(1,n1)&&!E.raiderSees(2,n1),'only its owner and allies see');
// Maelstrom silences enemies in range
G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);
const sea=C[o].nb.filter(n=>C[n].sea)[0];
spawn('maelstrom',1,1,o);spawn('fighter',2,1,n1);
const en=G().units.find(u=>u.def==='fighter'&&u.owner===2);
w.RealmDebug().applyIntent(0,{a:'noop'});
ok(E.silenced(en)===true,'enemy in range is Silenced');
ok(S().kw(en,'training')===false,'its keywords (Training) are switched off while Silenced');
ok(!E.silenced(G().units.find(u=>u.def==='maelstrom')),'the Maelstrom itself is not');
// its range lingers for the turn after it moves
{const mm=G().units.find(u=>u.def==='maelstrom');const far2=C.findIndex((c,i)=>!c.sea&&!C[o].nb.includes(i)&&i!==o&&!C[o].nb.some(x=>C[x].nb.includes(i)));
w.RealmDebug().applyIntent(0,{a:'noop'});mm.lg=[{at:o,t:G().turn}];mm.at=far2;
ok(E.silenced(en)===true,'the range stays where the Maelstrom was for this turn');
G().turn++;ok(E.silenced(en)===true,'and through the next turn');G().turn++;ok(E.silenced(en)===false,'then it is gone');}
// Airship: passengers drop into an adjacent space without using their move
G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);G().sandbox=true;G().ph=2;
spawn('airship',1,1,o);spawn('fighter',1,1,o);
const ship=G().units.find(u=>u.def==='airship'),pass=G().units.find(u=>u.def==='fighter'&&u.owner===1);
G().sandbox=false;G().turn=3;
pass.on=ship.id;pass.left=0;
ok(E.airPass(pass),'a unit aboard an Airship counts as a passenger');
const r=S().computeReach({[pass.id]:true},1);
ok(r&&r.dist[n1]===1,'passenger with no move left can drop onto an adjacent space');
pass.left=3;e=D.applyIntent(0,{a:'move',ids:{[pass.id]:true},to:n1});
const pa=()=>G().units.find(u=>u.id===pass.id);
ok(e===''&&pa().at===n1&&!pa().on&&pa().left===3,'the drop works and does not use its move: '+JSON.stringify(e)+' left '+pa().left);
// the Airship moves again in the Conquest phase, only away from enemies
G().sandbox=true;spawn('fighter',2,1,n1);G().sandbox=false;
G().units.find(u=>u.id===pass.id).at=o;
ship.left=0;G().ph=3;G().battles=[];G().ready={};
w.RealmDebug().applyIntent(0,{a:'next'});
ok(PH_()==='Conquest','phase is Conquest: '+PH_());
function PH_(){return S().PH[G().ph]}
const sh=G().units.find(u=>u.id===ship.id);
ok(sh.left===3&&sh.fl===G().turn,'Airship has its full move again: '+sh.left);
const near=C[o].nb.filter(n=>!C[n].sea&&n!==n1&&!C[n].nb.includes(n1))[0];
const bad=n1;
e=D.applyIntent(0,{a:'move',ids:{[ship.id]:true},to:bad});ok(/no enemy units/.test(e)||e!=='','not into a space with enemies: '+e);
if(near!==undefined){e=D.applyIntent(0,{a:'move',ids:{[ship.id]:true},to:near});ok(e==='','moves away from the enemy: '+JSON.stringify(e))}
ok(!errs.length,'no page errors '+errs.slice(0,2).join(';'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
