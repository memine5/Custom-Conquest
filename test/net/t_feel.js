// Request JA in a real browser: coins, landing, move label, card targets, income box, press and hold, capital warning (PC and phone sizes).
const {chromium}=require('playwright'),path=require('path');let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}else console.log('ok',m)};
const only=process.argv[2],shots=process.env.SHOTS;const VP={pc:{width:1600,height:1200},up:{width:390,height:844},side:{width:844,height:390}};
const run=async(b,m)=>{const mob=m!=='pc',x=await b.newContext({viewport:VP[m],isMobile:mob,hasTouch:mob}),p=await x.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__LOBFAST=true});await p.goto('file://'+path.resolve(__dirname,'../../build/realm-map.html'));await p.waitForTimeout(500);
const shot=async n=>{if(shots)await p.screenshot({path:shots+'/'+m+'-'+n+'.png'})};
const wait=(f,a,ms)=>p.waitForFunction(f,a,{timeout:ms||6000}).then(()=>true).catch(()=>false);
await p.evaluate(()=>document.querySelector('#m-local').click());await p.waitForTimeout(200);
await p.evaluate(()=>{const L=RealmDebug().NET.lobby;L.set.bosses=false;L.set.bigboss=false;for(let k=3;k<=8;k++)L.cfg[k].off=true;document.querySelectorAll('.rdy').forEach(x=>x.click());document.querySelector('#l-start').click()});await p.waitForTimeout(900);
await p.evaluate(()=>{const s=document.querySelector('#intro .iskip');s&&s.click()});await p.waitForTimeout(600);await p.evaluate(()=>RealmTips.off());
/* board: own stack beside a neutral region, enemies next to it */
const T=await p.evaluate(()=>{const D=RealmDebug(),G=D.G,C=D.cells,PH=RealmSim().PH;for(let i=0;i<9&&PH[G.ph]!=='Move';i++)D.perform({a:'next',as:1});G.turn=Math.max(3,G.turn);
 const land=i=>!C[i].sea&&!C[i].dungeon,cap=C.findIndex(c=>c.cap===1);G.units=G.units.filter(u=>u.def==='castle');
 const A=C[cap].nb.find(i=>land(i)&&C[i].nb.filter(j=>land(j)&&j!==cap).length>=3)||cap,N=C[A].nb.filter(j=>land(j)&&j!==cap&&!C[j].cap);
 for(let i=0;i<8;i++)G.units.push({id:G.nid++,def:'fighter',owner:1,at:A,hp:1,left:3});for(let i=0;i<3;i++)G.units.push({id:G.nid++,def:'foot',owner:2,at:N[0],hp:1,left:2});G.ms='go';RealmRegion.of(cap)>=0&&C.forEach((c,i)=>{if(RealmRegion.of(i)===RealmRegion.of(cap))c.owner=1});C[N[1]].owner=0;D.api.render();return {A,N,cap}});
