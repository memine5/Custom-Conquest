// Request EY: tile pop-ups over the hand, card list choices as tiles, allied guardians are visible.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
w.Math.random=(()=>{let s=9;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();
const D=()=>w.RealmDebug(),G=()=>D().G,d=w.document,cells=D().cells;
const P=it=>D().perform(it);P({a:'deck',deck:'beast'});
const PH=w.RealmSim().PH,B=w.RealmBeast,seat=1;
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const cap=G().units.find(u=>u.def==='castle'&&u.owner===seat);
const own=cells.map((c,n)=>n).find(n=>!cells[n].sea&&!cells[n].dungeon&&n!==cap.at&&cells[n].owner===seat)||cap.at;
// guardians are visible
const g=B.spawn(seat,own);
const seesIt=k=>(D().snapshot(k).G||D().snapshot(k).g||D().snapshot(k)).units.some(u=>u.id===g.id);
ok(seesIt(1),'owner sees their allied guardian');
ok(seesIt(2),'other players see it too');
ok(B.allies(seat).length>=1,'it exists');
// pop-up placement
const bar=d.createElement('div');bar.id='pickbar';d.body.appendChild(bar);
w.RealmChoice.pbPlace(bar,{left:10,width:500,top:600});
ok(bar.style.bottom==='0px'&&bar.style.width==='500px'&&bar.style.maxHeight==='70vh','pick pop-up sits at the bottom over the hand');
// Trapper's Cache: tiles
G().ph=PH.indexOf('Recruit');G().cards.hand[seat]=[B.id("Trapper’s Cache")];
D().api.openFx(0,B.id("Trapper’s Cache"),'');
const T=()=>d.getElementById('fxtiles');
ok(T()&&T().querySelectorAll('.pkcard').length===3,'Trapper\'s Cache offers 3 tiles ('+(T()&&T().querySelectorAll('.pkcard').length)+')');
const bt=T()&&T().querySelector('.pkcard button');if(bt)bt.click();
ok(!T(),'tiles close after a pick');
ok(/change/.test(d.getElementById('cd-fx').textContent),'the panel shows the picked option');
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
