// Request CU: online game with a host, a guest and a bot on seat 3. The bot plays by itself; the guest sees it.
const {setup,nextPh,info}=require('./harness');(async()=>{
const S=await setup({lobby:async(H,Gp)=>{
 const hasSel=await H.evaluate(()=>!!document.querySelector('#l-seats .sc:nth-child(3) .botrow button'));
 console.log('host has bot select:',hasSel);
 await H.evaluate(()=>{document.querySelector('#l-seats .sc:nth-child(3) .botrow button[data-bot="normal"]').click()});
 await Gp.waitForTimeout(500);
 console.log('guest lobby sees the bot:',await Gp.evaluate(()=>window.RealmDebug().NET.lobby.cfg[3].bot),'| guest bot select hidden:',await Gp.evaluate(()=>document.querySelector('#l-seats .sc:nth-child(3) .botrow').hidden));
}});
const {H,Gp,errs}=S;let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}else console.log('ok',m)};
const st=p=>p.evaluate(()=>{const G=window.RealmDebug().G;return{bot:G.bot,u3:G.units.filter(u=>u.owner===3&&!u.dead).length,g3:G.gold[3],turn:G.turn,ph:G.ph}});
let a=await st(H),b=await st(Gp);
ok(a.bot&&a.bot[3]==='normal','host: G.bot = '+JSON.stringify(a.bot));
ok(b.bot&&b.bot[3]==='normal','guest: G.bot = '+JSON.stringify(b.bot));
// let the bot recruit in Setup, then play on
await H.waitForTimeout(4000);
a=await st(H);b=await st(Gp);
ok(a.u3>0&&b.u3===a.u3,'the guest sees the same bot units ('+a.u3+' / '+b.u3+')');
const u0=a.u3;
await nextPh(S,6);
await H.waitForTimeout(2500);
a=await st(H);b=await st(Gp);
ok(a.turn>=1&&b.turn===a.turn&&b.ph===a.ph,'host and guest are in the same phase: turn '+a.turn+' ph '+a.ph);
ok(a.u3>=u0&&b.u3===a.u3,'bot units still match ('+u0+' -> '+a.u3+' / '+b.u3+')');
console.log(errs.filter(x=>!/ERR_FAILED/.test(x)).slice(0,5));
await S.b.close();process.exit(bad?1:0)})()
