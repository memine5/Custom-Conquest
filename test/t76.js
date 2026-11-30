// Storm surge: all surging units roll in ONE burst (one event, one log line per player, one die per surge die).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,A=(s,it)=>D().applyIntent(s,it),cells=D().cells;
const add=(def,a,o,l)=>{const u={id:G().nid++,def,owner:o,at:a,hp:def==='foot'?1:def==='castle'?5:3,left:l===undefined?0:l};G().units.push(u);return u};
const L=n=>!cells[n].sea&&!cells[n].dungeon;
const clear=()=>{G().units=G().units.filter(u=>u.owner===9||u.def==='castle')};
// Y = destination, S = start (a neighbour of Y), T = neighbours of Y that are NOT next to S
// (storm surge only fires when the mover ENTERS a unit's range, so surging units must be out of range of S)
let Y=-1,S=-1,T=[];
cells.forEach((c,y)=>{if(Y>=0||!L(y)||G().units.some(u=>u.at===y))return;
  const free=c.nb.filter(x=>L(x)&&!G().units.some(u=>u.at===x));
  for(const s0 of free){const t=free.filter(x=>x!==s0&&x!==undefined&&!cells[x].nb.includes(s0));if(t.length>=2){Y=y;S=s0;T=t;return}}});
ok(Y>=0&&T.length>=2,'found a destination with start and out-of-range neighbours');
const R=w.RealmSim();
function trial(K){
  clear();G().ph=2;G().turn=9;G().fx=G().fx||{};G().fx.razor={2:G().turn};
  for(let i=0;i<K;i++){add('castle',T[i%T.length],2,0)}
  const ids={};for(let i=0;i<60;i++){const u=add('foot',S,1,3);ids[u.id]=true}
  // which of player 2's units should surge: storm surge keyword (Razorwire) and next to the destination
  const surging=G().units.filter(u=>u.owner===2&&!u.dead&&R.kw(u,'storm surge')&&cells[u.at].nb.includes(Y)&&u.at!==S&&!cells[u.at].nb.includes(S));
  const fbx={at:Y,att:{},round:0,log:[],remote:{},assist:{}};
  const expectDice=surging.reduce((t,u)=>t+D().api.rollSet(fbx,[u]).length,0);
  const before=D().snapshot(1).logs.length,ev0=(G().oa||{n:0}).n;
  const e=A(1,{a:'move',ids,to:Y});
  const all=D().snapshot(1).logs;
  const newLogs=all.slice(0,Math.max(0,all.length-before));
  return {e,surging:surging.length,expectDice,events:(G().oa||{n:0}).n-ev0,logs:newLogs.filter(l=>/Storm surge at/.test(l))};
}
for(const K of [1,6,20]){
  const r=trial(K);
  ok(r.e==='','K='+K+': the move works '+r.e);
  ok(r.surging>=K,'K='+K+': '+r.surging+' units are surging');
  ok(r.events===1,'K='+K+': one surge animation event in total (got '+r.events+')');
  ok(r.logs.length===1,'K='+K+': one "Storm surge" log line for the owner (got '+r.logs.length+')');
  const rolled=r.logs[0]?((r.logs[0].match(/rolls (.*?) →/)||[0,''])[1].split(',').length):0;
  ok(rolled===r.expectDice,'K='+K+': all '+r.expectDice+' dice were rolled together (got '+rolled+')');
}
}catch(e){fails++;console.log('ERR',e.stack)}
console.log('fails',fails);process.exit(fails?1:0)},400);