await p.waitForTimeout(500);
const pos=s=>p.evaluate(s=>{const e=typeof s==='number'?RealmDebug().cells[s].g:document.querySelector(s);const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},s);
const tip=()=>p.evaluate(()=>{const e=document.getElementById('mvtip');if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return {t:e.textContent,c:e.className,b:[r.left,r.top,r.right,r.bottom],w:innerWidth,h:innerHeight}});
const inside=t=>t&&t.b[0]>=0&&t.b[1]>=0&&t.b[2]<=t.w+.5&&t.b[3]<=t.h+.5;
const cd=mob?await x.newCDPSession(p):null;
const down=async a=>{if(mob)await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1]}]});else{await p.mouse.move(...a);await p.mouse.down()}};
const move=async a=>{if(mob)await cd.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:a[0],y:a[1]}]});else await p.mouse.move(...a)};
const up=async()=>{if(mob)await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await p.mouse.up()};
const a=await pos('[data-tok="'+T.A+'|1|fighter"]'),e=await pos(T.N[0]),f=await pos(T.N[1]);
console.log('under the pointer',await p.evaluate(a=>{const e=document.elementFromPoint(...a);return e&&(e.closest('[data-tok]')?'token':(e.id||e.className.baseVal||e.className||e.tagName))},a));await down(a);await move([a[0]+12,a[1]+3]);await move([a[0]+20,a[1]+6]);await move(e);await p.waitForTimeout(120);let t=await tip();
ok(t&&t.t==='Battle: 3 enemy units'&&inside(t),'label over enemies: '+JSON.stringify(t));
ok(await p.evaluate(()=>{const g=document.querySelector('.dragghost');return g&&!g.style.filter&&/scale/.test(g.lastChild.style.transform)}),'the picked-up stack is bigger and has no blurred shadow');await shot('label');
await move(f);await p.waitForTimeout(120);t=await tip();ok(t&&/^(Captures|Completes region \+\d+)$/.test(t.t)&&inside(t),'label over a free space: '+(t&&t.t));if(mob)ok(t.b[3]<f[1]-30||t.b[1]>f[1]+30,'the label is not under the finger');
const l0=await p.evaluate(()=>RealmWeight.st.n);await up();ok(!await tip(),'the label goes with the drag');
ok(await wait(n=>RealmWeight.st.n===n+1,l0,5000),'one landing: '+JSON.stringify(await p.evaluate(()=>RealmWeight.st.last)));
await p.waitForTimeout(700);ok(await p.evaluate(()=>!document.querySelector('.mwdust,.dragghost')),'dust and ghost are gone');
/* out of reach: the reason */
const far=await p.evaluate(({A})=>{const D=RealmDebug(),G=D.G,C=D.cells;G.units.filter(u=>u.def==='fighter').forEach(u=>{u.at=A;u.left=1});D.api.render();const d={[A]:0},q=[A];while(q.length){const c=q.shift();for(const n of C[c].nb)if(d[n]===undefined&&!C[n].sea&&!C[n].dungeon){d[n]=d[c]+1;q.push(n)}}const m=document.querySelector('.mapwrap').getBoundingClientRect();return +Object.keys(d).find(n=>{if(d[n]!==3)return 0;const r=C[n].g.getBoundingClientRect(),X=r.left+r.width/2,Y=r.top+r.height/2;const e=document.elementFromPoint(X,Y);return e&&e.closest('[data-cell="'+n+'"]')})},T);
await p.waitForTimeout(400);if(far>=0){const a2=await pos('[data-tok="'+T.A+'|1|fighter"]'),z=await pos(far);await down(a2);await move([a2[0]+12,a2[1]+3]);await move([a2[0]+20,a2[1]+6]);await move(z);await p.waitForTimeout(120);t=await tip();ok(t&&t.c==='bad'&&/(too far|block the way|ship|no way)/.test(t.t)&&inside(t),'reason while dragging: '+(t&&t.t));await shot('why');await up();await p.waitForTimeout(80);t=await tip();ok(t&&t.c==='bad','and after the drop: '+(t&&t.t));if(!mob)await p.mouse.move(5,5);ok(await wait(()=>document.getElementById('mvtip').hidden,null,4000),'then it goes away')}else console.log('no far space on screen');
/* income: coins, then the total */
await p.evaluate(()=>{const D=RealmDebug(),G=D.G;G.units=G.units.filter(u=>u.def==='castle');G.battles=[];D.cells.forEach((c,i)=>{if(RealmRegion.of(i)===RealmRegion.of(D.cells.findIndex(c=>c.cap===1)))c.owner=1});D.api.render()});await p.waitForTimeout(1200);
const g0=await p.evaluate(()=>[RealmDebug().G.gold[1],RealmCoins.st.runs,RealmDebug().G.fx.incn||0]);
await p.evaluate(()=>{window.__cn=0;const s=RealmCoins.st;const D=RealmDebug(),i0=D.G.fx.incn||0;for(let i=0;i<9&&(D.G.fx.incn||0)===i0;i++)D.perform({a:'next',as:1})});
const hd=m!=='side';if(!hd){await p.waitForTimeout(500);ok(await p.evaluate(()=>!document.querySelector('.coinfly')),'sideways has no gold counter, so no coins')}else{
ok(await wait(n=>RealmCoins.st.runs===n+1,g0[1],4000),'coins fly');const c1=await p.evaluate(()=>[document.querySelectorAll('.coinfly i').length,RealmCoins.max(),document.querySelector('#hud .chip2').childNodes[1].data]);
ok(c1[0]>0&&c1[0]<=c1[1]&&c1[1]<=(mob?6:12),'at most '+c1[1]+': '+c1[0]);ok(parseInt(c1[2])===g0[0],'the counter waits: '+c1[2]+' from '+g0[0]);await p.waitForTimeout(350);await shot('coins');
await p.waitForTimeout(2200);const c2=await p.evaluate(()=>[document.querySelectorAll('.coinfly').length,document.querySelector('#hud .chip2').childNodes[1].data,RealmDebug().G.gold[1],RealmDebug().G.fx.last[1]]);
ok(!c2[0]&&parseInt(c2[1])===c2[2]&&c2[2]>=g0[0]+c2[3],'then the real number: '+c2);
/* the income box */
const gp=await pos('#hud .chip2');if(mob)await p.touchscreen.tap(...gp);else await p.mouse.click(...gp);await p.waitForTimeout(150);
const bx=await p.evaluate(()=>{const b=document.getElementById('incbox');if(!b)return null;const r=b.getBoundingClientRect();return {t:b.innerText,i:r.left>=0&&r.top>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5,h:r.height/innerHeight}});
ok(bx&&bx.i&&/Homeland/.test(bx.t)&&/Total/.test(bx.t),'income box '+JSON.stringify(bx));await shot('income');await p.keyboard.press('Escape');ok(!await p.evaluate(()=>!!document.getElementById('incbox')),'Escape closes it')}
/* capital warning and region glow */
await p.evaluate(({cap})=>{const D=RealmDebug(),G=D.G,C=D.cells;const n=C[cap].nb.find(i=>!C[i].sea&&!C[i].dungeon);for(let i=0;i<12;i++)G.units.push({id:G.nid++,def:'fighter',owner:2,at:n,hp:1,left:3});D.api.render()},T);
ok(await wait(()=>!!document.getElementById('caplayer')&&RealmCapital.st.beats>=1,null,6000),'the capital warning comes by itself');await p.waitForTimeout(300);await shot('capital');
await p.evaluate(({cap})=>{const D=RealmDebug(),C=D.cells,R=RealmRegion;D.G.units=D.G.units.filter(u=>u.def==='castle');const by={};C.forEach((c,i)=>{const r=R.of(i);if(r>=0)(by[r]=by[r]||[]).push(i)});const d=i=>Math.hypot(C[i].p[0]-C[cap].p[0],C[i].p[1]-C[cap].p[1]);const L=Object.values(by).filter(q=>q.length>=3&&q.every(i=>!C[i].cap&&!C[i].sea&&!C[i].dungeon)).sort((a,b)=>d(a[0])-d(b[0]))[0];L.forEach((i,j)=>{C[i].owner=j<2?0:1});D.api.render();window.__L=L},T);await p.waitForTimeout(900);
await p.evaluate(()=>{const D=RealmDebug();__L.slice(0,2).forEach(i=>{D.cells[i].owner=1});D.api.render()});ok(await wait(()=>!!document.querySelector('.rgndone .rgnnum'),null,1500),'region glow with the capture flash');await p.waitForTimeout(650);await shot('region');
ok(await wait(()=>!document.querySelector('.rgndone'),null,4000),'and it is removed');ok(await wait(()=>!document.getElementById('caplayer'),null,3000),'the red edge goes with the threat');
/* cards */
await p.evaluate(()=>{const D=RealmDebug(),G=D.G,PH=RealmSim().PH;for(let i=0;i<12&&PH[G.ph]!=='Recruit';i++)D.perform({a:'next',as:1});G.gold[1]=200;D.api.render()});await p.waitForTimeout(700);
if(!mob){const id=await p.evaluate(()=>{const D=RealmDebug(),G=D.G;const c=RealmCardTargets.all().find(i=>/^[a-z]+-/.test(i)&&RealmCardTargets.spaces(i).length>1&&RealmCardTargets.spaces(i).length<40);RealmCardTargets.show(c);const g=document.getElementById('ctlayer');const n=g&&(g.lastChild.getAttribute('d').match(/M/g)||[]).length;const s=RealmCardTargets.spaces(c).length;return [c,!!g,n,s]});ok(id[1]&&id[2]>=id[3],'card targets are outlined: '+id);await shot('targets');await p.evaluate(()=>RealmCardTargets.hide());ok(!await p.evaluate(()=>!!document.getElementById('ctlayer')),'and go away');
 const key=await p.evaluate(()=>{const h=document.querySelector('#handbar .hcard[data-card]:not(.nop)');return h?1:0});console.log('playable card in hand',key)}
