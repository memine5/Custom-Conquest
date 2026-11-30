const {setup,nextPh,info}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
// buy a foot for guest during setup
await Gp.evaluate(()=>{[...document.querySelectorAll('#buy button')].find(b=>/Foot/.test(b.textContent)).click()});await Gp.waitForTimeout(400);
await require('./harness').toPh(S,'Move');await Gp.waitForTimeout(600);console.log(await info(H),await info(Gp));
const r=await Gp.evaluate(()=>{const D=window.RealmDebug(),k=D.NET.seat,G=D.G;const u=G.units.find(u=>u.owner===k&&u.def==='foot');const t=document.querySelector('[data-tok^="'+u.at+'|'+k+'|foot"]');if(!t)return {u:u.at,tok:null};const rc=t.getBoundingClientRect();return{x:rc.x+rc.width/2,y:rc.y+rc.height/2,at:u.at,left:u.left}});
console.log(r);await Gp.mouse.click(r.x,r.y);await Gp.waitForTimeout(500);
console.log(await Gp.evaluate(()=>{const P=document.getElementById('upop');return [P&&!P.hidden,P&&P.textContent.slice(0,200),document.querySelectorAll('.reach, [data-reach]').length]}));
await Gp.screenshot({path:'sel2.png'});console.log(errs.filter(e=>!/ERR_FAILED/.test(e)).slice(0,10));await S.b.close()})()
