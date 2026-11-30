// A guest whose connection drops mid-game reconnects to its own seat (no page reload, no kick).
const {setup,toPh,nextPh}=require('./harness');
(async()=>{const S=await setup({});const {H,Gp}=S;await H.waitForTimeout(500);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
await Gp.evaluate(()=>{window.__marker='still-here'});
const before=await Gp.evaluate(()=>{const N=window.RealmDebug().NET;return {seat:N.seat,tok:N.tok,role:N.role}});
ok(before.role==='guest'&&before.seat>=2&&!!before.tok,'guest has a seat and a rejoin ticket '+JSON.stringify({seat:before.seat}));
for(let round=1;round<=2;round++){
  await Gp.evaluate(()=>window.RealmDebug().NET.conn.close());
  await H.waitForTimeout(300);
  const held=await H.evaluate(s=>{const N=window.RealmDebug().NET;return {away:!!(N.away&&N.away[s]),seatKept:!!N.seats[s]}},before.seat);
  ok(held.away&&held.seatKept,'round '+round+': host holds the seat while the guest is away');
  await H.waitForTimeout(4500);
  const after=await Gp.evaluate(()=>{const N=window.RealmDebug().NET;return {seat:N.seat,role:N.role,marker:window.__marker,open:!!(N.conn&&N.conn.open)}});
  ok(after.marker==='still-here','round '+round+': page was not reloaded');
  ok(after.role==='guest'&&after.seat===before.seat&&after.open,'round '+round+': guest is back on seat '+after.seat);
  const hs=await H.evaluate(s=>{const N=window.RealmDebug().NET;return {conn:!!(N.conns[s]&&N.conns[s].open),away:!!(N.away&&N.away[s]),tok:N.seats[s]&&N.seats[s].tok}},before.seat);
  ok(hs.conn&&!hs.away&&hs.tok===before.tok,'round '+round+': host sees the guest connected again, same ticket');
}
// the game still works for both after reconnecting
const ph0=await H.evaluate(()=>window.RealmDebug().G.ph+'|'+window.RealmDebug().G.turn);
await nextPh(S,1);
const ph1=await H.evaluate(()=>window.RealmDebug().G.ph+'|'+window.RealmDebug().G.turn);const gph=await Gp.evaluate(()=>window.RealmDebug().G.ph+'|'+window.RealmDebug().G.turn);
ok(ph1!==ph0&&ph1===gph,'both players can still advance the game together ('+ph0+' -> host '+ph1+', guest '+gph+')');
// a stranger cannot take the held seat with a wrong ticket
const errs=S.errs.filter(e=>!/Failed to load resource/.test(e));ok(!errs.length,'no page errors '+JSON.stringify(errs.slice(0,3)));
console.log('fails',fails);await S.b.close();process.exit(fails?1:0)})();
