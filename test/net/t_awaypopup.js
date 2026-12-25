// The "player lost connection / waiting for them" popup, for the host and for the player who dropped.
const {setup}=require('./harness');
(async()=>{const S=await setup({});const {H,Gp}=S;await H.waitForTimeout(500);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const pop=p=>p.evaluate(()=>{const b=document.getElementById('awaypop');return b&&!b.hidden?b.innerText.replace(/\s+/g,' ').trim():''});
ok((await pop(H))==='' && (await pop(Gp))==='','no popup while everyone is connected');
// 1. the guest's link drops
await Gp.evaluate(()=>window.RealmDebug().NET.conn.close());await H.waitForTimeout(900);
let t=await pop(H);ok(/lost connection\. Waiting for them… \d:\d\d/.test(t),'host sees the waiting popup with a countdown: "'+t+'"');
ok(t.includes(await H.evaluate(()=>window.RealmSim&&window.RealmDebug().F?window.RealmDebug().F[2].name:'Gilded League')),'it names the kingdom');
t=await pop(Gp);ok(/Connection lost\. Reconnecting… \(attempt \d+\)/.test(t),'the dropped player sees their own reconnecting popup: "'+t+'"');
const box=await H.evaluate(()=>{const b=document.getElementById('awaypop');const r=b.getBoundingClientRect();return{z:+getComputedStyle(b).zIndex,pe:getComputedStyle(b).pointerEvents,top:r.top,cx:r.left+r.width/2,vw:innerWidth}});
ok(box.z>=98&&box.pe==='none'&&Math.abs(box.cx-box.vw/2)<5,'popup is above animations, click-through and top-middle ('+JSON.stringify(box)+')');
// 2. the guest comes back
await H.waitForTimeout(3500);
t=await pop(H);ok(/is back/.test(t)&&!/lost connection/.test(t),'host sees "is back" when they return: "'+t+'"');
t=await pop(Gp);ok(/Reconnected/.test(t),'the player sees "Reconnected": "'+t+'"');
await H.waitForTimeout(4500);
ok((await pop(H))===''&&(await pop(Gp))==='','both popups disappear by themselves');
// 3. the guest goes away for good: after the waiting time the host is told we stop waiting
await H.evaluate(()=>{window.RealmDebug().NET.awayHold=2500});
await Gp.evaluate(()=>{window.RealmDebug().NET.conn.close();window.RealmDebug().NET.role='solo'});  // no reconnect attempts from this page
await H.waitForTimeout(1000);
t=await pop(H);ok(/lost connection\. Waiting for them… 0:0[1-3]/.test(t),'3. countdown is running: "'+t+'"');
await H.waitForTimeout(2300);
t=await pop(H);ok(/Not waiting for .* any more/.test(t)&&/rejoin any time/.test(t),'3. then it says we stop waiting: "'+t+'"');
await H.waitForTimeout(8500);
ok((await pop(H))==='','3. and the notice goes away');
const errs=S.errs.filter(e=>!/Failed to load resource/.test(e));ok(!errs.length,'no page errors '+JSON.stringify(errs.slice(0,3)));
console.log('fails',fails);await S.b.close();process.exit(fails?1:0)})();
