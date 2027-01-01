// Request KC online, both screens with figures: the host has cardboard copies and masked units, the guest sees normal units and is sent no hint. A copy that is hit, one in a battle and a mask that falls play on both screens; the battle is not longer.
// SHOTS=dir for pictures
const {setup,toPh}=require('./harness');
(async()=>{const S=await setup();const {H,Gp,b,errs}=S;let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};
const seq=async(n,k,dt,sel)=>{if(!process.env.SHOTS)return;for(let i=0;i<k;i++){await Promise.all([[H,'H'],[Gp,'G']].map(async([p,q])=>{const c=await p.evaluate(sel=>{const e=document.querySelector(sel||'.mapwrap');if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}},sel);if(c)await p.screenshot({path:process.env.SHOTS+'/dis-'+n+q+i+'.png',clip:c})}));await H.waitForTimeout(dt)}};
const set=(p,v)=>p.evaluate(v=>{RealmSettings.open();const s=document.getElementById('set-enh');s.checked=v;s.dispatchEvent(new Event('change'));RealmSettings.close()},v);await set(H,true);await set(Gp,true);
await toPh(S,'Move');const commit=()=>H.evaluate(()=>{const D=RealmDebug();D.perform({a:'give',zone:0,owner:D.cells[0].owner})});
await H.evaluate(()=>{const D=RealmDebug(),G=D.G,C=D.cells;G.fogOn=false;G.hideUnits=false;G.units=G.units.filter(u=>u.def==='castle');const L=i=>!C[i].sea&&!C[i].dungeon&&!C[i].cap;
 const a=C.findIndex((c,i)=>L(i)&&c.nb.some(x=>L(x)&&C[x].nb.some(y=>L(y)&&y!==i&&!c.nb.includes(y)))),m=C[a].nb.find(x=>L(x)&&C[x].nb.some(y=>L(y)&&y!==a&&!C[a].nb.includes(y))),z=C[m].nb.find(y=>L(y)&&y!==a&&!C[a].nb.includes(y));window.__J=[a,m,z];
 const add=(def,owner,at,n,x)=>{for(let i=0;i<n;i++)G.units.push(Object.assign({id:G.nid++,def,owner,at,hp:1,left:3},x))};
 add('foot',1,a,2);add('foot',1,a,2,{ph:1});add('monster',1,a,1,{ph:1});add('wizard',1,a,1,{gl:'dragon'});add('abvessel',1,a,1,{hp:4,gl:'foot'});add('fighter',2,z,3);add('siege',2,z,1)});
