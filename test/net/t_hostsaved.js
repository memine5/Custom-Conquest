// Resume a saved/exported game online: same join code, friends get their own kingdoms back; loading into an open room re-seats everyone.
const {setup}=require('./harness');
(async()=>{const S=await setup({});const {H,Gp,ctx,code}=S;await H.waitForTimeout(500);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const NETI=p=>p.evaluate(()=>{const N=window.RealmDebug().NET;return{role:N.role,seat:N.seat,code:N.code,turn:window.RealmDebug().G&&window.RealmDebug().G.turn,status:N.status}});
async function drop(p){await p.evaluate(()=>{try{window.RealmDebug().NET.conn.close()}catch(e){}});await p.waitForTimeout(150);await p.close()}
// name the guest so name-matching is visible, then play a bit so the saved state is not the start
await H.evaluate(()=>{window.RealmDebug().perform({a:'ready',as:1})});
// export the game as text from the host
await H.evaluate(()=>document.getElementById('io-exp').click());await H.waitForTimeout(1200);
const text=await H.evaluate(()=>{const t=document.querySelector('#ioov textarea');return t?t.value:''});
ok(/^CCQ[1J]:/.test(text),'exported text looks right ('+Math.round(text.length/1024)+' KB)');
const turn0=(await NETI(H)).turn;
// ---- A. loading into an OPEN room re-seats the guest (by ticket)
await H.evaluate(()=>{const o=document.getElementById('ioov');if(o)o.hidden=true});
await H.evaluate(()=>document.getElementById('m-load')&&0);
await H.evaluate(t=>{window.__txt=t},text);
await H.evaluate(()=>document.getElementById('m-load').click());await H.waitForTimeout(400);
await H.evaluate(()=>{const ta=document.querySelector('#ioov textarea');ta.value=window.__txt});
await H.evaluate(()=>{[...document.querySelectorAll('#ioov button')].find(b=>/Load game/.test(b.textContent)).click()});await H.waitForTimeout(2500);
let g=await NETI(Gp);ok(g.role==='guest'&&g.seat===2,'A. guest still has kingdom 2 after the host loaded a game into the open room');
ok(g.turn===turn0,'A. guest sees the loaded game (turn '+g.turn+')');
// ---- B. host closes, comes back, loads the text and hosts it online with the SAME code
await drop(Gp);await H.waitForTimeout(300);
await H.close();
const H2=await ctx.newPage();await H2.goto('http://cc.test/');await H2.waitForTimeout(700);
await H2.fill('#m-name','Player');
await H2.click('#m-load');await H2.waitForTimeout(400);
await H2.evaluate(t=>{const ta=document.querySelector('#ioov textarea');ta.value=t},text);
await H2.evaluate(()=>{[...document.querySelectorAll('#ioov button')].find(b=>/Load game/.test(b.textContent)).click()});await H2.waitForTimeout(2000);
const hb=await H2.evaluate(()=>{const b=document.getElementById('m-hostgame-in');return b&&!b.hidden});ok(hb,'B. the in-game menu offers "Host this game online" after loading text');
await H2.evaluate(()=>document.getElementById('m-hostgame-in').click());await H2.waitForTimeout(1500);
let h=await NETI(H2);ok(h.role==='host'&&h.code===code,'B. hosting again with the SAME join code ('+h.code+' vs '+code+')');
ok((await H2.evaluate(()=>!!window.RealmDebug().G&&!window.RealmDebug().NET.lobby)),'B. it went straight to the board, no lobby');
// a friend joins with the same code and the same name -> own kingdom (matched by name, new browser)
const J=await ctx.newPage();await J.goto('http://cc.test/');await J.waitForTimeout(500);await J.evaluate(()=>localStorage.clear());
await J.fill('#m-name','Player');await J.fill('#m-code',code);await J.click('#m-join');await J.waitForTimeout(2000);
g=await NETI(J);ok(g.role==='guest'&&g.seat===2,'B. friend rejoined with the same code and landed in kingdom '+g.seat);
ok(g.turn===turn0,'B. and sees the saved game (turn '+g.turn+')');
// ---- C. a second host trying the same code gets a new one (the old code is still in use)
const H3=await ctx.newPage();await H3.goto('http://cc.test/');await H3.waitForTimeout(700);
await H3.click('#m-load');await H3.waitForTimeout(400);
await H3.evaluate(t=>{document.querySelector('#ioov textarea').value=t},text);
await H3.evaluate(()=>{[...document.querySelectorAll('#ioov button')].find(b=>/Load game/.test(b.textContent)).click()});await H3.waitForTimeout(2000);
await H3.evaluate(()=>document.getElementById('m-hostgame-in').click());await H3.waitForTimeout(2500);
h=await NETI(H3);ok(h.role==='host'&&h.code&&h.code!==code,'C. the second host got a different code ('+h.code+')');
ok(/new code/i.test(h.status),'C. and was told why: '+h.status.slice(0,90));
const errs=S.errs.filter(e=>!/Failed to load resource/.test(e));ok(!errs.length,'no page errors '+JSON.stringify(errs.slice(0,3)));
console.log('fails',fails);await S.b.close();process.exit(fails?1:0)})();
