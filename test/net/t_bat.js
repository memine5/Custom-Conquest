const {setup,nextPh,toPh,info}=require('./harness');(async()=>{const S=await setup({lobby:async(H,Gp)=>{
 const pick=async(p,v)=>p.evaluate((v)=>{const s=[...document.querySelectorAll('#lobby select')].filter(x=>!x.id&&!x.disabled&&[...x.options].some(o=>o.value===v));s.forEach(x=>{x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}))});return s.length},v);
 await pick(Gp,'fate');await Gp.waitForTimeout(400);await pick(H,'blood');await H.waitForTimeout(400)}});const {H,Gp,errs}=S;
await toPh(S,'Move');
const L=await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G;const g=G.units.find(u=>u.owner===2&&u.def==='fighter');G.units.filter(u=>u.owner===1&&u.def==='fighter').forEach(u=>u.at=g.at);D.perform({a:'allycancel',to:3});return g.at});
await H.waitForTimeout(600);
await nextPh(S,1);console.log(await info(H));
for(const [n,p] of [['h',H],['g',Gp]])await p.screenshot({path:'bat_'+n+'1.png'});
console.log(await H.evaluate(()=>JSON.stringify((window.RealmDebug().G.battles||[]).map(b=>({at:b.at,done:b.done,round:b.round})))));
// try resolving: click any roll buttons repeatedly
for(let r=0;r<30;r++){let any=false;for(const p of [H,Gp]){const c=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^(Roll|Fight|Roll dice|⚔|Auto)/i.test(b.textContent.trim()));if(b){b.click();return b.textContent}return null});if(c){any=true}}await H.waitForTimeout(700);if(!any)break}
console.log(await H.evaluate(()=>JSON.stringify((window.RealmDebug().G.battles||[]).map(b=>({at:b.at,done:b.done,round:b.round})))));
await nextPh(S,1);console.log(await info(H));
for(const p of [H,Gp])console.log(await p.evaluate(()=>JSON.stringify((window.RealmDebug().G.battles||[]).map(b=>({at:b.at,ct:b.ct,n:b.anim&&b.anim.n,t:window.RealmDebug().G.turn})))));await toPh(S,'Draw');for(const p of [H,Gp])console.log(await p.evaluate(()=>JSON.stringify((window.RealmDebug().G.battles||[]).map(b=>({at:b.at,ct:b.ct,n:b.anim&&b.anim.n,t:window.RealmDebug().G.turn})))));
for(let i=0;i<6;i++){await H.waitForTimeout(400);for(const [n,p] of [['h',H],['g',Gp]])await p.screenshot({path:'bat_'+n+'d'+i+'.png'})}
console.log(errs.filter(e=>!/ERR_FAILED/.test(e)).slice(0,5));await S.b.close()})()
