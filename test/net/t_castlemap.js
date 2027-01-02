// Request KY: with Enhanced visuals the painted castle is the castle (no round token, clicks, ring, hits), and the unit menu stays closed after a move
const pw=require('playwright');let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log((c?'ok ':'FAIL ')+m)};
(async()=>{const b=await pw.chromium.launch({executablePath:process.env.PW_CHROMIUM});
const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__LOBFAST=true});
await p.goto('file://'+require('path').resolve(__dirname,'../../build/realm-map.html'));await p.waitForTimeout(500);
await p.evaluate(()=>document.getElementById('m-local').click());await p.waitForTimeout(300);
await p.evaluate(()=>{const D=RealmDebug(),L=D.NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>2;D.perform({a:'newmap'});document.querySelectorAll('#lobby .rdy').forEach(x=>{if(!x.disabled)x.click()});document.getElementById('l-start').click()});
await p.waitForTimeout(700);await p.evaluate(()=>{const s=document.querySelector('#intro .iskip');s&&s.click()});await p.waitForTimeout(3500);
const S=process.env.SHOTS;const shot=async n=>{if(S)await p.screenshot({path:S+'/'+n+'.png'})};
const at=await p.evaluate(()=>{const D=RealmDebug(),G=D.G,C=D.cells;const cap=C.findIndex(c=>c.cap===1);const fr=C[cap].nb.filter(w=>!C[w].sea&&!C[w].dungeon);const c0=G.units.find(u=>u.def==='castle'&&u.owner===1);let m=Math.max(...G.units.map(u=>u.id))+500;
 G.units.push(Object.assign({},c0,{id:m++,at:fr[0],owner:1,bld:1}));if(fr[1]!==undefined)G.units.push(Object.assign({},c0,{id:m++,at:fr[1],owner:1,def:'citadel',hp:10}));
 for(const d of ['foot','foot','fighter'])G.units.push({id:m++,def:d,owner:1,at:cap,hp:d==='foot'?1:2,left:2});
 G.fx&&0;while(D.PH&&0);return {cap,a:fr[0],c:fr[1],m:m-1}});
