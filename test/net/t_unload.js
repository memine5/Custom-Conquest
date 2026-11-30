// Units aboard a transporter can be dragged off onto land (they used to be undraggable).
const {setup,toPh}=require('./harness');
(async()=>{const S=await setup({});const p=S.H;await p.waitForTimeout(800);await toPh(S,'Move',8);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const info=await p.evaluate(()=>{const D=window.RealmDebug(),G=D.G,cells=D.cells;
 const add=(def,a,o)=>{const u={id:G.nid++,def,owner:o,at:a,hp:def==='foot'?1:3,left:3};G.units.push(u);return u};
 let Sx=-1,Lx=-1;cells.forEach((c,i)=>{if(Sx>=0||!c.sea)return;const l=c.nb.find(n=>!cells[n].sea&&!cells[n].dungeon&&!G.units.some(u=>u.at===n));if(l!==undefined&&!G.units.some(u=>u.at===i)){Sx=i;Lx=l}});
 const ship=add('warship',Sx,1);const ps=[add('foot',Sx,1),add('foot',Sx,1)];ps.forEach(q=>q.on=ship.id);
 window.RealmSim().render();return {Sx,Lx,ship:ship.id,ps:ps.map(q=>q.id)}});
await p.waitForTimeout(600);
const pos=await p.evaluate((i)=>{const tok=document.querySelector('[data-tok="'+i.Sx+'|1|foot"]');const r=tok.getBoundingClientRect();const lc=window.RealmDebug().cells[i.Lx];const m=document.getElementById('map').getBoundingClientRect();
 return {fx:r.x+r.width/2,fy:r.y+r.height/2,lx:m.x+lc.p[0]*m.width/1000,ly:m.y+lc.p[1]*m.height/640}},info);
await p.mouse.move(pos.fx,pos.fy);await p.mouse.down();await p.mouse.move(pos.fx+15,pos.fy+10,{steps:4});await p.mouse.move(pos.lx,pos.ly,{steps:12});await p.mouse.up();await p.waitForTimeout(1500);
const after=await p.evaluate(i=>window.RealmDebug().G.units.filter(u=>i.ps.includes(u.id)).map(u=>({at:u.at,on:u.on})),info);
ok(after.every(u=>u.at===info.Lx&&!u.on),'both passengers dragged from the boat onto land '+JSON.stringify(after));
const boat=await p.evaluate(i=>{const b=window.RealmDebug().G.units.find(u=>u.id===i.ship);return b.at},info);
ok(boat===info.Sx,'the boat stays where it was');
ok(!S.errs.some(e=>!/Failed to load resource/.test(e)),'no page errors '+JSON.stringify(S.errs.filter(e=>!/Failed to load resource/.test(e)).slice(0,3)));
console.log('fails',fails);await S.b.close();process.exit(fails?1:0)})();
