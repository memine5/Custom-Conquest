const {setup,toPh}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
await toPh(S,'Move');await Gp.waitForTimeout(600);
const r=await Gp.evaluate(()=>{const D=window.RealmDebug(),G=D.G,C=D.cells;const f=G.units.find(u=>u.owner===2&&u.def==='fighter');
const prev={},dist={};prev[f.at]=-1;dist[f.at]=0;const q=[f.at];let tgt=-1;while(q.length){const c=q.shift();if(dist[c]===3){tgt=c;break}for(const w of C[c].nb){if(prev[w]!==undefined||C[w].sea||C[w].dungeon||G.units.some(u=>u.at===w))continue;prev[w]=c;dist[w]=dist[c]+1;q.push(w)}}
const svg=document.getElementById('map'),pt=svg.createSVGPoint();const sp=n=>{pt.x=C[n].p[0];pt.y=C[n].p[1];const z=pt.matrixTransform(svg.getScreenCTM());return[z.x,z.y]};
const t=document.querySelector('[data-tok^="'+f.at+'|2|fighter"]').getBoundingClientRect();return{x:t.x+t.width/2,y:t.y+t.height/2,d:sp(tgt),tgt}});
await Gp.mouse.move(r.x,r.y);await Gp.mouse.down();for(let i=1;i<=14;i++){await Gp.mouse.move(r.x+(r.d[0]-r.x)*i/14,r.y+(r.d[1]-r.y)*i/14);await Gp.waitForTimeout(25)}
await Gp.waitForTimeout(200);await Gp.screenshot({path:'path_drag.png'});
await Gp.mouse.up();
for(let i=0;i<3;i++){await H.waitForTimeout(250);await H.screenshot({path:'path_h'+i+'.png'})}
console.log(errs.filter(e=>!/ERR_FAILED/.test(e)).slice(0,5));await S.b.close()})()
