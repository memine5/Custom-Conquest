// Request ET: plan-run on by default, boss extra d6 per enemy unit, no Salt forms in random pools, wind tunnels on land only, No deck size halved.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=true;D0.NET.lobby.set.bigboss=false;D0.NET.lobby.set.milestone=true;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,B=w.RealmBosses,K=w.RealmBossKw;
const mk=(def,o,at,ex)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:3,left:3},ex||{});G().units.push(u);return u};
// 1. plan run default on
ok(!G().planOff||!G().planOff[1],'plans run by default');
D().applyIntent(1,{a:'planrun',on:false});ok(G().planOff[1]===true,'switch off is stored');
D().applyIntent(1,{a:'planrun',on:true});ok(!G().planOff[1],'switch on again');
// 2. boss extra dice
const L=G().bs.lairs[0],bu=B.unit(L);
const rs=(n)=>{G().units=G().units.filter(u=>u.owner===9||u.def==='castle'||u.owner===0);const es=[];for(let i=0;i<n;i++)es.push(mk('foot',2,bu.at,{hp:1}));
 const b={at:bu.at,att:{},round:0,sides:[2,9],log:[]};return {r:K.rollSet(b,[bu]).filter(x=>x.u===bu).length,es}};
const base=bu.bd.n;
const r0=rs(0);ok(r0.r===base,'no enemies: normal dice ('+r0.r+')');
const r3=rs(3);ok(r3.r===base+3,'3 enemy units: +3 dice ('+r3.r+')');
r3.es[0].dead=true;const b2={at:bu.at,att:{},round:1,sides:[2,9],log:[]};
ok(K.rollSet(b2,[bu]).filter(x=>x.u===bu).length===base+2,'a dead enemy no longer counts');
// 3. random pools
const W=w.RealmIllusion();
const u1=mk('foot',1,bu.at);let bad=0;for(let i=0;i<300;i++){u1.id=G().nid++;const id=W.randDef?W.randDef(u1):null;if(id&&/^(abherald|abvessel|abmanif|faceless)$/.test(id))bad++}
ok(bad===0,'random disguise never picks a Salt form');
// 4. No deck size
const T=w.RealmTreasure;const dk=G().cards.deck;dk[1]='none';
const th=G().cardset.th,eh=G().cardset.eh;
ok(T.tmax(1)===Math.ceil((th+eh)/2),'No deck Treasure space is half ('+T.tmax(1)+')');
G().cardset.eh=7;ok(T.tmax(1)===Math.ceil((th+7)/2),'still scales with the Event hand ('+T.tmax(1)+')');
// 5. wind tunnels land only (sandbox map, like t173)
{const w2=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
w2.document.getElementById('m-sand').click();const D2=w2.RealmDebug(),g=D2.G,c2=D2.cells;g.sandbox=false;g.noCards=false;g.milestone=true;g.turn=15;
const E=w2.RealmMS.edges();ok(E.length>0&&E.every(e=>!c2[e[0]].sea&&!c2[e[1]].sea),'wind tunnels use no sea space ('+E.length+' edges)');}
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
