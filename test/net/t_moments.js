// Request JB in a real browser: capital falls, kingdom out, end scene, big battle entrance, slow-down, war marks (node t_moments.js [pc|up|side|calm]; SHOTS=dir for pictures).
const {chromium}=require('playwright'),path=require('path');let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}else console.log('ok',m)};
const shots=process.env.SHOTS,VP={pc:{width:1600,height:1000},up:{width:390,height:844},side:{width:844,height:390},calm:{width:1400,height:900}};
const run=async(b,m)=>{const mob=m==='up'||m==='side',say=(c,t)=>ok(c,m+': '+t),x=await b.newContext({viewport:VP[m],isMobile:mob,hasTouch:mob}),p=await x.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',q=>{if(q.type()==='error'&&/Scene|Knocked/.test(q.text()))errs.push(q.text())});
await p.addInitScript(c=>{window.__LOBFAST=true;if(c)localStorage.setItem('realm-settings',JSON.stringify({reduce:true}))},m==='calm');
const shot=async n=>{if(shots)await p.screenshot({path:shots+'/'+m+'-'+n+'.png'})},wait=(f,a,ms)=>p.waitForFunction(f,a,{timeout:ms||6000}).then(()=>true).catch(()=>false);
const start=async(n,dk)=>{await p.goto('file://'+path.resolve(__dirname,'../../build/realm-map.html'));await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('#m-local').click());await p.waitForTimeout(150);
 await p.evaluate(({n,dk})=>{const L=RealmDebug().NET.lobby;L.set.bosses=false;L.set.bigboss=false;for(let k=1;k<=8;k++){L.cfg[k].off=k>n;L.cfg[k].dk=dk[k-1]||'none'}for(let k=1;k<=n;k++)L.cfg[k].rd=true;document.querySelector('#l-start').click()},{n,dk});await p.waitForTimeout(800);await p.evaluate(()=>{const s=document.querySelector('#intro .iskip');s&&s.click()});await p.waitForTimeout(500);
 await p.evaluate(()=>{RealmTips.off();const D=RealmDebug(),G=D.G,PH=RealmSim().PH;for(let i=0;i<9&&PH[G.ph]!=='Move';i++)D.perform({a:'next',as:1});G.turn=Math.max(4,G.turn);D.api.render();RealmMoments.st.log.length=0});await p.waitForTimeout(900)};
const vb=()=>p.evaluate(()=>document.getElementById('map').getAttribute('viewBox').split(' ').map(Number).join());
await start(3,['nature','greed','stars']);
/* a capital falls: kingdom 2 loses its last castle to kingdom 3 */
const v0=await vb();
await p.evaluate(()=>{const D=RealmDebug(),G=D.G;G.units.filter(u=>u.owner===2&&u.def==='castle').forEach(u=>u.owner=3);const c=D.cells.findIndex(c=>c.cap===2);D.cells[c].nb.forEach(i=>{if(!D.cells[i].dungeon)D.cells[i].owner=2});D.api.render();RealmKO.check();D.api.render()});
say(await wait(()=>document.querySelector('#momov .momtx.cap'),null,3500),'the capital scene starts');say(/^The capital of .+ falls$/.test(await p.evaluate(()=>document.querySelector('.momtx b').textContent)),'with its line');
await p.waitForTimeout(500);await shot('cap1');await p.waitForTimeout(650);await shot('cap2');await p.waitForTimeout(950);await shot('cap3');
say(await p.evaluate(()=>!document.querySelector('#momov [data-tok]')),'no units in it');
say(await wait(()=>document.querySelector('#momov .momtx.out'),null,5000),'then the kingdom goes out');say(/ has fallen to /.test(await p.evaluate(()=>document.querySelector('.momtx b').textContent)),'and says who beat them');
await p.waitForTimeout(600);await shot('out');if(m!=='calm')say(await p.evaluate(()=>document.querySelectorAll('.kodrain path').length>0&&document.elementFromPoint(innerWidth/2,innerHeight/2).id!=='momov'),'colour drains, clicks still reach the map');
say(await wait(()=>!document.querySelector('#momov,.kodrain'),null,5000),'everything is removed');await p.waitForTimeout(700);say(await vb()===v0,'the view is back where it was');
say((await p.evaluate(()=>RealmMoments.st.log.join()))==='capital,out','each once, in this order');
/* a drag holds a scene back */
/* the end: skip with a click, standings appear */
await p.evaluate(()=>{const D=RealmDebug(),G=D.G;G.units.filter(u=>u.owner===1&&u.def==='castle').forEach(u=>u.owner=3);D.api.render();RealmKO.check();D.api.render()});
say(await wait(()=>document.querySelector('#momov .momtx.cap'),null,3500),'the next capital falls');await p.waitForTimeout(300);const mid=await p.evaluate(()=>{const r=document.getElementById('momov').getBoundingClientRect();return [r.left+r.width/2,r.top+Math.min(r.height,innerHeight)*.5]});
if(mob)await p.touchscreen.tap(...mid);else await p.mouse.click(...mid);say(await wait(()=>!document.querySelector('.momtx.cap'),null,700),'a click skips it');
say(await wait(()=>document.querySelector('#momov .momtx.end'),null,9000),'the end scene comes last');say(!await p.evaluate(()=>!!document.getElementById('polwin')),'the standings wait');
await p.waitForTimeout(1300);await shot('end1');await p.waitForTimeout(1500);await shot('end2');
say(await wait(()=>!!document.getElementById('polwin')&&!document.getElementById('momov'),null,8000),'then the standings');await p.waitForTimeout(300);await shot('standings');
say(await p.evaluate(()=>!document.querySelector('#polwin [hidden]')&&document.querySelectorAll('#polwin .pwrank tr').length>=2),'with a table');
/* mutual victory */
if(m!=='side'){await start(3,['forge','salt'.length?'sleet':'','blood']);await p.evaluate(()=>{const D=RealmDebug(),G=D.G;G.win.over={w:0,why:'All remaining players are allied.',kind:'ally'};D.api.render()});
 say(await wait(()=>document.querySelector('#momov .momtx.end'),null,4000)&&/Mutual victory/.test(await p.evaluate(()=>document.querySelector('.momtx b').textContent)),'mutual victory');await p.waitForTimeout(2300);await shot('ally');
 await p.keyboard.press('Escape');say(await wait(()=>!!document.getElementById('polwin'),null,1500),'Escape skips to the standings')}
