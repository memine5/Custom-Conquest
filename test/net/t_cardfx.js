// New card effects online: host and guest see the same scene, secrets stay with their owner, a trap when it springs, a card in the battle window, the limit, the small window, coming back, the switch
const {setup,toPh}=require('./harness');
(async()=>{let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};
process.env.SCENE=process.env.ENH=process.env.DECKLOOK='1';
const S=await setup({nostart:true});const {H,Gp,b,errs}=S,both=[['host',H],['guest',Gp]];
await H.evaluate(()=>{const L=RealmDebug().NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>2;Object.assign(L.set,{bosses:false,bigboss:false,intro:false,fog:false});L.cfg[1].dk='spark';L.cfg[2].dk='stone';RealmDebug().perform({a:'newmap'})});await H.waitForTimeout(400);
for(const p of [H,Gp])await p.evaluate(()=>document.querySelectorAll('#lobby .rdy').forEach(x=>{if(!x.disabled&&!x.hidden)x.click()}));await H.waitForTimeout(300);await H.evaluate(()=>document.getElementById('l-start').click());await H.waitForTimeout(1300);
for(const p of [H,Gp])await p.evaluate(()=>{const k=document.querySelector('#intro .iskip');k&&k.click()});await toPh(S,'Move');
// an enemy group next to the homeland of the host
const P=await H.evaluate(()=>{const D=RealmDebug(),G=D.G,C=D.cells,cap=C.findIndex(c=>c.cap===1),isl=n=>!C[n].sea&&!C[n].dungeon,near=C[cap].nb.filter(isl),Q=near[0],T=C[Q].nb.find(n=>isl(n)&&n!==cap&&!near.includes(n))||near[1];G.units=G.units.filter(u=>u.def==='castle');const put=(o,at,d,n)=>{for(let i=0;i<n;i++)G.units.push({id:G.nid++,def:d,owner:o,at,hp:1,left:2})};put(1,Q,'foot',9);put(1,Q,'wizard',2);put(2,T,'foot',9);put(2,T,'wizard',2);C[Q].owner=1;C[T].owner=2;G.gold[1]=G.gold[2]=300;return window.P={cap,Q,T,free:near.find(n=>n!==Q&&n!==T)}});
await H.evaluate(()=>RealmCardScenes.push());await H.waitForTimeout(500);
const st=p=>p.evaluate(()=>({log:RealmCardScenes.st.log.slice(),run:RealmCardScenes.st.run.length,flash:RealmCardScenes.st.flash,err:String(RealmCardScenes.st.err&&RealmCardScenes.st.err.stack||''),cam:!!document.querySelector('.dcbox'),left:Object.keys(RealmDebug().G.fx||{}).length}));
const look=(p,n)=>p.evaluate(n=>{const q=RealmDebug().cells[n].p;RealmPerfCam.set([q[0]-200,q[1]-125,400,250]);RealmPerfCam.commit()},n);
const play=(id,p,k)=>H.evaluate(([id,p,k])=>{const D=RealmDebug(),G=D.G,PH=RealmSim().PH,c=RealmSim().cardById(id),o=G.ph;G.cards.hand[k]=[id];if(c.phase!=='Any'&&c.phase!=='Combat')G.ph=PH.indexOf(c.phase);const r=D.perform({a:'playfx',as:k,i:0,p});G.ph=o;return r},[id,p,k||1]);
const push=()=>H.evaluate(()=>RealmCardScenes.push()),idle=async()=>{for(const [,p] of both)await p.waitForFunction(()=>!RealmCardScenes.st.run.length&&!document.querySelector('.dcbox'),null,{timeout:9000}).catch(()=>{})};
for(const [,p] of both)await look(p,P.T);await H.waitForTimeout(300);
const live=async p=>{for(let i=0;i<40;i++){const z=await st(p);if(z.run&&z.log.length)return z;await p.waitForTimeout(50)}return st(p)};
let r=await play('spark-fireball',{sp_any:P.T});await push();await H.waitForTimeout(250);let z=await Promise.all([live(H),live(Gp)]);ok(!r&&z.every(q=>q.run===1&&q.log.join()==='spark-fireball'),'Fireball: one scene on both screens '+r+JSON.stringify(z.map(q=>[q.run,q.log,q.err])));
await idle();z=await Promise.all([st(H),st(Gp)]);ok(z.every(q=>!q.run&&!q.err),'and is over '+z.map(q=>q.err));
const n=await Promise.all(both.map(([,p])=>p.evaluate(T=>[RealmDebug().G.units.filter(u=>u.at===T&&!u.dead).length,document.querySelectorAll('.fgact,.fgmv').length],P.T)));ok(n[0][0]===n[1][0]&&!n[0][1]&&!n[1][1],'the same units are left, all of them visible again '+JSON.stringify(n));
// a secret card and a hidden trap
const l0=(await st(Gp)).log.length;r=await play('spark-ember-trap',{tat:P.free});await push();await H.waitForTimeout(700);z=await Promise.all([st(H),st(Gp)]);ok(!r&&/ember-trap/.test(z[0].log.join())&&z[1].log.length===l0&&!z[1].run,'a hidden trap: only its owner sees the small moment '+r+JSON.stringify(z.map(q=>q.log)));
r=await play('stone-unyielding',{},1);await push();await H.waitForTimeout(700);z=await Promise.all([st(H),st(Gp)]);ok(z[1].log.length===l0&&!(await Gp.evaluate(()=>document.querySelector('[data-cs="stone-unyielding"]'))),'a secret card: nothing on the other screen '+r);await idle();
// the trap springs
await H.evaluate(P=>{const D=RealmDebug(),G=D.G,us=G.units.filter(u=>u.owner===2&&u.at===P.T).slice(0,2);us.forEach(u=>{u.at=P.free;u.moved=true;u.mv={s:++G.mvseq,r:[P.T,P.free]}});RealmCardScenes.trig(P.free,2,us);RealmCardScenes.push()},P);await H.waitForTimeout(900);z=await Promise.all([st(H),st(Gp)]);ok(z.every(q=>q.log[q.log.length-1]==='spark-ember-trap'),'it springs: both see the scene '+JSON.stringify(z.map(q=>[q.log,q.err])));
await idle();ok(await Gp.evaluate(()=>!!document.querySelector('.cssign')),'the chains stay on the group as a still picture');
// looking somewhere else: the small window
const far=await H.evaluate(()=>RealmDebug().cells.findIndex(c=>c.cap===2));await look(Gp,far);await Gp.waitForTimeout(250);await play('spark-fireball',{sp_any:P.T});await push();await H.waitForTimeout(450);z=await Promise.all([st(H),st(Gp)]);ok(z[1].cam&&!z[0].cam&&z[1].run===1,'the guest looks elsewhere and gets the small window, the host does not '+JSON.stringify(z.map(q=>[q.cam,q.run,q.err])));if(process.env.SHOTS)await Gp.screenshot({path:process.env.SHOTS+'/cardfx-cam.png'});
await idle();await look(Gp,P.T);
// more than three at once
await H.evaluate(P=>{const L=RealmDebug().NET;for(let i=0;i<5;i++)RealmCardScenes.play({t:'x'+i,cid:'spark-ignite',k:1,at:[P.Q],aff:[],q:{},x:{}})},P);z=[await st(H)];ok(z[0].run===3&&z[0].flash>=2,'never more than three at once, the others are short '+z[0].run+' '+z[0].flash);await idle();
// a card in the battle window
await H.evaluate(P=>{const D=RealmDebug(),G=D.G;G.units=G.units.filter(u=>u.def!=='wizard');G.units.filter(u=>u.owner===1&&u.at===P.Q).forEach(u=>{u.at=P.T;u.org=P.Q;u.orgT=G.turn});G.units.push(...Array.from({length:12},()=>({id:G.nid++,def:'foot',owner:2,at:P.T,hp:1,left:0})));RealmCardScenes.push()},P);
await toPh(S,'Combat');for(let i=0;i<14&&!(await H.evaluate(()=>document.body.classList.contains('inarena')&&!!document.querySelector('.ftgo')));i++){for(const p of [H,Gp])await p.evaluate(()=>{const x=document.getElementById('nextph');if(x&&!document.body.classList.contains('inarena')&&!/Waiting/.test(x.textContent))x.click()});await H.waitForTimeout(900)}
r=await play('spark-napalm',{sp_bat:P.T});await push();await H.waitForTimeout(700);z=await Promise.all([st(H),st(Gp)]);ok(!r&&z.every(q=>/^b:spark-napalm/.test(q.log[q.log.length-1])),'Napalm burns in the battle window on both screens '+r+JSON.stringify(z.map(q=>[q.log.slice(-2),q.err])));if(process.env.SHOTS)await Gp.screenshot({path:process.env.SHOTS+'/cardfx-battle.png'});
for(let i=0;i<40&&await H.evaluate(()=>document.body.classList.contains('inarena'));i++){for(const p of [H,Gp])await p.evaluate(()=>{const x=document.querySelector('.ftgo');x&&!x.disabled&&x.click()});await H.waitForTimeout(500)}
ok(!(await H.evaluate(()=>document.body.classList.contains('inarena'))),'the battle goes on to its end '+await H.evaluate(()=>[...document.querySelectorAll('#arena button')].map(b=>b.textContent).join('|')));
// coming back: nothing old plays again
await Gp.reload();await Gp.waitForTimeout(800);await Gp.evaluate(()=>{const c=document.getElementById('m-join');if(!RealmDebug().NET.role||RealmDebug().NET.role==='solo')c&&c.click()});await Gp.waitForTimeout(2500);z=[await st(Gp)];ok(!z[0].log.length&&!z[0].err,'after coming back nothing old plays again '+JSON.stringify(z[0]));
// off
await H.evaluate(()=>{RealmDebug().api.helpOpen('settings');document.getElementById('set-cscn').click()});ok(!(await H.evaluate(()=>RealmCardScenes.on())),'switched off for one player only');
{const E=errs.filter(e=>!/ERR_FAILED/.test(e));ok(!E.length,'no page errors '+E.slice(0,3))};await b.close();console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e);process.exit(1)});
