// Archmage on the online build: picker in the Draw phase for host and guest, pick reaches the host, school clears at the next Draw
const {setup,toPh,info,nextPh}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
await toPh(S,'Move');
await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G,C=D.cells;const free=C.map((c,i)=>i).filter(i=>!C[i].sea&&!C[i].dungeon&&!G.units.some(u=>u.at===i));
[1,2].forEach((o,j)=>G.units.push({id:G.nid++,def:'archmage',owner:o,at:free[j],hp:5,mhp:5,left:0}));D.perform({a:'allycancel',to:3})});
await H.waitForTimeout(600);
await H.evaluate(()=>{const D=window.RealmDebug();D.G.ph=6;D.perform({a:'next'})});await H.waitForTimeout(1500)
const bar=async p=>p.evaluate(()=>{const b=document.getElementById('pickbar');return b?b.textContent.slice(0,40)+'|'+b.className:'none'});
console.log('ph',(await info(H)).ph,'host bar',await bar(H),'guest bar',await bar(Gp));
ok(/Attune/.test(await bar(H)),'host sees the Attune bar in Draw');ok(/Attune/.test(await bar(Gp)),'guest sees the Attune bar in Draw');
await Gp.evaluate(()=>{[...document.querySelectorAll('#pickbar button')].find(b=>b.textContent==='Attune').click()});await Gp.waitForTimeout(1200);
const el=await H.evaluate(()=>window.RealmDebug().G.units.filter(u=>u.def==='archmage').map(u=>u.owner+':'+u.el));console.log(el);
ok(el.some(x=>/^2:[a-z]+$/.test(x)),'the guest pick reached the host');
await H.evaluate(()=>{const D=window.RealmDebug();D.G.ph=6;D.perform({a:'next'})});await H.waitForTimeout(1500);
const el2=await H.evaluate(()=>{const G=window.RealmDebug().G;return {ph:G.ph,u:G.units.filter(u=>u.def==='archmage').map(u=>u.owner+':'+u.el)}});console.log(el2);
ok(el2.ph===1&&el2.u.every(x=>/:undefined$/.test(x)),'schools cleared when the next Draw starts');
console.log('errs',errs.filter(e=>!/Failed to load|net::/.test(e)));await S.b.close();process.exit(fails?1:0)})();
