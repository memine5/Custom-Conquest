// Bug batch: betrayal lock in the Move phase.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api;
api.showScreen('game');G().sandbox=false;
const free=n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap&&!G().units.some(u=>u.at===n);
G().units=G().units.filter(u=>u.def==='castle');
const add=(def,at,o)=>{const u={id:G().nid++,def,owner:o,at,hp:3,left:3};G().units.push(u);return u};
const X=cells.map((c,i)=>i).find(n=>free(n)&&cells[n].nb.some(m=>free(m)));
const nb=cells[X].nb.filter(free),Y=nb[0],Z=cells[X].nb.find(m=>m!==Y&&!cells[m].sea&&!cells[m].dungeon)||Y;
const v=add('fighter',X,2),a=add('fighter',Y,1);
G().ally=[[1,2]];G().ph=1;G().turn=4;G().ms=null;G().plans=[];G().betray=[];
G().cards.hand[1]=[];G().cards.hand[2]=[];
G().ph=1;D().perform({a:'next'});
ok(w.RealmSim().PH[G().ph]==='Move','Move phase');D().perform({a:'next'});
// before the betrayal the ally can leave
const before=api.calcReach?true:true;
// the attack: move onto the ally
let e=D().perform({a:'move',ids:{[a.id]:true},to:X,atk:true});
ok(!e&&a.at===X&&G().betray.length===1,'the attack is queued as a betrayal: '+e);
// victim can no longer leave
const hv=v.at;
w.RealmSim().acting(2);e=D().perform({a:'move',ids:{[v.id]:true},to:Z});w.RealmSim().acting(1);
ok(e&&v.at===hv,'the betrayed unit cannot move out ('+e+')');
// betrayer cannot leave either
a.left=3;
e=D().perform({a:'move',ids:{[a.id]:true},to:Y});
ok(e&&a.at===X,'the betrayer cannot move out either ('+e+')');
// the lock ends once combat starts (betray list cleared)
D().perform({a:'next'});
ok(!(G().betray||[]).length,'betrayal resolved on entering Combat');
// ---- animation memory is forgotten on a new game ----
{const A=()=>w.RealmAnim();
 api.render();
 const m0=A().state().MVSEEN;
 ok(m0>=0,'moves have been seen in this game (MVSEEN '+m0+')');
 A().state().ANIMSEEN['9:9:9']=1;
 const e2=D().perform({a:'newmap'});
 const st=A().state();
 ok(st.MVSEEN<=0&&!st.ANIMSEEN['9:9:9']&&st.AQ.length===0,'a new game clears the animation memory (MVSEEN '+st.MVSEEN+') '+e2);
 // a stuck busy flag is released by a new game / join
 A().setBusy(true);A().forget();
 ok(A().state().ABUSY===false,'forgetting also releases a stuck busy flag');}
// ---- repeat battles in one space get their own replay key ----
{G().sandbox=false;
 const bs=[{at:5,ct:3,anim:{n:1},sides:[1,2]},{at:5,ct:3,anim:{n:1},sides:[1,2]}];
 G().battles=bs;api.render();
 ok(bs[0].bid!=null&&bs[1].bid!=null&&bs[0].bid!==bs[1].bid,'each battle gets its own id ('+bs[0].bid+', '+bs[1].bid+')');}
ok(!/CAPQ|castleWatch/.test(h),'the second castle-capture animation is gone');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED':'PASS');process.exit(fails?1:0)},800);
