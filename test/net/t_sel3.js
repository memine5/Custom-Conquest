const {setup,toPh,info}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
await Gp.evaluate(()=>{[...document.querySelectorAll('#buy button')].find(b=>/Foot/.test(b.textContent)).click()});await H.evaluate(()=>{[...document.querySelectorAll('#buy button')].find(b=>/Foot/.test(b.textContent)).click()});await Gp.waitForTimeout(400);
await toPh(S,'Move');await Gp.waitForTimeout(600);
for(const [n,p] of [['guest',Gp],['host',H]]){
const r=await p.evaluate(()=>{const D=window.RealmDebug(),k=D.NET.role==='guest'?D.NET.seat:1,G=D.G;const cap=D.cells.findIndex(c=>c.cap===k);const el=document.querySelector('[data-cell="'+cap+'"]');const rc=el.getBoundingClientRect();return{x:rc.x+rc.width*.3,y:rc.y+rc.height*.3,cap}});
await p.mouse.click(r.x,r.y);await p.waitForTimeout(400);
const s1=await p.evaluate(()=>{const P=document.getElementById('upop');return P&&!P.hidden?P.querySelector('h2,b,strong')&&P.textContent.slice(0,30):'closed'});
await p.evaluate(()=>{const b=[...document.querySelectorAll('#upop button')].find(b=>b.textContent==='Select all');b&&b.click()});await p.waitForTimeout(200);
const sel1=await p.evaluate(()=>[...document.querySelectorAll('#upop .stk span')].map(s=>s.textContent).join(','));
// other side does something
const other=n==='guest'?H:Gp;await other.evaluate(()=>{const D=window.RealmDebug();D.perform({a:'ping'})});await other.mouse.click(10,300);await p.waitForTimeout(800);
const sel2=await p.evaluate(()=>[...document.querySelectorAll('#upop .stk span')].map(s=>s.textContent).join(','));
console.log(n,s1,sel1,'->',sel2)}
console.log(errs.filter(e=>!/ERR_FAILED/.test(e)).slice(0,10));await S.b.close()})()
