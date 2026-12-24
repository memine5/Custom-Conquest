// Moves slide on both screens: a plan that runs by itself when Go starts (two spaces, mixed stack), then a move by hand.
const {setup,nextPh,toPh}=require('./harness');(async()=>{const S=await setup();const {H,Gp}=S;let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
await toPh(S,'Recruit');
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
/* watch every frame on both screens, from before the move starts */
const watch=T=>{for(const p of [H,Gp])p.evaluate(T=>{window.__seen=0;const f=()=>{const n=[...document.querySelectorAll('#map g[data-tok]')].filter(g=>g.getAttribute('data-tok').startsWith(T+'|1|')).reduce((s,g)=>s+g.getAnimations().length,0);__seen=Math.max(__seen,n);window.__raf=requestAnimationFrame(f)};cancelAnimationFrame(window.__raf);f()},T)};
const res=async(what,T)=>{for(const [n,p] of [['host',H],['guest',Gp]]){const a=await p.evaluate(()=>__seen);ok(a>0,n+': '+what+' slides (animations: '+a+')')}
 ok(await H.evaluate(T=>Object.keys(window.__i.ids).every(id=>window.RealmDebug().G.units.find(u=>u.id===+id).at===T),T),what+' arrives')};
/* 1. the plan runs by itself when Go starts */
await watch(info.T);await H.waitForTimeout(100);await nextPh(S,1);await H.waitForTimeout(800);await res('the planned move',info.T);
/* 2. a move by hand in Go */
const back=await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G,i=window.__i;G.units.forEach(u=>{if(i.ids[u.id]){u.left=3;u.moved=false}});return D.cells[i.T].nb.find(n=>!D.cells[n].sea&&!D.cells[n].dungeon&&!G.units.some(x=>x.at===n&&x.owner!==1))});
await watch(back);await H.waitForTimeout(100);
const er=await H.evaluate(to=>window.RealmDebug().perform({a:'move',ids:window.__i.ids,to}),back);ok(!er,'the hand move is accepted '+(er||''));
await H.waitForTimeout(1200);await res('the hand move',back);
await S.b.close();process.exit(fails?1:0)})()
