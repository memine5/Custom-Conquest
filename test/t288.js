// Request JB: Knocked out rule, scene notes, big battle rule, war marks (the pictures themselves are in net/t_moments.js).
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2],{ko:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const start=async(n,set)=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}})}}).window;await sleep(120);
 w.document.getElementById('m-local').click();await sleep(20);const L=w.RealmDebug().NET.lobby;L.sz=n>6?'l':n>4?'m':L.sz;for(let k=1;k<=8;k++)L.cfg[k].off=k>n;Object.assign(L.set,{bosses:false,bigboss:false},set||{});w.RealmDebug().perform({a:'newmap'});for(let k=1;k<=n;k++)L.cfg[k].rd=true;w.document.getElementById('l-start').click();await sleep(30);
 const D=()=>w.RealmDebug(),x={w,D,G:()=>D().G,C:D().cells,PH:w.RealmSim().PH,KO:w.RealmKO,M:w.RealmMoments};
 x.cas=k=>x.G().units.filter(u=>u.owner===k&&u.def==='castle'&&!u.dead);
 x.mu=(def,o,at,e)=>{const u=Object.assign({id:x.G().nid++,def,owner:o,at,hp:1,left:2},e||{});x.G().units.push(u);return u};
 x.play=p=>{x.G().ph=x.PH.indexOf(p||'Move');x.G().turn=Math.max(3,x.G().turn)};
 x.see=()=>{x.KO.check();D().api.render()};x.off=k=>!!x.G().off[k];return x};
