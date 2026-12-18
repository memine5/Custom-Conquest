// Request HJ: Draw-phase picks come one at a time (Archmage school, Salt keyword): the next waits until the first has gone.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();await sleep(30);
const D=()=>w.RealmDebug(),G=()=>D().G,PH=w.RealmSim().PH,PQ=w.RealmPickQueue;
G().sandbox=false;G().noCards=false;
const X=D().cells.findIndex(c=>!c.sea&&!c.dungeon&&!c.cap);
const mk=(def,at,o,ex)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:3,left:3},ex||{});G().units.push(u);return u};
G().units=G().units.filter(u=>u.at!==X);
const ar=mk('archmage',X,1,{hp:5,mhp:5,left:1});
const pr=mk('abherald',X,1,{hp:3,wor:1,apend:[0],akw:[]});
G().ph=PH.indexOf('Draw');
const bar=()=>w.document.getElementById('pickbar');
D().api.render();await sleep(20);
ok(bar()&&bar().__arch,'the Archmage bar shows first');
// choose a school: the bar goes, the Salt bar must wait
const a=w.RealmArch();
bar().querySelector('.hb button').click();ok(ar.el,'a school was attuned');
D().api.render();
ok(!bar(),'right after the school pick nothing else pops up yet ('+(bar()&&Object.keys(bar()).join())+')');
await sleep(PQ.gap+120);
ok(bar()&&bar().__asc,'the Salt keyword bar shows after the gap');
// resolve the Salt pick: the Archmage chip comes back after a gap
pr.apend=[];
D().api.render();
ok(!bar(),'the Salt bar goes, the Archmage chip waits');
await sleep(PQ.gap+120);
ok(bar()&&bar().__arch&&bar().classList.contains('archmini'),'the Archmage chip returns');
ok(!errs.length,'no errors '+errs.join(' | '));
console.log(fails?'FAILED '+fails:'PASS');process.exit(fails?1:0);
})();
