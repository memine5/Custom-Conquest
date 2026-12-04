// 215 units boarding and leaving ships online: neither the host nor the guest freezes.
const {setup,toPh}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
await toPh(S,'Move');
const N=+process.env.N||215;
const SEAT=await Gp.evaluate(()=>typeof acting!=='undefined'?acting:window.RealmDebug().NET.seat);console.log('seat',SEAT);await H.evaluate(([N,SEAT])=>{const D=window.RealmDebug(),G=D.G,C=D.cells;
const L=C.map((c,i)=>i).find(n=>!C[n].sea&&!C[n].dungeon&&!C[n].cap&&C[n].nb.some(w=>C[w].sea)&&!G.units.some(u=>u.at===n));const Sea=C[L].nb.find(w=>C[w].sea);
for(let i=0;i<N;i++)G.units.push({id:G.nid++,def:'foot',owner:SEAT,at:L,hp:3,left:3});
for(let i=0;i<Math.ceil(N/10)+2;i++)G.units.push({id:G.nid++,def:'warship',owner:SEAT,at:Sea,hp:5,left:3});
window.__L=L;window.__Sea=Sea;D.perform({a:'allycancel',to:3})},[N,SEAT]);
await H.waitForTimeout(1500);
for(const p of [H,Gp])await p.evaluate(()=>{window.__gap=0;let last=performance.now();setInterval(()=>{const n=performance.now();window.__gap=Math.max(window.__gap,n-last-20);last=n},20)});
const gap=async()=>[await H.evaluate(()=>Math.round(window.__gap)),await Gp.evaluate(()=>Math.round(window.__gap))];
const mv=async(label,fromSel,to)=>{
 for(const p of [H,Gp])await p.evaluate(()=>window.__gap=0);
 const t0=Date.now();
 const r=await Gp.evaluate(([fromSel,to,SEAT])=>{const D=window.RealmDebug(),G=D.G;const ids={};G.units.filter(u=>u.owner===SEAT&&(fromSel==='land'?u.at===window.__L&&!u.on:!!u.on)).forEach(u=>ids[u.id]=true);
  const t=performance.now();const e=D.perform({a:'move',ids,to:to==='sea'?window.__Sea:window.__L,as:SEAT});return {e,ms:Math.round(performance.now()-t),n:Object.keys(ids).length}},[fromSel,to,SEAT]);
 await Gp.waitForTimeout(3000);
 console.log(label,JSON.stringify(r),'frame gaps host/guest',await gap());return await gap()};
{const ls=await H.evaluate(()=>[window.__L,window.__Sea]);await Gp.evaluate(a=>{window.__L=a[0];window.__Sea=a[1]},ls)}
console.log('guest sees',await Gp.evaluate(()=>{const G=window.RealmDebug().G;return JSON.stringify([G.units.length,G.units.filter(u=>u.owner===2).length,window.__L,G.units.filter(u=>u.owner===2&&u.at===window.__L).length,G.ph])}),'host',await H.evaluate(()=>{const G=window.RealmDebug().G;return JSON.stringify([G.units.length,G.units.filter(u=>u.owner===2).length,window.__L,G.ph])}));
{const r=await Gp.evaluate(async()=>{const tk=document.querySelector('[data-tok="'+window.__L+'|2|foot"]');const T=f=>{const t=performance.now();f();return Math.round(performance.now()-t)};const o={};
 o.tok=tk?T(()=>tk.dispatchEvent(new MouseEvent('click',{bubbles:true}))):-1;
 const b=[...document.querySelectorAll('button')].find(x=>x.textContent==='Select all');o.hasSA=!!b;if(b){o.sel=T(()=>b.click());o.sel2=T(()=>b.click())}
 const inc=[...document.querySelectorAll('button')].find(x=>x.getAttribute('aria-label')==='More');if(inc)o.inc=T(()=>inc.click());
 const cl=[...document.querySelectorAll('button')].find(x=>x.textContent==='Clear');if(cl)o.clear=T(()=>cl.click());
 return JSON.stringify(o)});console.log('UI cost ms',r)}
const g1=await mv('board','land','sea');
await H.evaluate(()=>{window.RealmDebug().G.units.forEach(u=>{u.left=3});window.RealmDebug().perform({a:'allycancel',to:3})});await H.waitForTimeout(800);
const g2=await mv('leave','sea','land');
ok(Math.max(...g1,...g2)<800,'no long freeze ('+g1+' / '+g2+')');
const bad=errs.filter(e=>!/ERR_FAILED/.test(e));ok(!bad.length,'no page errors '+bad.slice(0,3));
console.log(fails?'FAILED '+fails:'ALL OK');await S.b.close();process.exit(fails?1:0)})()
