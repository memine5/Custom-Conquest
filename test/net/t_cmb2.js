const {setup,nextPh,toPh,info}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
await toPh(S,'Move');
const L=await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G;
// find a land cell on the map edge (min y)
let best=-1,by=1e9;D.cells.forEach((c,i)=>{if(!c.sea&&!c.dungeon&&c.p[1]<by&&!G.units.some(u=>u.at===i)){by=c.p[1];best=i}});
G.units.filter(u=>u.owner===2&&u.def==='fighter').forEach(u=>u.at=best);G.units.filter(u=>u.owner===1&&u.def==='fighter').forEach(u=>{u.at=best;u.moved=true});D.perform({a:'allycancel',to:3});return best});
await H.waitForTimeout(600);console.log('cell',L);
await nextPh(S,1);console.log(await info(H),await H.evaluate(()=>JSON.stringify(window.RealmDebug().G.battles)));
for(let i=0;i<6;i++){await H.waitForTimeout(300);await H.screenshot({path:'cmb'+i+'.png'});await Gp.screenshot({path:'cmbg'+i+'.png'})}
await H.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^Roll round/.test(b.textContent.trim()));b&&b.click()});
for(let i=6;i<12;i++){await H.waitForTimeout(400);await H.screenshot({path:'cmb'+i+'.png'});await Gp.screenshot({path:'cmbg'+i+'.png'})}
await S.b.close()})()
