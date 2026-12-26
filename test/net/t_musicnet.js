// Background music online: each player hears their own (lobby share, countdown on both screens, own deck, own mood), going out, watching.
const {setup,nextPh}=require('./harness');(async()=>{let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}else console.log('ok',m)};
const S=await setup({nostart:true});const {H,Gp,errs}=S,both=[H,Gp],wait=(p,f,a,ms)=>p.waitForFunction(f,a,{timeout:ms||6000}).then(()=>true).catch(()=>false);
const st=p=>p.evaluate(()=>{const M=RealmMusic.st,m=M.mu;return{on:M.on,stage:m&&m.stage,mood:m&&m.mood,sit:m&&{...m.sit},log:M.log.join(),late:m&&m.late||0,err:M.err}});
for(const p of both){await p.evaluate(()=>{window.__LOBFAST=false;window.__MUS=true});await p.mouse.click(3,500)}
await H.evaluate(()=>{for(let k=3;k<=8;k++){const c=document.querySelector('#l-seats .sc:nth-child('+k+') input[type=checkbox]');if(c&&!c.checked)c.click()}const L=RealmDebug().NET.lobby;L.cfg[1].dk='stone';L.cfg[2].dk='pact';L.set.bosses=L.set.bigboss=false});await H.waitForTimeout(500);
await Gp.click('#l-start');await H.waitForTimeout(900);let a=await st(H),b=await st(Gp);
ok(a.on&&b.on&&a.stage==='lobby'&&b.stage==='lobby','both hear the lobby song '+a.stage+b.stage);ok(a.sit.ready===.5&&b.sit.ready===.5,'half of the players locked in, on both screens');ok(a.sit.deck==='stone'&&b.sit.deck==='pact','each their own deck '+a.sit.deck+' '+b.sit.deck);
await H.click('#l-start');ok(await wait(H,()=>RealmMusic.st.mu.stage==='countdown')&&await wait(Gp,()=>RealmMusic.st.mu.stage==='countdown'),'countdown on both');
await Gp.click('#l-start');ok(await wait(H,()=>RealmMusic.st.mu.stage==='lobby',null,2500)&&await wait(Gp,()=>RealmMusic.st.mu.stage==='lobby',null,2500),'cancelled on both');
await Gp.click('#l-start');await wait(Gp,()=>RealmMusic.st.log.includes('begin'),null,9000);await H.waitForTimeout(700);a=await st(H);b=await st(Gp);
ok(a.stage==='game'&&b.stage==='game'&&/begin/.test(a.log)&&/begin/.test(b.log)&&(b.log.match(/cancel/g)||[]).length===1,'the game opens on a hit for both '+a.log+' | '+b.log);
for(const p of both)await p.evaluate(()=>{window.__LOBFAST=true;const k=document.querySelector('#intro .iskip');if(k)k.click()});
/* the host is far ahead with an army in the guest's homeland */
await H.evaluate(()=>{const D=RealmDebug(),G=D.G,C=D.cells;G.turn=4;G.fogOn=false;G.hideUnits=false;const cap=C.findIndex(c=>c.cap===2),at=C[cap].nb.find(i=>!C[i].sea&&!C[i].dungeon);for(let i=0;i<60;i++)G.units.push({id:G.nid++,def:'fighter',owner:1,at,hp:1,left:0})});
await nextPh(S,1);ok(await wait(H,()=>RealmMusic.st.mu.sit.win>0&&!RealmMusic.st.mu.sit.danger),'the host is victorious '+JSON.stringify((await st(H)).sit));ok(await wait(Gp,()=>RealmMusic.st.mu.sit.danger>=.5),'the guest is desperate '+JSON.stringify((await st(Gp)).sit));
ok(await wait(Gp,()=>RealmMusic.st.mu.mood==='danger',null,45000),'danger breaks into the guest’s song');
/* a third kingdom keeps the game going when the guest leaves? With two players it ends: the guest hears defeat, the host victory */
await Gp.evaluate(()=>RealmDebug().perform({a:'concede'}));
ok(await wait(H,()=>/win/.test(RealmMusic.st.log.join()),null,20000),'the host hears the victory ending '+(await st(H)).log);ok(await wait(Gp,()=>/lose/.test(RealmMusic.st.log.join())&&!/win/.test(RealmMusic.st.log.join()),null,12000),'the guest the defeat ending '+(await st(Gp)).log);
const re=errs.filter(e=>!/Failed to load resource/.test(e));ok(!re.length,'no page errors '+re.slice(0,3).join(';'));a=await st(H);b=await st(Gp);ok(!a.err&&!b.err,'no music errors '+(a.err||'')+(b.err||''));
await S.b.close();console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0)})();
