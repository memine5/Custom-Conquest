const {setup,toPh,info}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
await toPh(S,'Move');
const r=await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G,C=D.cells;
// find land cell A with >=2 land neighbours B,C free
let A=-1,nbs=[];for(let i=0;i<C.length;i++){const c=C[i];if(c.sea||c.dungeon||G.units.some(u=>u.at===i))continue;const n=c.nb.filter(w=>!C[w].sea&&!C[w].dungeon&&!G.units.some(u=>u.at===w));if(n.length>=3){A=i;nbs=n;break}}
const add=(def,o,at,mv)=>{const u={id:G.nid++,def,owner:o,at,hp:def==='monster'?1:1,left:0,moved:!!mv};G.units.push(u);return u};
add('monster',2,A,true);add('monster',2,A,true);add('foot',1,A);add('foot',1,nbs[0]);add('foot',1,nbs[1]);
D.perform({a:'allycancel',to:3});return{A,nbs}});
console.log(r);await H.waitForTimeout(600);
const {nextPh}=require('./harness');await nextPh(S,1);console.log(await info(H));
for(let i=0;i<15;i++){const left=await H.evaluate(()=>(window.RealmDebug().G.battles||[]).filter(b=>!b.done).length);if(!left)break;await Gp.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/^(Roll round|Press the attack)/.test(b.textContent.trim())&&b.offsetParent&&!b.disabled);if(b)b.click()});await H.waitForTimeout(1500);if(await H.evaluate(()=>(window.RealmDebug().G.amokQ||[]).length))break}
await Gp.waitForTimeout(3000);
console.log('Q',await H.evaluate(()=>JSON.stringify(window.RealmDebug().G.amokQ)),await Gp.evaluate(()=>{const b=document.getElementById('amokbar');return b&&!b.hidden?b.textContent:'none'}),await H.evaluate(()=>{const b=document.getElementById('amokbar');return b&&!b.hidden?b.textContent:'none'}));
await Gp.screenshot({path:'amok1.png'});
console.log('next err',await H.evaluate(()=>window.RealmDebug().perform({a:'next'})));
await Gp.evaluate(()=>{const b=document.querySelector('#amokbar .amr button');b&&b.click()});await Gp.waitForTimeout(1500);
console.log(await H.evaluate(()=>{const G=window.RealmDebug().G;return JSON.stringify({q:G.amokQ,b:G.battles.map(b=>[b.at,b.done,b.att]),m:G.units.filter(u=>u.def==='monster').map(u=>[u.at,u.dead])})}));
await Gp.screenshot({path:'amok2.png'});
console.log(errs.filter(e=>!/ERR_FAILED/.test(e)).slice(0,5));await S.b.close()})()
