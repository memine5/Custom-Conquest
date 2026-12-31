// New cards and scenes online: host and guest with different decks, drawing, discarding, a played card as a pop-up, buttons inside their cards, phone both ways
const {setup,toPh,nextPh}=require('./harness');
(async()=>{let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};
const S=await setup({nostart:true});const {H,Gp,b,ctx,errs}=S;for(const p of [H,Gp])await p.evaluate(()=>{window.__NODECK=false});
await H.evaluate(()=>{const L=RealmDebug().NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>2;Object.assign(L.set,{bosses:false,bigboss:false,intro:false});L.cfg[1].dk='chord';L.cfg[2].dk='greed';RealmDebug().perform({a:'newmap'})});await H.waitForTimeout(400);
for(const p of [H,Gp])await p.evaluate(()=>document.querySelectorAll('#lobby .rdy').forEach(x=>{if(!x.disabled&&!x.hidden)x.click()}));await H.waitForTimeout(400);await H.evaluate(()=>document.getElementById('l-start').click());await H.waitForTimeout(1500);
for(const p of [H,Gp])await p.evaluate(()=>{const k=document.querySelector('#intro .iskip');k&&k.click()});await H.waitForTimeout(500);
const st=async p=>{await p.bringToFront();await p.waitForTimeout(250);return p.evaluate(()=>({n:document.querySelectorAll('#handbar .hcard').length,d:document.querySelectorAll('#handbar .hcard.dlc').length,c:document.querySelectorAll('#handbar .dcb').length,hid:document.querySelectorAll('.dlhid').length,cv:document.querySelectorAll('.dealcv').length,sc:RealmDeckDeals.st.n,k:[...new Set([...document.querySelectorAll('#handbar .hcard.dlc')].map(e=>/dlk-(\w+)/.exec(e.className)[1]))].join()}))};
await toPh(S,'Draw');await H.waitForTimeout(3500);
const id=await H.evaluate(()=>{const c=RealmCards.get().cards,G=RealmDebug().G;G.cards.hand[1]=c.filter(x=>x.deck==='chord').slice(0,3).map(x=>x.id);G.cards.hand[2]=c.filter(x=>x.deck==='greed').slice(0,3).map(x=>x.id);RealmDebug().perform({a:'gold',k:1});RealmDebug().api.commit&&RealmDebug().api.commit();RealmDebug().api.render();return 1});
await H.bringToFront();await H.waitForTimeout(600);let h=await st(H),g;ok(h.sc>0&&h.k==='chord','host: a scene plays, chord cards '+JSON.stringify(h));await H.waitForTimeout(3000);
h=await st(H);await H.waitForTimeout(100);g=await st(Gp);await Gp.waitForTimeout(2500);g=await st(Gp);ok(h.n===3&&h.d===3&&h.c===3&&!h.hid&&!h.cv,'host: all cards are back afterwards '+JSON.stringify(h));ok(g.d===g.n&&g.n>0&&!g.hid&&!g.cv&&!/chord/.test(g.k),'guest: own cards, nothing of the host '+JSON.stringify(g));
// buttons lie inside their cards
const inside=p=>p.evaluate(()=>[...document.querySelectorAll('#handbar .hcard.dlc')].every(d=>{const r=d.getBoundingClientRect();return [...d.querySelectorAll('.hb button')].every(x=>{const q=x.getBoundingClientRect();return q.left>=r.left-1&&q.right<=r.right+1&&q.bottom<=r.bottom+1})}));
ok(await inside(H)&&await inside(Gp),'every button lies inside its card');
// playing: the other player sees the card (nobody gets a pop-up of their own card online) as a pop-up in the look of its deck
await H.bringToFront();const pl=await H.evaluate(()=>{const G=RealmDebug().G;G.cards.hand[1]=['chord-tuning-fork','chord-tuning-fork'];return RealmDebug().perform({a:'playfx',i:0,p:{},as:1})});await H.waitForTimeout(400);
for(const [n,p] of [['guest',Gp]]){await p.waitForSelector('.cphc',{timeout:4000,state:'attached'}).catch(()=>{});ok(await p.evaluate(()=>{const e=document.querySelector('.cphc');return !!e&&e.classList.contains('dlk-chord')}),n+': the played card has the look of its deck '+pl)}
for(const [n,p] of [['guest',Gp],['host',H]]){await p.bringToFront();await p.waitForFunction(()=>!document.querySelector('.cphc'),null,{timeout:12000}).catch(()=>{});await p.waitForTimeout(2300);ok(await p.evaluate(()=>!document.querySelector('.dealcv,.cphc,.dlhid')),n+': nothing is left behind')}
// discarding from the hand
const n0=(await st(H)).sc,hn=await H.evaluate(()=>{const c=[...document.querySelectorAll('#handbar .hcard button')].find(b=>/Discard/.test(b.textContent));if(c)c.click();return !!c});await H.waitForTimeout(500);ok(hn&&(await st(H)).sc>n0,'discarding plays the scene of the deck');await H.waitForTimeout(2500);h=await st(H);ok(!h.cv&&!h.hid,'and is over');
// Reduce motion: no scene, the cards are simply there
await Gp.emulateMedia({reducedMotion:'reduce'});const m0=(await st(Gp)).sc;await nextPh(S,6);await Gp.waitForTimeout(1500);g=await st(Gp);ok(g.sc===m0&&!g.hid&&g.d===g.n,'Reduce motion: no scenes, nothing hidden '+JSON.stringify(g));
// a hand on a narrow screen, both ways
for(const [w,hh] of [[390,844],[844,390]]){await Gp.setViewportSize({width:w,height:hh});const W=async off=>{await Gp.evaluate(o=>{window.__NODECK=o;RealmDebug().api.render()},off);await Gp.waitForTimeout(900);return Gp.evaluate(()=>document.documentElement.scrollWidth-innerWidth)};const o=await W(true),r=await W(false);ok(r<=Math.max(1,o),w+' x '+hh+': the page is no wider than with the old cards '+o+' '+r)}
{const E=errs.filter(e=>!/ERR_FAILED/.test(e));ok(!E.length,'no page errors '+E.slice(0,3))};await b.close();console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e);process.exit(1)});
