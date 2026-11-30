const {setup,nextPh,toPh,info}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
await toPh(S,'Move');
// put host fighters onto guest castle space AND an edge space battle
const L=await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G;const g=G.units.find(u=>u.owner===2&&u.def==='fighter');G.units.filter(u=>u.owner===1&&u.def==='fighter').forEach(u=>{u.at=g.at;u.moved=true});D.perform({a:'allycancel',to:3});return g.at});
await H.waitForTimeout(600);
for(const p of [H,Gp])await p.evaluate(()=>{const b=document.getElementById('nextph');b&&b.click()});
for(let i=0;i<10;i++){await H.waitForTimeout(250);await H.screenshot({path:'cmb'+i+'.png'});await Gp.screenshot({path:'cmbg'+i+'.png'})}
await S.b.close()})()
