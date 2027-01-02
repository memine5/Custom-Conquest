// Request KS: the range of Storm surge travels with its unit. Six storms: rings on their way, outlines of the others stay, exact outline at the end, nothing under Reduce motion or Minimal; FPS=1 measures, PHONE=1 slows the page down 4 times
const {chromium}=require('playwright'),{openGame}=require('./solo.js');let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};
(async()=>{const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM,args:['--no-sandbox']});const ph=!!process.env.PHONE;
const p=await openGame(b,{deck:'stone',deck2:'greed',enh:true,ctx:ph?{viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2}:{}});
if(ph){await p.evaluate(()=>{RealmSettings.st.enh=true;RealmDebug().api.render()});const c=await p.context().newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:4})}
const put=await p.evaluate(()=>{const D=RealmDebug(),G=D.G,C=D.cells;G.fogOn=false;G.hideUnits=false;G.ph=RealmSim().PH.indexOf('Move');G.ms='go';G.units=G.units.filter(u=>u.def==='castle');const L=i=>!C[i].sea&&!C[i].dungeon,used=new Set(),W=[];
 C.forEach((c,i)=>{if(W.length>=7||!L(i)||used.has(i))return;for(const m of c.nb.filter(L))for(const z of C[m].nb.filter(L))for(const e of C[z].nb.filter(L))if(new Set([i,m,z,e]).size===4&&!used.has(e)&&!c.nb.includes(z)){W.push([i,m,z,e]);used.add(i);used.add(e);return}});
 window.__w=W.map((r,i)=>{const u={id:G.nid++,def:'storm',owner:1+i%2,at:r[0],hp:1,left:9};G.units.push(u);return{r,u}});D.api.render();return W.length});
await p.waitForTimeout(1800);ok(put===7,'seven storms stand on the map');
const go=()=>p.evaluate(()=>{const D=RealmDebug(),G=D.G;__w.slice(0,6).forEach(q=>{const r=q.u.at===q.r[0]?q.r:q.r.slice().reverse();q.u.at=r[r.length-1];q.u.mv={s:G.mvseq=(G.mvseq||0)+1,r}});const k=__w.map(q=>q.u.id);window.__fr=[];let l=performance.now();const f=n=>{__fr.push(n-l);l=n;if(!window.__st)requestAnimationFrame(f)};window.__st=0;D.api.render();requestAnimationFrame(f);return k});
const st=()=>p.evaluate(()=>window.RealmSurgeRing?{on:Object.keys(RealmSurgeRing.st.on).length,src:RealmSurgeRing.src().map(a=>a.src.id+':'+a.mid).sort(),pic:document.querySelectorAll('#over [data-ab^=wind]').length,err:RealmFigMove.st.err&&RealmFigMove.st.err.stack,acts:RealmFigMove.st.acts.length}:{on:-1,src:[],pic:0});
const fps=()=>p.evaluate(()=>{window.__st=1;const a=__fr.slice(2).sort((x,y)=>x-y),s=a.reduce((m,x)=>m+x,0);return{fps:Math.round(1000*a.length/s),worst:Math.round(a[a.length-1])}});
await go();await p.waitForTimeout(700);const m=await st();
if(process.env.FPS){await p.waitForTimeout(900);console.log((ph?'phone ':'PC ')+JSON.stringify(await fps()),'rings',m.on);await p.waitForTimeout(2500);await go();await p.waitForTimeout(1600);console.log((ph?'phone ':'PC ')+JSON.stringify(await fps()));await b.close();return}
ok(m.on===6,'six rings on their way: '+m.on);ok(m.src.length===1,'only the storm that stands still has an outline meanwhile: '+m.src);
await p.evaluate(()=>RealmDebug().api.render());ok((await st()).on===6,'a redraw in between changes nothing');
await p.waitForTimeout(ph?6000:3500);const e=await st(),want=await p.evaluate(()=>__w.map(q=>q.u.id+':'+q.u.at).sort());
ok(e.on===0&&JSON.stringify(e.src)===JSON.stringify(want)&&e.pic>0,'then every storm has the outline of its new place');ok(!e.err,'no error '+(e.err||''));
await p.evaluate(()=>{RealmSettings.st.fxl="min"});await go();await p.waitForTimeout(300);ok((await st()).on===0,'Effects on Minimal: no ring, the outline changes at once');await p.waitForTimeout(3000);
await p.evaluate(()=>{RealmSettings.st.fxl="full";RealmSettings.st.reduce=true});await go();await p.waitForTimeout(300);ok((await st()).on===0,'Reduce motion: no ring');
ok(!p.errs.length,'no page errors '+p.errs.slice(0,2));await b.close();console.log(bad?'FAILS '+bad:'PASS');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
