// Joining a game in progress: your own kingdom back by ticket, then by name, otherwise a list to pick from.
const {setup}=require('./harness');
(async()=>{const S=await setup({});const {H,Gp,ctx,code}=S;await H.waitForTimeout(500);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const nets=p=>p.evaluate(()=>{const N=window.RealmDebug().NET;return{role:N.role,seat:N.seat,tok:N.tok,msg:(document.getElementById('m-msg')||{}).textContent||''}});
async function drop(p){await p.evaluate(()=>{try{window.RealmDebug().NET.conn.close()}catch(e){}});await p.waitForTimeout(150);await p.close()}
async function joiner(name,clear){const p=await ctx.newPage();await p.goto('http://cc.test/');await p.waitForTimeout(500);
  if(clear)await p.evaluate(()=>localStorage.clear());
  await p.fill('#m-name',name);await p.fill('#m-code',code);await p.click('#m-join');return p}
const hostSeat2=()=>H.evaluate(()=>{const N=window.RealmDebug().NET;return{live:!!(N.conns[2]&&N.conns[2].open),name:N.seats[2]&&N.seats[2].n,known:N.known[2]&&N.known[2].n,away:!!(N.away&&N.away[2])}});
const first=await nets(Gp);ok(first.seat===2,'first guest has kingdom 2');
const stored=await Gp.evaluate(c=>localStorage.getItem('cc-room-'+c),code);ok(!!stored&&JSON.parse(stored).seat===2,'the guest browser remembers a ticket for this room code');
await H.evaluate(()=>{window.RealmDebug().NET.awayHold=2500});
// 1. ticket: close the page, open a new one in the same browser with a DIFFERENT name
await drop(Gp);await H.waitForTimeout(500);
let h=await hostSeat2();ok(h.away&&!h.live,'host notices the guest left and holds the kingdom');
let P=await joiner('Zed',false);await P.waitForTimeout(1800);
let n=await nets(P);ok(n.seat===2&&n.role==='guest','1. rejoined with the saved ticket: kingdom '+n.seat);
ok(await P.evaluate(()=>!document.getElementById('seatpick')),'1. no kingdom list was needed');
// 2. name: a browser with no ticket, same name as the kingdom's last player
await drop(P);await H.waitForTimeout(500);
P=await joiner('Zed',true);await P.waitForTimeout(1800);
n=await nets(P);ok(n.seat===2,'2. rejoined by name, no ticket: kingdom '+n.seat);
// 3. someone new: gets the list once the waiting time is over, then picks kingdom 2
const lst=p=>p.evaluate(()=>{const o=document.getElementById('seatpick');return o?[...o.querySelectorAll('.spopt')].map(b=>({seat:+b.dataset.seat,text:b.textContent})):null});
await drop(P);await H.waitForTimeout(3200);
h=await hostSeat2();ok(!h.live&&!h.away,'kingdom 2 is now open (waiting time over); host remembers '+h.known);
P=await joiner('Quinn',true);await P.waitForTimeout(1800);
let pick=await lst(P);
ok(pick&&pick.some(o=>o.seat===2&&/Zed/.test(o.text)),'3. a new name sees the kingdom list incl. kingdom 2 "last played by Zed": '+JSON.stringify(pick));
await P.click('#seatpick .spopt[data-seat="2"]');await P.waitForTimeout(1200);
n=await nets(P);ok(n.seat===2,'3. picked kingdom 2');
ok(await P.evaluate(()=>!document.getElementById('seatpick')),'3. the list closes once seated');
// 4. a kingdom with a connected player is never offered or taken
let P2=await joiner('Robin',true);await P2.waitForTimeout(1800);
pick=await lst(P2);ok(pick&&pick.length>=1&&!pick.some(o=>o.seat===2),'4. kingdom 2 (connected) is not offered: '+JSON.stringify(pick.map(o=>o.seat)));
await P2.click('#seatpick .spopt[data-seat="3"]');await P2.waitForTimeout(1000);
n=await nets(P2);ok(n.seat===3,'4. second newcomer took kingdom 3');
const P3=await joiner('Sage',true);await P3.waitForTimeout(1800);
pick=await lst(P3);ok(pick&&pick.length===2&&pick[0].seat===4&&!(pick[1].seat>0),'4. only kingdom 4 is left, or watching: '+JSON.stringify(pick&&pick.map(o=>o.seat)));
await P3.click('#seatpick .spopt');await P3.waitForTimeout(1000);
const P4=await joiner('Taylor',true);await P4.waitForTimeout(1800);
const msg=await P4.evaluate(()=>(document.getElementById('m-msg')||{}).textContent+' | '+window.RealmDebug().NET.status);
ok(/You are watching this game/.test(msg),'4. with every kingdom taken a newcomer watches: '+msg.slice(0,70));
n=await nets(P4);ok(![1,2,3,4].includes(n.seat),'4. and gets no kingdom ('+n.seat+')');
ok(await P4.evaluate(()=>{const G=window.RealmDebug().G;return G.units.length>0&&[1,2,3,4].every(k=>!(G.cards.hand[k]||[]).filter(Boolean).length)}),'4. sees the board but nobody\'s cards');
ok(await P4.evaluate(()=>!document.getElementById('seatpick')),'4. and shows no list');
h=await hostSeat2();ok(h.live&&h.name==='Quinn','4. nobody lost their kingdom ('+h.name+')');
const errs=S.errs.filter(e=>!/Failed to load resource/.test(e));ok(!errs.length,'no page errors '+JSON.stringify(errs.slice(0,3)));
console.log('fails',fails);await S.b.close();process.exit(fails?1:0)})();
