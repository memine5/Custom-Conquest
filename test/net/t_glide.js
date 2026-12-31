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
const watch=T=>{for(const p of [H,Gp])p.evaluate(T=>{window.__seen=0;window.__one=null;const f=()=>{const n=[...document.querySelectorAll('#map g[data-tok]')].filter(g=>g.getAttribute('data-tok').startsWith(T+'|1|')).reduce((s,g)=>{const q=g.parentNode.matches('.glgrp')?g.parentNode:g;if(q!==g)window.__one=q;return s+q.getAnimations().length},0);/* with figures the walk is drawn on the canvas over the map */__seen=Math.max(__seen,n,window.RealmFigMove?RealmFigMove.st.acts.length:0);window.__raf=requestAnimationFrame(f)};cancelAnimationFrame(window.__raf);f()},T)};
const res=async(what,T)=>{for(const [n,p] of [['host',H],['guest',Gp]]){const a=await p.evaluate(()=>__seen);ok(a>0,n+': '+what+' slides (animations: '+a+')')}
 ok(await H.evaluate(T=>Object.keys(window.__i.ids).every(id=>window.RealmDebug().G.units.find(u=>u.id===+id).at===T),T),what+' arrives')};
/* 1. the plan runs by itself when Go starts */
await watch(info.T);await H.waitForTimeout(100);await nextPh(S,1);await H.waitForTimeout(800);await res('the planned move',info.T);
/* 2. a move by hand in Go */
const back=await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G,i=window.__i;G.units.forEach(u=>{if(i.ids[u.id]){u.left=3;u.moved=false}});return D.cells[i.T].nb.find(n=>!D.cells[n].sea&&!D.cells[n].dungeon&&!G.units.some(x=>x.at===n&&x.owner!==1))});
await watch(back);await H.waitForTimeout(100);
const er=await H.evaluate(to=>window.RealmDebug().perform({a:'move',ids:window.__i.ids,to}),back);ok(!er,'the hand move is accepted '+(er||''));
await H.waitForTimeout(1200);await res('the hand move',back);
/* the mixed stack slides as one piece, and a redraw in the middle does not start it again */
const mid=await H.evaluate(async()=>{const D=RealmDebug(),G=D.G,i=window.__i,ids=Object.keys(i.ids);const at=G.units.find(u=>u.id===+ids[0]).at,to=D.cells[at].nb.find(n=>!D.cells[n].sea&&!D.cells[n].dungeon&&!G.units.some(x=>x.at===n&&x.owner!==1));
 G.units.forEach(u=>{if(i.ids[u.id])u.left=3});D.perform({a:'move',ids:i.ids,to});const w=ms=>new Promise(r=>setTimeout(r,ms));await w(60);const a=document.querySelector('#map .glgrp'),n=a&&a.querySelectorAll('[data-tok]').length,an=a&&a.getAnimations()[0];
 const x0=an&&an.currentTime;D.perform({a:'planrun',on:true});await w(50);const b=document.querySelector('#map .glgrp');const x1=an&&an.currentTime;await w(1500);D.perform({a:'planrun',on:false});await w(100);
 const tk=[...document.querySelectorAll('#map g[data-tok^="'+to+'|1|"]')];return{n,same:!!a&&a===b,on:x1>x0||(!!an&&an.playState==='finished'),left:document.querySelectorAll('#map .glgrp').length,tk:tk.length,still:tk.every(t=>!t.getAnimations().length)}});
/* as figures the parts of a stack walk on the canvas, only the old look has pieces that slide */if(process.env.ENH)console.log('with figures:',JSON.stringify(mid));else{ok(mid.n>=2,'the mixed stack slides as one piece ('+mid.n+' tokens)');ok(mid.same&&mid.on,'a redraw in the middle keeps the slide running');ok(mid.tk>=2&&mid.still&&!mid.left,'afterwards the tokens are on their own again '+JSON.stringify(mid))}
await S.b.close();process.exit(fails?1:0)})()
