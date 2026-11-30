const {setup,toPh,info}=require('./harness');(async()=>{const S=await setup({ctx:{hasTouch:true}});const {H,Gp,errs}=S;
await toPh(S,'Move');await Gp.waitForTimeout(800);
const r=await Gp.evaluate(()=>{const D=window.RealmDebug(),k=D.NET.seat,G=D.G;const u=G.units.find(u=>u.owner===k&&u.def==='fighter');const t=document.querySelector('[data-tok^="'+u.at+'|'+k+'|fighter"]');const rc=t.getBoundingClientRect();const o=D.cells[u.at].nb.find(n=>!D.cells[n].sea);const svg=document.getElementById('map');const pt=svg.createSVGPoint();pt.x=D.cells[o].p[0];pt.y=D.cells[o].p[1];const sp=pt.matrixTransform(svg.getScreenCTM());return{x:rc.x+rc.width/2,y:rc.y+rc.height/2,ox:sp.x,oy:sp.y}});
await Gp.touchscreen.tap(r.x,r.y);await Gp.waitForTimeout(500);
console.log('tap token',await Gp.evaluate(()=>{const P=document.getElementById('upop');return P&&!P.hidden?P.textContent.slice(0,60):'closed'}));
await Gp.touchscreen.tap(r.ox,r.oy);await Gp.waitForTimeout(500);
console.log('tap space',await Gp.evaluate(()=>{const P=document.getElementById('upop');return [P&&!P.hidden?P.textContent.slice(0,40):'closed',document.querySelector('#pane-zone h2').textContent]}));
await Gp.mouse.click(r.ox,r.oy);await Gp.waitForTimeout(500);console.log('click space',await Gp.evaluate(()=>document.querySelector('#pane-zone h2').textContent));
console.log(errs.filter(e=>!/ERR_FAILED/.test(e)).slice(0,10));await S.b.close()})()
