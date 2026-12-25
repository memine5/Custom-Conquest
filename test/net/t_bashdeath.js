// Two sides whose units kill each other in the same round: both attacks must still play (bash, then die on impact).
const {setup,nextPh,toPh}=require('./harness');
(async()=>{const S=await setup({});const {H,Gp}=S;await toPh(S,'Move',8);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G,cells=D.cells;
  G.units=G.units.filter(u=>u.owner===9||u.def==='castle');
  let X=-1;cells.forEach((c,x)=>{if(X>=0||c.sea||c.dungeon||G.units.some(u=>u.at===x))return;X=x});
  [1,2].forEach(o=>{for(let i=0;i<3;i++)G.units.push({id:G.nid++,def:'foot',owner:o,at:X,hp:1,left:0,moved:true})});
  D.perform({a:'allycancel',to:2});
  Math.random=()=>0.999;   // every die rolls its highest face, so every attack hits
  window.__booms=0;new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.classList&&(n.classList.contains('boom')||n.classList.contains('arboom')))window.__booms++}))).observe(document.body,{subtree:true,childList:true});
  window.__X=X});
await H.waitForTimeout(500);
await nextPh(S,1);   // into Combat (prep)
for(const p of [H,Gp])await p.evaluate(()=>document.getElementById('nextph').click());   // lock in -> strike plays out
let idle=0;for(let t=0;t<120;t++){await H.waitForTimeout(500);const b=await H.evaluate(()=>window.RealmDebug().api.animBusy());if(!b){if(++idle>=6)break}else idle=0}
const r=await H.evaluate(()=>{const G=window.RealmDebug().G;return{booms:window.__booms,left:G.units.filter(u=>u.at===window.__X&&!u.dead&&u.def==='foot').length,battles:(G.battles||[]).map(b=>[b.at,b.done])}});
console.log(JSON.stringify(r));
ok(r.left===0,'all six foot soldiers died in the same round');
ok(r.booms>=2,'both sides played their bash and showed the damage ('+r.booms+' damage numbers; hits of one stack are merged into one)');
const errs=S.errs.filter(e=>!/Failed to load resource/.test(e));ok(!errs.length,'no page errors '+JSON.stringify(errs.slice(0,3)));
console.log('fails',fails);await S.b.close();process.exit(fails?1:0)})();
