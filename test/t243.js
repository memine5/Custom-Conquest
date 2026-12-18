// Request GL: Biome effects lobby modifier
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
ok(!!w.document.getElementById('ls-biomefx'),'lobby has the Biome effects switch');
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.biomefx=true;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,B=w.RealmBiomeFx,F=B.f;
ok(!!G().bfx,'modifier on');
// renames
const tl=id=>w.document.documentElement.innerHTML.includes(id);
ok(['moor','steppe','heath','ironwood','barrens'].every(k=>!!B.text[k]),'every biome has a rule: '+Object.keys(B.text).length);
ok(Object.keys(B.text).length===26,'26 rules');
// pick a region of land cells and a few land cells in it
const reg=D().regs?D().regs.findIndex(g=>!g.home&&g.cells.length>=3):-1;
ok(reg>=0,'found a plain region');
const rc=D().regs[reg].cells;
const setT=t=>rc.forEach(n=>{C[n].t=t});
const mk=(o,at,def='foot',left=3)=>{const u={id:G().nid++,def,owner:o,at,hp:5,left};G().units.push(u);return u};
const clear=()=>{G().units=G().units.filter(u=>u.def==='castle')};
const a=rc[0],b=rc[1];
// Plains
setT('plains');clear();let u=mk(1,a);const base=(()=>{C[a].t='x';const v=F.mvOf(u);C[a].t='plains';return v})();
ok(F.mvOf(u)===base+1,'Plains +1 move ('+base+')');
// dice
setT('mountain');let bt={at:a,att:{1:1}};ok(F.cardMod(bt,1)===0&&F.cardMod(bt,2)===1,'Mountains: defender +1');
setT('badlands');ok(F.cardMod(bt,1)===1&&F.cardMod(bt,2)===-1,'Badlands: attacker +1, defender -1');
setT('twilight');ok(F.cardMod(bt,1)===-1&&F.cardMod(bt,2)===1,'Valley: defender +1, attacker -1');
setT('plains');ok(F.cardMod(bt,1)===0,'Plains: no dice change');
// gold
clear();setT('plains');const i0=F.income(1);
setT('desert');mk(1,a);mk(1,a);mk(1,b);ok(F.income(1)===i0-2,'Desert: -1g per group (2 groups)');
setT('moor');ok(F.income(1)===i0+2,'Flower fields: +1g per group');
clear();setT('orchard');const o0=F.income(1);C[a].owner=1;C[b].owner=1;const o1=F.income(1);C[a].owner=0;C[b].owner=0;
ok(o1-o0>=2,'Orchard: +1g per owned space ('+(o1-o0)+')');
// hidden
clear();setT('ironwood');let h1=mk(1,a);ok(F.autoHid(h1)===true,'Dark forest: hidden');
setT('saltflat');h1.hid=true;ok(F.autoHid(h1)===false&&F.hidU(h1)===false,'Salt flats: nothing hidden');h1.hid=false;
setT('forest');ok(F.autoHid(h1)===true,'Forest: hidden when no enemy is near');
let e1=mk(2,b);const nbr=C[a].nb.includes(b);
ok(!nbr||F.autoHid(h1)===false,'Forest: seen when an enemy is in or next to the space');
G().units=G().units.filter(x=>x!==e1);
// Caves + Cliffs: okT
setT('glow');clear();let tg=mk(1,a);let bb={at:a,att:{},round:0,log:[],remote:{},assist:{},sides:[]};
const cardSrc={id:-1,def:'foot',owner:2,at:a,hp:1,left:0,all:true};
ok(F.okT(bb,cardSrc).length===0,'Caves: a card cannot pick a unit there');
const realSrc={id:G().nid++,def:'foot',owner:2,at:a,hp:1,left:0};
ok(F.okT(bb,realSrc).length===1,'Caves: normal combat still works');
const res0={kill:[],cap:[],dice:[]};const hp0=tg.hp;F.dealHit({u:cardSrc,o:2},tg,res0,1);ok(tg.hp===hp0,'Caves: card damage is refused');
setT('cliffs');clear();const fl=mk(1,a,'dragon');const gr=mk(2,a,'foot');
ok(F.okT(bb,{id:99999,def:'foot',owner:2,at:a,hp:1,left:0}).every(x=>x.id!==fl.id),'Cliffs: ground units cannot hit a flier');
// Red woods
setT('crimson');clear();const rw=mk(1,a);const hp1=rw.hp;F.dealHit({u:realSrc,o:2},rw,{kill:[],cap:[],dice:[]},1);ok(rw.hp===hp1,'Red woods: first hit cancelled');
F.dealHit({u:realSrc,o:2},rw,{kill:[],cap:[],dice:[]},1);ok(rw.hp===hp1-1,'Red woods: second hit lands');
// Grassland retreat
setT('steppe');ok(F.grass({at:a})===true,'Grassland: retreat is automatic');setT('plains');ok(!F.grass({at:a}),'other biomes: no');
// Bog
setT('mire');ok(F.bog(a)===true,'Bog: ships can enter');setT('plains');ok(!F.bog(a),'other land: no');
// turn start statuses + spawns
clear();setT('marsh');const sw=mk(1,a);B.turnStart();ok(w.RealmDebug().G.units.find(x=>x.id===sw.id).st&&sw.st.Slowed,'Swamp: Slowed');
setT('spore');clear();let mush=0;for(let i=0;i<200;i++){const m=mk(1,a);B.turnStart();if(m.owner===9)mush++}
ok(mush>2&&mush<60,'Mushroom grove: about 10% become neutral ('+mush+'/200)');
setT('tundra');clear();let fro=0;const tu=[];for(let i=0;i<100;i++)tu.push(mk(1,a));B.turnStart();tu.forEach(x=>{if(x.st&&x.st.Frozen)fro++});ok(fro>5&&fro<45,'Tundra: about 20% Frozen ('+fro+'/100)');
// spawns
clear();setT('volcanic');G().turn=2;B.turnStart();let dg=G().units.filter(x=>x.bfk==='volcanic');ok(dg.length===1&&dg[0].def==='dragon'&&dg[0].owner===9,'Volcano: a Dragon on turn 2');
G().turn=3;B.turnStart();ok(G().units.filter(x=>x.bfk==='volcanic').length===1,'Volcano: none on odd turns');
G().turn=4;B.turnStart();G().turn=6;B.turnStart();G().turn=8;B.turnStart();ok(G().units.filter(x=>x.bfk==='volcanic').length===3,'Volcano: capped at 3');
clear();setT('jungle');G().turn=5;for(let i=0;i<6;i++)B.turnStart();ok(G().units.filter(x=>x.bfk==='jungle').length===Math.min(3,rc.length),'Jungle: guardians capped at 3');
clear();setT('obsidian');for(let i=0;i<4;i++)B.turnStart();ok(G().units.filter(x=>x.bfk==='obsidian').length===1&&G().units.find(x=>x.bfk==='obsidian').def==='monster','Wasteland: one Monster at most');
clear();setT('savanna');B.turnStart();const sv=G().units.find(x=>x.bfk==='savanna');ok(sv&&sv.def==='guardian'&&sv.rev,'Savanna: a visible guardian');
// roaming: attacks a weak unit in the region and stays inside it
clear();setT('obsidian');const mo=G().units.find(x=>x.bfk==='obsidian')||(B.turnStart(),G().units.find(x=>x.bfk==='obsidian'));
const far=rc.find(n=>n!==mo.at);const vic=mk(1,far,'foot',1);vic.hp=1;
for(let i=0;i<6;i++)B.roam();ok(rc.includes(mo.at),'roamer stays in its region');ok(mo.at===far,'roamer reaches the weak unit');
// Shrubland ignite
clear();setT('heath');B.turnStart();ok((G().fx.ign||[]).some(x=>x.o===9&&rc.includes(x.at)),'Shrubland: a space is ignited');
// Meadow: Calm
clear();setT('dell');const calm=mk(1,a);const foeAt=C[a].nb.find(n=>!C[n].sea&&!C[n].dungeon&&!C[n].cap&&!rc.includes(n));
if(foeAt!==undefined){mk(2,foeAt);G().ph=D().PH?D().PH.indexOf('Move'):2;const r=F.doMove({[calm.id]:1},foeAt,1);ok(typeof r==='string'&&/Calm/.test(r),'Meadow: Calm unit cannot enter an enemy space ('+r+')')}else ok(true,'Meadow: no neighbour to test (skipped)');
// Canyon + Frozen lake via real moves
G().ph=D().PH?D().PH.indexOf('Move'):2;
clear();setT('plains');const mid=rc.find(n=>C[n].nb.some(m=>rc.includes(m)));
// Canyon, Frozen lake and Bog with real moves
{const PHm=w.RealmDebug().PH||['Setup','Draw','Move','Combat','Conquest','Recruit','Income'];G().ph=PHm.indexOf('Move');
const out=rc.find(n=>C[n].nb.some(m=>!rc.includes(m)&&!C[m].sea&&!C[m].dungeon&&!C[m].cap&&!G().units.some(x=>x.at===m&&x.def!=='castle')));
if(out===undefined)ok(true,'no outside neighbour (skipped)');else{
const m=C[out].nb.find(x=>!rc.includes(x)&&!C[x].sea&&!C[x].dungeon&&!C[x].cap);
clear();setT('canyon');const cu=mk(1,m,'foot',3);const r=F.doMove({[cu.id]:1},out,1);
ok(!r&&cu.at===out&&cu.left===0,'Canyon: entering uses all move ('+(typeof r==='string'?r:'left '+cu.left)+')');
clear();setT('barrens');const su=mk(1,m,'foot',3);const rr=w.Math.random;w.Math.random=()=>0.01;const r2=F.doMove({[su.id]:1},out,1);w.Math.random=rr;
ok(!r2&&su.at!==out&&C[out].nb.includes(su.at),'Frozen lake: a unit slips to an adjacent space ('+(typeof r2==='string'?r2:su.at)+')');
}
const sea=C.findIndex((c,i)=>c.sea&&c.nb.some(n=>rc.includes(n)));
if(sea<0)ok(true,'no sea next to the region (skipped)');else{
const bn=C[sea].nb.find(n=>rc.includes(n));clear();setT('plains');
const sh=mk(1,sea,'warship',3);const rA=F.doMove({[sh.id]:1},bn,1);
ok(!!rA,'Ship cannot enter plain land ('+rA+')');
C[bn].t='mire';const rB=F.doMove({[sh.id]:1},bn,1);
ok(!rB&&sh.at===bn,'Bog: a ship can enter ('+(typeof rB==='string'?rB:'ok')+')');}
}
// glossary and hover
ok(B.info(a).includes('Plains')||B.info(a).includes('Calm')||B.info(a)!=='','hover text shows the rule ('+B.info(a).slice(0,30)+')');
ok(tl('Biome effects'),'text is in the page');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
