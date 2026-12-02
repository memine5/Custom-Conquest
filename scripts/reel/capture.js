// Captures short in-game clips (JPEG frames) of the newest visual changes for the Recent Changes Reel artifact.
// Usage: PW_CHROMIUM=/opt/pw-browsers/chromium node scripts/reel/capture.js <out.json> [clip,clip,...]
// Needs dist/index.html built. Edit the CLIPS table below for each batch of visual changes, then run scripts/reel/build.js.
const {setup,nextPh,toPh}=require('../../test/net/harness');
const fs=require('fs');
const out=process.argv[2]||'reel.json',only=(process.argv[3]||'').split(',').filter(Boolean);
async function rec(p,ms,clip,q){const fr=[],t0=Date.now();while(Date.now()-t0<ms){fr.push((await p.screenshot(Object.assign({type:'jpeg',quality:q||45},clip?{clip}:{}))).toString('base64'))}return{ms:Math.round((Date.now()-t0)/fr.length),frames:fr}}
const CLIPS={
 async battle(S){const H=S.H;await toPh(S,'Move');
  await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G;let best=-1,by=1e9;D.cells.forEach((c,i)=>{if(!c.sea&&!c.dungeon&&c.p[1]<by&&!G.units.some(u=>u.at===i)){by=c.p[1];best=i}});
   G.units.filter(u=>u.owner===2&&u.def==='fighter').forEach(u=>u.at=best);G.units.filter(u=>u.owner===1&&u.def==='fighter').forEach(u=>{u.at=best;u.moved=true});
   [1,2].forEach(o=>G.units.push({id:G.nid++,def:'fighter',owner:o,at:best,hp:3,left:0,ph:1}));D.perform({a:'allycancel',to:3})});
  await H.waitForTimeout(600);await nextPh(S,1);await H.waitForTimeout(500);
  const go=nextPh(S,1).catch(()=>{});await H.waitForTimeout(150);const r=await rec(H,6500,null);await go;return{title:'Battle start',text:'Tokens glide into their lines once the camera has zoomed in; after about a second the illusory copies pop in smoke, then the shaped dice roll.',...r}},
 async surge(S){const p=S.H;await toPh(S,'Move',8);
  await p.evaluate(()=>{const D=window.RealmDebug(),G=D.G,cells=D.cells;const L=n=>!cells[n].sea&&!cells[n].dungeon;G.units=G.units.filter(u=>u.owner===9||u.def==='castle');
   let best=null;cells.forEach((c,y)=>{if(!L(y)||G.units.some(u=>u.at===y))return;const nb=c.nb.filter(n=>L(n)&&!G.units.some(u=>u.at===n));if(nb.length>=3&&(!best||nb.length>best.nb.length))best={y,nb,z:nb[0]}});
   G.fx=G.fx||{};G.fx.razor={2:G.turn};const add=(def,a,o,l)=>{const u={id:G.nid++,def,owner:o,at:a,hp:def==='foot'?1:def==='castle'?5:3,left:l};G.units.push(u);return u};
   const T=best.nb.filter(n=>n!==best.z&&!cells[n].nb.includes(best.z));for(let i=0;i<3&&T.length;i++)add('castle',T[i%T.length],2,0);
   const ids={};for(let i=0;i<6;i++){const u=add('foot',best.z,1,3);ids[u.id]=true}window.RealmSim().render();window.__r=D.perform({a:'move',ids,to:best.y})});
  const r=await rec(p,3800,null);return{title:'Storm surge',text:'One swell rolls out from the surging castles and sweeps over the target; the damage lands as it hits.',...r}},
 async town(S){const p=S.H;await p.waitForTimeout(500);const n=await p.evaluate(()=>{const D=window.RealmDebug(),G=D.G,I=window.RealmIllusion();G.sandbox=false;G.city={lv:[0,2,0,0,0],t:[0,0,0,0,0],sp:[0,0,0,0,0],sg:[0,0,0,0,0]};
   const hl=I.cityHome(1),cp=D.cells.findIndex(c=>c.cap===1);const ns=[cp].concat(hl).map(i=>D.cells[i].p);const xs=ns.map(a=>a[0]),ys=ns.map(a=>a[1]);const w=Math.max(...xs)-Math.min(...xs)+120;const h=w*0.64;const m=document.getElementById('map');
   window.__vb=[Math.min(...xs)-60,(Math.min(...ys)+Math.max(...ys))/2-h/2,w,h];m.setAttribute('viewBox',window.__vb.join(' '));return hl.length});
  const fr=[];for(let k=0;k<=n;k++){await p.evaluate(k=>{const D=window.RealmDebug(),G=D.G,I=window.RealmIllusion();G.city.sp[1]=k;I.cityDraw();document.getElementById('map').setAttribute('viewBox',window.__vb.join(' '))},k);await p.waitForTimeout(250);fr.push((await p.screenshot({type:'jpeg',quality:50})).toString('base64'))}
  return{title:'Town spread',text:'The capital’s town grows over one more homeland space every round, until the whole homeland is covered.',ms:700,frames:fr}},
 async regions(S){const p=S.H;await p.waitForTimeout(600);const f=(await p.screenshot({type:'jpeg',quality:60})).toString('base64');return{title:'Region drawings',text:'The drawings on each region follow its colour: greens grow trees, sand gets dunes, greys are rock.',ms:1000,frames:[f]}},
 async discard(S){const p=S.H;await toPh(S,'Move',8);await p.evaluate(()=>{const D=window.RealmDebug(),G=D.G,dk=window.RealmCards.get().decks.find(d=>/nature/i.test(d.name));D.perform({a:'deck',deck:dk.id});G.cards.hand[1]=['nature-forage'];window.RealmSim().render()});await p.waitForTimeout(700);
  const clk=p.locator('button:has-text("Discard")').first().click();await p.waitForTimeout(80);const r=await rec(p,3200,{x:0,y:400,width:560,height:300});return{title:'Nature discard',text:'Nature cards fall apart into pink petals that sway down when discarded.',...r}},
 async roads(S){const p=S.H;await toPh(S,'Move',8);
  const ok=await p.evaluate(()=>{const D=window.RealmDebug(),G=D.G,cells=D.cells;const cap=cells.findIndex(c=>c.cap===1);let far=cap,seen={[cap]:0},q=[cap];while(q.length){const c=q.shift();cells[c].nb.forEach(w=>{if(seen[w]===undefined&&!cells[w].dungeon&&cells[w].owner===1){seen[w]=seen[c]+1;q.push(w)}})}
   Object.keys(seen).forEach(k=>{if(seen[k]>seen[far]&&!cells[k].sea)far=+k});G.units.push({id:G.nid++,def:'castle',owner:1,at:far,hp:3,left:0});
   G.cards.hand[1]=['stone-stone-roads'];const dk=window.RealmCards.get().decks.find(d=>/stone/i.test(d.name));if(dk)D.perform({a:'deck',deck:dk.id});G.cards.hand[1]=['stone-stone-roads'];
   const ps=[cap,far].map(i=>cells[i].p);const w=Math.abs(ps[0][0]-ps[1][0])+160,h=Math.max(w*0.64,Math.abs(ps[0][1]-ps[1][1])+120),m=document.getElementById('map');window.__vb=[(ps[0][0]+ps[1][0])/2-w/2,(ps[0][1]+ps[1][1])/2-h/2,w,h];
   return D.perform({a:'playfx',i:0,p:{},as:1})});
  await p.evaluate(()=>document.getElementById('map').setAttribute('viewBox',window.__vb.join(' ')));
  const r=await rec(p,5200,null);return{title:'Stone Roads',text:'Hammers pound the road into place from the capital out to each target.',ok:String(ok),...r}}
};
(async()=>{const res={};for(const k of Object.keys(CLIPS)){if(only.length&&!only.includes(k))continue;const S=await setup({ctx:{viewport:k==='discard'?{width:1000,height:700}:{width:800,height:520}}});try{res[k]=await CLIPS[k](S);console.log(k,res[k].frames.length,'frames',res[k].ms+'ms',res[k].ok||'')}catch(e){console.log(k,'ERR',e.message)}await S.b.close()}
 fs.writeFileSync(out,JSON.stringify(res));console.log('written',out,(fs.statSync(out).size/1e6).toFixed(1)+'MB')})();
