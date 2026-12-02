// Dragging a stack: left = whole stack, right = one, Shift = half, Shift+right = all but one.
const {setup,toPh}=require('./harness');
(async()=>{const S=await setup({});const p=S.H;await p.waitForTimeout(800);await toPh(S,'Move',8);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const gestures=[{name:'left drag',button:'left',shift:false,want:10},{name:'right drag',button:'right',shift:false,want:1},
  {name:'Shift + left drag',button:'left',shift:true,want:5},{name:'Shift + right drag',button:'right',shift:true,want:9}];
for(const g of gestures){
  const info=await p.evaluate(()=>{const D=window.RealmDebug(),G=D.G,cells=D.cells;
    G.units=G.units.filter(u=>u.owner===9||u.def==='castle');const L=n=>!cells[n].sea&&!cells[n].dungeon;
    let X=-1,Y=-1;cells.forEach((c,x)=>{if(X>=0||!L(x)||G.units.some(u=>u.at===x))return;const y=c.nb.find(n=>L(n)&&!G.units.some(u=>u.at===n));if(y!==undefined){X=x;Y=y}});
    for(let i=0;i<10;i++)G.units.push({id:G.nid++,def:'foot',owner:1,at:X,hp:1,left:3});
    window.RealmSim().render();
    const m=document.getElementById('map').getBoundingClientRect();const tok=document.querySelector('[data-tok="'+X+'|1|foot"]').getBoundingClientRect();
    return {X,Y,tx:tok.x+tok.width/2,ty:tok.y+tok.height/2,dx:m.x+cells[Y].p[0]*m.width/1000,dy:m.y+cells[Y].p[1]*m.height/640}});
  await p.waitForTimeout(300);
  if(g.shift)await p.keyboard.down('Shift');
  await p.mouse.move(info.tx,info.ty);await p.mouse.down({button:g.button});await p.mouse.move(info.tx+14,info.ty+9,{steps:4});
  const ghost=await p.evaluate(()=>{const gh=document.querySelector('.dragghost text.lbl');return gh?gh.textContent:'(no number)'});
  await p.mouse.move(info.dx,info.dy,{steps:12});await p.mouse.up({button:g.button});
  if(g.shift)await p.keyboard.up('Shift');
  await p.waitForTimeout(900);
  const got=await p.evaluate(i=>({at:window.RealmDebug().G.units.filter(u=>u.at===i.Y&&u.owner===1&&u.def==='foot').length,left:window.RealmDebug().G.units.filter(u=>u.at===i.X&&u.owner===1&&u.def==='foot').length}),info);
  ok(got.at===g.want&&got.left===10-g.want,g.name+': '+got.at+' units moved, '+got.left+' stayed (wanted '+g.want+')');
  ok(g.want===1?ghost==='(no number)':ghost===g.want+'×',g.name+': the drag preview showed "'+ghost+'"');
}
const errs=S.errs.filter(e=>!/Failed to load resource/.test(e));ok(!errs.length,'no page errors '+JSON.stringify(errs.slice(0,3)));
console.log('fails',fails);await S.b.close();process.exit(fails?1:0)})();
