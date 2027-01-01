// Request KB: abilities played with figures: every ability is noted once where it really works, notes of a fight ride with its stage, secrets stay with their owner, the list has a limit, the arrow and ring, emojis unchanged
const {JSDOM}=require('jsdom');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const errs=[],wait=ms=>new Promise(r=>setTimeout(r,ms));
async function start(enh){
const w=new JSDOM(require('./lib').html(process.argv[2],{enh}),{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:false,media:q,addEventListener(){},addListener(){},removeEventListener(){}});w.console.error=(...a)=>errs.push(String(a[0]))}}).window;await wait(150);
w.document.getElementById('m-local').click();
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=true;D0.NET.lobby.set.bigboss=true;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
return w}
(async()=>{try{
const w=await start(true),D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,A=w.RealmAbil,W=w.RealmWorldbound,R=w.RealmBosses,OP=w.RealmOathPactBosses,E=w.RealmElite,P=w.RealmPriest;
const L=w.RealmBigBoss.lair(),li=G().bs.lairs.indexOf(L),rnd=w.Math.random,roll=v=>{w.Math.random=v===null?rnd:()=>v};
if(L.cells.filter(n=>!C[n].sea&&!C[n].dungeon).length<5){const q=[L.mid],s={[L.mid]:1};for(let i=0;i<q.length&&q.length<6;i++)C[q[i]].nb.forEach(n=>{if(!s[n]&&!C[n].sea&&!C[n].dungeon){s[n]=1;q.push(n)}});L.cells=q}
const land=L.cells.filter(n=>!C[n].sea&&!C[n].dungeon&&n!==L.mid),N1=land[0];
const mk=(def,o,at,x)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:1,left:3},x);G().units.push(u);return u};
const q=()=>(G().fx&&G().fx.abq)||[];let mark=0;const cut=()=>{mark=(G().fx&&G().fx.abn)||0},news=a=>q().filter(e=>e.n>mark&&(!a||e.a===a));
const clear=()=>{G().units=G().units.filter(u=>u.def==='castle');G().traps=[];G().battles=[];if(G().fx){G().fx.iwall=[];G().fx.ign=[];G().fx.nb=[]}G().bs.sto={};G().bs.pd=[];G().bs.mim={}};
const boss=(dk,big)=>{clear();L.bi=R.pool.findIndex(b=>b.dk===dk);G().bs.bigbi=L.bi;L.big=big?1:0;L.chs=0;const b=R.pool[L.bi],u=mk(b.id,9,L.mid,{hp:60,mhp:60,left:0,bd:{n:3,d:10},lair:li});L.boss=u.id;cut();return u};
ok(D().RealmX===undefined&&!!A&&w.RealmEnhanced.on(),'the switch is on');

/* ---- bosses, at the start of a turn ---- */
const turn=(dk,big,id,t,put)=>{const u=boss(dk,big);G().turn=t||3;if(put)put(u);cut();W.newTurn();const l=news(id);ok(l.length===1&&l[0].at===L.mid&&l[0].d===u.def,dk+(big?' Worldbound':'')+': '+id+' is noted once ('+l.length+')');return l[0]};
turn('stone',0,'bulwark',3,u=>{u.sh=1;u.shm=9});turn('stone',1,'immovable',3,u=>{W.newTurn();u.shm=undefined;W.newTurn();u.shm=u.shm||10;W.newTurn();u.sh=1});
{const e=turn('nature',0,'overgrowth');ok(!e.to&&JSON.stringify(e).indexOf('trap')<0,'the note of a seed does not say where it lands: '+Object.keys(e))}
{const e=turn('nature',1,'wildgrowth');ok(!e.to,'nor for Wild growth')}
turn('illusion',0,'reflect');turn('stars',0,'weaving');turn('beast',0,'packcall');turn('spark',1,'inferno');turn('oath',0,'vow',3,()=>mk('foot',2,L.mid));turn('eclipse',0,'dusk',3,u=>{u.hp=10});
{boss('pact',1);mk('foot',2,L.mid);cut();OP.demands();ok(news('demand').length===1,'Demand is noted')}
{boss('arcana',0);mk('foot',2,N1,{hp:5});cut();w.RealmBossKw.starfall();const l=news('starfall');ok(l.length===1&&l[0].to.every(n=>L.cells.indexOf(n)>=0),'Starfall is noted with its spaces')}
{boss('stone',0);G().turn=3;cut();W.newTurn();const k=news('bulwark').length;ok(k===0,'nothing is noted when the shield does not grow')}

