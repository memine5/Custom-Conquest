// Request JA online: a guest gets the region glow, coins and capital warning for its own kingdom only.
const {setup,toPh}=require('./harness');let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const S=await setup();const {H,Gp}=S;const wait=(p,f,a,ms)=>p.waitForFunction(f,a,{timeout:ms||8000}).then(()=>true).catch(()=>false);
await toPh(S,'Recruit');await Gp.waitForTimeout(600);
const g0=await Gp.evaluate(()=>[RealmDebug().NET.seat,RealmRegion.st.log.length,RealmCoins.st.runs]);const h0=await H.evaluate(()=>RealmRegion.st.log.length);const seat=g0[0];
await H.evaluate(k=>{const D=RealmDebug(),C=D.cells,R=RealmRegion;R.of(0);const by={};C.forEach((c,i)=>{const r=R.of(i);if(r>=0)(by[r]=by[r]||[]).push(i)});const q=Object.values(by).find(q=>q.length>2&&q.every(i=>!C[i].cap&&!C[i].sea&&!C[i].dungeon&&!C[i].owner));q.forEach(i=>{C[i].owner=k});D.perform({a:'allycancel',to:3})},seat);
ok(await wait(Gp,n=>RealmRegion.st.log.length===n+1,g0[1]),'the guest sees its region completed');ok(await H.evaluate(n=>RealmRegion.st.log.length===n,h0),'the host does not');
for(const p of [H,Gp])await p.evaluate(()=>document.getElementById('nextph').click());
ok(await wait(Gp,n=>RealmCoins.st.runs===n+1,g0[2]),'coins fly for the guest');await Gp.waitForTimeout(2500);
ok(await Gp.evaluate(k=>{const D=RealmDebug(),c=[...document.querySelectorAll('#hud .chip2')][D.G?[...Array(9).keys()].filter(i=>i&&D.G.gold[i]!==undefined&&!D.NET.off).indexOf(k):0];return c&&parseInt(c.childNodes[1].data)===D.G.gold[k]},seat),'and end at the real number');
await H.evaluate(k=>{const D=RealmDebug(),G=D.G,C=D.cells,cap=C.findIndex(c=>c.cap===k),n=C[cap].nb.find(i=>!C[i].sea&&!C[i].dungeon);C[cap].owner=k;for(let i=0;i<25;i++)G.units.push({id:G.nid++,def:'dragon',owner:1,at:n,hp:3,left:3});D.perform({a:'allycancel',to:3})},seat);
ok(await wait(Gp,()=>!!document.getElementById('caplayer')),'the guest is warned');ok(!await H.evaluate(()=>!!document.getElementById('caplayer')),'the host is not');
ok(await Gp.evaluate(k=>{const p=RealmIncome.parts(k);return p.open&&!RealmIncome.parts(1).open&&p.parts.reduce((a,x)=>a+x.v,0)===p.total},seat),'the guest reads its own income, and only the public part of the host’s');
const er=S.errs.filter(e=>!/ERR_FAILED/.test(e));ok(!er.length,'no page errors '+er.slice(0,3));
console.log(bad?bad+' FAIL':'ALL PASS');await S.b.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
