const {setup,toPh}=require('./harness');const KINDS=(process.argv[2]||'sinkhole,brambles').split(',');(async()=>{const S=await setup();const {H,Gp,errs}=S;
await toPh(S,'Move');
const r=await H.evaluate((K)=>{const D=window.RealmDebug(),G=D.G,C=D.cells;const f=G.units.filter(u=>u.owner===1&&u.def==='fighter');
// BFS 3-step land path from fighter cell avoiding units
const from=f[0].at;const prev={};prev[from]=-1;const q=[from];const dist={};dist[from]=0;let tgt=-1;
while(q.length){const c=q.shift();if(dist[c]===3){tgt=c;break}for(const w of C[c].nb){if(prev[w]!==undefined||C[w].sea||C[w].dungeon||G.units.some(u=>u.at===w))continue;prev[w]=c;dist[w]=dist[c]+1;q.push(w)}}
const path=[];let z=tgt;while(z!==from){path.unshift(z);z=prev[z]}
G.traps=G.traps||[];G.traps.push({at:path[0],t:K[0],o:2});if(K[1])G.traps.push({at:path[1],t:K[1],o:2});
f.forEach(u=>u.left=3);G.units.push({id:G.nid++,def:'foot',owner:1,at:from,hp:1,left:3});G.units.push({id:G.nid++,def:'foot',owner:1,at:from,hp:1,left:3});
D.perform({a:'allycancel',to:3});return{from,path}},KINDS);
console.log(r);await H.waitForTimeout(700);
await H.evaluate((r)=>{const D=window.RealmDebug(),G=D.G;const ids={};G.units.filter(u=>u.owner===1&&u.at===r.from&&u.def!=='castle').forEach(u=>ids[u.id]=1);window.__e=D.perform({a:'move',ids,to:r.path[2]})},r);
for(let i=0;i<14;i++){await Gp.waitForTimeout(170);await Gp.screenshot({path:'trap'+i+'.png'})}
console.log(await H.evaluate(()=>window.__e),await H.evaluate(()=>JSON.stringify(window.RealmDebug().G.units.filter(u=>u.owner===1&&u.def!=='castle').map(u=>[u.def,u.at,u.left,u.dead||0,u.mv&&u.mv.r]))));
console.log(await H.evaluate(()=>[...document.querySelectorAll('#log li')].slice(0,6).map(l=>l.textContent).join('\n')));
console.log(errs.filter(e=>!/ERR_FAILED/.test(e)).slice(0,5));await S.b.close()})()
