// Request KN, KO: a group whose last unit falls before its own attacks were shown stays where it stood, sways, makes those attacks; the very last one is its last attack (998-last-attack), which uses it up; who hit nothing just falls; nobody of the battle stands at the edge.
// Figures, round tokens, castle, Deathcurse, bosses, Effects on Minimal. SHOTS=dir for pictures; ONLY=name
const {chromium}=require('playwright'),{openGame}=require('./solo');
const SC={figures:{u:[['hydra',1,1,{hp:1}],['foot',1,3],['rogue',2,2],['monster',2,1,{hp:1}],['dragon',2,1,{hp:1}]]},
 tokens:{enh:false,u:[['fighter',1,1],['foot',1,3],['wizard',2,1],['dragon',2,1,{hp:1}]]},
 castle:{cas:1,u:[['wizard',1,6],['foot',1,2]]},
 curse:{curse:1,u:[['wizard',1,2],['foot',1,1],['monster',2,3,{hp:3}],['rogue',2,1]]},
 boss:{u:[['foot',1,3],['fighter',1,3],['dragon',1,1,{hp:1}],['boss-stone',2,1,{hp:1,mhp:20}]]},
 minimal:{fx:'min',u:[['hydra',1,1,{hp:1}],['foot',1,3],['rogue',2,2],['monster',2,1,{hp:1}],['dragon',2,1,{hp:1}]]}};
const ONLY=process.env.ONLY;
(async()=>{let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined});
const run=async k=>{const s=SC[k],p=await openGame(b,{enh:s.enh!==false});
 await p.evaluate(()=>{const r=Math.random;Math.random=()=>{const v=r();return v<.35?.93-v/10:v>.97?.98:.7+v*.27}});
 const went=await p.evaluate(async s=>{const D=RealmDebug(),G=D.G,c=D.cells,cap=c.findIndex(x=>x&&x.cap===(s.cas?2:1)),ok=n=>c[n]&&!c[n].sea&&!c[n].dungeon,at=s.cas?cap:c[cap].nb.find(ok);if(s.fx)RealmSettings.st.fxl=s.fx;
  if(s.curse)G.tr.hand[1].push({row:'wizard',k:'wizadj'});
  if(s.cas){G.units=G.units.filter(u=>u.at!==cap||u.def==='castle');G.units.forEach(u=>{if(u.at===cap)u.hp=1});const cu=G.units.filter(u=>u.at===cap);G.units=G.units.filter(u=>u.at!==cap);s.cu=cu}
  for(const [d,ow,n,x] of s.u)for(let i=0;i<n;i++)G.units.push(Object.assign({id:G.nid++,def:d,owner:ow,at,hp:1,left:0},x||{}));if(s.cu)G.units.push(...s.cu);
  for(let i=0;i<14&&!document.getElementById('arena');i++){RealmDebug().perform({a:'next',as:1});await new Promise(r=>setTimeout(r,500))}return !!document.getElementById('arena')},s);ok(went,k+': the battle opens');
 let n=0;const sh=process.env.SHOTS&&setInterval(()=>p.screenshot({path:process.env.SHOTS+'/'+k+(n++)+'.png'}).catch(()=>{}),700);
 const R=await p.evaluate(()=>new Promise(done=>{const R={dy:{},jump:[],tint:0},t0=Date.now(),pos={};let quiet=0;const iv=setInterval(()=>{const a=document.getElementById('arena');
   const o=document.querySelector('.arpkopt');if(o)o.dispatchEvent(new MouseEvent('click',{bubbles:true}));const g=document.querySelector('.ftgo');if(g&&g.offsetParent)g.click();
   if(a){document.querySelectorAll('#arena .ardying').forEach(e=>{const q=e.dataset.ar,c=e.querySelector('circle');R.dy[q]=1;const x=c&&c.getAttribute('cx');if(pos[q]&&x!==pos[q])R.jump.push(q);pos[q]=x;if(e.innerHTML.includes('filter'))R.tint++})}
   quiet=a?0:quiet+1;
   if(Date.now()-t0>45000||(quiet>40&&RealmLast.st.held)){clearInterval(iv);R.st=RealmLast.st;R.t=Date.now()-t0;R.left=document.querySelectorAll('.ardying').length;done(R)}},60)}));
 clearInterval(sh);const L=R.st.log,D=Object.keys(R.dy),last=L.filter(x=>x[1]);console.log(k,JSON.stringify(R));
 ok(D.length>0,k+': somebody waited for the own attack');ok(R.st.fell===D.length&&!R.left,k+': everyone of them was gone afterwards');ok(!R.jump.length,k+': they stay where they stood');ok(!R.st.edge,k+': nobody at the edge');ok(!R.tint,k+': no dark tint');
 if(s.enh===false||s.fx)ok(!last.length,k+': no last attacks here');
 else{ok(last.length>0,k+': '+last.length+' last attacks');const d=L.filter(x=>x[3]);let wrong=[];d.forEach((x,i)=>{if(x[1]&&d.slice(i+1).some(y=>y[0]===x[0]))wrong.push('attacked again '+x[0]);if(!x[1]&&!d.slice(i+1).some(y=>y[0]===x[0]))wrong.push('no last one '+x[0])});ok(!wrong.length,k+': only the very last one, for each of them '+wrong)
  if(s.cas)ok(last.some(x=>/castle/.test(x[0])),k+': the castle has one');if(s.curse)ok(last.some(x=>/wizard/.test(x[0])),k+': the Deathcurse is the last attack')}
 const er=await p.evaluate(()=>RealmFigBattle.st.err&&RealmFigBattle.st.err.stack);ok(!p.errs.length&&!er,k+': no errors '+p.errs.slice(0,2)+(er||''));await p.close()};
const K=Object.keys(SC).filter(k=>!ONLY||ONLY.split(',').includes(k));for(let i=0;i<K.length;i+=3)await Promise.all(K.slice(i,i+3).map(run));
await b.close();console.log(bad?'FAILS '+bad:'PASS');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
