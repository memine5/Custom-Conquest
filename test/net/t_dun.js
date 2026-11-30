const {setup,toPh,info,nextPh}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
await toPh(S,'Move');
const dn=await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G,cells=D.cells;const dn=cells.findIndex(c=>c.dungeon);G.units.filter(u=>u.at===dn&&u.owner===9).forEach((u,i)=>{if(i>0)u.dead=true});G.units=G.units.filter(u=>!u.dead);const g=G.units.find(u=>u.at===dn&&u.owner===9);g.dice=[1];g.full=[1];g.hp=1;
for(let i=0;i<3;i++)G.units.push({id:G.nid++,def:'fighter',owner:2,at:dn,hp:3,left:0,moved:true});window.__g0=G.gold[2];D.perform({a:'allycancel',to:3});return dn});
await H.evaluate(()=>{window.RealmSim().render()});
await toPh(S,'Combat');await H.waitForTimeout(500);
console.log('battles',await H.evaluate(()=>JSON.stringify((window.RealmDebug().G.battles||[]).map(b=>[b.at,b.done]))));
// resolve battles: guest clicks fight / auto
for(let i=0;i<20;i++){const left=await H.evaluate(()=>(window.RealmDebug().G.battles||[]).filter(b=>!b.done).length);if(!left)break;
 await Gp.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/auto-resolve|fight|roll/i.test(b.textContent)&&b.offsetParent&&!b.disabled);if(b)b.click()});await H.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/auto-resolve|fight|roll/i.test(b.textContent)&&b.offsetParent&&!b.disabled);if(b)b.click()});await H.waitForTimeout(1200)}
console.log('after fight',await H.evaluate((dn)=>{const G=window.RealmDebug().G;return JSON.stringify(G.units.filter(u=>u.at===dn).map(u=>[u.owner,u.def,!!u.dead]))},dn));
await nextPh(S,1);for(let i=0;i<5;i++){await Gp.waitForTimeout(350);await Gp.screenshot({path:'dfx'+i+'.png'});console.log('dfxf',await Gp.evaluate(()=>document.querySelectorAll('.dfxf').length),await H.evaluate(()=>document.querySelectorAll('.dfxf').length))}await toPh(S,'Reinforce');
console.log(await H.evaluate((dn)=>{const D=window.RealmDebug(),G=D.G;return {g0:window.__g0,g:G.gold[2],art:G.art&&G.art[2],at:G.units.filter(u=>u.owner===2&&u.def==='fighter').map(u=>u.at),dtok:G.dTok&&G.dTok[dn],log:window.RealmSim?null:null}},dn));
console.log(await H.evaluate(()=>[...document.querySelectorAll('#log li')].slice(0,12).map(l=>l.textContent).join('\n')));
console.log(errs.filter(e=>!/ERR_FAILED/.test(e)).slice(0,10));await S.b.close()})()