/* ---- bosses in a fight ---- */
const fight=(dk,big,o)=>{const u=boss(dk,big);G().turn=(o&&o.turn)||3;const b={at:L.mid,att:{},round:(o&&o.round)||0,log:[],mods:[],remote:{},assist:{},sides:[2,9],stg:[]};for(let i=0;i<((o&&o.n)||30);i++)mk((o&&o.def)||'fighter',2,L.mid,{hp:(o&&o.hp)||3});G().battles=[b];if(o&&o.put)o.put(u,b);(o&&o.late?OP.fight:W.fight0)(b);const s=[].concat(b.stg||[],b.anim&&b.anim.st||[],((b.anim&&b.anim.pre)||[]).reduce((x,y)=>x.concat(y.st||[]),[]));const ab=[];s.forEach(z=>(z.ab||[]).forEach(e=>{if(ab.indexOf(e)<0)ab.push(e)}));return{u,b,ab,has:id=>ab.filter(e=>e.a===id)}};
[['undead',0,'rot'],['fate',0,'unwritten'],['blood',0,'siphon'],['pact',0,'glamour'],['fate',1,'preordained'],['smoke',1,'phantom'],['beast',1,'savage'],['sleet',1,'madness',{hp:1}],['forge',0,'salvage',{hp:1}],['greed',0,'tribute',{hp:1}],['forge',1,'reforge',{hp:1}],['blood',1,'bloodfeast',{hp:1}],['chord',0,'crescendo',{put:u=>{u.cres=2}}],['eclipse',0,'dusk',{turn:4}],['eclipse',1,'longnight',{turn:4}]].forEach(([dk,big,id,o])=>{
 let r,l=[];for(let i=0;i<6&&!l.length;i++){r=fight(dk,big,o);l=r.has(id)}
 ok(l.length===1&&(l[0].o===9||id==='glamour'||id==='unwritten'),dk+(big?' Worldbound':'')+': '+id+' rides with the fight, once ('+(l.length||r.ab.map(e=>e.a))+')')});
{const r=fight('undead',0),c=JSON.parse(JSON.stringify(w.RealmDebug().snapshot(2)));const s=JSON.stringify(c.G.battles||[]);ok(s.indexOf('"rot"')>0,'the other players get the notes of a fight')}
{const r=fight('oath',1,{round:4,late:1,hp:9});const e=(G().oa.ev||[]).filter(x=>x.abb&&x.abb.a==='judgement');ok(e.length===1&&/judgement at/.test(e[0].lab||''),'Dawn’s judgement is a blow with a scene and its own title')}

