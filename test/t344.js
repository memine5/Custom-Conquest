// Active effects list (998-effects-list): plays EVERY card; whenever its text says that it lasts, something must show up in the list. Signs, turns left, privacy.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const only=(process.argv[3]||'').split(',').filter(Boolean),cardF=process.argv[4];
const errs=[];
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.console.error=(...a)=>errs.push(a.map(x=>x&&x.stack||x).join(' ').slice(0,300))}}).window;await sleep(120);
w.__CRPOP=1;w.__NOSPELL=1;w.document.getElementById('m-local').click();w.document.querySelector('.crpb.cr').click();await sleep(20);
const L=w.RealmDebug().NET.lobby;L.ms='s';for(let k=1;k<=8;k++){L.cfg[k].off=k>3;L.cfg[k].dk=['','blood','stone','greed'][k]||''}w.RealmDebug().perform({a:'newmap'});for(let k=1;k<=3;k++)L.cfg[k].rd=true;w.document.getElementById('l-start').click();await sleep(40);
const D=()=>w.RealmDebug(),G=()=>D().G,C=()=>D().cells,R=w.RealmCr,Z=w.RealmSim(),PH=Z.PH;Z.quiet(true);
const next=()=>{const rw=G().rwin;if(rw)(rw.need||[]).forEach(o=>{if(!rw.ok[o])D().perform({a:'rwgo',as:o,at:rw.at})});D().perform({a:'next',as:1})};
for(let i=0;i<60&&!(G().turn===2&&PH[G().ph]==='Draw');i++)next();
const put=(def,owner,at,n=1,x={})=>{const o=[];for(let i=0;i<n;i++){const u=Object.assign({id:G().nid++,def,owner,at,hp:1,left:2},x);G().units.push(u);o.push(u)}return o};
const isl=n=>!C()[n].sea&&!C()[n].dungeon;
// a place: T corrupted land, Q own land next to it with a sea neighbour S if possible
G().units=G().units.filter(u=>u.def==='castle'||u.def==='cr-heart'||u.def==='guardian');
let best=null;C().forEach((c,n)=>{if(!isl(n)||c.cap||G().units.some(u=>u.at===n))return;c.nb.forEach(t=>{if(!isl(t)||C()[t].cap||G().units.some(u=>u.at===t))return;const sea=c.nb.filter(x=>C()[x].sea&&C()[t].nb.includes(x)),l=c.nb.filter(x=>x!==t&&isl(x)&&!C()[x].cap&&!G().units.some(u=>u.at===x));const s=(sea.length?3:0)+Math.min(3,l.length)+(l.some(x=>C()[t].nb.includes(x))?2:0);if(!best||s>best.s)best={s,Q:n,T:t,S:sea[0],l}})});
const {Q,T,S,l}=best;const M=l[0],N=l[1];const HE=C()[cr=G().cr.hearts[0].at].nb.find(x=>isl(x)&&!G().units.some(u=>u.at===x))||cr;
var cr;R.taint(T,true);C()[Q].owner=1;if(M!==undefined)C()[M].owner=2;if(N!==undefined)C()[N].owner=1;C()[T].owner=0;if(S!==undefined){C()[S].owner=1}
G().gold=G().gold.map((g,i)=>i&&i<4?60:0);
const mv=(us,from)=>{const s=++G().mvseq;us.forEach(u=>{u.moved=true;u.org=from;u.orgT=G().turn;u.mv={s,r:[from,u.at],tp:0}})};
put('foot',1,Q,14);put('wizard',1,Q,2);put('fighter',1,Q,2);put('siege',1,Q,1,{hp:2});put('storm',1,Q,1);put('dragon',1,Q,1,{hp:4});put('monster',1,Q,1,{hp:2});
if(M!==undefined)put('foot',2,M,6),put('wizard',2,M,1);if(S!==undefined)put('warship',1,S,1,{hp:2});
const org=C()[T].nb.find(x=>x!==Q&&!C()[x].dungeon);
mv(put('cr-shade',10,T,6),org);mv(put('cr-shade',10,T,1),org);mv(put('cr-hulk',10,T,1,{hp:3}),org);
put('foot',2,HE,2);put('foot',1,HE,3);put('cr-wyrm',10,HE===cr?HE:cr,1,{hp:8});put('cr-lurker',10,HE,1);
R.kinds.none={n:'none',ic:'?',on:'',off:''};G().cr.hearts.forEach(q=>q.kd='none');const base0=JSON.stringify(G()),own=C().map(c=>c.owner);
// battle position: my group and a mate's group stand on T
const go=C();put('foot',1,T,10);put('wizard',1,T,2);put('fighter',1,T,1);put('foot',2,T,4);put('fighter',2,T,1);G().ph=PH.indexOf('Combat');w.__NOFIGHT=1;D().api.startBattles();const baseB=JSON.stringify(G());
const load=s=>{const o=JSON.parse(s),g=G();Object.keys(g).forEach(k=>delete g[k]);Object.assign(g,o);C().forEach((c,i)=>{c.owner=own[i]})};
const FREE={'greed-truce':1};const shy=[];const LOUD=!!process.argv[3],say=(...a)=>{if(LOUD)console.log(...a)};let fails=0,played=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else if(LOUD||m[0]!=='.')console.log('ok',m)};
// done at once, or only a Trap, a unit or something of a player who is not there (the god)
const NOLINE='blood-blood-gate sleet-tentacle-snare smoke-night-wind smoke-watching-eyes smoke-smoke-trail spark-smouldering-ruins nature-summon-storm beast-prowl chord-march arcana-silence oath-sworn-oath undead-wither undead-noxious-gas undead-rot undead-poisoned-wells illusion-hall-of-mirrors'.split(' ');const WHY=['beast-hidden-nest','beast-unleash-the-pack','chord-war-drums','forge-blunted-blades','forge-corrode','stone-muster','sleet-sea-monster','sleet-abyssal-aid','stars-twin-stars','stars-starfall-sky','sleet-siren-song','sleet-iceberg','arcana-arcane-pact','arcana-counterspell','arcana-dispel','arcana-siphon-mana','arcana-soul-harvest','beast-beastbreaker','beast-command','beast-tame-the-brood','beast-tribal-drums','blood-blood-gate','blood-create-abomination','blood-transmutation','chord-take-the-stage','eclipse-harvest-moon','eclipse-stand-at-first-light','eclipse-twilight-pact','fate-counterspell','fate-dimension-hop','fate-rewind','forge-commission','forge-reclaim','forge-refit','forge-replica','forge-tempering','greed-hostile-takeover','greed-land-swap','greed-plunder','greed-tribute','illusion-encore','illusion-masquerade','momentum-evasive-maneuvers','momentum-taxes','oath-lay-on-hands','oath-revivify','oath-sworn-oath','pact-fairy-toll','pact-gift-unbidden','pact-seal-the-bargain','pact-second-dance','pact-unweave','smoke-shadow-leap','spark-wildfire','stars-frozen-sky','stars-grand-design','stars-nb-supernova','stone-annexation','stone-demolish','stone-garrison','stone-stonemasons','undead-cannibalise','undead-reanimate','undead-restoring-decay','undead-zombie-horde'];
const RC=w.RealmCards;const lib=RC.lib||RC.LIB||(typeof RC==="function"?RC():RC.get&&RC.get())||RC;const decks=lib.decks.filter(d=>!d.kind&&(!only.length||only.includes(d.id)));
const nm=u=>u.def.replace('cr-','~')+'/'+u.owner;
const pic=()=>{const m={};G().units.forEach(u=>{if(u.dead)return;const st=Object.keys(u.st||{}).filter(n=>u.st[n].u===0||u.st[n].u>=G().turn).join('+');const q=u.owner+' '+u.def+'@'+u.at+(u.st&&st?' ['+st+']':'')+(u.hid?' hid':'')+' hp'+u.hp+(u.cd?' cd':'');m[q]=(m[q]||0)+1});G().gold.forEach((g,i)=>{if(i&&i<4)m['gold'+i]=g});m.cor=Object.keys(G().cr.cor).length;return m};
const diff=(a,b)=>{const o=[];new Set([...Object.keys(a),...Object.keys(b)]).forEach(k=>{const d=(b[k]||0)-(a[k]||0);if(d)o.push((d>0?'+':'')+d+' '+k)});return o.join(', ')};
const name=n=>({[Q]:'Q',[T]:'T',[S]:'S',[M]:'M',[N]:'N',[HE]:'HE',[cr]:'HEART'}[n]||n);

