// A sea battle's arena opens correctly the first time (full box, waves, units inside).
const {setup,toPh,nextPh}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const shots=process.env.SHOTS||'/tmp';
await toPh(S,'Move');
await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G,C=D.cells;
const sea=C.map((c,i)=>i).find(n=>C[n].sea&&C[n].nb.some(w=>C[w].sea));
for(const o of [1,2])G.units.push({id:G.nid++,def:'warship',owner:o,at:sea,hp:5,left:0,moved:true});
G.units.filter(u=>u.owner===3||u.owner===4).forEach(u=>{});D.perform({a:'allycancel',to:3});window.__sea=sea});
await H.waitForTimeout(500);await nextPh(S,1);
for(const p of [H,Gp])await p.evaluate(()=>document.getElementById('nextph').click());
let r=null;
for(let i=0;i<40&&!r;i++){await H.waitForTimeout(250);r=await Gp.evaluate(()=>{const a=document.getElementById('arena');if(!a)return null;const q=a.getBoundingClientRect(),m=document.getElementById('map').getBoundingClientRect();return {w:Math.round(q.width),h:Math.round(q.height),mw:Math.round(m.width),mh:Math.round(m.height),t:Math.round(q.top-m.top),l:Math.round(q.left-m.left),toks:a.querySelectorAll('[data-ar]').length}})}
console.log(JSON.stringify(r));
await Gp.waitForTimeout(700);await Gp.screenshot({path:shots+'/sea1.png'});
ok(!!r,'sea arena opens');
if(r){ok(r.t>=-2&&r.l>=-2&&r.w<=r.mw+2&&r.h<=r.mh+2,'arena sits inside the map');ok(r.toks>=2,'both fleets are shown')}
console.log(errs.slice(0,3));
console.log(fails?'FAILED '+fails:'ALL OK');await S.b.close();process.exit(fails?1:0)})()
