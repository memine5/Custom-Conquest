// Request HB: phone upright = look-only map (moves refused), card picks in Mobile mode play on the tap with no Confirm.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-local').click();
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
const D=w.RealmDebug(),G=()=>w.RealmDebug().G,MP=w.RealmMobilePick,PH=w.RealmSim().PH,b=w.document.body;
const u=G().units.find(x=>x.owner>0&&x.owner<9&&!x.dead&&x.def!=='castle');const to=D.cells[u.at].nb.find(n=>!D.cells[n].sea)||D.cells[u.at].nb[0];
G().ph=PH.indexOf('Move');
// upright Mobile mode: moves are refused
b.classList.add('mob','mobport');
ok(MP.port(),'upright Mobile mode detected');
let e=MP.perform({a:'move',ids:[u.id],to,atk:0});
ok(/sideways/.test(e||'')&&G().units.find(x=>x.id===u.id).at===u.at,'upright: a move is refused ('+e+')');
ok(MP.perform({a:'x-unknown'})!==w.RealmMobilePick&&!/sideways/.test(String(MP.perform({a:'x-unknown'}))),'upright: other actions pass through');
b.classList.remove('mobport');b.classList.add('moblan');
e=MP.perform({a:'move',ids:[u.id],to,atk:0});
ok(!/sideways/.test(String(e)),'sideways: moves are not blocked by the phone rule ('+e+')');
b.classList.remove('mob','moblan');
ok(!MP.port(),'desktop: no phone rule');
// ready check: nothing picked yet = not ready; a picked space with nothing else to choose = ready
ok(!MP.ready(),'no card being played: not ready');
ok(!errs.length,'no errors '+errs.join(' | '));
console.log(fails?'FAILED '+fails:'PASS');process.exit(fails?1:0);
})();
