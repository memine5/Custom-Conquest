const {setup,toPh,info,nextPh}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
// guest buys warship + foot in setup
await Gp.evaluate(()=>{const b=[...document.querySelectorAll('#buy button')];b.find(x=>/Warship/.test(x.textContent)).click()});await Gp.waitForTimeout(500);
console.log(await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G;return JSON.stringify(G.units.filter(u=>u.owner===2).map(u=>[u.def,u.at,D.cells[u.at].sea]))}),await Gp.evaluate(()=>document.getElementById('bhint').textContent));
await toPh(S,'Move');await Gp.waitForTimeout(700);
for(const [n,p,k] of [['guest',Gp,2]]){
const r=await p.evaluate((k)=>{const D=window.RealmDebug(),G=D.G;const ship=G.units.find(u=>u.owner===k&&u.def==='warship');const f=G.units.find(u=>u.owner===k&&u.def==='fighter'&&u.left>0);const svg=document.getElementById('map');const pt=svg.createSVGPoint();pt.x=D.cells[ship.at].p[0];pt.y=D.cells[ship.at].p[1];const sp=pt.matrixTransform(svg.getScreenCTM());const t=document.querySelector('[data-tok^="'+f.at+'|'+k+'|fighter"]').getBoundingClientRect();return{x:t.x+t.width/2,y:t.y+t.height/2,dx:sp.x,dy:sp.y+14,ship:ship.at,from:f.at,id:f.id,adj:D.cells[f.at].nb.includes(ship.at),kw:JSON.stringify(window.RealmRoster().find(d=>d.id==='warship').kw)}},k);
console.log(r);
await p.mouse.click(r.x,r.y);await p.waitForTimeout(300);
console.log('reach has ship?',await p.evaluate((s)=>{const e=[...document.querySelectorAll('#over text')].map(t=>t.textContent);return e.join(',')},r.ship));
await p.mouse.move(r.x,r.y);await p.mouse.down();for(let i=1;i<=12;i++){await p.mouse.move(r.x+(r.dx-r.x)*i/12,r.y+(r.dy-r.y)*i/12);await p.waitForTimeout(30)}await p.mouse.up();await p.waitForTimeout(1200);
await p.screenshot({path:'boat.png'});
console.log(await H.evaluate((id)=>{const u=window.RealmDebug().G.units.find(u=>u.id===id);return [u.at,u.on]},r.id),await p.evaluate(()=>document.getElementById('bhint')&&document.getElementById('bhint').textContent))}
console.log(errs.filter(e=>!/ERR_FAILED/.test(e)).slice(0,10));await S.b.close()})()
