// Request JY online: the guest sees the new castles right: style, fog, a built castle, a capture, a growing town
const {setup}=require('./harness');
(async()=>{const S=await setup({nostart:true});const {H,Gp,b,errs}=S;let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};
await H.evaluate(()=>{const D=RealmDebug(),L=D.NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>2;L.set.bosses=false;L.set.bigboss=false;L.set.fog=true;D.perform({a:'newmap'})});await H.waitForTimeout(300);
for(const p of [H,Gp])await p.evaluate(()=>document.querySelectorAll('#lobby .rdy').forEach(x=>{if(!x.disabled&&!x.hidden)x.click()}));await H.waitForTimeout(400);await H.evaluate(()=>document.getElementById('l-start').click());await H.waitForTimeout(1500);
for(const p of [H,Gp])await p.evaluate(()=>{const k=document.querySelector('#intro .iskip');if(k)k.click()});await H.waitForTimeout(500);
const look=(p,n)=>p.evaluate(n=>{const e=document.querySelector('#map [data-castle="'+n+'"] .clcastle');return e?e.getAttribute('data-look'):''},n),push=async()=>{await H.evaluate(()=>{RealmDebug().perform({a:'ready'});RealmDebug().perform({a:'ready'})});await H.waitForTimeout(500)};
const cap=await H.evaluate(()=>[1,2].map(k=>RealmDebug().cells.findIndex(c=>c.cap===k)));
ok(await H.evaluate(()=>!!RealmDebug().G.fogOn||!!RealmDebug().G.fog),'fog is on');
const own=await look(Gp,cap[1]);ok(/^cap1\|/.test(own),'the guest sees their own capital: '+own);ok(await look(Gp,cap[0])==='','the capital of the host is hidden in fog');ok(await look(H,cap[1])==='','and the other way round');
// a castle built next to the guest's capital, then taken
const at=await H.evaluate(n=>RealmDebug().cells[n].nb.find(w=>!RealmDebug().cells[w].sea&&!RealmDebug().cells[w].dungeon),cap[1]);
await H.evaluate(n=>{const D=RealmDebug(),G=D.G,c=G.units.find(u=>u.def==='castle'&&u.owner===2);G.units.push({id:G.nid++,def:'castle',owner:2,at:n,hp:c.hp,left:0,bld:2});D.cells[n].owner=2},at);await push();
const b1=await look(Gp,at);ok(b1.split('|')[0]==='castle'&&b1.split('|')[1]===own.split('|')[1],'a built castle in the style of the guest: '+b1);ok(await look(H,at)==='','the host cannot see it');
await H.evaluate(n=>{const D=RealmDebug(),G=D.G;G.units.find(u=>u.at===n&&u.def==='castle').owner=1;D.cells[n].owner=1;G.city={lv:[0,0,4,0,0,0,0,0,0],sp:[0,0,2,0,0,0,0,0,0],t:Array(9).fill(G.turn),sg:Array(9).fill(G.turn)}},at);await push();await H.waitForTimeout(4500);
const b2=await look(Gp,at),h2=await look(H,at),h0=await look(H,cap[0]);ok(b2===h2&&b2.split('|')[1]===b1.split('|')[1]&&b2.split('|')[2]===h0.split('|')[2],'taken: both see the old style with the roof of the host: '+b2);
ok(/^cap2/.test(await look(Gp,cap[1])),'the town of the guest has grown on their screen');ok(!(await Gp.evaluate(()=>document.querySelector('.cllive'))),'and no scene is left over');
const E=errs.filter(e=>!/Failed to load resource/.test(e));ok(!E.length,'no page errors '+E.slice(0,3));await b.close();console.log(bad?'FAILS '+bad:'PASS');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