const go=async ph=>{for(let i=0;i<14;i++){const x=await p.evaluate(()=>RealmDebug().PH?RealmDebug().PH[RealmDebug().G.ph]:RealmDebug().G.ph+'');if(x===ph)return x;await p.evaluate(()=>{const D=RealmDebug();D.perform({a:'next'})});await p.waitForTimeout(900)}return ''};
const ph=await p.evaluate(()=>!!RealmDebug().PH);
if(ph)await go('Move');else for(let i=0;i<12&&!(await p.evaluate(()=>/Move/.test((document.querySelector('.ph.on')||{}).textContent||'')));i++){await p.evaluate(()=>RealmDebug().perform({a:'next'}));await p.waitForTimeout(900)}
await p.waitForTimeout(1500);
const tok=()=>p.evaluate(()=>[...document.querySelectorAll('#map [data-tok*="|castle"],#map [data-tok*="|citadel"]')].map(e=>({k:e.getAttribute('data-tok'),round:!e.classList.contains('casttok'),emo:[...e.querySelectorAll('text')].map(t=>t.textContent).join(''),on:getComputedStyle(e.querySelector('.ctr')||e).opacity,x:+e.getAttribute('data-x'),ft:+e.getAttribute('data-ft')})));
let T=await tok();ok(T.length>=4&&T.every(t=>!t.round&&!t.emo),'castles, Citadel and capitals have no round token '+JSON.stringify(T.map(t=>t.k+t.emo)));
ok(await p.evaluate(n=>!!document.querySelector('#map [data-castle="'+n+'"] .clcastle[data-look^="citadel"]'),at.c),'a Citadel is painted');
await shot('castle-rest');
const pt=(t,up)=>p.evaluate(([x,y])=>{const m=document.querySelector('#map [data-tok]').parentNode.getScreenCTM();return [m.a*x+m.e,m.d*y+m.f]},[t.x,t.ft-up]);
// click on the castle's wall: it is selected through its own token
let c=T.find(t=>+t.k.split('|')[0]===at.a),q=await pt(c,16);
await p.mouse.move(q[0]-40,q[1]-60);await p.mouse.move(q[0],q[1]);await p.waitForTimeout(250);
ok(await p.evaluate(()=>/Castle/.test((document.querySelector('#uclayer .ucn')||{}).textContent||'')),'pointing at it shows its name');
ok(await p.evaluate(()=>!!document.querySelector('#uclayer .clcastle')),'with the painted castle in front');await shot('castle-hover');
await p.mouse.click(q[0],q[1]);await p.waitForTimeout(500);T=await tok();
ok(T.find(t=>t.k===c.k).on==='1'&&T.filter(t=>t.on==='1').length===1,'selected: the ring at its foot');ok(T.every(t=>!t.round&&!t.emo),'and still no round token');await shot('castle-sel');
// reach: units selected beside it
await p.evaluate(n=>{const c=document.querySelector('#map [data-cell="'+n+'"]');c&&c.dispatchEvent(new MouseEvent('click',{bubbles:true}))},at.cap);await p.waitForTimeout(400);
await p.evaluate(n=>{const t=document.querySelector('#map [data-tok="'+n+'|1|foot"]');t&&t.dispatchEvent(new MouseEvent('click',{bubbles:true}))},at.cap);await p.waitForTimeout(500);
ok(await p.evaluate(()=>!!document.querySelector('#upop')&&getComputedStyle(document.querySelector('#upop')).display!=='none'),'the unit menu is open at a clicked stack');await shot('castle-reach');
T=await tok();ok(T.every(t=>!t.round&&!t.emo),'no round token in reach');
const fq=await p.evaluate(n=>{const r=document.querySelector('#map [data-tok="'+n+'|1|foot"] .fgimg').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.6]},at.cap);
await p.evaluate(()=>{const x=document.querySelector('#upop .usclose,#upop [aria-label="Close"]');x&&x.click()});await p.waitForTimeout(200);
await p.mouse.move(fq[0],fq[1]);await p.mouse.down();await p.mouse.move(fq[0]+12,fq[1]+6,{steps:3});await p.mouse.move(q[0],q[1]+4,{steps:8});await p.mouse.up();await p.waitForTimeout(900);
const mv=await p.evaluate(n=>({at:RealmDebug().G.units.filter(u=>u.def==='foot'&&u.owner===1&&u.at===n).length,pl:Object.keys(RealmDebug().G.plans||RealmDebug().G.plan||{}).length,open:(()=>{const e=document.querySelector('#upop');if(!e)return false;const r=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&r.width>0})()}),at.a);
ok(mv.at>0||mv.pl>0,'the units moved (or have a plan) '+JSON.stringify(mv));ok(!mv.open,'the unit menu stays closed where they went');await shot('castle-moved');
await p.mouse.click(q[0],q[1]);await p.waitForTimeout(500);ok(await p.evaluate(()=>{const e=document.querySelector('#upop');return !!e&&getComputedStyle(e).display!=='none'}),'a click opens it again');
// a hit
const hit=await p.evaluate(([n])=>{const t=document.querySelector('#map [data-tok="'+n+'|1|castle"]');const r=RealmFigMove.hit(t,false);return [r,document.querySelector('#map [data-castle="'+n+'"] .clcastle').style.visibility]},[at.a]);
ok(hit[0]===true&&hit[1]==='hidden','a hit shakes the painted castle '+hit);await p.waitForTimeout(150);await shot('castle-hit');await p.waitForTimeout(900);
ok(await p.evaluate(n=>document.querySelector('#map [data-castle="'+n+'"] .clcastle').style.visibility==='',at.a),'and it stands there again');
// old look
await p.evaluate(()=>{const s=document.getElementById('setov');});
ok(!errs.length,'no errors '+errs.join(' / '));await b.close();process.exit(bad?1:0)})()
