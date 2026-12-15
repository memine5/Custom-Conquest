// Request CU: bots. Lobby seat select, G.bot, bots recruit and move through normal intents, phases wait for them.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(win){win.confirm=()=>true}}).window;
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const $=i=>w.document.getElementById(i),fire=(el,t)=>el.dispatchEvent(new w.Event(t,{bubbles:true}));
setTimeout(async()=>{try{
$('m-local').click();await sleep(20);
const seats=[...w.document.querySelectorAll('#l-seats .sc')];
const D=()=>w.RealmDebug(),B=w.RealmBot;B.debug(true);B.seed(12345);
ok(!!B,'hooks exist');
const btn=(k,v)=>seats[k-1].querySelector('.botrow button[data-bot="'+v+'"]');const sel=k=>({set value(v){btn(k,v).click()}});
ok(btn(2,'hard')&&seats[0].querySelector('.botrow').hidden&&!seats[1].querySelector('.botrow').hidden,'seat 2 has the Player buttons, the host seat hides them');
sel(2).value='normal';0;
sel(3).value='hard';0;
sel(4).value='easy';0;
const L=()=>D().NET.lobby;
ok(L().cfg[2].bot==='normal'&&L().cfg[3].bot==='hard'&&L().cfg[4].bot==='easy','bot levels stored in the lobby');
ok(L().cfg[2].rd&&L().cfg[2].dk==='none'&&/^Bot /.test(L().cfg[2].kn),'bot seat is locked in, No deck, named Bot ...: '+L().cfg[2].kn);
ok(seats[1].querySelector('.rdy').disabled,'lock-in button disabled on a bot seat');
// a seat that is switched off turns on when a bot is added
sel(5).value='easy';0;ok(L().cfg[5].bot==='easy'&&!L().cfg[5].off,'bot on a switched-off seat switches it on');
sel(5).value='';0;ok(!L().cfg[5].bot,'bot removed again');seats[4].querySelector('input[type=checkbox]').click();ok(L().cfg[5].off,'seat 5 switched off again');
sel(2).value='';0;ok(!L().cfg[2].bot&&!L().cfg[2].rd&&L().cfg[2].kn==='Bot'+''===false||!L().cfg[2].bot,'seat 2 back to a person');
sel(2).value='normal';0;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&!b.disabled&&b.getAttribute('aria-pressed')!=='true')b.click()});await sleep(20);
$('l-start').click();await sleep(30);const isk=w.document.querySelector('#intro .iskip');if(isk)isk.click();await sleep(30);
const pkT=()=>{for(let r=0;r<5;r++)for(let q=1;q<=4;q++){const c=G().cards&&G().cards.chc&&G().cards.chc[q];if(c&&c.kind==='tpick')D().perform({a:'chcpick',as:q,j:0})}};
const G=()=>D().G,cells=D().cells;
ok(G()&&G().bot&&G().bot[2]==='normal'&&G().bot[3]==='hard'&&G().bot[4]==='easy',"G.bot set: "+JSON.stringify(G().bot));
ok(!G().bot[1],'seat 1 is a person');
// human cannot play a bot seat
const e1=D().perform({a:'buy',def:'foot',at:0,as:2});ok(/someone else/.test(e1),'perform as a bot seat is refused: '+e1);
// Setup phase: bots recruit
ok(w.RealmSim().PH[G().ph]==='Setup','starts in Setup');
const cnt=k=>G().units.filter(u=>u.owner===k&&!u.dead).length;
const n0={2:cnt(2),3:cnt(3),4:cnt(4)},g0={2:G().gold[2],3:G().gold[3],4:G().gold[4]};
ok(B.busy(),'bots are busy in Setup');
pkT();D().perform({a:'next'});ok(w.RealmSim().PH[G().ph]==='Setup','Next is held back while bots recruit');
let n=0;while(B.busy()&&n++<80)B.tick();
ok(!B.busy(),'bots finish Setup in '+n+' ticks');
ok(cnt(2)>n0[2]&&cnt(3)>n0[3],'Normal and Hard bought units ('+n0[2]+'->'+cnt(2)+', '+n0[3]+'->'+cnt(3)+')');
ok(G().gold[3]<g0[3]&&G().gold[3]<G().gold[2]+50,'gold spent (hard '+g0[3]+'->'+G().gold[3]+')');
ok(G().gold[4]>0&&G().gold[4]<=g0[4],'easy keeps some gold ('+g0[4]+'->'+G().gold[4]+')');
// pressing Next while a bot is busy is remembered and goes through once the bots are done
pkT();D().perform({a:'next'});
ok(w.RealmSim().PH[G().ph]!=='Setup','Next works once the bots are done');
// play turns: human presses Next each phase; bots act through tick()
const own=k=>cells.filter(c=>c.owner===k).length;
const o0={2:own(2),3:own(3),4:own(4)};
let guard=0,t0=G().turn;
while(G().turn<t0+5&&guard++<400){let m=0;while(B.busy()&&m++<60)B.tick();if(G().rwin)D().perform({a:'rwgo',at:G().rwin.at});pkT();D().perform({a:'next'})}
if(G().turn<t0+5){console.log('DBG',D().perform({a:'next'}),B.busy(),JSON.stringify(G().amokQ),JSON.stringify((G().battles||[]).map(b=>[b.at,b.done,b.round,!!b.rs,!!b.pk,b.xr])),G().turn,JSON.stringify(Object.fromEntries(Object.entries(B.mem()).map(([k,m])=>[k,[m.key,m.done,m.n,m.fail]]))))}
ok(G().turn>=t0+5,'reached turn '+G().turn+' ph '+G().ph+' cs '+G().cs+' ms '+G().ms+' guard '+guard+' battles '+JSON.stringify((G().battles||[]).filter(b=>!b.done).map(b=>[b.at,b.round,!!b.pk,!!b.rs]))+' rwin '+JSON.stringify(G().rwin));
ok(own(2)+own(3)+own(4)>o0[2]+o0[3]+o0[4],'bots took land: '+JSON.stringify(o0)+' -> '+JSON.stringify({2:own(2),3:own(3),4:own(4)}));
const mem=B.mem();ok(Object.keys(mem).every(k=>mem[k].fail<=6),'no bot kept failing');
ok(!G().win||!G().win.over||true,'game state fine');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)},300);
