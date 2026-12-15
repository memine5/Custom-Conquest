// Move phase: Plan step (only with a Move card), plans stored instead of moving, transparent copies, visibility, Go step.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api,d=w.document;
api.showScreen('game');
G().sandbox=false;
const land=cells.map((c,i)=>i).filter(n=>!cells[n].sea&&!cells[n].dungeon&&!G().units.some(u=>u.at===n));
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const add=(def,at,o)=>{const u={id:G().nid++,def,owner:o,at,hp:3,left:3};G().units.push(u);return u};
const X=land[0],T=cells[X].nb.find(n=>!cells[n].sea&&!cells[n].dungeon&&!G().units.some(u=>u.at===n));
const u1=add('fighter',X,1),u2=add('fighter',X,1);
// enter Move from Draw with a Move card in hand -> Plan
G().ph=1;G().turn=5;G().msT=0;G().ms=null;G().plans=[];
G().cards.hand[1]=[];G().cards.hand[2]=[];G().cards.hand[3]=[];G().cards.hand[4]=[];
const moveCard=w.RealmCards.get().cards.find(c=>c.phase==='Move');
G().cards.hand[1]=[moveCard.id];
D().perform({a:'next'});
ok(w.RealmSim().PH[G().ph]==='Move'&&G().ms==='prep','a Move card in hand -> the phase starts in Plan');
// moving in Plan stores a plan
const e=D().perform({a:'move',ids:{[u1.id]:true,[u2.id]:true},to:T});
ok(!e&&u1.at===X&&u2.at===X&&G().plans.length===1,'a move in Plan only stores a plan; nothing moved: '+e);
ok(G().plans[0].to===T&&G().plans[0].ids.length===2,'the plan remembers the landing space and both units');
api.render();
ok(d.querySelectorAll('#map .plancopy').length===1&&d.querySelectorAll('#map .planpath').length===1,'a transparent copy and a path are drawn');
ok(/Move . Plan/.test(d.querySelector('#phases .ph.on').textContent),'the phase bar says Move · Plan: '+d.querySelector('#phases .ph.on').textContent);
// re-planning one of them replaces its earlier plan
D().perform({a:'move',ids:{[u1.id]:true},to:T});
ok(G().plans.length===2&&G().plans.reduce((s,p)=>s+p.ids.length,0)===2,'planning the same unit again replaces its old plan');
// cancel
const pid=G().plans[0].id;D().perform({a:'planx',id:pid});
ok(!G().plans.some(p=>p.id===pid),'a plan can be cancelled');
// other players never get it; allies do unless hidden
G().ally=[[1,3]];G().plans=[{id:99,o:1,ids:[u1.id],from:X,to:T,mid:[]}];
D().NET.role='host';
const sn=k=>{const r=D().snapshot(k);return (r&&r.G?r.G:r).plans||[]};
ok(sn(2).length===0,'a non-ally gets none of your plans');
ok(sn(3).length===1&&sn(1).length===1,'an ally and you get them');
D().perform({a:'planvis',hide:true});
ok(sn(3).length===0&&sn(1).length===1,'hidden from allies: the ally gets none, you still do');
D().NET.role='none';
// lock in -> Go; plans stay; moving the unit drops its plan
G().planHide={};D().perform({a:'planrun',on:false});D().perform({a:'next'});
ok(G().ms==='move'&&G().plans.length===1,'the Go step starts and the plan stays visible');
const e2=D().perform({a:'move',ids:{[u1.id]:true},to:T});
ok(!e2&&u1.at===T&&G().plans.length===0,'in Go the unit really moves and its plan disappears: '+e2);
// leaving Move clears plans
G().plans=[{id:100,o:1,ids:[u2.id],from:X,to:T,mid:[]}];D().perform({a:'next'});
ok(w.RealmSim().PH[G().ph]!=='Move'&&G().plans.length===0&&!G().ms,'plans are cleared when the Move phase ends: '+w.RealmSim().PH[G().ph]+' '+G().plans.length+' '+G().ms);
// no Move card -> the Plan step still comes first
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');add('fighter',X,1);
G().ph=1;G().turn=6;G().ms=null;G().cards.hand[1]=[];D().perform({a:'next'});
ok(w.RealmSim().PH[G().ph]==='Move'&&G().ms==='prep','nobody holds a Move card -> the Plan step still comes first');
// disclaimer on the load screens
ok(/older version of the game/.test(d.body.textContent),'the save-loading screens carry the older-saves note');
console.log('done');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)},2500);
