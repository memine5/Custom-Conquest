// Request IX: lighter effects. Settings and defaults, the "Effects at once" limit, grouped recruiting, worked-out slide positions,
// range outlines kept while unchanged, and remembered answers with bosses, fog and range units.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
{const i=h.lastIndexOf('})();');h=h.slice(0,i)+';window.__EV=function(s){return eval(s)};\n'+h.slice(i)}
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(win){win.confirm=()=>true;win.__AN=0;win.Element.prototype.animate=function(){win.__AN++;return{cancel(){},finish(){},pause(){},play(){},commitStyles(){},addEventListener(){},finished:Promise.resolve(),effect:{getTiming:()=>({}),target:this}}}}}).window;
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),EV=s=>w.__EV(s),$=i=>w.document.getElementById(i);
setTimeout(async()=>{try{
$('m-local').click();await sleep(20);
[2,3,4].forEach(k=>w.document.querySelector('#l-seats .sc:nth-child('+k+') .botrow button[data-bot="hard"]').click());
{const L=w.RealmDebug().NET.lobby;L.set=L.set||{};L.set.bosses=true;L.set.bigboss=false}
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&!b.disabled&&b.getAttribute('aria-pressed')!=='true')b.click()});await sleep(20);
$('l-start').click();await sleep(30);const isk=w.document.querySelector('#intro .iskip');if(isk)isk.click();await sleep(30);
const G=()=>w.RealmDebug().G,FL=w.RealmFxLevel,PC=w.RealmPerfCache,B=w.RealmBot;EV('SETST.fxl="auto";SETST.fxn="auto";SETST.reduce=false');EV('reduceMo=function(){return GQSKIP}');
/* --- settings --- */
EV('SETST.mob="off"');ok(FL.level()===2&&FL.cap()===12,'PC: Full effects, 12 at once');
EV('SETST.mob="on"');ok(FL.level()===1&&FL.cap()===6,'Mobile mode: Light effects, 6 at once');EV('SETST.mob="off"');
EV('helpOpen("settings")');const S1=$('set-fxl'),S2=$('set-fxn');ok(S1&&S1.value==='auto'&&S2&&S2.value==='auto','both settings start on Auto');
S1.value='min';S1.dispatchEvent(new w.Event('change'));S2.value='3';S2.dispatchEvent(new w.Event('change'));
const sv=JSON.parse(w.localStorage.getItem('realm-settings'));ok(sv.fxl==='min'&&sv.fxn==='3'&&FL.level()===0&&FL.cap()===3,'a choice is used and saved');EV('helpClose()');
/* --- the limit --- */
FL.clear();EV('SETST.fxl="full"');ok([1,2,3].every(()=>FL.slot(5000))&&!FL.slot(5000),'the fourth effect is over a limit of 3');
FL.clear();ok(FL.slot(20,6)&&!FL.slot(20),'one card on six spaces plays in full when nothing else does');await sleep(40);ok(FL.slot(20),'places come free again');
FL.clear();
const at=EV('cells.findIndex(function(c){return !c.sea&&!c.dungeon&&!G.units.some(function(u){return u.at===cells.indexOf(c)})})');
const own=EV('G.units.find(function(u){return u.owner===1&&!u.dead}).at');G().fogOn=false;EV('render()');
const cnt=s=>w.document.querySelectorAll('#map '+s).length,wipe=()=>{for(const i of ['pfx','pfxt'])if($(i))$(i).innerHTML=''};
let snd=0;EV('fxSound=function(){window.__snd=(window.__snd||0)+1}');
const cid=EV('Object.keys(FXKIT).find(function(c){return cardById(c)&&/^spark-/.test(c)})');
const play=l=>{wipe();FL.clear();EV('SETST.fxl="'+l+'";SETST.fxn="none"');w.__AN=0;const s0=w.__snd||0;EV('mapFx({cid:"'+cid+'",at:['+own+'],t:1,o:1})');return{mini:cnt('.fxmini'),an:w.__AN,snd:(w.__snd||0)-s0}};
const f=play('full'),l=play('light'),m=play('min');
ok(!f.mini&&!l.mini&&f.an>=l.an&&l.an>1,'Full and Light play the card picture ('+f.an+' / '+l.an+' animations)');
ok(m.mini===1&&m.an<l.an,'Minimal shows one ring ('+m.an+')');ok(f.snd===1&&l.snd===1&&m.snd===1,'the sound plays every time');
wipe();FL.clear();EV('SETST.fxl="full";SETST.fxn="3"');FL.slot(5000,3);EV('mapFx({cid:"'+cid+'",at:['+own+'],t:1,o:1})');ok(cnt('.fxmini')===1,'over the limit a card shows one ring');
/* light really drops layers */
FL.clear();EV('SETST.fxl="light"');wipe();EV('ecDim(pfxTop(),function(){})');ok(!$('pfxt')||!$('pfxt').children.length,'Light leaves out the screen dimming');EV('SETST.fxl="full"');EV('ecDim(pfxTop(),function(){})');ok($('pfxt').children.length===1,'Full keeps it');
/* --- recruiting --- */
EV('SETST.fxl="full";SETST.fxn="none"');FL.clear();const RC=w.RealmRecruit;RC.st.last=-1;G().fx=G().fx||{};G().fx.rcq=[];RC.check();
EV('window.__full=[];window.__pop=[];rcEnter=function(d){__full.push(d)};rcPop=function(d,o,a,dl,r){__pop.push(d+(r?"+":""))}');
const buy=(d,a)=>G().fx.rcq.push({id:G().nid++,at:a,def:d,o:1});
buy('foot',own);buy('dragon',own);buy('foot',own);RC.check();ok(w.__full.join()==='dragon'&&w.__pop.length===2,'one full scene per space, for the most expensive unit: '+w.__full+' / '+w.__pop);
buy('foot',at);RC.check();ok(w.__full.join()==='dragon,foot','another space has its own scene');
w.__full=[];w.__pop=[];buy('wizard',own);RC.check();ok(!w.__full.length&&w.__pop.join()==='wizard','a unit bought while the scene plays pops');
RC.st.last=-1;RC.check();EV('SETST.fxl="light"');w.__pop=[];buy('foot',own);RC.check();EV('SETST.fxl="min"');RC.st.last=-1;RC.check();buy('foot',own);RC.check();ok(!w.__full.length&&w.__pop.join()==='foot+,foot','Light pops with a ring, Minimal without');
/* --- slides: worked-out positions --- */
const gp=EV('(function(){var a=G.units.find(function(u){return u.owner===1}).at,b=cells[a].nb[0],c=cells[b].nb.find(function(n){return n!==a}),g={r:[a,b,c],t0:0,dur:1000};var P=[0,250,1000,5000].map(function(t){return glidePos(g,t)});var B=[];for(var t=0;t<=1000;t+=5){var q=glidePos(g,t);B.push(Math.hypot(q[0]+cells[c].p[0]-cells[b].p[0],q[1]+cells[c].p[1]-cells[b].p[1]))}return{s:Math.hypot(P[0][0]+cells[c].p[0]-cells[a].p[0],P[0][1]+cells[c].p[1]-cells[a].p[1]),e:P[2].concat(P[3]),b:Math.min.apply(0,B),e5:glideEase(.5),e2:glideEase(.25)}})()');
ok(gp.s<0.2&&gp.e.every(v=>v===0)&&gp.b<0.2,'a slide starts, passes through and ends on its route '+JSON.stringify(gp));ok(Math.abs(gp.e5-.5)<.001&&Math.abs(gp.e2-.129)<.01,'with the browser\'s ease curve');
/* --- range outlines --- */
EV('SETST.fxl="full"');const st=G().units.find(u=>u.owner===1&&!u.dead);const sid=G().nid++;G().units.push({id:sid,def:'storm',owner:1,at:own,hp:3,left:0});EV('render()');
const k0=EV('AOEK.g');const n0=cnt('.aoe');EV('render()');ok(n0>0&&EV('AOEK.g')===k0&&cnt('.aoe')===n0,'the range outline stays the same piece while nothing changed ('+n0+')');
const to=EV('cells['+own+'].nb.find(function(n){return !cells[n].sea&&!cells[n].dungeon})');G().units.find(u=>u.id===sid).at=to;EV('render()');
ok(EV('AOEK.g')!==k0&&EV('aoeSrc()[0].cells.length')+1===cnt('.aoe'),'it follows the unit when it moves');G().units=G().units.filter(u=>u.id!==sid);EV('render()');ok(!cnt('.aoe'),'and goes with it');
/* --- remembered answers in a bot game with bosses and fog --- */
G().fogOn=true;w.RealmSim().quiet(false);G().bot[1]='easy';B.reset();B.seed(77);PC.check=true;PC.hits=0;
const t0=Date.now();for(let i=0;i<450&&G().turn<=4&&Date.now()-t0<20000;i++){PC.check=i%5===0;B.tick();EV('render()')}
ok(!!(G().bs&&G().bs.lairs.length),'the game has boss lairs');ok(G().turn>=2&&PC.hits>5000&&!PC.bad.length,'remembered answers equal fresh ones on turn '+G().turn+' ('+PC.hits+' reused, '+PC.bad.length+' wrong) '+PC.bad.slice(0,3).join(' ; '));
ok(!PC.kw.size&&!PC.fog.size&&!PC.boss.size&&!PC.inc.size,'and nothing is remembered after a draw');
ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?'FAILED '+fails:'fails 0');process.exit(fails?1:0)},300);