const E=w.RealmEffects,miss=E.signs().filter(c=>!(c in E.cards));ok(!miss.length,'every sign has a line: '+miss);
Object.keys(E.cards).forEach(c=>{if(!lib.cards.some(x=>x.id===c))ok(false,'no such card: '+c)});
const key=e=>e.id+'|'+e.k+'|'+e.l+'|'+e.e+'|'+e.sp.join();const none=[];let seenN=0;
for(const d of decks)for(const c of lib.cards.filter(c=>c.deck===d.id)){if(cardF&&!c.id.includes(cardF))continue;
 const b=c.phase==='Combat'?baseB:base0;const setup=()=>{load(b);G().ph=c.phase==='Any'?PH.indexOf('Move'):PH.indexOf(c.phase);if(PH[G().ph]==='Move')G().ms='move';G().cards.deck[1]=d.id;G().cards.hand[1]=[c.id,c.id];G().cards.disc[1]=['blood-offering','greed-truce'];G().tr.hand[1]=[{row:'foot',k:'straining'}];if(d.id==='smoke')(G().fx.smoke=G().fx.smoke||{})[Q]={o:1,ow:1,t:G().turn,rv:{}}};
 setup();const spec=(Z.specOf(c.id,1)||Z.specOf(c.id)||[]);const combos=[];const walk=(i,p)=>{if(combos.length>=6)return;if(i>=spec.length){combos.push(p);return}const q=spec[i];let o=[];try{o=Z.fxOpts(1,q,c.id,p)||[]}catch(e){o=[]}if(!o.length){walk(i+1,p);return}o.slice(0,i?2:4).forEach(v=>walk(i+1,Object.assign({},p,{[q]:v[0]})))};walk(0,{});
 let good=0,rows=[];for(const p of combos){setup();let a=E.list().map(key),r;try{r=D().applyIntent(1,{a:'playfx',i:0,p})}catch(e){r='x'}if(r)continue;good++;let l;try{l=E.list()}catch(e){ok(false,c.id+' '+e.stack.slice(0,300));break}const nw=l.filter(e=>!a.includes(key(e)));if(l.some(e=>e.l<0||e.l>50||e.sp.some(n=>!C()[n])||!e.n))ok(false,c.id+' odd line '+JSON.stringify(l).slice(0,200));if(nw.length){rows=nw;break}}
 const x=c.text||c.t||'',lasts=/this turn|next turn|for \d+ turns|lasts|rest of the game|combat round|Lasting/i.test(x);if(rows.length)seenN++;say((rows.length?'+ ':good?'- ':'x ')+c.id+(rows.length?' '+rows.map(e=>e.n+' k'+e.k+' l'+e.l+' '+e.e+' s'+e.sp.length).join('; '):lasts?'   LASTS? '+x.slice(0,140):''));if(good&&lasts&&!rows.length)none.push(c.id)}
