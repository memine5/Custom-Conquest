// Request EH: bosses use the move and teleport animations (u.mv routes)
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=true;D0.NET.lobby.set.bigboss=false;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
const D=w.RealmDebug(),G=D.G,R=w.RealmBosses,WB=w.RealmWorldbound;
const L=G.bs.lairs.find(l=>l.cells.length>2);let u=R.unit(L);L.bi=R.pool.findIndex(b=>b.id==='boss-blood');u.def='boss-blood';
let moved=false;
for(let i=0;i<10&&!moved;i++){const from=u.at,s0=G.mvseq||0;u.mv=null;R.moveAll();u=R.unit(L);if(u.at!==from){moved=true;
 ok(!!u.mv&&u.mv.s>s0&&G.mvseq>s0,'a moving boss writes a move route and bumps the move counter');
 ok(u.mv.r[0]===from&&u.mv.r[u.mv.r.length-1]===u.at,'the route runs from the old space to the new one');
 const blink=w.RealmBossKw.kwOf(u,'blink');
 ok(u.mv.tp===(blink?1:0),'walkers glide (tp 0) and a Blink boss teleports ('+(blink?'blink':'walker')+')');
 }}
ok(moved,'the boss moved in 10 tries');
// teleporting home
const L2=G.bs.lairs[1];const u2=R.unit(L2);const other=L2.cells.find(n=>n!==L2.mid);u2.at=other;u2.mv=null;WB.home(u2);
ok(u2.at===L2.mid&&u2.mv&&u2.mv.tp===1&&u2.mv.r[0]===other&&u2.mv.r[1]===L2.mid,'the trip home is a teleport route');
// the Veiled Stalker (Blink) teleports when it walks
const L3=G.bs.lairs[2];const u3=R.unit(L3);u3.def='boss-blood';L3.bi=R.pool.findIndex(b=>b.id==='boss-blood');
let tp=false;for(let i=0;i<10&&!tp;i++){u3.mv=null;const f=u3.at;R.moveAll();if(u3.at!==f){tp=true;ok(u3.mv&&u3.mv.tp===0&&u3.mv.r.length>=2&&u3.mv.r[0]===f&&u3.mv.r[u3.mv.r.length-1]===u3.at,'a boss without Blink walks (route of spaces)')}}
ok(tp,'the Blink boss moved');
}catch(e){fails++;console.log('ERR',e&&e.stack||e)}
console.log('fails',fails);process.exit(fails?1:0)})();
