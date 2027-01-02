// Request KX online: a fight of the host against neutral units: the host hears it in full, the guest who only watches just the hits, softer; units the host buys or moves the same; units under fog are silent
const {setup,toPh}=require('./harness');
(async()=>{let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};process.env.SCENE=process.env.ENH=process.env.DECKLOOK='1';
const S=await setup();const {H,Gp,b,errs}=S;
for(const p of [H,Gp])await p.evaluate(()=>{const s=RealmSettings.st;s.gest=true;s.enh=s.dscr=true;window.__NOHQ=window.__NODECK=window.__NOENH=false;RealmSound.setOn(true)});await toPh(S,'Move');
const at=await H.evaluate(()=>{const D=RealmDebug(),G=D.G,C=D.cells;G.fogOn=false;G.hideUnits=false;const a=C.findIndex(c=>!c.sea&&!c.dungeon&&!c.cap);
 for(const [d,o,n] of [['foot',1,3],['hydra',1,1],['wizard',1,2],['monster',9,2],['foot',9,4]])for(let i=0;i<n;i++)G.units.push({id:G.nid++,def:d,owner:o,at:a,hp:1,left:0});D.perform({a:'give',zone:0,owner:C[0].owner});return a});
const t0=Date.now();while(Date.now()-t0<32000){const q=await Promise.all([H,Gp].map(p=>p.evaluate(()=>RealmHQ.st.q.length+Object.keys(RealmHQ.st.b).length*1000)));if(q.every(x=>x>5000&&x%1000===0))break;await H.waitForTimeout(500)}
for(const p of [H,Gp])await p.evaluate(()=>{window.__l=[];const Q=RealmHQ.st;Q.log.push=function(x){__l.push(x);return Array.prototype.push.call(this,x)}});
for(let i=0;i<12;i++){if(await H.evaluate(()=>!!document.getElementById('arena')))break;await toPh(S,'Combat').catch(()=>{});for(const p of [H,Gp])await p.evaluate(()=>{const n=document.getElementById('nextph');if(n&&!document.getElementById('arena')&&!/wait/i.test(n.textContent))n.click()});await H.waitForTimeout(800)}
const t1=Date.now();let q=0;while(Date.now()-t1<40000&&q<6){for(const p of [H,Gp])await p.evaluate(()=>{const o=document.querySelector('.arpkopt');if(o)o.dispatchEvent(new MouseEvent('click',{bubbles:true}));const g=document.querySelector('.ftgo');if(g&&g.offsetParent)g.click()});q=await H.evaluate(()=>document.getElementById('arena')?0:1)?q+1:0;await H.waitForTimeout(300)}
const R=await Promise.all([H,Gp].map(p=>p.evaluate(()=>__l.slice())));console.log('host',R[0].join(' '),'\nguest',R[1].join(' '));
const A=L=>L.filter(x=>/-(atk|last)\|/.test(x));
ok(A(R[0]).some(x=>/pre/.test(x))&&A(R[0]).some(x=>/hit/.test(x)),'the host hears the fight in full');ok(A(R[1]).length>0&&A(R[1]).every(x=>/\|hit@-?\d+x0\.6/.test(x)),'who only watches hears just the hits, softer');
ok(!R[1].some(x=>/-def/.test(x)),'and no blocks');
// fog: what the guest doesn't see is silent
for(const p of [H,Gp])await p.evaluate(()=>{__l.length=0});
await H.evaluate(()=>{const D=RealmDebug(),G=D.G,C=D.cells;G.fogOn=true;G.hideUnits=true;const cap=C.findIndex(c=>c.cap===1);G.fx.rcq=(G.fx.rcq||[]).concat([{id:9e5,at:cap,def:'foot',o:1}]);D.perform({a:'give',zone:0,owner:C[0].owner})});await H.waitForTimeout(2500);
const F=await Gp.evaluate(()=>__l.slice());ok(!F.some(x=>/-come|-mv|-atk/.test(x)),'under fog: silent '+F);
for(const p of [H,Gp])ok(await p.evaluate(()=>!RealmHQ.st.err&&!RealmSoundWorld.st.err),'no trouble '+await p.evaluate(()=>String(RealmSoundWorld.st.err||RealmHQ.st.err)));
const E=errs.filter(e=>!/ERR_FAILED|Failed to load/.test(e));ok(!E.length,'no page errors '+E.slice(0,3));await b.close();console.log(bad?bad+' FAILED':'PASS');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e);process.exit(1)});
