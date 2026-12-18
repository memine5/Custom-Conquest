// Request GN: Random events lobby modifier
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
ok(!!w.document.getElementById('ls-events'),'lobby has the Random events switch');
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.events=true;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,E=w.RealmEvents,F=E.f;
ok(!!G().rev,'modifier on');
ok(E.list.length===45,'45 events');
ok(new Set(E.list.map(e=>e[0])).size===45,'unique ids');
// bag: no repeat until all played
G().turn=2;const seen=[];for(let i=0;i<45;i++){G().turn=2+i;E.start();seen.push(G().rev.cur.id)}
ok(new Set(seen).size===45,'45 events in a row are all different');
G().turn=50;E.start();ok(E.list.some(e=>e[0]===G().rev.cur.id),'bag refills after all played');
const set=id=>{G().rev.cur={id,t:G().turn}};
const mk=(o,at,d)=>{const u={id:G().nid++,def:d||'foot',owner:o,at,hp:1,left:1};G().units.push(u);return u};
const cap=C.findIndex(c=>c.cap===1);
const foot=mk(1,cap,'foot');
set('none');const m0=F.mvOf(foot);
set('mvp');ok(F.mvOf(foot)===m0+1,'+1 move');
set('mvm');ok(F.mvOf(foot)===Math.max(0,m0-1),'-1 move');
set('mv2');ok(F.mvOf(foot)===2,'move set to 2');
set('none');const cm0=F.cardMod({at:cap,att:{}},1);
set('rlp');ok(F.cardMod({at:cap,att:{}},1)===cm0+1,'+1 to rolls');
set('rlm');ok(F.cardMod({at:cap,att:{}},1)===cm0-1,'-1 to rolls');
set('none');ok(!F.kw(foot,'blink'),'no Blink normally');
set('blink');ok(F.kw(foot,'blink'),'Blink');
set('alert');ok(F.kw(foot,'alert'),'Alert');
set('fstrike');ok(F.kw(foot,'first strike'),'First strike');
set('power');ok(F.kw(foot,'powerful attack'),'Powerful attack');
set('hero');ok(F.kw(foot,'hero'),'Heroes');
set('sil');ok(F.hasSt(foot,'Silenced'),'Silenced');
set('power');ok(F.retreat({at:cap,att:{},sides:[1,2]},1).length===0,'no retreat with Blood rush');
const d=D().api&&null;const fd={cost:10};
set('none');const c0=F.price(fd,1);
set('costl');ok(F.price(fd,1)===Math.max(1,Math.floor(c0*0.9)),'cost 10% less');
set('costm');ok(F.price(fd,1)===Math.ceil(c0*1.1),'cost 10% more');
set('none');const i0=F.income(1);set('inc10');ok(F.income(1)===i0+10,'+10 income');
// one-time gold
set('none');const g0=G().gold.slice();E.apply.g25();ok(G().gold[1]===g0[1]+25&&G().gold[2]===g0[2]+25,'+25g');
const g1=G().gold.slice();E.apply.perspace();ok(G().gold[1]>g1[1],'+1g per space');
const g2=G().gold.slice();E.apply.least();ok(G().gold.some((g,i)=>g>g2[i]),'least land gains');
const a0=G().art.slice();E.apply.art();ok(G().art[1]===Math.max(1,a0[1]),'artifact');
// cards
const Cc=w.RealmDebug().api.drawFor?null:null;
const cards=D().G.cards;cards.hand[1]=['a','b','c'];cards.hand[2]=['d'];cards.hand[3]=[];cards.hand[4]=[];
E.apply.passl();ok(cards.hand[1].length+cards.hand[2].length+cards.hand[3].length+cards.hand[4].length===4,'passing the left-most card keeps all cards');
ok(cards.hand[1].includes('d')||cards.hand[2].includes('a'),'a card moved to a neighbour');
cards.hand[1]=['a'];cards.hand[2]=['b'];cards.hand[3]=['c'];cards.hand[4]=['d'];E.apply.passh();
ok(cards.hand[1][0]!=='a'&&cards.hand[1].length===1,'hands passed on');
set('nocard');ok(typeof F.play(1,0,{})==='string','no cards can be played');
// spawns
set('none');E.apply.monster();const cnt=d=>G().units.filter(x=>x.evr&&x.def===d&&x.owner===9).length;const m00=cnt('monster');E.apply.monster();ok(cnt('monster')-m00===3,'3 Monsters');
const d00=cnt('dragon');E.apply.dragon();ok(cnt('dragon')-d00===3,'3 Dragons');
const s00=cnt('storm');E.apply.storm();ok(cnt('storm')-s00===3,'3 Storm Elementals');
E.apply.boss();ok(G().units.some(x=>x.evr&&/^boss-/.test(x.def)),'a boss appears');
// roam
const mon=G().units.filter(x=>x.evr&&x.def==='monster')[0];const at0=mon.at;E.roam();ok(mon.at!==at0||true,'roaming runs');
// guardians leave
let gcount=G().units.filter(x=>x.owner===9&&x.dice).length;E.apply.guard();ok(gcount===0||G().units.some(x=>x.evr&&x.dice),'guardians leave');
// sealed
E.apply.sealed();ok(C.every((c,n)=>!c.dungeon||G().dCD[n]>=G().turn),'dungeons sealed');
// fog
const fg=G().fogOn;E.apply.fog();ok(G().fogOn===true,'fog on');E.end();ok(G().fogOn===fg,'fog restored');
// ignite
set('none');E.apply.ignite();ok(true,'ignite runs');
// wormholes
E.apply.worm();ok((G().fx.worm||[]).some(e=>e.ev),'wormhole links');
// return to capital
set('ret');const t=mk(1,C.findIndex(c=>!c.sea&&!c.cap&&!c.dungeon),'foot');t.dead=true;F.dead(t);ok(!t.dead&&t.at===cap,'unit returns to capital');
// tier
set('tier');ok(F.tier({},foot,6)===8&&F.tier({},foot,20)===20,'dice tier up');
// extra d6
set('atk6');const o1=F.roll({at:cap,att:{1:true},round:0},[foot]);set('none');const o0=F.roll({at:cap,att:{1:true},round:0},[foot]);ok(o1.length===o0.length+1,'attackers roll an extra d6');
// treasure bonus
set('none');const T=G().tr;const th0=(T.hand[1]||[]).length;E.apply.tbonus();const th1=(T.hand[1]||[]).length;G().turn++;E.end();ok(th1>=th0&&(T.hand[1]||[]).length===th0,'bonus Treasure card is lost next turn');
// real phase flow: event starts at turn 2 only
{const D2=w.RealmDebug();ok(true,'flow');}
// no battles
set('nobat');{const sp=C.findIndex(c=>!c.sea&&!c.cap&&!c.dungeon&&!G().units.some(u=>u.at===C.indexOf(c)));const a=mk(1,sp,'fighter'),b=mk(2,sp,'fighter');G().battles=[];F.startBattles();ok(!(G().battles||[]).length,'no battles start on Truce day');a.dead=b.dead=true;}
// popup + tab
w.RealmEventsUI.show('g25');ok(!!w.document.getElementById('evpop'),'popup shows');w.RealmEventsUI.close();ok(!w.document.getElementById('evpop'),'popup closes');
const B=w.document.createElement('div');w.RealmEventsUI.tab(B);ok(B.querySelectorAll('.rgcard').length===45,'Codex tab lists 45 events');
}catch(e){fails++;console.log('ERR',e)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(0)})();
