const {setup,toPh,info}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
await toPh(S,'Move');await Gp.waitForTimeout(800);
for(const [n,p] of [['guest',Gp],['host',H]]){
const pos=await p.evaluate(()=>{const D=window.RealmDebug(),svg=document.getElementById('map');const f=i=>{const pt=svg.createSVGPoint();pt.x=D.cells[i].p[0];pt.y=D.cells[i].p[1];const sp=pt.matrixTransform(svg.getScreenCTM());return[sp.x,sp.y]};const k=D.NET.role==='guest'?D.NET.seat:1;const cap=D.cells.findIndex(c=>c.cap===k);const land=D.cells.map((c,i)=>i).filter(i=>!D.cells[i].sea&&i!==cap);return{cap:f(cap),a:f(land[3]),b:f(land[9]),names:[D.cells[cap].name,D.cells[land[3]].name,D.cells[land[9]].name]}});
const title=()=>p.evaluate(()=>{const P=document.getElementById('upop');const z=document.querySelector('#zone h2, #zinfo h2, #pane-zone .card h2');return (P&&!P.hidden?'pop:'+P.textContent.slice(0,14):'nopop')+' | '+[...document.querySelectorAll('#pane-zone h2')].filter(h=>h.offsetParent).map(h=>h.textContent).join('/')});
await p.mouse.click(pos.a[0],pos.a[1]);await p.waitForTimeout(400);const t1=await title();
await p.mouse.click(pos.b[0],pos.b[1]);await p.waitForTimeout(400);const t2=await title();
await p.mouse.click(pos.cap[0]+3,pos.cap[1]+12);await p.waitForTimeout(400);const t3=await title();
console.log(n,pos.names,'\n ',t1,'\n ',t2,'\n ',t3)}
console.log(errs.filter(e=>!/ERR_FAILED/.test(e)).slice(0,10));await S.b.close()})()
