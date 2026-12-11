// Request CW: bots retreat from lost battles (Normal under 1/2 strength, Hard under 3/4, never Easy, Hard not from a castle).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,PH=w.RealmSim().PH,B=w.RealmBot;B.debug(true);G().sandbox=false;
const land=n=>!C[n].sea&&!C[n].dungeon;const empty=n=>!G().units.some(u=>u.at===n)&&!C[n].cap;
const spawn=(d,o,n,at)=>{for(let i=0;i<n;i++)G().units.push({id:G().nid++,def:d,owner:o,at,hp:d==='castle'?10:1,left:2})};
const X=C.findIndex((c,i)=>land(i)&&empty(i)&&c.nb.filter(n=>land(n)&&empty(n)).length>=2);
C[X].nb.forEach(n=>{if(land(n)&&empty(n)){C[n].owner=0;C[n].own2=0}});
const setup=(nBot,nHum,lvl)=>{const g=G();g.units=g.units.filter(u=>(u.def==='castle'&&u.at!==X)||u.owner===9);g.battles=[];C[X].owner=0;
 spawn('foot',2,nBot,X);spawn('foot',1,nHum,X);g.bot={2:lvl};g.turn=1;g.ph=PH.indexOf('Combat');g.cs='strike';g.csT=1;
 g.units.filter(u=>u.at===X).forEach(u=>u.left=2);
 const b={at:X,att:{1:1},round:1,log:[],done:false,sides:[1,2],remote:{},assist:{}};g.battles=[b];return b};
const api=w.RealmIllusion();
let b=setup(1,6,'normal');
ok(api.rwNeed(b).indexOf(2)>=0,'Normal bot at 1 against 6 joins the round menu to retreat');
b=setup(1,6,'easy');ok(api.rwNeed(b).indexOf(2)<0,'Easy never retreats');
b=setup(4,6,'normal');ok(api.rwNeed(b).indexOf(2)<0,'Normal at 4 against 6 is not under half: fights on');
b=setup(4,6,'hard');ok(api.rwNeed(b).indexOf(2)>=0,'Hard at 4 against 6 (under three quarters) retreats');
b=setup(5,6,'hard');ok(api.rwNeed(b).indexOf(2)<0,'Hard at 5 against 6 fights on');
b=setup(1,6,'hard');spawn('castle',2,1,X);b.round=1;ok(api.rwNeed(b).indexOf(2)<0,'Hard does not leave a castle space');
b=setup(1,6,'normal');b.round=0;ok(api.rwNeed(b).indexOf(2)<0,'no retreat before the first round is over');
// the round menu is answered by the bot
b=setup(1,6,'normal');G().rwin={at:X,need:[2],ok:{},t:'t',rd:1};
ok(B.busy(),'the phase waits while the bot owes an answer');
B.tick();
ok(G().rwin&&G().rwin.ok[2]||!G().rwin,'the bot answered the round menu');
ok(b.log.some(l=>/tries to retreat/.test(l)),'it rolled a retreat: '+b.log.slice(-2).join(' / '));
// a bot with nowhere to go fights on
b=setup(1,6,'normal');G().rwin={at:X,need:[2],ok:{},t:'t2',rd:1};
C[X].nb.forEach(n=>{C[n].owner=1;spawn('foot',1,1,n)});
ok(api.rwNeed(b).indexOf(2)<0,'no safe space: the bot does not ask to retreat');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