await commit();await H.waitForTimeout(700);
const J=await H.evaluate(()=>__J),toks=p=>p.evaluate(a=>[...document.querySelectorAll('.figtok[data-tok^="'+a+'|"]')].map(t=>[t.getAttribute('data-tok').split('|')[2],t.getAttribute('data-fk').replace(/^f\|/,'').replace(/#\w+/,'')].join(' = ')).sort(),J[0]);
const h=await toks(H),g=await toks(Gp);console.log('host ',h.join('; '));console.log('guest',g.join('; '));
ok(h.some(x=>/^foot~ph.*\|cut/.test(x))&&h.some(x=>/^monster~ph.*\|cut/.test(x))&&h.some(x=>/^wizard~gdragon.*\|mdragon/.test(x))&&h.some(x=>/^abvessel~gfoot.*\|mfoot/.test(x)),'the owner sees cardboard and masks');
ok(!(await H.evaluate(()=>document.querySelectorAll('.figtok .ilhat,.figtok .ildis').length)),'no hat and no badge on figures');
ok(g.length&&!g.some(x=>/cut|\|m|~/.test(x))&&g.some(x=>/^dragon = dragon/.test(x)),'the other player sees normal units');
ok(!/"(ph|gl|phx|glr|ilmk)":/.test(await Gp.evaluate(()=>{const G=RealmDebug().G;return JSON.stringify({u:G.units,m:G.ilmk?{ilmk:1}:0})})),'and gets no hint in the data');
await seq('map',1,0);
/* moving */
await H.evaluate(()=>{const D=RealmDebug(),G=D.G,[a,m]=__J;const ids={};G.units.filter(u=>u.at===a&&u.def==='monster').forEach(u=>ids[u.id]=true);D.applyIntent(1,{a:'move',ids,to:m})});await commit();const mvd=await Promise.all([H,Gp].map(p=>p.waitForFunction(()=>RealmFigMove.st.acts.some(a=>a.move),null,{timeout:3000,polling:30}).then(()=>1,()=>0)));ok(mvd.join()==='1,1','a copy moves on both screens '+mvd);await seq('move',3,150);
for(const p of [H,Gp])await p.waitForFunction(()=>!RealmFigMove.st.acts.length,null,{timeout:8000});
/* hit outside a battle */
await H.evaluate(()=>{const D=RealmDebug(),G=D.G,u=G.units.find(u=>u.ph&&u.def==='monster');RealmIllusion().dealHit({u:G.units.find(x=>x.owner===2),n:6},u,[],1)});await commit();await H.waitForTimeout(150);
ok(await H.evaluate(()=>RealmDisguise.st.n===1)&&await Gp.evaluate(()=>RealmDisguise.st.n===1),'a copy that is hit tips over on both screens');await seq('tip',9,60);
/* a mask falls */
await H.evaluate(()=>{const D=RealmDebug(),G=D.G,u=G.units.find(u=>u.def==='abvessel');RealmDisguise.note(u);delete u.gl});await commit();await H.waitForTimeout(250);
const dr=[await H.evaluate(()=>RealmDisguise.st.drops),await Gp.evaluate(()=>RealmDisguise.st.drops)];ok(dr.join()==='1,1','the mask falls on both screens '+dr);await seq('mask',9,60);
/* a battle */
await H.evaluate(()=>{const D=RealmDebug(),G=D.G,[a,m,z]=__J;for(const [k,f] of [[1,a],[2,z]])D.applyIntent(k,{a:'move',ids:Object.fromEntries(G.units.filter(u=>u.at===f&&u.owner===k).map(u=>[u.id,true])),to:m})});await commit();await H.waitForTimeout(400);
for(const p of [H,Gp]){await p.waitForFunction(()=>!RealmFigMove.st.acts.length,null,{timeout:9000});await p.evaluate(()=>{window.__q=0;setInterval(()=>{const f=document.querySelector('#rwbar:not([hidden]) .ftgo');if(f&&!f.disabled&&f.getClientRects().length)f.click();const q=document.querySelector('#arena .arpkopt');if(q){__q++;q.dispatchEvent(new MouseEvent('click',{bubbles:true}))}},250)})}
await toPh(S,'Combat');const T=Date.now(),done={},seen={};let shot=0;
while(Date.now()-T<90000){await H.waitForTimeout(60);
 if(!shot&&await H.evaluate(()=>!!document.querySelector('#arena .figtok'))&&await Gp.evaluate(()=>!!document.querySelector('#arena .figtok'))){shot=1;for(const [p,k] of [[H,'H'],[Gp,'G']])seen[k]=await p.evaluate(()=>Object.values(RealmArena.state().tok).map(T=>T.e.o+T.e.d+(T.e.xc?'+'+T.e.xc:'')+(T.fig&&T.fig.cut?' cut':'')+(T.fig&&T.fig.mask?' mask':'')).join());await seq('bat',14,60,'#arena')}
 for(const [p,k] of [[H,'H'],[Gp,'G']]){const s=await p.evaluate(()=>{const D=RealmDebug(),G=D.G;if(G.cs==='prep'){const x=document.getElementById('nextph');x&&!x.hidden&&!x.__c&&(x.__c=1,x.click())}const s=RealmAnim().state();return G.battles.length>0&&!G.battles.some(b=>!b.done)&&!s.ABUSY&&!s.AQ.length&&!document.getElementById('arena')});if(s&&!done[k])done[k]=Date.now()-T}if(done.H&&done.G)break}
console.log(JSON.stringify(seen));ok(/1foot~ph\+2 cut/.test(seen.H||'')&&/1wizard mask/.test(seen.H||''),'the owner sees the cardboard apart in the window, and the mask');ok(/1foot\+2(,|$)/.test(seen.G||'')&&!/cut|mask|~/.test(seen.G||''),'for the other player the copies belong to the group');
const n=[await H.evaluate(()=>RealmDisguise.st.n),await Gp.evaluate(()=>RealmDisguise.st.n)];ok(n.join()==='2,2','the copies of the battle tip over on both screens '+n);
console.log('battle over on the host after',done.H,'ms, on the guest after',done.G,'ms');ok(done.H&&done.G&&Math.abs(done.H-done.G)<15000,'the battle ended on both screens');
for(const p of [H,Gp]){const f=await p.evaluate(()=>[RealmFigBattle.st.err,RealmFigMove.st.err,RealmDisguise.st.err].map(e=>e&&e.stack).filter(Boolean));ok(!f.length,'no error in the scenes '+f)}
const E=errs.filter(e=>!/Failed to load resource/.test(e));ok(!E.length,'no page errors '+E.slice(0,3));await b.close();console.log(bad?'FAILS '+bad:'PASS');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
