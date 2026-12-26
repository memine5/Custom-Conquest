// Request IK: Map events lobby modifier
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const errs=[];const vc=new (require('jsdom').VirtualConsole)();vc.on('error',e=>errs.push(String(e&&e.stack||e)));vc.on('jsdomError',e=>{const m=String(e&&e.message||e);if(!/getContext|Not implemented/.test(m))errs.push(m)});
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,virtualConsole:vc}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
ok(!!w.document.getElementById('ls-events'),'lobby has the Map events switch');
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.events=true;D0.NET.lobby.set.bigboss=false;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}w.RealmDebug().G.dd=null;/* Dungeon depths off */
const D=()=>w.RealmDebug(),G=()=>D().G,E=w.RealmMapEvents,F=E.f,C=()=>D().cells;
const M=()=>G().mev;
ok(M()&&M().cur.id==='calm'&&M().cur.from===1&&M().cur.to===4,'the game opens with The Calm Before, turns 1-4');
ok(M().q.length===2&&!M().q.includes('calm'),'the next two events are known');
ok(E.list.length===17,'17 events');
ok(/Calm Before/.test(w.document.getElementById('evtag').textContent),'top line names the event');
ok(!!w.document.getElementById('evpop'),'popup shows at the start');
// timing
const turnTo=t=>{G().turn=t;E.turn()};
const first=M().q[0];
turnTo(2);turnTo(3);ok(M().cur.id==='calm'&&!M().nx,'nothing marked before turn 4');
turnTo(4);ok(M().nx&&M().nx.id===first&&M().nx.from===5&&M().nx.to===9,'first event marked on turn 4 for turns 5-9');
turnTo(5);ok(M().cur.id===first&&!M().nx&&M().q.length===2,'it starts on turn 5');
for(let t=6;t<=9;t++)turnTo(t);
ok(M().nx&&M().nx.from===10,'the next is marked on turn 9');
// no repeats until all 16
const seen=[first];for(let t=10;t<=5*17;t++){turnTo(t);if(t%5===0)seen.push(M().cur.id)}
const allowed=E.list.map(e=>e[0]).filter(id=>id!=='calm'&&E.allowed(id));
ok(new Set(seen.slice(0,allowed.length)).size===allowed.length&&!seen.includes('calm'),'all '+allowed.length+' events happen once before any repeats, calm only once');
ok(!errs.length,'no errors while cycling: '+errs.slice(0,3).join(' | '));

// each event: mark, start, effect, end
const clear=()=>{const g=G();g.units=g.units.filter(u=>u.dice&&C()[u.at].dungeon&&!u.mvh);g.battles=[];g.fx.wsea=[];g.fx.ign=[];g.dCD={};};
const mk=(o,at,d,extra)=>{const u=Object.assign({id:G().nid++,def:d||'foot',owner:o,at,hp:1,left:1},extra||{});G().units.push(u);return u};
let base=201;
function run(id,pre){
  clear();base+=20;G().turn=base;
  M().cur={id:'calm',from:base,to:base+3};M().nx=null;M().d={};M().q=[id,'calm'];M().blood=[];
  G().turn=base+3;E.turn();const nx=M().nx;
  if(pre)pre(nx);
  G().turn=base+4;E.turn();return M().cur;
}
const end=c=>{G().turn=c.to+1;M().nx={id:'calm',from:c.to+1,to:c.to+5};E.turn()};
const land=()=>C().map((c,n)=>n).filter(n=>!C()[n].sea&&!C()[n].dungeon&&!C()[n].cap);
const sea=()=>C().map((c,n)=>n).filter(n=>C()[n].sea);
const cap=k=>C().findIndex(c=>c.cap===k);
const connected=(set)=>E.capsOk(set,null);

// frost
let c=run('frost');
ok(c.cells.length>0&&c.cells.length<=10&&c.cells.every(n=>C()[n].sea),'frost marks up to 10 coastal sea spaces ('+c.cells.length+')');
let ship=mk(1,c.cells[0],'warship'),walker=mk(1,c.cells[1],'foot');
ok(F.mvOf(ship)===0,'ships on the ice cannot move');
ok(G().fx.wsea.some(e=>e.kind==='mevice'),'the ice can be walked on');
end(c);
ok(!C()[walker.at].sea&&C()[ship.at].sea,'thaw: land units move to shore, ships stay');

