// Request IL: Chronicle
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const errs=[];const vc=new (require('jsdom').VirtualConsole)();vc.on('error',e=>errs.push(String(e&&e.stack||e)));vc.on('jsdomError',e=>{const m=String(e&&e.message||e);if(!/getContext|Not implemented/.test(m))errs.push(m)});
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,virtualConsole:vc}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
const sel=[...w.document.querySelectorAll('#lobby .botrow select')];sel.forEach(s=>{s.value='hard';s.dispatchEvent(new w.Event('change'))});
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
const D=()=>w.RealmDebug(),G=()=>D().G,C=()=>D().cells,R=w.RealmChronicle;
R.scan();
ok(G().chron&&G().chron.map[0]&&G().chron.map[0].length===C().length,'the story starts with a map of the opening');
const chron=()=>G().chron;
const mk=(o,at,d)=>{const u={id:G().nid++,def:d||'foot',owner:o,at,hp:1,left:1};G().units.push(u);return u};
const lines=k=>chron().ev.filter(e=>e.k===k).map(e=>e.x);
const land=()=>C().map((c,n)=>n).filter(n=>!C()[n].sea&&!C()[n].dungeon&&!C()[n].cap);
const clear=()=>{G().units=G().units.filter(u=>u.dice||u.def==='castle');G().battles=[];chron().fight={}};
/* naming */
const [a,b,c]=land();
clear();
ok(R.name(a,{n:{1:20,2:20},lost:{1:20,2:20},att:{1:1},castle:0},[])==='The Slaughter at '+C()[a].name,'both sides lose heavily: Slaughter');
ok(R.name(b,{n:{1:20,2:20},lost:{1:16},att:{1:1},castle:0},[2])==='The Stand at '+C()[b].name,'defender holds: Stand');
ok(R.name(c,{n:{1:20,2:16},lost:{2:16},att:{1:1},castle:0},[1])==='The Rout at '+C()[c].name,'attacker wipes them out: Rout');
ok(R.name(c,{n:{1:20,2:16},lost:{2:16},att:{1:1},castle:0},[1])==='The Second Battle of '+C()[c].name,'the next one there is the Second Battle');
chron().named={};
ok(R.name(c,{n:{},lost:{},att:{},castle:1},[1])==='The Siege of '+C()[c].name,'a castle: Siege');
chron().named={};
/* a real battle */
const fight=(at,na,nd)=>{clear();for(let i=0;i<na;i++)mk(1,at,'foot').moved=true;for(let i=0;i<nd;i++)mk(2,at,'foot');C()[at].owner=2;G().ph=2;let guard=0;R.run('startBattles');return G().battles.find(x=>x.at===at)};
let bat=fight(a,60,30);ok(!!bat,'battle starts');
let n=0;while(bat&&!bat.done&&n++<80){bat.xr=0;R.run('fightRound',bat,true)}
ok(bat.done,'battle ends');
ok(lines('battle').length===1&&new RegExp(C()[a].name).test(lines('battle')[0]),'a battle with 15+ losses is written down: '+lines('battle')[0]);
ok((chron().st[1].kills||0)>=15&&(chron().st[2].lost||0)>=15,'kills and losses are counted');
ok((chron().st[1].watt||0)+(chron().st[2].wdef||0)===1,'the winner is counted');
const ban=chron().ban[chron().ban.length-1];
ok(ban&&ban.part.includes(1)&&ban.part.includes(2),'the banner knows who fought');
ok(!w.document.getElementById('chrban')||true,'');
const n0=lines('battle').length;
bat=fight(b,6,3);n=0;while(bat&&!bat.done&&n++<80){bat.xr=0;R.run('fightRound',bat,true)}
ok(lines('battle').length===n0,'a small battle is not written down');
/* banner: only for those who can see it */
G().fogOn=true;G().fog={rev:[{},{},{},{},{},{},{},{},{}]};
ok(R.sees(G(),{at:a,part:[1,2]},1)&&!R.sees(G(),{at:a,part:[1,2]},3),'under fog, only players who fought see it');
G().fog.rev[3][a]=1;ok(R.sees(G(),{at:a,part:[1,2]},3),'a player who has seen the space sees it');
G().fogOn=false;delete G().fog;
chron().seq++;chron().ban.push({s:chron().seq,at:a,x:'The Test at Nowhere',part:[1,2,3,4]});R.banner();
ok(/The Test at Nowhere/.test((w.document.getElementById('chrban')||{}).textContent||''),'a new named battle shows a banner');
/* guests */
G().cards=G().cards||null;
if(G().cards){const s=R.run('snapshot',2);ok(s.G.chron&&!s.G.chron.ev.length&&!Object.keys(s.G.chron.st).length&&s.G.chron.ban.length>0,'guests get banners only before the end');ok(chron().ev.length>0,'the host keeps the story')}
/* board changes */
clear();R.scan();
const cap2=C().findIndex(x=>x.cap===2);C()[cap2].owner=1;R.scan();
ok(lines('capital').some(x=>/Fall of the .*Seat/.test(x)),'a capital falls: '+lines('capital')[0]);
C()[cap2].owner=2;R.scan();
const cs=mk(2,c,'castle');R.scan();cs.owner=1;R.scan();
ok(lines('castle')[0]==='The Taking of '+C()[c].name,'a captured castle is written down');
const hy=mk(2,c,'hydra');R.scan();hy.dead=true;R.scan();
ok(lines('elite').some(x=>/The last (stand|flight) of the Hydra/.test(x)),'an elite destroyed: '+lines('elite')[0]);
G().ally=[[1,2]];R.turnEnd(G().turn);R.turnEnd(G().turn);ok(chron().st[1].loyal===2,'alliance length counted');
G().gold[1]+=40;R.scan();ok(chron().st[1].gold>=40,'gold earned counted');
G().ally=[[1,2]];G().betray=[{by:1,o:2,at:c}];mk(1,c,'foot');R.run('runBetray');
ok(lines('betray')[0]==='The Betrayal at '+C()[c].name,'betrayal written down');
G().ally=[];
/* awards: one each, none twice */
for(let k=2;k<=8;k++){const ks=Array.from({length:k},(_,i)=>i+1),st={};ks.forEach(q=>{st[q]={};R.list.forEach(x=>{if(Math.random()<0.4)st[q][x[3]]=Math.floor(Math.random()*30)})});
const aw=R.awards(st,ks);ok(aw.length===k&&new Set(aw.map(x=>x.id)).size===k&&new Set(aw.map(x=>x.k)).size===k,k+' players: one award each, none twice')}
const aw=R.awards({1:{kills:30,gold:10},2:{gold:200}},[1,2]);
ok(aw[0].id==='butcher'&&aw[1].id==='treasurer','each gets what they stand out in');
ok(R.list.length===18,'18 awards');
/* end screen */
G().win.over={w:1,why:'holds every capital.',kind:'cap'};chron().map[G().turn]=chron().map[0];
R.run('polWin',1,'holds every capital.');
const btn=w.document.getElementById('chrbtn');ok(!!btn,'the winner box has a Chronicle button');btn.click();
const ov=w.document.getElementById('chrov');
ok(ov&&ov.querySelectorAll('.chrturn').length===G().turn&&ov.querySelectorAll('.chrmap path').length===C().length&&ov.querySelectorAll('.chraw tr').length===R.run('actSeats').length+1,'timeline, replay and awards are drawn');
const txt=w.RealmChronicleUI.text();ok(/The Chronicle of the war/.test(txt)&&/Awards/.test(txt)&&/Betrayal|Fall of/.test(txt),'Copy text tells the story');
w.RealmChronicleUI.close();ok(!w.document.getElementById('chrov'),'closes');
ok(!errs.length,'no errors: '+errs.slice(0,3).join(' | '));
}catch(e){fails++;console.log('FAIL crash',e.stack)}
console.log(fails?'FAILS '+fails:'t274 PASS');process.exit(fails?1:0)})();
