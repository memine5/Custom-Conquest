// Request KA online: the host has the figures (Enhanced visuals), the guest the emojis. Moves, arrivals, a battle with every kind of unit and one in a dungeon: the same result on both screens, no errors, nobody waits long for the other.
// SHOTS=dir for pictures
const {setup,toPh}=require('./harness');
(async()=>{const S=await setup();const {H,Gp,b,errs}=S;let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};const shot=(p,n)=>process.env.SHOTS&&p.screenshot({path:process.env.SHOTS+'/'+n+'.png'});
const set=(p,v)=>p.evaluate(v=>{RealmSettings.open();const s=document.getElementById('set-enh');s.checked=v;s.dispatchEvent(new Event('change'));RealmSettings.close()},v);await set(H,true);await set(Gp,false);
ok(await H.evaluate(()=>RealmEnhanced.on())&&!await Gp.evaluate(()=>RealmEnhanced.on()),'the host has figures, the guest does not');
await toPh(S,'Move');
const J=await H.evaluate(()=>{const D=RealmDebug(),G=D.G,C=D.cells;G.fogOn=false;G.hideUnits=false;G.units=G.units.filter(u=>u.def==='castle');const L=i=>!C[i].sea&&!C[i].dungeon&&!C[i].cap;
 const a=C.findIndex((c,i)=>L(i)&&c.nb.some(x=>L(x)&&C[x].nb.some(y=>L(y)&&y!==i&&!c.nb.includes(y)))),m=C[a].nb.find(x=>L(x)&&C[x].nb.some(y=>L(y)&&y!==a&&!C[a].nb.includes(y))),z=C[m].nb.find(y=>L(y)&&y!==a&&!C[a].nb.includes(y));window.__J=[a,m,z];
 const add=(def,owner,at,n,x)=>{for(let i=0;i<n;i++)G.units.push(Object.assign({id:G.nid++,def,owner,at,hp:1,left:3},x))};
 add('foot',1,a,5);add('fighter',1,a,4);add('siege',1,a,2,{hp:2});add('general',1,a,1,{hp:5});add('foot',2,z,6);add('monster',2,z,2,{hp:2});add('dragon',2,z,1,{hp:3});add('hydra',2,z,1,{hp:5});D.perform({a:'give',zone:0,owner:C[0].owner});return window.__J});
await H.waitForTimeout(900);ok(await H.evaluate(()=>document.querySelectorAll('.figtok').length>=8)&&await Gp.evaluate(()=>!document.querySelector('.figtok')),'figures on one screen, tokens on the other');
await H.evaluate(()=>{const D=RealmDebug(),G=D.G,[a,m,z]=__J;for(const [k,f] of [[1,a],[2,z]])D.applyIntent(k,{a:'move',ids:Object.fromEntries(G.units.filter(u=>u.at===f&&u.owner===k).map(u=>[u.id,true])),to:m});D.perform({a:'give',zone:0,owner:D.cells[0].owner})});
await H.waitForTimeout(500);ok(await H.evaluate(()=>RealmFigMove.st.acts.length>0),'the figures walk');await shot(H,'fig-move');await shot(Gp,'emo-move');
await H.waitForFunction(()=>!RealmFigMove.st.acts.length,null,{timeout:8000});
for(const p of [H,Gp])await p.evaluate(()=>{window.__q=0;setInterval(()=>{const f=document.querySelector('#rwbar:not([hidden]) .ftgo');if(f&&!f.disabled&&f.getClientRects().length)f.click();const q=document.querySelector('#arena .arpkopt');if(q){__q++;q.dispatchEvent(new MouseEvent('click',{bubbles:true}))}},250)});
await toPh(S,'Combat');const T=Date.now();let snap=0;const done={};
while(Date.now()-T<100000){await H.waitForTimeout(200);if(snap<3&&await H.evaluate(()=>!!document.querySelector('#arena .figtok'))){snap++;await H.waitForTimeout(900);await shot(H,'fig-battle'+snap);await shot(Gp,'emo-battle'+snap)}
 for(const [p,k] of [[H,'H'],[Gp,'G']]){const s=await p.evaluate(()=>{const D=RealmDebug(),G=D.G;if(G.cs==='prep'){const x=document.getElementById('nextph');x&&!x.hidden&&!x.__c&&(x.__c=1,x.click())}const s=RealmAnim().state();return G.battles.length>0&&!G.battles.some(b=>!b.done)&&!s.ABUSY&&!s.AQ.length&&!document.getElementById('arena')});if(s&&!done[k])done[k]=Date.now()-T}if(done.H&&done.G)break}
console.log('battle over on the host after',done.H,'ms, on the guest after',done.G,'ms');ok(done.H&&done.G,'the battle ended on both screens');ok(Math.abs(done.H-done.G)<15000,'about at the same time');
const sig=p=>p.evaluate(()=>RealmDebug().G.units.filter(u=>u.at===__M).map(u=>u.owner+u.def+u.hp).sort().join());for(const p of [H,Gp])await p.evaluate(m=>window.__M=m,J[1]);await H.waitForTimeout(600);const [x,y]=[await sig(H),await sig(Gp)];ok(x===y&&x.length>0,'the same units live on both screens: '+x);
const f=await H.evaluate(()=>({n:RealmFigBattle.st.n,e:[RealmFigBattle.st.err,RealmFigMove.st.err].map(e=>e&&e.stack)}));ok(f.n>5&&!f.e[0]&&!f.e[1],'attacks were acted out without an error '+JSON.stringify(f));
const E=errs.filter(e=>!/Failed to load resource/.test(e));ok(!E.length,'no page errors '+E.slice(0,3));await b.close();console.log(bad?'FAILS '+bad:'PASS');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