// tide
let w1,w2;
c=run('tide',nx=>{w1=mk(1,nx.cells[0],'foot');});
ok(c.cells.length>0&&c.cells.every(n=>C()[n].sea),'marked coast is flooded ('+c.cells.length+')');
ok(c.cells.every(n=>!C()[n].cap&&C()[n].nb.every(m=>!C()[m].cap)),'never on or next to a capital');
ok(!C()[w1.at].sea,'land units moved away first');
w2=mk(1,c.cells[0],'warship');
let snap=D().snapshot(2);
ok(snap.G.mev.d.flood.length===c.cells.length,'guests get the flooded list');
end(c);
ok(c.cells.every(n=>!C()[n].sea),'the land comes back');
ok(C()[w2.at].sea,'ships move out to sea');
// capitals stay connected on many maps of marks
let cut=0;for(let i=0;i<40;i++){const m=E.mark.tide().cells,set={};m.forEach(n=>set[n]=1);if(!connected(set))cut++;const ws=E.mark.sunder().walls;if(!E.capsOk(null,ws))cut++}
ok(!cut,'the Tide and the Sundering never cut a capital off (80 tries)');

// cinder
c=run('cinder');
console.log('  map',D().GEO&&D().GEO.type,'cinder',c.cells.length,'land',C().filter(x=>!x.sea&&!x.dungeon).length);const room=()=>{const seen={};let best=0;land().forEach(n=>{if(seen[n])return;const q=[n];seen[n]=1;for(let i=0;i<q.length;i++)C()[q[i]].nb.forEach(m=>{if(!seen[m]&&!C()[m].sea&&!C()[m].dungeon&&!C()[m].cap){seen[m]=1;q.push(m)}});best=Math.max(best,q.length)});return Math.min(10,best)};
const R=room();ok(c.cells.length===R&&c.cells.every(n=>!C()[n].sea),'10 burning spaces, or as many as fit ('+c.cells.length+')');
ok(G().fx.ign.filter(x=>x.o===9).length===c.cells.length,'they are ignited');
const inc0=F.income(1);mk(1,c.cells[0],'foot');ok(F.income(1)===inc0+2,'+2g per burning space you have units on');
end(c);
// growth
c=run('growth');
ok(c.cells.length===room(),'10 vine spaces');
const hidden=mk(2,c.cells[0],'foot');
ok(F.hid(hidden),'units in the vines are hidden');
ok(!D().snapshot(1).G.units.some(u=>u.id===hidden.id),'and left out of a guest’s copy');
end(c);if(F.hid(hidden))console.log('  hid',G().fogOn,G().hideUnits,JSON.stringify(G().cardset),JSON.stringify(G().fx.smoke||0),M().cur.id,JSON.stringify(hidden),D().GEO&&0);ok(!F.hid(hidden),'seen again afterwards');
// sunder
c=run('sunder');
ok(c.walls.length>3,'long walls ('+c.walls.length+' borders)');
const [a,b]=c.walls[0];ok(E.wall(a,b)&&E.wall(b,a),'the border is walled');
{const u=mk(1,a,'foot',{left:1});G().ph=2;const r=w.RealmSim?null:null;const res=D().perform?null:null;
 const sim=w.RealmSim&&w.RealmSim([u.id],1);if(sim&&sim.dist)ok(sim.dist[b]!==1,'a land unit cannot step across the wall')}
