// Request JB online, three kingdoms: the host is knocked out and watches on; the two others keep playing.
const {setup,toPh}=require('./harness');(async()=>{const S=await setup({lobby:async H=>H.evaluate(()=>{const L=RealmDebug().NET.lobby;L.set.bosses=false;L.set.bigboss=false;L.cfg[4].off=true;document.querySelector('#l-seats .sc:nth-child(3) .botrow button[data-bot="easy"]').click()})});const {H,Gp,errs}=S;
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const wait=(p,f,ms)=>p.waitForFunction(f,null,{timeout:ms||8000}).then(()=>true).catch(()=>false),both=async(f,ms)=>(await Promise.all([H,Gp].map(p=>wait(p,f,ms)))).every(Boolean);
await toPh(S,'Move');await H.waitForTimeout(800);const live=()=>H.evaluate(()=>{const G=RealmDebug().G;return [1,2,3,4].filter(k=>!G.off[k])});console.log('playing',await live());
await H.evaluate(()=>{window.__NOKO=false;const G=RealmDebug().G;G.units.filter(u=>u.owner===1&&u.def==='castle').forEach(u=>u.owner=2);RealmDebug().perform({a:'allycancel',to:3})});
ok(await both(()=>!!document.querySelector('.momtx.out'),9000),'both see the host go out');const l=await live();ok(l.length===2&&!l.includes(1),'the others play on: '+l);
ok(await both(()=>!document.getElementById('momov')),'the scenes end');ok(!await H.evaluate(()=>!!RealmDebug().G.win.over),'the game goes on');ok(await H.evaluate(()=>RealmDebug().NET.spec===true),'the host watches');
const p0=await Gp.evaluate(()=>RealmDebug().G.ph+'|'+RealmDebug().G.turn+RealmDebug().G.ms);for(let i=0;i<20;i++){await Gp.evaluate(()=>{const b=document.getElementById('nextph');if(b&&!/Waiting/.test(b.textContent))b.click()});await Gp.waitForTimeout(400);if(await Gp.evaluate(()=>RealmDebug().G.ph+'|'+RealmDebug().G.turn+RealmDebug().G.ms)!==p0)break}
ok(await Gp.evaluate(()=>RealmDebug().G.ph+'|'+RealmDebug().G.turn+RealmDebug().G.ms)!==p0,'and the turn moves on without the host');
const er=errs.filter(e=>!/ERR_FAILED/.test(e));ok(!er.length,'no errors '+er.slice(0,3));await S.b.close();console.log(fails?'FAILS '+fails:'PASS');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
