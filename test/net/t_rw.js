const {setup,nextPh,toPh,info}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
await toPh(S,'Move');
// big guest army attacks host space so multi-round battle; guest has retreat options
await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G,C=D.cells;const g2=G.units.find(u=>u.owner===2&&u.def==='fighter');
let A=-1;for(const w of C[g2.at].nb){if(!C[w].sea&&!C[w].dungeon&&!G.units.some(u=>u.at===w)){A=w;break}}
for(let i=0;i<4;i++)G.units.push({id:G.nid++,def:'fighter',owner:1,at:A,hp:3,left:0});
G.units.filter(u=>u.owner===2&&u.def==='fighter').forEach(u=>{u.at=A;u.moved=true;u.hp=3});window.__A=A;D.perform({a:'allycancel',to:3})});
await H.waitForTimeout(500);await nextPh(S,1);
for(const p of [H,Gp])await p.evaluate(()=>document.getElementById('nextph').click());
await H.waitForTimeout(800);
const st=async()=>H.evaluate(()=>{const G=window.RealmDebug().G;return JSON.stringify({cs:G.cs,rw:G.rwin,b:(G.battles||[]).map(b=>[b.at,b.done,b.round,b.sides])})});
console.log(await st());
for(let i=0;i<20;i++){await Gp.waitForTimeout(500);const v=await Gp.evaluate(()=>{const b=document.getElementById('rwbar');return b&&!b.hidden?b.textContent:''});if(v){console.log('guest bar:',v);break}}
console.log('host bar:',await H.evaluate(()=>{const b=document.getElementById('rwbar');return b&&!b.hidden?b.textContent:''}));
await Gp.screenshot({path:'rw1.png'});
console.log('ready blocked:',await H.evaluate(()=>window.RealmDebug().perform({a:'ready'})));
// fight on once
await Gp.evaluate(()=>{const b=[...document.querySelectorAll('#rwbar button')].find(b=>/Fight on/.test(b.textContent));b&&b.click()});
await H.waitForTimeout(600);await H.evaluate(()=>{const b=[...document.querySelectorAll('#rwbar button')].find(b=>/Fight on/.test(b.textContent));b&&b.click()});await H.waitForTimeout(800);console.log(await st());
for(let i=0;i<30;i++){await Gp.waitForTimeout(500);const v=await Gp.evaluate(()=>{const b=document.getElementById('rwbar');return b&&!b.hidden&&b.querySelector('button')?b.textContent:''});if(v){console.log('guest bar2:',v);break}}
// retreat
const bt=await Gp.evaluate(()=>{const b=[...document.querySelectorAll('#rwbar button')].find(b=>/Retreat/.test(b.textContent));if(b){b.click();return 1}return 0});
await Gp.waitForTimeout(600);await Gp.screenshot({path:'rw2.png'});
if(bt){const r=await Gp.evaluate(()=>{const D=window.RealmDebug(),G=D.G,C=D.cells;const b=G.battles.find(x=>!x.done);const o=D.api.pres?null:null;return b?b.at:null});
 const dest=await Gp.evaluate(()=>{const D=window.RealmDebug(),G=D.G;const b=G.battles.find(x=>!x.done);if(!b)return null;return D.cells[b.at].nb.find(w=>{const c=D.cells[w];return !c.sea&&!c.dungeon&&(c.owner===2||c.owner===0)&&!G.units.some(u=>u.at===w&&u.owner!==2&&!u.dead)})});
 console.log('dest',dest);if(dest!=null){const pt=await Gp.evaluate((n)=>{const D=window.RealmDebug(),svg=document.getElementById('map'),p=svg.createSVGPoint();p.x=D.cells[n].p[0];p.y=D.cells[n].p[1];const z=p.matrixTransform(svg.getScreenCTM());return[z.x,z.y]},dest);await Gp.mouse.click(pt[0],pt[1])}}
await H.waitForTimeout(1500);console.log(await st());
console.log(await H.evaluate(()=>[...document.querySelectorAll('#log li')].slice(0,6).map(l=>l.textContent).join('\n')));
console.log(errs.filter(e=>!/ERR_FAILED/.test(e)).slice(0,5));await S.b.close()})()
