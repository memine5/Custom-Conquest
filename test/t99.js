// Bug batch: dungeon cleared when everyone dies, opening hand with buff, durable cards, reinforcement wait, homeland, king of the hill.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const d=w.document;d.getElementById('m-sand').click();w.RealmDebug().G.dd=null;/* Dungeon depths off */
const D=()=>w.RealmDebug(),G=()=>D().G,I=()=>w.RealmIllusion();let cells=D().cells;
G().sandbox=false;G().noCards=false;
const mk=(def,at,o,ex)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:3,left:3},ex||{});G().units.push(u);return u};
// ---- 2. dungeon cleared although every hero and guardian dies on the same turn
const dn=cells.findIndex(c=>c.dungeon);
G().units=G().units.filter(u=>u.owner!==9||u.at!==dn);
const gu={id:G().nid++,def:'guardian',owner:9,at:dn,hp:1,left:0,dice:[6],full:[6]};G().units.push(gu);
const hero=mk('fighter',dn,1,{hp:1});
G().turn=5;G().gold[1]=0;const tok0=(G().dTok&&G().dTok[dn])||0;
I().dealHit({u:hero,o:1},gu,{kill:[],cap:[]},2);
hero.dead=true;
ok(gu.dead&&G().dLK&&G().dLK[dn]&&G().dLK[dn].k===1,'the last guardian’s killer is remembered: '+JSON.stringify(G().dLK&&G().dLK[dn]));
G().units=G().units.filter(u=>!u.dead);
I().dungeons();
ok(G().gold[1]>0||G().art[1]>0||(G().dtreas&&true),'the dungeon is cleared and paid although every unit died: gold '+G().gold[1]);
ok(G().dTok[dn]===tok0+1,'cleared count went up');
ok(G().units.some(u=>u.at===dn&&u.owner===9&&!u.dead),'the dungeon refilled with guardians');
// ---- 3. durable cards on units with more than 1 HP
{const FX=I().FX;const land=cells.map((c,i)=>i).filter(i=>!cells[i].sea&&!cells[i].dungeon&&!G().units.some(u=>u.at===i));
 const X=land[0];
 const dr=mk('dragon',X,2,{hp:3}),ws=mk('foot',land[1],2,{hp:1});
 const e1=FX['undead-touch-of-death'](1,{xuid:dr.id});
 ok(e1===''&&dr.hp===1&&I().maxHp(dr)===1,'Touch of Death on a 3 HP Dragon: hp '+dr.hp+' max '+I().maxHp(dr)+' ('+e1+')');
 I().conquest();
 ok(dr.hp===1,'it stays at 1 HP after the Conquest heal: '+dr.hp);
 const dr3=mk('warship',land[3],2,{hp:2});dr3.tb=1;dr3.hp=3;FX['undead-touch-of-death'](1,{xuid:dr3.id});I().conquest();
 ok(dr3.hp===1&&I().maxHp(dr3)===1,'Touch of Death sets max HP to exactly 1 even with a Treasure HP bonus: '+dr3.hp+'/'+I().maxHp(dr3));
 const dr2=mk('dragon',land[2],2,{hp:3});dr2.hp=1;
 const e2=FX['undead-blight'](1,{eat2:land[2]});
 ok(e2===''&&(dr2.st&&dr2.st["Blighted"]&&dr2.st["Blighted"].u===G().turn),'Blight marks the Dragon: '+e2+' blt '+dr2.blt);
 I().conquest();
 ok(dr2.hp===1,'a blighted Durable Dragon does not heal this turn: hp '+dr2.hp);
 G().turn++;I().conquest();
 ok(dr2.hp===3,'it heals the turn after: hp '+dr2.hp);
}
// ---- 4. reinforcements wait one combat round, also units of a type that is already in the battle
{G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().ph=3;
 const pick=cells.map((c,i)=>i).filter(i=>!cells[i].sea&&!cells[i].dungeon&&!cells[i].cap&&cells[i].nb.some(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap));
 const A=pick[0],B=cells[A].nb.find(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap);
 const att=[mk('foot',A,1,{hp:1}),mk('foot',A,1,{hp:1})],def2=[mk('foot',A,2,{hp:1}),mk('foot',A,2,{hp:1})];
 const rf=[mk('foot',B,1,{hp:1}),mk('foot',B,1,{hp:1})];
 const b={at:A,sides:[1,2],att:{1:1},round:1,done:false,retreating:0,reinf:0,log:[],remote:{},assist:{}};G().battles=[b];
 const op=I().reinfOptions(b,1);const list=[];Object.keys(op).forEach(sp=>op[sp].forEach(e=>{if(e.u.def==='foot')list.push(e)}));
 ok(list.length===2,'two Foot Soldiers next door can reinforce: '+list.length);
 I().joinFrom(b,1,list);
 ok(rf.every(u=>I().waits(u,b)),'the reinforcing Foot Soldiers wait this combat round although Foot Soldiers already fight there');
 ok(I().inB(b).filter(u=>u.owner===1).length===2,'only the 2 Foot Soldiers already in the battle fight: '+I().inB(b).filter(u=>u.owner===1).length);
 const rolls=I().rollSet(b,I().inB(b).filter(u=>u.owner===1));
 ok(rolls.every(r=>!rf.includes(r.u)),'the waiting units roll no dice');
 b.round=2;I().joinPending(b);
 ok(rf.every(u=>!I().waits(u,b))&&I().inB(b).filter(u=>u.owner===1).length===4,'next combat round they fight: '+I().inB(b).filter(u=>u.owner===1).length);
}
// ---- 8. units can board an Airship over land
{G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().ph=2;
 const L=cells.map((c,i)=>i).filter(i=>!cells[i].sea&&!cells[i].dungeon&&!cells[i].cap&&cells[i].nb.filter(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap).length>=2);
 const A=L[0],B=cells[A].nb.find(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap);
 const air=mk('airship',A,1,{hp:5}),f1=mk('foot',B,1,{hp:1}),f2=mk('foot',B,1,{hp:1});
 const e=D().perform({a:'move',ids:{[f1.id]:true,[f2.id]:true},to:A,board:1,as:1});
 ok(!e&&f1.on===air.id&&f2.on===air.id,'two Foot Soldiers board the Airship over land: '+e+' on '+f1.on+'/'+f2.on);
 const f3=mk('foot',B,1,{hp:1});
 const e3=D().perform({a:'move',ids:{[f3.id]:true},to:A,as:1});
 ok(!e3&&!f3.on&&f3.at===A,'moving without choosing to board does not board: on '+f3.on);
}
// ---- 13. the King of the hill flag sits in the middle of the map
{const types=['random','continent','ring','arch'];
 let worst=0;
 for(let i=0;i<8;i++){
  d.getElementById('m-sand').click();w.RealmDebug().G.dd=null;
  const set={w_koth:true,w_koth_n:5};
  const ww=w.RealmDebug();const Wn=I().winInit(set);
  if(!Wn){break}
  const hill=Wn.hill,cs=ww.cells;let cx=0,cy=0;cs.forEach(c=>{cx+=c.p[0];cy+=c.p[1]});cx/=cs.length;cy/=cs.length;
  const land=cs.map((c,n)=>n).filter(n=>!cs[n].sea&&!cs[n].dungeon&&!cs[n].cap&&!cs[n].owner);
  const dist=n=>Math.hypot(cs[n].p[0]-cx,cs[n].p[1]-cy);
  const best=Math.min.apply(null,land.map(dist));
  worst=Math.max(worst,dist(hill)-best);
 }
 ok(worst<60,'the flag is among the most central free land spaces (worst gap to the best: '+worst.toFixed(1)+')');
}
// ---- 9. every kingdom starts owning its whole homeland (guard test: not reproduced)
{let bad=0,tot=0;
 for(let i=0;i<15;i++){D().perform({a:'newmap'});const cs=D().cells;
  for(let k=1;k<=4;k++){const hc=cs.map((c,n)=>n).filter(n=>cs[n].t==='home'+k);tot+=hc.length;bad+=hc.filter(n=>cs[n].owner!==k).length}}
 ok(tot>0&&bad===0,'every homeland space starts owned by its kingdom on '+15+' maps ('+tot+' spaces, '+bad+' not owned)');
}
// ---- 5/10/12. storm surge is checked on every space of a move, not only the last one
cells=D().cells;
{G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().ph=2;G().oa=null;
 const sea=cells.map((c,i)=>i).filter(i=>cells[i].sea);
 let pick=null;
 for(const S of sea){for(const Y of cells[S].nb){if(!cells[Y].sea)continue;for(const X of cells[Y].nb){if(!cells[X].sea||X===S||cells[S].nb.includes(X))continue;for(const Z of cells[Y].nb){if(!cells[Z].sea||Z===S||Z===X||cells[S].nb.includes(Z)||cells[X].nb.includes(Z))continue;pick={S,Y,X,Z};break}if(pick)break}if(pick)break}if(pick)break}
 ok(!!pick,'found a sea route X-Y-Z with Y next to the storm elemental');
 if(pick){
  const el=mk('storm',pick.S,2,{hp:2});
  const ws=mk('warship',pick.X,1,{hp:2,left:3});
  const e=I().doMove({[ws.id]:true},pick.Z,1,[pick.Y]);
  ok(!e,'the warship moves X to Z through Y: '+e+' [ph '+G().ph+' ms '+G().ms+' turn '+G().turn+' left '+ws.left+' moved '+ws.moved+' at '+ws.at+']');
  ok(G().oa&&G().oa.ev&&G().oa.ev.some(ev=>ev.q==='surge'&&ev.at===pick.Y),'storm surge fired on the space it passed (Y), not only the last one: events '+JSON.stringify((G().oa&&G().oa.ev||[]).map(ev=>[ev.at,ev.q,ev.dl])));
  ok((G().oa&&G().oa.ev||[]).every(ev=>ev.dl===undefined||ev.dl>=240),'its hits are timed to when the unit arrives');
 }
}
// ---- 6. both sides get the Fight on / Retreat choice, also a side that can only reinforce
{cells=D().cells;G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().ph=I()&&G().ph;
 const pick=cells.map((c,i)=>i).filter(i=>!cells[i].sea&&!cells[i].dungeon&&!cells[i].cap&&cells[i].nb.filter(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap).length>=2);
 const A=pick[0],nb=cells[A].nb.filter(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap);
 mk('foot',A,1,{hp:1});mk('foot',A,2,{hp:1});
 mk('fighter',nb[0],2,{hp:3});mk('fighter',nb[1]||nb[0],1,{hp:3});/* each side has at least a reinforcement to call in, whether or not it can retreat */
 const b={at:A,sides:[1,2],att:{1:1},round:1,done:false,retreating:0,reinf:0,log:[],remote:{},assist:{}};G().battles=[b];
 const ro=o=>I().retreatOptions(b,o).length;
 const need=I().rwNeed(b);
 ok(need.includes(1)&&need.includes(2),'both sides are asked: '+JSON.stringify(need)+' (retreat options '+ro(1)+'/'+ro(2)+')');
}
// ---- 7. star-card damage plays when the strike lands
{cells=D().cells;G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().oa=null;
 const land=cells.map((c,i)=>i).filter(i=>!cells[i].sea&&!cells[i].dungeon&&!cells[i].cap);
 const X=land[0];mk('foot',X,2,{hp:1});mk('fighter',X,2,{hp:3});
 const FX=I().FX;
 const e=FX['stars-shooting-star'](1,{s_hit:X});
 const ev=(G().oa&&G().oa.ev)||[];
 ok(!e&&ev.length>0&&ev.every(x=>x.dl>=500),'Shooting Star hits are delayed until the star lands: '+e+' '+JSON.stringify(ev.map(x=>[x.at,x.dl])));
 const nb=cells[X].nb.find(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap);
 mk('foot',nb,2,{hp:1});mk('fighter',X,2,{hp:3});G().oa=null;
 const origR=w.Math.random;w.Math.random=()=>0.99;
 const e2=FX['stars-meteor-shower'](1,{s_hit:X});w.Math.random=origR;
 const ev2=(G().oa&&G().oa.ev)||[];
 ok(!e2&&ev2.length>0&&ev2.every(x=>x.dl>=500),'Meteor Shower hits (target and splash) are delayed until each strike lands: '+e2+' '+JSON.stringify(ev2.map(x=>[x.at,x.dl])));
}
// ---- 11. Arcane sight: any eligible unit (lowest level or one above) can be hit when nobody picks
{cells=D().cells;G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
 const pick=cells.map((c,i)=>i).filter(i=>!cells[i].sea&&!cells[i].dungeon&&!cells[i].cap);const A=pick[0];
 const lo=mk('foot',A,2,{hp:1}),hi=mk('fighter',A,2,{hp:3}),wz=mk('wizard',A,1,{hp:1});
 const b={at:A,sides:[1,2],att:{1:1},round:1,done:false,retreating:0,reinf:0,log:[],remote:{},assist:{}};G().battles=[b];
 const seen={};for(let i=0;i<60;i++){const t=I().pick1(b,wz,undefined,false,6);if(t)seen[t.def]=1}
 ok(seen.foot&&seen.fighter,'a Wizard (Arcane sight) can hit both the lowest level and one above it: '+Object.keys(seen));
 const fg=mk('fighter',A,1,{hp:3});const only={};for(let i=0;i<40;i++){const t=I().pick1(b,fg,undefined,false,6);if(t)only[t.def]=1}
 ok(only.foot&&!only.fighter,'a unit without Arcane sight still hits the lowest level first: '+Object.keys(only));
}
// ---- 1. every seat starts with the same number of cards, with or without a permanent buff in the deck
{cells=D().cells;const lib=w.RealmCards.get();const dk=n=>lib.decks.find(x=>new RegExp(n,'i').test(x.name));
 const C=()=>G().cards;G().cardset={eh:5,th:3,ed:0,td:0,so:2,bf:true};G().noCards=false;G().sandbox=false;G().ph=0;
 [[1,'nebula'],[2,'blood']].forEach(([k,n])=>{const r=I().doDeck(k,dk(n).id);if(r)console.log('doDeck',k,n,r)});
 for(let k=1;k<=4;k++){C().hand[k]=[]}
 C().started=false;C().opened=false;G().ph=0;I().drawPhase();
 const sizes=[1,2].map(k=>C().hand[k].length);
 ok(sizes.every(n=>n===2),'both seats start with 2 cards (buff counts as one of them): '+sizes.join('/'));
}
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'PASS');process.exit(fails?1:0)},500);