console.log('lasting cards without a line:',none.join(' '));ok(none.every(c=>NOLINE.includes(c)),'every lasting card shows up: '+none.filter(c=>!NOLINE.includes(c)));console.log(seenN,'cards make a line');ok(seenN>70,'many cards');
// what the god can't be hit with, set by hand: who it is listed under, turns left, secrets
load(base0);const f=G().fx;f.wither=[0,0,3,0];f.wells=[{q:1,t:G().turn}];f.locust={t:G().turn,q:1};f.gas=[{at:Q,o:2,t:G().turn-1}];f.vg=[0,0,1,0];f.arsil=[];f.arsil[1]=G().turn;f.crash=G().turn;G().mev={cur:{id:'frost',from:G().turn-1,to:G().turn+3,cells:[Q]},d:{}};
const L2=E.list(),by=n=>L2.find(e=>e.n===n);ok(by('Wither')&&by('Wither').k===2&&/rest/.test(by('Wither').e),'Wither on kingdom 2');ok(by('Poisoned wells')&&by('Poisoned wells').k===1&&by('Locust swarm').k===1&&by('Silence').k===1,'put on me');ok(by('Noxious gas')&&by('Noxious gas').l===2,'gas: turns left '+(by('Noxious gas')||{}).l);ok(!by('Verdant growth'),'nobody sees another player\'s Verdant growth');ok(by('Market crash').k===0&&by('The Long Frost').l===4,'for everyone');
const el=w.document;E.draw();ok(el.querySelectorAll('#efrow .efi').length>3&&!el.getElementById('efbox').hidden,'the row and the card: '+el.querySelectorAll('#efrow .efi').length);const r1=el.querySelector('#efrow .efi');E.draw();ok(el.querySelector('#efrow .efi')===r1,'not made again when nothing changed');el.getElementById('efbox').open=true;await sleep(20);ok(el.querySelectorAll('#eflist .efr').length===E.list().length,'the full list');
const t0=performance.now();for(let i=0;i<20;i++)E.list();console.log('one look:',((performance.now()-t0)/20).toFixed(1),'ms');

console.log(fails?fails+' FAILS':'ALL PASS');process.exit(fails?1:0)})();
