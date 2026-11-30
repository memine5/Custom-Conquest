const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
async function boot(setup){const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-local').click();
if(setup)setup(w);
for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}try{w.RealmDebug().G.autoSkip=false}catch(e){}return{w,errs}}
(async()=>{
// lobby UI present
let {w,errs}=await boot(w=>{const c=w.document.getElementById('ls-w_dom');ok(!!c,'domination checkbox');['w_cap','w_dom','w_koth','w_turn'].forEach(k=>{const e=w.document.getElementById('ls-'+k);e.checked=true;e.dispatchEvent(new w.Event('change'))});
const n=w.document.getElementById('ls-w_turn_n');n.value=3;n.dispatchEvent(new w.Event('change'));const dn=w.document.getElementById('ls-w_dom_n');dn.value=50;dn.dispatchEvent(new w.Event('change'))});
let D=w.RealmDebug(),G=D.G,C=D.cells;
ok(G.win&&G.win.m.cap&&G.win.m.dom===50&&G.win.m.koth===5&&G.win.m.turn===3,'win config '+JSON.stringify(G.win&&G.win.m));
ok(G.win.hill>=0&&!C[G.win.hill].sea,'hill chosen');
// koth: give hill to 2 and run conquest phases
const adv=(name)=>{let g=0;const P=['Setup','Draw','Move','Combat','Conquest','Reinforce','Income'];while(P[G.ph]!==name&&g++<12)D.perform({a:'next'})};
D.perform({a:'next'});

adv('Conquest');D.perform({a:'next'});

// domination: give player 3 lots of land
G.win.m.koth=0;delete G.win.m.koth;
C.forEach(c=>{if(!c.sea&&!c.dungeon&&!c.cap)c.owner=3});
adv('Conquest');
// advance through conquest
D.perform({a:'next'});
ok(G.win.over&&G.win.over.w===3&&/land/.test(G.win.over.why),'domination win '+JSON.stringify(G.win.over));
ok(D.perform({a:'next'})==='The game is over.','actions blocked');
ok(w.document.getElementById('winbar').textContent.indexOf('Game over')>=0,'banner shows');
ok(errs.length===0,'errs '+errs.join('|'));
// capital capture
({w,errs}=await boot(w=>{const e=w.document.getElementById('ls-w_cap');e.checked=true;e.dispatchEvent(new w.Event('change'))}));
D=w.RealmDebug();G=D.G;C=D.cells;D.perform({a:'next'});
G.units=G.units.filter(u=>u.def!=='castle'&&u.def!=='fighter');C.forEach(c=>{if(c.cap)c.owner=4});let g=0;while(G.ph!==4&&g++<8)D.perform({a:'next'});D.perform({a:'next'});
ok(G.win.over&&G.win.over.w===4,'capital capture win');
// turn limit
({w,errs}=await boot(w=>{const e=w.document.getElementById('ls-w_turn');e.checked=true;e.dispatchEvent(new w.Event('change'));const n=w.document.getElementById('ls-w_turn_n');n.value=3;n.dispatchEvent(new w.Event('change'))}));
D=w.RealmDebug();G=D.G;C=D.cells;D.perform({a:'next'});
let guard=0;while(!G.win.over&&guard++<40)D.perform({a:'next'});
ok(G.win.over&&G.turn===3&&/after turn 3/.test(G.win.over.why),'turn limit ends at turn 3, turn='+G.turn);
// snapshot carries win
ok(!!D.snapshot(1).G.win.over,'snapshot has win');
// no modes
({w,errs}=await boot());D=w.RealmDebug();ok(D.G.win&&D.G.win.m.cap===1&&Object.keys(D.G.win.m).length===1,'capital capture is the default');
({w,errs}=await boot(w=>{const e=w.document.getElementById('ls-w_cap');ok(e.checked,'cap box checked by default');e.checked=false;e.dispatchEvent(new w.Event('change'))}));ok(w.RealmDebug().G.win===null,'unchecking cap gives no win condition');
console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
