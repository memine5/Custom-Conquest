const {setup}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
for(const [n,p] of [['host',H],['guest',Gp]]){
 const r=await p.evaluate(async()=>{const D=window.RealmDebug(),cells=D.cells,k=D.NET.role==='guest'?D.NET.seat:1;const cap=cells.findIndex(c=>c.cap===k);
  const el=document.querySelector('[data-cell="'+cap+'"]');const rc=el.getBoundingClientRect();return {cap,x:rc.x+rc.width/2,y:rc.y+rc.height/2}});
 await p.mouse.click(r.x,r.y);await p.waitForTimeout(400);
 console.log(n,await p.evaluate(()=>{const z=document.getElementById('zone');return [document.querySelector('#pane-zone h2')&&document.querySelector('#pane-zone h2').textContent, !!document.getElementById('upop')&&!document.getElementById('upop').hidden]}));
 await p.screenshot({path:'sel_'+n+'.png'})}
console.log(errs.filter(e=>!/ERR_FAILED/.test(e)).slice(0,10));await S.b.close()})()
