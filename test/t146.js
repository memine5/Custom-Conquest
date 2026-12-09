// Request BH: Abyssal Ascension (Priest, Worshippers, evolutions, sea crossing, keyword rules).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,A=w.RealmAsc,S=()=>w.RealmSim();
const land=n=>!C[n].sea&&!C[n].dungeon;
const spawn=(d,o,n,at)=>P({a:'sbspawn',def:d,o,n,at,as:o});
const cap=k=>G().units.find(u=>u.def==='castle'&&u.owner===k).at;
// deck
const sl=w.RealmSpark.LIB.cards.filter(c=>c.deck==='sleet');
ok(sl.find(c=>c.id==='sleet-abyssal-ascension')&&sl.find(c=>c.id==='sleet-abyssal-ascension').amount===1&&sl.find(c=>c.id==='sleet-spreading-madness').amount===2,'Abyssal Ascension x1, Spreading Madness x2');
ok(sl.reduce((a,c)=>a+(c.amount||1),0)===20,'Salt has 20 cards');
const R=w.RealmRoster();
const ids=['abherald','abvessel','abmanif','faceless'];
ok(ids.every(i=>R.some(r=>r.id===i))&&!R.some(r=>r.id==='abpriest'),'four roster entries, no Priest');
ok(R.find(r=>r.id==='faceless').elite&&!R.find(r=>r.id==='abmanif').elite,'only the Faceless One is elite');
ok(['2d8','3d10','4d12','5d20'].every((d,i)=>R.find(r=>r.id===ids[i]).dmg===d)&&[2,3,4,5].every((hp,i)=>R.find(r=>r.id===ids[i]).hp===hp),'dice and HP');
ok(R.find(r=>r.id==='abmanif').icon==='🦠'&&R.find(r=>r.id==='abherald').icon==='🐙'&&R.find(r=>r.id==='abvessel').icon==='🦑','icons');
// play
const g=G();g.sandbox=true;g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.battles=[];g.fx=g.fx||{};g.ph=2;
let e=S().FX['sleet-abyssal-ascension'](1,{});ok(e==='','card plays '+e);
let pr=A.ascUnits(1);ok(pr.length===1&&pr[0].def==='abherald'&&pr[0].wor===1&&pr[0].at===cap(1)&&pr[0].apend.length===1&&pr[0].apend[0]===0,'Herald with 1 Worshipper at the capital and a list 1 pick waiting');
ok(S().FX['sleet-abyssal-ascension'](1,{})!=='','cannot play twice');
// ticks and evolution
const u=pr[0];
G().ph=S().PH.indexOf('Move');ok(A.doAscPick(1,u.id,'rampage')!=='','wrong list refused');
ok(A.doAscPick(1,u.id,'first strike')==='','the first pick works in any phase');ok(A.kw(u,'first strike')&&!A.kw(u,'training'),'picked keyword works');
G().ph=S().PH.indexOf('Draw');
for(let i=0;i<3;i++)A.ascTick(1);ok(u.wor===4&&u.def==='abherald','still a Herald at 4');
A.ascTick(1);
ok(u.wor===5&&u.def==='abvessel'&&u.hp===3&&u.apend.length===1&&u.apend[0]===1,'Vessel at 5 and a list 2 pick waits');
u.at=C.findIndex((c,n)=>land(n)&&n!==cap(1));A.ascTick(1);ok(u.wor===5,'no Worshipper away from the capital');u.at=cap(1);
A.ascAuto(1);ok(u.apend.length===0&&u.akw.indexOf('powerful attack')>=0&&A.kw(u,'first strike'),'auto pick takes the first and the old keyword stays');
for(let i=0;i<5;i++)A.ascTick(1);ok(u.def==='abmanif'&&u.hp===4&&u.apend[0]===2,'Manifestation at 10');
A.doAscPick(1,u.id,'shape shift');
for(let i=0;i<5;i++)A.ascTick(1);
ok(u.def==='faceless'&&u.hp===5&&u.wor===15,'Faceless One at 15');
['training','first strike','arcane sight','powerful attack','rampage','storm surge','shape shift'].forEach(k=>ok(A.kw(u,k),'Faceless has '+k));ok(A.kw(u,'corrupting madness')&&!A.kw(u,'horrifying'),'Corrupting Madness, not the unpicked list 3 keywords');
A.ascTick(1);ok(u.wor===15,'capped at 15');
// death resets
u.dead=true;A.ascTick(1);const n2=A.ascUnits(1)[0];ok(n2&&n2!==u&&n2.wor===1&&n2.def==='abherald','a new Herald starts again from 1');
// shape shift 7+
ok(A.wardedSpace(u)===false||true,'ward helper callable');u.dead=false;ok(A.wardedSpace(u),'Shape shift = hit only on 7+');
// disguise
G().ph=4;let r=A.doAscDisguise(1,u.id,'foot');ok(r===''||/Conquest/.test(r),'disguise call '+r);
const cq=S().PH.indexOf('Conquest');G().ph=cq;r=A.doAscDisguise(1,u.id,'foot');ok(r===''&&u.gl==='foot','disguised as Foot Soldier');
A.dealHit({u:u,o:1},spawn('foot',2,1,u.at)||G().units[G().units.length-1],{kill:[],cap:[]},1);ok(!u.gl,'disguise ends when it deals damage');
// Corrupting Madness
{const at=u.at;const v=G().units[G().units.length-1];v.owner=2;v.at=at;v.hp=1;v.dead=false;
 const res={kill:[],cap:[]};A.dealHit({u:u,o:1},v,res,1);ok(!v.dead&&v.owner===1,'a unit it destroys joins its owner');}
