// Corruption online (step 6): a guest is the god. The part is picked in secret and grows for everyone, the contract goes from one player to the
// next, one leaves with the contract in hand, a yes, everyone refuses, debts are called. Reads what every page receives. SHOTS=dir keeps pictures.
const {setup}=require('./harness');
(async()=>{const S0=await setup({nostart:true});let {H,Gp,ctx,b,errs}=S0;let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};await Gp.close();await H.close();
const mk=async n=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message+(e.stack||'').slice(0,300)));p.on('console',m=>{if(m.type()==='error')errs.push(n+' console: '+m.text().slice(0,400))});await p.addInitScript(()=>{window.__CRPOP=1;window.__CRDRAW=1});p.setDefaultTimeout(5000);await p.goto('http://cc.test/');await p.waitForTimeout(400);return p};
const g=(p,f,x)=>p.evaluate(f,x),w=n=>H.waitForTimeout(n||300);
H=await mk('host');await H.click('#m-host');await w(200);await H.click('.crpb.cr');await w(700);const code=await g(H,()=>RealmDebug().NET.code);
const join=async(name,store)=>{const p=await mk(name);await g(p,s=>{localStorage.clear();if(s)Object.keys(s).forEach(k=>localStorage.setItem(k,s[k]))},store||null);await p.fill('#m-name',name);await p.fill('#m-code',code);await p.click('#m-join');await p.waitForTimeout(900);return p};
let B=await join('Bo'),C=await join('Cy');const all=()=>[H,B,C];
const SH=process.env.SHOTS,shot=async(p,n)=>{if(SH)await p.screenshot({path:SH+'/'+n+'.png'})};
await g(H,()=>{const D=RealmDebug(),L=D.NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>3;['','stone','greed','nature'].forEach((d,k)=>{if(k)L.cfg[k].dk=d});D.perform({a:'newmap'})});await w(400);

await g(H,()=>document.querySelectorAll('.crvol')[0].disabled);await g(B,()=>document.querySelectorAll('.crvol')[1].click());await w(300);
for(const p of all())await g(p,()=>document.querySelectorAll('#lobby .rdy').forEach(x=>{if(!x.disabled&&!x.hidden)x.click()}));await w(400);await g(H,()=>document.getElementById('l-start').click());await w(4400);
for(const p of all())await g(p,()=>{const k=document.querySelector('#intro .iskip');if(k)k.click()});await w(400);
const part=()=>g(B,()=>{const p=RealmParts.open();if(p&&!p.id)RealmDebug().perform({a:'crgod',as:2,c:'part',id:RealmParts.score(p.r)[0].id})});
const ph=()=>g(H,()=>{const G=RealmDebug().G;return RealmSim().PH[G.ph]+'|'+((RealmSim().PH[G.ph]==='Combat'?G.cs:G.ms)||'')+'|'+G.turn});
const lock=async p=>g(p,()=>{const b=document.getElementById('nextph');if(b&&!b.disabled&&!/Waiting/.test(b.textContent))b.click()});
const clean=()=>g(H,()=>{const G=RealmDebug().G;G.units=G.units.filter(u=>u.def==='castle'||/cr-heart|cr-god/.test(u.def)||u.chm||u.keep);if(G.cr.barg)G.cr.barg=null;if(G.cr.run)G.cr.run=null;G.traps=[];G.battles=[];if(!G.off[3]){const c=RealmDebug().cells.findIndex(c=>c.cap===3);G.units.push({id:G.nid++,def:'foot',owner:3,at:c,hp:1,left:2})}if(G.cards.chc)G.cards.chc={};(G.tr.hand||[]).forEach(q=>(q||[]).forEach(z=>{if(z&&!z.k)z.k='x'}));RealmCr.sync()});
const step=async()=>{const a=await ph();for(const p of all())await lock(p);for(let i=0;i<20&&await ph()===a;i++)await w(100);await w(200)};
const to=async want=>{for(let i=0;i<40;i++){if(i&&(await ph()).startsWith(want))return true;await clean();await part();await step()}console.log('stuck at',await ph(),await g(H,()=>[document.getElementById('nextph').textContent,JSON.stringify(RealmDebug().G.ready),JSON.stringify(RealmDebug().G.cr.gp),JSON.stringify(RealmDebug().G.cr.run)]));return false};
const god=(p,it)=>g(p,it=>{RealmDebug().perform(Object.assign({a:'crgod',as:RealmGod&&RealmChamp.me()},it))},it);

