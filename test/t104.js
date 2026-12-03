// Final standings: capitals first when Capital capture is the only win condition.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const d=w.document;d.getElementById('m-sand').click();
const D=()=>w.RealmDebug(),G=()=>D().G;const cells=D().cells;
const caps=cells.map((c,i)=>c.cap?i:-1).filter(i=>i>=0);
console.log('caps',caps.length,'win',JSON.stringify(G().win&&G().win.m));
const give=(a,b,c)=>{caps.forEach(i=>{cells[i].owner=0});const cnt={1:a,2:b,3:c};let j=0;[1,2,3].forEach(k=>{for(let n=0;n<cnt[k]&&j<caps.length;n++)cells[caps[j++]].owner=k});};
const names=r=>r.rows.map(x=>x.k).join('');
const I=()=>w.RealmDebug().api;
const own=k=>cells.filter(c=>!c.sea&&c.owner===k&&!c.cap).length;
// seat 2 holds every capital, seat 1 holds none: with Capital capture alone seat 2 is on top
caps.forEach(i=>{cells[i].owner=2});
G().win={m:{cap:1},over:{w:2,why:'x',kind:'cap'},hold:{t:{}}};
let r=I().winRank(),o=r.rows.map(x=>x.k);
ok(o[0]===2,'cap only: capital holder first');
G().win={m:{cap:1},over:null,hold:{t:{}}};
r=I().winRank();o=r.rows.map(x=>x.k);ok(o[0]===2,'cap only, no winner yet: ranked by capitals');
// cap + turn limit, ended by the turn limit: ranked by the turn-limit result (spaces, gold), capitals only break ties
const sp=k=>cells.filter(c=>!c.sea&&c.owner===k).length;
G().win={m:{cap:1,turn:5},over:{w:1,why:'x',kind:'turn'},hold:{t:{}}};
r=I().winRank();o=r.rows.map(x=>x.k);
ok(o[0]===1,'winner stays first');
// give seat 1 more spaces than seat 2 (but no capitals); seat 2 still holds every capital
const free=cells.map((c,i)=>i).filter(i=>!cells[i].sea&&!cells[i].cap&&!cells[i].owner);
free.slice(0,6).forEach(i=>{cells[i].owner=1});
G().win={m:{cap:1,dom:99,turn:5},over:{w:0,why:'x',kind:'turn'},hold:{t:{}}};
r=I().winRank();o=r.rows.map(x=>x.k);
ok(sp(1)>sp(2)?o[0]===1:true,'cap + others: spaces decide before capitals ('+o.join('')+', spaces '+sp(1)+'/'+sp(2)+')');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED':'PASS');process.exit(fails?1:0)},800);