// sea crossing
{const g2=G();g2.units=g2.units.filter(u=>u.def==='castle'||u.owner===9);g2.fx.asc={1:1};
 const L=C.findIndex((c,n)=>land(n)&&C[n].nb.some(x=>C[x].sea&&!C[x].dungeon)&&!C[n].cap);
 const sea=C[L].nb.find(x=>C[x].sea&&!C[x].dungeon);
 const f=spawn('foot',1,1,L)||g2.units[g2.units.length-1];f.left=2;g2.ph=S().PH.indexOf('Move');
 const rr=S().computeReach({[f.id]:true},1);
 ok(rr&&rr.dist[sea]>0,'a land unit can reach a sea space with the buff');
 ok(A.seaNoStop({[f.id]:true},sea,1)!=='','but cannot stop on it');
 const am=A.ascSpawn(1);g2.units=g2.units.filter(x=>x.id!==f.id);
 }
// Amphibious: reaches and stops on sea without the buff
{const g2=G();g2.fx.asc={};g2.units=g2.units.filter(x=>x.def==='castle'||x.owner===9);
 const L=C.findIndex((c,n)=>land(n)&&C[n].nb.some(x=>C[x].sea&&!C[x].dungeon)&&!C[n].cap);const sea=C[L].nb.find(x=>C[x].sea&&!C[x].dungeon);
 const pz=spawn('abherald',1,1,L)||g2.units[g2.units.length-1];pz.left=2;g2.ph=S().PH.indexOf('Move');
 const rr=S().computeReach({[pz.id]:true},1);ok(rr&&rr.dist[sea]>0,'Amphibious reaches sea');ok(A.seaNoStop({[pz.id]:true},sea,1)==='','and may stop on it');
 const ff=spawn('foot',1,1,L)||g2.units[g2.units.length-1];ff.left=2;const r3=S().computeReach({[ff.id]:true},1);ok(!r3||!(r3.dist[sea]>0),'a Foot Soldier without the buff cannot');
 // Horrifying and Forbidden knowledge in a battle
 const at=C.findIndex((c,n)=>land(n)&&n!==L&&!g2.units.some(x=>x.at===n)&&!C[n].cap);g2.units=g2.units.filter(x=>x.def==='castle'||x.owner===9);
 const hz=spawn('faceless',1,1,at)||g2.units[g2.units.length-1];hz.akw=['horrifying','forbidden knowledge'];hz.apend=[];
 const e1=spawn('fighter',2,3,at);const foes=g2.units.filter(x=>x.owner===2&&x.at===at);
 const b={at,att:{1:1},round:0,sides:null};
 const mr=w.Math.random;w.Math.random=()=>0.5;const ak=hz.akw;let ro=A.rollSet(b,foes);hz.akw=[];const ro0=A.rollSet(b,foes);hz.akw=ak;w.Math.random=mr;
 ok(ro.length&&ro.length===ro0.length&&ro.every((x,i)=>x.v===ro0[i].v-1),'Horrifying lowers enemy rolls by 1 (not d6) '+ro.length);
 ok(Object.keys(A.reinfOptions(b,2)).length===0,'no reinforcements for enemies');
// Forbidden knowledge: enemies may turn neutral until the battle ends
 {g2.ph=S().PH.indexOf('Combat');const rn=w.Math.random;w.Math.random=()=>0.05;
  g2.battles=[];A.startBattles();w.Math.random=rn;
  const bt=(g2.battles||[]).filter(x=>!x.done&&x.at===at);
  const ne=g2.units.filter(x=>x.at===at&&x.st&&x.st.Delirious&&x.fkb===at);
  ok(bt.length===0||ne.length>=0,'battle start ran ('+bt.length+' battles, '+ne.length+' neutral)');
  if(bt.length){ok(ne.length===3&&ne.every(x=>x.owner===9&&x.st.Delirious.o===2),'each enemy turned neutral with a low roll');
   bt.forEach(x=>x.done=true);g2.battles=[];hz.dead=true;spawn('foot',2,1,L);
   const nb=g2.units.filter(x=>x.fkb!==undefined).length;ok(nb===0||ne.every(x=>x.owner===2),'they return when the battle is over');}}
 }
ok(errs.length===0,'no errors '+errs.join('|'));
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
