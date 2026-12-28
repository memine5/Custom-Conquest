// Corruption online: the god's spells. The card and the marks on both screens, the line for the owner of a followed group, coming back
// during an Omen, hidden minions that stay hidden, and a phase that waits for the spells and goes on.
const {setup,toPh}=require('./harness');
(async()=>{const S0=await setup({nostart:true});let {H,Gp,ctx,b,errs}=S0;let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};await Gp.close();await H.close();
const mk=async n=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(n+' console: '+m.text().slice(0,300))});await p.addInitScript(()=>{window.__CRPOP=1;window.__NOSPELL=1});await p.goto('http://cc.test/');await p.waitForTimeout(500);return p};
H=await mk('host');await H.click('#m-host');await H.waitForTimeout(200);await H.click('.crpb.cr');await H.waitForTimeout(800);const code=await H.evaluate(()=>RealmDebug().NET.code);
const join=async(name,store,w)=>{const p=await mk(name);await p.evaluate(s=>{localStorage.clear();if(s)Object.keys(s).forEach(k=>localStorage.setItem(k,s[k]))},store||null);await p.fill('#m-name',name);await p.fill('#m-code',code);await p.click('#m-join');await p.waitForTimeout(w||1100);return p};
let B=await join('Bo');await H.evaluate(()=>{const D=RealmDebug(),L=D.NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>2;L.cfg[1].dk='stone';L.cfg[2].dk='greed';D.perform({a:'newmap'})});await H.waitForTimeout(400);
for(const p of [H,B])await p.evaluate(()=>document.querySelectorAll('#lobby .rdy').forEach(x=>{if(!x.disabled&&!x.hidden)x.click()}));await H.waitForTimeout(400);await H.evaluate(()=>document.getElementById('l-start').click());await H.waitForTimeout(1500);
for(const p of [H,B])await p.evaluate(()=>{const k=document.querySelector('#intro .iskip');if(k)k.click()});await H.waitForTimeout(300);
const g=(p,f,x)=>p.evaluate(f,x),w=n=>H.waitForTimeout(n||350),S={H,Gp:B};
await toPh(S,'Move');
const X=await g(H,()=>{const G=RealmDebug().G,C=RealmDebug().cells,R=RealmCr;const capN=n=>[n,...C[n].nb].some(x=>C[x].cap);const land=C.map((c,n)=>n).filter(n=>!C[n].sea&&!C[n].dungeon&&!capN(n)&&!G.cr.hearts.some(q=>q.at===n));const P=land.find(n=>C[n].nb.some(x=>land.includes(x))),Q=C[P].nb.find(x=>land.includes(x));
 R.taint(P,true);R.taint(Q,true);G.units=G.units.filter(u=>u.def==='castle'||u.def==='cr-heart');const ids=[];for(let i=0;i<8;i++){const u={id:G.nid++,def:'fighter',owner:2,at:P,hp:1,left:2};G.units.push(u);ids.push(u.id)}G.cr.hearts[0].dead=1;G.cr.hearts.forEach(h=>h.kd='blood');G.cr.mana=20;R.castNow('star',R.spells.star.list(R.look()).find(t=>t.c===P));R.sync();RealmDebug().api.render();return{P,Q,ids}});await w(900);
