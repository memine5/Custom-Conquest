// Background music: the mood judge (ahead, near a win, in danger, fog), whose mood, phases, battles, deck part, settings. The sound itself is tested in net/t_music.js.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const mk=(o={})=>new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:!!o.phone&&/coarse/.test(q),addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});if(o.phone){w.innerWidth=390;w.innerHeight=844}if(o.set)w.localStorage.setItem('realm-settings',JSON.stringify(o.set));w.__MUS=o.mus!==false}}).window;
/* defaults */
{const p=mk({phone:1}),c=mk(),t=mk({mus:false}),on=mk({phone:1,set:{mus:'on',musv:.8,musdk:false}}),off=mk({set:{mus:'off'}});await sleep(30);
ok(c.RealmMusic.want()&&!p.RealmMusic.want(),'on for PC, off on phones');ok(on.RealmMusic.want()&&!off.RealmMusic.want(),'the choice of the player wins');ok(!t.RealmMusic.want(),'silent in the other tests');
ok(on.RealmSettings.st.musv===.8&&on.RealmSettings.st.musdk===false&&c.RealmSettings.st.musv===.5&&c.RealmSettings.st.musdk===true,'volume and deck part are loaded');
ok(!c.RealmMusic.st.kit,'nothing of the music runs before the first click');[p,t,on,off].forEach(x=>x.close());
c.RealmSettings.open();const d=c.document;ok(d.getElementById('set-mus').checked&&d.getElementById('set-musvv').textContent==='50%','the rows in Settings');const e=d.getElementById('set-mus');e.checked=false;e.dispatchEvent(new c.Event('change'));ok(JSON.parse(c.localStorage.getItem('realm-settings')).mus==='off','saved');c.close()}
const w=mk();await sleep(30);const doc=w.document;doc.getElementById('m-local').click();await sleep(20);const L=w.RealmDebug().NET.lobby;for(let k=1;k<=8;k++){L.cfg[k].off=k>3;L.cfg[k].dk=['stone','none','greed'][k-1]||'none'}Object.assign(L.set,{bosses:false,bigboss:false,fog:false});w.RealmDebug().perform({a:'newmap'});for(let k=1;k<=3;k++)L.cfg[k].rd=true;doc.getElementById('l-start').click();await sleep(60);
const D=()=>w.RealmDebug(),G=D().G,C=D().cells,PH=w.RealmSim().PH,J=w.RealmMood;ok(G&&G.units,'game started');
G.fogOn=false;G.hideUnits=false;G.win.m={cap:true};
const cap=k=>C.findIndex(c=>c.cap===k),free=C.map((c,i)=>i).filter(i=>!C[i].sea&&!C[i].dungeon&&!C[i].cap&&!C[i].owner);
const own=(k,n)=>{for(let i=0;i<n;i++)C[free.pop()].owner=k},far=k=>C.map((c,i)=>i).filter(i=>C[i].owner===k&&!C[i].sea&&!C[i].cap&&!C[i].dungeon),add=(k,at,n)=>{for(let i=0;i<n;i++)G.units.push({id:G.nid++,def:'fighter',owner:k,at,hp:1,left:0})};
G.units=G.units.filter(u=>u.def==='castle');[1,2,3].forEach(k=>add(k,cap(k),12));
/* every kingdom starts with the same land */
const lands=()=>[1,2,3].map(k=>J.board().land[k]);{const m=Math.max(...lands());[1,2,3].forEach(k=>own(k,m-J.board().land[k]))}
G.ph=PH.indexOf('Move');G.ms='move';G.turn=1;const judge=k=>{J.st.cells=null;return J.judge(k||1)},say=r=>JSON.stringify(r);
let r=judge();ok(!r.win&&!r.danger,'turn 1: neutral '+say(r));G.turn=4;r=judge();ok(!r.win&&!r.danger,'even: neutral '+say(r)+lands());
/* any lead */
add(1,cap(1),2);r=judge();ok(r.win===.3,'a bit ahead: victorious, softly '+say(r));r=judge(2);ok(!r.win,'not for the others '+say(r));add(1,cap(1),14);r=judge();ok(r.win===.6,'clearly ahead: stronger '+say(r));
/* fog: what is not seen counts as even */
G.fogOn=true;G.fog={rev:{1:{},2:{},3:{}}};C.forEach((c,i)=>{if(c.owner===1)G.fog.rev[1][i]=1});r=judge();ok(!r.win&&!r.danger,'fog over all others: no lead '+say(r));
{const before=say(judge());add(2,cap(2),200);ok(say(judge())===before,'units in the fog change nothing');G.units=G.units.filter(u=>!(u.owner===2&&u.def==='fighter'));add(2,cap(2),12)}
G.fogOn=false;
{const at=cap(2),a=judge();const hid=[];for(let i=0;i<40;i++){const u={id:G.nid++,def:'fighter',owner:2,at,hp:1,left:0,hid:true};G.units.push(u);hid.push(u)}if(D().api.hidU?D().api.hidU(hid[0]):true)ok(J.board().pow[2]===(()=>{G.units=G.units.filter(u=>!hid.includes(u));return J.board().pow[2]})(),'hidden units are not given away');G.units=G.units.filter(u=>!hid.includes(u))}
G.units=G.units.filter(u=>u.def==='castle');[1,2,3].forEach(k=>add(k,cap(k),12));
/* near a win */
G.win.m={turn:5};own(1,3);r=judge();ok(r.win===1,'one turn left and first in points '+say(r));r=judge(2);ok(r.danger===1,'the others are in danger then '+say(r));
G.win.m={koth:5};G.win.hold={t:{1:0,2:4,3:0}};r=judge();ok(r.danger===1,'a rival nearly held the hill long enough '+say(r));G.win.hold={t:{1:4,2:0,3:0}};r=judge();ok(r.win===1,'you did '+say(r));G.win.m={cap:true};
/* a capital changes hands */
judge();const c2=cap(2);C[c2].owner=1;r=J.judge(1);ok(r.win===1&&/took a capital/.test(r.why),'took a capital '+say(r));r=J.judge(2);ok(r.danger===1,'lost it '+say(r));G.turn+=3;r=J.judge(2);ok(r.danger>=.5,'still without it '+say(r));C[c2].owner=2;
/* could take one */
judge();const near=C[c2].nb.find(i=>!C[i].sea&&!C[i].dungeon);add(1,near,60);r=judge();ok(r.win>=.8&&/can take/.test(r.why),'could take a capital '+say(r));
/* the homeland of 2 is invaded, and 1 is far ahead */
r=judge(2);ok(r.danger>=.6&&/homeland/.test(r.why),'invaded '+say(r));
G.ally=[[1,2]];r=judge();ok(!/can take/.test(r.why),'not an ally’s '+say(r));r=judge(2);ok(!/homeland/.test(r.why),'an ally’s army at home is fine '+say(r));G.ally=[];
/* far behind */
G.units=G.units.filter(u=>u.def==='castle');add(1,cap(1),40);add(3,cap(3),40);add(2,cap(2),4);own(1,8);own(3,8);r=judge(2);ok(r.danger===.3,'clearly the weakest: mildly desperate '+say(r));
/* whose mood */
ok(J.seat()===1,'the kingdom on this screen');doc.body.classList.add('spec');add(3,cap(3),60);ok(J.seat()===3,'watchers: the leader');doc.body.classList.remove('spec');
/* the capital warning counts, only for the kingdom shown */
w.RealmCapital.st.on=true;w.RealmCapital.st.k=1;r=judge();ok(r.danger===.8,'capital threatened '+say(r));r=judge(3);ok(!/threatened/.test(r.why),'only for its owner');w.RealmCapital.st.on=false;
/* what the player is told */
const mu={stage:'menu',sit:{},turn:()=>0,begin(){this.stage='game'},unroll(){}},M=w.RealmMusic.st;M.mu=mu;M.kit={DECKS:{stone:1,greed:1}};M.on=true;const tell=()=>{w.RealmMusic.sync();return mu.sit};
tell();ok(mu.stage==='game'&&mu.sit.phase==='go'&&mu.sit.deck==='stone'&&!mu.sit.battle,'Go, deck Stone');G.ms='prep';ok(tell().phase==='plan','Plan');['Draw','Income','Recruit','Conquest','Combat'].forEach(p=>{G.ph=PH.indexOf(p);ok(tell().phase===p.toLowerCase(),p)});
w.RealmSettings.st.musdk=false;ok(tell().deck==='','deck part off');w.RealmSettings.st.musdk=true;
mu.stage='countdown';tell();ok(mu.stage==='game','the countdown ends in the game');
await sleep(200);J.st.sig='';J.look(true);ok(J.st.k===1&&J.st.n>0,'judged for kingdom 1');const n=J.st.n;J.look();await sleep(120);ok(J.st.n===n,'not again while nothing changed');
/* found on the way: a neutral unit that died or is a leftover must not capture its space (it stopped the Conquest phase) */
for(const x of ['dead','cd']){const at=free.pop();C[at].owner=0;const u={id:G.nid++,def:'guardian',owner:9,at,hp:1,dice:[6],full:[6]};u[x]=1;G.units.push(u);let e='';try{w.RealmIllusion().conquest()}catch(q){e=q.message}ok(!e&&!C[at].owner,'neutral '+x+' unit captures nothing '+e+C[at].owner);G.units=G.units.filter(v=>v!==u)}
G.win.over={w:1,why:'x',kind:'cap'};tell();ok(mu.stage==='game','the end waits for its scene');M.on=false;
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
