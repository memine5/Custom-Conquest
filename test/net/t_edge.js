const {setup}=require('./harness');(async()=>{const S=await setup({ctx:{deviceScaleFactor:2}});const p=S.H;await p.waitForTimeout(800);
const r=await p.evaluate(()=>{const m=document.getElementById('map').getBoundingClientRect();return[m.x,m.y,m.width,m.height]});console.log(r);
await p.screenshot({path:'edge_tl.png',clip:{x:r[0],y:r[1],width:300,height:220}});
await p.screenshot({path:'edge_br.png',clip:{x:r[0]+r[2]-300,y:r[1]+r[3]-220,width:300,height:220}});
console.log(await p.evaluate(()=>{const D=window.RealmDebug();const c=D.cells;let xs=[],ys=[];c.forEach(x=>{const b=x.g&&x.g.querySelector('path.f');if(b){const bb=b.getBBox();xs.push(bb.x,bb.x+bb.width);ys.push(bb.y,bb.y+bb.height)}});return [Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys),document.getElementById('map').getAttribute('viewBox')]}));
await S.b.close()})()
