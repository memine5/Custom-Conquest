// Boarding: seats of stacked ships add up; as many as fit board and the rest stay behind.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,A=(s,it)=>D().applyIntent(s,it),cells=D().cells;
const add=(def,a,o,l)=>{const u={id:G().nid++,def,owner:o,at:a,hp:def==='foot'?1:3,left:l===undefined?3:l};G().units.push(u);return u};
const clear=()=>{G().units=G().units.filter(u=>u.owner===9||u.def==='castle')};
let S=-1,L=-1;cells.forEach((c,i)=>{if(S>=0||!c.sea)return;const l=c.nb.find(n=>!cells[n].sea&&!cells[n].dungeon&&!G().units.some(u=>u.at===n));if(l!==undefined&&!G().units.some(u=>u.at===i)){S=i;L=l}});
ok(S>=0,'found a coast space pair '+[S,L]);
function setup(ships,already,foot){clear();G().ph=2;G().turn=7;const sh=[];for(let i=0;i<ships;i++)sh.push(add('warship',S,1,0));
  for(let i=0;i<already;i++){const p=add('foot',S,1,0);p.on=sh[0].id}
  const f=[];for(let i=0;i<foot;i++)f.push(add('foot',L,1,3));return {sh,f}}
const ids=f=>Object.fromEntries(f.map(u=>[u.id,true]));
const aboard=f=>f.filter(u=>u.at===S&&u.on);
const perShip=sh=>sh.map(s=>G().units.filter(u=>u.on===s.id&&!u.dead).length);
// A. fewer than 5 onto an empty ship
let t=setup(1,0,3);let e=A(1,{a:'move',ids:ids(t.f),to:S});
ok(e===''&&aboard(t.f).length===3,'A. 3 units board one ship '+e);
// B. more than 5 onto stacked ships
t=setup(3,0,12);e=A(1,{a:'move',ids:ids(t.f),to:S});
ok(e===''&&aboard(t.f).length===12,'B. 12 units board 3 stacked ships '+e+' split '+perShip(t.sh));
ok(perShip(t.sh).every(n=>n<=5),'B. no ship carries more than 5');
// C. too many for the seats: as many as fit board, the rest stay behind
t=setup(3,0,20);e=A(1,{a:'move',ids:ids(t.f),to:S});
ok(e===''&&aboard(t.f).length===15,'C. 15 of 20 board '+e);
const left=t.f.filter(u=>u.at===L);ok(left.length===5&&left.every(u=>u.left===3&&!u.moved),'C. the other 5 stayed on land with their movement untouched');
// D. a partly full ship takes only what fits
t=setup(1,3,4);e=A(1,{a:'move',ids:ids(t.f),to:S});
ok(e===''&&aboard(t.f).length===2&&t.f.filter(u=>u.at===L).length===2,'D. ship with 2 free seats takes 2 of 4 '+e);
// E. a full ship: refused, nobody moves
t=setup(1,5,2);e=A(1,{a:'move',ids:ids(t.f),to:S});
ok(e!==''&&t.f.every(u=>u.at===L),'E. a full ship refuses boarders: "'+e+'"');
// F. a group that already fits behaves exactly as before
t=setup(1,0,5);e=A(1,{a:'move',ids:ids(t.f),to:S});
ok(e===''&&aboard(t.f).length===5,'F. exactly 5 still board one ship');
// G. other players' ships are not used
t=setup(1,0,3);G().units.filter(u=>u.def==='warship').forEach(u=>u.owner=2);e=A(1,{a:'move',ids:ids(t.f),to:S});
ok(e!==''&&t.f.every(u=>u.at===L),'G. you cannot board an enemy ship');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log('fails',fails);process.exit(fails?1:0)},400);
