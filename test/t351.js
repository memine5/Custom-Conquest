// Request KY: Scent Trail works like a Stone Road: from a space with your units to a dungeon, 3 turns, +1 move both ways, its last step for Heroes only
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();await sleep(100);
const D=w.RealmDebug(),C=D.cells,G=()=>w.RealmDebug().G,PH=w.RealmSim().PH,B=w.RealmBeast,I=w.RealmInfiltrator,P=it=>w.RealmDebug().perform(it);
P({a:'deck',deck:'beast'});
const ID='beast-scent-trail',land=n=>!C[n].sea&&!C[n].dungeon;
if(!C.some(c=>c.dungeon)){const n=C.findIndex((c,i)=>land(i)&&!c.cap&&c.nb.filter(land).length>3);C[n].dungeon=true}
const dist=f=>{const d={[f]:0},q=[f];for(let i=0;i<q.length;i++)if(land(q[i]))C[q[i]].nb.forEach(x=>{if(d[x]===undefined&&!C[x].sea){d[x]=d[q[i]]+1;q.push(x)}});return d};
// a start four steps from a dungeon (or the farthest there is)
let S=-1,DN=-1,L=0;C.forEach((c,n)=>{if(!land(n)||c.cap||L===4)return;const d=dist(n);C.forEach((x,m)=>{if(x.dungeon&&d[m]<=4&&d[m]>L){L=d[m];S=n;DN=m}})});
ok(L>=3,'a dungeon '+L+' steps away');
G().units=G().units.filter(u=>u.owner===9||(u.def==='castle'));G().sandbox=false;G().fogOn=false;
const mu=(def,o,at,x)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:5,left:1},x||{});G().units.push(u);return u};
const play=p=>{G().ph=PH.indexOf('Draw');G().cards.hand[1]=[ID];return P({a:'playfx',i:0,p})};
ok(/space with your units/.test(play({bt_us:S,bt_td:DN})),'no units there: refused');
const en=mu('foot',2,S);ok(play({bt_us:S,bt_td:DN})!=='','another player’s units: refused');en.dead=true;G().units=G().units.filter(u=>!u.dead);
const f1=mu('fighter',1,S);
ok(B.trailStarts(1).includes(S),'the space can be picked');
ok(play({bt_us:S,bt_td:C.findIndex((c,i)=>land(i))})!=='','a space that is no dungeon: refused');
G().dCD=Object.assign(G().dCD||{},{[DN]:G().turn+5});ok(play({bt_us:S,bt_td:DN})!=='','a sealed dungeon: refused');delete G().dCD[DN];
ok(play({bt_us:S,bt_td:DN})==='','played');
const T=B.trails(1)[0],R=T.r;
ok(R[0]===S&&R[R.length-1]===DN&&R.length===L+1&&R.every((n,i)=>!i||C[R[i-1]].nb.includes(n)),'the shortest way over land, the dungeon last');
ok(T.u===G().turn+2,'for 3 turns');
const reach=(u)=>{G().ph=PH.indexOf('Move');G().ms='move';const r=I.reach({[u.id]:1});return r?r.dist:{}};
const keep=G().fx.scents,base=(G().fx.scents=[],reach(f1));G().fx.scents=keep;const on=reach(f1);
ok(base[R[2]]===undefined&&on[R[2]]===2,'one more step along it');
ok(Object.keys(on).filter(n=>base[n]===undefined).every(n=>R.includes(+n)),'and only along it');
f1.at=R[2];ok(reach(f1)[R[0]]===2,'the other way round too');
// no adding up with a Stone Road
G().fx.roads=G().fx.roads||Array(13).fill(0).map(()=>[]);G().fx.roads[1]=R.slice(1,-1).map((n,i)=>[R[i],n]);f1.at=S;
const both=reach(f1);ok(R[3]===undefined||both[R[3]]===undefined,'it does not add up with a Stone Road');G().fx.roads[1]=[];
// the last step
f1.at=R[L-2];ok(reach(f1)[DN]===2,'a Hero (Fighter) enters the dungeon with the extra move');
const ft=mu('foot',1,R[L-2],{hp:1});ok(reach(ft)[DN]===undefined,'a Foot Soldier can’t enter');
const fb=mu('fighter',2,R[L-2]);const ac=reach(fb);ok(!ac||ac[DN]===undefined,'another player gets nothing');fb.dead=true;G().units=G().units.filter(u=>!u.dead&&u!==ft);
// allied guardians: three steps while they stay on it
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const gA=B.spawn(1,S);if(L>=4||R.length>3){const far=R[L-1];const foe=mu('foot',2,far,{hp:1});gA.left=2;gA.tg={ids:[foe.id]};B.moveAll();const i=R.indexOf(gA.at);ok(L<4?gA.at===far:i===3,'an allied guardian walks 3 steps along it ('+i+')');
gA.at=S;gA.moved=false;gA.tg={ids:[foe.id]};const sv=G().fx.scents;G().fx.scents=[];B.moveAll();ok(C[S].nb.some(n=>C[n].nb.includes(gA.at))||gA.at===far,'2 without it');G().fx.scents=sv;foe.dead=true}
// it ends
G().units=G().units.filter(u=>!u.dead&&u!==gA);f1.at=S;G().units.push(f1);G().turn+=2;ok(reach(f1)[R[2]]===2,'third turn: still there');G().turn+=1;ok(reach(f1)[R[2]]===undefined&&!B.trails(1).length,'then it is gone');G().turn-=3;
const c=w.RealmCards.get().cards.find(x=>x.id===ID);ok(/A trail over land joins them for 3 turns/.test(c.text),'card text');
ok(!errs.length,'no errors '+errs.slice(0,2));console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
