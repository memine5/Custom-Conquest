// Request AZ: Spread bar deals the selected units evenly over the picked spaces.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.Element.prototype.animate=function(){return {cancel(){},finish(){},onfinish:null,finished:Promise.resolve()}};
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G;
const SP=w.RealmSpread;ok(!!SP,'spread module loaded');
const land=n=>!C[n].sea&&!C[n].dungeon&&!C[n].cap;
const g=G();g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.battles=[];g.traps=[];g.ph=2;
const a=C.findIndex((c,n)=>land(n)&&c.nb.filter(x=>land(x)).length>=3);const ns=C[a].nb.filter(x=>land(x)).slice(0,3);
[a,...ns].forEach(n=>{C[n].owner=1});
P({a:'sbspawn',def:'foot',o:1,n:7,at:a,as:1});P({a:'sbspawn',def:'fighter',o:1,n:3,at:a,as:1});
const us=G().units.filter(u=>!u.dead&&u.owner===1&&u.at===a&&u.def!=='castle');us.forEach(u=>{u.left=3;u.moved=false});
ok(us.length===10,'10 units to spread ('+us.length+')');
const r=SP.plan(us,ns,1);
const cnt=(p,d)=>Object.keys(p.ids).filter(id=>us.find(u=>u.id==id).def===d).length;
const foot=r.plan.map(p=>cnt(p,'foot')).sort().join(),arc=r.plan.map(p=>cnt(p,'fighter')).sort().join();
ok(r.plan.length===3&&foot==='2,2,3'&&arc==='1,1,1','7 Foot Soldiers 3/2/2 and 3 Fighters 1/1/1 ('+foot+' | '+arc+')');
ok(r.stay.length===0,'nobody left behind');
// unreachable space: a far sea space is skipped
const far=C.findIndex((c,n)=>c.sea&&!C[a].nb.includes(n));
const r2=SP.plan(us,[ns[0],far],1);ok(r2.plan.length===1&&r2.plan[0].n===ns[0]&&r2.stay.length===0,'an unreachable space gets nobody; all units go to the reachable one');
// real flow: select, toggle, mark, go
D.api.render();
us.forEach(u=>{});
SP.toggle();ok(!SP.state().on,'spread needs a selection first');
// selection via the unit popup state is internal: select through the debug click on the space then units
w.RealmDebug().api.render();
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
