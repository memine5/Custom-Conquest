// Request DA stage 2: the Chimera (12-point build, 5-point rebuild after a win)
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),G=()=>w.RealmDebug().G,S=()=>w.RealmSim();
const cap=k=>G().units.find(u=>u.def==='castle'&&u.owner===k).at;
const f=w.RealmRoster().find(r=>r.id==='chimera');
ok(f&&f.elite&&f.dmg==='1d20'&&f.move===1&&f.hp===1&&f.cost===50,'roster: 1d20/1/1, elite, 50g');
const g=G();g.sandbox=false;g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.battles=[];g.ph=5;g.gold[1]=200;g.art[1]=1;
let e=D.applyIntent(1,{a:'buy',def:'chimera',at:cap(1)});ok(e==='','bought: '+e);
const u=G().units.find(x=>x.def==='chimera'&&x.owner===1);
ok(u&&u.cbn==='new'&&G().gold[1]===150&&G().art[1]===0,'waiting for a build, 50g + artifact paid');
const R=w.RealmChimera;ok(!R.kws().some(k=>k.n==='one per game'||k.n==='durable'),'One per game and Durable are not in the keyword list');
e=D.applyIntent(1,{a:'chimera',uid:u.id,hp:8,dice:4,mv:3,kws:['flying']});ok(/20 points/.test(e),'over budget refused: '+e);
e=D.applyIntent(1,{a:'chimera',uid:u.id,hp:11,dice:1,mv:1,kws:[]});ok(/out of range/.test(e),'HP over 10 refused: '+e);
e=D.applyIntent(1,{a:'chimera',uid:u.id,hp:1,dice:1,mv:5,kws:[]});ok(/out of range/.test(e),'move over 4 refused: '+e);
e=D.applyIntent(1,{a:'chimera',uid:u.id,hp:4,dice:2,mv:2,kws:['flying']});ok(e==='','valid build (3+3+2+3=11): '+e);
const v=G().units.find(x=>x.id===u.id);
ok(v.hp===4&&v.mhp===4&&!v.cbn&&v.cb.dice===2,'stats applied');
ok(S().kw(v,'flying')===true&&S().kw(v,'first strike')===false,'kw: granted keyword only');
ok(w.RealmDebug().G.units.find(x=>x.id===u.id).cb.mv===2,'move stored');
// dice in a fight
// rebuild after a win
delete v.cbn;v.cbw=1;G().sandbox=false;G().ph=6;D.perform({a:'next'});
ok(v.cbn==='respec'&&!v.cbw,'after a win the rebuild opens in the next Draw phase (ph '+G().ph+')');
e=D.applyIntent(1,{a:'chimera',uid:u.id,hp:1,dice:1,mv:1,kws:[]});ok(/up to 5/.test(e),'moving more than 5 points refused: '+e);
e=D.applyIntent(1,{a:'chimera',uid:u.id,hp:3,dice:2,mv:3,kws:['first strike']});ok(e==='','rebuild moves 4 points: '+e);
ok(v.cb.mv===3&&S().kw(v,'flying')===false&&S().kw(v,'first strike')===true,'rebuilt');
ok(!errs.length,'no page errors '+errs.slice(0,2).join(';'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
