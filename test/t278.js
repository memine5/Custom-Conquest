// Request IP: the Rogue (Stealth, Cutthroat) and the Bodyguards Treasure option.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,T=w.RealmTrophy,K=w.RealmBossKw;
const d=w.RealmRoster().filter(u=>u.id==='rogue')[0];
ok(d&&d.cost===5&&d.lvl===2&&d.move===2&&d.hp===1&&d.dmg==='1d8','Rogue stats');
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
console.log(fails?fails+' FAIL':'ALL OK');process.exit(fails?1:0)})();
