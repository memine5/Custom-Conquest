// The dashed move line starts at the moving token, not at the middle of its space.
const {setup,toPh}=require('./harness');
(async()=>{const S=await setup({});const p=S.H;await p.waitForTimeout(800);await toPh(S,'Move',8);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const t=await p.evaluate(()=>{const D=window.RealmDebug(),G=D.G,cells=D.cells;const u=G.units.find(u=>u.owner===1&&u.def==='fighter');
 const tok=document.querySelector('[data-tok="'+u.at+'|1|fighter"]');const r=tok.getBoundingClientRect();
 let far=null;for(const n of cells[u.at].nb){if(cells[n].sea||cells[n].dungeon)continue;for(const m of cells[n].nb){if(m!==u.at&&!cells[m].sea&&!cells[m].dungeon&&!cells[u.at].nb.includes(m)){far=m;break}}if(far!==null)break}
 const m=document.getElementById('map').getBoundingClientRect();
 return {at:u.at,far,tx:r.x+r.width/2,ty:r.y+r.height/2,fx:m.x+cells[far].p[0]*m.width/1000,fy:m.y+cells[far].p[1]*m.height/640,dx:+tok.getAttribute('data-x'),dy:+tok.getAttribute('data-y'),cc:cells[u.at].p}});
await p.mouse.move(t.tx,t.ty);await p.mouse.down();await p.mouse.move(t.tx+12,t.ty+8,{steps:4});await p.mouse.move(t.fx,t.fy,{steps:12});await p.waitForTimeout(300);
const st=await p.evaluate(()=>{const g=document.querySelector('.mvpath path');return g?g.getAttribute('d').match(/M([\d.]+) ([\d.]+)/).slice(1,3).map(Number):null});
await p.mouse.up();
ok(!!st,'a path preview is drawn while dragging');
if(st){ok(Math.abs(st[0]-t.dx)<0.6&&Math.abs(st[1]-t.dy)<0.6,'line starts at the token ('+t.dx.toFixed(1)+','+t.dy.toFixed(1)+') — got ('+st+')');
 const off=Math.hypot(t.dx-t.cc[0],t.dy-t.cc[1]);console.log('(token is '+off.toFixed(1)+' map units from the space centre)')}
ok(!S.errs.some(e=>!/Failed to load resource/.test(e)),'no page errors');
console.log('fails',fails);await S.b.close();process.exit(fails?1:0)})();