end(c);ok(!E.wall(a,b),'walls fall when it ends');
// storm
c=run('storm');
ok(M().d.at===c.at,'storm appears mid-map');
const at0=M().d.at;G().turn=c.from+1;E.turn();
ok(M().d.path.length===4&&M().d.path[0]===at0,'it moves 3 spaces a turn');
end(c);
// star
let victim,near;
c=run('star',nx=>{victim=mk(1,nx.at,'dragon');near=C()[nx.at].nb[0];});
ok(victim.dead||victim.hp<12||!G().units.includes(victim),'the star hits its space');
G().units=G().units.filter(u=>u.at!==c.at);mk(1,c.at,'foot');G().art[1]=0;G().elites=true;
let cards=G().tr.hand[1].length;end(c);
ok(G().art[1]===1&&G().tr.hand[1].length===cards+1,'holder gains 1 artifact and 1 Treasure card');
// hoard
c=run('hoard');ok(C()[c.at].sea,'hoard lies on a sea space');
mk(2,c.at,'warship');G().art[2]=0;cards=G().tr.hand[2].length;end(c);
ok(G().art[2]===1&&G().tr.hand[2].length===cards+1,'hoard pays its holder');
c=run('hoard');mk(1,c.at,'warship');mk(2,c.at,'warship');cards=G().tr.hand[1].length;end(c);
ok(G().tr.hand[1].length===cards,'a shared space pays nobody');
// winds
c=run('winds');G().milestone=false;
ok(w.RealmMS.edges().length+w.RealmMS.slip().length>0,'wind tunnels are open');
end(c);ok(!w.RealmMS.edges().length,'and close again');
// blood
c=run('blood');
const dead=mk(1,land()[3],'foot');E.dead(dead);G().units=G().units.filter(u=>u!==dead);
G().turn=c.from+1;E.turn();
ok(G().units.some(u=>u.mvb&&u.owner===9&&u.def==='foot'&&u.at===dead.at),'the dead rise as neutral units a turn later');
end(c);
// fog
G().fogOn=false;G().hideUnits=false;c=run('fog');ok(G().fogOn&&G().hideUnits,'fog and line of sight on');end(c);ok(!G().fogOn&&!G().hideUnits,'and off again');
G().fogOn=true;c=run('fog');ok(M().d.dim===true,'already foggy: see 1 space less');end(c);ok(G().fogOn,'fog stays as it was');G().fogOn=false;
// gates
c=run('gates');const np=C().filter(x=>x.cap).length;ok(c.gates.length===np&&F.worms(1).length>=np&&F.worms(2).length>=np,'a portal pair per player, usable by anyone');end(c);ok(!F.worms(1).length,'portals close');
// goblin
c=run('goblin');let gob=G().units.find(u=>u.def==='goblin');
ok(gob&&gob.owner===9&&gob.hp===3,'goblin appears');
const nb=C()[gob.at].nb.find(n=>!C()[n].sea);mk(1,nb,'foot');const g0=gob.at;E.movePhase();
{const seen={[g0]:1},q=[g0];for(let i=0;i<q.length&&q.length<6;i++)C()[q[i]].nb.forEach(n=>{if(!seen[n]&&n!==nb&&!C()[n].sea&&!C()[n].dungeon&&!C()[n].cap){seen[n]=1;q.push(n)}});ok(gob.at!==g0||q.length<6,'it runs from units (unless cornered)')}
let gold=G().gold[1];cards=G().tr.hand[1].length;G().tr.hand[1]=[];
F.hit({u:{id:-1,def:'foot',owner:1,at:gob.at},r:6,v:6,hit:true,o:1},gob,{kill:[],cap:[]},1);F.hit({u:{id:-1,def:'foot',owner:1,at:gob.at},r:6,v:6,hit:true,o:1},gob,{kill:[],cap:[]},1);F.hit({u:{id:-1,def:'foot',owner:1,at:gob.at},r:6,v:6,hit:true,o:1},gob,{kill:[],cap:[]},1);
ok(G().gold[1]===gold+20&&G().tr.hand[1].length===3,'catching it pays 20g and 3 Treasure cards (gold +'+(G().gold[1]-gold)+', cards '+G().tr.hand[1].length+')');
end(c);
c=run('goblin');end(c);ok(!G().units.some(u=>u.def==='goblin'&&!u.dead),'it leaves when the event ends');
// boss
c=run('boss');const boss=G().units.find(u=>u.mvk==='boss');ok(boss&&boss.owner===9&&boss.bd,'a boss appears');end(c);ok(G().units.includes(boss),'and stays');G().units=G().units.filter(u=>u!==boss);
// sky
c=run('sky');ok(M().d.mark>=0,'the next strike is marked');const tgt=mk(1,land()[5],'foot');M().d.mark=tgt.at;G().turn=c.from+1;E.turn();
ok(tgt.dead||!G().units.includes(tgt),'the meteor shower hits the marked space');ok(M().d.mark>=0,'and the next is marked');end(c);
// vaults
const dgs=C().map((x,n)=>n).filter(n=>C()[n].dungeon);
ok(dgs.length>0,'map has dungeons');
G().units=G().units.filter(u=>!(u.dice&&u.owner===9));dgs.forEach(n=>mk(9,n,'guardian',{hp:1,dice:[6],full:[6]}));
c=run('vaults');
const out=G().units.filter(u=>u.mvh!==undefined);
ok(out.length>0&&out.every(u=>!C()[u.at].dungeon&&C()[u.mvh].dungeon),'guardians walk out');
E.movePhase();ok(G().units.filter(u=>u.mvh!==undefined).every(u=>C()[u.mvh].nb.includes(u.at)||C()[u.mvh].nb.some(m=>C()[m].nb.includes(u.at))),'they stay within 2 spaces');
const home=out[0].mvh;G().units=G().units.filter(u=>u!==out[0]);G().turn=c.from+1;E.turn();
ok(G().units.filter(u=>u.mvh===home).length>=2,'a defeated guardian is replaced by 2');
const g1=G().gold[1];mk(1,home,'foot');G().dtreas=false;F.dungeons();
ok(G().gold[1]>g1,'an empty dungeon pays without a fight');
ok(!G().units.some(u=>u.at===home&&u.owner===9),'no new guardians wait inside');
ok(G().dCD[home]>=c.to,'it stays shut until the event ends');
end(c);
ok(G().units.some(u=>u.at===home&&u.owner===9)&&!G().units.some(u=>u.mvh!==undefined),'guardians are back when it ends');
// through the real phase flow: events change over, nothing drowns at a thaw or a returning tide
{for(const id of ['frost','tide']){const c2=run(id);const u=id==='frost'?mk(1,c2.cells[0],'foot'):mk(1,c2.cells[0],'warship');
let n=0;M().q=['calm','calm'];while(G().turn<=c2.to&&n++<200){E.next();G().pend=null;if(G().battles)G().battles=[]}
ok(G().turn>c2.to,id+': the game reaches the turn after it (turn '+G().turn+' of '+c2.to+', phase '+G().ph+')');ok(G().units.includes(u)&&!u.dead&&(id==='frost'?!C()[u.at].sea:C()[u.at].sea),id+': the unit is moved, not lost')}}
// pictures and sounds
const UI=w.RealmMapEventsUI;
ok(E.list.every(e=>typeof UI.FX[e[0]]==='function'&&typeof UI.SND[e[0]]==='function'),'every event has a picture and a sound');
const before=errs.length;
const g2={...{}};E.list.concat([['storm#s'],['goblin#s'],['sky#s']]).forEach(e=>{UI.play({id:e[0].split('#')[0],kind:e[0].includes('#')?'strike':'start',cells:[land()[0]],at:land()[0],walls:[[a,b]]});Object.keys(UI.SND).length});
ok(errs.length===before,'all pictures play without errors: '+errs.slice(before,before+2).join(' | '));
w.document.getElementById('cxbtn')&&w.document.getElementById('cxbtn').click();const tb=w.document.querySelector('[data-cx="events"]');if(tb){tb.click();ok(w.document.querySelectorAll('.rgtab .rgcard').length===17,'Events tab lists all 17')}
ok(!errs.length,'no errors at all: '+errs.slice(0,4).join(' | '));
}catch(e){console.log('FAIL crash',e.stack);fails++}
console.log(fails?fails+' FAILURES':'ALL PASS');process.exit(fails?1:0)})();
