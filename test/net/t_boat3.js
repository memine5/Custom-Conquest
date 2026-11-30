const {setup,toPh}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
await Gp.evaluate(()=>{[...document.querySelectorAll('#buy button')].find(x=>/Warship/.test(x.textContent)).click()});await Gp.waitForTimeout(500);
await toPh(S,'Move');await Gp.waitForTimeout(700);
// host: teleport ship next to fighters
const sea=await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G;const ship=G.units.find(u=>u.owner===2&&u.def==='warship');const f=G.units.find(u=>u.owner===2&&u.def==='fighter');
// find a land cell adjacent to sea, move fighters there
let L=null,W=null;for(const [i,c] of D.cells.entries()){if(c.sea||c.dungeon)continue;const w=c.nb.find(x=>D.cells[x].sea);if(w!==undefined&&!G.units.some(u=>u.at===i&&u.owner!==2&&!u.dead)){L=i;W=w;break}}
G.units.filter(u=>u.owner===2&&u.def==='fighter').forEach(u=>u.at=L);ship.at=W;const e=D.perform({a:'allycancel',to:3});return{L,W,e,nb:D.cells[L].nb,cap:window.RealmDebug().G.units.filter(u=>u.on===ship.id).length}});
await Gp.waitForTimeout(800);
console.log(sea,await Gp.evaluate(()=>[...document.querySelectorAll('[data-tok]')].map(e=>e.dataset.tok).join(' ')));const r=await Gp.evaluate(({L,W})=>{const D=window.RealmDebug(),G=D.G;const svg=document.getElementById('map');const pt=svg.createSVGPoint();const sp=c=>{pt.x=D.cells[c].p[0];pt.y=D.cells[c].p[1];return pt.matrixTransform(svg.getScreenCTM())};const el=document.querySelector('[data-tok^="'+L+'|2|fighter"]');const t=el.getBoundingClientRect();const d=sp(W);return{x:t.x+t.width/2,y:t.y+t.height/2,dx:d.x,dy:d.y,at:JSON.stringify(G.units.filter(u=>u.owner===2).map(u=>[u.def,u.at]))}},sea);
console.log(sea,r);
await Gp.mouse.move(r.x,r.y);await Gp.mouse.down();for(let i=1;i<=12;i++){await Gp.mouse.move(r.x+(r.dx-r.x)*i/12,r.y+(r.dy-r.y)*i/12);await Gp.waitForTimeout(30)}
await Gp.screenshot({path:'boatmid.png'});console.log('reach during drag',await Gp.evaluate(()=>{return document.querySelectorAll('.reach,.rch,[class*=reach]').length}));
await Gp.mouse.up();await Gp.waitForTimeout(500);await Gp.screenshot({path:'boatdlg.png'});console.log('before',await H.evaluate(()=>JSON.stringify(window.RealmDebug().G.units.filter(u=>u.owner===2).map(u=>[u.def,u.at,u.on]))));await Gp.click('#achoice button.pri');await Gp.waitForTimeout(1200);await Gp.screenshot({path:'boat.png'});
console.log(await H.evaluate(()=>JSON.stringify(window.RealmDebug().G.units.filter(u=>u.owner===2).map(u=>[u.def,u.at,u.on]))),await Gp.evaluate(()=>document.querySelector('.bmsg,#bmsg')&&document.querySelector('.bmsg,#bmsg').textContent));
console.log(errs.filter(e=>!/ERR_FAILED/.test(e)).slice(0,5));await S.b.close()})()