(async()=>{try{
let x=await start(3);
ok(!!x.w.document.getElementById('ls-w_ko'),'the lobby has the switch');ok(x.G().win&&x.G().win.m.ko===1&&x.G().win.m.cap===1,'on by default, beside Capital capture');
x.KO.check();ok(!x.off(1),'nothing during Setup');
x.play();x.see();ok(![1,2,3].some(x.off),'everyone with a castle plays on');
const land=i=>!x.C[i].sea&&!x.C[i].dungeon,c2=x.cas(2)[0],cap2=c2.at,far=x.C.findIndex((c,i)=>land(i)&&!c.cap&&!c.owner);
/* a second castle, then only a Citadel, keeps the kingdom in */
const s2=x.mu('castle',2,far,{hp:3});x.see();c2.owner=1;x.see();ok(!x.off(2),'a second castle keeps it in');
s2.def='citadel';x.see();ok(!x.off(2),'a Citadel counts as a castle');
s2.def='fort';c2.owner=2;x.see();
/* while the battle is unfinished the castle still counts */
c2.cd=2;c2.owner=2;x.G().battles=[{at:cap2,done:false,sides:[1,2],att:{1:1},log:[]}];x.see();ok(!x.off(2),'a castle that is being taken still counts');
x.G().gold[2]=77;x.G().art[2]=1;x.G().cards.hand[2]=['fate-recall'];const foot=x.mu('foot',2,cap2);x.C[far].owner=2;
delete c2.cd;c2.owner=1;x.G().battles=[];const n0=(x.G().fx&&x.G().fx.outs)||0;x.M.look();x.see();
ok(x.off(2),'the last castle is taken: out at once (a fort does not count)');
ok(foot.owner===9&&x.C[far].owner===0,'units turn neutral, spaces belong to nobody');ok(x.G().gold[2]===0&&!x.G().art[2]&&!x.G().cards.hand[2].length,'gold, artifacts and cards are gone');
const q=x.G().fx.outq.slice(-1)[0];ok(x.G().fx.outs===n0+1&&q.k===2&&q.kind==='ko'&&q.by===1&&q.cells.includes(far),'the scene knows who and what: '+JSON.stringify([q.k,q.by,q.nm,q.cap,q.cells.length]));
ok(/ has fallen to /.test(x.KO.text(q))&&x.KO.text(Object.assign({},q,{kind:'concede'})).endsWith('lays down its arms'),'two different lines: '+x.KO.text(q));
ok(x.M.st.log.filter(k=>k==='out').length===1,'one scene');ok(x.M.st.log.includes('capital'),'and the capital fell on screen');
const lg=x.M.st.log.length;x.see();x.see();ok(x.M.st.log.length===lg&&lg===4,'only once: '+x.M.st.log);
ok(!x.G().win.over,'two kingdoms left: the game goes on');
/* a boss destroys the last castle */
const c3=x.cas(3)[0];x.see();c3.dead=true;x.G().units=x.G().units.filter(u=>u!==c3);x.see();
ok(x.off(3)&&x.G().fx.outq.slice(-1)[0].by===0,'a destroyed castle counts too, without a name');
ok(x.G().win.over&&x.G().win.over.w===1&&x.G().win.over.kind==='last','the last kingdom standing wins');
const rk=x.w.document.querySelector('#polwin');ok(!rk,'no page without animations shows the standings');
/* all at once: the one with the most points stays */
x=await start(2);x.play();x.see();const p=[1,2].map(k=>x.C.filter(c=>c.owner===k).length);const fr=x.C.map((c,i)=>i).filter(i=>land&&!x.C[i].sea&&!x.C[i].dungeon&&!x.C[i].owner).slice(0,3);fr.forEach(i=>x.C[i].owner=2);x.C.forEach(c=>{if(c.owner===1&&!c.cap)c.owner=0});
x.G().units=x.G().units.filter(u=>u.def!=='castle');x.see();ok(x.off(1)&&!x.off(2)&&x.G().win.over.w===2,'both fall together: most points stays in '+p);
/* switched off: as before */
x=await start(2,{w_ko:false});x.play();x.see();ok(!x.G().win.m.ko,'switch off');x.cas(2)[0].owner=1;x.see();ok(!x.off(2)&&!x.G().win.over,'nobody goes out');
/* eight players, Boss kingdoms and Capital capture together */
x=await start(8,{w_boss:true});x.play();x.see();const live=[1,2,3,4,5,6,7,8].filter(k=>!x.off(k));ok(live.length===8,'eight play');
const L5=x.G().bs.lairs.find(l=>l.home&&l.k===5);x.cas(5)[0].owner=6;x.see();ok(x.off(5)&&L5.out===1&&!L5.cells.length,'with Boss kingdoms: out and the lair is closed');ok(live.every(k=>k===5||!x.off(k)),'the others play on');
const L6=x.G().bs.lairs.find(l=>l.home&&l.k===6),b6=x.G().units.find(u=>u.id===L6.boss);b6.dead=true;b6.hp=0;L6.by=7;x.G().battles=[];x.w.RealmBossKingdoms.check();ok(x.off(6)&&x.G().fx.outq.slice(-1)[0].kind==='boss'&&x.G().fx.outq.slice(-1)[0].by===7,'a home boss names who beat it');
/* the sandbox never knocks anyone out */
ok(!!x.M.big([{n:49,d:'foot'}])===false&&x.M.big([{n:30,d:'foot'},{n:20,d:'fighter'}])&&x.M.big([{n:1,d:'castle'}])&&x.M.big([{n:1,d:'general'}])&&x.M.big([{n:1,d:'x',el:true}])&&!x.M.big([{n:0,d:'general'}]),'the big battle rule');
/* war marks through a real battle */
x=await start(2);x.play('Combat');const R=x.w.RealmWarMarks,G=x.G();const at=x.C.findIndex((c,i)=>land(i)&&!x.C[i].sea&&!x.C[i].dungeon&&!c.cap&&!c.owner);
for(let i=0;i<60;i++)x.mu('fighter',1,at);for(let i=0;i<3;i++)x.mu('foot',2,at);
R.add({at,lost:{2:{foot:12}},sum:{wins:[1]}},0);let m=R.at(at);ok(m&&m.o===2&&m.t===G.turn,'a big battle leaves a mark in the loser’s colour');
x.D().api.render();ok(x.w.document.querySelectorAll('.wmark').length===1&&/Battlefield, turn/.test(x.w.document.querySelector('.wmark title').textContent),'drawn once, with its text');
const t0=G.turn;G.turn=t0+2;ok(!!R.at(at),'still there two turns later');G.turn=t0+3;x.D().api.render();ok(!R.at(at)&&!x.w.document.querySelector('.wmark'),'gone after three turns');G.turn=t0;
const sm=x.C.findIndex((c,i)=>i!==at&&!c.sea&&!c.dungeon&&!c.owner&&!c.cap);x.mu('foot',1,sm);R.add({at:sm,lost:{2:{foot:3}},sum:{wins:[1]}},0);ok(!R.at(sm),'a small battle leaves nothing');R.add({at:sm,lost:{2:{foot:3}},sum:{wins:[1]}},2);ok(R.at(sm).o===2&&R.at(sm).c===1,'a captured castle always does');
x.C.forEach((c,i)=>{if(!c.dungeon)R.add({at:i,lost:{2:{foot:60}},sum:{wins:[1]}},0)});ok(G.fx.wmk.length===R.max,'never more than '+R.max);
/* the only person is out against bots: the bots play on and the whole map is shown */
{const y=await start(3);for(const k of [2,3])y.G().bot=Object.assign(y.G().bot||[],{[k]:'normal'});y.play('Move');y.G().fogOn=true;y.G().hideUnits=true;y.G().fog={rev:[null,{},{},{}]};const seen3=()=>y.w.document.querySelectorAll('[data-tok*="|3|"]').length;y.see();const t3=seen3();y.cas(1)[0].owner=2;y.see();ok(y.off(1)&&!y.G().win.over,'the only person is out, the bots are still in');ok(t3===0&&seen3()>0,'fog hid kingdom 3, now the whole map is visible: '+t3+' then '+seen3());const a=y.G().turn+'|'+y.G().ph;for(let i=0;i<50&&y.G().turn+'|'+y.G().ph===a;i++)await sleep(200);ok(y.G().turn+'|'+y.G().ph!==a,'the bots play on by themselves')}
/* what an online player gets */
G.fogOn=true;G.fog={rev:[null,{},{}]};G.fx.wmk.slice(0,4).forEach(q=>{G.fog.rev[2][q.at]=1});ok(x.w.RealmDebug().snapshot(2).G.fx.wmk.length===4&&G.fx.wmk.length===R.max,'online players only get the marks they can see');
console.log(fails?'FAILS '+fails:'PASS');process.exit(fails?1:0)
}catch(e){console.log('FAIL',e.stack);process.exit(1)}})();
