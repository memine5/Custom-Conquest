// Online: the Move Plan step, plans are private to their owner, lock in -> Go -> Combat.
const {setup,nextPh,toPh}=require('./harness');(async()=>{const S=await setup();const {H,Gp}=S;let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
await toPh(S,'Recruit');
await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G;const mc=window.RealmCards.get().cards.find(c=>c.phase==='Move');G.cards.hand[1]=[mc.id];G.msT=0;D.api.render()});
for(let i=0;i<4;i++){const p=await H.evaluate(()=>window.RealmSim().PH[window.RealmDebug().G.ph]);if(p==='Move')break;await nextPh(S,1)}
const ph=await H.evaluate(()=>({ms:window.RealmDebug().G.ms,p:window.RealmSim().PH[window.RealmDebug().G.ph]}));
ok(ph.p==='Move'&&ph.ms==='prep','Move starts in the Plan step: '+JSON.stringify(ph));
ok(/Plan/.test(await H.evaluate(()=>document.querySelector('#phases .ph.on').textContent)),'host sees Move · Plan');
// host plans a move of its own units
const plan=await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G,cells=D.cells;const u=G.units.find(u=>u.owner===1&&u.def==='fighter');
 const to=cells[u.at].nb.find(n=>!cells[n].sea&&!cells[n].dungeon);const ids={};G.units.filter(x=>x.at===u.at&&x.owner===1&&x.def==='fighter').forEach(x=>ids[x.id]=true);
 const e=D.perform({a:'move',ids,to});return{e,at:u.at,to,still:G.units.find(x=>x.id===u.id).at,plans:G.plans.length}});
ok(!plan.e&&plan.still===plan.at&&plan.plans===1,'a planned move does not move the units: '+JSON.stringify(plan));
await H.waitForTimeout(500);
ok(await H.evaluate(()=>document.querySelectorAll('#map .plancopy').length)>=1,'host sees the transparent copy');
ok(await Gp.evaluate(()=>document.querySelectorAll('#map .plancopy').length)===0,'the guest sees none of the host\'s plans');
ok(await Gp.evaluate(()=>(window.RealmDebug().G.plans||[]).length)===0,'and never even receives them');
// plans run by themselves when Go starts; switched off, the plan stays on the map and nothing moves
await H.evaluate(()=>document.getElementById('planrun').click());await H.waitForTimeout(300);
ok(/off/.test(await H.evaluate(()=>document.getElementById('planrun').textContent)),'Run plans at Go can be switched off');
await nextPh(S,1);
ok(await H.evaluate(()=>window.RealmDebug().G.ms==='move'),'both lock in -> the Go step');
ok(await H.evaluate(()=>document.querySelectorAll('#map .plancopy').length)>=1,'with plans switched off the plan stays visible in Go');
ok(await H.evaluate(a=>window.RealmDebug().G.units.some(u=>u.owner===1&&u.def==='fighter'&&u.at===a),plan.at),'and the units have not moved');
await S.b.close();process.exit(fails?1:0)})()
