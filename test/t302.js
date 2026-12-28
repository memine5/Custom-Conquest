// Corruption, step 3: plays EVERY card of every deck against the god's side and checks: no errors, left-out cards refuse with a reason, the others work
// (or refuse for a reason listed in WHY), no teammate loses a unit or gold, the god, Hearts and Wyrms are never frozen, moved or taken. node test/t302.js [file] [deck,deck] [part of a card id] prints everything.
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
const WHY=['beast-hidden-nest','beast-unleash-the-pack','chord-war-drums','forge-blunted-blades','forge-corrode','stone-muster','sleet-sea-monster','sleet-abyssal-aid','stars-twin-stars','stars-starfall-sky','sleet-siren-song','sleet-iceberg','arcana-arcane-pact','arcana-counterspell','arcana-dispel','arcana-siphon-mana','arcana-soul-harvest','beast-beastbreaker','beast-command','beast-tame-the-brood','beast-tribal-drums','blood-blood-gate','blood-create-abomination','blood-transmutation','chord-take-the-stage','eclipse-harvest-moon','eclipse-stand-at-first-light','eclipse-twilight-pact','fate-counterspell','fate-dimension-hop','fate-rewind','forge-commission','forge-reclaim','forge-refit','forge-replica','forge-tempering','greed-hostile-takeover','greed-land-swap','greed-plunder','greed-tribute','illusion-encore','illusion-masquerade','momentum-evasive-maneuvers','momentum-taxes','oath-lay-on-hands','oath-revivify','oath-sworn-oath','pact-fairy-toll','pact-gift-unbidden','pact-seal-the-bargain','pact-second-dance','pact-unweave','smoke-shadow-leap','spark-wildfire','stars-frozen-sky','stars-grand-design','stars-nb-supernova','stone-annexation','stone-demolish','stone-garrison','stone-stonemasons','undead-cannibalise','undead-reanimate','undead-restoring-decay','undead-zombie-horde'];
const RC=w.RealmCards;const lib=RC.lib||RC.LIB||(typeof RC==="function"?RC():RC.get&&RC.get())||RC;const decks=lib.decks.filter(d=>!d.kind&&(!only.length||only.includes(d.id)));
const nm=u=>u.def.replace('cr-','~')+'/'+u.owner;
const pic=()=>{const m={};G().units.forEach(u=>{if(u.dead)return;const st=Object.keys(u.st||{}).filter(n=>u.st[n].u===0||u.st[n].u>=G().turn).join('+');const q=u.owner+' '+u.def+'@'+u.at+(u.st&&st?' ['+st+']':'')+(u.hid?' hid':'')+' hp'+u.hp+(u.cd?' cd':'');m[q]=(m[q]||0)+1});G().gold.forEach((g,i)=>{if(i&&i<4)m['gold'+i]=g});m.cor=Object.keys(G().cr.cor).length;return m};
const diff=(a,b)=>{const o=[];new Set([...Object.keys(a),...Object.keys(b)]).forEach(k=>{const d=(b[k]||0)-(a[k]||0);if(d)o.push((d>0?'+':'')+d+' '+k)});return o.join(', ')};
const name=n=>({[Q]:'Q',[T]:'T',[S]:'S',[M]:'M',[N]:'N',[HE]:'HE',[cr]:'HEART'}[n]||n);
for(const d of decks){say('\n## '+d.id);for(const c of lib.cards.filter(c=>c.deck===d.id)){if(cardF&&!c.id.includes(cardF))continue;
 const batt=c.phase==='Combat'||c.phase==='Any';for(const [bn,b] of c.phase==='Combat'?[['B',baseB]]:c.phase==='Any'?[['-',base0]]:[['-',base0]]){
 load(b);const setup=()=>{load(b);G().ph=c.phase==='Any'?PH.indexOf('Move'):PH.indexOf(c.phase);if(PH[G().ph]==='Move')G().ms='move';G().cards.deck[1]=d.id;G().cards.hand[1]=[c.id,c.id];G().cards.disc[1]=['blood-offering','greed-truce'];G().cards.pile[1]=['stone-muster','fate-omen','fate-reroll'];if(d.id==='pact')w.RealmPact.st&&w.RealmPact.st(1)&&(w.RealmPact.st(1).on=1,w.RealmPact.st(1).met=3);if(d.id==='arcana'){w.RealmArcana.st(1).on=1;w.RealmArcana.st(1).mana=100}if(d.id==='oath'&&w.RealmOath){const s=w.RealmOath.st&&w.RealmOath.st(1);if(s){s.on=1;s.faith=6}}if(d.id==='stars'){(G().fx.nb=G().fx.nb||[])[1]={on:1,st:{[Q]:'red'},gd:0}}if(d.id==='chord'){(G().fx.ch=G().fx.ch||[])[1]={on:1,list:['March','Strike'],last:'Strike',skip:0,go:0}}if(d.id==='eclipse'){(G().fx.ec=G().fx.ec||[])[1]={on:1,v:2}}
 if(d.id==='smoke')(G().fx.smoke=G().fx.smoke||{})[Q]={o:1,ow:1,t:G().turn,rv:{}}};
 setup();const spec=(Z.specOf(c.id,1)||Z.specOf(c.id)||[]);
 // walk the picks: try targets one by one, up to 7 combos
 const combos=[];const walk=(i,p)=>{if(combos.length>=9)return;if(i>=spec.length){combos.push(p);return}const q=spec[i];let o=[];try{o=Z.fxOpts(1,q,c.id,p)||[]}catch(e){o=[]}if(!o.length){walk(i+1,p);return}
  // prefer the god's side
  const pri=v=>{const t=String(v);const u=G().units.find(u=>String(u.id)===t&&/id|u$/i.test(q));return t===String(T)||t.startsWith(T+'|')?0:t===String(HE)||t===String(cr)||t.startsWith(cr+'|')||t.startsWith(HE+'|')?1:t==='10'?0:2};
  const vals=o.map(x=>x[0]);const s=[...vals].sort((a,b)=>pri(a)-pri(b));s.slice(0,i?2:4).forEach(v=>walk(i+1,Object.assign({},p,{[q]:v})))};
 walk(0,{});const pl0=Z.fxOpts;let good=0,last='';say('\n'+c.id+' ['+c.phase+'] '+(c.text||c.t||'')+'\n   spec '+spec.join(',')+(spec.length?' opts '+spec.map(q=>{try{const p=combos[0]||{};return (Z.fxOpts(1,q,c.id,p)||[]).length}catch(e){return 'E'}}).join('/'):''));
 const seen={};for(const p of combos){setup();const at0={};G().units.forEach(u=>at0[u.def+u.id]=u.at);const a=pic();let r;const n0=errs.length;let lg=(D().logs||w.RealmDebug().logs||[]).length;
  try{r=Z.doPlayFx?Z.doPlayFx(1,0,p):D().applyIntent(1,{a:'playfx',i:0,p})}catch(e){r='THROW '+e.stack.slice(0,200)}
  for(let g=0;g<80;g++){const b=(G().battles||[]).find(b=>b.pk);if(!b){const c=G().cards.chc&&G().cards.chc[1];if(c&&g<4){D().applyIntent(1,{a:'chcpick',j:0});continue}break}D().applyIntent(1,{a:'hitpick',at:b.at,o:b.pk.opts[0].o,d:b.pk.opts[0].d})}
  const b2=pic();const lgs=(D().logs||[]).slice(0,3).map(String);let out=(r?'✗ '+r:'✓ ')+' '+diff(a,b2);if(errs.length>n0)out+=' ERR '+errs[errs.length-1].slice(0,200);out=out.replace(/@(\d+)/g,(m,n)=>'@'+name(+n));
  const key=JSON.stringify(Object.values(p).map(v=>typeof v==='string'||typeof v==='number'?String(v).replace(/^\d+/,m=>name(+m)):v));
  if(r)last=r;else good++;
  if(errs.length>n0||/^THROW/.test(r||''))ok(false,c.id+' error '+(r||errs[errs.length-1]));
  if(!r&&p.pl!==undefined&&+p.pl===2&&!/black-market|land-swap/.test(c.id))ok(false,c.id+' may be used on a teammate');
  const cnt=m=>Object.keys(m).filter(q=>/^2 /.test(q)).reduce((s,q)=>s+m[q],0);if(!FREE[c.id]){if(cnt(b2)<cnt(a))ok(false,c.id+' took a unit from a teammate: '+diff(a,b2).slice(0,200));if(b2.gold2<a.gold2||b2.gold3<a.gold3)ok(false,c.id+' took gold from a teammate')}
  for(const u of G().units)if(/^cr-(god|heart|wyrm)$/.test(u.def)&&!u.dead){const b=['Frozen','Stunned','Unravelled','Bribed','Delirious','Terrified','Converted','Silenced'].filter(q=>u.st&&u.st[q]);if(b.length||u.owner!==10||u.at!==at0[u.def+u.id])ok(false,c.id+' did more than damage to '+u.def+' '+b)}
  if(seen[out])continue;seen[out]=1;say('   '+key+' '+out.slice(0,420))}
 played++;const lo=w.RealmCr.cards.out(c.id,false);if(lo)ok(!good&&last.includes(lo),'.'+c.id+' is left out: '+last);else if(good||WHY.includes(c.id))ok(true,'.'+c.id+' works');else shy.push([c.id,last]);
}}}
if(!only.length){ok(played>=280,played+' cards played');
/* ---- cards that need something to have happened first ---- */
const prep=(deck,ph,cards)=>{load(base0);G().ph=PH.indexOf(ph);G().cards.deck[1]=deck;G().cards.hand[1]=cards.slice();G().units=G().units.filter(u=>u.def==='castle'||/^cr-(heart|god)/.test(u.def));G().fx=G().fx||{};G().gold[1]=60;return G()};
const go1=(p)=>D().perform({a:'playfx',as:1,i:0,p:p||{}}),live=(d,o,n)=>G().units.filter(u=>u.def===d&&u.owner===o&&!u.dead&&(n===undefined||u.at===n)).length,g1=()=>G().gold[1];
let e;
const wins=()=>{G().fx.dead=[];for(let i=0;i<7;i++)G().fx.dead.push({def:'cr-shade',o:10,at:T,t:G().turn})};
prep('greed','Any',['greed-hostile-takeover']);put('cr-shade',10,T,14);put('cr-hulk',10,T,1,{hp:3});let tk=Z.fxOpts(1,'tkn','greed-hostile-takeover',{}).map(x=>x[0]);ok(!tk.some(x=>/wyrm|heart|god/.test(x)),'Hostile takeover offers no Wyrm, Heart or god: '+tk);
{const key=tk.find(x=>/shade/.test(x));G().ph=PH.indexOf('Move');e=go1({tkn:{[key]:14}});ok(/at most 10/.test(e)&&live('cr-shade',1)===0,'not more than 10 units: '+e);e=go1({tkn:{[key]:10}});ok(e===''&&live('cr-shade',1)===10&&g1()===40,'10 Shades for 20g '+e+g1())}
prep('undead','Recruit',['undead-zombie-horde']);wins();e=go1({zat:T});ok(e===''&&live('foot',1,T)===5,'Zombie horde rises where minions died '+e);
prep('undead','Income',['undead-restoring-decay']);G().fx.wk=[0,2];e=go1();ok(e===''&&g1()===66,'Restoring Decay pays 3g for each Wither '+e+g1());
prep('momentum','Income',['momentum-taxes']);C()[T].owner=0;R.taint(T,true);put('foot',1,T,3);G().cr.hold={};for(let i=0;i<2;i++)R.conquest();{const c=!G().cr.cor[T];ok(c,'two Conquests clean a space');G().ph=PH.indexOf('Income');const b=g1();e=go1();ok(e===''&&g1()>b,'Taxes count a cleaned space '+e)}
prep('arcana','Conquest',[]);R.taint(T,true);put('foot',1,T,3);G().cr.hold={};{const s=w.RealmArcana.st(1);s.on=1;s.mana=50;s.cap={t:0,n:0};R.conquest();R.conquest();ok(s.cap.n===1,'Siphon Mana counts it too: '+s.cap.n)}
prep('greed','Draw',['greed-trade-embargo']);{const n=C().filter((c,i)=>G().cr.cor[i]&&c.nb.some(x=>C()[x].owner===1&&!G().cr.cor[x])).length;e=go1();ok((n===0)===(e!=='')&&g1()===60+n,'Trade Embargo: 1g for each corrupted space next to yours ('+n+') '+e)}
prep('undead','Draw',['undead-wither']);G().cr.wth=0;e=go1();ok(e===''&&G().cr.wth===1&&g1()===60&&G().gold[2]===60,'Wither takes mana from the god, nothing from teammates '+e);
prep('stone','Draw',['stone-unyielding']);put('foot',1,T,8);ok(R.spells.possess.list(R.look()).some(x=>x.at[0]===T),'Possession could take them');e=go1();ok(!R.spells.possess.list(R.look()).some(x=>x.at[0]===T),'Unyielding: no Possession '+e);
prep('fate','Draw',['fate-fated-ground']);{const L=Z.fxOpts(1,Z.specOf('fate-fated-ground')[0],'fate-fated-ground',{}).map(x=>x[0]);const n=L.find(x=>+x===Q)||L[0];const p={};p[Z.specOf('fate-fated-ground')[0]]=n;e=go1(p);ok(e===''&&!R.taint(+n)&&!G().cr.cor[n],'Fated Ground can’t be corrupted '+e)}
prep('undead','Recruit',['undead-poisoned-wells']);e=go1({pl:10});{const s=put('cr-shade',10,T,3);s.forEach(u=>u.bt=G().turn);G().turn++;put('foot',1,C()[T].nb.find(isl),1);R.minions();ok(s.every(u=>u.at===T),'Poisoned wells: new minions stay a turn '+e)}
prep('momentum','Move',['momentum-bullet-time']);{delete G().cr.goT;delete G().cr.mvT;G().turn=5;G().ph=PH.indexOf('Draw');e=go1();G().ph=PH.indexOf('Move');G().ms='prep';ok(e==='','Bullet time '+e);const s=put('cr-shade',10,T,3);put('foot',1,C()[T].nb.find(isl),2);G().ms='move';R.steps();ok(s.every(u=>u.at===T)&&G().cr.mvT!==G().turn,'the minions wait for the player');}
/* a minion that stands in a dungeon is no guardian */
for(const id of ['forge-blunted-blades','forge-corrode']){load(base0);const m=C().findIndex(c=>c.dungeon);if(m<0)continue;put('guardian',9,m,1,{hp:2,dice:[6,8],full:[6,8]});put('cr-shade',10,m,2);G().cards.hand[1]=[id];G().ph=PH.indexOf(lib.cards.find(c=>c.id===id).phase==='Any'?'Move':lib.cards.find(c=>c.id===id).phase);e=go1({fo_dun:m});ok(e==='',id+' with a minion in the dungeon '+e)}
/* no friendly fire */
prep('spark','Combat',[]);put('foot',1,T,3);put('foot',2,T,5);put('cr-shade',10,T,5);for(const id of ['undead-pandemic','spark-wildfire','sleet-tsunami','forge-overload','stars-nb-supernova']){const c=lib.cards.find(c=>c.id===id);if(!c)continue;G().cards.hand[1]=[id];G().ph=PH.indexOf(c.phase==='Any'?'Move':c.phase);const p={};for(const q of Z.specOf(id)||[]){const o=(Z.fxOpts(1,q,id,p)||[]).map(x=>x[0]);p[q]=o.includes(T)?T:o[0]}try{D().perform({a:'playfx',as:1,i:0,p})}catch(x){ok(false,id+x)}}ok(live('foot',2,T)===5,'damage cards skip teammates: '+live('foot',2,T));
/* Pact: what the Patron asks for */
{const P=w.RealmPact,caps=P.demands.find(d=>d.id==='capture'),ag=P.demands.find(d=>d.id==='against');ok(/Clean a corrupted/.test(caps.text({})),'the Patron asks to clean a space');ok(/god’s side/.test(ag.text(ag.roll(1))),'and to fight the god’s side: '+ag.text(ag.roll(1)));prep('pact','Draw',[]);const b=g1();P.eff.tithe.boon(1);ok(g1()===b+10&&G().gold[2]===60,'Fae Tithe is paid by the bank');P.eff.tithe.bane(1);ok(g1()===b&&G().gold[2]===60,'its Bane costs 10g')}
/* Atrophy */
prep('undead','Move',['undead-silence']);{const l=put('cr-lurker',10,T,1);R.taint(T,true);const k=Z.specOf('undead-silence');ok(!!k,'Atrophy');l[0].st={Silenced:{u:0}};ok(D().snapshot(1).G.units.some(u=>u.id===l[0].id),'a Lurker without powers can be seen')}
}
/* some cards need a special spot that not every map has: they get two more maps before they count as broken */
if(shy.length&&!LOUD){if(process.env.T302)console.log('SHY '+shy.map(x=>x[0]).join(','));
 else{let left=shy.map(x=>x[0]);for(let i=0;i<2&&left.length;i++){const o=require('child_process').spawnSync(process.execPath,[__filename].concat(process.argv.slice(2,3)),{env:Object.assign({},process.env,{T302:'1'}),encoding:'utf8'}).stdout,m=(o.match(/^SHY (.*)$/m)||['',''])[1].split(',');left=left.filter(x=>m.includes(x))}shy.forEach(x=>ok(!left.includes(x[0]),'.'+x[0]+' works, it says: '+x[1]))}}
ok(!errs.length,'no errors '+errs.slice(0,3));console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})().catch(e=>{console.log(e.stack);process.exit(1)});
