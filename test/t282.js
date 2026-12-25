// Request IU: the Lich, elite Priest.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,G=()=>w.RealmDebug().G,P=w.RealmPriest,L=w.RealmLich;
const X=C.findIndex(c=>!c.sea&&!c.dungeon&&!c.cap),Y=C.findIndex((c,i)=>i!==X&&!c.sea&&!c.dungeon&&!c.cap);
const mu=(def,o,x)=>{const u=Object.assign({id:G().nid++,def,owner:o,at:X,hp:1,left:2},x||{});G().units.push(u);return u};
const d=w.RealmRoster().find(u=>u.id==='lich');ok(d&&d.cost===50&&d.lvl===3&&d.move===2&&d.hp===5&&d.dmg==='1d20'&&d.elite&&d.base==='priest','Lich stats');
const rnd=w.Math.random,low=()=>{w.Math.random=()=>0},roll=n=>{w.Math.random=()=>n};
const battle=()=>{const b={at:X,round:0,att:{1:1},log:[],mods:[],sides:[1,2]};G().battles=[b];P.setCtx(b);return b};
const reset=()=>{G().units=[];G().battles=[];G().tr.hand[1]=[];L.sweep()};
const foots=at=>G().units.filter(u=>u.def==='foot'&&u.owner===1&&!u.dead&&u.at===at).length;
// Mend: five saves on a d10
reset();let l=mu('lich',1,{hp:5}),e=mu('fighter',2,{hp:3}),fs=[0,1,2,3,4,5].map(()=>mu('foot',1)),b=battle();
roll(0.55);fs.forEach(f=>P.hit(b,e,f));ok(fs.slice(0,5).every(f=>!f.dead)&&fs[5].dead,'five saves in a round on a 6+');
b.round=1;roll(0.45);fs[0].hp=1;P.hit(b,e,fs[0]);ok(fs[0].dead,'a 5 on the d10 does not save');
reset();G().tr.hand[1]=[{row:'priest',k:'pmed'}];l=mu('lich',1,{hp:5});e=mu('fighter',2);fs=[0,1,2,3,4,5,6].map(()=>mu('foot',1));b=battle();roll(0.99);fs.forEach(f=>P.hit(b,e,f));
ok(fs.slice(0,6).every(f=>!f.dead)&&fs[6].dead,'Field medics: six saves for the Lich');
// Raising
reset();l=mu('lich',1,{at:Y,hp:5});let a=mu('fighter',1),f=mu('foot',1),en=mu('fighter',2);L.sweep();
a.dead=true;f.dead=true;en.dead=true;L.sweep();ok(foots(Y)===1,'your Fighter returns as one Foot Soldier at the Lich; a Foot Soldier and an enemy do not');
L.sweep();ok(foots(Y)===1,'only once');
reset();l=mu('lich',1,{at:Y,hp:5});a=mu('fighter',1);L.sweep();b={at:X,round:0,att:{2:1},log:[],mods:[]};G().battles=[b];e=mu('fighter',2);low();P.setCtx(b);
a.dead=true;D.api&&0;L.sweep();ok(foots(Y)===1,'raised when the unit died away from the Lich');
reset();l=mu('lich',1,{hp:5});a=mu('fighter',1);L.sweep();b=battle();b.round=1;a.dead=true;L.sweep();const s=G().units.find(u=>u.def==='foot'&&!u.dead);ok(s&&s.wait===2,'raised in the Lich’s own battle: fights from the next round');
reset();a=mu('fighter',1);L.sweep();a.dead=true;L.sweep();ok(foots(X)===0,'nothing without a Lich');
reset();l=mu('lich',1,{hp:5});a=mu('fighter',1,{exp:1});a.lrz=1;a.dead=true;L.sweep();ok(foots(X)===0,'a unit that left without dying stays gone');
// at sea
const S=C.findIndex(c=>c.sea);reset();l=mu('lich',1,{at:S,hp:5});const K=C.findIndex(c=>c.cap===1);if(K>=0){mu('castle',1,{at:K});a=mu('fighter',1);L.sweep();a.dead=true;L.sweep();ok(foots(K)===1&&foots(S)===0,'Lich at sea: the soldier goes to the capital')}
// Cleanse: every negative status
reset();l=mu('lich',1,{hp:5});f=mu('foot',1);let away=mu('foot',1,{at:Y});const st=()=>({Frozen:{u:0},Stunned:{u:0},Slowed:{u:0},Silenced:{u:0},Primed:{u:0}});
f.st=st();away.st=st();ok(!L.has(f,'Frozen')&&!L.has(f,'Stunned')&&!L.has(f,'Slowed')&&!L.has(f,'Silenced'),'Cleanse ignores negative statuses');
ok(L.has(f,'Primed')&&L.has(away,'Frozen')&&L.has(away,'Silenced'),'Primed stays, and units elsewhere are not covered');
ok(P.clean(f),'and lowering rolls is stopped');
// Horrifying, stacking with Scary
reset();l=mu('lich',1,{hp:5});e=mu('fighter',2);b=battle();const v=us=>P.roll(b,us).map(x=>x.v-x.r)[0];
ok(v([e])===0,'Horrifying: -1 on top of Training');
G().tr.hand[1]=[{row:'priest',k:'pscary'}];ok(v([e])===-1,'with War hymns: -2');ok(!P.clean(mu('foot',1)),'War hymns removes Cleanse');
w.Math.random=rnd;
console.log(fails?fails+' FAIL':'ALL OK');process.exit(fails?1:0)})();
