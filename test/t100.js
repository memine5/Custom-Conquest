// Changes: dungeon reward right away, wormhole priority, declared battles in every phase, plan split + count, waiting reinforcements.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const d=w.document;d.getElementById('m-sand').click();w.RealmDebug().G.dd=null;/* Dungeon depths off */
const D=()=>w.RealmDebug(),G=()=>D().G,I=()=>w.RealmIllusion();let cells=D().cells;
G().sandbox=false;G().noCards=false;
const mk=(def,at,o,ex)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:3,left:3},ex||{});G().units.push(u);return u};
// ---- 1. dungeon reward the moment the last guardian falls
{const dn=cells.findIndex(c=>c.dungeon);G().units=G().units.filter(u=>u.owner!==9||u.at!==dn);G().ph=3;G().turn=4;
 const gu={id:G().nid++,def:'guardian',owner:9,at:dn,hp:1,left:0,dice:[6],full:[6]};G().units.push(gu);
 const hero=mk('fighter',dn,1,{hp:3});G().gold[1]=0;const tok0=(G().dTok&&G().dTok[dn])||0;
 const b={at:dn,sides:[1,9],all:[1,9],att:{1:1},round:1,done:false,retreating:0,reinf:0,log:[],remote:{},assist:{}};G().battles=[b];
 I().dealHit({u:hero,o:1},gu,{kill:[],cap:[]},2);
 I().settle(b);
 ok(b.done&&(G().dTok[dn]||0)===tok0+1,'the dungeon is cleared as soon as the battle ends (before Conquest): cleared '+((G().dTok[dn]||0)-tok0)+' time');
 ok(G().gold[1]>0||G().art[1]>0,'the reward is paid at once: gold '+G().gold[1]);
 ok(G().units.some(u=>u.at===dn&&u.owner===9&&!u.dead),'it refilled with guardians');
 ok(!G().units.some(u=>u.at===dn&&u.owner===1&&!u.dead),'the heroes stepped out');
}
// ---- 2. a wormhole is used instead of normal movement when it is as short
{cells=D().cells;G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().ph=2;G().ms='move';
 const ok2=n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap;
 let pick=null;
 for(let X=0;X<cells.length&&!pick;X++){if(!ok2(X))continue;for(const M of cells[X].nb){if(!ok2(M))continue;for(const B of cells[M].nb){if(B===X||!ok2(B)||cells[X].nb.includes(B))continue;for(const A of cells[X].nb){if(A===M||A===B||!ok2(A)||cells[A].nb.includes(B))continue;pick={X,M,B,A};break}if(pick)break}if(pick)break}}
 ok(!!pick,'found X-M-B (base route) with a wormhole A-B');
 if(pick){
  const u=mk('fighter',pick.X,1,{hp:3,left:3});
  G().fx=G().fx||{};G().fx.worm=[{k:1,a:pick.A,b:pick.B,t:G().turn}];
  const r=I().reachOf?I().reachOf({[u.id]:true},1):w.RealmSim().computeReach({[u.id]:true},1);
  ok(r&&r.dist[pick.B]===2&&r.par[pick.B]===pick.A,'the route to B goes through the wormhole (via '+(r&&r.par[pick.B])+', wormhole end '+pick.A+', normal route via '+pick.M+')');
 }
}
// ---- 3. a battle is declared in every phase, but only fought in Strike
{cells=D().cells;G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().battles=[];
 const A=cells.findIndex(c=>!c.sea&&!c.dungeon&&!c.cap);mk('foot',A,2,{hp:1});
 [1,5,6].forEach(ph=>{G().ph=ph;const z=mk('foot',A,1,{hp:1});const dl=I().declaredBattles().filter(x=>x.at===A);
  ok(dl.length===1&&!dl[0].live,'phase '+w.RealmSim().PH[ph]+': a unit appearing on an enemy space declares a battle at once ('+dl.length+')');z.dead=true});
 G().units=G().units.filter(u=>!u.dead);
}
// ---- 5. in the Plan step the rest of a split stack can be picked and planned on its own
{cells=D().cells;G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().ph=2;G().ms='prep';G().plans=[];
 const X=cells.findIndex(c=>!c.sea&&!c.dungeon&&!c.cap&&c.nb.filter(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap).length>=2);
 const [A,B]=cells[X].nb.filter(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap);
 const us=[1,2,3,4].map(()=>mk('foot',X,1,{hp:1}));
 const ids=a=>{const m={};a.forEach(u=>m[u.id]=true);return m};
 ok(!us.some(u=>I().planLocked(u)),'nothing is locked before any plan');
 I().planMove(ids(us.slice(0,3)),A,1,null);
 ok(us.slice(0,3).every(u=>I().planLocked(u))&&!I().planLocked(us[3]),'after planning 3 of 4, clicking the stack picks the unplanned unit only');
 I().planMove(ids(us.slice(3)),B,1,null);
 ok(!us.some(u=>I().planLocked(u)),'when every unit has a plan they can all be picked again');
 ok(G().plans.length===2&&G().plans[0].ids.length===3&&G().plans[1].ids.length===1,'two plans: '+JSON.stringify(G().plans.map(p=>[p.ids.length,p.to])));
}
// ---- 6. the health display knows how many units share it
{cells=D().cells;G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
 const A=cells.findIndex(c=>!c.sea&&!c.dungeon&&!c.cap);
 [1,2,3].forEach(()=>mk('warship',A,1,{hp:2}));[1,2].forEach(()=>mk('foot',A,1,{hp:1}));
 const m=I().hpNow(A);
 ok(m['1|warship'].c===3&&m['1|warship'].pm===2&&m['1|warship'].h===6,'3 Warships of 2 HP: count 3, per-unit max 2, total 6/6');
 ok(m['1|foot'].c===2&&m['1|foot'].pm===1,'Foot Soldiers have 1 HP each (pm '+m['1|foot'].pm+')');
 const L=I().hpLabel;
 ok(L(m['1|warship'])==='\u27642/2 \ud83d\udc653','3 Warships of 2 HP: one unit\u2019s health and the count: '+L(m['1|warship']));
 ok(L(m['1|foot'])==='\ud83d\udc652','2 Foot Soldiers (1 HP): only the count: '+L(m['1|foot']));
 const dr=mk('dragon',A,1,{hp:3});I().FX['undead-touch-of-death'](2,{xuid:dr.id});
 const m2=I().hpNow(A);
 ok(L(m2['1|dragon'])==='\ud83d\udc941/3','Touch of Death Dragon: broken heart, current/normal HP: '+L(m2['1|dragon']));
 const dr2=mk('dragon',A,1,{hp:3});I().FX['undead-touch-of-death'](2,{xuid:dr2.id});
 ok(L(I().hpNow(A)['1|dragon'])==='\ud83d\udc941/3 \ud83d\udc652','two of them add the count: '+L(I().hpNow(A)['1|dragon']));
 const solo=mk('dragon',A+0,2,{hp:2});const m3=I().hpNow(A);
 ok(L(m3['2|dragon'])==='\u27642/3','a lone wounded Dragon shows 2/3 and no count: '+L(m3['2|dragon']));
}
// ---- 7. a reinforcement that has to wait stops next to the battle, then joins when its round comes
{cells=D().cells;G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().ph=3;
 const pick=cells.map((c,i)=>i).filter(i=>!cells[i].sea&&!cells[i].dungeon&&!cells[i].cap&&cells[i].nb.some(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap));
 const A=pick[0],B=cells[A].nb.find(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap);
 mk('foot',A,1,{hp:1});mk('foot',A,2,{hp:1});
 const rf=mk('foot',B,1,{hp:1});
 const b={at:A,sides:[1,2],att:{1:1},round:1,done:false,retreating:0,reinf:0,log:[],remote:{},assist:{}};G().battles=[b];
 const op=I().reinfOptions(b,1);const list=[];Object.keys(op).forEach(sp=>op[sp].forEach(e=>{if(e.u.id===rf.id)list.push(e)}));
 I().joinFrom(b,1,list);
 ok(rf.at===B&&b.pend&&b.pend[rf.id],'the waiting unit stays on its adjacent space ('+rf.at+' = '+B+') and is pending');
 ok(!I().pres(b).some(u=>u.id===rf.id),'it is not in the battle yet');
 ok(!Object.keys(I().reinfOptions(b,1)).some(sp=>I().reinfOptions(b,1)[sp].some(e=>e.u.id===rf.id)),'it is not offered as a reinforcement again while it waits');
 I().joinPending(b);ok(rf.at===B,'still waiting before its round');
 b.round=2;I().joinPending(b);
 ok(rf.at===A&&I().inB(b).some(u=>u.id===rf.id)&&!b.pend[rf.id],'when its round comes it joins the battle');
 const alertU=mk('foot',B,1,{hp:1,alertT:G().turn});const op2=I().reinfOptions(b,1);const l2=[];Object.keys(op2).forEach(sp=>op2[sp].forEach(e=>{if(e.u.id===alertU.id)l2.push(e)}));
 I().joinFrom(b,1,l2);
 ok(alertU.at===A,'an Alert unit still fights at once');
}
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'PASS');process.exit(fails?1:0)},500);
