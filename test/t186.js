// Request DO: a built Chimera keeps its HP after the Conquest heal, and retreat / move refills read its build.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),G=()=>w.RealmDebug().G,C=D.cells;
const cap=k=>G().units.find(u=>u.def==='castle'&&u.owner===k).at;
const g=G();g.sandbox=false;g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.battles=[];g.ph=5;g.gold[1]=200;g.art[1]=1;
ok(D.applyIntent(1,{a:'buy',def:'chimera',at:cap(1)})==='','bought');
const u=G().units.find(x=>x.def==='chimera'&&x.owner===1);
ok(D.applyIntent(1,{a:'chimera',uid:u.id,hp:8,dice:2,mv:3,kws:['flying']})==='','built 8 HP, 2 dice, 3 move, Flying');
ok(u.hp===8&&u.mhp===8,'starts at 8 HP');
u.hp=2;
w.RealmLock().conquest();
ok(u.hp===8,'the end-of-Conquest heal brings it back to 8 HP, not the roster 1 HP: '+u.hp);
u.hp=3;G().sandbox=true;D.perform({a:'sbheal'});
ok(u.hp===8,'the sandbox heal does too: '+u.hp);
// an ordinary unit is unchanged
D.perform({a:'sbspawn',def:'foot',o:1,n:1,at:cap(1),as:1});const f=G().units.find(x=>x.def==='foot'&&x.owner===1);
G().sandbox=false;f.hp=1;w.RealmLock().conquest();ok(f.hp===w.RealmRoster().find(r=>r.id==='foot').hp,'a Foot Soldier still heals to its roster HP');
// move and keywords read the build
const S=w.RealmSim();
ok(S.kw(u,'flying')&&u.cb.mv===3,'Flying and move 3 come from the build');
ok(!errs.length,'no page errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
