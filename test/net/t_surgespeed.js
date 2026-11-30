// A big Storm Surge (many surging castles next to a large army) plays as one quick burst.
const {setup,toPh}=require('./harness');
(async()=>{const S=await setup({});const p=S.H;await p.waitForTimeout(800);await toPh(S,'Move',8);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const r=await p.evaluate(()=>{const D=window.RealmDebug(),G=D.G,cells=D.cells;
  const L=n=>!cells[n].sea&&!cells[n].dungeon;
  G.units=G.units.filter(u=>u.owner===9||u.def==='castle');
  let best=null;cells.forEach((c,y)=>{if(!L(y)||G.units.some(u=>u.at===y))return;const nb=c.nb.filter(n=>L(n)&&!G.units.some(u=>u.at===n));if(nb.length>=3&&(!best||nb.length>best.nb.length))best={y,nb,z:nb[0]}});
  G.fx=G.fx||{};G.fx.razor={2:G.turn};
  const add=(def,a,o,l)=>{const u={id:G.nid++,def,owner:o,at:a,hp:def==='foot'?1:def==='castle'?5:3,left:l};G.units.push(u);return u};
  const T=best.nb.filter(n=>n!==best.z&&!cells[n].nb.includes(best.z));
  let placed=0;for(let i=0;placed<20&&T.length;i++){add('castle',T[i%T.length],2,0);placed++}
  const ids={};for(let i=0;i<150;i++){const u=add(i%3?'foot':'fighter',best.z,1,3);ids[u.id]=true}
  window.RealmSim().render();
  return {e:D.perform({a:'move',ids,to:best.y}),castles:placed}});
ok(r.e===''&&r.castles>=10,'20-castle surge set up and the army moved '+JSON.stringify(r));
const t0=Date.now();let idle=0;
while(Date.now()-t0<120000){await p.waitForTimeout(400);const busy=await p.evaluate(()=>window.RealmDebug().api.animBusy());if(!busy){if(++idle>=4)break}else idle=0}
const secs=(Date.now()-t0)/1000;
ok(secs<20,'all animations finished in '+secs.toFixed(1)+' s (limit 20 s; before the fix this took 30-40 s)');
const lines=await p.evaluate(()=>[...document.querySelectorAll('#log *')].map(e=>e.textContent).filter(t=>/^Storm surge at/.test(t)).length);
ok(lines===1,'one combined Storm surge log line (got '+lines+')');
const errs=S.errs.filter(e=>!/Failed to load resource/.test(e));ok(!errs.length,'no page errors '+JSON.stringify(errs.slice(0,3)));
console.log('fails',fails);await S.b.close();process.exit(fails?1:0)})();
