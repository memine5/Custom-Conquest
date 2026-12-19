// Request DX: the other seven Trophy cards
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=true;D0.NET.lobby.set.bigboss=false;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById("l-start").click();{const k=w.document.querySelector("#intro .iskip");if(k)k.click()}
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,T=w.RealmTrophy;
const L=G().bs.lairs;const nmOf=dk=>T.list[dk].boss;
const mk=(o,at,def='foot')=>{const u={id:G().nid++,def,owner:o,at,hp:1,left:0};G().units.push(u);return u};
const give=(k,dk)=>{[1,2,3,4].forEach(q=>{const d=T.of(q);if(d)delete G().bs.pw[nmOf(d)]});G().bs.pw[nmOf(dk)]=k};
const land=C.findIndex(c=>!c.sea&&!c.dungeon&&c.owner===1);const sea=C.findIndex(c=>c.sea);
const res=()=>({kill:[],cap:[],dice:[]});
// Heart of the Mountain
give(1,'stone');const f=mk(1,land),fo=mk(1,land,'fort');f.hp=1;fo.hp=1;const fo2=mk(2,land);
T.sync();ok(T.tb(f)===0&&T.tb(fo)===5&&T.tb(fo2)===0,'Heart: no HP for units, +5 constructions, none for others');
ok(T.kw(f,'tough')&&!T.kw(fo2,'tough'),'Heart: the holder\'s units have Tough, others do not');
ok(f.hp===1&&fo.hp===6,'Heart: constructions gain +5 current HP');
G().fx=G().fx||{};G().fx.iwall=[{id:9001,a:land,ns:[],hp:10,o:1}];G().fx.dome=[{id:9002,c:land,hp:15,o:1,cells:[land]}];
T.heartSync();ok(G().fx.iwall[0].hp===15&&G().fx.dome[0].hp===20,'Heart: Walls and Shields gain +5');
give(2,'stone');T.sync();T.heartSync();ok(!T.kw(f,'tough')&&f.hp===1&&fo.hp===1&&G().fx.iwall[0].hp===10&&G().fx.dome[0].hp===15,'Heart: lost with the card, never below 1');
// Drowned Veil
give(1,'sleet');const sh=mk(1,sea,'warship'),ld=mk(1,land);ok(T.kw(ld,'amphibious'),'Veil: Amphibious');ok(T.hid(sh),'Veil: hidden on a sea space');
const fs=mk(2,sea);ok(!T.hid(sh),'Veil: not hidden when an enemy shares the space');fs.dead=true;ok(!T.hid(ld),'Veil: not hidden on land');
give(2,'sleet');ok(!T.kw(ld,'amphibious'),'Veil: others do not get it');
// Stalker's Mark
give(1,'smoke');const a=mk(1,land);const hi=mk(2,land,'dragon'),lo=mk(2,land);const bt={at:land,att:{},round:0,sides:[1,2],log:[],done:false};G().battles=(G().battles||[]).concat([bt]);
const t1=T.okT(bt,{owner:1,id:a.id},0,false);ok(t1.some(u=>u.id===hi.id)&&t1.some(u=>u.id===lo.id),'Mark: can hit any enemy unit');
T.ctx(bt);const mt=mk(2,land);mt.hp=5;T.hit({u:a,o:1},mt,res(),1);ok(mt.hp===3,'Mark: 2 HP on the first round '+mt.hp);
bt.round=1;mt.hp=5;T.hit({u:a,o:1},mt,res(),1);ok(mt.hp===4,'Mark: only 1 HP later');
give(2,'smoke');bt.round=0;mt.hp=5;T.hit({u:a,o:1},mt,res(),1);ok(mt.hp===4,'Mark: not for others');
T.ctx(null);G().battles=G().battles.filter(x=>x!==bt);
// Tyrant's Spark
give(1,'spark');const sp=mk(1,land);sp.hp=1;const ign0=((G().fx||{}).ign||[]).length;T.hit({u:mk(2,land),o:2},sp,res(),1);
ok(sp.dead&&((G().fx.ign||[]).length>ign0||G().fx.ign.some(x=>x.at===land&&x.o===1)),'Spark: a dying unit ignites its space');
// Rusty Hammer
give(1,'forge');const Cc=G().cards;Cc.th=Cc.th||[[],[],[],[],[]];const th0=(Cc.th[1]||[]).length;G().ph=G().ph;
G().ph=4;G().ready={};T.np();console.log('ph',G().ph);
ok(G().ph===5,'reached Recruit');ok((Cc.th[1]||[]).length>th0,'Hammer: an Equip card arrives at Recruit '+(Cc.th[1]||[]).length);
// Cracked Mirror: copies hit once
give(1,'illusion');const land2=C.findIndex((c,i)=>!c.sea&&!c.dungeon&&i!==land&&!G().units.some(u=>u.at===i));const ph=mk(1,land2);ph.ph=1;const tg=mk(2,land2);tg.hp=5;const bt2={at:land2,att:{},round:0,sides:[1,2],log:[],done:false};
T.poof(bt2);console.log('mirror',tg.hp,ph.dead);ok(tg.hp===4&&ph.dead,'Mirror: copy deals 1 hit then vanishes');
// Gale force wings
give(1,'momentum');const wu=mk(1,land);G().ready={};G().ph=6;T.np();
console.log('wph',G().ph,G().turn,wu.wg,wu.left);ok(G().ph===1&&wu.wg===G().turn&&wu.left>0&&T.wings(wu),'Wings: unit can move in the Draw phase ('+wu.left+')');
const full=wu.left;wu.left=1;G().ready={};T.np();ok(G().ph===2&&wu.left===1,'Wings: moving early keeps the budget for Move ('+wu.left+')');
const free=i=>!C[i].sea&&!C[i].dungeon&&!G().units.some(u=>u.at===i&&!u.dead);const l3=C.findIndex((c,i)=>free(i)&&c.nb.some(free));const wk=mk(1,l3);wk.def='foot';wk.wg=G().turn;wk.left=2;G().ph=1;const nb=C[l3].nb.find(free);
if(nb!==undefined){const e=D().applyIntent(1,{a:'move',ids:{[wk.id]:1},to:nb});ok(wk.at===nb&&wk.left<2,'Wings: a real move in the Draw phase works ('+e+')');wk.at=l3;wk.left=2;G().ph=2;ok(!T.wings(wk),'Wings: not in the Move phase itself');G().ph=4;G().ready={}}
const wk2=mk(2,l3);wk2.wg=G().turn;wk2.left=2;G().ph=1;const e2=D().applyIntent(2,{a:'move',ids:{[wk2.id]:1},to:nb});ok(!!e2&&wk2.at===l3,'Wings: other players still refused in Draw');wk2.dead=true;
const ow=mk(2,land);ow.wg=G().turn;ow.left=2;ok(!T.wings(ow),'Wings: not for other players');
give(2,'momentum');G().ph=1;ok(!T.wings(wu),'Wings: lost with the card');
console.log(fails?'fails '+fails:'fails 0');process.exit(fails?1:0)}catch(e){console.log('ERR',e.stack);process.exit(1)}})()
