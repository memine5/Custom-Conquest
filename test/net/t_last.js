// Request KN: a group whose last unit falls before its own attacks were shown stays where it stood, attacks badly hurt and then falls; nobody of the battle stands at the edge; figures and round tokens; dice lie in falling order from the middle
// SHOTS=dir for pictures
const {chromium}=require('playwright'),{openGame}=require('./solo');
const SC={figures:[['hydra',1,1,{hp:1}],['foot',1,3],['rogue',2,2],['monster',2,1,{hp:1}],['dragon',2,1,{hp:1}]],tokens:[['fighter',1,1],['foot',1,3],['wizard',2,1],['dragon',2,1,{hp:1}]]};
(async()=>{let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined});
await Promise.all(Object.keys(SC).map(async k=>{const p=await openGame(b,{enh:k==='figures'});
 await p.evaluate(()=>{const r=Math.random;Math.random=()=>{const v=r();return v<.35?.93-v/10:v>.97?.98:.7+v*.27}});
 const went=await p.evaluate(async L=>{const D=RealmDebug(),G=D.G,PH=RealmSim().PH,c=D.cells,cap=c.findIndex(x=>x&&x.cap===1),at=c[cap].nb.find(n=>c[n]&&!c[n].sea&&!c[n].dungeon);for(const [d,ow,n,x] of L)for(let i=0;i<n;i++)G.units.push(Object.assign({id:G.nid++,def:d,owner:ow,at,hp:1,left:0},x||{}));G.ph=PH.indexOf('Move');G.ms='go';D.api.render();
  for(let i=0;i<14&&!document.getElementById('arena');i++){RealmDebug().perform({a:'next',as:1});await new Promise(r=>setTimeout(r,500))}return !!document.getElementById('arena')},SC[k]);ok(went,k+': the battle opens');
 const R=await p.evaluate(()=>new Promise(done=>{const R={dy:{},jump:[],low:[],rows:0},t0=Date.now(),pos={};const iv=setInterval(()=>{const a=document.getElementById('arena');
   const o=document.querySelector('.arpkopt');if(o)o.dispatchEvent(new MouseEvent('click',{bubbles:true}));
   if(a){document.querySelectorAll('#arena .ardying').forEach(e=>{const q=e.dataset.ar,c=e.querySelector('circle');R.dy[q]=1;const x=c&&c.getAttribute('cx');if(pos[q]&&x!==pos[q])R.jump.push(q);pos[q]=x})}
   if(Date.now()-t0>32000||(!a&&RealmLast.st.held&&Date.now()-t0>6000)){clearInterval(iv);R.st=RealmLast.st;R.left=document.querySelectorAll('.ardying').length;done(R)}},60)}));
 const n=Object.keys(R.dy).length;console.log(k,JSON.stringify(R));
 ok(n>0,k+': somebody waited badly hurt for the own attack');ok(R.st.fell===n&&!R.left,k+': everyone of them fell afterwards');ok(!R.jump.length,k+': they stay where they stood');ok(!R.st.edge,k+': nobody at the edge');
 const er=await p.evaluate(()=>RealmFigBattle.st.err&&RealmFigBattle.st.err.stack);ok(!p.errs.length&&!er,k+': no errors '+p.errs.slice(0,2)+(er||''))}));
await b.close();console.log(bad?'FAILS '+bad:'PASS');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