/* ---- units ---- */
clear();L.big=0;const cap=G().units.find(u=>u.def==='castle'&&u.owner===1).at;
const gen=mk('general',1,cap,{hp:5});cut();E.turnStart();ok(news('general').length===1&&(G().fx.rcq||[]).filter(x=>x.ab===news('general')[0].n).length>=1,'General: one scene, its soldiers arrive with it');
clear();{const l=mk('lich',1,N1,{hp:5}),f=mk('fighter',1,L.mid);w.RealmLich.sweep();cut();f.dead=true;w.RealmLich.sweep();ok(news('lich').length===1,'Lich: the dead rise')}
clear();{const j=mk('juggernaut',1,N1,{hp:5,jm:'ram'});G().ph=w.RealmSim().PH.indexOf('Draw');cut();const e=w.RealmJug.doJMode(1,{uid:j.id});ok(!e&&news('jswitch').length===1&&news('jswitch')[0].v===0,'Juggernaut switches: '+e)}
clear();{const a=mk('archmage',1,N1,{hp:5});cut();const e=w.RealmArch().doSchool(1,a.id,'abj');ok(news('archmage').length===1&&news('archmage')[0].v===1,'Archmage picks a school '+e)}
/* Mend and Cleanse in a fight */
{clear();mk('priest',1,N1);const t=mk('foot',1,N1),e=mk('fighter',2,N1),b={at:N1,att:{1:1},round:0,log:[],mods:[],sides:[1,2],remote:{},assist:{},stg:[{h:[],r:[]}]};G().battles=[b];P.setCtx(b);roll(.99);P.hit?P.hit(b,e,t):W.hit({u:e,o:2},t,{kill:[],cap:[],dice:[]},1);roll(null);const l=(b.stg[0].ab||[]).filter(x=>x.a==='mend');ok(l.length===1&&!t.dead,'Mend is noted when it saves');P.setCtx(null)}
/* Infiltrator: only for its side */
{clear();const f=C.findIndex((c,n)=>!c.sea&&!c.dungeon&&!c.cap&&c.nb.filter(x=>!C[x].sea&&!C[x].dungeon&&!C[x].cap).length>1),z=C[f].nb.find(x=>!C[x].sea&&!C[x].dungeon&&!C[x].cap);mk('infiltrator',1,f,{hp:5});mk('storm',2,f,{hp:3});const b={at:f,att:{1:1},round:1,log:[],remote:{},assist:{},sides:[1,2],stg:[]};G().battles=[b];cut();const e=w.RealmInfiltrator.slip(b,1,z);ok(e===''&&news('infiltrator').length===1,'Slip away is noted '+e);
const has=k=>((D().snapshot(k).G.fx||{}).abq||[]).some(x=>x.a==='infiltrator');ok(has(1)&&!has(2)&&!has(3),'only the owner gets it')}
/* a Rogue that hides: seen by its own side */
{clear();const f=C.findIndex(c=>!c.sea&&!c.dungeon&&!c.cap&&!G().units.some(u=>u.at===C.indexOf(c)||c.nb.includes(u.at))),r=mk('rogue',1,f),e=mk('foot',2,f),S=w.RealmSim();const see=k=>{S.acting(k);A.st2.mem=null;e.at=f;A.watch();e.at=cap;const l=A.watch().filter(x=>x.a==='stealth');return l.length+(l[0]?'v'+l[0].v:'')},back=k=>{S.acting(k);A.st2.mem=null;e.at=cap;A.watch();e.at=f;const l=A.watch().filter(x=>x.a==='stealth');return l.length+(l[0]?'v'+l[0].v:'')};
ok(see(1)==='1v0','its owner sees it sink into its shadow '+see(1));ok(see(2)==='0'&&see(3)==='0','nobody else does');ok(back(1)==='1v1','found: seen by all who see it '+back(1));S.acting(1)}
/* the list, dry walks */
{clear();for(let i=0;i<90;i++)A.note('general',{at:cap,o:1,d:'general'});ok(q().length===40&&q()[39].n===G().fx.abn,'40 notes at most: '+q().length)}
{const mz=JSON.stringify(q()).length;ok(mz<4500,'a full list is small ('+mz+' letters)')}
/* every scene has what the player needs */
{const K=w.RealmFigures.kit(),bad=[];Object.keys(K.ABIL).forEach(id=>{const a=K.ABIL[id];if(!(a.T>0)||!a.cast||!a.at)bad.push(id);for(const t of [0,a.T/2,a.T])if(a.at(t,0).length<a.cast.length)bad.push(id+'@'+t)});ok(!bad.length,Object.keys(K.ABIL).length+' scenes are whole '+bad.slice(0,5))}
/* arrow and ring */
{clear();mk('foot',1,cap);D().api.render();const S=w.RealmSim();const t=w.document.querySelector('[data-tok="'+cap+'|1|foot"]');ok(!!t&&t.classList.contains('figtok'),'a figure')}
ok(!errs.filter(e=>!/Not impl|getContext/.test(e)).length,'no errors '+errs.filter(e=>!/Not impl|getContext/.test(e)).slice(0,2));
}catch(e){fails++;console.log('ERR',e.message,(e.stack||'').split('\n').slice(0,5).join('|'))}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
