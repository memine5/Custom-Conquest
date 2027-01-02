// High quality sounds: everything mixes inside the game, cards, draw and discard play them at the right time, of others only the hit, today's sound when the switch is off or a sound is not ready
// PHONE=1 = as a phone slowed down 4 times. Prints how long mixing takes and how long the page stands still for it
const {openGame}=require('./solo'),pw=require('playwright');
(async()=>{let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)},PHONE=process.env.PHONE;
const b=await pw.chromium.launch(Object.assign({args:['--autoplay-policy=no-user-gesture-required']},process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{}));
const p=await openGame(b,Object.assign({deck:'spark',deck2:'stone'},PHONE?{w:844,h:390,ctx:{isMobile:true,hasTouch:true}}:{}));
if(PHONE){const c=await p.context().newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:4})}
await p.evaluate(()=>{const s=RealmSettings.st;s.cscn=s.ddeal=s.dcard=s.dscr=s.enh=true;s.gest=true;window.__NODECK=window.__NOSCENE=window.__NOHQ=false;RealmSound.setOn(true);s.on=true});
ok(await p.evaluate(()=>RealmHQ.can()),'the player can work');
// the hand is made ready by itself
await p.waitForFunction(()=>Object.keys(RealmHQ.st.b).some(k=>/draw/.test(k))&&!RealmHQ.st.q.length&&!RealmHQ.st.job,null,{timeout:40000}).catch(()=>{});
let z=await p.evaluate(()=>{const Q=RealmHQ.st,L=RealmHQ.hands();return{have:Object.keys(Q.b).length,want:L.length,miss:L.filter(x=>!Q.b[x[0]+'/'+x[1]+(x[2]||'')+'|'+x[3]]).length,mem:Q.mem,cap:RealmHQ.cap(),ms:Q.ms,err:Q.err&&Q.err.stack,ch:Object.keys(Q.b).some(k=>!/^units/.test(k))&&Q.b[Object.keys(Q.b).filter(k=>!/^units/.test(k))[0]].buf.numberOfChannels}});
ok(z.want>4&&!z.err&&(z.miss===0||z.mem>z.cap*.6),'the hand is ready before it is played '+JSON.stringify(z));ok(z.mem<=z.cap,'within the limit');ok(z.ch===(PHONE?1:2),'channels '+z.ch);
// every sound
if(!PHONE){const r=await p.evaluate(async()=>{const K=RealmHQ.kit(),D=K.SDECK,bad=[],block=[];let n=0;const all=Object.keys(D).flatMap(d=>[...Object.keys(D[d].cards),'draw','disc','pick'].filter(k=>D[d].cards[k]||D[d][k]).flatMap(k=>[0,1,2,3].filter(v=>!v||(D[d].cards[k]||D[d][k])['v'+v]).map(v=>[d,k,v])));
const gain=all.filter(x=>!K.SDGAIN[x[0]+'/'+x[1]+(x[2]||'')]).map(x=>x.join());
// another 17th every day
for(let i=new Date().getDate()%17;i<all.length;i+=17){const x=all[i];const t0=performance.now();await new Promise(r=>RealmHQ.ask(x[0],x[1],x[2],'',1,o=>{if(!o)bad.push(x.join());r()}));const b=RealmHQ.st.b[x[0]+'/'+x[1]+(x[2]||'')+'|'];if(b){let m=0;for(const v of b.buf.getChannelData(0))m=Math.max(m,Math.abs(v));if(!(m>.01)||!(m*b.g<2.2))bad.push(x.join()+' peak '+m*b.g)}n++}
return{n,all:all.length,bad,gain,mem:RealmHQ.st.mem,cap:RealmHQ.cap()}});ok(!r.bad.length&&!r.gain.length,'some of all '+r.all+' sounds mixes, '+r.n+' tried '+r.bad.slice(0,6)+' without loudness '+r.gain.slice(0,5));ok(r.mem<=r.cap,'the old ones make room')}
// the page does not stand still
const s=await p.evaluate(async()=>{const L=[];let l=performance.now(),on=1;const f=()=>{const n=performance.now();L.push(n-l);l=n;if(on)requestAnimationFrame(f)};requestAnimationFrame(f);for(const c of ['spark-wall-of-fire','spark-napalm','spark-firestorm'])await new Promise(r=>RealmHQ.ask('spark',c,0,'',1,r));on=0;return{max:Math.max(...L.slice(1)),ms:RealmHQ.st.ms}});ok(s.max<(PHONE?400:120),'longest stop while mixing '+Math.round(s.max)+' ms, one sound takes '+Math.round(s.ms)+' ms');
// a card of your own, and one of the other side
const P=await p.evaluate(()=>{const D=RealmDebug(),C=D.cells,cap=C.findIndex(c=>c.cap===1);return{cap,T:C[cap].nb.find(n=>!C[n].sea&&!C[n].dungeon)}});
await p.evaluate(P=>{const q=RealmDebug().cells[P.T].p;RealmPerfCam.set([q[0]-200,q[1]-125,400,250]);RealmPerfCam.commit()},P);await p.waitForTimeout(400);
const play=(cid,k,v)=>p.evaluate(async([cid,k,P])=>{RealmHQ.st.log.length=0;RealmHQ.st.last={};RealmCardScenes.play({t:'s'+Math.random(),cid,k,at:[P.T],aff:[],q:{},x:{}});await new Promise(r=>setTimeout(r,300));const W=RealmCardScenes.st.run[0];return{log:RealmHQ.st.log.slice(),hit:W&&W.S[0].hit,Chit:W&&W.C.hit,run:!!W,snd:!!(W&&W.snd),err:String(RealmHQ.st.err||'')+String(RealmCardScenes.st.err&&RealmCardScenes.st.err.stack||'')}},[cid,k,P]);
await p.evaluate(()=>new Promise(r=>RealmHQ.ask('spark','spark-ignite',0,'',1,r)));
z=await play('spark-ignite',1);ok(z.run&&z.snd&&/^spark\/spark-ignite\|@-?\d+$/.test(z.log[0])&&Math.abs(+z.log[0].split('@')[1])<40,'your card: in full, together with the picture '+JSON.stringify(z));
await p.waitForFunction(()=>!RealmCardScenes.st.run.length,null,{timeout:9000});
// nothing ready: made in time or today's sound
await p.evaluate(()=>{const Q=RealmHQ.st;Object.keys(Q.b).forEach(k=>{Q.mem-=Q.b[k].size;delete Q.b[k]})});
z=await play('spark-ignite',1);await p.waitForTimeout(900);z.log=await p.evaluate(()=>RealmHQ.st.log);ok(z.run&&z.log.length===1&&(/^old /.test(z.log[0])||/\|@/.test(z.log[0])),'not ready: exactly one of the two sounds plays '+z.log);
// switch off
await p.waitForFunction(()=>!RealmCardScenes.st.run.length,null,{timeout:9000});
// draw and discard
z=await p.evaluate(async()=>{const G=RealmDebug().G;for(const x of ['draw','disc'])await new Promise(r=>RealmHQ.ask('spark',x,0,'',1,r));RealmHQ.st.log.length=0;RealmHQ.st.last={};G.cards.hand[1].push('spark-ignite','spark-ignite');RealmCardScenes.push();await new Promise(r=>setTimeout(r,2600));const a=RealmHQ.st.log.slice();G.cards.hand[1].pop();return{a,err:String(RealmHQ.st.err||'')}});ok(z.a.filter(x=>/^spark\/draw\|@/.test(x)).length===1,'drawing two cards: one sound with the scene '+z.a+z.err);
z=await p.evaluate(async()=>{RealmHQ.st.log.length=0;RealmHQ.st.last={};const D=RealmDebug(),G=D.G;const c=document.querySelector('#handbar .hcard');const sn=window.dcSnap(c);window.dcPlay(sn);await new Promise(r=>setTimeout(r,200));return RealmHQ.st.log.slice()});ok(z.length===1&&/\/disc/.test(z[0]),'discarding '+z);
z=await p.evaluate(async()=>{RealmHQ.st.log.length=0;const r=RealmHQ.pick('stone');await new Promise(r=>setTimeout(r,1200));return[r,RealmHQ.st.log.slice()]});ok(z[0]&&z[1].length===1,'a deck that is picked '+z);
// switches off = today's
z=await p.evaluate(()=>{const s=RealmSettings.st;s.ddeal=s.dscr=false;const a=[RealmHQ.pick('stone')];s.ddeal=s.dscr=true;window.__NOHQ=1;a.push(RealmHQ.pick('stone'),RealmHQ.deal('spark','draw',0));window.__NOHQ=0;s.kinds.deck=false;a.push(RealmHQ.deal('spark','draw',0));s.kinds.deck=true;return a});ok(z.every(x=>!x),'switched off: today\'s sound '+z);
ok(!p.errs.length,'no page errors '+p.errs.slice(0,3));await b.close();console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e);process.exit(1)});
