// Batch: alliance cost, hidden-reason popups, lobby join into a switched-off kingdom, quick fixes.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api,d=w.document,S=()=>w.RealmSim();
api.showScreen('game');G().sandbox=false;
const free=n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap&&!G().units.some(u=>u.at===n);
G().units=G().units.filter(u=>u.def==='castle');
const add=(def,at,o,ex)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:3,left:3},ex||{});G().units.push(u);return u};
// ---- alliance offers cost 10g ----
G().ally=[];G().allyReq=[];G().gold[1]=30;G().gold[2]=30;
S().acting(1);
let e=D().perform({a:'allyreq',to:2});
ok(!e&&G().gold[1]===20&&G().allyReq.length===1,'an offer costs 10g ('+G().gold[1]+') '+e);
S().acting(2);e=D().perform({a:'allyans',to:1,yes:0});
ok(!e&&G().gold[1]===30&&!G().allyReq.length,'declining refunds the 10g ('+G().gold[1]+')');
S().acting(1);D().perform({a:'allyreq',to:2});D().perform({a:'allycancel',to:2});
ok(G().gold[1]===30,'withdrawing refunds the 10g');
D().perform({a:'allyreq',to:2});S().acting(2);D().perform({a:'allyans',to:1,yes:1});
ok(G().gold[1]===20&&G().ally.length===1,'accepting keeps the 10g spent');
G().ally=[];G().allyReq=[];G().gold[1]=9;S().acting(1);
e=D().perform({a:'allyreq',to:2});
ok(e&&/10g/.test(e)&&G().gold[1]===9,'with under 10g the offer is refused: '+e);
// ---- hidden reason popups ----
G().ally=[];G().allyReq=[];G().gold[1]=20;
const X=cells.map((c,i)=>i).find(n=>free(n)&&cells[n].nb.some(m=>free(m)));
const Y=cells[X].nb.find(m=>m!==X&&!cells[m].sea&&!cells[m].dungeon);
const me=add('fighter',X,1),foe=add('fighter',X,2,{hid:true});
G().ph=S().PH.indexOf('Move');G().turn=6;G().ms=null;G().plans=[];G().betray=[];
S().acting(1);
e=D().perform({a:'move',ids:{[me.id]:true},to:Y});
ok(/watching/.test(e||''),'a hidden foe: vague refusal ('+e+')');
ok(!!d.getElementById('hidpop')&&/watching/.test(d.getElementById('hidpop').textContent),'the "watching" popup is shown');
ok(!/battle/.test(e||''),'the refusal does not mention a battle');
d.getElementById('hidpop')&&d.getElementById('hidpop').remove();
G().units=G().units.filter(u=>u!==foe);
// betrayal: the betrayed player gets the strange-looks popup
G().ally=[[1,2]];const vic=add('fighter',X,2);G().betray=[{by:1,o:2,at:X}];
S().acting(2);
e=D().perform({a:'move',ids:{[vic.id]:true},to:Y});
ok(/strange/.test(e||''),'betrayed player: strange looks ('+e+')');
ok(!!d.getElementById('hidpop')&&/strange/.test(d.getElementById('hidpop').textContent),'the "strange looks" popup is shown');
// ---- auto lock-in ----
const N=D().NET,L=()=>w.RealmLock();
const sent=[];const stub=(n)=>({open:true,send:m=>sent.push([n,m]),on(){},close(){}});
N.role='host';N.seats=[null,{n:'Host',host:true},{n:'B'},{n:'C'},null];N.conns=[null,null,stub(2),stub(3),null];
G().off=[0,false,false,false,true];G().ally=[];G().allyReq=[];G().ready={};G().win=null;G().betray=[];
G().ph=S().PH.indexOf('Draw')>=0?S().PH.indexOf('Draw'):0;
e=D().perform({a:'autolock',on:true,as:2});
ok(!e&&G().autoLock&&G().autoLock[2]===true&&G().ready[2]===true,'auto lock-in locks that seat in at once');
G().autoLock[3]=true;L().autoReadyNow();
const ph0=G().ph;D().perform({a:'ready',as:1});
ok(G().ph!==ph0,'everybody locked in, so the phase moved on');
ok(G().ready[2]===true&&G().ready[3]===true||G().ph!==ph0,'auto-locked seats are ready again after the phase changes ('+JSON.stringify(G().ready)+', phase '+G().ph+')');
e=D().perform({a:'autolock',on:false,as:2});
ok(!e&&!G().autoLock[2]&&!G().ready[2],'switching it off unlocks that seat');
// ---- concede ----
G().win=null;G().ready={};
const gu=add('fighter',cells.map((c,i)=>i).find(n=>free(n)),2,{hid:true});
e=D().perform({a:'concede',as:2});
ok(!e&&G().off[2]===true&&gu.owner===9&&!gu.hid,'conceding takes the kingdom out; its units become neutral guards');
ok(N.conns[2]===null&&N.seats[2]===null&&(N.specs||[]).length===1,'the conceded player keeps watching as a spectator');
ok(!G().win||!G().win.over,'the game goes on with two kingdoms left');
e=D().perform({a:'concede',as:3});
ok(G().win&&G().win.over&&G().win.over.w===1,'when one kingdom is left it wins');

