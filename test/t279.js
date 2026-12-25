// Request IR: the Infiltrator (Rogue elite), Treasure cards reaching elites, Hoard keeper and Fresh Meat.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,G=()=>w.RealmDebug().G,T=w.RealmTrophy,K=w.RealmBossKw,I=w.RealmInfiltrator,TC=w.RealmTreasureC;
const d=w.RealmRoster().filter(u=>u.id==='infiltrator')[0];
ok(d&&d.elite&&d.cost===50&&d.lvl===2&&d.move===3&&d.hp===5&&d.dmg==='2d20'&&d.base==='rogue','Infiltrator stats');
ok(w.RealmElite.buy.infiltrator===1,'can be bought as an elite');
const land=n=>!C[n].sea&&!C[n].dungeon&&!C[n].cap;
const free=n=>land(n)&&![n,...C[n].nb].some(z=>G().units.some(u=>u.at===z));
const X=C.findIndex((c,n)=>free(n)&&c.nb.filter(land).length>=2),[Y,Z]=C[X].nb.filter(land);
const mu=(def,o,at,x)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:5,left:3},x||{});G().units.push(u);return u};
const inf=mu('infiltrator',1,X);
const en=mu('foot',2,Y);
ok(T.hid(inf),'hidden with an enemy next to it');
en.at=X;ok(!T.hid(inf),'seen with an enemy in its space');
/* Cutthroat in every round */
const st=mu('storm',2,X);const b={at:X,att:{1:1},round:1,log:[],remote:{},assist:{},sides:[1,2],stg:[]};G().battles=[b];
ok(I.okT(b,inf).map(u=>u.id).join()===String(st.id),'round 2: still the highest level unit');
/* Slip away */
b.round=0;ok(!I.opts(b,1).length,'not before the first combat round');
b.ifr={1:1};ok(I.opts(b,1).length>0,'allowed once allies reinforced');
b.ifr=null;b.round=1;const en2=mu('foot',2,Y);
ok(I.opts(b,1).indexOf(Y)<0&&I.opts(b,1).indexOf(Z)>=0,'only spaces without enemy units');
C[Z].owner=2;ok(I.opts(b,1).indexOf(Z)>=0,'enemy land without units is allowed');
{const row=w.document.createElement('div');I.buttons(row,b,1);ok([...row.querySelectorAll('button')].some(x=>/Slip away/.test(x.textContent)&&!x.disabled),'Slip away button')}
ok(I.slip(b,1,Y)!=='','refused into an enemy unit');
ok(I.slip(b,1,Z)===''&&inf.at===Z,'slips away');
ok(T.hid(inf),'hidden again');
/* trail */
G().units=G().units.filter(u=>u!==en&&u!==en2&&u!==st);G().battles=[];
I.record();
ok(I.edges(1).length===1&&I.edges(1)[0].join()===[X,Z].join(),'the trail covers the spaces it moved through');
ok(I.edges(2).length===0,'another player gets nothing from it');
ok(!D.snapshot(2).G.fx.trail.length,'and is not sent it');
ok(D.snapshot(1).G.fx.trail.length===1,'the owner is');
/* +1 move along the trail */
{const two=C[Z].nb.filter(n=>n!==X&&land(n)&&C[X].nb.indexOf(n)<0)[0];const E=C[Z].owner;C[Z].owner=1;
const fg=mu('fighter',1,X,{left:1});G().fx.trail=[];const base=I.reach({[fg.id]:1});
G().fx.trail=[{o:1,u:inf.id,r:[X,Z,two],t:G().turn}];const got=I.reach({[fg.id]:1});
ok(two!==undefined&&base&&base.dist[two]===undefined&&got.dist[two]!==undefined,'a unit with 1 move goes 2 spaces along the trail');
const g2=I.reach({[inf.id]:1});ok(!g2||g2.dist[two]===undefined||base.dist[two]!==undefined||inf.left>1,'the Infiltrator itself gets no extra move');
G().units=G().units.filter(u=>u!==fg);G().fx.trail=[];C[Z].owner=E;}
/* Treasure cards reach elites */
const give=(row,k)=>{G().tr=G().tr||{pile:{},hand:{},pk:{},br:{}};G().noCards=false;G().tr.hand[1]=[{row,k}]};
const elite=(def)=>mu(def,1,X);
const gen=elite('general'),rdr=elite('raider'),arc=elite('archmage'),air=elite('airship'),jug=elite('juggernaut'),mae=elite('maelstrom'),hyd=elite('hydra'),chi=elite('chimera',{});
const k=(u,n)=>K.kwOf(u,n);
give('foot','footT');ok(k(gen,'tough')&&!k(gen,'strength in numbers'),'General: Tough soldiers');
give('foot','footmv');ok(w.RealmRogue.mv(gen)===3,'General: Quick march');
give('fighter','fguard');ok(k(rdr,'tough')&&!k(rdr,'training'),'Raider: Bodyguards');
give('wizard','wizpw');ok(k(arc,'powerful attack')&&!k(arc,'arcane sight'),'Archmage: Raw power');
give('rogue','rpois');ok(!k(inf,'stealth')&&k(inf,'cutthroat'),'Infiltrator: Poisoners');
give('rogue','rexp');ok(k(inf,'stealth')&&!k(inf,'cutthroat')&&w.RealmRogue.mv(inf)===4,'Infiltrator: Explorers');
give('warship','shipmv');ok(!k(air,'manned guns')&&w.RealmRogue.mv(air)===4,'Airship: Swift sails');
give('siege','sgdef');ok(!k(jug,'siege warfare'),'Juggernaut: Bulwark guns');
give('storm','stlr');ok(!k(mae,'storm surge'),'Maelstrom: Lightning rod');
give('dragon','noflyd');ok(!k(hyd,'flying'),'Hydra: Grounded wyrm');
const before=[chi.tb||0,w.RealmRogue.mv(chi)];give('monster','monhp');ok(!chi.tb&&before[1]===w.RealmRogue.mv(chi),'Chimera is not affected');
/* Hoard keeper */
G().units=[];C[X].owner=1;C[Y].owner=1;
const inc0=TC.income(1);const dr=mu('dragon',1,X);give('dragon','dgold');const plain=TC.income(1);
mu('castle',1,X);const inc1=TC.income(1);dr.moved=true;const inc2=TC.income(1);
ok(inc1-plain===5&&inc2===plain,'Hoard keeper: 5g only for a Dragon that stayed with your Castle ('+[plain,inc1,inc2]+')');
/* Fresh Meat */
G().units=[];const cs=mu('castle',1,X),ct=mu('citadel',1,Y);G().fx=G().fx||{};G().fx.fresh={1:1};
I.meat();const at=n=>G().units.filter(u=>u.def==='foot'&&u.at===n&&u.owner===1).length;
ok(at(X)===5&&at(Y)===5,'Fresh Meat: 5 at the Castle and 5 at the Citadel ('+[at(X),at(Y)]+')');
console.log(fails?fails+' FAIL':'ALL OK');process.exit(fails?1:0)})();
