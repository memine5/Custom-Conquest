// Request FG: Eclipse deck (Day and Night track + 11 cards).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const D0=w.RealmDebug();const G=()=>w.RealmDebug().G;const lib=w.RealmCards.get();
ok(!!lib.decks.find(d=>d.id==='eclipse'),'Eclipse deck exists');
const cards=lib.cards.filter(c=>c.deck==='eclipse');
ok(cards.reduce((a,c)=>a+c.amount,0)===20&&cards.length===11,'20 cards, 11 different ('+cards.length+')');
const P=it=>w.RealmDebug().perform(it);
ok(P({a:'deck',deck:'eclipse'})==='','choose Eclipse');
const seat=1,cells=D0.cells,PH=w.RealmSim().PH,E=w.RealmEclipse;
const id=n=>E.id(n);
const play=(name,p,ph)=>{G().ph=PH.indexOf(ph);G().cards.hand[seat]=[id(name)];return P({a:'playfx',i:0,p:p||{}})};
const add=(def,a,o,ex)=>{const u=Object.assign({id:G().nid++,def,owner:o===undefined?seat:o,at:a,hp:1,left:0},ex||{});G().units.push(u);return u};
const cap=G().units.find(u=>u.def==='castle'&&u.owner===seat);
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const land=cells.map((c,n)=>n).filter(n=>!cells[n].sea&&!cells[n].dungeon);
// refused before Twilight Pact
let r=play('Tithe of Light',{},'Income');ok(/Twilight Pact/.test(String(r)),'cards refuse before Twilight Pact ('+r+')');
ok(play('Twilight Pact',{},'Draw')==='','Twilight Pact');
ok(E.on(seat)&&E.v(seat)===0,'track on at 0 (Day)');
// battles move the track
const fake=(win,lost)=>({done:1,sum:{wins:win,all:[seat,2],lost:{[seat]:lost||{},2:{}}}});
E.battle(fake([seat]));ok(E.v(seat)===1,'win +1');
E.battle(fake([2],{foot:2}));ok(E.v(seat)===0,'lose -1');
for(let i=0;i<6;i++)E.battle(fake([2]));ok(E.v(seat)===-4&&E.level(seat)===4,'clamped at -4');
for(let i=0;i<9;i++)E.battle(fake([seat]));ok(E.v(seat)===4,'clamped at +4');
// Tithe
E.st(seat).v=3;let g0=G().gold[seat];play('Tithe of Light',{},'Income');ok(G().gold[seat]===g0+15,'Tithe Day 15g');
E.st(seat).v=-1;E.st(seat).ul={t:G().turn,n:3};g0=G().gold[seat];play('Tithe of Light',{},'Income');ok(G().gold[seat]===g0+15,'Tithe Night 5g per unit lost');
E.st(seat).ul={t:G().turn,n:9};g0=G().gold[seat];play('Tithe of Light',{},'Income');ok(G().gold[seat]===g0+25,'Tithe Night max 25g');
// Turning Sky
E.st(seat).v=1;ok(play('Turning Sky',{},'Draw')!=='','Turning Sky refused at +1');
E.st(seat).v=3;ok(play('Turning Sky',{},'Draw')===''&&E.v(seat)===-2,'Turning Sky Day -> -2');
ok(play('Turning Sky',{},'Draw')===''&&E.v(seat)===2,'Turning Sky Night -> +2');
// Tide of Time
G().cards.pile[seat]=[1,2,3].map(()=>id('Tithe of Light'));G().cards.hand[seat]=[];E.st(seat).v=2;play('Tide of Time',{},'Draw');
ok(E.v(seat)===1,'Tide Day -1');
E.st(seat).v=-2;g0=G().gold[seat];play('Tide of Time',{},'Draw');ok(E.v(seat)===-1&&G().gold[seat]===g0+15,'Tide Night +1, 15g');
// Watchfire Night
E.st(seat).v=-1;g0=G().gold[seat];play('Watchfire',{},'Move');ok(G().gold[seat]===g0+25,'Watchfire Night 25g');
ok(/Watchfire/.test(String(w.RealmDebug().applyIntent(seat,{a:'buy',def:'foot',at:cap.at}))),'Watchfire Night blocks buying');
// Watchfire Day reveal
const ap=land.find(n=>n!==cap.at);const hid=add('foot',cells[cap.at].nb.find(n=>!cells[n].sea)||ap,2,{hid:true});add('foot',cap.at,seat);
E.st(seat).v=1;G().ecnb&&(G().fx.ecnb[seat]=0);cells[ap].nb.forEach(()=>{});
play('Watchfire',{},'Move');ok(hid.hid===false,'Watchfire Day reveals hidden units near yours');
// Rally Night
E.st(seat).v=-1;const nf=()=>G().units.filter(u=>u.owner===seat&&u.def==='foot').length;let n0=nf();
r=play('Rally at Dusk',{ec_sp:cap.at},'Recruit');ok(r===''&&nf()===n0+10,'Rally Night 10 Foot Soldiers ('+r+')');
// Solar Flare
const ap2=land.find(n=>n!==cap.at&&n!==ap);const tgt=add('foot',ap2,2,{hp:1});E.st(seat).v=0;
ok(play('Solar Flare',{ch_en:ap2},'Any')!=='','Solar Flare at 0 refused');
E.st(seat).v=-3;add('foot',ap2,2,{hp:30});add('foot',ap2,2,{hp:30});
const hp0=G().units.filter(u=>u.at===ap2&&u.owner===2).reduce((a,u)=>a+u.hp,0);
ok(play('Solar Flare',{ch_en:ap2},'Any')==='','Solar Flare Night plays at level 3');
const hp1=G().units.filter(u=>u.at===ap2&&u.owner===2).reduce((a,u)=>a+u.hp,0);
ok(hp1<hp0,'Solar Flare dealt hits ('+hp0+' -> '+hp1+')');
// Harvest Moon
E.st(seat).v=1;E.st(seat).wt=0;ok(play('Harvest Moon',{},'Conquest')!=='','Harvest Moon Day refused without a win');
E.st(seat).wt=G().turn;G().cards.pile[seat]=[id('Tithe of Light'),id('Watchfire'),id('Tide of Time'),id('Turning Sky')];
ok(play('Harvest Moon',{},'Conquest')===''&&G().cards.chc&&G().cards.chc[seat]&&G().cards.chc[seat].opts.length===3,'Harvest Moon Day offers the top 3');
// Long Shadow, Stand, Fickle: need a battle
E.st(seat).v=2;const g1=G().units.find(u=>u.owner===seat&&u.def==='foot'&&u.at===cap.at);g1.left=1;
ok(play('Long Shadow',{gat:cap.at},'Move')==='','Long Shadow plays');ok(g1.left===2&&g1.lsx===G().turn,'Long Shadow +1 move');
// card tab
const t=w.RealmCardTab.tab[id('Watchfire')];ok(t&&t.s&&t.s.length===2,'Day/Night sections');
ok(E.data.length===11,'11 rows');
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'DONE');process.exit(fails?1:0)})();
