// Request DR: World bosses modifier (lairs, bosses, growth, healing, Hard-bot style move, reward, respawn).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
ok(!!w.document.getElementById('ls-bosses'),'lobby has the World bosses switch');
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=true;D0.NET.lobby.set.bigboss=false;for(let k=1;k<=8;k++)D0.NET.lobby.cfg[k].dk="none";
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,B=w.RealmBosses;
ok(!!G().bs,'bosses on');
ok(!C.some(c=>c.dungeon),'no dungeons');
ok(!G().units.some(u=>u.def==='guardian'),'no guardians');
const L=G().bs.lairs;
const NS=C.filter(c=>!c.sea&&!c.cap&&c.lair===undefined).length;
ok(L.length===4,'one lair per kingdom '+L.length);
ok(L.every(l=>l.cells.length>=2&&l.cells.length<=10),'lairs have 2 to 10 spaces (map size decides) '+L.map(l=>l.cells.length));
const conn=l=>{const s=new Set([l.cells[0]]),q=[l.cells[0]];while(q.length){const c=q.pop();C[c].nb.forEach(n=>{if(l.cells.includes(n)&&!s.has(n)){s.add(n);q.push(n)}})}return s.size===l.cells.length};
ok(L.every(conn),'lairs are connected');
ok(L.every(l=>l.cells.every(n=>(!C[n].sea||l.sea)&&!C[n].cap&&!C[n].owner)),'lair spaces are neutral land');
ok(new Set(L.flatMap(l=>l.cells)).size===L.reduce((a,l)=>a+l.cells.length,0),'lairs do not overlap');
const bu=l=>B.unit(l);
ok(L.every(l=>bu(l)&&bu(l).at===l.mid),'each boss starts in the middle of its lair');
ok(new Set(L.map(l=>l.bi)).size===L.length,'bosses are all different');
// strength table
ok(B.str(1)===0.6&&B.str(5)===1&&B.str(15)===1.8&&B.str(30)===3&&Math.abs(B.str(35)-3.4)<1e-9,'strength curve');
ok(B.dm(1)===0.8&&B.dm(30)===2,'dice curve');
const p=B.pool.find(b=>b.dk==='smoke');ok(B.mhp(p,1)===11&&B.dice(p,1)===3&&B.mhp(p,15)===32&&B.dice(p,15)===6&&B.mhp(p,30)===54,'Veiled Stalker numbers match the sheet');
// move: a weak unit in the lair gets attacked, never leaves the lair
const l0=L[0],b0=bu(l0);l0.bi=B.pool.findIndex(b=>b.dk==='momentum');b0.def=B.pool[l0.bi].id;
const far=l0.cells.find(n=>n!==l0.mid&&C[l0.mid].nb.includes(n))||l0.cells.find(n=>n!==l0.mid);
const foot={id:G().nid++,def:'foot',owner:1,at:far,hp:1,left:2};G().units.push(foot);
b0.hp=b0.mhp;B.moveAll();
ok(b0.at===far||C[b0.at].nb.includes(far),'boss heads for the unit');
ok(l0.cells.includes(b0.at),'boss stays in its lair');
for(let i=0;i<4;i++)B.moveAll();ok(b0.at===far,'boss reaches the unit');
G().units=G().units.filter(u=>u!==foot);B.moveAll();B.moveAll();B.moveAll();B.moveAll();ok(l0.cells.includes(b0.at),'with nobody left the boss roams its lair');
// healing: only after a turn without combat, 10% of max HP rounded up (growth aside)
G().turn=2;b0.hp=b0.mhp-10;b0.fT=2;G().turn=3;B.newTurn();ok(b0.hp===b0.mhp-10,'no heal after a turn with combat');
b0.fT=0;G().turn=4;const m1=b0.mhp;B.newTurn();ok(b0.hp===m1-10+Math.ceil(m1*0.1),'heals 10% rounded up after a quiet turn '+b0.hp);
G().turn=5;B.newTurn();ok(b0.mhp===B.mhp(B.pool[l0.bi],5)&&b0.bd.n===B.dice(B.pool[l0.bi],5),'grows at turn 5');
// a real battle: units on the boss space fight it, kill credit and reward come through
const l1=L[1],b1=bu(l1);G().turn=1;b1.hp=b1.mhp=B.mhp(B.pool[l1.bi],1);b1.bd.n=B.dice(B.pool[l1.bi],1);
for(let i=0;i<30;i++)G().units.push({id:G().nid++,def:'fighter',owner:2,at:b1.at,hp:1,left:0,moved:true});
G().ph=w.RealmSim().PH.indexOf('Combat');
D().api.startBattles&&D().api.startBattles();
ok((G().battles||[]).some(b=>b.at===b1.at),'a battle starts on the boss space');
const gold2=G().gold[2];
D().perform({a:'auto',as:2});D().perform({a:'auto',as:1});
ok(b1.dead||b1.hp<b1.mhp,'the boss takes hits '+b1.hp+'/'+b1.mhp+(b1.dead?' dead':''));
if(b1.dead){ok(G().bs.lk[b1.id]===2,'kill credit goes to the killer');B.rewards();ok(G().gold[2]===gold2+Math.round(50*B.str(G().turn)),'killer gets 50g');ok(G().bs.pw[l1.nm]===2,'killer holds the boss power')}
// reward + respawn
const g0=G().gold[1];b0.dead=true;G().bs.lk[b0.id]=1;B.rewards();
ok(G().gold[1]===g0+Math.round(50*B.str(G().turn)),'scaled gold reward');ok(G().bs.pw[l0.nm]===1,'boss power held by the beater');
ok(!bu(l0)&&l0.resp===G().turn+5,'respawn in 5 turns');
G().turn=l0.resp;B.newTurn();ok(bu(l0)&&bu(l0).hp===bu(l0).mhp,'boss returns at full HP');
console.log(fails?'fails '+fails:'fails 0');process.exit(fails?1:0)}catch(e){console.log('ERR',e.stack);process.exit(1)}})()