/* a big battle */
await start(2,['smoke','spark']);
await p.evaluate(()=>{const D=RealmDebug(),G=D.G,C=D.cells,cap=C.findIndex(c=>c.cap===1),at=C[cap].nb.find(i=>!C[i].sea&&!C[i].dungeon);for(let i=0;i<60;i++)G.units.push({id:G.nid++,def:'fighter',owner:1,at,hp:1,left:0,moved:true});G.units.push({id:G.nid++,def:'general',owner:2,at,hp:5,left:0});window.__at=at;window.__lag=RealmDrama.st.slow;D.api.render();const PH=RealmSim().PH;for(let i=0;i<6&&PH[G.ph]!=='Combat';i++)D.perform({a:'next',as:1});for(let i=0;i<3&&G.cs!=='strike';i++)D.perform({a:'next',as:1})});
say(await wait(()=>!!document.querySelector('.drwrap'),null,6000),'the banners come in');say(await p.evaluate(()=>[...document.querySelectorAll('.drban b')].every(b=>b.textContent.length>2)&&document.querySelectorAll('.drban').length===2),'one for each side');await p.waitForTimeout(650);await shot('enter');
say(await wait(()=>!document.querySelector('.drwrap'),null,2500),'and go');say(await p.evaluate(()=>RealmDrama.st.ent===1),'once');
const sl=await wait(()=>RealmDrama.st.slow>window.__lag,null,m==='calm'?6000:16000);if(m==='calm')say(!sl,'no slow-down with Reduce motion');else{say(sl,'the killing blow slows down');await p.waitForTimeout(150);await shot('blow')}
await p.evaluate(()=>{const G=RealmDebug().G;for(let i=0;i<30&&G.battles.some(b=>!b.done);i++){RealmDebug().perform({a:'rwgo',as:1,at:window.__at});RealmDebug().perform({a:'rwgo',as:2,at:window.__at})}});
if(!await wait(()=>!!RealmWarMarks.at(window.__at),null,2500))await p.evaluate(()=>{const G=RealmDebug().G;G.battles=[];RealmWarMarks.add({at:window.__at,lost:{2:{foot:60}},sum:{wins:[1]}},0);RealmDebug().api.render()});
say(await wait(()=>(!!document.querySelector('.wmark')||RealmMapThings.on()&&RealmMapThings.st.L.builds.some(x=>x.k==='war'))&&!document.querySelector('.arena'),null,25000),'the field stays marked');
/* at rest: what the marks look like on land and at sea, beside units */
await p.evaluate(()=>{const D=RealmDebug(),G=D.G,C=D.cells,cap=C.findIndex(c=>c.cap===1);G.battles=[];const N=C[cap].nb.filter(i=>!C[i].dungeon);N.slice(0,4).forEach((i,j)=>{RealmWarMarks.add({at:i,lost:{2:{foot:60}},sum:{wins:[1]}},j%2?2:0)});const s=C.map((c,i)=>i).filter(i=>C[i].sea).sort((a,b)=>Math.hypot(C[a].p[0]-C[cap].p[0],C[a].p[1]-C[cap].p[1])-Math.hypot(C[b].p[0]-C[cap].p[0],C[b].p[1]-C[cap].p[1]))[0];RealmWarMarks.add({at:s,lost:{1:{warship:60}},sum:{wins:[2]}},0);D.api.render()});await p.waitForTimeout(800);await shot('marks');
say(!errs.length,'no page errors '+errs.slice(0,3));await x.close()};
(async()=>{const b=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{});const w=process.argv[2]?[process.argv[2]]:['pc','up','side','calm'];try{for(const m of w)await run(b,m)}catch(e){bad++;console.log('FAIL',e.stack)}await b.close();console.log(bad?'FAILS '+bad:'PASS');process.exit(bad?1:0)})();
