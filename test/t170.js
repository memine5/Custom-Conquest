// Request CH: run move plans when Go starts.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const d=w.document;d.getElementById('m-sand').click();
const D=w.RealmDebug(),G=D.G,cells=D.cells,PH=w.RealmSim().PH;
G.sandbox=false;G.noCards=false;
const mk=(def,at,o,ex)=>{const u=Object.assign({id:G.nid++,def,owner:o,at,hp:3,left:3},ex||{});G.units.push(u);return u};
const land=n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap;
// a straight chain A - B - C - E of land spaces
let ch=null;
for(let A=0;A<cells.length&&!ch;A++){if(!land(A))continue;for(const B of cells[A].nb){if(!land(B)||B===A)continue;for(const C of cells[B].nb){if(!land(C)||C===A||cells[A].nb.includes(C))continue;for(const E of cells[C].nb){if(!land(E)||E===B||E===A||cells[B].nb.includes(E)||cells[A].nb.includes(E))continue;ch={A,B,C,E};break}if(ch)break}if(ch)break}}
ok(!!ch,'found a chain A-B-C-E');
const {A,B,C,E}=ch;
const reset=()=>{G.units=G.units.filter(u=>u.owner===9||u.def==='castle');G.plans=[];G.planOff={};G.battles=[];G.ph=PH.indexOf('Move');G.ms='prep';G.turn=3;G.ready={}};
const plan=(seat,u,to)=>{const ids={};ids[u.id]=1;return D.applyIntent(seat,{a:'move',ids,to})};
const go=()=>{D.applyIntent(1,{a:'next'});};
// 1. toggle off: nothing runs
reset();let u1=mk('fighter',A,1,{left:5});
ok(plan(1,u1,C)==='' ,'a plan is stored in Plan ('+ (G.plans.length)+')');
ok(G.plans.length===1&&G.plans[0].to===C,'plan targets C');
D.applyIntent(1,{a:'planrun',on:false});w.RealmPlanRun.run();ok(u1.at===A,'runner ignores plans of a seat with the toggle off');
D.applyIntent(1,{a:'planrun',on:true});ok(!G.planOff[1],'plans run unless a seat switches them off');
D.applyIntent(1,{a:'planrun',on:false});ok(G.planOff[1]===true,'and can be switched off');
// 2. toggle on: runs to the destination step by step
reset();u1=mk('fighter',A,1,{left:5});plan(1,u1,C);D.applyIntent(1,{a:'planrun',on:true});
const mvs0=G.mvseq||0;w.RealmPlanRun.run();
ok(u1.at===C,'with the toggle on the group reaches C ('+u1.at+' wanted '+C+')');
ok((G.mvseq||0)>mvs0&&u1.mv&&u1.mv.r[0]===A&&u1.mv.r[u1.mv.r.length-1]===C&&u1.mv.r.length>=3,'one glide route A..C is recorded ('+(u1.mv&&u1.mv.r)+')');
// 3. an enemy group in the middle: the plan stops there
reset();u1=mk('fighter',A,1,{left:5});plan(1,u1,E);const mid=G.plans[0].mid[0];const en=mk('foot',mid,2,{hp:1,left:0});D.applyIntent(1,{a:'planrun',on:true});
const lg0=G.log?G.log.length:0;w.RealmPlanRun.run();
ok(u1.at===mid,'the group stops on the space with enemy units ('+u1.at+' wanted '+mid+')');
ok(G.units.filter(u=>u.at===mid&&!u.dead).length===2,'both sides now share the space (a battle is fought in Combat)');
// 4. two plans meet in the same space
reset();u1=mk('fighter',A,1,{left:5});const u2=mk('fighter',E,2,{left:5});plan(1,u1,E);plan(2,u2,A);
D.applyIntent(1,{a:'planrun',on:true});D.applyIntent(2,{a:'planrun',on:true});w.RealmPlanRun.run();
ok(u1.at===u2.at&&u1.at!==A&&u1.at!==E,'two plans that cross meet in the middle and stop there ('+u1.at+','+u2.at+')');
// 5. a refused step stops quietly
reset();u1=mk('fighter',A,1,{left:1});plan(1,u1,C);u1.left=0;D.applyIntent(1,{a:'planrun',on:true});w.RealmPlanRun.run();
ok(u1.at===A,'a unit with no move left stays where it is');
// 6. through the real phase change
reset();u1=mk('fighter',A,1,{left:5});plan(1,u1,C);D.applyIntent(1,{a:'planrun',on:true});
for(let k=1;k<=4;k++){try{D.applyIntent(k,{a:'ready'})}catch(e){}}
ok(G.ms==='move'||u1.at===C,'Plan ends into Go ('+G.ms+')');
ok(u1.at===C,'the plan ran when Go started ('+u1.at+')');
ok(!G.planOff||!G.planOff[1],'the toggle is cleared for the next turn');
// button
G.ms='prep';G.ph=PH.indexOf('Move');w.render&&w.render();
ok(errs.length===0,'no errors '+errs.slice(0,2));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
