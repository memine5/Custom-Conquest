const {setup,toPh,info}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
await toPh(S,'Move');await Gp.waitForTimeout(800);
for(const [n,p] of [['guest',Gp]]){
const pos=await p.evaluate(()=>{const D=window.RealmDebug(),svg=document.getElementById('map');const f=i=>{const pt=svg.createSVGPoint();pt.x=D.cells[i].p[0];pt.y=D.cells[i].p[1];const sp=pt.matrixTransform(svg.getScreenCTM());return[sp.x,sp.y]};const k=D.NET.seat;const G=D.G;const u=G.units.find(u=>u.owner===k&&u.def==='fighter');const t=document.querySelector('[data-tok^="'+u.at+'|'+k+'|fighter"]').getBoundingClientRect();const nb=D.cells[u.at].nb.find(n=>!D.cells[n].sea);return{tok:[t.x+t.width/2,t.y+t.height/2],nb:f(nb),nbn:D.cells[nb].name}});
await p.mouse.click(pos.tok[0],pos.tok[1]);await p.waitForTimeout(400);
const hit=await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e.tagName+'.'+(e.getAttribute('class')||'')+' '+(e.textContent||'').slice(0,10)+' parent:'+(e.parentNode.getAttribute&&e.parentNode.getAttribute('class'))},pos.nb);
await p.mouse.click(pos.nb[0],pos.nb[1]);await p.waitForTimeout(400);
console.log(n,pos.nbn,'hit:',hit,'title:',await p.evaluate(()=>[...document.querySelectorAll('#pane-zone h2')].filter(h=>h.offsetParent).map(h=>h.textContent)[0]))}
await S.b.close()})()
