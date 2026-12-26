// Request IT: the Priest (Mend, Cleanse) and the guardian keyword Scary.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,G=()=>w.RealmDebug().G,P=w.RealmPriest;
const X=C.findIndex(c=>!c.sea&&!c.dungeon&&!c.cap);
const mu=(def,o,x)=>{const u=Object.assign({id:G().nid++,def,owner:o,at:X,hp:1,left:2},x||{});G().units.push(u);return u};
const d=w.RealmRoster().find(u=>u.id==='priest');ok(d&&d.cost===5&&d.lvl===3&&d.move===2&&d.dmg==='1d6','Priest stats');
const rnd=w.Math.random,low=()=>{w.Math.random=()=>0},high=()=>{w.Math.random=()=>0.999};
const battle=()=>{const b={at:X,round:0,att:{1:1},log:[],mods:[],sides:[1,2]};G().battles=[b];P.setCtx(b);return b};
// Mend
G().units=[];let p=mu('priest',1),f=mu('foot',1),f2=mu('foot',1),e=mu('fighter',2,{hp:3});let b=battle();
high();P.hit(b,e,f);ok(!f.dead&&f.hp===1,'Mend saves on a 6');P.hit(b,e,f2);ok(f2.dead,'only once in a combat round');
b.round=1;P.hit(b,e,f);ok(!f.dead,'again in the next round');b.round=2;low();P.hit(b,e,f);ok(f.dead,'a 1 does not save');
G().units=[];for(let i=0;i<6;i++)mu('priest',1);f=mu('foot',1);e=mu('fighter',2);b=battle();P.hit(b,e,f);ok(!f.dead,'six Priests always save');
G().units=[];p=mu('priest',1);e=mu('fighter',2);b=battle();high();P.hit(b,e,p);ok(p.dead,'a lone Priest cannot save itself');
// Scary
G().units=[];const g=mu('guardian',9,{gk:'scary',dice:[6,6],hp:2}),g2=mu('guardian',9,{gk:'scary',dice:[6],hp:1});f=mu('fighter',1,{hp:3});b=battle();
const v=us=>P.roll(b,us).map(x=>x.v-x.r);
ok(v([f])[0]===0,'Scary gives -1 once on top of Training, not stacked ('+v([f])+')');
f2=mu('foot',1);ok(v([f2])[0]===0,'Scary leaves d6 rolls out');f2=mu('rogue',1);ok(v([f2])[0]===-1,'Scary gives -1');ok(v([g2]).every(n=>n===0),'guardians are not scared of each other');
// Cleanse
const pr=mu('priest',1);ok(P.clean(f2)&&!P.clean(g),'Cleanse covers allies only');
ok(v([f2])[0]===0,'Cleanse stops Scary');ok(v([f])[0]===1,'bonuses still count');
f2.st={Blinded:{u:0}};ok(v([f2])[0]===0,'Cleanse stops Blinded');
f2.st={Jinxed:{u:0,rw:'min'}};high();ok(P.roll(b,[f2])[0].r===10,'Cleanse stops Jinxed');
b.mad={2:1};ok(P.die(b,f,10)===10,'Cleanse stops smaller dice');
f2.st={Frozen:{u:0}};ok(f2.st.Frozen,'Frozen is not removed');
pr.st={Silenced:{u:0}};ok(!P.clean(f2)&&v([f2])[0]===-1&&P.die(b,f,10)<10,'a Silenced Priest does nothing');
// Priest Treasure card
const hold=k=>{const d=w.RealmDebug();G().tr.hand[1]=k?[{row:'priest',k}]:[];};
G().units=[];p=mu('priest',1);f=mu('foot',1,{hp:3});f2=mu('foot',1);let f3=mu('foot',1);e=mu('fighter',2,{hp:3});b=battle();hold('pscary');
ok(!P.clean(f)&&P.roll(b,[e]).every(x=>x.v-x.r===0),'War hymns: no Cleanse, Scary (-1 on top of Training)');
hold('pmed');high();P.hit(b,e,f2);f.hp=1;P.hit(b,e,f);P.hit(b,e,f3);ok(!f2.dead&&!f.dead&&f3.dead,'Field medics: two saves in a round, not three');
hold('pward');G().units=[];p=mu('priest',1);f=mu('foot',1);f2=mu('foot',1);let away=mu('foot',1,{at:(X===0?1:0)});e=mu('fighter',2);b=battle();
low();P.hit(b,e,f);ok(f.dead,'Warding prayer: no Mend, and battle hits are not stopped');
f=mu('foot',1);const zap=(...ts)=>P.ooc(()=>ts.forEach(t=>P.hit({at:t.at},e,t)));
zap(f,f2,away);ok(!f.dead&&!f2.dead&&away.dead,'every hit of one attack on the group is stopped');
zap(f);ok(f.dead,'only once per turn');G().turn++;zap(f2);ok(!f2.dead,'again next turn');
hold();
w.Math.random=rnd;
console.log(fails?fails+' FAIL':'ALL OK');process.exit(fails?1:0)})();
