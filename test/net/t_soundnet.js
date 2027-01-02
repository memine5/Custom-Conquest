// High quality sounds online: your card in full, the other side only its hit and softer; a secret card is silent for them
const {setup,toPh}=require('./harness');
(async()=>{let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};
process.env.SCENE=process.env.ENH=process.env.DECKLOOK='1';
const S=await setup({nostart:true});const {H,Gp,b,errs}=S;
await H.evaluate(()=>{const L=RealmDebug().NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>2;Object.assign(L.set,{bosses:false,bigboss:false,intro:false,fog:false});L.cfg[1].dk='spark';L.cfg[2].dk='stone';RealmDebug().perform({a:'newmap'})});await H.waitForTimeout(700);
for(const p of [H,Gp])await p.evaluate(()=>document.querySelectorAll('#lobby .rdy').forEach(x=>{if(!x.disabled&&!x.hidden)x.click()}));await H.waitForTimeout(300);await H.evaluate(()=>document.getElementById('l-start').click());await H.waitForTimeout(1500);
for(const p of [H,Gp])await p.evaluate(()=>{const k=document.querySelector('#intro .iskip');k&&k.click()});await toPh(S,'Move');
for(const p of [H,Gp])await p.evaluate(()=>{RealmSettings.st.gest=true;RealmSettings.st.cscn=true;window.__NOSCENE=false;RealmSound.setOn(true)});
const T=await H.evaluate(()=>{const C=RealmDebug().cells,cap=C.findIndex(c=>c.cap===1);return C[cap].nb.find(n=>!C[n].sea&&!C[n].dungeon)});
for(const p of [H,Gp])await p.evaluate(n=>{const q=RealmDebug().cells[n].p;RealmPerfCam.set([q[0]-200,q[1]-125,400,250]);RealmPerfCam.commit()},T);await H.waitForTimeout(300);
const play=(id,pk)=>H.evaluate(([id,p])=>{const D=RealmDebug(),G=D.G,c=RealmSim().cardById(id),PH=RealmSim().PH,o=G.ph;G.cards.hand[1]=[id];if(c.phase!=='Any'&&c.phase!=='Combat')G.ph=PH.indexOf(c.phase);const r=D.perform({a:'playfx',as:1,i:0,src:'hand',p});G.ph=o;RealmCardScenes.push();return r},[id,pk]);
const logs=async ms=>{await H.waitForTimeout(ms);return Promise.all([H,Gp].map(p=>p.evaluate(()=>{const L=RealmHQ.st.log.slice();RealmHQ.st.log.length=0;return L.filter(x=>/spark-|stone-/.test(x))})))};
await logs(0);let r=await play('spark-ignite',{sp_any:T,sp_ld:T,sp_ig:T}),z=await logs(2600);
console.log(r||'',JSON.stringify(z));
if(r){r=await play('spark-fireball',{sp_any:T});z=await logs(2600);console.log(r||'',JSON.stringify(z))}
ok(!r&&z[0].length===1&&/\|@/.test(z[0][0].replace('old ','|@'))&&!/hit/.test(z[0][0]),'the player hears all of it '+z[0]);ok(z[1].length===1&&/\|hit(@|$)/.test(z[1][0])&&(/x0\.6$/.test(z[1][0])||/^old/.test(z[1][0])),'the other side only the hit, softer '+z[1]);
r=await play('stone-unyielding',{});z=await logs(2200);ok(!z[1].length,'a secret card is silent for the other side '+r+' '+JSON.stringify(z));
for(const p of [H,Gp])ok(await p.evaluate(()=>!RealmHQ.st.err),'no trouble while mixing '+await p.evaluate(()=>String(RealmHQ.st.err)));
const E=errs.filter(e=>!/ERR_FAILED/.test(e));ok(!E.length,'no page errors '+E.slice(0,3));await b.close();console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e);process.exit(1)});
