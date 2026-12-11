// Request DJ: buying a unit pops only a new stack, not every stack in the space
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),G=()=>w.RealmDebug().G;
const A=G().units.find(u=>u.def==='castle'&&u.owner===1).at;
G().sandbox=false;G().ph=5;G().gold[1]=500;D.perform({a:'cardsel',i:-1,as:1});
const pops=()=>[...w.document.querySelectorAll('.tokpop')].map(e=>e.getAttribute('data-tok'));
let e=D.applyIntent(1,{a:'buy',def:'foot',at:A});D.perform({a:'cardsel',i:-1,as:1});
const p1=pops();ok(p1.length>=1&&p1.every(t=>/\|foot/.test(t)),'a new stack pops, the castle does not: '+p1);
await new Promise(r=>setTimeout(r,800));
e=D.applyIntent(1,{a:'buy',def:'foot',at:A});D.perform({a:'cardsel',i:-1,as:1});
ok(pops().length===0,'another unit joining the stack does not pop it: '+pops());
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
