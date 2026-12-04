// Battle arena online: both players see it, round menu sits in it, Retreat closes it only for the chooser, retreat roll shows for both.
const {setup,nextPh,toPh}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const shots=process.env.SHOTS||'/tmp';
const lay=p=>p.evaluate(()=>['map','app','side'].map(i=>{const e=document.getElementById(i)||document.querySelector('.'+i);if(!e)return -1;const r=e.getBoundingClientRect();return Math.round(r.left)+'/'+Math.round(r.width)}).join(' '));
await toPh(S,'Move');
const lay0=await lay(Gp);
await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G,C=D.cells;const g2=G.units.find(u=>u.owner===2&&u.def==='fighter');
let A=-1;for(const w of C[g2.at].nb){if(!C[w].sea&&!C[w].dungeon&&!G.units.some(u=>u.at===w)){A=w;break}}
for(let i=0;i<4;i++)G.units.push({id:G.nid++,def:'fighter',owner:1,at:A,hp:3,left:0});
G.units.filter(u=>u.owner===2&&u.def==='fighter').forEach(u=>{u.at=A;u.moved=true;u.hp=3});D.perform({a:'allycancel',to:3})});
await H.waitForTimeout(500);await nextPh(S,1);
for(const p of [H,Gp])await p.evaluate(()=>document.getElementById('nextph').click());
await H.waitForTimeout(800);
const arena=p=>p.evaluate(()=>!!document.getElementById('arena'));
let a1=false,a2=false;
for(let i=0;i<30&&!(a1&&a2);i++){await H.waitForTimeout(250);a1=a1||await arena(H);a2=a2||await arena(Gp)}
ok(a1&&a2,'arena opens for both players');
await Gp.screenshot({path:shots+'/arena1.png'});
ok(await Gp.evaluate(()=>document.querySelector('#arena .arhd').getBoundingClientRect().height)>=44,'arena title is the taller size');
ok((await lay(Gp))===lay0,'page layout does not change while the arena is open ('+lay0+' vs '+(await lay(Gp))+')');
// wait for the round menu to show inside the arena for the guest
let bar='';
for(let i=0;i<60&&bar!=='in';i++){await Gp.waitForTimeout(400);bar=await Gp.evaluate(()=>{const b=document.getElementById('rwbar'),a=document.getElementById('arena');if(!b||b.hidden||!b.querySelector('button')||!a)return '';const mw=document.querySelector('.mapwrap').getBoundingClientRect(),hb=document.getElementById('handbar'),hr=hb&&!hb.hidden?hb.getBoundingClientRect():null,q=b.getBoundingClientRect();const hd=a.querySelector('.arhd').getBoundingClientRect();return Math.abs(q.top-hd.top)<=3&&Math.abs(q.height-hd.height)<=2&&Math.abs(q.left-hd.left)<=3?'in':'out'})}
ok(bar==='in','round menu covers the arena title exactly ('+bar+')');
await Gp.screenshot({path:shots+"/arena2.png"});console.log(await Gp.evaluate(()=>{const b=document.getElementById("rwbar"),a=document.getElementById("arena");return JSON.stringify([b.style.cssText,b.className,b.getBoundingClientRect(),a.getBoundingClientRect(),getComputedStyle(b).transform])}));
ok(await arena(H),'host arena stays during the round menu');
// guest retreats: guest arena closes, host keeps it until the roll
const hasRet=await Gp.evaluate(()=>{const b=[...document.querySelectorAll('#rwbar button')].find(b=>/Retreat/.test(b.textContent));if(b){b.click();return 1}return 0});
if(hasRet){
 await Gp.waitForTimeout(900);
 ok(!(await arena(Gp)),'chooser: arena closes when Retreat is chosen');
 ok(await arena(H),'other player: arena stays');
 await Gp.screenshot({path:shots+'/arena3.png'});
 const dest=await Gp.evaluate(()=>{const D=window.RealmDebug(),G=D.G;const b=G.battles.find(x=>!x.done);if(!b)return null;return D.cells[b.at].nb.find(w=>{const c=D.cells[w];return !c.sea&&!c.dungeon&&(c.owner===2||c.owner===0)&&!G.units.some(u=>u.at===w&&u.owner!==2&&!u.dead)})});
 if(dest!=null){const pt=await Gp.evaluate((n)=>{const D=window.RealmDebug(),svg=document.getElementById('map'),p=svg.createSVGPoint();p.x=D.cells[n].p[0];p.y=D.cells[n].p[1];const z=p.matrixTransform(svg.getScreenCTM());return[z.x,z.y]},dest);await Gp.mouse.click(pt[0],pt[1]);
  let seen=[0,0];for(let i=0;i<20&&!(seen[0]&&seen[1]);i++){await H.waitForTimeout(200);for(const [j,p] of [H,Gp].entries())if(await p.evaluate(()=>/tries to retreat/.test((document.getElementById('arena')||{}).textContent||'')))seen[j]=1}
  ok(seen[0]&&seen[1],'retreat roll shows in the arena for both players');
  await H.screenshot({path:shots+'/arena4.png'});
 }
}
for(let i=0;i<30;i++){await H.waitForTimeout(400);if(!(await arena(H))&&!(await arena(Gp)))break}
ok(!(await arena(H))&&!(await arena(Gp)),'arena is gone afterwards');
const bad=errs.filter(e=>!/ERR_FAILED/.test(e));ok(!bad.length,'no page errors '+bad.slice(0,3));
console.log(fails?'FAILED '+fails:'ALL OK');await S.b.close();process.exit(fails?1:0)})()
