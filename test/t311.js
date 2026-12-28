// Corruption (step 6): every dark bargain (gift, price, refusal), passing on, who is asked, protection of a Heart, debts, every Bane that can come.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const errs=[];
const open=async(n,o={})=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.console.error=(...a)=>errs.push(String(a[0])+' '+(a[1]&&a[1].stack||a[1]||'').toString().slice(0,300))}}).window;await sleep(120);
 w.__CRPOP=1;w.__NOSPELL=1;w.document.getElementById('m-local').click();await sleep(10);if(o.pop)return w;w.document.querySelector('.crpb.'+(o.classic?'classic':'cr')).click();await sleep(20);
 const L=w.RealmDebug().NET.lobby;L.ms=n>6?'l':n>4?'m':'s';for(let k=1;k<=8;k++){L.cfg[k].off=k>n;L.cfg[k].dk=['','blood','stone','greed','nature','spark','smoke','fate','momentum'][k]}Object.assign(L.set,o.set||{});w.RealmDebug().perform({a:'newmap'});for(let k=1;k<=n;k++)L.cfg[k].rd=true;w.document.getElementById('l-start').click();await sleep(40);return w};
const kit=w=>{const D=()=>w.RealmDebug(),G=()=>D().G,C=()=>D().cells,R=w.RealmCr,cr=()=>G().cr,PH=w.RealmSim().PH;
 const K={D,G,C,R,cr,PH,
  put:(def,owner,at,n=1,x={})=>{const o=[];for(let i=0;i<n;i++){const u=Object.assign({id:G().nid++,def,owner,at,hp:1,left:2},x);G().units.push(u);o.push(u)}return n===1?o[0]:o},
  at:(n,f)=>G().units.filter(u=>u.at===n&&!u.dead&&(!f||f(u))),n:(def)=>G().units.filter(u=>u.def===def&&!u.dead).length,
  wipe:()=>{G().units=G().units.filter(u=>u.def==='castle'||u.def==='cr-heart'||u.def==='cr-god');G().battles=[]},
  cap:k=>C().findIndex(c=>c.cap===k),heart:i=>cr().hearts[i||0],
  kind:kd=>{const H=cr().hearts;const had=H.find(h=>h.kd===kd);if(had&&had!==H[0])had.kd=H[0].kd;H[0].kd=kd;return H[0]},
  brk:h=>{const u=G().units.find(u=>u.id===h.uid);R.break(u,{o:1});u.dead=true;G().units=G().units.filter(x=>x!==u)},
  land:f=>{const i=C().findIndex((c,n)=>!c.sea&&!c.dungeon&&!c.cap&&!cr().cor[n]&&(!f||f(c,n)));return i>=0?i:C().findIndex((c,n)=>!c.sea&&!c.dungeon&&!c.cap&&!cr().hearts.some(h=>h.at===n))},
  next:()=>D().perform({a:'next',as:1}),
  to:async(ph,t)=>{w.RealmSim().quiet(true);for(let i=0;i<200;i++){if(PH[G().ph]===ph&&(t===undefined||G().turn>=t)){w.RealmSim().quiet(false);return true}G().units=G().units.filter(u=>u.owner!==10||/heart|god|guardian/.test(u.def)&&!u.crg);G().cards.chc={};(G().tr.hand||[]).forEach(q=>(q||[]).forEach(z=>{if(z&&!z.k)z.k='x'}));D().perform({a:'next',as:1});if(i%10===9)await sleep(1)}return false}};return K};
