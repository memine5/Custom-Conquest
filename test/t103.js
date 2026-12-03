// The Archmage: replaces the Lich, picks a school in the Income phase.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const d=w.document;d.getElementById('m-sand').click();
const D=()=>w.RealmDebug(),G=()=>D().G,I=()=>w.RealmIllusion(),A=()=>w.RealmArch(),M=()=>w.RealmMore();let cells=D().cells;
G().sandbox=false;G().noCards=false;
const mk=(def,at,o,ex)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:3,left:3},ex||{});G().units.push(u);return u};
const X=cells.findIndex(c=>!c.sea&&!c.dungeon&&!c.cap);
// roster
const ro=w.RealmRoster?w.RealmRoster():null;
ok(!/The Lich/.test(h)&&/The Archmage/.test(h),'Lich is gone, the Archmage is in');
ok(/Choose a school in each Income phase/.test(h),'Attune text');
G().units=G().units.filter(u=>u.at!==X);
const ar=mk('archmage',X,1,{hp:5,mhp:5,left:1});
// school only in the Income phase
G().ph=2;ok(A().doSchool(1,ar.id,'nec')==='Choose a school in the Income phase.','no school outside the Income phase');
G().ph=6;ok(A().doSchool(1,ar.id,'nec')===''&&ar.el==='nec','Necromancy picked in the Income phase');
// necromancy: a unit dying in its space raises a Foot Soldier (not for Foot Soldiers)
{const v=mk('fighter',X,2,{hp:1});const n0=G().units.filter(u=>u.def==='foot'&&u.owner===1&&!u.dead).length;
 const res={kill:[],cap:[]};I().dealHit({u:ar,o:1},v,res,5);
 ok(v.dead&&G().units.filter(u=>u.def==='foot'&&u.owner===1&&!u.dead).length===n0+1,'Necromancy raises a Foot Soldier when a unit dies in its space');
 const f=mk('foot',X,2,{hp:1});const n1=G().units.filter(u=>u.def==='foot'&&u.owner===1&&!u.dead).length;
 I().dealHit({u:ar,o:1},f,{kill:[],cap:[]},5);
 ok(f.dead&&G().units.filter(u=>u.def==='foot'&&u.owner===1&&!u.dead).length===n1,'a dying Foot Soldier does not raise another');}
// evocation: Powerful attack and 4 dice
{A().doSchool(1,ar.id,'evo');ok(I().rollSet,'');
 const e=mk('foot',X,2,{hp:9});const b={at:X,sides:[1,2],att:{1:1},round:1,done:false,retreating:0,reinf:0,log:[],remote:{},assist:{}};
 const rs=I().rollSet(b,[ar]);ok(rs.length===4&&rs.every(r=>true),'Evocation rolls 4 dice ('+rs.length+')');
 A().doSchool(1,ar.id,'abj');const rs2=I().rollSet(b,[ar]);ok(rs2.length===2,'base is 2 dice ('+rs2.length+')');}
// abjuration: the group is warded, 5 hits negated per turn
{const al=mk('foot',X,1,{hp:9});ok(A().wardedSpace(al),'units in the Archmage space are warded');
 const hp0=al.hp;for(let i=0;i<5;i++)I().dealHit({u:mk('foot',X,2,{hp:1}),o:2},al,{kill:[],cap:[]},1);
 ok(al.hp===hp0,'the first 5 hits are negated (hp '+al.hp+')');
 I().dealHit({u:mk('foot',X,2,{hp:1}),o:2},al,{kill:[],cap:[]},1);
 ok(al.hp===hp0-1,'the sixth hit lands');}
// divination: +5 income
{A().doSchool(1,ar.id,'abj');const i0=M().income(1);A().doSchool(1,ar.id,'div');
 ok(M().income(1)===i0+5,'Divination adds 5g income ('+i0+' -> '+M().income(1)+')');
 const C=M().ensureCards();C.deck[1]='stone';C.pile[1]=['stone-toll-gates','stone-toll-gates','stone-toll-gates'];C.hand[1]=[];C.started=true;C.opened=true;G().cardset={eh:5,th:3,ed:1,td:1,so:2,bf:true};
 M().drawPhase();ok(C.hand[1].length===2,'Divination draws 1 extra Event card in the Draw phase ('+C.hand[1].length+')');}
// the picker minimises after a choice and opens again from the chip
{G().ph=6;G().units.filter(u=>u.def==='archmage').forEach(u=>{if(u.id!==ar.id)u.dead=true});delete ar.el;
 try{D().perform({a:'cardsel',i:-1})}catch(e){}
 let bar=d.getElementById('pickbar');
 ok(bar&&!bar.classList.contains('archmini')&&/Attune the Archmage/.test(bar.textContent),'the picker is open before a school is chosen');
 [...bar.querySelectorAll('button')].find(b=>b.textContent==='Attune').click();
 bar=d.getElementById('pickbar');
 ok(ar.el&&bar&&bar.classList.contains('archmini')&&/change/.test(bar.textContent),'it shrinks to a chip after you choose ('+(bar&&bar.textContent)+')');
 bar.querySelector('button').click();bar=d.getElementById('pickbar');
 ok(bar&&!bar.classList.contains('archmini'),'clicking the chip opens it again');}
// Enchantment: +1 move, Flying, Storm surge with 1d20
{const D2=()=>w.RealmDebug().api;ar.el='abj';const m0=I().TDEF?0:0;
 const mv0=M().mvOf(ar);A().doSchool(1,ar.id,'enc');
 ok(M().mvOf(ar)===mv0+1&&mv0===2,'Enchantment gives +1 move ('+mv0+' -> '+M().mvOf(ar)+')');
 ok(M().kw(ar,'flying')&&M().kw(ar,'storm surge'),'it has Flying and Storm surge');
 const b2={at:X,att:{},round:0,log:[],remote:{},assist:{},ss:1};
 ok(I().rollSet(b2,[ar]).length===1,'its Storm surge rolls 1 die');
 const b3={at:X,sides:[1,2],att:{1:1},round:1,done:false,retreating:0,reinf:0,log:[],remote:{},assist:{}};
 ok(I().rollSet(b3,[ar]).length===2,'in battle it still rolls 2d20');}
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'PASS');process.exit(fails?1:0)},500);