/* unit pop-up */
if(m==='side'){ok(!errs.length,'no page errors '+errs.slice(0,3));await x.close();return}
if(mob)await p.evaluate(()=>{if(document.body.classList.contains('mobhandopen'))document.getElementById('mobhx').click()});
if(mob)await p.evaluate(()=>{document.getElementById('buybox').open=true});else await p.evaluate(()=>{document.getElementById('buybox').open=true});await p.waitForTimeout(350);
const ub=await p.evaluate(()=>{const b=document.querySelector('#buy button');b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});const n0=await p.evaluate(()=>RealmDebug().G.units.length);await p.waitForTimeout(200);
if(mob){await down(ub);await p.waitForTimeout(650)}else await p.mouse.move(...ub);await p.waitForTimeout(150);
const u=await p.evaluate(()=>{const t=document.getElementById('utip'),r=t.getBoundingClientRect();return {h:t.hidden,t:(t.querySelector('.urole')||{}).innerText,i:r.left>=0&&r.top>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5}});ok(!u.h&&/blocker/.test(u.t)&&/Good against/.test(u.t)&&u.i,'unit pop-up '+JSON.stringify(u));await shot('role');
if(mob){await up();await p.waitForTimeout(200);ok(await p.evaluate(()=>RealmDebug().G.units.length)===n0,'press and hold does not buy');ok(!await p.evaluate(()=>document.getElementById('utip').hidden),'the pop-up stays after letting go');await p.waitForTimeout(700);await p.touchscreen.tap(...ub);await p.waitForTimeout(300);ok(await p.evaluate(()=>RealmDebug().G.units.length)>n0,'a tap buys')}
ok(!errs.length,'no page errors '+errs.slice(0,3));await x.close()};
(async()=>{const b=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{});for(const m of only?[only]:['pc','up','side']){console.log('--',m);await run(b,m).catch(e=>{bad++;console.log('FAIL',e.stack)})}console.log(bad?bad+' FAIL':'ALL PASS');await b.close();process.exit(bad?1:0)})();
