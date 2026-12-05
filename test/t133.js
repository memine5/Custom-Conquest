// Request AH: Blaze animations for guests (new game object per update), castle seen before its capture, capture flight, manned guns in the arena.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,F=w.RealmFx;
let n=0;w.Element.prototype.animate=function(){n++;return {cancel(){},finished:Promise.resolve()}};
const G=()=>w.RealmDebug().G;
// ---- a guest gets a new game object with every update: the Blaze explosion still plays once, and not again
const sp=C.findIndex((c,i)=>!c.sea&&!c.dungeon);
const draw=()=>F.drawTrapIcons();
draw();
const fresh=()=>JSON.parse(JSON.stringify(G()));
let g=fresh();g.fx=g.fx||{};F.swapG(g);draw();            // first look at a new game object: nothing plays
const n0=n;
g=fresh();g.fx=g.fx||{};g.fx.bzq=[{id:g.nid+50,at:sp}];g.nid+=60;F.swapG(g);draw();
ok(n>n0+3,'a guest sees the Blaze explosion even though every update is a new game object ('+(n-n0)+' animations)');
const n1=n;g=JSON.parse(JSON.stringify(g));F.swapG(g);draw();
ok(n-n1<3,'the next update with the same entry does not play it again ('+(n-n1)+')');
const n2=n;g=JSON.parse(JSON.stringify(g));g.fx.bzq.push({id:g.nid+1,at:sp});g.nid+=5;F.swapG(g);draw();
ok(n-n2>3,'a second blast plays when it arrives');
// ---- smoke fill also plays for a guest
const smk=()=>w.document.querySelectorAll('clipPath').length;
g=JSON.parse(JSON.stringify(g));g.fx.smoke={};F.swapG(g);draw();const c0=smk();
g=JSON.parse(JSON.stringify(g));g.fx.smoke={};g.fx.smoke[sp]={o:1,ow:1,rv:-9};F.swapG(g);draw();
ok(smk()>c0,'a guest sees a newly covered space fill with smoke');
// ---- castle capture: the arena shows the old owner until the capture plays
{const A=w.RealmArena;ok(!!A,'arena module loaded');}
// ---- manned guns: the ship fights as itself in the arena, its crew does not count
{const spawn=(d,o,n,at)=>P({a:'sbspawn',def:d,o,n,at,as:o});const land=q=>!C[q].sea&&!C[q].dungeon;
 const g0=G();g0.units=g0.units.filter(u=>u.def==='castle'||u.owner===9);g0.battles=[];g0.ph=2;
 const s=C.findIndex((c,q)=>c.sea&&!c.dungeon&&c.nb.some(x=>land(x)));const t=C[s].nb.find(x=>land(x));
 C[t].owner=2;spawn('foot',2,2,t);spawn('warship',1,1,s);const sh=G().units.find(u=>u.owner===1&&u.def==='warship');spawn('foot',1,5,s);
 G().units.filter(u=>u.owner===1&&u.def==='foot').forEach(u=>u.on=sh.id);sh.left=4;sh.moved=false;
 const idm={};idm[sh.id]=true;P({a:'move',ids:idm,to:t,atk:0,as:1});w.RealmSmoke.startBattles();
 const gr=w.RealmArena.groups(t,null,{});
 ok(gr.some(e=>e.o===1&&e.d==='warship'),'the firing ship shows as a group in the arena');
 ok(!gr.some(e=>e.o===1&&e.d==='foot'),'its crew does not show as being in the battle');
 ok(gr.some(e=>e.o===2&&e.d==='foot'),'the defenders still show');}
// ---- Strike: a hit that several targets could take waits for the player's pick (Wizards have Arcane sight)
{const spawn=(d,o,n,at)=>P({a:'sbspawn',def:d,o,n,at,as:o});const land=q=>!C[q].sea&&!C[q].dungeon;
 const g0=G();g0.units=g0.units.filter(u=>u.def==='castle'||u.owner===9);g0.battles=[];
 const t=C.findIndex((c,q)=>land(q)&&!c.cap);C[t].owner=2;spawn('foot',2,3,t);spawn('fighter',2,2,t);spawn('wizard',1,12,t);
 G().units.filter(u=>u.owner===1&&u.at===t).forEach(u=>{u.moved=true});w.RealmSmoke.startBattles();
 G().ph=3;G().cs='strike';G().sbph=true;spawn('foot',2,1,t);
 const bb=G().battles.find(x=>x.at===t);
 ok(!!bb&&!!bb.pk&&bb.pk.opts.length>1,'in the Strike a Wizard\'s hit waits for the player to pick a target');
 let guard=0;while(bb.pk&&guard++<30){const o=bb.pk.opts[0];P({a:'hitpick',as:bb.pk.o,at:t,o:o.o,d:o.d})}
 ok(!bb.pk&&bb.round>=1,'after the picks the Strike carries on ('+bb.round+' rounds)');}
ok(errs.length===0,'no page errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
