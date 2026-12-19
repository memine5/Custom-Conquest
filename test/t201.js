// Request EG: lairs in the boss's colour with a name tag and bold outline, bosses roam their lair
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=true;D0.NET.lobby.set.bigboss=false;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
const D=w.RealmDebug(),G=D.G,C=D.cells,R=w.RealmBosses;
D.api.render();
const lay=w.document.getElementById('lairlayer');ok(!!lay,'the lair layer is drawn');
const tags=[...lay.querySelectorAll('.lairtag')];ok(tags.length===G.bs.lairs.length,'one name tag per lair ('+tags.length+')');
ok(G.bs.lairs.every(L=>tags.some(t=>t.textContent.includes(R.pool[L.bi].name))),'each tag names its boss');
const cols=new Set(tags.map(t=>t.getAttribute('fill')));ok(cols.size===tags.length,'every lair has its own colour ('+[...cols].join(' ')+')');
ok(lay.querySelectorAll('path[stroke-linecap]').length>=G.bs.lairs.length*6,'bold outline segments are drawn');
// roaming: no enemies in the lair
const L=G.bs.lairs[0];{const b=R.unit(L);L.bi=R.pool.findIndex(x=>x.dk==='blood');b.def=R.pool[L.bi].id}const seen=new Set();let left=false,inside=true;
for(let i=0;i<14;i++){R.moveAll();const u=R.unit(L);seen.add(u.at);if(u.at!==L.mid)left=true;if(!L.cells.includes(u.at))inside=false}
ok(left,'the boss leaves the middle of its lair when nobody is there');ok(inside,'it always stays on lair spaces');ok(seen.size>1,'and visits several spaces ('+seen.size+')');
// an enemy stack it can beat still draws it in
const u=R.unit(L);const tgt=L.cells.find(n=>n!==u.at&&!C[n].sea);
G.units.push({id:G.nid++,def:'foot',owner:1,at:tgt,hp:1,left:0});u.hp=u.mhp;
for(let i=0;i<4&&u.at!==tgt;i++)R.moveAll();
ok(u.at===tgt,'with an enemy in the lair it still goes for it');
}catch(e){fails++;console.log('ERR',e&&e.stack||e)}
console.log('fails',fails);process.exit(fails?1:0)})();
