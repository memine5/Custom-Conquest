// Request CU: online game with a host, a guest and a bot on seat 3. The bot plays by itself; the guest sees it,
// except its hidden Rogues (Stealth: hidden while no enemy unit is in or next to their space).
const {setup,nextPh,info}=require('./harness');(async()=>{
const S=await setup({lobby:async(H,Gp)=>{
 const hasSel=await H.evaluate(()=>!!document.querySelector('#l-seats .sc:nth-child(3) .botrow button'));
 console.log('host has bot select:',hasSel);
 await H.evaluate(()=>{document.querySelector('#l-seats .sc:nth-child(3) .botrow button[data-bot="normal"]').click()});
 await Gp.waitForTimeout(500);
 console.log('guest lobby sees the bot:',await Gp.evaluate(()=>window.RealmDebug().NET.lobby.cfg[3].bot),'| guest bot select hidden:',await Gp.evaluate(()=>document.querySelector('#l-seats .sc:nth-child(3) .botrow').hidden));
}});
const {H,Gp,errs}=S;let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}else console.log('ok',m)};
const st=p=>p.evaluate(()=>{const G=window.RealmDebug().G;return{bot:G.bot,u3:G.units.filter(u=>u.owner===3&&!u.dead).length,ids:G.units.filter(u=>u.owner===3&&!u.dead).map(u=>u.def+'#'+u.id),g3:G.gold[3],turn:G.turn,ph:G.ph}});
let a=await st(H),b=await st(Gp);
ok(a.bot&&a.bot[3]==='normal','host: G.bot = '+JSON.stringify(a.bot));
ok(b.bot&&b.bot[3]==='normal','guest: G.bot = '+JSON.stringify(b.bot));
/* units the guest lacks, by type; and any it has that the host does not */
const gap=(a,b)=>({miss:a.ids.filter(i=>!b.ids.includes(i)),extra:b.ids.filter(i=>!a.ids.includes(i))});
const onlyRogues=(a,b)=>{const g=gap(a,b);return !g.extra.length&&g.miss.every(i=>/^rogue#/.test(i))};
// the bot always has one Rogue, alone in its capital's space area, so the hidden case is tested every time
const rg=await H.evaluate(()=>{const D=RealmDebug(),G=D.G,c=D.cells.findIndex(c=>c.cap===3),id=G.nid++;G.units.push({id,def:'rogue',owner:3,at:c,hp:1,left:0});return{id,c}});
// let the bot recruit in Setup, then play on
await H.waitForTimeout(4000);
a=await st(H);b=await st(Gp);
ok(a.u3>0&&onlyRogues(a,b),'the guest sees the same bot units, except hidden Rogues ('+a.u3+' / '+b.u3+', missing: '+gap(a,b).miss.join(' ')+')');
ok(gap(a,b).miss.includes('rogue#'+rg.id),'the Rogue with nobody near it is hidden from the guest');
const u0=a.u3;
await nextPh(S,6);
await H.waitForTimeout(2500);
a=await st(H);b=await st(Gp);
ok(a.turn>=1&&b.turn===a.turn&&b.ph===a.ph,'host and guest are in the same phase: turn '+a.turn+' ph '+a.ph);
ok(a.u3>=u0&&onlyRogues(a,b),'bot units still match, except hidden Rogues ('+u0+' -> '+a.u3+' / '+b.u3+', missing: '+gap(a,b).miss.join(' ')+')');
// a guest unit next to the Rogue reveals it
await H.evaluate(id=>{const D=RealmDebug(),G=D.G,r=G.units.find(u=>u.id===id);G.units.push({id:G.nid++,def:'foot',owner:2,at:D.cells[r.at].nb.find(n=>!D.cells[n].sea),hp:1,left:0})},rg.id);
await H.evaluate(()=>RealmDebug().perform({a:'planrun',on:false}));await H.waitForTimeout(1500);
b=await st(Gp);ok(b.ids.includes('rogue#'+rg.id),'with a guest unit next to it the guest sees the Rogue');
console.log(errs.filter(x=>!/ERR_FAILED/.test(x)).slice(0,5));
await S.b.close();process.exit(bad?1:0)})()
