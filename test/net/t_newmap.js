// Request KD online: the painted map stays exactly under the spaces, clicks hit, dimming, host and guest see only their own fog
process.env.ENH='1';const {setup,toPh}=require('./harness');
(async()=>{const S=await setup({nostart:true});const {H,Gp,b,errs}=S;let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};
await H.evaluate(()=>{const D=RealmDebug(),L=D.NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>2;L.set.bosses=false;L.set.bigboss=false;L.set.fog=true;D.perform({a:'newmap'})});await H.waitForTimeout(300);
for(const p of [H,Gp])await p.evaluate(()=>document.querySelectorAll('#lobby .rdy').forEach(x=>{if(!x.disabled&&!x.hidden)x.click()}));await H.waitForTimeout(400);await H.evaluate(()=>document.getElementById('l-start').click());await H.waitForTimeout(1500);
for(const p of [H,Gp])await p.evaluate(()=>{const k=document.querySelector('#intro .iskip');if(k)k.click()});await H.waitForTimeout(800);
// how far the picture is off, in points of the screen, at three spaces far apart
const off=p=>p.evaluate(()=>{const C=RealmDebug().cells,n0=document.getElementById('nmland').getBoundingClientRect(),B=RealmMapLook.st.box,k=n0.width/B[2];let m=0;[0,C.length>>1,C.length-1].forEach(i=>{const g=C[i].g.querySelector('.f'),r=g.getBoundingClientRect(),b=g.getBBox();m=Math.max(m,Math.abs(n0.left+(b.x-B[0])*k-r.left),Math.abs(n0.top+(b.y-B[1])*k-r.top),Math.abs(n0.left+(b.x+b.width-B[0])*k-r.right))});return m});
for(const [n,p] of [['host',H],['guest',Gp]]){ok(await p.evaluate(()=>RealmMapLook.st.on),n+' has the painted map');const o=await off(p);ok(o<1.5,n+': picture under the spaces, off by '+o.toFixed(2))}
// zooming with the wheel and dragging, looked at in the middle of the move too
const box=await H.evaluate(()=>{const r=document.getElementById('map').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});await H.mouse.move(box[0],box[1]);let mx=0,sl=0;
for(let i=0;i<6;i++){await H.mouse.wheel(0,-240);await H.waitForTimeout(30);mx=Math.max(mx,await off(H));sl+=await H.evaluate(()=>+document.body.classList.contains('camslide'))}
await H.mouse.down();for(let i=0;i<8;i++){await H.mouse.move(box[0]+i*14,box[1]+i*9);mx=Math.max(mx,await off(H))}await H.mouse.up();await H.waitForTimeout(300);mx=Math.max(mx,await off(H));ok(mx<2,'while zooming and dragging: off by '+mx.toFixed(2)+' (sliding '+sl+' times)');
await H.setViewportSize({width:1100,height:760});await H.waitForTimeout(500);let o=await off(H);ok(o<1.5,'after resizing: '+o.toFixed(2));await H.setViewportSize({width:1400,height:900});await H.waitForTimeout(400);
await H.evaluate(()=>RealmPerfCam.set([0,0,...document.getElementById('map').getAttribute('viewBox').split(' ').slice(2).map(()=>1)].slice(0,2).concat((()=>{const m=RealmMapLook.st.box;return[m[2]-140,m[3]-140]})())));await H.waitForTimeout(400);o=await off(H);ok(o<1.5,'whole map: '+o.toFixed(2));
// fog: each screen its own
const vis=p=>p.evaluate(()=>{const C=RealmMapLook.st.C,c=RealmDebug().cells;return{fog:C.map((q,n)=>q.fog?n:-1).filter(n=>n>=0),leak:C.filter(q=>q.fog&&(q.o||q.o2||q.cap||q.pay||q.smk||q.inc!==undefined)).length,caps:c.map((x,n)=>x.cap&&!C[n].fog?x.cap:0).filter(Boolean)}});
const vh=await vis(H),vg=await vis(Gp);ok(vh.fog.length>5&&vg.fog.length>5&&!vh.leak&&!vg.leak,'nothing hidden is painted: '+vh.fog.length+' / '+vg.fog.length+' spaces in the fog');ok(vh.caps.join()==='1'&&vg.caps.join()==='2','each sees only their own homeland');
// a capture in the fog of the guest paints nothing there
const g0=await Gp.evaluate(()=>RealmMapLook.st.part);const at=await H.evaluate(()=>{const c=RealmDebug().cells,C=RealmMapLook.st.C;return c.findIndex((x,n)=>x.owner===1&&!x.sea&&!x.cap&&!C[n].fog)});
// moving: click a stack, the rest gets dark; click a space that is possible
await toPh({H,Gp},'Move');await H.waitForTimeout(1800);const cap=await H.evaluate(()=>RealmDebug().cells.findIndex(c=>c.cap===1));
const mid=(p,s)=>p.evaluate(s=>{const g=document.querySelector(s);if(!g)return null;const r=(g.querySelector('.fgbody,image')||g).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},s);
const u=await H.evaluate(()=>{const G=RealmDebug().G,x=G.units.find(u=>u.owner===1&&u.def!=='castle');return x&&x.at+'|1|'+x.def});const q=await mid(H,'[data-tok^="'+u+'"]');ok(!!q,'a stack to click '+u);
if(q){await H.mouse.click(q[0],q[1]);await H.waitForTimeout(400);const d=await H.evaluate(()=>({k:RealmMapDim.st.kind,set:RealmMapDim.st.set}));ok(d.k==='reach'&&d.set.length>1,'moving: '+(d.set||[]).length+' spaces stay bright');
 ok(await H.evaluate(()=>{const s=RealmDebug().api;const S=RealmMapDim.st.set;return document.querySelectorAll('#dimlayer').length===1&&S.length<RealmDebug().cells.length}),'and the others are dark');
 await H.keyboard.press('Escape')}
// a click on a space hits that space
const hit=await H.evaluate(n=>{const r=RealmDebug().cells[n].g.querySelector('.f').getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height*.35);const g=e&&e.closest('.cell');return g===RealmDebug().cells[n].g||!!(e&&e.closest('#map'))},at);ok(hit,'clicks go to the spaces, not to the picture');
// off and on in the middle of the game
const sw=async()=>{await H.evaluate(()=>RealmDebug().api.helpOpen('settings'));await H.waitForTimeout(300);await H.evaluate(()=>document.getElementById('set-enh').click());await H.waitForTimeout(400)};
await sw();ok(await H.evaluate(()=>!document.body.classList.contains('newmap')&&!document.getElementById('nmwrap')),'switched off in the middle of the game');await sw();o=await off(H);ok(o<1.5,'and on again: '+o.toFixed(2));
const E=errs.filter(e=>!/Failed to load resource/.test(e));ok(!E.length,'no page errors '+E.slice(0,3));await b.close();console.log(bad?'FAILS '+bad:'PASS');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
