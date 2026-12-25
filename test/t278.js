// Request IP: the Rogue (Stealth, Cutthroat) and the Bodyguards Treasure option.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,T=w.RealmTrophy,K=w.RealmBossKw;
const d=w.RealmRoster().filter(u=>u.id==='rogue')[0];
ok(d&&d.cost===5&&d.lvl===2&&d.move===2&&d.hp===1&&d.dmg==='1d10','Rogue stats');
ok(d.kw.map(k=>k.n).join()==='Hero,Sure footed,Stealth,Cutthroat','Rogue keywords');
const free=n=>!C[n].sea&&!C[n].dungeon&&!C[n].cap&&![n,...C[n].nb].some(z=>G().units.some(u=>u.at===z));
const X=C.findIndex((c,n)=>free(n)&&c.nb.some(z=>!C[z].sea&&!C[z].dungeon)),Y=C[X].nb.find(z=>!C[z].sea&&!C[z].dungeon);
const mu=(def,o,at)=>{const u={id:G().nid++,def,owner:o,at,hp:1,left:2};G().units.push(u);return u};
const rg=mu('rogue',1,X);
ok(T.hid(rg),'hidden while alone');
ok(!D.snapshot(2).G.units.some(u=>u.id===rg.id),'not sent to another player');
const en=mu('foot',2,Y);ok(!T.hid(rg),'seen with an enemy next to it');G().units=G().units.filter(u=>u!==en);
/* Cutthroat: highest level in the first round only */
const b={at:X,att:{1:1},round:0,log:[],remote:{},assist:{},sides:[1,2]};G().battles=[b];
const f=mu('foot',2,X),st=mu('storm',2,X);
const ids=(src,v)=>{T.ctx(b);const r=K.okT(b,src,0,false,v||8).map(u=>u.id).sort().join();T.ctx(null);return r};
ok(ids(rg)===String(st.id),'round 1: the highest level unit');
b.round=1;ok(ids(rg)===String(f.id),'round 2: normal priority');
/* Bodyguards */
G().units=G().units.filter(u=>u!==f&&u!==st);
const wz=mu('wizard',1,X),r2=mu('rogue',1,X),fi=mu('fighter',1,X),foe=mu('foot',2,X);
G().units=G().units.filter(u=>u!==rg);
G().tr=G().tr||{pile:{},hand:{},pk:{},br:{}};G().noCards=false;G().tr.hand[1]=[{row:'fighter',k:'fguard'}];
ok(K.kwOf(fi,'tough')&&!K.kwOf(fi,'training'),'Fighters gain Tough and lose Training');
ok(ids(foe)===String(fi.id),'only the Fighter can be hit before other level 2 units');
const res={dice:[],cap:[],kill:[]};
T.ctx(b);ok(K.okT(b,foe,0,false,6).map(u=>u.id).join()===String(fi.id),'a 6 is still aimed at the Fighter and bounces off Tough');T.ctx(null);
const l1=mu('foot',1,X);ok(ids(foe)===String(l1.id),'level 1 units are still hit first');G().units=G().units.filter(u=>u!==l1);
fi.hp=0;fi.dead=true;ok(ids(foe)===[wz.id,r2.id].sort().join(),'after the Fighter dies the others can be hit');
G().tr.hand[1]=[];G().battles=[];
/* Cutthroat skips castles */
G().units=G().units.filter(u=>u.at!==X);const cr=mu('rogue',1,X),cs=mu('castle',2,X),sg=mu('siege',2,X);b.round=0;G().battles=[b];
ok(ids(cr)===String(sg.id),'Cutthroat skips the Castle');
/* guild cards */
const give=k=>{G().tr.hand[1]=[{row:'rogue',k}]};
const hit=(t)=>{const res={kill:[],cap:[]};T.ctx(b);K.hit({u:cr,o:1,v:8,r:8,hit:true},t,res,1);T.ctx(null)};
give('rpois');ok(!K.kwOf(cr,'stealth')&&K.kwOf(cr,'cutthroat'),'Poisoners: no Stealth');
const dr=mu('dragon',2,X);dr.hp=20;hit(dr);ok(dr.dead,'round 1: a Dragon is destroyed in one hit');
const gd=mu('guardian',9,X);gd.dice=[6,8,10];gd.hp=3;hit(gd);ok(gd.dead&&!gd.dice.length,'round 1: a guardian is destroyed in one hit');
cs.hp=4;hit(cs);ok(!cs.dead&&!cs.cd&&cs.hp===3,'a Castle takes 1 damage');
const el=mu('general',2,X);el.hp=5;hit(el);ok(el.hp===4,'an elite takes 1 damage');
b.round=1;const d2=mu('dragon',2,X);d2.hp=20;hit(d2);ok(d2.hp===19,'round 2: 1 damage');b.round=0;
give('rthief');G().sandbox=false;G().gold[1]=10;G().gold[2]=5;hit(mu('foot',2,X));ok(G().gold[1]===11&&G().gold[2]===4,'Thieves: 1g taken');
G().gold[2]=0;hit(mu('foot',2,X));ok(G().gold[1]===12&&G().gold[2]===0,'Thieves: 1g even from an empty purse');
const g2=mu('guardian',9,X);g2.dice=[6];g2.hp=1;hit(g2);ok(G().gold[1]===13,'Thieves: 1g from a guardian');G().sandbox=true;
give('rexp');ok(!K.kwOf(cr,'cutthroat')&&K.kwOf(cr,'stealth')&&w.RealmRogue.mv(cr)===3,'Explorers: no Cutthroat, +1 move');
const trap=()=>({t:'sinkhole',o:2,at:Y,id:G().nid++});
cr.at=Y;G().traps=[trap()];w.RealmRogue.trap(Y,1,[cr]);ok(cr.trd===1&&!cr.dead&&!G().traps.length,'first Trap card disabled');
G().traps=[trap()];w.RealmRogue.trap(Y,1,[cr]);ok(!G().traps.length&&(cr.dead||!G().units.includes(cr)),'the second one triggers');
console.log(fails?fails+' FAIL':'ALL OK');process.exit(fails?1:0)})();
