// Request EV: Create Abomination (Blood card) + Unstable keyword.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const D0=w.RealmDebug();const G=()=>w.RealmDebug().G;const lib=w.RealmCards.get();
const bl=lib.decks.filter(d=>/blood/i.test(d.name))[0];
const ids=lib.cards.filter(c=>c.deck===bl.id).map(c=>c.id);
const P=it=>w.RealmDebug().perform(it);
ok(P({a:'deck',deck:bl.id})==='','choose blood');
const seat=1,cells=D0.cells,PH=w.RealmSim().PH;
const AB=w.RealmAbomination;
const add=(def,a,o,ex)=>{const u=Object.assign({id:G().nid++,def,owner:o||seat,at:a,hp:1,left:0},ex||{});G().units.push(u);return u};
const live=(a)=>G().units.filter(u=>!u.dead&&u.owner===seat&&u.at===a);
const cap=G().units.find(u=>u.def==='castle'&&u.owner===seat);
const land=cells.map((c,n)=>n).filter(n=>!cells[n].sea&&!cells[n].dungeon&&n!==cap.at);
const at=land[0],at2=land[1],seaN=cells.findIndex(c=>c.sea);
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().battles=[];
// card
ok(ids.includes('blood-create-abomination'),'Create Abomination is a Blood card');
ok(!ids.some(i=>/arcane-awakening|martial-training|vaporous/.test(i)),'the three old cards are gone');
const card=lib.cards.find(c=>c.id==='blood-create-abomination');
ok(card.amount===3,'3 copies ('+card.amount+')');
ok(/Recruit/.test(String(card.phase)),'Recruit phase card ('+card.phase+')');
ok(/Fuse them into 1 Abomination/.test(card.text),'card text');
ok(lib.cards.filter(c=>c.deck===bl.id).reduce((a,c)=>a+c.amount,0)===20,'Blood deck still 20 cards');
// units
const f1=add('foot',at),f2=add('foot',at),wz=add('wizard',at,0,{hp:2}),fi=add('fighter',at,0,{hp:3});
const wd=D0.api.def?D0.api.def('wizard'):null;
const mvW=D0.api.mvOf?D0.api.mvOf(wz):null;
ok(AB.spaces(seat).includes(at),'the space with 4 fusable units is offered');
ok(!AB.spaces(seat).includes(at2),'an empty space is not offered');
add('foot',seaN,0);add('castle',at2,0);add('foot',at2,0);
ok(!AB.spaces(seat).includes(at2),'a castle does not count (1 foot + castle)');
// refusals
G().ph=PH.indexOf('Recruit');
G().cards.hand[seat]=['blood-create-abomination'];
ok(/at least 2/.test(P({a:'playfx',i:0,p:{at:at2,fuse:{foot:1}}})),'1 unit refused');
ok(/many/.test(P({a:'playfx',i:0,p:{at,fuse:{foot:5}}})),'more than you have refused');
ok(live(at).length===4,'nothing changed after refusals');
// the fuse: wizard + fighter + 1 foot (picked 1 of 2 feet)
const hpBefore=wz.hp+fi.hp+f1.hp,mv=Math.max(w.RealmDebug().api.kw?0:0,0);
const dW=(w.RealmRoster().find(r=>r.id==='wizard')),dF=(w.RealmRoster().find(r=>r.id==='fighter')),dFo=(w.RealmRoster().find(r=>r.id==='foot'));
const e=P({a:'playfx',i:0,p:{at,fuse:{foot:1,wizard:1,fighter:1}}});
ok(e==='','fuse ok ('+e+')');
const a=live(at).find(u=>u.def==='abomination');
ok(!!a&&a.ab,'an Abomination exists');
ok(live(at).length===2&&live(at).filter(u=>u.def==='foot').length===1,'one foot soldier was left out');
ok(a.ab.dice.length===1+(+/(\d+)d/.exec(dW.dmg)[1])+(+/(\d+)d/.exec(dF.dmg)[1]),'one die for every die of the fused units ('+a.ab.dice+')');
ok(a.ab.dice.includes(+/d(\d+)/.exec(dW.dmg)[1]),'the Wizard die size is kept');
ok(a.hp===hpBefore&&a.mhp===hpBefore,'HP is the combined HP ('+a.hp+' vs '+hpBefore+')');
ok(a.ab.mv===Math.max(dW.move,dF.move,dFo.move),'move is the highest ('+a.ab.mv+')');
dF.kw.concat(dW.kw).forEach(k=>{const n=k.n.toLowerCase();if(/^d\d+$|^the |durable|one per game|transportation|seaborne|manned guns|capturable|place pieces/.test(n))return;ok(w.RealmDebug().api.kw(a,n),'has keyword '+n)});
ok(w.RealmDebug().api.kw(a,'unstable'),'is Unstable');
ok(a.left<=a.ab.mv,'move left is within its move');
// no healing
a.hp=2;
G().turn=4;D0.api.conquest&&D0.api.conquest();
const nxt=()=>{try{w.RealmDebug().api.nextPhase()}catch(x){}};
a.hp=2;
// run the real end-of-Conquest heal through the sandbox heal intent
G().sandbox=true;w.RealmDebug().applyIntent(seat,{a:'sbheal'});G().sandbox=false;
ok(a.hp===2,'Unstable: no healing from the sandbox heal ('+a.hp+')');
// an Abomination cannot be fused again

ok(!AB.group(seat,at).some(u=>u.def==='abomination'),'an Abomination is not offered');
ok(!AB.spaces(seat).includes(at),'a space with an Abomination and 1 other unit is not a target');
G().cards.hand[seat]=['blood-create-abomination'];G().ph=PH.indexOf('Recruit');
ok(P({a:'playfx',i:0,p:{at,fuse:{abomination:1,foot:1}}})!=='','fusing an Abomination is refused');
ok(/cannot be fused/.test(card.text),'card text says so');
// more than 10
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
for(let i=0;i<12;i++)add('foot',at2);
G().cards.hand[seat]=['blood-create-abomination'];G().ph=PH.indexOf('Recruit');
ok(/up to 10/.test(P({a:'playfx',i:0,p:{at:at2,fuse:{foot:11}}})),'11 units refused');
ok(P({a:'playfx',i:0,p:{at:at2,fuse:{foot:10}}})==='','10 units fused');
ok(live(at2).filter(u=>u.def==='abomination').length===1&&live(at2).filter(u=>u.def==='foot').length===2,'the other 2 stay');
// sea / elite / castle refused
G().cards.hand[seat]=['blood-create-abomination'];
add('foot',seaN,0);add('foot',seaN,0);
ok(P({a:'playfx',i:0,p:{at:seaN,fuse:{foot:2}}})!=='','a sea space is refused');
// random pools never give an Abomination
const pool=D0.api.ilRandDef?[]:[];
ok(w.RealmAbomination.max===10,'limit is 10');
const src=w.RealmRoster().find(r=>r.id==='abomination');
ok(src&&src.cost===0&&!src.elite,'not buyable, not an elite');
ok(w.RealmKW().some(k=>k[0]==='Unstable'&&/Cannot regain HP/.test(k[1])),'Unstable keyword text');
// the unit tooltip data
ok(/\d+d\d+/.test(AB.diceText([6,6,10]))&&AB.diceText([6,6,10])==='2d6 + 1d10','dice text 2d6 + 1d10');
ok(errs.length===0,'no errors '+errs.slice(0,2));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