(async()=>{try{
let w=await open(3),k=kit(w);let {G,C,R,cr,D}=k;const B=w.RealmBargain,PB=w.RealmPact;for(const q of ['none','n1','n2'])R.kinds[q]={n:q,ic:'?',on:'',off:''};cr().hearts.forEach((h,i)=>h.kd=['none','n1','n2'][i]);
const ans=(y,at)=>D().perform({a:'crbarg',as:B.who(),y,at}),hu=h=>G().units.find(u=>u.id===h.uid),hurt=(h,n)=>{h.hp=hu(h).hp=n},corr=n=>{for(let i=0,l=0;i<C().length&&l<n;i++){const c=C()[i];if(!c.sea&&!c.dungeon&&!c.cap&&!cr().cor[i]){R.taint(i,true);l++}}};
await k.to('Move',4);corr(12);const m=w.RealmSim().PH;
/* when it can be cast */
cr().hearts.forEach(h=>hurt(h,h.mhp));cr().peak=0;R.sync();ok(!B.losing(),'not while it is winning');hurt(cr().hearts[0],9);ok(B.losing(),'a Heart below half');hurt(cr().hearts[0],20);cr().peak=Object.keys(cr().cor).length*2;ok(B.losing(),'much less corruption than at its peak');cr().peak=0;R.sync();
const open1=(id,first=1,hp=0)=>{cr().barg=null;cr().fxq=[];B.open(id,hp,first)};
/* passing on, and the wrong player */
hurt(cr().hearts[0],8);open1('gold',2);ok(cr().barg.ask.join()==='2,3,1','order from the chosen player: '+cr().barg.ask);ok(D().applyIntent(1,{a:'crbarg',y:1})!=='','only the one who is asked');ok(w.document.getElementById('crbarg')||(D().api.render(),w.document.getElementById('crbarg')),'the contract is shown');const tx=w.document.getElementById('crbarg').textContent;ok(/Gain 20g/.test(tx)&&/returns to full HP/.test(tx)&&/quarter/.test(tx),'gift, price and refusal are on it');
ans(0);ok(B.who()===3,'on to the next');const gd=G().gold.slice();ans(1);ok(!cr().barg&&G().gold[3]===gd[3]+20&&G().gold[1]===gd[1],'20g for the signer only');ok(cr().hearts[0].hp===20&&hu(cr().hearts[0]).hp===20,'the Heart is full again');ok(cr().debt[3].join()==='gold','the debt is written down');ok(cr().fxq.some(e=>e.k==='bsign'&&e.by===3),'signature');
hurt(cr().hearts[0],8);open1('gold');ans(0);ans(0);ans(0);ok(!cr().barg&&cr().hearts[0].hp===13,'all refuse: a quarter, once: '+cr().hearts[0].hp);ok(cr().fxq.filter(e=>e.k==='bash').length===1,'ash');ok(!cr().debt[1],'no debt');hurt(cr().hearts[0],20);
/* might */
const ba=(at,o=1)=>({at,att:{},round:1,log:[],remote:{},assist:{},sides:[o,10]}),df=(u)=>{const z=D().api.rollSet(ba(u.at,u.owner),[u])[0];return z.v-z.r};k.wipe();const f0=k.land(),f1=k.put('fighter',1,f0),f2=k.put('fighter',2,f0),z1=df(f1),z2=df(f2);
open1('might',1,1);ans(1);ok(df(f1)===z1+1&&df(f2)===z2,'+1 for the signer');const H=cr().hearts[1],hp1=hu(H).hp;ok(B.safe(hu(H))===2&&!B.safe(hu(cr().hearts[0])),'only the chosen Heart');k.put('fighter',1,H.at,4);D().api.startBattles();const res={kill:[],cap:[]};for(let i=0;i<5;i++)D().api.dealHit({u:{id:0,def:'foot',owner:1},o:1,r:6,v:6,hit:true},hu(H),res,1);ok(hu(H).hp===hp1,'no battle, no hits');ok(!G().battles.some(b=>b.at===H.at&&!b.done),'no battle there');G().turn+=2;ok(df(f1)===z1&&!B.safe(hu(H)),'over after next turn');
G().battles=[];open1('might',1,1);ans(0);ans(0);ans(0);ok(B.safe(hu(H))===1&&D().api.kw(hu(H),'tough'),'refused: that Heart is Tough');cr().hsh=null;k.wipe();
/* cards */
const sp=Object.keys(cr().cor).map(Number).filter(n=>B.spots().includes(n));const x0=sp[0],x1=sp[1];const cc=o=>G().cards.hand[o].length+((G().cards.th&&G().cards.th[o]||[]).length||0);
cr().cl={t:G().turn-1,at:[x0]};delete cr().cor[x0];G().cards.hand[1]=[];const c1=cc(1);open1('cards');ans(1);ok(cc(1)===c1+3,'3 cards: '+c1+' to '+cc(1));ok(cr().cor[x0],'last turn’s space is corrupted again');ok(!R.clean(x1,1)&&cr().cor[x1],'nothing can be cleaned');G().turn++;ok(R.clean(x1,1),'next turn again');R.taint(x1,true);
cr().cl={t:G().turn-1,at:[x0]};delete cr().cor[x0];open1('cards');ans(0);ans(0);ans(0);ok(!cr().cor[x0]&&!R.clean(x1,1),'refused: only no cleaning');G().turn++;R.taint(x0,true);
/* men */
k.wipe();const cap=k.cap(1);open1('men');ans(1);ok(k.at(cap,u=>u.def==='foot'&&u.owner===1).length===10,'10 Foot Soldiers');ok(k.n('cr-shade')===15,'5 Shades at each of 3 Hearts: '+k.n('cr-shade'));k.wipe();open1('men');ans(0);ans(0);ans(0);ok(k.n('cr-shade')===5,'refused: at one Heart');k.wipe();
/* clean */
open1('clean',2);const l=B.spots();ok(l.length>=3&&cr().hearts.every(h=>!l.includes(h.at)),l.length+' spaces to pick from');ok(typeof ans(1,[l[0]])==='string'&&!!cr().barg,'3 are needed');ok(typeof ans(1,[l[0],l[1],cr().hearts[0].at])==='string','not a Heart');
D().api.render();[...w.document.querySelectorAll('#crbarg .yes')][0].click();ok(!!w.document.getElementById('crbpick'),'spaces are lit');const sel=D().api.select||null;ans(1,l.slice(0,3));ok(l.slice(0,3).every(n=>!cr().cor[n]),'cleaned');ok(cr().xm&&cr().xm.n===8&&cr().xm.t===G().turn+1,'8 extra mana next turn');{const a=cr().mana;G().turn++;R.manaIn();ok(cr().mana>=8,'it comes in: '+a+' to '+cr().mana)}open1('clean');ans(0);ans(0);ans(0);ok(cr().xm.n===3,'refused: 3');
/* loot */
const th=o=>G().tr.hand[o].length+(G().tr.pick&&G().tr.pick[o]||[]).length;const t0=th(1),fd=cr().fed||0;open1('loot');ans(1);ok(th(1)===t0+1||!!(G().cards.chc&&G().cards.chc[1]),'a Treasure card');ok((cr().fed||0)===fd+10,'10 more when it wakes');open1('loot');ans(0);ans(0);ans(0);ok(cr().fed===fd+13,'refused: 3');G().cards.chc={};(G().tr.hand||[]).forEach(q=>(q||[]).forEach(z=>{if(z&&!z.k)z.k='x'}));
{R.wake();const g=cr().god,u=G().units.find(u=>u.def==='cr-god');u.hp=g.hp=20;open1('loot');ans(1);ok(u.hp===30&&g.hp===30,'a walking god heals 10');cr().hearts.forEach(h=>{});G().units=G().units.filter(u=>u.def!=='cr-god');cr().god={st:'sleep'};G().cards.chc={};(G().tr.hand||[]).forEach(q=>(q||[]).forEach(z=>{if(z&&!z.k)z.k='x'}))}
/* the game's god casts it, the phase waits, Next is refused until it is answered */
cr().mana=20;cr().peak=999;cr().cast=null;cr().run=null;const o=B.offer();ok(o.length===3&&B.offer().join()===o.join(),'three come up and stay: '+o);
const tt=R.spells.bargain.list();R.castNow&&0;B.open('gold',0,1);const ph=G().ph;ok(/contract/.test(D().perform({a:'next',as:1}))&&G().ph===ph,'the phase waits');ans(0);ans(0);ans(0);
/* fallen players are not asked */
open1('men',3);R.fall(2);R.sync();ok(!cr().barg||cr().barg.ask.length===3,'a fall leaves the order');ans(0);ok(B.who()===1,'the fallen one is passed over: '+B.who());ans(0);ok(!cr().barg,'done');w.close();
/* debts */
w=await open(3);k=kit(w);({G,C,R,cr,D}=k);const Q=w.RealmBargain;await k.to('Move',4);
const list=Q.banes(),out=[];ok(list.length>=22&&!list.includes('gift')&&!list.includes('tithe'),list.length+' Banes can come');
for(const id of list){k.wipe();const at=k.land(),c=k.cap(1);k.put('fighter',1,at,6);k.put('dragon',1,at,2,{hp:5});k.put('foot',1,c,6);G().gold[1]=50;G().cards.hand[1]=['blood-touch-of-death','blood-touch-of-death','blood-touch-of-death'];G().cards.pile[1]=G().cards.pile[1].concat(['blood-touch-of-death','blood-touch-of-death','blood-touch-of-death']);G().tr.hand[1]=[{row:'fighter',k:'x'}];const sig=o=>JSON.stringify([G().units.filter(u=>u.owner!==10&&!u.dead&&u.owner!==1||o===1&&u.owner===1),G().gold[o],G().cards.hand[o],G().cards.pile[o].length,G().tr.hand[o],G().fx.pae,G().fx.iwall]);const a=JSON.stringify([G().units,G().gold[1],G().cards.hand[1],G().cards.pile[1].length,G().tr.hand[1],G().fx]),n9=G().units.filter(u=>!u.dead&&u.owner===10).length,mates=G().units.filter(u=>u.owner===2||u.owner===3).map(u=>u.id+':'+u.hp+!!u.dead).join();let e='';try{w.RealmPact.eff?w.RealmPact.eff[id].bane(1):PBane(id)}catch(x){e=x.message}const b=JSON.stringify([G().units,G().gold[1],G().cards.hand[1],G().cards.pile[1].length,G().tr.hand[1],G().fx]),mt=G().units.filter(u=>u.owner===2||u.owner===3).map(u=>u.id+':'+u.hp+!!u.dead).join();if(e)ok(false,id+': '+e);else if(a===b&&Q.banes(1).includes(id))out.push(id);ok(mt===mates,id+': the teammates are left alone')}
ok(!out.length,'every Bane does something to a player without the Pact deck: '+out);
k.wipe();cr().debt={2:['gold','men','loot']};G().gold[2]=40;k.put('fighter',2,k.land(),5);const s=Q.call();ok((s.match(/ \([A-Z]/g)||[]).length===3&&s.split(' pays with ').length===2,'3 bargains, 3 Banes: '+s);ok(cr().debt[2].length===3,'the debts stay');
D().api.render();ok([...w.document.querySelectorAll('.crseal')].length>=1,'a seal in the Players card');w.document.querySelector('.crseal').click();ok(/Hollow Army/.test(w.document.getElementById('crdebts').textContent),'it lists the bargains');
{const x=w.document.createElement('div');R.table(x);ok(/Bargains/.test(x.textContent),'and the end table counts them')}
/* the game's god calls them in Income */
w.close();w=await open(3);k=kit(w);({G,C,R,cr,D}=k);await k.to('Move',2);cr().debt={1:['gold','gold']};w.__NOSPELL=0;let called=0;for(let i=0;i<40&&!called;i++){cr().mana=20;G().cards.chc={};(G().tr.hand||[]).forEach(q=>(q||[]).forEach(z=>{if(z&&!z.k)z.k='x'}));if(cr().barg)while(cr().barg)D().perform({a:'crbarg',as:w.RealmBargain.who(),y:0});const er=D().perform({a:'next',as:1});cr().debt={1:['gold','gold']};called=(G().chist||[]).some(e=>/crs-debt/.test(e.c))?1:0;await sleep(1)}ok(called,'the game’s god calls the debts');
if(errs.length){console.log('ERRS',[...new Set(errs)].slice(0,5).join('\n'));fails++}
}catch(e){console.log('CRASH',e.stack.slice(0,700));fails++}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
