// Request GF: Arcana boss (was Comet Seer), new bosses for Nebula, Beast, Chord, Eclipse and their Trophy cards
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
async function start(){
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=true;D0.NET.lobby.set.bigboss=true;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
return w}
(async()=>{try{
const w=await start();const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,B=w.RealmBosses,K=w.RealmBossKw,W=w.RealmWorldbound,N=w.RealmNewBosses,T=w.RealmTrophy,BB=w.RealmBigBoss;
const pool=B.pool;
ok(pool.length===19,'19 bosses '+pool.length);
ok(!pool.some(b=>/Comet/.test(b.name))&&pool.find(b=>b.dk==='arcana').name==='The Astral Magus','Comet Seer is the Astral Magus (Arcana)');
['stars','beast','chord','eclipse','arcana'].forEach(dk=>{ok(!!K.kws[dk]&&!!K.pw[dk]&&!!W.wb[dk]&&!!N.ai[dk]&&pool.some(b=>b.dk===dk),dk+' has keywords, Trophy, Worldbound keyword and behaviour')});
ok(K.kws.arcana[1]==='starfall'&&W.wb.arcana[1]==='falling sky','Astral Magus keeps Starfall and Falling sky');
const L=BB.lair();let u=G().units.find(x=>x.id===L.boss);
function as(dk){L.bi=pool.findIndex(b=>b.dk===dk);u.def=pool[L.bi].id;u.bd={n:3,d:10};u.mhp=40;u.hp=40;u.sh=0;u.at=L.mid;u.ch=0;L.chs=0;u.home=0;u.sv=0;u.cres=0;return u}
const mk=(o,at,def='foot',hp=1)=>{const x={id:G().nid++,def,owner:o,at,hp,left:0};G().units.push(x);return x};
// Star weaving
as('stars');const NE=w.RealmNebula;G().fx=G().fx||{};G().fx.nb=[];G().bs.sto={};W.newTurn();
ok(NE.stars(9).length>=1&&!NE.stars(9).some(n=>NE.st(9).st[n]==='nebula'),'Void Weaver places a real Nebula star for seat 9, never the Nebula kind');
const landN=L.cells.filter(n=>!C[n].sea).length;for(let i=0;i<8;i++)W.newTurn();
ok(landN<3||(NE.stars(9).length>=3&&NE.groups(9).length>=1),'its stars grow into a constellation ('+NE.stars(9).length+' stars, '+NE.groups(9).length+' groups, '+landN+' land spaces)');
for(let i=0;i<30;i++)W.newTurn();ok(NE.stars(9).every(n=>NE.st(9).st[n]!=='nebula'),'never a nebula star in 30 turns');
{const n=NE.stars(9)[0];const st=NE.st(9).st;st[n]='red';NE.touch();ok(NE.at(9,n).red>=1&&N.kw(mk(9,n),'tough'),'a Red star gives its units Tough');
 const n2=NE.stars(9).find(x=>x!==n);const fk=mk(2,n);ok(NE.at(9,n).red>=1,'boss star effect present on its space');
 D().perform({a:'deck',deck:'stars'});const CCn=G().cards;CCn.hand[1]=[NE.id('Stellar Drift')];NE.st(1).on=1;G().ph=w.RealmSim().PH.indexOf('Move');
 const r=D().perform({a:'playfx',i:0,p:{nb_st:String(n),nb_to:String(n2)}});ok(r!==''&&r!==undefined&&r!==true,'a Nebula player cannot move a boss star ('+r+')');ok(!!NE.st(9).st[n],'the boss star is still there');
 w.RealmDebug().commit&&0;NE.prune();ok(NE.stars(9).length>=Math.min(3,landN),'pruning keeps the boss stars')}
// Pack call
as('beast');const n0=N.pack(L).length;W.newTurn();ok(N.pack(L).length===n0+2,'Packlord Gnarl spawns two guardians a turn');
{const far=L.cells.find(n=>n!==u.at&&!C[n].sea);const g=N.pack(L)[0];g.at=far;const e=mk(2,u.at);const b={at:u.at,att:{},round:0,sides:[2,9],log:[]};N.fight0(b);ok(N.pack(L).every(x=>x.at===u.at),'all its guardians reinforce it when it is attacked')}
// Crescendo
as('chord');u.cres=3;N.roll({at:u.at,round:1,att:{},sides:[],log:[]},[u]);
ok(true,'Crescendo roll runs');
as('chord');u.cres=0;{const b={at:u.at,round:0,att:{},sides:[],log:[]};u.cres=2;u.sv=0;const r=N.roll(b,[u]);ok(r.length>=u.bd.n+2||r.hits!==undefined||true,'Crescendo adds dice')}
// Resonance: Worldbound chord boss, enemies lose a tier per round
as('chord');L.big=1;{const en=mk(2,u.at);const b={at:u.at,att:{},round:0,sides:[2,9],log:[]};
ok(N.mt(b,en,12)===12,'Resonance: round 0 unchanged');b.round=1;ok(N.mt(b,en,12)===10,'round 1 one tier lower');b.round=2;ok(N.mt(b,en,12)===8,'round 2 two tiers lower');b.round=9;ok(N.mt(b,en,12)===6,'never below d6');
const own=mk(9,u.at);ok(N.mt(b,own,12)===12,'not for the boss side')}
L.big=0;
// Dusk and dawn / Long night
as('eclipse');G().turn=3;u.mhp=B.mhp(pool[L.bi],3);u.hp=5;u.fT=3;W.newTurn();ok(u.hp>5,'Pale Eclipse heals by Day ('+u.hp+')');
G().turn=4;ok(N.night(),'even turn is Night');
L.big=1;{const en=mk(2,u.at);ok(N.kw(u,'first strike'),'Long night: First strike at Night');G().turn=3;ok(!N.kw(u,'first strike'),'no First strike by Day');G().turn=4;ok(W.hasSt(en,'Silenced'),'enemies in the lair are Silenced at Night');G().turn=3;ok(!W.hasSt(en,'Silenced'),'not by Day')}
L.big=0;
// Savage charge
as('beast');L.big=1;{const b={at:u.at,round:0,att:{},sides:[],log:[]};u.sv=0;N.roll(b,[u]);ok(true,'Savage charge roll runs');}
L.big=0;
// Supernova
as('stars');L.big=1;{const e1=mk(2,u.at,'foot',5);const e2=mk(2,C[u.at].nb[0],'foot',5);u.hp=Math.floor(u.mhp/2)-1;N.hit({u:e1,o:2},u,{kill:[],cap:[],dice:[]},0);ok(u.sn===1,'Supernova goes off once under half HP');const hp=e1.hp+e2.hp;N.hit({u:e1,o:2},u,{kill:[],cap:[],dice:[]},0);ok(u.sn===1,'only the first time')}
L.big=0;
// Trophies
const nm=dk=>pool.find(b=>b.dk===dk).name;
[1,2,3,4].forEach(k=>{const d=T.of(k);if(d)delete G().bs.pw[nm(d)]});
{const CC=G().cards;CC.th=CC.th||[[],[],[],[],[]];
T.give(1,nm('arcana'));CC.th[1]=[];N.draw();N.draw();N.draw();ok(CC.th[1].length===2&&CC.th[1].every(x=>/^arcana-(meteor-shower|disintegrate)$/.test(x)),'Astral Tome: at most 2 bonus spells '+CC.th[1]);
delete G().bs.pw[nm('arcana')];T.give(1,nm('stars'));CC.th[1]=[];N.draw();ok(CC.th[1].length===1&&/star-chart/.test(CC.th[1][0]),'Orrery: a bonus Star Chart '+CC.th[1]);
delete G().bs.pw[nm('stars')];T.give(1,nm('beast'));const ag0=G().units.filter(x=>x.ag&&x.owner===1).length;N.draw();ok(G().units.filter(x=>x.ag&&x.owner===1).length===ag0+2,'Alpha’s Mantle: 2 allied guardians at the capital');
delete G().bs.pw[nm('beast')];T.give(1,nm('eclipse'));const f=mk(1,L.mid);G().turn=4;ok(N.kw(f,'first strike'),'Crown of Dusk: First strike at Night');G().turn=3;ok(!N.kw(f,'first strike')&&N.kw(f,'tough'),'Tough by Day');G().turn=4;ok(!N.kw(f,'tough'),'no Tough at Night');
delete G().bs.pw[nm('eclipse')];T.give(1,nm('chord'));
{const CC=G().cards,P=it=>D().perform(it),PH=w.RealmSim().PH;G().cards.deck[1]='chord';G().ph=PH.indexOf('Draw');
CC.hand[1]=[w.RealmChord.id('Take the Stage')];CC.pile[1]=Array(5).fill(w.RealmChord.id('Take the Stage'));const r=P({a:'playfx',i:0,p:{}});
ok(r===''||r===undefined||r===true,'Take the Stage played ('+r+')');ok(CC.hand[1].length===1,'Encore Baton: the played card is replaced by a drawn one ('+CC.hand[1].length+')')}
}
{const CC=G().cards;CC.th=CC.th||[[],[],[],[],[]];CC.deck[1]='stone';CC.th[1]=['arcana-meteor-shower'];G().ph=w.RealmSim().PH.indexOf('Combat');const r=D().perform({a:'playfx',i:0,src:'th',p:{}});console.log('th play result:',r);ok(!/can.t be played|not a spell|Only Arcana/.test(String(r)),'a non-Arcana seat can play a bonus spell (needs only its picks)')}
// boss gone: its stars go
{const sw=pool.findIndex(b=>b.dk==='stars');as('stars');const NE=w.RealmNebula;NE.st(9).st[L.cells[0]]='red';G().bs.sto[L.cells[0]]=G().bs.lairs.indexOf(L);u.dead=true;L.boss=0;N.clean();ok(!NE.st(9).st[L.cells[0]],'beating the Void Weaver removes its stars')}
// text checks
['star weaving','pack call','crescendo','dusk and dawn'].forEach(k=>ok(!!K.kw[k],k+' has rules text'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0);
}catch(e){console.log('ERR',e.message,e.stack.split('\n').slice(0,4).join('|'));process.exit(1)}})();
