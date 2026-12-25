// Request IM: Dungeon depths (floors, bank, choice, sealing) and the First Guardian
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const errs=[];
async function start(on){
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
const ce=w.console.error;w.console.error=(...a)=>{errs.push(a.map(x=>x&&x.stack||x).join(' '))};
w.document.getElementById('m-local').click();
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.depths=on;D0.NET.lobby.set.elites=true;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}w.RealmDebug().G.sandbox=false;
return w}
(async()=>{try{
let w=await start(false);
ok(!w.RealmDebug().G.dd,'modifier off: no depths state');
w=await start(true);
for(let i=0;i<5&&w.RealmDebug().cells.filter(c=>c.dungeon).length<3;i++)w=await start(true);
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,P=w.RealmDepths;
ok(!!G().dd,'modifier on');
const duns=C.map((c,n)=>c.dungeon?n:-1).filter(n=>n>=0);
ok(duns.length>=3,'dungeons on the map ('+duns.length+')');
const at=n=>G().units.filter(u=>u.at===n&&!u.dead);
const guards=n=>at(n).filter(u=>u.owner===9);
const hero=(n,o=1,def='fighter')=>{const x={id:G().nid++,def,owner:o,at:n,hp:3,left:0};G().units.push(x);return x};
const kill=us=>us.forEach(u=>u.dead=true);
const clearIt=n=>{kill(guards(n));P.resolve(n)};
const conquest=()=>{G().ph=4};
const d=duns[0],base=guards(d).length;
G().turn=12;G().units=G().units.filter(u=>u.owner===9);
const h1=hero(d),h2=hero(d),h3=hero(d,1,'wizard');
let gold=G().gold[1];
clearIt(d);
let s=G().dd.s[d];
ok(s.cl===1&&s.pend===1&&s.bank[1].g===4&&G().gold[1]===gold,'floor 1 banks gold without paying ('+JSON.stringify(s.bank[1])+')');
ok(!s.bank[1].a,'no artifact chance on floor 1');
ok(at(d).length===3,'units stay in the dungeon');
P.resolve(d);ok(s.bank[1].g===4,'a second look banks nothing more');
conquest();
ok(/Choose what your units/.test(D().applyIntent(1,{a:'next'})||''),'Next waits for the choice');
ok(!!P.go(1,d,'stay'),'there is no Stay');
for(const ph of [2,3,5,6]){G().ph=ph;ok(/Choose what your units/.test(D().applyIntent(1,{a:'next'})||''),'the choice holds the turn in phase '+ph)}
G().ph=3;G().ready={};{const t0=G().turn;w.RealmTrophy.np();ok(G().ph===3&&G().turn===t0&&G().dd.held,'the next step waits')}
G().ph=4;delete G().dd.held;
let er=D().applyIntent(1,{a:'ddgo',as:1,at:d,act:'deeper'});
ok(!er&&s.f===2,'go deeper to floor 2 '+(er||''));
let g=guards(d);
ok(g.length===2*base&&g.every(u=>u.gk&&u.dice.length>=2&&u.dice.every(f=>f>=8)),'floor 2: twice the guardians, buffed ('+g.length+')');
ok(P.delvers(d).length===3,'everyone goes down');
ok(P.shut(d,1)&&!P.shut(d,2),'no walking reinforcements; others can follow');
P.tick();ok(s.f===2&&!s.pend,'floor 2 fight is on');
{G().ph=3;G().dd.held=G().turn+':3';D().applyIntent(1,{a:'ddgo',as:1,at:d,act:'leave'});ok(G().ph===3,'nothing to decide: nothing moves on');delete G().dd.held}
kill([h1]);G().turn=13;clearIt(d);
ok(s.cl===1&&s.bank[1].g===4+(2+4*base)&&s.bank[1].tc===1,'floor 2 banks gold and a Treasure card ('+JSON.stringify(s.bank[1])+')');
conquest();
er=P.go(1,d,'deeper',{});ok(!er&&s.f===3,'go deeper to floor 3 '+(er||''));
g=guards(d);
const boss=g.filter(u=>/^boss-/.test(u.def)),L=G().bs.lairs[s.lair];
ok(boss.length===1&&g.length===2*base+1,'floor 3: a World boss and buffed guardians');
ok(L&&L.dd===d&&L.cells.indexOf(d)===0&&L.cells.length>1&&C[d].lair===s.lair+1,'its lair is the dungeon and the spaces next to it ('+(L&&L.cells.length)+')');
w.RealmBosses.moveAll();ok(boss[0].at===d,'the boss stays in the dungeon');
P.tick();
const lairCells=L.cells.slice();
G().turn=14;clearIt(d);
ok(s.cl===1&&s.bank[1].tr===1&&s.bank[1].g===4+(2+4*base)+50,'floor 3 banks 50g and the Trophy card');
ok(!w.RealmTrophy||true,'');
P.tick();ok(s.lair===-1&&lairCells.every(n=>!C[n].lair),'the lair ends with the boss');
// floor 4 and the win
conquest();er=P.go(1,d,'deeper',{});ok(!er&&s.f===4,'go deeper to floor 4 '+(er||''));
let fg=P.fg();
ok(fg&&fg.owner===9&&fg.hp===50&&fg.mhp===50&&fg.bd.d===12&&guards(d).length===1,'the First Guardian alone, 50 HP ('+(fg&&fg.bd.n)+'d12)');
ok(P.shut(d,2)&&!P.shut(d,1),'no following to floor 4, reinforcing is fine');
const d2=duns[1];hero(d2,2);clearIt(d2);G().dd.s[d2].f=3;
conquest();ok(/no deeper/.test(P.go(2,d2,'deeper',{})||''),'only one floor 4 at a time');
P.go(2,d2,'leave',{});
const hp0=fg.hp;D().api&&0;
const before=G().gold[1],arts=G().art[1];
G().turn=15;clearIt(d);
ok(s.dead===1&&G().dd.fg.st==='own','won: the dungeon is sealed for good');
const mine=G().units.filter(u=>u.def==='firstguardian'&&!u.dead);
ok(mine.length===1&&mine[0].owner===1&&mine[0].hp===mine[0].mhp&&!C[mine[0].at].dungeon,'the First Guardian joins at full HP');
ok(G().gold[1]===before+4+(2+4*base)+50+250,'250g plus the bank ('+(G().gold[1]-before)+')');
ok(at(d).length===0,'everyone walked out');
P.tick();ok(P.shut(d,1),'it never opens again');
ok(!!w.RealmDebug().G.bs&&!!Object.keys(G().bs.pw).length,'the floor 3 Trophy card was handed out');
ok(!errs.length,'no console errors '+errs.slice(0,3).join('\n'));
// leave, sealing and refill; the held step goes ahead after the choice
const d3=duns[2],b3=guards(d3).length;
hero(d3,2);hero(d3,2);G().turn=16;G().battles=[];clearIt(d3);const s3=G().dd.s[d3];
G().ph=4;gold=G().gold[2];G().dd.held=G().turn+':4';
er=D().applyIntent(2,{a:'ddgo',as:2,at:d3,act:'leave'});
ok(!er&&G().gold[2]>=gold+4&&!at(d3).some(u=>u.owner===2),'Leave pays the bank and everyone walks out '+(er||''));
ok(G().ph!==4||G().turn!==16,'the waiting next step went ahead');
P.tick();
const s3b=G().dd.s[d3];
ok(s3b!==s3&&s3b.f===1&&guards(d3).length===b3+1,'empty: floor 1 again ('+guards(d3).length+')');
// sealed labels
{G().dCD=G().dCD||{};G().dCD[d3]=1e9;G().dd.s[d3].dead=1;P.label();
const t=[...w.document.querySelectorAll('.dgsealt')].map(x=>x.textContent);
ok(t.includes('Sealed')&&!t.some(x=>/\d{5}/.test(x)),'sealed for good reads just Sealed '+JSON.stringify(t));}
// allies are asked one after another
{const d5=duns.find(n=>n!==d3&&!G().dd.s[n])??duns[1];G().units=G().units.filter(u=>u.at!==d5);delete G().dd.s[d5];
hero(d5,1);hero(d5,2);G().ally=[[1,2]];clearIt(d5);const s5=G().dd.s[d5],k1=s5.pend;
P.go(k1,d5,'deeper');ok(s5.f===1&&s5.pend&&s5.pend!==k1,'the other kingdom is asked too ('+s5.pend+')');P.go(s5.pend,d5,'deeper');ok(s5.f===2&&!s5.pend,'then the floor goes down for both');G().ally=[];}
// wipe and retreat
w=await start(true);
for(let i=0;i<5&&w.RealmDebug().cells.filter(c=>c.dungeon).length<3;i++)w=await start(true);
{const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,P=w.RealmDepths;
const duns=C.map((c,n)=>c.dungeon?n:-1).filter(n=>n>=0),at=n=>G().units.filter(u=>u.at===n&&!u.dead),guards=n=>at(n).filter(u=>u.owner===9);
const hero=(n,o=1)=>{const x={id:G().nid++,def:'fighter',owner:o,at:n,hp:3,left:0};G().units.push(x);return x};
const clearIt=n=>{guards(n).forEach(u=>u.dead=true);P.resolve(n)};
G().turn=10;G().units=G().units.filter(u=>u.owner===9);
const deeper=(n,o,us)=>{clearIt(n);G().ph=4;P.go(o,n,'deeper')};
let d=duns[0];let a=hero(d);deeper(d,1);let gold=G().gold[1];a.dead=true;P.tick();
let s=G().dd.s[d];ok(G().gold[1]===gold&&!s.bank[1]&&s.f===2&&guards(d).length>0,'all fall: everything lost, the floor stays open');
const f=hero(d,2);ok(P.delvers(d).length===1&&!P.shut(d,1),'others can walk down to the open floor');f.dead=true;
d=duns[1];a=hero(d);deeper(d,1);gold=G().gold[1];a.at=C[d].nb.find(n=>!C[n].sea&&!C[n].dungeon);G().turn++;P.tick();
ok(G().gold[1]===gold+2,'retreat: half the banked gold ('+(G().gold[1]-gold)+')');
// follower takes the bank
d=duns[2];a=hero(d);deeper(d,1);const e=hero(d,2);a.dead=true;P.tick();
ok(G().dd.s[d].bank[2]&&G().dd.s[d].bank[2].g===4,'the winner of the fight takes the bank');
e.dead=true;P.tick();
// the First Guardian wakes after 3 turns
const fgUp=(n)=>{const x=hero(n);clearIt(n);G().dd.s[n].f=3;G().ph=4;const er=P.go(1,n,'deeper',{});return x};
d=duns[3]!==undefined?duns[3]:duns[0];
if(duns[3]===undefined){G().units=G().units.filter(u=>u.at!==d);G().dd.s[d]=undefined;delete G().dd.s[d]}
G().turn=20;a=fgUp(d);let fg=P.fg();ok(!!fg,'floor 4 open');
const step=()=>{G().ph=6;G().ready={};const r=D().applyIntent(0,{a:'next'});if(r)console.log('next says',r,G().ph)};
G().battles=[];
for(const t of[21,22,23]){step();ok(G().turn===t&&fg.hp===50+10*(t-21)&&P.fg().owner===9&&G().dd.fg.st==='dun','turn '+t+': '+fg.hp+' HP, '+fg.bd.n+'d12');G().battles=[];G().ph=6}
const gold0=G().gold[1];step();
ok(G().dd.fg.st==='walk'&&fg.hp===80&&fg.mhp===80&&G().dd.s[d].dead===1,'turn 24: they wake at 80 HP ('+G().turn+')');
ok(a.dead&&!(G().dd.s[d].bank[1]),'every unit below is destroyed');
ok(G().units.filter(u=>u.ddm===fg.id&&!u.dead).length===3*G().dd.s[d].n1,'the guardians of floors 1 and 2 wake with them');
G().units=G().units.filter(u=>u.owner===9);
{const cap=C.findIndex(c=>c.cap===1);G().units.push({id:G().nid++,def:'castle',owner:1,at:cap,hp:10,left:0})}
const p0=fg.at;P.march();ok(fg.at!==p0&&!C[fg.at].dungeon,'they march on the capital');
const dist=()=>{const cap=C.findIndex(c=>c.cap===1);const run=sea=>{const q=[cap],ds={[cap]:0};for(let i=0;i<q.length;i++)C[q[i]].nb.forEach(x=>{if(ds[x]===undefined&&(sea||!C[x].sea)&&!C[x].dungeon){ds[x]=ds[q[i]]+1;q.push(x)}});return ds[fg.at]};const l=run(false);return l===undefined?run(true):l};
const d1=dist();P.march();ok(dist()<d1||d1===0,'closer to the capital ('+d1+' -> '+dist()+')');
ok(G().units.filter(u=>u.ddm===fg.id&&!u.dead).every(u=>u.at===fg.at),'the guardians march with them');
const gg=G().gold[2];G().dd.fg.kk=2;fg.dead=true;G().battles=[];P.tick();
ok(G().gold[2]===gg+100&&!G().dd.fg,'killing them pays 100g');
}
ok(!errs.length,'no console errors '+errs.slice(0,3).join('\n'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0);
}catch(e){console.log('ERR',e.message,e.stack.split('\n').slice(0,6).join('|'));process.exit(1)}})();
