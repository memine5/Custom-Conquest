// Dragging over spaces in a chosen order: the preview line and the real move go through them in that order.
const {setup,toPh}=require('./harness');(async()=>{const S=await setup();const {H}=S;let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
await toPh(S,'Move');
const info=await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G,cells=D.cells;
 const free=n=>!cells[n].sea&&!cells[n].dungeon&&!G.units.some(u=>u.at===n&&u.def!=='castle'&&u.owner!==1)&&!G.units.some(u=>u.at===n&&u.owner!==1);
 let X=-1,T=-1,M=[];
 cells.forEach((c,x)=>{if(X>=0||!free(x)||!G.units.some(u=>u.at===x&&u.owner===1&&u.def==='fighter'))return;
  c.nb.filter(free).forEach(a=>cells[a].nb.forEach(t=>{if(X>=0||t===x||!free(t)||c.nb.includes(t))return;const common=c.nb.filter(m=>free(m)&&cells[m].nb.includes(t));if(common.length>=2){X=x;T=t;M=common}}))});
 return {X,T,M}});
console.log(JSON.stringify(info));
if(info.X<0){console.log('no suitable map, skipping');await S.b.close();process.exit(0)}
const pt=(n)=>H.evaluate((n)=>{const D=window.RealmDebug(),c=D.cells[n];const m=document.getElementById('map');const p=m.createSVGPoint();p.x=c.p[0];p.y=c.p[1];const q=p.matrixTransform(m.getScreenCTM());return{x:q.x,y:q.y}},n);
// start the drag on the fighter token
const tok=await H.evaluate((X)=>{const g=[...document.querySelectorAll('#map g[data-tok]')].find(g=>g.getAttribute('data-tok').startsWith(X+'|1|fighter'));if(!g)return null;const r=g.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}},info.X);
if(!tok){console.log('no fighter token, skipping');await S.b.close();process.exit(0)}
const run=async(mid)=>{
 await H.mouse.move(tok.x,tok.y);await H.mouse.down();
 const pm=await pt(mid),pt2=await pt(info.T);
 await H.mouse.move(tok.x+20,tok.y+20,{steps:3});
 await H.mouse.move(pm.x,pm.y,{steps:8});
 await H.waitForTimeout(180);
 await H.mouse.move(pt2.x,pt2.y,{steps:8});
 await H.waitForTimeout(200);
 const dots=await H.evaluate(()=>[...document.querySelectorAll('.mvpath .mvstop text')].map(t=>t.textContent).join());
 await H.screenshot({path:'/tmp/stops.png'});
 console.log('stop dots:',dots);
 if(!dots||!/^1/.test(dots)){fails++;console.log('FAIL expected numbered stop dots starting at 1, got',dots)}
 const d=await H.evaluate(()=>{const p=document.querySelector('.mvpath path:nth-of-type(2)')||document.querySelector('.mvpath path');return p?p.getAttribute('d'):''});
 await H.mouse.up();await H.waitForTimeout(500);return d};
const mid=info.M[1];
const d=await run(mid);
const px=await H.evaluate((m)=>{const c=window.RealmDebug().cells[m];return c.p[0].toFixed(1)+' '+c.p[1].toFixed(1)},mid);
ok(d.includes(px.split(' ')[0]),'the preview line goes through the space I dragged over: '+px+' in '+d.slice(0,80));
const r=await H.evaluate(()=>{const G=window.RealmDebug().G;const u=G.units.find(u=>u.mv&&u.owner===1);return u&&u.mv.r});
ok(r&&r.includes(mid),'the real move walked through it: '+JSON.stringify(r));
await S.b.close();process.exit(fails?1:0)})()
