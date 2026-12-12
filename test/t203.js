// Request EI: the Worldbound boss gives the winner's own deck Trophy card, a later winner takes it
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=true;D0.NET.lobby.set.bigboss=true;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
const D=w.RealmDebug(),G=D.G,R=w.RealmBosses,B=w.RealmBigBoss;
const L=B.lair();const bigDk=R.pool[L.bi].dk;const dks=R.pool.map(b=>b.dk).filter(d=>d!==bigDk);
const C=D.api.cardsState?D.api.cardsState():null;
const cards=w.RealmCards;const deck=(w.RealmDebug().api.ensureCards?w.RealmDebug().api.ensureCards():G.cards);
const dkOf=k=>deck.deck[k];deck.deck[1]=dks[0];deck.deck[2]=dks[1];deck.deck[3]='none';
const nmOf=d=>R.pool.find(b=>b.dk===d).name;
const beat=(k,chasing)=>{L.resp=G.turn;R.newTurn();const u=R.unit(L);L.chs=chasing?1:0;u.dead=true;u.hp=0;G.bs.lk[u.id]=k;R.rewards()};
const hold=k=>Object.keys(G.bs.pw).filter(n=>G.bs.pw[n]===k);
beat(1,false);
ok(hold(1).length===1&&hold(1)[0]===nmOf(dks[0]),'player 1 gets the Trophy card of their own deck ('+hold(1)+')');
ok(G.bs.pw[L.nm]!==1,'not the Worldbound boss\'s own card');
beat(2,false);
ok(hold(1).length===0,'player 2 beating it takes the card from player 1');
ok(hold(2).length===1&&hold(2)[0]===nmOf(dks[1]),'and gains the Trophy card of their own deck ('+hold(2)+')');
ok((G.bs.tf||[]).some(e=>e.from===1&&e.to===2&&e.nw),'the steal pop-up entry names the new card');
beat(3,false);
ok(hold(3).length===1&&hold(2).length===0,'a player with no deck takes it and gets a random deck card ('+hold(3)+')');
beat(2,true);
ok(hold(2).length===0&&hold(3).length===1,'beating it while it chases gives no Trophy card');
}catch(e){fails++;console.log('ERR',e&&e.stack||e)}
console.log('fails',fails);process.exit(fails?1:0)})();