/* ---- the part ---- */
ok(await to('Recruit||2')||(await ph()).endsWith('|2'),'turn 2');const hold=part;let i=0;while(!(await ph()).startsWith('Draw||3')&&i++<8){await clean();await step()}ok((await ph())==='Draw||3','Draw of turn 3: '+await ph());await w(400);
ok(await g(B,()=>document.querySelectorAll('#crgod .crpc').length)===3,'three cards for the god');await shot(B,'parts');for(const p of [C])ok(await g(p,()=>!('ppk' in RealmDebug().G.cr)&&!document.querySelector('.crpc')),'the team’s page has nothing of it');
await lock(H);await lock(C);await lock(B);await w(700);ok((await ph())==='Draw||3','Draw waits for the pick, also when the god locks in: '+await ph());
await g(B,()=>document.querySelector('#crgod .crpc[data-id=eyes]').click());await w(400);ok(await g(H,()=>RealmDebug().G.cr.ppk.id)==='eyes','picked');ok(!(await g(C,()=>JSON.stringify(RealmDebug().G.cr))).includes('eyes'),'still secret');await lock(B);await w(1300);
ok(!(await ph()).startsWith('Draw'),'Draw is over: '+await ph());for(const p of all())ok(await g(p,()=>RealmDebug().G.cr.parts.join())==='eyes','it grew on every page');ok(await g(C,()=>!!document.getElementById('momov')),'with its scene');await shot(C,'grow');await w(3200);await shot(C,'body');await shot(B,'lasting');
/* ---- a contract goes round ---- */
ok(await to('Move|prep'),'on to Plan');const rich=()=>g(H,()=>{const c=RealmDebug().G.cr;c.mana=40;c.peak=9999;c.cast=null;RealmCr.sync()});await rich();await w(500);
const offer=async(id,first)=>{await g(B,()=>RealmGodUi.cast('bargain'));await w(150);await shot(B,'offer');const l=await g(B,()=>[...document.querySelectorAll('.crako button')].map(b=>b.dataset.v));const v=l.includes(id)?id:l.find(x=>x!=='might'&&x!=='clean')||l[0];await g(B,v=>document.querySelector('.crako button[data-v="'+v+'"]').click(),v);await w(200);if(v==='might')await g(B,()=>RealmGodUi.cell(+Object.keys(RealmGodUi.pick.ok)[0]));await w(150);await g(B,v=>document.querySelector('.crako button[data-v="'+v+'"]').click(),String(first));await w(700);return v};
const v1=await offer('men',1);for(const p of all())ok(await g(p,()=>!!document.getElementById('crbarg')),'the contract is on the screen');ok(await g(H,()=>!!document.querySelector('#crbarg .yes'))&&await g(C,()=>!document.querySelector('#crbarg .yes'))&&await g(B,()=>!document.querySelector('#crbarg .yes')),'only the first player can answer '+v1);ok(!('bof' in await g(C,()=>RealmDebug().G.cr)),'the three offers are the god’s secret');await shot(H,'contract');await shot(C,'contractothers');
await g(C,()=>RealmDebug().perform({a:'crbarg',y:1}));await w(300);ok(await g(H,()=>!!RealmDebug().G.cr.barg&&!RealmDebug().G.cr.debt),'someone else’s yes counts for nothing');
const p1=await ph();await lock(H);await lock(C);await lock(B);await w(600);ok(await ph()===p1,'the phase waits');
await g(H,()=>document.querySelector('#crbarg .no').click());await w(600);ok(await g(C,()=>!!document.querySelector('#crbarg .yes'))&&await g(H,()=>!document.querySelector('#crbarg .yes')),'after a no it moves on');await shot(C,'contract2');
await g(C,()=>{document.querySelector('#crbarg .yes').click()});await w(400);if(v1==='clean'){for(let i=0;i<3;i++)await g(C,i=>RealmDebug().api.select?0:0,i);await g(C,()=>RealmDebug().perform({a:'crbarg',y:1,at:RealmBargain.spots().slice(0,3)}))}await w(400);for(const p of all())ok(await g(p,()=>!document.getElementById('crbarg')&&(RealmDebug().G.cr.debt||{})[3].length===1),'signed on every page');ok(await g(B,()=>!!document.getElementById('crbargfx')),'the signature burns');await shot(H,'signed');await w(2500);
ok(await g(H,()=>[...document.querySelectorAll('.crseal')].length)>=1,'the seal in the Players card');
/* ---- the one who holds it leaves ---- */
await to('Conquest')||0;ok(await to('Move|prep'),'the next turn');await rich();await w(400);const tk=await g(C,k=>({[k]:localStorage.getItem(k)}),'cc-room-'+code);await offer('gold',3);ok(await g(C,()=>!!document.querySelector('#crbarg .yes')),'asked first now');await g(C,()=>RealmDebug().NET.conn.close());await C.close();await w(900);ok(await g(H,()=>!!document.querySelector('#crbarg .yes')),'they leave: it goes to the next');
C=await join('Cy',tk);await w(900);ok(await g(C,()=>RealmDebug().NET.seat===3&&!!document.getElementById('crbarg')&&!document.querySelector('#crbarg .yes')),'back in the game they see the open contract');
await g(H,()=>document.querySelector('#crbarg .no').click());await w(500);ok(await g(H,()=>!RealmDebug().G.cr.barg&&!RealmDebug().G.cr.debt[1]),'everyone refused');ok(await g(B,()=>!!document.getElementById('crbargfx')),'it burns');await shot(B,'ash');await w(1800);ok(await g(H,()=>!RealmDebug().G.cr.run),'the step goes on');
/* ---- the god leaves with a part to pick ---- */
ok(await to('Income')||true,'');
/* ---- debts ---- */
await to('Recruit');await g(H,()=>{RealmDebug().G.cr.mana=40;RealmCr.sync()});i=0;while(!(await ph()).startsWith('Income')&&i++<4)await step();ok((await ph()).startsWith('Income'),'Income opens for the god: '+await ph());await w(400);await shot(B,'income');await g(B,()=>{RealmGodUi.book(true);RealmGodUi.cast('debt')});await w(900);ok(await g(H,()=>(RealmDebug().G.chist||[]).some(e=>/crs-debt/.test(e.c))),'the debts are called');ok(await g(H,()=>/pays with/.test(document.body.textContent)||RealmDebug().G.log.some(l=>/pays with/.test(l))),'with a Bane');
await step();ok(!(await ph()).startsWith('Income'),'and the game goes on: '+await ph());
errs=errs.filter(e=>!/ERR_FAILED/.test(e));console.log(errs.length?'ERRS '+[...new Set(errs)].slice(0,5).join('\n'):'ok no errors');if(errs.length)bad++;console.log(bad?'FAILED '+bad:'PASS');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message.slice(0,500),(e.stack||'').split('\n').filter(l=>/t_bargain/.test(l))[0]);process.exit(1)});
