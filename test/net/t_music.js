// Background music in a real browser: starts on the first click, menu, lobby, countdown, cancel, game, phases, battles, endings, hidden page, settings (node t_music.js [game|end|set|phone]).
const {chromium}=require('playwright'),path=require('path');let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}else console.log('ok',m)};
const FILE='file://'+path.resolve(__dirname,'../../build/realm-map.html');
const open=async(b,o)=>{const x=await b.newContext(o.ctx||{viewport:{width:1300,height:850}}),p=await x.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',q=>{if(q.type()==='error'&&!/ERR_|Failed to load/.test(q.text()))p.errs.push(q.text())});
 await p.addInitScript(o=>{if(o.fast)window.__LOBFAST=true;if(!o.quiet)window.__MUS=true;window.__NOKO=true;
  /* what the music really sends to the speaker */
  const c0=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d){if(d===this.context.destination&&this instanceof GainNode&&!window.__an){const a=window.__an=this.context.createAnalyser();a.fftSize=32768;c0.call(this,a)}return c0.apply(this,arguments)};
  window.__pk=()=>{if(!window.__an)return 0;const f=new Float32Array(32768);window.__an.getFloatTimeDomainData(f);return f.reduce((a,b)=>Math.max(a,Math.abs(b)),0)}},o);
 await p.goto(FILE);await p.waitForTimeout(400);return p};