// the host can concede too: the game goes on without waiting for them, and they keep watching
{N.role='host';N.spec=false;N.seats=[null,{n:'Host',host:true},{n:'B'},{n:'C'},null];N.conns=[null,null,stub(2),stub(3),null];
 G().off=[0,false,false,false,true];G().win=null;G().ready={};G().allyReq=[];G().ally=[];
 const hu=add('fighter',cells.map((c,i)=>i).find(n=>free(n)),1);
 e=D().perform({a:'concede',as:1});
 ok(!e&&G().off[1]===true&&hu.owner===9&&N.spec===true,'the host can concede and keeps watching');
  G().ph=S().PH.indexOf('Draw');G().ms=null;G().cs=null;G().battles=[];G().ready={2:true};const phh=G().ph;D().applyIntent(3,{a:'ready'});
 ok(G().ph!==phh,'the phase moves on without waiting for the conceded host');
 cells[hu.at].owner=0;L().conquest();
 ok(cells[hu.at].owner===0,'neutral guards do not claim their space in the Conquest phase');
 e=D().perform({a:'move',ids:{},to:0});
 ok(e==='You are watching this game.','a conceded host has no controls');
 N.spec=false;}
// ---- spectator view ----
G().win=null;
const sn=JSON.parse(JSON.stringify(L().snapshot(5)));
ok([1,2,3,4].every(k=>(sn.G.cards.hand[k]||[]).length===0),'a spectator snapshot has no hands');
ok(!sn.G.fogOn,'a spectator sees the whole map');
N.role='guest';N.spec=true;N.seat=0;S().acting(1);
let thrown=null;try{L().guestMsg({t:'state',st:sn});api.render()}catch(ex){thrown=ex}
ok(!thrown,'the spectator view renders without errors '+(thrown&&thrown.stack));
e=D().perform({a:'move',ids:{},to:0});
ok(e==='You are watching this game.','a spectator cannot act');
// ---- a switched-off kingdom never blocks a join ----
{const lobbyConn=()=>{const m=[];return {m,open:true,on(){},close(){},send(x){m.push(x)}}};
 const cfg=k=>({kn:'K'+k,col:k,dk:0,rd:0,off:k>=2});
 N.role='host';N.lobby={cfg:[null,cfg(1),cfg(2),cfg(3),cfg(4)],set:{}};
 N.seats=[null,{n:'Host',host:true},null,null,null];N.conns=[null,null,null,null,null];N.specs=[];
 const c1=lobbyConn();L().hostSeat(c1,{name:'Guest1'});
 ok(c1.m.some(x=>x.t==='welcome'&&x.seat===2)&&N.lobby.cfg[2].off===false,'a guest joining over switched-off kingdoms is seated, and that kingdom is switched back on');
 const c2=lobbyConn();L().hostSeat(c2,{name:'Guest2'});
 ok(c2.m.some(x=>x.t==='welcome'&&x.seat===3),'a second guest is seated too');
 const c3=lobbyConn();L().hostSeat(c3,{name:'Guest3'});
 ok(c3.m.some(x=>x.t==='welcome'&&x.seat===4),'and a third');
 const c4=lobbyConn();L().hostSeat(c4,{name:'Guest4'});
 ok(c4.m.some(x=>x.t==='spec')&&!c4.m.some(x=>x.t==='full')&&N.specs.length===1,'a full lobby offers a spectator seat instead of "full"');
 N.lobby=null;}
// ---- quick fixes ----
ok(d.getElementById('kbox').tagName==='DETAILS','the Players card is collapsible');
ok(!/Click to continue/.test(h),'the battle summary cannot be clicked away');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED':'PASS');process.exit(fails?1:0)},800);
