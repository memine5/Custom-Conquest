// Cargo box: passengers are drawn in a box beside their ship; splitting ships lets you tick who sails along.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api,d=w.document;
api.showScreen('game');
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().traps=[];G().sandbox=false;G().ph=2;
const add=(def,at,o,extra)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:3,left:3},extra||{});G().units.push(u);return u};
const S=cells.findIndex((c,i)=>c.sea&&cells[i].nb.some(n=>cells[n].sea&&!G().units.some(u=>u.at===n)));
const S2=cells[S].nb.find(n=>cells[n].sea&&!G().units.some(u=>u.at===n));
const A=add('warship',S,1),B=add('warship',S,1);
const pa=[0,1,2].map(()=>add('foot',S,1,{on:A.id})),pb=[0,1].map(()=>add('foot',S,1,{on:B.id}));
const acting=1;
api.render();
ok(d.querySelectorAll('#map .cargobox').length===1,'a cargo box is drawn beside the ships');
ok(d.querySelectorAll('#map .cargoic').length>=1&&![...d.querySelectorAll('#map g[data-tok]:not(.cargoic)')].some(g=>g.getAttribute('data-tok')===S+'|1|foot'),'passengers are not loose tokens any more');
// select ship A only -> panel with 5 tick-boxes
api.setMoveSel({[A.id]:true},S);
api.render();
const P=d.getElementById('cargopick');
ok(P&&!P.hidden&&P.querySelectorAll('input[type=checkbox]').length===5,'split panel shows all 5 passengers: '+(P&&P.querySelectorAll('input').length));
const boxes=[...P.querySelectorAll('input')];
ok(boxes.filter(b=>b.checked).length===3,'by default A\'s own 3 passengers are ticked');
// tick one of B's, untick one of A's
boxes[3].checked=true;boxes[3].dispatchEvent(new w.Event('change'));
boxes[0].checked=false;boxes[0].dispatchEvent(new w.Event('change'));
// move
api.moveTo(S2);
ok(A.at===S&&B.at===S,'the split move is paused: nothing has moved yet');
const P2=d.getElementById('cargopick');const go=[...P2.querySelectorAll('button')].find(b=>/Move here/.test(b.textContent));
ok(!!go&&!!P2.querySelector('button:not(.pri)'),'the menu stays open with Move here and Cancel');
// Cancel drops the pending move, then do it again
[...P2.querySelectorAll('button')].find(b=>b.textContent==='Cancel').click();
ok(!d.querySelector('#cargopick .cprow'),'Cancel drops the pending move');
api.moveTo(S2);
[...d.getElementById('cargopick').querySelectorAll('button')].find(b=>/Move here/.test(b.textContent)).click();
const onA=G().units.filter(u=>u.on===A.id&&!u.dead).map(u=>u.id).sort().join(),
 want=[pa[1].id,pa[2].id,pb[0].id].sort().join();
ok(A.at===S2&&B.at===S,'ship A sailed, ship B stayed');
ok(onA===want,'A carries exactly the ticked passengers: '+onA+' vs '+want);
ok(pa[0].at===S&&pa[0].on===B.id,'the unticked passenger stayed on ship B');
ok(pb[0].at===S2,'the ticked passenger from B sailed with A');
// moving ALL ships (no split) goes straight away
const C1=add('warship',S2,1),C2=add('warship',S2,1);const q1=add('foot',S2,1,{on:C1.id});
const S3=cells[S2].nb.find(n=>cells[n].sea&&!G().units.some(u=>u.at===n));
if(S3!==undefined){api.setMoveSel({[A.id]:true,[C1.id]:true,[C2.id]:true},S2);api.moveTo(S3);ok(A.at===S3&&C1.at===S3&&C2.at===S3&&q1.at===S3,'moving all the ships needs no pause');}
// capacity guard
const r=D().applyIntent(1,{a:'reseat',moves:[[pa[0].id,A.id]]});
ok(typeof r==='string','reseat is refused across spaces: '+r);
console.log('done');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)},2500);