const S=p=>p.evaluate(()=>{const M=RealmMusic.st,m=M.mu;return{on:M.on,stage:m&&m.stage,mood:m&&m.mood,sit:m&&{...m.sit},vol:M.out&&+M.out.gain.value.toFixed(4),pk:+__pk().toFixed(4),late:m&&m.late||0,log:M.log.join(),lanes:m&&m.bus?Object.keys(m.bus.lanes).length:0,notes:M.kit?M.kit.NOTES.size:0,err:M.err}});
const wait=(p,f,a,ms)=>p.waitForFunction(f,a,{timeout:ms||6000}).then(()=>true).catch(()=>false);
const loud=p=>wait(p,()=>__pk()>0.0015,null,9000);
const game=async(b)=>{const p=await open(b,{fast:true});
 ok(!(await S(p)).on,'no music before the first click');await p.mouse.click(5,400);ok(await wait(p,()=>RealmMusic.st.on),'the first click starts it');ok((await S(p)).stage==='menu'&&await loud(p),'the menu song is heard');
 await p.evaluate(()=>{window.__LOBFAST=false;document.querySelector('#m-local').click();document.querySelector('.crpb.classic').click();const L=RealmDebug().NET.lobby;L.set.bosses=L.set.bigboss=false;for(let k=1;k<=8;k++)L.cfg[k].off=k>3;L.cfg[1].dk='stone'});await p.waitForTimeout(500);
 let s=await S(p);ok(s.stage==='lobby'&&s.sit.ready===0&&s.sit.deck==='stone','lobby, nobody locked, the picked deck plays: '+s.stage+s.sit.ready+s.sit.deck);
 await p.evaluate(()=>{const L=RealmDebug().NET.lobby;L.cfg[1].rd=true});await p.waitForTimeout(400);ok(Math.abs((await S(p)).sit.ready-1/3)<.01,'one of three locked in: a third');
 await p.click('#l-start');ok(await wait(p,()=>RealmMusic.st.mu.stage==='countdown',null,2000),'all locked: the countdown');await p.waitForTimeout(1500);await p.click('#l-start');ok(await wait(p,()=>RealmMusic.st.mu.stage==='lobby',null,1500),'unlocking takes it back');
 await p.click('#l-start');ok(await wait(p,()=>RealmDebug().G&&RealmDebug().G.ph===0&&RealmMusic.st.log.includes('begin'),null,9000),'the game opens on a hit');
 await p.waitForTimeout(700);s=await S(p);ok(s.stage==='game'&&!/cancel.*cancel/.test(s.log),'the first song, no second cancel: '+s.log);
 const f=await p.evaluate(async()=>{const D=RealmDebug(),G=D.G,PH=RealmSim().PH,W=t=>new Promise(r=>setTimeout(r,t)),o=[];const k=document.querySelector('#intro .iskip');if(k)k.click();for(let i=0;i<8;i++){D.perform({a:'next',as:1});D.api.render();RealmMusic.sync();o.push(PH[G.ph]+(G.ms||'')+'='+RealmMusic.st.mu.sit.phase);await W(60)}return o});
 ok(f.some(x=>/^Moveprep=plan$/.test(x))&&f.some(x=>/^Movemove=go$/.test(x)),'phases: '+f.join(' '));
 ok(await loud(p),'still heard');
 /* a turn call dips the music */
 const v=await p.evaluate(async()=>{const W=t=>new Promise(r=>setTimeout(r,t)),g=()=>RealmMusic.st.out.gain.value;await W(1800);const a=g();RealmSound.ui('turn');await W(500);const b=g();await W(2600);return[a,b,g()]});ok(v[1]<v[0]*.6&&v[2]>v[0]*.85,'dips for the turn call and comes back '+v.map(x=>x.toFixed(4)));
 /* battle */
 await p.evaluate(()=>{const D=RealmDebug(),G=D.G,C=D.cells,PH=RealmSim().PH;for(let i=0;i<9&&PH[G.ph]!=='Move';i++)D.perform({a:'next',as:1});const cap=C.findIndex(c=>c.cap===1),at=C[cap].nb.find(i=>!C[i].sea&&!C[i].dungeon);for(let i=0;i<60;i++)G.units.push({id:G.nid++,def:'fighter',owner:i%2?1:2,at,hp:1,left:0,moved:true});for(let i=0;i<9&&!(G.battles||[]).some(b=>b.round);i++)D.perform({a:'next',as:1});D.api.render()});
 ok(await wait(p,()=>RealmMusic.st.mu.sit.battle===2,null,12000),'60 units: the big battle music');ok(await loud(p),'heard');const t=await p.evaluate(()=>RealmMusic.st.out.gain.value);
 /* the page is hidden */
 const h=await p.evaluate(async()=>{const W=t=>new Promise(r=>setTimeout(r,t)),set=v=>{Object.defineProperty(document,'hidden',{value:v,configurable:true});document.dispatchEvent(new Event('visibilitychange'))},m=RealmMusic.st.mu;const id=()=>m.last&&m.last.s.id;await W(500);const a=id();set(true);await W(2500);const q=__pk(),on=RealmMusic.st.on;set(false);await W(400);const c=id();await W(3500);return{a,c,q,on,back:RealmMusic.st.on,pk:__pk()}});
 ok(!h.on&&h.q<.001&&h.back&&h.pk>.001&&h.a===h.c,'hidden: silent; back: the same song goes on '+JSON.stringify(h));
 s=await S(p);ok(!s.err&&!p.errs.length,'no errors '+(s.err||'')+p.errs.slice(0,3));ok(s.late<6,'bars on time, late '+s.late);await p.context().close()};
const end=async(b)=>{const p=await open(b,{fast:true});await p.mouse.click(5,400);await p.evaluate(()=>{document.querySelector('#m-local').click();const L=RealmDebug().NET.lobby;L.set.bosses=L.set.bigboss=false;for(let k=1;k<=8;k++){L.cfg[k].off=k>2;if(k<3)L.cfg[k].rd=true}document.querySelector('#l-start').click()});await p.waitForTimeout(900);
 ok((await S(p)).stage==='game','straight into a game');await p.evaluate(()=>{const k=document.querySelector('#intro .iskip');if(k)k.click();const D=RealmDebug();for(let i=0;i<9&&RealmSim().PH[D.G.ph]!=='Recruit';i++)D.perform({a:'next',as:1});D.api.render()});await p.waitForTimeout(1500);
 await p.evaluate(()=>{const D=RealmDebug();D.G.win.over={w:1,why:'test',kind:'cap'};D.api.render()});
 ok(await wait(p,()=>RealmMusic.st.mu.mood==='win',null,9000),'the victory ending');ok(await loud(p),'heard');ok(await wait(p,()=>RealmMusic.st.mu.mood==='menu',null,30000),'then the menu song');await p.waitForTimeout(600);const s=await S(p);ok(s.stage==='menu'&&!s.err&&!p.errs.length,'and it stays, no errors '+s.stage+p.errs.slice(0,3));await p.context().close()};
