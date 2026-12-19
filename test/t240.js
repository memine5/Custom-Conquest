// Request GH: Trophy cards carry their deck for the draw/discard animations, and leave with a discard animation
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=true;D0.NET.lobby.set.bigboss=false;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
w.Element.prototype.getBoundingClientRect=function(){return{left:10,top:10,width:100,height:150,right:110,bottom:160,x:10,y:10}};
const D=()=>w.RealmDebug(),G=()=>D().G,T=w.RealmTrophy,B=w.RealmBosses;
const nm=dk=>B.pool.find(b=>b.dk===dk).name;
const acting=D().acting!==undefined?D().acting:1;
[1,2,3,4].forEach(k=>{const d=T.of(k);if(d)delete G().bs.pw[nm(d)]});
T.give(acting,nm('stone'));
w.document.getElementById('handbar').hidden=false;
T.render();
let el=w.document.querySelector('#handbar .hcard.tro');
ok(!!el&&el.dataset.deck==='stone','the Trophy card carries its deck ('+(el&&el.dataset.deck)+')');
const l0=w.RealmTrophyLost();
delete G().bs.pw[nm('stone')];
T.render();
ok(!w.document.querySelector('#handbar .hcard.tro'),'the Trophy card is gone from the hand');
ok(w.RealmTrophyLost()===l0+1,'losing it plays one discard animation ('+(w.RealmTrophyLost()-l0)+')');
T.render();
ok(w.RealmTrophyLost()===l0+1,'not again on the next render');
T.give(acting,nm('nature'));T.render();
el=w.document.querySelector('#handbar .hcard.tro');ok(!!el&&el.dataset.deck==='nature','a new Trophy card carries its own deck');
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0);
}catch(e){console.log('ERR',e.message,e.stack.split('\n').slice(0,3).join('|'));process.exit(1)}})();
