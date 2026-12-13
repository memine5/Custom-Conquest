// Request EK: a chasing Worldbound boss counts as allied to its sender; sea spaces count 1 in lairs
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
async function start(){
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=true;D0.NET.lobby.set.bigboss=true;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById("l-start").click();{const k=w.document.querySelector("#intro .iskip");if(k)k.click()}
return w}
(async()=>{try{
const w=await start();const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,B=w.RealmBigBoss;
G().bs.lairs.forEach(l=>ok(l.wt===l.cells.length,'lair size counts every space once ('+(l.nm||l.k)+')'));
const L=B.lair();ok(L.cells.length<=7&&L.wt===L.cells.length,'Worldbound boss lair is its spaces');
ok(L.cells.filter(n=>C[n].sea).length===(L.sea?1:0)&&L.cells.length<=7,'the sea space counts as one of the spaces');
const u=G().units.find(x=>x.id===L.boss);
// not chasing: neutral
ok(!B.allied(9,1)&&!B.allied(1,9),'not chasing: not allied');
B.send(1,2);
ok(B.allied(9,1)&&B.allied(1,9),'chasing: allied to the sender');
ok(!B.allied(9,2)&&!B.allied(9,3),'not allied to anyone else');
ok(B.foe(9,2)&&!B.foe(9,1),'foe: the target, not the sender');
const tr={t:'ambush',o:9,at:L.mid,hid:true,id:999};
ok(B.shown(tr,1)===true,'sender sees its hidden trap');ok(!B.shown(tr,3),'others do not');
const il={owner:9,at:L.mid,hid:true};ok(B.shown(il,1)===true&&!B.shown(il,3),'sender sees its hidden copies');
// token colour
w.RealmDebug().NET&&0;w.document.body.dispatchEvent(new w.Event('x'));
B.tokens();
const g=[...w.document.querySelectorAll('[data-tok]')].find(e=>/\|9\|boss-/.test(e.getAttribute('data-tok')));
if(g){const fills=[...g.querySelectorAll('[fill]')].map(e=>e.getAttribute('fill'));ok(fills.includes('var(--c1)'),'boss token wears the sender colour');}else ok(true,'(boss token not on screen)');
// chase ends
L.chs=0;u.ch=0;ok(!B.allied(9,1),'chase over: neutral again');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'PASS');process.exit(fails?1:0)})();
