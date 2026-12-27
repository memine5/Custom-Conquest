// Corruption online: stopping a surprise spell. The button and the hand card on both screens, two at once, coming back while it waits, and
// what happens when nobody answers. SHOTS=dir keeps pictures.
const {setup,toPh}=require('./harness');
(async()=>{const S0=await setup({nostart:true});let {H,Gp,ctx,b,errs}=S0;let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};await Gp.close();await H.close();
const mk=async n=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(n+' console: '+m.text().slice(0,300))});await p.addInitScript(()=>{window.__CRPOP=1;window.__NOSPELL=1});await p.goto('http://cc.test/');await p.waitForTimeout(500);return p};
H=await mk('host');await H.click('#m-host');await H.waitForTimeout(200);await H.click('.crpb.cr');await H.waitForTimeout(800);const code=await H.evaluate(()=>RealmDebug().NET.code);
const join=async(name,store,w)=>{const p=await mk(name);await p.evaluate(s=>{localStorage.clear();if(s)Object.keys(s).forEach(k=>localStorage.setItem(k,s[k]))},store||null);await p.fill('#m-name',name);await p.fill('#m-code',code);await p.click('#m-join');await p.waitForTimeout(w||1100);return p};
let B=await join('Bo');await H.evaluate(()=>{const D=RealmDebug(),L=D.NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>2;L.cfg[1].dk='fate';L.cfg[2].dk='pact';D.perform({a:'newmap'})});await H.waitForTimeout(400);
for(const p of [H,B])await p.evaluate(()=>document.querySelectorAll('#lobby .rdy').forEach(x=>{if(!x.disabled&&!x.hidden)x.click()}));await H.waitForTimeout(400);await H.evaluate(()=>document.getElementById('l-start').click());await H.waitForTimeout(1500);
for(const p of [H,B])await p.evaluate(()=>{const k=document.querySelector('#intro .iskip');if(k)k.click()});await H.waitForTimeout(300);
const g=(p,f,x)=>p.evaluate(f,x),w=n=>H.waitForTimeout(n||350),S={H,Gp:B};
await toPh(S,'Move');
const SH=process.env.SHOTS,shot=async(p,n)=>{if(SH)await p.screenshot({path:SH+'/'+n+'.png'})};
const X=await g(H,()=>{const G=RealmDebug().G,C=RealmDebug().cells,R=RealmCr;const land=C.map((c,n)=>n).filter(n=>!C[n].sea&&!C[n].dungeon&&!C[n].cap&&!C[n].nb.some(x=>C[x].cap)&&!G.cr.hearts.some(q=>q.at===n));const P=land.find(n=>C[n].nb.some(q=>land.includes(q)));R.taint(P,true);G.units=G.units.filter(u=>u.def==='castle'||u.def==='cr-heart');for(let i=0;i<8;i++)G.units.push({id:G.nid++,def:'foot',owner:2,at:P,hp:1,left:2});G.turn=6;G.cr.hearts.forEach(h=>h.kd='blood');const UW=RealmCards.get().cards.find(c=>c.name==='Unweave').id;RealmPact.st(2).on=1;return{P,UW}});
/* the host plays one real spell through the real clock of the game; the god picks nothing by itself (__NOSPELL) */
const cast=(h1,h2)=>g(H,([x,h1,h2])=>{const G=RealmDebug().G,R=RealmCr;delete G.cr.cast;delete G.cr.run;G.cards.hand[1]=h1.slice();G.cards.hand[2]=h2.slice();G.cr.mana=30;const S=R.spells.swallow,t=S.list(R.look()).find(t=>t.at[0]===x.P);const p=R.castNow('swallow',t);G.cr.run={m:'go',p};const ms=R.ctr.open(G.cr.run);R.arm(ms||450);RealmCr.sync();RealmDebug().api.render();return ms},[X,h1,h2]);
const alive=()=>g(H,x=>RealmDebug().G.units.filter(u=>u.at===x.P&&u.owner===2&&!u.dead).length,X);
const look=p=>g(p,()=>{const c=document.querySelector('.crcard:not(.cut)'),b=document.querySelector('.crctr'),h=[...document.querySelectorAll('.hcard')].some(e=>/arcs|hcs|ctrc|glow/.test(e.className)||e.classList.contains('cnt'));return{card:!!c,btn:!!b,line:!!document.querySelector('.crline'),wait:/can be countered/.test((c||{}).textContent||''),txt:(b||{}).textContent,h}});
const PR='fate-counterspell';
let ms=await cast([],[]);ok(ms===0,'nobody can stop it: no waiting');await w(900);ok(!(await look(B)).line,'and no line');await w(2600);const a1=await alive();ok(a1<8,'the spell happened: '+a1);
await g(H,x=>{const G=RealmDebug().G;for(let i=0;i<8;i++)G.units.push({id:G.nid++,def:'foot',owner:2,at:x.P,hp:1,left:2})},X);
let n0=await alive();ms=await cast([],[X.UW]);await w(700);let a=await look(H),c=await look(B);ok(ms>6000&&a.card&&a.line&&!a.btn&&a.wait,'host without a card: line, no button '+JSON.stringify(a));ok(c.btn&&c.line&&/Unweave/.test(c.txt),'guest with Unweave: button and line '+JSON.stringify(c));ok(!(await g(H,()=>document.querySelector('.crcard').textContent)).includes('Unweave'),'the host is not told who has a card');await shot(B,'ctr-btn');
await B.click('.crctr');await w(700);ok(await alive()===n0&&await g(H,()=>!RealmDebug().G.cards.hand[2].length),'the button stops the spell, the card is used');
for(const [p,n] of [[H,'host'],[B,'guest']])ok(await g(p,()=>/stops/.test((document.querySelector('.crcard.cut')||{}).textContent||'')),n+' sees the card break');await shot(B,'ctr-cut');await w(1350);await shot(B,'ctr-shatter');
await w(1500);ok(await g(B,()=>!document.querySelector('.crcard')&&!document.querySelector('.crctr')),'the card is gone');
/* the card in the hand */
ms=await cast([PR],[X.UW]);await w(700);ok((await look(H)).btn&&(await look(B)).btn,'both can stop it');await shot(H,'ctr-hand');
const clk=await g(H,()=>{const e=[...document.querySelectorAll('.hcard')].find(e=>/Premonition/.test(e.textContent));if(!e)return 'no card';const b=[...document.querySelectorAll('.pendbtn,#pendbar button,.hcs button,.hcard button')].map(b=>b.className+'|'+b.textContent);const live=getComputedStyle(e).animationName;e.click();return live+' '+b.join(',')});console.log('hand card:',clk);
/* pressed at the same moment on the other screen */
await g(B,()=>{const b=document.querySelector('.crctr');if(b)b.click()});await w(900);
const both=await g(H,()=>{const G=RealmDebug().G;return [G.cards.hand[1].length,G.cards.hand[2].length,G.cr.fxq.filter(e=>e.k==='cut').length]});ok(both[0]+both[1]===1&&both[2]===2,'two at once: only the first counts, the other keeps the card '+both);ok(await alive()===n0,'nobody was hurt');
await w(2800);
/* coming back while the spell waits */
ms=await cast([],[X.UW]);await w(500);const tk=await g(B,k=>({[k]:localStorage.getItem(k)}),'cc-room-'+code);await g(B,()=>RealmDebug().NET.conn.close());await B.close();const t0=Date.now();B=await join('Bo',tk,900);for(let i=0;i<20&&!(await look(B)).btn;i++)await w(100);
c=await look(B);const late=Date.now()-t0>5200;ok(c.btn||late,'coming back: the button is there again '+JSON.stringify(c)+' after '+(Date.now()-t0));if(c.btn&&Date.now()-t0<4500){await B.click('.crctr');await w(600);ok(await alive()===n0,'and it works')}
await w(3000);
/* nobody answers */
n0=await alive();if(n0<3){await g(H,x=>{const G=RealmDebug().G;for(let i=0;i<8;i++)G.units.push({id:G.nid++,def:'foot',owner:2,at:x.P,hp:1,left:2})},X);n0=await alive()}
ms=await cast([],[X.UW]);await w(5400);ok(await alive()===n0,'it still waits');await w(2600);ok(await alive()<n0&&await g(H,()=>RealmDebug().G.cards.hand[2].length===1),'then the spell happens, the card stays');ok(!(await look(B)).btn,'no button any more');
const E=errs.filter(e=>!/Failed to load resource/.test(e));ok(!E.length,'no page errors '+E.slice(0,3));await b.close();console.log(bad?'FAILS '+bad:'PASS');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
