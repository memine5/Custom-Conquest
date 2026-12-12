// Request EJ: a re-render does not restart the hand's looping animations or the phase step fade-in; a stalled chase says so in the log.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
async function start(big){
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=true;if(big)D0.NET.lobby.set.bigboss=true;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById("l-start").click();{const k=w.document.querySelector("#intro .iskip");if(k)k.click()}
return w}
(async()=>{try{
let w=await start(false);const D=()=>w.RealmDebug(),G=()=>D().G,d=w.document,api=D().api;
// phase step tag: the fade-in plays once per step
const S=w.RealmSim();G().ph=S.PH.indexOf('Move');G().ms='prep';G().turn=2;api.render();
let t=d.querySelector('#phases .phsub');ok(!!t&&!t.classList.contains('phsubstill'),'the step tag fades in when the step starts');
api.render();t=d.querySelector('#phases .phsub');ok(!!t&&t.classList.contains('phsubstill'),'a re-render of the same step shows it without the fade-in');
G().ms='move';api.render();t=d.querySelector('#phases .phsub');ok(!!t&&!t.classList.contains('phsubstill'),'a new step fades in again');
// hand: Treasure cards keep the shared animation rhythm
w.RealmCalm.calm();
const card=d.createElement('div');card.className='hcard tre';d.getElementById('handbar').appendChild(card);w.RealmCalm.calm();
ok(/^-\d/.test(card.style.getPropertyValue('--d34'))&&/^-\d/.test(card.style.getPropertyValue('--d22')),'a Treasure hand card gets a negative animation delay from the shared clock: '+card.style.cssText);
// a chasing Worldbound boss that cannot move says so
w=await start(true);const D2=()=>w.RealmDebug(),G2=()=>D2().G;
const B=w.RealmBigBoss,K=w.RealmBossKw;const L=B.lair();const u=G2().units.find(x=>x.id===L.boss);
u.ch=2;L.chs=2;u.home=0;
G2().units.filter(x=>x.owner===2&&!x.dead&&x.def!=='castle').forEach(x=>{x.at=u.at});
if(!G2().units.some(x=>x.owner===2&&!x.dead&&x.def!=='castle'&&x.at===u.at))G2().units.push({id:G2().nid++,def:'foot',owner:2,at:u.at,hp:1,left:0});
const n0=D2().snapshot(1).logs.length;K.moveOne(L);
const lg=D2().snapshot(1).logs.slice(0,6).join(' | ');
ok(/holds its position/.test(lg),'a chase that does not move is logged: '+lg.slice(0,200));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)}catch(e){console.log('ERR',e.stack);process.exit(1)}})();