const set=async(b)=>{let p=await open(b,{fast:true,quiet:true});await p.mouse.click(5,400);await p.waitForTimeout(300);ok(!(await S(p)).on,'other tests stay silent');await p.context().close();
 p=await open(b,{fast:true});await p.mouse.click(5,400);await p.evaluate(()=>RealmSettings.open());ok(await wait(p,()=>RealmMusic.st.on),'on for PC');ok(await p.isChecked('#set-mus')&&await p.inputValue('#set-musv')==='50'&&await p.isChecked('#set-musdk'),'default settings: on, 50%, deck part on');await loud(p);
 if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/set.png'});
 await p.evaluate(()=>{const e=document.getElementById('set-musv');e.value=0;e.dispatchEvent(new Event('input'))});await p.waitForTimeout(1500);let s=await S(p);ok(s.pk<.0006&&s.vol<.001,'volume 0 is silent '+s.pk);
 await p.evaluate(()=>{const e=document.getElementById('set-musv');e.value=100;e.dispatchEvent(new Event('input'))});ok(await loud(p),'louder');
 await p.uncheck('#set-on');await p.waitForTimeout(1200);ok(await loud(p)&&(await S(p)).on,'sound effects off: the music goes on');
 await p.uncheck('#set-mus');await p.waitForTimeout(3300);s=await S(p);ok(!s.on&&s.pk<.0006&&!s.notes,'music off: silent, and its notes are gone '+s.pk);
 await p.mouse.click(5,400);await p.waitForTimeout(200);ok(!(await S(p)).on,'a click does not start it again');
 ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('realm-settings')).mus==='off'),'remembered');await p.reload();await p.waitForTimeout(400);await p.mouse.click(5,400);await p.waitForTimeout(300);ok(!(await S(p)).on&&!await p.evaluate(()=>!!RealmMusic.st.kit),'after a reload it stays off and none of it runs');
 await p.mouse.click(5,400);await p.evaluate(()=>RealmSettings.open());for(let i=0;i<9;i++)await p.click('#set-mus');ok((await S(p)).on&&await loud(p),'quick switching ends up on');ok(!p.errs.length,'no errors '+p.errs.slice(0,3));await p.context().close()};
const phone=async(b)=>{const p=await open(b,{fast:true,ctx:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}});await p.touchscreen.tap(5,5);await p.waitForTimeout(400);ok(!(await S(p)).on&&!await p.evaluate(()=>!!RealmMusic.st.kit),'off on a phone');
 await p.evaluate(()=>RealmSettings.open());await p.waitForTimeout(300);ok(!await p.isChecked('#set-mus'),'and shown as off');if(process.env.SHOTS){await p.evaluate(()=>document.getElementById('set-mus').scrollIntoView());await p.screenshot({path:process.env.SHOTS+'/setphone.png'})}await p.tap('#set-mus');ok(await wait(p,()=>RealmMusic.st.on)&&await loud(p),'plays once turned on');ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'nothing sticks out');ok(!p.errs.length,'no errors '+p.errs.slice(0,3));await p.context().close()};
(async()=>{const b=await chromium.launch(Object.assign({args:['--autoplay-policy=user-gesture-required']},process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{}));const T={game,end,set,phone},w=process.argv[2];try{await Promise.all(Object.keys(T).filter(k=>!w||w===k).map(k=>T[k](b)))}catch(e){bad++;console.log('FAIL',e.stack)}await b.close();console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0)})();
