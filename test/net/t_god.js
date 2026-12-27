// Corruption online with a player as the god: three players volunteer or not, the draw, secrets both ways, spells in every step, a counter window,
// minions, reload and return, giving up. HOSTGOD=1 (t_god2): the host is the god and a fallen guest joins as a champion. SHOTS=dir keeps pictures.
const {setup}=require('./harness');
(async()=>{const S0=await setup({nostart:true});let {H,Gp,ctx,b,errs}=S0;let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)},HG=!!process.env.HOSTGOD;await Gp.close();await H.close();
const mk=async n=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message+(e.stack||'').slice(0,300)));p.on('console',m=>{if(m.type()==='error')errs.push(n+' console: '+m.text().slice(0,400))});await p.addInitScript(()=>{window.__CRPOP=1;window.__CRDRAW=1});p.setDefaultTimeout(5000);await p.goto('http://cc.test/');await p.waitForTimeout(400);return p};
const g=(p,f,x)=>p.evaluate(f,x),w=n=>H.waitForTimeout(n||300);
H=await mk('host');await H.click('#m-host');await w(200);await H.click('.crpb.cr');await w(700);const code=await g(H,()=>RealmDebug().NET.code);
const join=async(name,store)=>{const p=await mk(name);await g(p,s=>{localStorage.clear();if(s)Object.keys(s).forEach(k=>localStorage.setItem(k,s[k]))},store||null);await p.fill('#m-name',name);await p.fill('#m-code',code);await p.click('#m-join');await p.waitForTimeout(900);return p};
let B=await join('Bo'),C=await join('Cy');const all=()=>[H,B,C];
const SH=process.env.SHOTS,shot=async(p,n)=>{if(SH)await p.screenshot({path:SH+'/'+(HG?'h':'')+n+'.png'})};
await g(H,()=>{const D=RealmDebug(),L=D.NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>3;['','stone','greed','nature'].forEach((d,k)=>{if(k)L.cfg[k].dk=d});D.perform({a:'newmap'})});await w(400);
/* volunteering: only for your own seat */
const vol=(p,k)=>g(p,k=>{const b=document.querySelectorAll('.crvol')[k-1];if(b.disabled)return 'off';b.click();return 'ok'},k);
if(!HG){ok(await vol(C,2)==='off','nobody volunteers for someone else');await vol(C,3);await w(300);ok(await g(H,()=>/Cy will play the god/.test(document.getElementById('l-god').textContent)),'the host reads who volunteers');await vol(C,3);await vol(B,2);}else await vol(H,1);
await w(300);await shot(B,'lobby');const GS=HG?1:2,GP=()=>HG?H:B,TM=()=>HG?C:H;
for(const p of all())await g(p,()=>document.querySelectorAll('#lobby .rdy').forEach(x=>{if(!x.disabled&&!x.hidden)x.click()}));await w(400);await g(H,()=>document.getElementById('l-start').click());await w(700);
for(const p of all())ok(await g(p,()=>!!document.getElementById('crdraw')),'the scene of the draw on every screen');await shot(C,'draw1');await w(1500);await shot(C,'draw2');await w(2200);
for(const p of all())await g(p,()=>{const k=document.querySelector('#intro .iskip');if(k)k.click()});await w(400);
for(const p of all())ok(await g(p,k=>{const G=RealmDebug().G;return !document.getElementById('crdraw')&&G.cr&&G.cr.gp.k===k&&G.cr.n===2&&G.off[k]&&G.cr.hearts.length===2},GS),'the game is open: a team of two');
ok(await g(GP(),()=>RealmGod.me()&&!!document.getElementById('crgod')&&document.body.classList.contains('crgodp')&&!RealmDebug().NET.spec),'its player sees the god’s panel');ok(await g(TM(),()=>!document.getElementById('crgod')&&!RealmGod.me()),'the others do not');
await shot(GP(),'setup');await shot(TM(),'setupteam');
const ph=()=>g(H,()=>{const G=RealmDebug().G;return RealmSim().PH[G.ph]+'|'+((RealmSim().PH[G.ph]==='Combat'?G.cs:G.ms)||'')+'|'+G.turn});
const lock=async p=>g(p,()=>{const b=document.getElementById('nextph');if(b&&!b.disabled&&!/Waiting/.test(b.textContent))b.click()});
const clean=()=>g(H,()=>{const G=RealmDebug().G;G.units=G.units.filter(u=>u.def==='castle'||/cr-heart|cr-god/.test(u.def)||u.chm||u.keep);G.traps=[];G.battles=[];if(G.cr.ppk&&!G.cr.ppk.id)G.cr.ppk.id=G.cr.ppk.sg;if(!G.off[3]){const c=RealmDebug().cells.findIndex(c=>c.cap===3);G.units.push({id:G.nid++,def:'foot',owner:3,at:c,hp:1,left:2})}if(G.cards.chc)G.cards.chc={};(G.tr.hand||[]).forEach(q=>(q||[]).forEach(z=>{if(z&&!z.k)z.k='x'}));RealmCr.sync()});
const step=async()=>{const a=await ph();for(const p of all())await lock(p);for(let i=0;i<20&&await ph()===a;i++)await w(100);await w(200)};
const to=async want=>{for(let i=0;i<30;i++){if(i&&(await ph()).startsWith(want))return true;await clean();await step()}console.log('stuck at',await ph(),await g(H,()=>[document.getElementById('nextph').textContent,JSON.stringify(RealmDebug().G.ready),JSON.stringify(RealmDebug().G.cr.gp),JSON.stringify(RealmDebug().G.cr.run)]));return false};
const god=(p,it)=>g(p,it=>{RealmDebug().perform(Object.assign({a:'crgod',as:RealmGod&&RealmChamp.me()},it))},it);
/* Setup: the kinds are secret */
const kd=await g(H,()=>RealmDebug().G.cr.hearts.map(h=>h.kd)),fr=await g(H,ks=>Object.keys(RealmCr.kinds).find(k=>!ks.includes(k)),kd);
await g(GP(),()=>document.querySelector('#crgod .crgr button').click());await w(200);await shot(GP(),'kinds');await g(GP(),k=>document.querySelector('#crgod .crgk [data-id="'+k+'"]').click(),fr);await w(400);
ok(await g(H,()=>RealmDebug().G.cr.hearts[0].kd)===fr,'a Heart gets the kind it picked: '+fr);if(!HG)ok(await g(C,()=>RealmDebug().G.cr.hearts.every(h=>h.kd==='shut')),'the team’s pages do not get the kinds');else ok(await g(B,()=>RealmDebug().G.cr.hearts.every(h=>h.kd==='shut')),'the team’s pages do not get the kinds');
ok(/\/3\)/.test(await g(H,()=>document.getElementById('nextph').textContent)),'three lock in: '+await g(H,()=>document.getElementById('nextph').textContent));
/* Draw: the glow */
ok(await to('Draw'),'on to Draw');await shot(TM(),'opened');const nx=await g(H,()=>RealmDebug().G.cr.next.slice());ok(nx.length>0&&await g(C,()=>RealmDebug().G.cr.next.length)===0,'the glow is secret in Draw');
const mv=await g(GP(),f=>{const t=RealmGod.glowTo(f);RealmDebug().api.select?0:0;RealmGodUi.cell(f);return t[0]},nx[0]);await w(200);await shot(GP(),'glow');await g(GP(),t=>RealmGodUi.cell(t),mv);await w(400);ok(await g(H,m=>RealmDebug().G.cr.next.includes(m),mv),'the glow is moved by two clicks');
/* Move, Plan: a spell, seen by all */
ok(await to('Move|prep'),'on to Plan');await g(H,()=>{const G=RealmDebug().G,c=Object.keys(G.cr.cor).map(Number).filter(n=>!RealmDebug().cells[n].dungeon);G.cr.mana=30;for(let i=0;i<9;i++)G.units.push({id:G.nid++,def:'cr-shade',owner:10,at:c[0],hp:1,left:2,keep:1});for(let i=0;i<4;i++)G.units.push({id:G.nid++,def:'foot',owner:3,at:c[1],hp:1,left:2,keep:1});RealmCr.sync()});await w(500);
await g(GP(),()=>RealmGodUi.book(true));await w(200);await shot(GP(),'book');const c0=await g(H,()=>RealmDebug().G.cr.cnt||0);await g(GP(),()=>RealmGodUi.cast('gift'));await w(200);await shot(GP(),'pick');await g(GP(),()=>{const p=RealmGodUi.pick;if(p)RealmGodUi.cell(+Object.keys(p.ok)[0])});await w(500);
ok(await g(H,()=>RealmDebug().G.cr.cnt)===c0+1,'Dark Gift is cast');ok(await g(C,()=>!!document.querySelector('.crcard')),'the team sees its card');await shot(TM(),'card');await w(3500);
const tip=await g(GP(),()=>{const t=RealmGodUi.tip({});return t&&t.t});console.log('ok tip: '+tip);await g(GP(),()=>{const b=[...document.querySelectorAll('#crgod .crgh button')].pop();b.click()});await w(200);await shot(GP(),'tip');
/* a teammate stops a spell of the god's player: the mana is gone, the card breaks on every screen */
await g(H,()=>{const G=RealmDebug().G;G.cards.hand[3]=[RealmCards.get().cards.find(c=>c.name==='Unweave').id];RealmPact.st(3).on=1;G.cr.mana=30;G.units.forEach(u=>{delete u.gft});RealmCr.sync();RealmDebug().api.render()});await w(400);
await g(GP(),()=>RealmGodUi.cast('gift'));await w(250);await g(GP(),()=>{const p=RealmGodUi.pick;if(p)RealmGodUi.cell(+Object.keys(p.ok)[0])});await w(900);
ok(await g(C,()=>!!document.querySelector('.crctr'))&&await g(GP(),()=>!document.querySelector('.crctr')),'a teammate can stop it, the god gets no button');ok(!(await g(GP(),()=>(document.querySelector('.crcard')||{}).textContent||'')).includes('Unweave'),'the god is not told who has a card');await shot(GP(),'wait');
await g(C,()=>document.querySelector('.crctr').click());await w(800);ok(await g(H,()=>{const G=RealmDebug().G;return !G.cards.hand[3].length&&!G.units.some(u=>u.gft)&&G.cr.mana<30}),'stopped: no gift, the mana is gone');for(const p of all())ok(await g(p,()=>!!document.querySelector('.crcard.cut')),'the card breaks');await w(3000);
await g(H,()=>{RealmDebug().G.units.forEach(u=>delete u.keep)});
/* Recruit: minions, secret until the phase ends */
ok(await to('Recruit'),'on to Recruit');await g(H,()=>{RealmDebug().G.cr.mana=11;RealmCr.sync()});await w(400);
const sp=await g(GP(),()=>RealmGod.spots());await god(GP(),{c:'put',d:'cr-hulk',at:sp[0]});await god(GP(),{c:'put',d:'cr-lurker',at:sp[1]});await god(GP(),{c:'put',d:'cr-shade',at:sp[2],n:1});await w(400);await shot(GP(),'recruit');
ok(await g(H,()=>RealmDebug().G.cr.gq.buy.length)===2,'the host has the list');ok(await g(HG?B:C,()=>!RealmDebug().G.cr.gq),'the team’s pages do not');
if(HG){const tx=await g(B,()=>document.body.textContent);ok(!/Dread Hulk, /.test(tx),'nor read about it')}
const pr=await ph();await step();ok(await ph()!==pr,'Recruit ends');const un=await g(H,s=>{const u=RealmDebug().G.units;return[u.filter(x=>x.def==='cr-hulk'&&x.at===s[0]).length,u.filter(x=>x.def==='cr-lurker'&&x.at===s[1]).length]},sp);ok(un[0]===1&&un[1]===1,'they appear: '+un);ok(await g(HG?B:C,()=>RealmDebug().G.units.filter(u=>u.def==='cr-lurker').length)===0,'the Lurker is on no page of the team');ok(await g(GP(),()=>RealmDebug().G.units.filter(u=>u.def==='cr-lurker').length)===1,'the god sees it');
if(!HG){
/* leaving and coming back */
await to('Draw');const tk=await g(B,k=>({[k]:localStorage.getItem(k)}),'cc-room-'+code);await g(B,()=>RealmDebug().NET.conn.close());await B.close();await w(700);ok(await g(H,()=>!RealmGod.on()&&!RealmDebug().G.cr.gp.out),'the god’s player leaves: the game takes over');const p0=await ph();await lock(H);await lock(C);await w(800);ok(await ph()!==p0,'and nobody waits: '+await ph());
B=await join('Bo',tk);await w(900);ok(await g(B,()=>RealmDebug().NET.seat===2&&!RealmDebug().NET.spec&&RealmGod.me()),'they come back as the god '+JSON.stringify(await g(B,()=>[RealmDebug().NET.seat,RealmDebug().NET.spec,document.getElementById('m-msg').textContent])));await to('Conquest');await to('Move|prep');ok(await g(H,()=>RealmGod.on()),'and play again from the next phase');
/* messages and marks */
ok(await g(C,()=>[...document.querySelectorAll('#chat-to .chatk')].every(x=>!/Bo/.test(x.textContent))),'the team can’t write to the god');
await g(B,()=>{window.confirm=()=>true;document.getElementById('crquit').click()});await w(700);ok(await g(H,()=>!RealmGod.on()&&!!RealmDebug().G.cr.gp.out),'giving up');ok(await g(B,()=>RealmDebug().NET.spec),'they watch now');ok(await to('Draw'),'the game goes on');
}else{
/* a guest falls and joins the god */
await g(H,()=>{const D=RealmDebug(),G=D.G,at=D.cells.findIndex(c=>c.cap===2);G.units.find(u=>u.def==='castle'&&u.at===at).owner=10;RealmCr.sync();D.api.render()});const pk=await B.waitForSelector('#crchp .crchc',{timeout:14000}).catch(()=>0);ok(!!pk,'the fallen guest picks a champion');
await g(B,()=>document.querySelector('#crchp [data-id=hydra]').click());await w(300);await B.click('#crchp .crchok');await to('Draw');await to('Move|prep');ok(await g(H,()=>!!RealmChamp.unit(2)),'the Hydra stands');
const d=await g(B,()=>{const D=RealmDebug(),u=RealmChamp.unit(2);if(!u)return -1;D.api.setMoveSel({[u.id]:true},u.at);const to=D.cells[u.at].nb.find(n=>!D.cells[n].dungeon&&!D.G.units.some(x=>x.at===n));D.api.moveTo(to);return to});await w(500);ok(await g(H,()=>(RealmDebug().G.plans||[]).filter(p=>p.chm===2).length)===1,'the god’s screen knows its plan');await shot(H,'champ');
await g(H,()=>RealmMarks.send({a:'set',at:40,k:'flag'}));await w(300);ok(await g(B,()=>RealmMarks.list().some(m=>m.at===40)),'the champion sees the god’s mark');ok(await g(C,()=>!RealmMarks.list().length),'the team does not');
ok(await g(B,()=>[...document.querySelectorAll('#chat-to .chatk')].length)===1,'the champion can write to the god only');
}
errs=errs.filter(e=>!/ERR_FAILED/.test(e));
/* the end */
await g(H,()=>{const D=RealmDebug(),G=D.G;D.cells.forEach((c,n)=>{if(c.cap&&c.cap!==0){const u=G.units.find(u=>u.def==='castle'&&u.at===n);if(u)u.owner=10}});RealmCr.sync();D.api.render()});await w(2500);await shot(GP(),'end1');await w(6500);const tb=await g(HG?H:C,()=>document.body.textContent);ok(/The Waking God|the Waking God/.test(tb)&&/spells? cast/.test(tb),'the god has a line in the table');await shot(GP(),'end2');if(HG)ok(await g(H,()=>/The world is yours/.test(document.body.textContent)),'the world is theirs');
console.log(errs.length?'ERRS '+[...new Set(errs)].slice(0,5).join('\n'):'ok no errors');if(errs.length)bad++;console.log(bad?'FAILED '+bad:'PASS');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message.slice(0,500),(e.stack||'').split('\n').filter(l=>/t_god/.test(l))[0]);process.exit(1)});
