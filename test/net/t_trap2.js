const {setup,toPh}=require('./harness');const KINDS=(process.argv[2]||'sinkhole,brambles').split(',');const FILE=process.argv[3];(async()=>{const S=await setup(FILE?{file:FILE}:{});const {H,Gp,errs}=S;
await toPh(S,'Move');
const r=await H.evaluate((K)=>{const D=window.RealmDebug(),G=D.G,C=D.cells;const f=G.units.filter(u=>u.owner===1&&u.def==='fighter');
const from=f[0].at;const prev={};prev[from]=-1;const q=[from];const dist={};dist[from]=0;let tgt=-1;
while(q.length){const c=q.shift();if(dist[c]===3){tgt=c;break}for(const w of C[c].nb){if(prev[w]!==undefined||C[w].sea||C[w].dungeon||G.units.some(u=>u.at===w))continue;prev[w]=c;dist[w]=dist[c]+1;q.push(w)}}
const path=[];let z=tgt;if(tgt<0)return null;while(z!==from){path.unshift(z);z=prev[z]}
G.traps=G.traps||[];K.forEach((k,i)=>{if(k!=='-')G.traps.push({at:path[i],t:k,o:2})});
f.forEach(u=>{u.left=3;u.hp=6});
D.perform({a:'allycancel',to:3});return{from,path,pts:[from,...path].map(n=>C[n].p.map(Math.round))}},KINDS);
console.log(JSON.stringify(r));await H.waitForTimeout(700);
await Gp.evaluate(()=>{window.__trk=[];const t0=performance.now();const f=()=>{const els=[...document.querySelectorAll('[data-tok*="|1|fighter"]')];const e=els[0];if(e){const b=e.getBoundingClientRect();window.__trk.push([Math.round(performance.now()-t0),e.dataset.tok.split('|')[0],Math.round(b.x),Math.round(b.y)])}if(performance.now()-t0<2500)requestAnimationFrame(f)};requestAnimationFrame(f)});
await H.evaluate((r)=>{const D=window.RealmDebug(),G=D.G;const ids={};G.units.filter(u=>u.owner===1&&u.at===r.from&&u.def==='fighter').forEach(u=>ids[u.id]=1);window.__e=D.perform({a:'move',ids,to:r.path[2]})},r);
await Gp.waitForTimeout(2700);
const tr=await Gp.evaluate(()=>window.__trk);let last='';const out=[];for(const t of tr){const k=t.slice(1).join(',');if(k!==last){out.push(t.join(','));last=k}}console.log(out.join(' | ').slice(0,1800));
console.log(await H.evaluate(()=>window.__e),await H.evaluate(()=>JSON.stringify(window.RealmDebug().G.units.filter(u=>u.owner===1&&u.def==='fighter').map(u=>[u.at,u.hp,u.left,u.dead||0,u.stuck]))),await H.evaluate(()=>[...document.querySelectorAll('#log li')].slice(0,6).map(l=>l.textContent).join(' / ')));await S.b.close()})()
