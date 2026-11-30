const {setup,toPh}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
await Gp.evaluate(()=>{[...document.querySelectorAll('#buy button')].find(x=>/Warship/.test(x.textContent)).click()});await Gp.waitForTimeout(500);
await toPh(S,'Move');await Gp.waitForTimeout(700);
const sea=await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G;const ship=G.units.find(u=>u.owner===2&&u.def==='warship');
let L=null,W=null;for(const [i,c] of D.cells.entries()){if(c.sea||c.dungeon)continue;const w=c.nb.find(x=>D.cells[x].sea);if(w!==undefined&&!G.units.some(u=>u.at===i&&u.owner!==2&&!u.dead)){L=i;W=w;break}}
G.units.filter(u=>u.owner===2&&u.def==='fighter').forEach(u=>u.at=L);ship.at=W;D.perform({a:'allycancel',to:3});return{L,W}});
await Gp.waitForTimeout(800);
for(const p of [H,Gp])console.log(await p.evaluate(()=>{const R=window.RealmSim(),G=R.G;const ids={};G.units.filter(u=>u.owner===2&&u.def==='fighter').forEach(u=>ids[u.id]=1);const r=R.computeReach(ids,2);const sh=G.units.find(u=>u.owner===2&&u.def==='warship');const D=window.RealmDebug();const f=G.units.find(u=>u.owner===2&&u.def==="fighter");return JSON.stringify({sh:[sh.at,sh.owner,sh.on,sh.dead],kw:D.api.kw(sh,"transportation"),nb:D.cells[f.at].nb,fat:f.at,left:f.left})}));
await S.b.close()})()
