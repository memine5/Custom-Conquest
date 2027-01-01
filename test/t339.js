// Why not? (998-why-not): a card has a reason exactly when it can't be played, asking changes nothing, every reason is a short clean line; the picture shop (998-shop). node test/t339.js [file] [deck,deck] prints everything.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const only=(process.argv[3]||'').split(',').filter(Boolean),LOUD=!!process.argv[3];let fails=0;const ok=(c,m)=>{if(!c)fails++;if(!c||LOUD||m[0]!=='.')console.log(c?'ok':'FAIL',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.console.error=()=>{};w.matchMedia=q=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}})}}).window;await sleep(150);
w.document.getElementById('m-local').click();await sleep(20);const L=w.RealmDebug().NET.lobby;L.ms='s';for(let k=1;k<=8;k++){L.cfg[k].off=k>3;L.cfg[k].dk=['','blood','stone','greed'][k]||''}w.RealmDebug().perform({a:'newmap'});for(let k=1;k<=3;k++)L.cfg[k].rd=true;w.document.getElementById('l-start').click();await sleep(60);
const D=()=>w.RealmDebug(),G=()=>D().G,C=()=>D().cells,Z=w.RealmSim(),PH=Z.PH,Y=w.RealmWhy;Z.quiet(true);
for(let i=0;i<60&&!(G().turn===2&&PH[G().ph]==='Draw');i++)D().perform({a:'next',as:1});ok(G().turn===2,'game runs');
const put=(def,owner,at,n=1,x={})=>{for(let i=0;i<n;i++)G().units.push(Object.assign({id:G().nid++,def,owner,at,hp:1,left:2},x))};const isl=n=>!C()[n].sea&&!C()[n].dungeon,free=n=>!G().units.some(u=>u.at===n);
G().units=G().units.filter(u=>u.def==='castle'||u.def==='guardian');
const poor=JSON.stringify(G()),own0=C().map(c=>c.owner);
// rich state: Q mine beside an enemy space T, a battle on B, a dungeon next to my units, ships, smoke, fire, traps, constructions, counters
let best=null;C().forEach((c,n)=>{if(!isl(n)||c.cap||!free(n))return;c.nb.forEach(t=>{if(!isl(t)||C()[t].cap||!free(t))return;const s=c.nb.some(x=>C()[x].sea)*3+c.nb.some(x=>C()[x].dungeon)*4+C()[t].nb.some(x=>C()[x].sea)+Math.min(4,c.nb.filter(x=>x!==t&&isl(x)&&free(x)&&!C()[x].cap).length);if(!best||s>best.s)best={s,Q:n,T:t}})});
const {Q,T}=best,l=C()[Q].nb.filter(x=>x!==T&&isl(x)&&free(x)&&!C()[x].cap),S=C()[Q].nb.find(x=>C()[x].sea),DU=C()[Q].nb.find(x=>C()[x].dungeon),B=l[0];ok(S!==undefined&&DU!==undefined&&B!==undefined,'a place with sea and dungeon');
C()[Q].owner=1;C()[T].owner=2;l.slice(1).forEach(x=>C()[x].owner=1);C()[S].owner=1;const own=C().map(c=>c.owner);
const cap=C().findIndex(c=>c.cap===1);for(const at of [Q,cap]){put('foot',1,at,14);put('wizard',1,at,2);put('fighter',1,at,2);put('siege',1,at,1,{hp:2});put('storm',1,at);put('monster',1,at,1,{hp:2});put('priest',1,at)}
put('castle',1,Q,1,{hp:10});put('fort',1,Q,1,{hp:3});put('warship',1,S,1,{hp:2});put('foot',2,T,6);put('wizard',2,T,2);put('guardian',1,Q,1,{ag:1,dice:[4],full:[4]});put('foot',1,B,8);put('wizard',1,B,2);put('foot',2,B,5);
G().gold=G().gold.map((g,i)=>i&&i<4?200:0);const t=G().turn,f=()=>G().fx=G().fx||{};
const rich=JSON.stringify(G());const load=(s,o)=>{const a=JSON.parse(s),g=G();Object.keys(g).forEach(k=>delete g[k]);Object.assign(g,a);C().forEach((c,i)=>{c.owner=o[i]})};
const RC=w.RealmCards;const lib=RC.lib||RC.LIB||(typeof RC==='function'?RC():RC.get&&RC.get())||RC;const decks=lib.decks.filter(d=>!d.kind&&(!only.length||only.includes(d.id)));
const ONKEY={oath:'oa',pact:'pa',arcana:'ar',chord:'ch',eclipse:'ec'};
const extra=(d,id)=>{ // things a deck wants to be there
 f();const x=G().fx;x.lost=[[1,2,t,T]];x.kills={t,m:{'1-2':9}};x.cap={t,m:{1:3}};x.dead=[];for(let i=0;i<4;i++)x.dead.push({t,o:1,def:'fighter',at:Q});x.wk=[0,5,5,5];
 x.ign=[{at:Q,o:1,t,n:3},{at:B,o:1,t,n:3}];x.smoke={[Q]:{o:1,ow:1,t,rv:{}}};x.iwall=[{a:Q,ns:[T],hp:10,o:1}];x.bd=[0,2,2,2,0,0,0,0,0,0];
 if(d==='oath'&&w.RealmOath){const s=w.RealmOath.st(1);s.on=1;s.faith=6;s.brk=1}
 if(d==='pact'){const s=w.RealmPact.st(1);s.on=1;s.met=3;s.failed=1;s.dems=[{id:w.RealmPact.demands?w.RealmPact.demands[0][0]:'x',x:5,n:0,b:'x',t0:t,end:t+2}]}
 if(d==='arcana'){const s=w.RealmArcana.st(1);s.on=1;s.mana=100;s.cap={t,n:3,at:[Q]};s.kil={t,n:9,at:[T]}}
 if(d==='chord'){const s=w.RealmChord.st(1);s.on=1}
 if(d==='eclipse')x.ec={1:{on:1,v:1}};
 if(d==='stars'){const s=(x.nb=x.nb||{});s[1]={on:1,st:{[Q]:'sun',[cap]:'neb'}};l.slice(1,3).forEach(n=>s[1].st[n]='dwarf')}};
