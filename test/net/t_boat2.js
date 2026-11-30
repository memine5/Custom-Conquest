const {setup,toPh}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
await Gp.evaluate(()=>{[...document.querySelectorAll('#buy button')].find(x=>/Warship/.test(x.textContent)).click()});await Gp.waitForTimeout(500);
await toPh(S,'Move');await Gp.waitForTimeout(700);
for(const p of [Gp,H])console.log(await p.evaluate(()=>{const D=window.RealmDebug(),G=D.G;const ship=G.units.find(u=>u.owner===2&&u.def==='warship');const fs=G.units.filter(u=>u.owner===2&&u.def==='fighter');return JSON.stringify({ship:[ship.at,ship.left,ship.cap,ship.on],fs:fs.map(f=>[f.id,f.at,f.left,f.on]),n:D.cells[50].nb,acting:D.api.acting})}));
console.log(errs.slice(0,5));await S.b.close()})()