for(const [p,n] of [[H,'host'],[B,'guest']])ok(await g(p,()=>{const c=document.getElementById('crcard')||document.querySelector('.crcard');return !!c&&/Falling Star/.test(c.textContent)&&!!document.getElementById('cromark')&&!!document.querySelector('.crspell')}),'the '+n+' sees the card, the mark and the outline');
ok(await g(B,()=>/follows your group in/.test((document.getElementById('crwarn')||{}).textContent||''))&&await g(H,()=>!document.getElementById('crwarn')),'only the owner of the group gets the line');
const mk0=await g(B,()=>document.getElementById('cromark').getAttribute('transform'));
await g(H,x=>{const G=RealmDebug().G;G.units.forEach(u=>{if(x.ids.includes(u.id))u.at=x.Q});RealmCr.sync();RealmDebug().api.render()},X);await w(500);
ok(await g(B,()=>document.getElementById('cromark').getAttribute('transform'))!==mk0,'the mark moves along with the group on the guest’s screen');
await w(2500);ok(await g(B,()=>!document.querySelector('.crcard')),'the card goes away by itself');
// back during the Omen
const tk=await g(B,k=>({[k]:localStorage.getItem(k)}),'cc-room-'+code);await g(B,()=>RealmDebug().NET.conn.close());await w(200);await B.close();B=await join('Bo',tk,1900);S.Gp=B;
ok(await g(B,()=>RealmDebug().NET.seat===2&&!!document.getElementById('cromark')&&!!document.getElementById('crwarn')&&!document.querySelector('.crcard')),'coming back: mark and line are there, no old card');
// secrets
await g(H,x=>{const G=RealmDebug().G,R=RealmCr;const n=+Object.keys(G.cr.cor).find(n=>+n!==x.P&&+n!==x.Q&&!RealmDebug().cells[n].nb.some(q=>G.units.some(u=>u.owner<9&&u.at===q))&&!G.units.some(u=>u.at===+n));const l=[];for(let i=0;i<3;i++){const u={id:G.nid++,def:'cr-lurker',owner:10,at:n,hp:1};G.units.push(u);l.push(u)}R.happen(R.castNow('command',{key:'x',o:'go',from:n,to:x.P,at:[x.P],ks:[],us:l}));RealmCr.sync();RealmDebug().api.render()},X);await w(500);
ok(await g(B,()=>{const G=RealmDebug().G,s=JSON.stringify(G),e=G.cr.fxq[G.cr.fxq.length-1];return e.id==='command'&&!e.at.length&&e.from===undefined&&!s.includes('"cmd"')&&!s.includes('cr-lurker')}),'an order to hidden Lurkers says nothing about where or what');await w(2600);
// the phase waits for the spells and for the Omen, then goes on
const T=await g(H,()=>{const G=RealmDebug().G;G.units=G.units.filter(u=>!/^cr-(lurker|shade|hulk|watcher|wyrm)/.test(u.def));G.cr.sp.t=G.turn;G.cr.mana=0;RealmCr.sync();return G.turn});
let seen=0,cards=0,t0=Date.now();for(let i=0;i<60;i++){const s=await g(H,()=>{const G=RealmDebug().G;return [RealmSim().PH[G.ph],G.ms,!!G.cr.run,!!G.cr.sp]});if(s[2])seen=1;if(await g(B,()=>!!document.querySelector('.crcard')))cards=1;if(s[0]==='Conquest'||(s[0]==='Combat'&&!s[2]))break;else for(const p of [H,B])await g(p,()=>{const b=document.getElementById('nextph');if(b&&!/Waiting/.test(b.textContent))b.click()});if(await g(B,()=>!!document.querySelector('.crcard')))cards=1;if(process.env.DBG&&i%8===0)console.log(JSON.stringify(s),await g(H,()=>document.getElementById('nextph').textContent),await g(B,()=>document.getElementById('nextph').textContent),JSON.stringify(await g(H,()=>[RealmDebug().G.ready,RealmDebug().G.cr.held,RealmDebug().G.cr.mvT,RealmDebug().G.cr.fT,RealmDebug().G.cr.goT,RealmDebug().G.turn])));await w(200)}
ok(seen&&cards,'the game waits while the Omen lands, the guest sees its card');
ok(await g(H,()=>!RealmDebug().G.cr.sp&&RealmDebug().G.ph>2)&&await g(B,()=>!RealmDebug().G.cr.sp),'then the phase goes on: '+Math.round((Date.now()-t0)/100)/10+' s');
const l=await g(B,x=>RealmDebug().G.units.filter(u=>x.ids.includes(u.id)&&!u.dead).length,X);ok(l===4,'half of the group is left for the guest: '+l);
await w(1500);ok(await g(B,()=>!document.getElementById('cromark')&&!document.getElementById('crwarn')),'mark and line are gone');
const E=errs.filter(e=>!/Failed to load resource/.test(e));ok(!E.length,'no page errors '+E.slice(0,3));await b.close();console.log(bad?'FAILS '+bad:'PASS');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
