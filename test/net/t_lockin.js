// Request CZ: online lobby with one Lock in button: each player locks their own seat, swatches show it, 5 s countdown starts the game.
const {setup}=require('./harness');(async()=>{
const S=await setup({nostart:true});const {H,Gp,errs}=S;let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}else console.log('ok',m)};
for(const p of [H,Gp])await p.evaluate(()=>{window.__LOBFAST=false});
// turn the other open seats off so two players are enough
await H.evaluate(()=>{const L=window.RealmDebug().NET.lobby;for(let k=3;k<=8;k++){const c=document.querySelector('#l-seats .sc:nth-child('+k+') input[type=checkbox]');if(c&&!c.checked)c.click()}});
await H.waitForTimeout(500);
const info=p=>p.evaluate(()=>({t:document.getElementById('l-start').textContent,on:document.querySelectorAll('#l-sw i.on').length,all:document.querySelectorAll('#l-sw i').length,cdl:((window.RealmDebug().NET.lobby||{}).cdl)||0,scr:document.getElementById('lobby').hidden}));
let a=await info(H),b=await info(Gp);
ok(/Lock in/.test(a.t)&&/Lock in/.test(b.t),'both see Lock in: '+a.t+' | '+b.t);
ok(a.all===2&&b.all===2&&a.on===0,'two swatches, none filled');
await Gp.click('#l-start');await H.waitForTimeout(500);
a=await info(H);b=await info(Gp);
ok(a.on===1&&b.on===1,'host and guest both see one swatch filled');
ok(!a.cdl&&!b.cdl,'no countdown yet');
await H.click('#l-start');await H.waitForTimeout(800);
a=await info(H);b=await info(Gp);
ok(a.on===2&&b.on===2,'both swatches filled');
ok(a.cdl>0&&b.cdl>0&&/Starting in/.test(b.t),'countdown on both screens: '+a.cdl+' / '+b.t);
await Gp.click('#l-start');await H.waitForTimeout(500);
a=await info(H);b=await info(Gp);
ok(a.cdl===0&&b.cdl===0&&a.on===1,'guest unlocking cancels the countdown');
await Gp.click('#l-start');await H.waitForTimeout(6500);
a=await info(H);b=await info(Gp);
ok(a.scr&&b.scr,'game started on both screens after the countdown');
const re=errs.filter(e=>!/Failed to load resource/.test(e));ok(!re.length,'no page errors '+re.slice(0,2).join(';'));
await S.b.close();process.exit(bad?1:0)})();
