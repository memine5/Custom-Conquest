const {setup,toPh,info}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
await Gp.evaluate(()=>{[...document.querySelectorAll('#buy button')].find(b=>/Foot/.test(b.textContent)).click()});await Gp.waitForTimeout(400);
await toPh(S,'Move');await Gp.waitForTimeout(800);
for(const [n,p] of [['guest',Gp],['host',H]]){
const r=await p.evaluate(()=>{const D=window.RealmDebug(),k=D.NET.role==='guest'?D.NET.seat:1,G=D.G;const u=G.units.find(u=>u.owner===k&&u.def==='fighter'&&u.left>0);const t=document.querySelector('[data-tok^="'+u.at+'|'+k+'|fighter"]');const rc=t.getBoundingClientRect();
 const dest=D.cells[u.at].nb.find(n=>!D.cells[n].sea);const dc=document.querySelector('[data-cell="'+dest+'"]').getBoundingClientRect();
 // compute a point inside dest: use cell centre from cells p and svg CTM
 const svg=document.getElementById('map');const pt=svg.createSVGPoint();pt.x=D.cells[dest].p[0];pt.y=D.cells[dest].p[1];const sp=pt.matrixTransform(svg.getScreenCTM());
 return{x:rc.x+rc.width/2,y:rc.y+rc.height/2,dx:sp.x,dy:sp.y,dest,from:u.at,id:u.id}});
await p.mouse.move(r.x,r.y);await p.mouse.down();for(let i=1;i<=12;i++){await p.mouse.move(r.x+(r.dx-r.x)*i/12,r.y+(r.dy-r.y)*i/12);await p.waitForTimeout(30)}await p.mouse.up();await p.waitForTimeout(1200);
const at=await H.evaluate((id)=>{const u=window.RealmDebug().G.units.find(u=>u.id===id);return u&&u.at},r.id);console.log(n,'from',r.from,'dest',r.dest,'now (host view)',at,await p.evaluate(()=>document.getElementById('bhint')&&document.getElementById('bhint').textContent))}
console.log(errs.filter(e=>!/ERR_FAILED/.test(e)).slice(0,10));await S.b.close()})()