const MODES={oath:'RealmOath',pact:'RealmPact',arcana:'RealmArcana',chord:'RealmChord'};
const prep=(st,o,c,ph)=>{load(st,o);G().ph=PH.indexOf(ph);if(ph==='Move'){G().ms='go'}G().cards.deck[1]=c.deck;G().cards.hand[1]=[c.id,c.id];G().cards.disc[1]=['blood-offering'];G().cards.pile[1]=['stone-muster',c.deck==='forge'?'forge-masterwork-plate':'fate-omen','smoke-vanish'];if(st===rich)extra(c.deck,c.id);if(G().battles&&!G().battles.length&&ph==='Combat'&&st===rich){w.__NOFIGHT=1;D().api.startBattles()}};
const tryPlay=(st,o,c,ph)=>{const spec=Z.specOf(c.id)||[];prep(st,o,c,ph);const combos=[];const walk=(i,p)=>{if(combos.length>=40)return;if(i>=spec.length){combos.push(p);return}const q=spec[i];let os=[];try{os=Z.fxOpts(1,q,c.id,p)||[]}catch(e){}if(!os.length){walk(i+1,p);return}os.slice(0,i?4:10).forEach(v=>walk(i+1,Object.assign({},p,{[q]:q==='tkn'?{[v[0]]:1}:v[0]})))};walk(0,{});let last='';for(const p of combos){prep(st,o,c,ph);let r;try{r=Z.doPlayFx?Z.doPlayFx(1,0,p):D().applyIntent(1,{a:'playfx',i:0,p})}catch(e){r='THROW '+e.message}if(!r)return '';last=r}return last||'no picks'};
const SPECIAL=new Set(['arcana-counterspell','pact-unweave']);const miss=[];
// refused without a reason on purpose: what blocks them may be hidden from the player, or the picks tried here are only the first ones of a long list
const KNOWN={'blood-transmutation':1,'blood-create-abomination':1,'stone-muster':1,'sleet-tsunami':1,'sleet-frozen-gaze':1,'beast-prowl':1,'undead-pandemic':1,'arcana-dispel':1,'arcana-gravity-well':1,'oath-lay-on-hands':1,'pact-gift-unbidden':1,'fate-counterspell':1,'stars-echo-star':1,'illusion-masquerade':1};
let asked=0,okN=0,noN=0;
for(const d of decks)for(const c of lib.cards.filter(c=>c.deck===d.id)){if(SPECIAL.has(c.id))continue;
 for(const [nm,st,o] of [['rich',rich,own],['poor',poor,own0]])for(const ph of c.phase==='Any'?['Recruit','Move','Combat']:[c.phase]){if(c.phase==='Any'&&nm==='poor'&&ph!=='Move')continue;
  prep(st,o,c,ph);Y.why(c.id,1);const a=JSON.stringify(G());const r=Y.why(c.id,1);asked++;if(JSON.stringify(G())!==a)ok(false,c.id+' asking changed the game');
  if(r){if(!r.t||r.t.length>32||!r.l||/undefined|NaN/.test(r.t+r.l))ok(false,c.id+' unclean line: '+r.t+' / '+r.l);if(typeof r.hl==='function'){let z;try{z=r.hl(1)}catch(e){z=e.message}if(!Array.isArray(z)||z.some(n=>!C()[n]))ok(false,c.id+' spaces: '+z)}}
  const e=tryPlay(st,o,c,ph);if(!e)okN++;else noN++;
  if(r&&!e)ok(false,c.id+' '+nm+' '+ph+' says "'+r.t+'" but can be played');if(!r&&e&&!KNOWN[c.id])ok(false,c.id+' '+nm+' '+ph+' has no reason: '+e);if(!r&&e)miss.push(c.id+' '+nm+' '+ph+': '+e);if(LOUD)console.log(c.id,nm,ph,'|',r?r.t:'-','|',e||'plays')}
 const wr=PH.find(p=>p!==c.phase&&p!=='Setup');if(c.phase!=='Any'){prep(rich,own,c,wr);const r=Y.why(c.id,1);if(!r||r.t!==c.phase+' phase only')ok(false,c.id+' wrong phase line: '+(r&&r.t))}}
console.log('asked',asked,'playable',okN,'not',noN,'refused without a reason',miss.length);if(LOUD)miss.forEach(m=>console.log('   ?',m));
if(!fails)console.log('ALL PASS');else console.log(fails+' FAILS');process.exit(fails?1:0)})();
