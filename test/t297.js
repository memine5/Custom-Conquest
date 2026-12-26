// Request JG: -1 effects never make a d6 roll worse. +1 and -1 cancel; bigger dice work as before.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),G=D.G,C=D.cells,P=w.RealmPriest,R=w.RealmD6;const T=G.turn;
const X=C.findIndex((c,i)=>!c.sea&&!c.dungeon&&!c.cap&&!c.nb.some(n=>C[n].cap));
const mu=(def,o,x)=>{const u=Object.assign({id:G.nid++,def,owner:o,at:X,hp:1,left:2},x||{});G.units.push(u);return u};
const face=n=>{w.Math.random=()=>n};const rnd=w.Math.random;const HI=0.9999;
const mk=x=>{const b=Object.assign({at:X,round:0,att:{1:1},log:[],mods:[],sides:[1,2],remote:{},assist:{}},x||{});G.battles=[b];P.setCtx(b);return b};
const reset=()=>{G.units=[];G.fx={}};
const one=(b,u)=>R.roll(b,[u])[0];
// every -1 effect: [name, set it on units of kingdom 1, extra battle data]
const NEG={
 'Blinding Blood':(f)=>({mods:[{o:1,v:-1}]}),
 'Miasma (Blinded)':(f,e)=>{f.st={Blinded:{u:0}};e.st={Blinded:{u:0}}},
 'Dissonance':()=>{G.fx.chm=[{t:T,k:2,at:X,v:-1,foe:1}]},
 'Consecrate':()=>{G.fx.oam=[{t:T,k:2,at:X,v:-1,foe:1}]},
 'Pact Bane':()=>{G.fx.pae=[{e:'atk',v:-1,who:'own',k:1,t:T}]},
 'Hexed':(f,e)=>{f.st={Hexed:{u:T+1}};e.st={Hexed:{u:T+1}}},
 'Choking Smoke':()=>{G.fx.smoke={};G.fx.smoke[X]={o:2,t:T};G.fx.chk={2:1}},
 'Brown Dwarf':()=>{G.fx.nb=[null,null,{on:1,st:{[X]:'brown'},gd:0}]},
 'Scary':()=>{mu('guardian',9,{gk:'scary',dice:[6],hp:1})},
 'Horrifying':()=>{mu('lich',2,{hp:5})}};
for(const nm in NEG){reset();const f=mu('foot',1),big=mu('warship',1,{hp:2});mu('foot',2);const own=C[X].owner;C[X].owner=nm==='Brown Dwarf'?2:own;
 const b=mk(NEG[nm](f,big)||{});face(HI);let x=one(b,f),y=one(b,big);
 ok(x.r===6&&x.v===6&&x.hit,nm+': a 6 on a d6 still hits ('+x.v+')');
 ok(y.fc===8&&y.v===y.r-1,nm+': a d8 still gets -1 ('+y.r+' -> '+y.v+')');C[X].owner=own}
// +1 and -1 cancel
reset();let f=mu('foot',1);mu('foot',2);let b=mk({mods:[{o:1,v:-1}]});G.fx.chm=[{t:T,k:1,at:X,v:1}];face(HI);let x=one(b,f);
ok(x.v===6&&x.hit,'+1 and -1: a 6 stays a 6');face(4.5/6);x=one(b,f);ok(x.r===5&&x.v===5&&!x.hit,'+1 and -1: a 5 does not hit');
b.mods=[];x=one(b,f);ok(x.v===6&&x.hit,'+1 alone: a 5 hits');
G.fx.chm=[{t:T,k:1,at:X,v:1}];G.fx.smoke={};G.fx.smoke[X]={o:2,t:T};G.fx.chk={2:1};x=one(b,f);ok(x.v===5,'Choking Smoke takes a +1 away on a d6 too');
// Blinded is used up, a second roll is normal
reset();f=mu('foot',1,{st:{Blinded:{u:0}}});mu('foot',2);b=mk();face(HI);x=one(b,f);ok(x.v===6&&!(f.st&&f.st.Blinded),'Blinded is used up by a d6 roll');
// a d8 lowered to a d6
reset();f=mu('warship',1,{hp:2});mu('foot',2);b=mk({mad:{2:1},mods:[{o:1,v:-1}]});face(HI);x=one(b,f);ok(x.fc===6&&x.v===6&&x.hit,'a d8 lowered to a d6 is left out too');
// a roll that can't hit at all stays that way
reset();f=mu('foot',1);mu('foot',2);b=mk({mods:[{o:1,v:-1}]});G.fx.pae=[{e:'skip1',who:'own',k:1,t:T}];face(HI);x=one(b,f);ok(!x.hit&&x.v<6,'a Pact Bane that stops first round hits still does ('+x.v+')');
// guardians
reset();const g=mu('guardian',9,{gk:'tough',dice:[6,8],hp:2});f=mu('foot',1);b=mk({sides:[1,9]});G.fx.smoke={};G.fx.smoke[X]={o:1,t:T};G.fx.chk={1:1};face(HI);
let l=R.roll(b,[g]);ok(l.filter(q=>q.fc===6).every(q=>q.v>=q.r),'a guardian’s d6 is left out ('+l.map(q=>q.fc+':'+q.r+'>'+q.v)+')');
// reroll once: a natural 6 on a d6 with -1 is a hit, so Favoured does not spend a reroll
reset();f=mu('foot',1);mu('foot',2);b=mk({mods:[{o:1,v:-1}],fav:{1:1}});let calls=0;w.Math.random=()=>{calls++;return calls===1?HI:0};x=one(b,f);ok(x.r===6&&x.hit,'a reroll is not spent on a d6 that hits');
// two d6 armies, both at -1: the battle ends
w.Math.random=rnd;reset();G.ph=w.RealmSim().PH.indexOf('Combat');G.sandbox=false;
const fr=Object.keys(w).filter(k=>/^Realm/.test(k)).map(k=>{try{return w[k].fightRound||w[k]().fightRound}catch(e){}}).find(q=>q);
let worst=0,all=true;for(let i=0;i<12;i++){reset();for(let j=0;j<4;j++){mu('foot',1);mu('foot',2)}G.fx.chm=[{t:T,k:1,at:X,v:-1},{t:T,k:2,at:X,v:-1}];b=mk();let n=0;for(;n<300&&!b.done;n++)fr(b,true);worst=Math.max(worst,b.round);all=all&&b.done}
ok(all,'two d6 armies at -1 finish their battle (longest '+worst+' rounds)');
// texts
const S=JSON.stringify(w.RealmCards?(typeof w.RealmCards==='function'?w.RealmCards():w.RealmCards):{});const bad=(S.match(/[^".]*-1 to [^".]*(roll|attack)[^".]*/g)||[]).filter(t=>!/d6 rolls excepted/.test(t));ok(!bad.length,'card texts name the exception '+bad.slice(0,3).join(' | '));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
