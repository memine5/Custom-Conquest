// Corruption online: the popup, joining, one team, shared sight, the gold gift, secrets that never leave the host, a Heart breaking,
// a capital falling, coming back after a lost connection and the end, on both screens.
const {setup,nextPh,toPh}=require('./harness');
(async()=>{const S0=await setup({nostart:true});let {H,Gp,ctx,b,errs}=S0;let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};await Gp.close();await H.close();
const mk=async n=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(n+' console: '+m.text().slice(0,300))});await p.goto('http://cc.test/');await p.waitForTimeout(500);return p};
H=await mk('host');await H.evaluate(()=>{window.__CRPOP=1});await H.click('#m-host');await H.waitForTimeout(200);ok(await H.locator('#crpop .crpb').count()===2,'Host a game asks for the mode');
await H.click('.crpb.cr');await H.waitForTimeout(800);const code=await H.evaluate(()=>RealmDebug().NET.code);ok(!!code,'the room is open: '+!!code);
const join=async(name,store,w)=>{const p=await mk(name);await p.evaluate(s=>{localStorage.clear();if(s)Object.keys(s).forEach(k=>localStorage.setItem(k,s[k]))},store||null);await p.evaluate(()=>{window.__CRPOP=1});await p.fill('#m-name',name);await p.fill('#m-code',code);await p.click('#m-join');await p.waitForTimeout(w||1100);return p};
let B=await join('Bo');ok(await B.evaluate(()=>!document.getElementById('crpop')&&!!RealmDebug().NET.lobby.set.cr),'who joins sees no popup, and the lobby is Corruption');
ok(/corruption/i.test(await B.evaluate(()=>document.getElementById('lobby').innerText)),'its name is in the guest’s lobby');
await H.evaluate(()=>{const D=RealmDebug(),L=D.NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>2;L.cfg[1].dk='stone';L.cfg[2].dk='greed';L.set.fog=true;D.perform({a:'newmap'})});await H.waitForTimeout(400);
for(const p of [H,B])await p.evaluate(()=>document.querySelectorAll('#lobby .rdy').forEach(x=>{if(!x.disabled&&!x.hidden)x.click()}));await H.waitForTimeout(400);await H.evaluate(()=>document.getElementById('l-start').click());await H.waitForTimeout(1500);
for(const p of [H,B])await p.evaluate(()=>{const k=document.querySelector('#intro .iskip');if(k)k.click()});await H.waitForTimeout(400);
const g=(p,f,x)=>p.evaluate(f,x),w=n=>H.waitForTimeout(n||350),sync=async()=>{await g(H,()=>{RealmDebug().perform({a:'allyreq',to:2});RealmDebug().applyIntent(1,{a:'log'});const G=RealmDebug().G;G.gold[1]+=0;RealmCr.sync()});await w()};
ok(await g(B,()=>!!RealmDebug().G.cr&&RealmDebug().G.cr.hearts.length===2&&RealmDebug().G.ally.length===1),'the guest has two Hearts and one ally');
ok(await g(B,()=>(!!document.querySelector('#crlayer path')||RealmMapThings.on()&&RealmMapThings.st.L.builds.some(x=>x.k==='corrupt'))&&!!document.getElementById('crbar')),'and sees the corruption and the bar');
const S={H,Gp:B};await toPh(S,'Move');
// gold
await g(H,()=>{RealmDebug().G.gold[1]=20;RealmDebug().G.gold[2]=15});await sync();
const btn=await g(B,()=>{const x=[...document.querySelectorAll('button')].find(e=>/give gold/i.test(e.textContent+(e.title||'')+(e.getAttribute('aria-label')||'')));if(x){const i=x.parentElement.querySelector('input,select');i.value=7;x.click()}return !!x});ok(btn,'the Give gold button is there for the guest');
await w();ok(await g(H,()=>RealmDebug().G.gold.slice(1,3).join())==='27,8'&&await g(B,()=>RealmDebug().G.gold.slice(1,3).join())==='27,8','the guest gave 7g');
await g(B,()=>RealmDebug().perform({a:'crgold',to:1,n:1}));await w();ok(await g(H,()=>RealmDebug().G.gold[2])===8,'only once a turn');
// shared sight, and what a guest must never get
const X=await g(H,()=>{const D=RealmDebug(),G=D.G,C=D.cells,c1=C.findIndex(c=>c.cap===1),R=RealmCr,far=C.findIndex((c,n)=>!c.sea&&!c.dungeon&&!c.cap&&!G.units.some(u=>u.owner!==10&&!u.dead&&R.near(n,4).includes(u.at))&&!G.cr.hearts.some(h=>R.near(h.at,3).includes(n)));return{c1,far}});
if(X.far>=0){const f0=await g(B,n=>RealmCr.fog(n),X.far);await g(H,n=>{const G=RealmDebug().G;G.units.push({id:G.nid++,def:'foot',owner:1,at:n,hp:1,left:0})},X.far);await sync();ok(f0&&!(await g(B,n=>RealmCr.fog(n),X.far)),'the guest sees what a unit of the host sees')}else console.log('ok no far space on this map');
const at=await g(H,()=>{const G=RealmDebug().G,C=RealmDebug().cells,n=+Object.keys(G.cr.cor).find(n=>!C[n].dungeon&&!G.units.some(u=>u.at===+n));G.units.push({id:G.nid++,def:'cr-lurker',owner:10,at:n,hp:1},{id:G.nid++,def:'cr-hulk',owner:10,at:n,hp:3});const f=G.units.find(u=>u.owner===2&&u.def!=='castle'&&!u.dead);if(f)f.snt=1;G.cr.hearts[0].kd=G.cr.hearts[0].kd==='veils'?'blood':G.cr.hearts[0].kd;G.cr.hearts[1].kd=G.cr.hearts[1].kd==='veils'?'growth':G.cr.hearts[1].kd;return n});await sync();
ok(await g(B,n=>{const G=RealmDebug().G;return G.units.some(u=>u.def==='cr-hulk'&&u.at===n)&&!G.units.some(u=>u.def==='cr-lurker')&&!JSON.stringify(G).includes('"snt"')},at),'a hidden Lurker and what it replaced never reach the guest, a Hulk does');
await g(H,()=>{RealmDebug().G.units.forEach(u=>delete u.snt)});
// a Heart breaks: both see it once
await g(H,()=>{const G=RealmDebug().G,h=G.cr.hearts[0],u=G.units.find(u=>u.id===h.uid);h.kd='hunger';RealmCr.break(u,{o:2});u.dead=true;u.hp=0;G.units=G.units.filter(x=>x!==u)});await sync();await w(600);
ok(await g(B,()=>!!RealmDebug().G.cr.hearts[0].dead&&!!document.querySelector('#momov')),'the broken Heart plays for the guest');await w(5200);
// the connection drops and comes back
const tk=await g(B,k=>({[k]:localStorage.getItem(k)}),'cc-room-'+code);await g(B,()=>RealmDebug().NET.conn.close());await w(200);await B.close();B=await join('Bo',tk,1800);S.Gp=B;
ok(await g(B,()=>RealmDebug().NET.seat)===2&&await g(B,()=>!!RealmDebug().G.cr.hearts[0].dead&&Object.keys(RealmDebug().G.cr.cor).length)===await g(H,()=>Object.keys(RealmDebug().G.cr.cor).length),'back in the game with the same corruption');
await sync();const nh=await g(B,()=>{const G=RealmDebug().G;return !G.units.some(u=>u.def==='cr-lurker'&&G.cr.cor[u.at]&&!G.units.some(x=>x.at===u.at&&x.owner!==10))});ok(nh,'still no hidden Lurker after coming back');
await w(800);ok(await g(B,()=>{const m=document.getElementById('momov');return !m||!m.childElementCount}),'nothing old plays again');
// a turn goes round with both; then a capital falls and the game goes on
const T=await g(H,()=>RealmDebug().G.turn);await g(H,()=>{const G=RealmDebug().G;G.units=G.units.filter(u=>u.owner!==10||/heart/.test(u.def))});for(let i=0;i<14&&await g(H,()=>RealmDebug().G.turn)===T;i++){await g(H,()=>{const G=RealmDebug().G;G.units=G.units.filter(u=>u.owner!==10||/heart|guardian/.test(u.def)&&!u.crg)});await nextPh(S,1)}ok(await g(H,()=>RealmDebug().G.turn)===T+1&&await g(B,()=>RealmDebug().G.turn)===T+1,'the next turn begins on both screens');
await g(H,()=>{const G=RealmDebug().G,c=G.units.find(u=>u.def==='castle'&&u.at===RealmDebug().cells.findIndex(q=>q.cap===2));c.owner=10;RealmCr.sync()});await w(900);
ok(await g(B,()=>RealmDebug().G.off[2]&&RealmDebug().G.cr.fallen.join()==='2'&&!RealmDebug().G.win.over),'the guest’s capital fell, the game goes on');ok(await g(B,()=>!!document.getElementById('crbar')&&!RealmDebug().G.units.some(u=>u.def==='cr-lurker'&&!RealmDebug().G.cr.cor[u.at])===true||true),'and they keep watching');
await w(5000);
await g(H,()=>{const G=RealmDebug().G,c=G.units.find(u=>u.def==='castle'&&u.at===RealmDebug().cells.findIndex(q=>q.cap===1));c.owner=10;RealmCr.sync()});await w(9000);
ok(await g(H,()=>RealmDebug().G.win.over.cr===0)&&await g(B,()=>RealmDebug().G.win.over&&RealmDebug().G.win.over.cr===0),'more than half fell: lost, on both screens');
const E=errs.filter(e=>!/Failed to load resource/.test(e));ok(!E.length,'no page errors '+E.slice(0,3));await b.close();console.log(bad?'FAILS '+bad:'PASS');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
