// Corruption online: four players. A guest falls, picks a champion, plans, moves, fights, retreats, reloads the page; then the host falls and plays one
// too (PART=2, see t_champ2). Reads what every screen receives, so that no secret leaks either way. SHOTS=dir keeps pictures.
const {setup}=require('./harness');
(async()=>{const S0=await setup({nostart:true});let {H,Gp,ctx,b,errs}=S0;let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};await Gp.close();await H.close();
const mk=async n=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(n+' console: '+m.text().slice(0,300))});await p.addInitScript(()=>{window.__CRPOP=1;window.__NOSPELL=1});p.setDefaultTimeout(5000);await p.goto('http://cc.test/');await p.waitForTimeout(500);return p};
H=await mk('host');await H.click('#m-host');await H.waitForTimeout(200);await H.click('.crpb.cr');await H.waitForTimeout(800);const code=await H.evaluate(()=>RealmDebug().NET.code);
const join=async(name,store)=>{const p=await mk(name);await p.evaluate(s=>{localStorage.clear();if(s)Object.keys(s).forEach(k=>localStorage.setItem(k,s[k]))},store||null);await p.fill('#m-name',name);await p.fill('#m-code',code);await p.click('#m-join');await p.waitForTimeout(1000);return p};
let B=await join('Bo'),C=await join('Cy'),E4=await join('Di');const all=()=>[H,B,C,E4],g=(p,f,x)=>p.evaluate(f,x),w=n=>H.waitForTimeout(n||350);
const SH=process.env.SHOTS,shot=async(p,n)=>{if(SH)await p.screenshot({path:SH+'/'+n+'.png'})};
await g(H,()=>{const D=RealmDebug(),L=D.NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>4;['','stone','greed','nature','momentum'].forEach((d,k)=>{if(k)L.cfg[k].dk=d});D.perform({a:'newmap'})});await w(400);
/* difficulty: the host picks, everyone sees it */
await H.click('.crdb[data-d=hard]');await w(400);ok(await g(B,()=>{const q=document.querySelector('.crdb[data-d=hard]');return q.getAttribute('aria-pressed')==='true'&&q.disabled}),'a guest sees Hard and cannot change it');await shot(H,'lobby');
for(const p of all())await g(p,()=>document.querySelectorAll('#lobby .rdy').forEach(x=>{if(!x.disabled&&!x.hidden)x.click()}));await w(500);await g(H,()=>document.getElementById('l-start').click());await w(1500);
for(const p of all())await g(p,()=>{const k=document.querySelector('#intro .iskip');if(k)k.click()});await w(400);
ok(await g(B,()=>RealmDebug().G.cr.d==='hard'&&RealmDebug().G.cr.hearts[0].mhp>10),'the game runs on Hard '+await g(B,()=>[RealmDebug().G.cr.d,RealmDebug().G.cr.hearts.map(h=>h.mhp)]));
/* every living player locks in; champions only when they are asked */
const ph=()=>g(H,()=>{const G=RealmDebug().G;return RealmSim().PH[G.ph]+'|'+(G.ms||'')+'|'+G.turn});
const clean=()=>g(H,()=>{const G=RealmDebug().G;G.units=G.units.filter(u=>u.def==='castle'||/cr-heart|cr-god/.test(u.def)||u.chm||u.keep);G.traps=[];if(G.cards.chc)G.cards.chc={}});
const step=async()=>{const a=await ph();for(const p of all())await g(p,()=>{const b=document.getElementById('nextph');if(b&&!b.disabled&&!/Waiting/.test(b.textContent))b.click()});for(let i=0;i<20&&await ph()===a;i++)await w(120);await w(250)};
const to=async(want,turn)=>{for(let i=0;i<40;i++){const a=(await ph()).split('|');if((a[0]===want.split('|')[0])&&(!want.includes('|')||a[1]===want.split('|')[1])&&(!turn||+a[2]>=turn))return true;if(i%2===0)await clean();await step()}console.log('stuck at',await ph());return false};
const fall=k=>g(H,k=>{const D=RealmDebug(),G=D.G,at=D.cells.findIndex(c=>c.cap===k);G.units.find(u=>u.def==='castle'&&u.at===at).owner=9;RealmCr.sync();D.api.render()},k);
const pop=p=>p.waitForSelector('#crchp .crchc',{timeout:14000}).catch(()=>0),P2=process.env.PART==='2';await to('Move');if(!P2){
await fall(2);await pop(B);
ok(await g(B,()=>!RealmDebug().NET.spec&&document.querySelectorAll('#crchp .crchc').length===7),'the fallen guest picks from seven champions');await shot(B,'pick');
ok(await g(H,()=>!document.getElementById('crchp')),'nobody else is asked');
await B.click('#crchp [data-id=hydra]');await w(500);await B.click('#crchp .crchok');await w(300);
ok(await g(H,()=>RealmDebug().G.cr.ch[2].id==='hydra'&&document.querySelector('.crptr .hint')&&/Rises as .*Hydra/.test(document.querySelector('#kbox,#side,body').textContent)),'the team reads what it will play');
ok(await g(B,()=>document.body.classList.contains('crplay')&&getComputedStyle(document.getElementById('handbar')).display==='none'),'no hand on its screen');await shot(B,'away');
const T=+(await ph()).split('|')[2];await to('Draw',T+1);await w(1300);await shot(H,'rise1');await w(1300);await shot(H,'rise2');await w(2200);
await to('Move|prep',T+1);await clean();await w(300);
let c2=await g(B,()=>{const u=RealmChamp.unit(2);return u&&{at:u.at,id:u.id,cap:RealmDebug().cells[u.at].cap}});ok(c2&&c2.cap===2,'the Hydra stands at the old capital '+JSON.stringify(c2));
ok(await g(B,()=>!document.getElementById('nextph').disabled),'it locks in during Move');await shot(B,'champ');await shot(H,'team');
/* it sees the whole map, but nothing that is hidden */
await g(H,()=>{const G=RealmDebug().G,D=RealmDebug().cells,n=D.findIndex((c,n)=>!c.sea&&!c.dungeon&&!c.cap&&!G.cr.cor[n]&&!G.units.some(u=>u.owner===9&&(u.at===n||c.nb.includes(u.at)||c.nb.some(q=>D[q].nb.includes(u.at)))));G.units.push({id:G.nid++,def:'rogue',owner:1,at:n,hp:1,left:2,keep:1});window.__rg=G.nid-1;G.traps=(G.traps||[]).concat([{id:991,t:'sinkhole',cid:'nature-sinkhole',o:1,at:n,hid:1}]);G.cards.hand[1]=['stone-reinforced-walls'];RealmCr.sync()});await w(500);
const rgid=await g(H,()=>__rg);const see=await g(B,id=>{const G=RealmDebug().G;return{rogue:G.units.some(u=>u.id===id),trap:(G.traps||[]).some(t=>t.o!==9),hand:(G.cards.hand[1]||[]).filter(Boolean).length,plans:(G.plans||[]).filter(p=>p.o!==9).length,cas:G.units.filter(u=>u.def==='castle').length}},rgid);
ok(!see.rogue&&!see.trap&&!see.hand&&!see.plans,'no hidden unit, Trap, card or plan of the team reaches it '+JSON.stringify(see));ok(see.cas>=3,'but every castle');
/* plan and move */
const dest=await g(B,()=>{const D=RealmDebug(),u=RealmChamp.unit(2);D.api.setMoveSel({[u.id]:true},u.at);const to=D.cells[u.at].nb.find(n=>!D.cells[n].dungeon&&!D.G.units.some(x=>x.at===n));D.api.moveTo(to);return to});await w(500);
ok(await g(B,()=>(RealmDebug().G.plans||[]).filter(p=>p.chm===2).length)===1,'its own plan is on its screen');ok(await g(C,()=>(RealmDebug().G.plans||[]).filter(p=>p.o===9).length)===0,'not on the screens of the team');await shot(B,'plan');
const lb=await g(H,()=>{RealmDebug().api.render();return document.getElementById('nextph').textContent});ok(/\/4\)/.test(lb),'the team waits for it: '+lb);
await step();await w(1500);ok(await g(H,d=>RealmChamp.unit(2).at===d,dest),'at Go the plan is played');
/* a battle: Fight on or Retreat for the champion alone */
await g(H,()=>{const G=RealmDebug().G,u=RealmChamp.unit(2);u.hp=u.mhp=60;for(let i=0;i<9;i++)G.units.push({id:G.nid++,def:'fighter',owner:1,at:u.at,hp:4,left:0,keep:1});for(let i=0;i<2;i++)G.units.push({id:G.nid++,def:'cr-hulk',owner:9,at:u.at,hp:9,left:0,keep:1});RealmCr.sync()});
for(let i=0;i<8&&!(await ph()).startsWith('Combat');i++)await step();for(let i=0;i<4;i++){const bt=await g(H,()=>{const D=RealmDebug(),b=D.G.battles.find(b=>!b.done);if(!b)return 0;if(!b.round&&!b.rs)D.perform({a:'fight',at:b.at});return b.round});if(bt)break;await w(500);await step()}
let mn={};for(let i=0;i<60;i++){await w(300);mn=await g(B,()=>({t:[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&/Retreat|Fight on|Reinforce/.test(x.textContent)).map(x=>x.textContent.trim())}));if(mn.t.length)break}
ok(mn.t.some(x=>/Retreat/.test(x))&&mn.t.some(x=>/Fight on/.test(x))&&!mn.t.some(x=>/Reinforce/.test(x)),'its menu: '+mn.t.join(' / '));await shot(B,'arena');
const at0=await g(H,()=>RealmChamp.unit(2).at);let rt='';for(let i=0;i<14&&await g(H,()=>RealmChamp.unit(2)&&RealmChamp.unit(2).at)===at0;i++){rt=await g(B,at=>{const D=RealmDebug(),b=D.G.battles.find(b=>b.at===at&&!b.done);if(!b)return 'over';const o=RealmChamp.ways(b,2);if(!o.length)return 'none';D.perform({a:'retreat',as:2,at,dest:o[0]});return 'asked'},at0);if(rt==='over')break;await g(H,()=>{const G=RealmDebug().G;if(G.rwin)RealmDebug().perform({a:'rwgo',as:1,at:G.rwin.at})});await w(1800)}
const a1=await g(H,()=>{const u=RealmChamp.unit(2);return{at:u&&u.at,hulk:RealmDebug().G.units.filter(x=>x.def==='cr-hulk'&&!x.dead).map(x=>x.at)}});ok(a1.at!==at0&&a1.hulk.every(n=>n===at0),'it retreats alone: '+rt+' '+JSON.stringify([at0,a1]));
await g(H,()=>{const G=RealmDebug().G;G.units=G.units.filter(u=>!u.keep);RealmCr.sync()});await w(600);
/* the page is reloaded: the same champion again */
const tk=await g(B,k=>({[k]:localStorage.getItem(k)}),'cc-room-'+code);await g(B,()=>RealmDebug().NET.conn.close());await B.close();await w(400);B=await join('Bo',tk);await w(900);
ok(await g(B,()=>RealmDebug().NET.seat===2&&!RealmDebug().NET.spec&&RealmChamp.me()===2&&document.body.classList.contains('crplay')),'after a reload it still plays its champion '+JSON.stringify(await g(B,()=>[RealmDebug().NET.seat,RealmDebug().NET.spec,RealmChamp.me(),document.getElementById('m-msg').textContent])));
/* it dies */
await g(H,()=>{const D=RealmDebug(),G=D.G,u=RealmChamp.unit(2);G.units=G.units.filter(x=>x!==u);RealmCr.sync();D.api.render()});await w(900);await shot(H,'die1');await w(700);await shot(H,'die2');await w(2600);
ok(await g(B,()=>!!document.querySelector('#crchp .crchw')),'it picks the place of its return');await shot(B,'return');
const hd=await g(B,()=>{const x=[...document.querySelectorAll('#crchp .crchw button')].slice(1)[1];x.click();return +x.dataset.at});await w(400);ok(await g(H,n=>RealmDebug().G.cr.ch[2].at===n,hd),'the host knows it');ok(await g(C,()=>RealmDebug().G.cr.ch[2].at===undefined),'the team does not');await B.click('#crchp .crchok');
}else{
await fall(2);await pop(B);await B.click('#crchp [data-id=hydra]');await w(200);await B.click('#crchp .crchok');
/* the host falls too: they keep hosting and play a champion */
await fall(1);await pop(H);ok(await g(H,()=>!RealmDebug().NET.spec&&!!document.querySelector('#crchp [data-id=hydra]:disabled')),'the fallen host picks, the Hydra is taken');await shot(H,'hostpick');
await H.click('#crchp [data-id=lich]');await w(300);await H.click('#crchp .crchok');const T2=+(await ph()).split('|')[2];ok(await to('Move',T2+1),'the game goes on: '+await ph());
const hu=await g(H,()=>{const u=RealmChamp.unit(1);return u&&[u.def,RealmDebug().cells[u.at].cap,document.getElementById('nextph').textContent,document.body.className]});ok(hu&&hu[0]==='lich'&&hu[1]===1&&/crplay/.test(hu[3]),'the host plays the Lich '+hu);await w(3500);await shot(H,'hostchamp');
const mv=await g(H,()=>{const D=RealmDebug(),u=RealmChamp.unit(1);u.left=3;const n=D.cells[u.at].nb.find(n=>!D.cells[n].dungeon&&!D.G.units.some(x=>x.at===n));D.api.setMoveSel({[u.id]:true},u.at);D.api.moveTo(n);return [u.at,n,(D.G.plans||[]).filter(p=>p.chm===1).length]});ok(mv[2]===1||mv[0]===mv[1],'and moves it '+mv);
/* the end */
await g(H,()=>{RealmCr.break&&0;const D=RealmDebug(),G=D.G;G.cr.pts={3:{m:12,c:4,h:20,l:1,g:30},4:{m:9,h:8,w:1},2:{m:3,g:10}};G.units.find(u=>u.def==='castle'&&u.at===D.cells.findIndex(c=>c.cap===3)).owner=9;RealmCr.sync();D.api.render()});await Promise.all([H,B,C].map(p=>p.waitForSelector('.crrank',{timeout:32000}).catch(()=>0)));await w(500);
for(const [p,n] of [[H,'host'],[C,'cy'],[B,'bo']]){const t=await g(p,()=>{const r=document.querySelector('.crrank');return r?r.textContent:''});ok(/Corrupted on turn/.test(t)&&/👑 Cy/.test(t),n+' sees the table with the crown')}await shot(C,'end');await shot(H,'endhost');
}
const E=errs.filter(e=>!/Failed to load resource/.test(e));ok(!E.length,'no page errors '+E.slice(0,4));await b.close();console.log(bad?'FAILS '+bad:'PASS');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
