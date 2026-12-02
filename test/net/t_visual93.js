// Storm surge pulse + shaped dice boxes show up; no page errors.
const {setup,toPh}=require('./harness');
(async()=>{const S=await setup({});const p=S.H;await p.waitForTimeout(800);await toPh(S,'Move',8);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const out=process.env.SHOTS||'/tmp';
const r=await p.evaluate(()=>{const D=window.RealmDebug(),G=D.G,cells=D.cells;
  const L=n=>!cells[n].sea&&!cells[n].dungeon;
  G.units=G.units.filter(u=>u.owner===9||u.def==='castle');
  let best=null;cells.forEach((c,y)=>{if(!L(y)||G.units.some(u=>u.at===y))return;const nb=c.nb.filter(n=>L(n)&&!G.units.some(u=>u.at===n));if(nb.length>=3&&(!best||nb.length>best.nb.length))best={y,nb,z:nb[0]}});
  G.fx=G.fx||{};G.fx.razor={2:G.turn};
  const add=(def,a,o,l)=>{const u={id:G.nid++,def,owner:o,at:a,hp:def==='foot'?1:def==='castle'?5:3,left:l};G.units.push(u);return u};
  const T=best.nb.filter(n=>n!==best.z&&!cells[n].nb.includes(best.z));
  for(let i=0;i<3&&T.length;i++)add('castle',T[i%T.length],2,0);
  const ids={};for(let i=0;i<6;i++){const u=add('foot',best.z,1,3);ids[u.id]=true}
  window.RealmSim().render();
  return {e:D.perform({a:'move',ids,to:best.y})}});
ok(r.e==='','surge set up '+r.e);
let sawRing=0,sawDie=0;
for(let i=0;i<30;i++){await p.waitForTimeout(150);
 const q=await p.evaluate(()=>({ring:document.querySelectorAll('#pfxt ellipse').length,die:document.querySelectorAll('.rolls polygon.dieshape').length}));
 if(q.ring>0&&!sawRing){sawRing=1;await p.screenshot({path:out+'/ss-pulse.png'})}
 if(q.die>0&&!sawDie){sawDie=1;await p.evaluate(()=>{const m=document.getElementById('map'),b=document.querySelector('.rolls').getBBox();m.setAttribute('viewBox',[b.x-30,b.y-20,b.width+60,(b.width+60)*0.64].join(' '))});await p.screenshot({path:out+'/dice.png'})}}
ok(sawRing,'storm surge pulse drawn');ok(sawDie,'shaped dice boxes drawn');
const errs=S.errs.filter(e=>!/Failed to load resource/.test(e));ok(!errs.length,'no page errors '+JSON.stringify(errs.slice(0,3)));
await S.b.close();process.exit(fails?1:0)})();
