// Request EE: bosses count as elites, dungeons become land, sea lairs, Worldbound boss alone, boss smoke stays, ignite on sea
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
async function start(set){
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};Object.assign(D0.NET.lobby.set,set);
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById("l-start").click();{const k=w.document.querySelector("#intro .iskip");if(k)k.click()}
return w}
(async()=>{try{
// Worldbound boss alone: dungeons stay, only one lair
let w=await start({bigboss:true});let D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells;
ok(!!G().bs&&G().bs.lairs.length===1&&G().bs.lairs[0].big,'Worldbound boss alone: one lair, the Worldbound boss');
ok(C.some(c=>c.dungeon),'Worldbound boss alone: the dungeons stay');
const BL=G().bs.lairs[0];ok(BL.wt===BL.cells.length+BL.cells.filter(n=>C[n].sea).length,'Worldbound boss lair weight counts each sea space twice');
ok(BL.cells.filter(n=>!C[n].sea).every(n=>!C[n].dungeon),'Worldbound boss lair holds no dungeon');
// bosses + Worldbound boss
w=await start({bosses:true,bigboss:true});D=()=>w.RealmDebug();G=()=>D().G;C=D().cells;
ok(!C.some(c=>c.dungeon),'bosses on: no dungeons left');
ok(G().bs.lairs.filter(l=>!l.big).length===4,'one lair per player');
G().bs.lairs.forEach(l=>{const sea=l.cells.filter(n=>C[n].sea).length;ok(l.wt===l.cells.length+sea,'lair weight = spaces + sea ('+l.nm+')')});
const tw=G().bs.lairs.filter(l=>!l.big).map(l=>l.wt);ok(new Set(tw).size===1,'all kingdom lairs have the same weight');
const bu=G().units.find(u=>u.id===BL.boss||u.owner===9&&u.lair!==undefined);
w.RealmDebug().render&&w.RealmDebug().render();
const tok=w.document.querySelector('[data-tok$="|9|'+bu.def+'"]');
ok(tok&&tok.querySelector('circle').getAttribute('stroke')==='#ffc928','boss token has the gold elite outline');
// boss smoke stays on capture, normal smoke goes
const S=w.RealmSmoke;const free=C.map((c,i)=>i).filter(i=>!C[i].sea&&!C[i].owner&&!C[i].cap);
S.smCover(9,free[0]);S.smCover(2,free[1]);C[free[0]].owner=1;C[free[1]].owner=1;
S.smkTick();ok(!!G().fx.smoke[free[0]],'boss smoke stays when a player captures the space');ok(!G().fx.smoke[free[1]],'normal smoke is removed by an enemy capture');
// ignite on sea, flying immune
const sea=C.findIndex(c=>c.sea&&!c.owner);ok(w.RealmSpark.spIgnite(sea,1,2)===true,'a sea space can be ignited');
const mk=(o,at,def)=>{const x={id:G().nid++,def,owner:o,at,hp:5,left:0};G().units.push(x);return x};
const sh=mk(2,sea,'warship'),dr=mk(2,sea,'dragon');
let hit=0;for(let i=0;i<30;i++){sh.hp=5;dr.hp=5;sh.dead=dr.dead=false;w.RealmSpark.spTickAt(sea);if(dr.hp<5||dr.dead)hit|=2;if(sh.hp<5||sh.dead)hit|=1}
ok(!(hit&2),'a Flying unit takes no ignite damage');ok(!!(hit&1),'a ship on an ignited sea space takes damage');
}catch(e){fails++;console.log('ERR',e&&e.stack||e)}
console.log('fails',fails);process.exit(fails?1:0)})();
