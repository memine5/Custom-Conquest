// The move slide animation runs: plain move, multi-space move, mixed stack, and right after the Plan step with a plan on the destination.
const {setup,nextPh,toPh}=require('./harness');(async()=>{const S=await setup();const {H,Gp}=S;let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
await toPh(S,'Reinforce');
await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G;const mc=window.RealmCards.get().cards.find(c=>c.phase==='Move');G.cards.hand[1]=[mc.id];G.msT=0});
for(let i=0;i<4;i++){const p=await H.evaluate(()=>window.RealmSim().PH[window.RealmDebug().G.ph]);if(p==='Move')break;await nextPh(S,1)}
const info=await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G,cells=D.cells;
 const free=n=>!cells[n].sea&&!cells[n].dungeon&&!G.units.some(x=>x.at===n);
 const u=G.units.find(u=>u.owner===1&&u.def==='fighter');const X=u.at;
 /* also add a wizard so the stack is mixed */
 G.units.push({id:G.nid++,def:'wizard',owner:1,at:X,hp:3,left:3});
 const ids={};G.units.filter(x=>x.at===X&&x.owner===1&&x.def!=='castle').forEach(x=>ids[x.id]=true);
 const A=cells[X].nb.find(free);const T=cells[A].nb.find(n=>n!==X&&free(n)&&!cells[X].nb.includes(n))||A;
 /* plan the move to T first, so a plan copy sits on the destination */
 const e=D.perform({a:'move',ids,to:T});window.__i={X,T,ids};return{X,T,e,plans:G.plans.length}});
console.log(JSON.stringify(info));
await nextPh(S,1);
await H.evaluate(()=>{const D=window.RealmDebug(),i=window.__i;D.perform({a:'move',ids:i.ids,to:i.T})});
const seen={};
for(let k=0;k<6;k++){for(const [n,p] of [['host',H],['guest',Gp]]){const a=await p.evaluate((T)=>[...document.querySelectorAll('#map g[data-tok]')].filter(g=>g.getAttribute('data-tok').startsWith(T+'|1|')).reduce((s,g)=>s+g.getAnimations().length,0),info.T);seen[n]=Math.max(seen[n]||0,a)}await H.waitForTimeout(60)}
ok(seen.host>0,'host: the moved stack slides (animations: '+seen.host+')');
ok(seen.guest>0,'guest: sees the moved stack slide (animations: '+seen.guest+')');
await S.b.close();process.exit(fails?1:0)})()
