// Request IY: a saved online game comes back with the same map and colours on every screen, and everybody gets a kingdom back.
const {setup}=require('./harness');
(async()=>{const S=await setup({nostart:true});const {H,Gp,ctx,b}=S;let code=S.code;
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const N=p=>p.evaluate(()=>{const n=RealmDebug().NET;return{role:n.role,seat:n.seat,spec:!!n.spec,msg:n.status,turn:RealmDebug().G&&RealmDebug().G.turn}});
const list=p=>p.evaluate(()=>{const o=document.getElementById('seatpick');return o?[...o.querySelectorAll('.spopt[data-seat]')].map(x=>+x.dataset.seat).join():''});
const look=p=>p.evaluate(()=>{const D=RealmDebug(),st=getComputedStyle(document.documentElement),o={};
  o.cells=D.cells.map(c=>[c.sea?1:0,Math.round(c.p[0]),Math.round(c.p[1]),c.cap||0,c.t,c.owner||0].join('/')).join();
  o.col=[1,2,3,4,5].map(k=>st.getPropertyValue('--c'+k).trim()).join();
  o.castles=D.G.units.filter(u=>u.def==='castle').map(u=>u.owner+'@'+u.at).join();return o});
const same=(a,l,m)=>{const d=Object.keys(a).filter(k=>a[k]!==l[k]);ok(!d.length,m+(d.length?' (different: '+d.join()+')':''))};
// every player has a browser of their own (tickets and saves are not shared)
const store={};
const join=async(name,opt)=>{opt=opt||{};const p=await ctx.newPage();await p.goto('http://cc.test/');await p.waitForTimeout(300);
  await p.evaluate(s=>{localStorage.clear();if(s)Object.keys(s).forEach(k=>localStorage.setItem(k,s[k]))},opt.store||null);
  await p.fill('#m-name',name);await p.fill('#m-code',code);await p.click('#m-join');await p.waitForTimeout(opt.wait||1100);return p};
const keep=(p,c)=>p.evaluate(k=>({[k]:localStorage.getItem(k)}),'cc-room-'+c);
const drop=async p=>{await p.evaluate(()=>{try{RealmDebug().NET.conn.close()}catch(e){}});await p.waitForTimeout(150);await p.close()};
const enter=async(X,txt)=>{await X.evaluate(()=>document.getElementById('m-load').click());await X.waitForTimeout(200);
  await X.evaluate(t=>{document.querySelector('#ioov textarea').value=t;[...document.querySelectorAll('#ioov button')].find(x=>/Load game/.test(x.textContent)).click()},txt);await X.waitForTimeout(1500)};
// ---- five kingdoms, own colours: host 1, Bo 2, Ann 3, kingdoms 4 and 5 played by the host
await Gp.close();await H.waitForTimeout(200);
await H.evaluate(()=>{const D=RealmDebug(),L=D.NET.lobby;D.NET.conns[2]&&D.NET.conns[2].close();L.ms='l';for(let k=1;k<=8;k++)L.cfg[k].off=k>5;L.cfg[1].dk='arcana';L.cfg[1].col=12;L.cfg[4].col=9;L.set.fog=false;D.perform({a:'newmap'})});
let B=await join('Bo'),A=await join('Ann');
ok((await N(B)).seat===2&&(await N(A)).seat===3,'lobby: Bo has kingdom 2, Ann kingdom 3');
for(const p of [H,B,A])await p.evaluate(()=>document.querySelectorAll('#lobby .rdy').forEach(x=>{if(!x.disabled&&!x.hidden)x.click()}));await H.waitForTimeout(400);
await H.evaluate(()=>document.getElementById('l-start').click());await H.waitForTimeout(1800);
for(const p of [H,B,A])await p.evaluate(()=>{const k=document.querySelector('#intro .iskip');if(k)k.click()});
const L0=await look(H);same(await look(A),L0,'the same map and colours for a guest while playing');
await H.evaluate(()=>document.getElementById('io-exp').click());await H.waitForTimeout(1200);
const text=await H.evaluate(()=>document.querySelector('#ioov textarea').value);
await H.evaluate(()=>{document.getElementById('ioov').hidden=true});
const tA=await keep(A,code),tB=await keep(B,code);
const save=await H.evaluate(()=>{RealmPerfStart.now();return{'realm-map20':localStorage.getItem('realm-map20')}});
// ---- 1. a page that crashed (no goodbye): the same player gets the kingdom back, by ticket and by name
await A.close();
A=await join('New name',{store:tA,wait:4600});let n=await N(A);ok(n.seat===3&&!n.spec,'1. crash, ticket: Ann is back in kingdom 3');
await A.close();
A=await join('New name',{wait:4600});n=await N(A);ok(n.seat===3&&!n.spec,'1. crash, only the name fits: kingdom 3 again');
// ---- 2. the same ticket while that player is really here: nobody is pushed out
const tA2=await keep(A,code);
let T=await join('Tab',{store:tA2,wait:1500});ok((await N(A)).seat===3&&(await N(T)).seat!==3,'2. a second tab does not push out a connected player');
ok(await list(T)==='4,5','2. it can choose from the kingdoms without a player: '+await list(T));
ok(await H.evaluate(()=>{const c=RealmDebug().NET.conns[3];return !!c&&c.open&&!c.__ghost}),'2. kingdom 3 is still connected');
// ---- 3. held kingdom: offered at once to someone the game does not know; both choosers see the change
await drop(B);await H.waitForTimeout(400);
ok(await list(T)==='2,4,5','3. a kingdom that lost its player appears in an open list: '+await list(T));
let Q=await join('Quinn');ok(await list(Q)==='2,4,5','3. held kingdom 2 is offered during the waiting time: '+await list(Q));
ok(/last played by Bo/.test(await Q.evaluate(()=>document.getElementById('seatpick').textContent)),'3. with the name of who played it');
// two people press the same kingdom: one gets it, the other a fresh list
await H.evaluate(()=>{window.__two=1});
await Promise.all([Q.evaluate(()=>RealmDebug().NET.conn.send({t:'take',seat:4})),T.evaluate(()=>RealmDebug().NET.conn.send({t:'take',seat:4}))]);await H.waitForTimeout(900);
const q=await N(Q),t=await N(T);ok((q.seat===4)!==(t.seat===4),'3. only one of two gets kingdom 4');
const L=q.seat===4?T:Q;ok(await list(L)==='2,5','3. the other sees what is left: '+await list(L));
// ---- 4. watching, then taking a kingdom
await L.click('#specjoin');await L.waitForTimeout(500);n=await N(L);ok(n.spec,'4. watching');
ok(await L.evaluate(()=>!!document.getElementById('takekd')),'4. the Take a kingdom button shows');
await L.click('#takekd');await L.waitForTimeout(200);ok(await list(L)==='2,5','4. it opens the list: '+await list(L));
await L.click('#seatpick [data-seat="5"]');await L.waitForTimeout(700);n=await N(L);
ok(n.seat===5&&!n.spec&&await L.evaluate(()=>!document.getElementById('takekd')&&!document.body.classList.contains('spec')),'4. the spectator now plays kingdom 5');
ok(await H.evaluate(()=>!(RealmDebug().NET.specs||[]).length),'4. and no longer counts as watching');
B=await join('Bo',{store:tB});ok((await N(B)).seat===2,'4. Bo is back with the ticket');
let W=await join('Wim');n=await N(W);ok(n.spec&&await W.evaluate(()=>!document.getElementById('takekd')),'4. no free kingdom: Wim watches, no button');
await drop(B);await H.waitForTimeout(500);ok(await W.evaluate(()=>!!document.getElementById('takekd')),'4. the button appears as soon as a kingdom is free');
// ---- 5. everybody leaves; the save is continued and hosted again
for(const p of [A,T,Q,W])await p.close();
await H.close();
let X=await ctx.newPage();await X.goto('http://cc.test/');await X.waitForTimeout(500);
await X.evaluate(s=>{localStorage.clear();window.RealmPerfStart.save.slow=true;Object.keys(s).forEach(k=>localStorage.setItem(k,s[k]))},save);
await X.goto('about:blank');await X.goto('http://cc.test/');await X.waitForTimeout(900);await X.click('#m-cont');await X.waitForTimeout(700);
same(await look(X),L0,'5. Continue: same map, capitals, castles and colours');
await X.evaluate(()=>document.getElementById('m-hostgame-in').click());await X.waitForTimeout(1200);
ok((await X.evaluate(()=>RealmDebug().NET.code))===code,'5. hosted with the same code');
B=await join('Bo');A=await join('Someone else',{store:tA});
ok((await N(B)).seat===2,'5. Bo by name');ok((await N(A)).seat===3,'5. Ann by ticket');
same(await look(B),L0,'5. Bo sees the same');same(await look(A),L0,'5. Ann sees the same');
await drop(A);await drop(B);
// ---- 6. the text over another saved game, hosted again
await X.close();X=await ctx.newPage();await X.goto('http://cc.test/');await X.waitForTimeout(700);await enter(X,text);
same(await look(X),L0,'6. text: same map and colours');
await X.evaluate(()=>document.getElementById('m-hostgame-in').click());await X.waitForTimeout(1200);
A=await join('Someone else',{store:tA});ok((await N(A)).seat===3,'6. text: the browser remembers kingdom 3 for this room');
B=await join('bo');ok((await N(B)).seat===2,'6. text: Bo by name');same(await look(B),L0,'6. text: Bo sees the same');
await drop(A);await drop(B);await X.close();
// ---- 7. text into an open lobby with four friends, one of them watching
X=await ctx.newPage();await X.goto('http://cc.test/');await X.waitForTimeout(500);await X.evaluate(()=>localStorage.clear());await X.goto('about:blank');await X.goto('http://cc.test/');await X.waitForTimeout(600);
await X.click('#m-host');await X.waitForTimeout(700);code=await X.evaluate(()=>RealmDebug().NET.code);
const J={};for(const nm of ['Cy','Di','Eve','Ann','Bo'])J[nm]=await join(nm,{wait:700});
await enter(X,text);
same(await look(X),L0,'7. into an open room: same map and colours');
ok((await N(J.Bo)).seat===2&&(await N(J.Ann)).seat===3,'7. Bo and Ann have their kingdoms, although others joined first');
same(await look(J.Ann),L0,'7. Ann sees the same');
for(const nm of ['Cy','Di','Eve'])ok(await list(J[nm])==='4,5','7. '+nm+' chooses from what is left: '+await list(J[nm]));
await J.Cy.click('#seatpick [data-seat="4"]');await J.Cy.waitForTimeout(500);await J.Di.click('#seatpick [data-seat="5"]');await J.Di.waitForTimeout(700);
n=await N(J.Eve);ok(n.spec&&await list(J.Eve)==='','7. nothing left: Eve watches');
ok((await N(J.Cy)).seat===4&&(await N(J.Di)).seat===5,'7. Cy and Di play');
const errs=S.errs.filter(e=>!/Failed to load resource/.test(e));ok(!errs.length,'no page errors '+JSON.stringify(errs.slice(0,3)));
console.log('fails',fails);await b.close();process.exit(fails?1:0)})().catch(e=>{console.log('FAIL',e);process.exit(1)});
