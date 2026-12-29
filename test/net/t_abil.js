// Request KB online: the host plays with figures, the guest with emojis: scenes play on one screen only, a slip away stays secret, a battle with a Hydra and a Priest ends on both with the same result, nothing is left hidden
process.env.ENH='1';
const {setup,toPh}=require('./harness');
(async()=>{const S=await setup();const {H,Gp,b,errs}=S;let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};
await Gp.evaluate(()=>{window.__NOENH=true;RealmDebug().api.render()});await toPh(S,'Move');
ok(await H.evaluate(()=>RealmEnhanced.on())&&!await Gp.evaluate(()=>RealmEnhanced.on()),'host with figures, guest with emojis');
const J=await H.evaluate(()=>{const D=RealmDebug(),G=D.G,C=D.cells;G.fogOn=false;G.hideUnits=false;G.units=G.units.filter(u=>u.def==='castle');const L=C.map((c,i)=>i).filter(i=>!C[i].sea&&!C[i].dungeon&&!C[i].cap);const add=(def,owner,at,n,hp)=>{let u;for(let i=0;i<n;i++)G.units.push(u={id:G.nid++,def,owner,at,hp,left:3});return u};
 const a=L[2],f=L.find(i=>i!==a&&C[i].nb.filter(z=>L.includes(z)).length>2&&!C[i].nb.includes(a)),z=C[f].nb.find(x=>L.includes(x)&&x!==a);add('lich',1,a,1,5);add('infiltrator',1,f,1,5);window.__J={a,f,z};D.perform({a:'give',zone:a,owner:1});return window.__J});
await H.waitForTimeout(800);const n0=await H.evaluate(()=>RealmAbil.st.n);
await H.evaluate(()=>{const D=RealmDebug(),G=D.G,C=D.cells,l=G.units.find(u=>u.def==='lich');RealmAbil.note('lich',{at:l.at,o:1,d:'lich',to:[l.at]});RealmAbil.note('infiltrator',{at:G.units.find(u=>u.def==='infiltrator').at,from:__J.a,o:1,d:'infiltrator',own:1});D.perform({a:'give',zone:__J.a,owner:1})});
await H.waitForTimeout(1200);
ok(await H.evaluate(()=>RealmAbil.st.n)-n0===2,'the host sees both scenes');
const g=await Gp.evaluate(()=>({n:RealmAbil.st.n,q:(RealmDebug().G.fx.abq||[]).map(e=>e.a)}));ok(g.n===0,'no scene on the emoji screen');ok(g.q.includes('lich')&&!g.q.includes('infiltrator'),'the guest is never told about the slip: '+g.q);
await H.waitForTimeout(3500);ok(await H.evaluate(()=>!document.querySelector('.fgmv,.fgact')),'every figure is back in its place');
// a battle
await H.evaluate(()=>{const D=RealmDebug(),G=D.G;G.units=G.units.filter(u=>u.def==='castle');const add=(def,owner,n,hp)=>{for(let i=0;i<n;i++)G.units.push({id:G.nid++,def,owner,at:__J.f,hp,left:1})};add('hydra',1,1,7);add('priest',1,2,1);add('foot',1,10,1);add('fighter',2,9,1);add('wizard',2,3,1);D.perform({a:'give',zone:__J.a,owner:1})});
for(const p of [H,Gp])await p.evaluate(()=>{setInterval(()=>{const f=document.querySelector('#rwbar:not([hidden]) .ftgo');if(f&&!f.disabled)f.click()},60)});
await toPh(S,'Combat');const T=Date.now();let done=false;while(Date.now()-T<70000&&!done){await H.waitForTimeout(150);for(const p of [H,Gp])await p.evaluate(()=>{if(RealmDebug().G.cs==='prep'){const x=document.getElementById('nextph');x&&!x.hidden&&!x.__c&&(x.__c=1,x.click())}});
 done=await H.evaluate(()=>RealmDebug().G.battles.length>0&&RealmDebug().G.battles.every(b=>b.done)&&!RealmAnim().state().ABUSY&&!document.getElementById('bsum'))}
ok(done,'the battle ends ('+Math.round((Date.now()-T)/1000)+' s)');const lg=await H.evaluate(()=>RealmAbil.st.log);ok(lg.some(x=>/hydra|mend/.test(x)),'ability scenes in the battle window: '+lg.join());
ok(await Gp.evaluate(()=>RealmAbil.st.n)===0,'none on the emoji screen');await Gp.waitForTimeout(1500);
const sum=p=>p.evaluate(()=>{const m={};RealmDebug().G.units.forEach(u=>{if(!u.dead&&u.def!=='castle'&&u.at===(window.__J?__J.f:u.at))m[u.owner+u.def]=(m[u.owner+u.def]||0)+1});return m});const x=JSON.stringify(await sum(H)),y=JSON.stringify(await Gp.evaluate(f=>{const m={};RealmDebug().G.units.forEach(u=>{if(!u.dead&&u.def!=='castle'&&u.at===f)m[u.owner+u.def]=(m[u.owner+u.def]||0)+1});return m},J.f));ok(x===y,'same result on both screens '+x);
ok(!await H.evaluate(()=>RealmAbil.st.err&&RealmAbil.st.err.stack),'no error in a scene');const E=errs.filter(e=>!/Failed to load resource/.test(e));ok(!E.length,'no page errors '+E.slice(0,3));
await b.close();console.log(bad?'FAILS '+bad:'PASS');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
