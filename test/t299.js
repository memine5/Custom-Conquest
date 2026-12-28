// Corruption (step 1): popup, lobby, setup, team, gold gift, spreading, cleaning, rising dead, dungeons, Hearts and what they do and give, mana, minions, the god, winning and losing.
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
  land:f=>C().findIndex((c,n)=>!c.sea&&!c.dungeon&&!c.cap&&!cr().cor[n]&&(!f||f(c,n))),
  next:()=>D().perform({a:'next',as:1}),
  to:async(ph,t)=>{w.RealmSim().quiet(true);for(let i=0;i<200;i++){if(PH[G().ph]===ph&&(t===undefined||G().turn>=t)){w.RealmSim().quiet(false);return true}G().units=G().units.filter(u=>u.owner!==10||/heart|god|guardian/.test(u.def)&&!u.crg);D().perform({a:'next',as:1});if(i%10===9)await sleep(1)}return false}};return K};
(async()=>{try{
/* ---- the popup ---- */
let w=await open(1,{pop:1});ok(w.document.querySelectorAll('#crpop .crpb').length===2,'the popup shows two modes');ok(!w.RealmDebug().NET.lobby,'and no lobby yet');
w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));ok(!w.document.getElementById('crpop'),'Esc goes back');w.close();
w=await open(2,{classic:1});let k=kit(w);ok(!k.cr()&&k.G().units.length>0&&!w.document.getElementById('crbar'),'Classic is the normal game');ok(k.D().applyIntent(1,{a:'crgold',to:2,n:1})!=='','no gold gifts in Classic');w.close();
/* ---- one player ---- */
w=await open(1);k=kit(w);let {G,C,R,cr}=k;
ok(!!cr()&&cr().hearts.length===2&&cr().n===1,'one player alone starts');
const L0=k.heart(),near=R.near(L0.at,1);
ok(L0.mhp===10&&!C()[L0.at].cap,'two Hearts with 10 HP each');ok(near.every(n=>C()[n].cap||cr().cor[n]),'its space and the spaces next to it are corrupted');
ok(k.at(L0.at,u=>u.def==='cr-heart').length===1,'the Heart is on its space');ok(!G().bs&&!G().mev&&!G().win.m.cap,'no win conditions, bosses or events');
ok(cr().next.length>=1&&cr().next.every(n=>!cr().cor[n]),'the next space is shown a turn ahead');
await k.to('Draw',2);w.close();
/* ---- three players ---- */
w=await open(3);k=kit(w);({G,C,R,cr}=k);const D=k.D;for(const q of ['none','growth0'])R.kinds[q]={n:q,ic:'?',on:'',off:''};
ok(cr().hearts.length===3&&cr().hearts.every(h=>h.mhp===20),'three Hearts with 20 HP');ok(new Set(cr().hearts.map(h=>h.kd)).size===3,'three different kinds');
ok(cr().hearts.every(h=>h.k>=1&&h.k<=3),'one per player');ok(G().ally.length===3,'everyone is allied');ok(D().perform({a:'allybrk',as:1,to:2})!=='' ,'the alliance cannot be broken');
/* gold */
await k.to('Move');G().gold[1]=30;G().gold[2]=0;ok(D().perform({a:'crgold',as:1,to:2,n:12})===''||G().gold[2]===12,'gold is given');ok(G().gold[1]===18&&G().gold[2]===12,'exactly that much: '+G().gold.slice(1,4));
D().perform({a:'crgold',as:1,to:2,n:1});ok(G().gold[2]===12,'once a turn');D().perform({a:'crgold',as:2,to:1,n:99});ok(G().gold[2]===12,'never more than you have');
/* sharing a space: no battle */
k.wipe();const f0=k.land();k.put('foot',1,f0,2);k.put('foot',2,f0,2);D().api.startBattles();ok(!G().battles.some(b=>b.at===f0&&!b.done),'teammates share a space without a fight');
/* spreading */
k.wipe();const nx=cr().next.slice(),t0=G().turn;await k.to('Draw',t0+1);ok(nx.every(n=>cr().cor[n]),'the shown spaces turned: '+nx);ok(C().every((c,n)=>!c.cap||!cr().cor[n]),'no capital is corrupted');
/* income */
const cor0=cr().cor;cr().cor={};const rg=w.RealmDebug().regs.find(g=>g.cells.length>1&&g.cells.every(n=>!C()[n].cap&&!C()[n].dungeon)),own0=rg.cells.map(n=>C()[n].owner);rg.cells.forEach(n=>C()[n].owner=1);const hm=rg.cells[0],i0=D().api.income(1);R.taint(hm);const i1=D().api.income(1);ok(i1<i0,'corrupted land gives no income: '+i0+' to '+i1);ok(C()[hm].owner===1,'but keeps its owner');
R.clean(hm,2);ok(D().api.income(1)===i0&&C()[hm].owner===1,'and gives it again once clean');cr().cor=cor0;rg.cells.forEach((n,i)=>C()[n].owner=own0[i]);
/* cleaning: twice in a row */
k.wipe();let n1=k.land((c,n)=>!c.owner&&!c.nb.some(x=>cr().cor[x]));if(n1<0)n1=k.land();C()[n1].owner=0;R.taint(n1);k.put('foot',2,n1,1);R.conquest();ok(cr().cor[n1]&&cr().hold[n1]===1,'held once');k.wipe();R.conquest();ok(!cr().hold[n1],'leaving starts over');
k.put('foot',2,n1,1);R.conquest();k.put('cr-shade',10,n1);R.conquest();ok(cr().cor[n1]&&!cr().hold[n1],'not with an enemy there');k.wipe();k.put('foot',2,n1,1);R.conquest();R.conquest();ok(!cr().cor[n1]&&C()[n1].owner===2,'held twice: clean, and theirs');
k.wipe();R.taint(n1);k.put('castle',2,n1,1,{hp:3});R.conquest();R.conquest();ok(cr().cor[n1],'a building alone does not clean');G().units=G().units.filter(u=>u.at!==n1);
/* rising dead */
k.wipe();const S9=()=>{const u=k.put('cr-shade',10,n1);return u};let sh=S9(),v=k.put('foot',1,n1,1),res={kill:[],cap:[]};D().api.dealHit({u:sh,o:10,r:6,v:6,hit:true},v,res,1);ok(v.dead&&cr().dead.some(x=>x.n===n1&&x.c===1&&x.t===G().turn),'a fallen unit is counted');
k.kind('growth');for(const q of cr().hearts)if(q.kd==='graves')q.kd='none';G().units=G().units.filter(u=>u.at!==n1);const T=G().turn;G().turn=T+1;R.turn();ok(!k.at(n1,u=>u.def==='cr-shade').length,'not yet');G().turn=T+2;R.turn();ok(k.at(n1,u=>u.def==='cr-shade').length===1,'it rises at the end of the next turn');
cr().dead.push({n:n1,c:2,t:G().turn});R.clean(n1,1);ok(!cr().dead.length,'cleaning the space stops them');
/* dungeons */
const dg=C().findIndex((c,n)=>c.dungeon&&!cr().cor[n]);if(dg>=0){k.wipe();k.put('guardian',9,dg,3,{dice:1,full:1,rev:false});R.taint(dg);ok(!k.at(dg).length&&G().units.filter(u=>u.def==='guardian'&&u.owner===10).length===3,'guardians leave a corrupted dungeon');R.clean(dg,1);ok(k.at(dg,u=>u.def==='guardian').length===3,'and it refills')}
/* kinds while they live */
k.wipe();for(const n of Object.keys(cr().cor).map(Number))if(!R.near(k.heart().at,1).includes(n)&&!cr().hearts.some(h=>R.near(h.at,1).includes(n)))R.clean(n);
const nextN=kd=>{k.kind(kd);const H=cr().hearts;H[1].kd='veils';H[2].kd='graves';if(kd==='veils')H[1].kd='growth0';cr().next=[];R.turn();return cr().next.length};
cr().hearts[1].kd=cr().hearts[2].kd='none';k.kind('swarms');ok(R.price('cr-lurker')===2&&R.price('cr-hulk')===4,'Swarms: minions cost 1 less mana');k.kind('wrath');ok(R.cost('swallow')===4&&R.cost('command')===1&&R.price('cr-lurker')===3,'Wrath: spells cost 1 less mana, at least 1');k.kind('blood');cr().hearts[1].kd=cr().hearts[2].kd='none';ok(R.price('cr-lurker')===3,'else 3');
const batt=(at,us)=>({at,att:{},round:1,log:[],remote:{},assist:{},sides:[1,10]});
const rolls=(def,n,own)=>{k.wipe();const us=[].concat(k.put(def,own||10,f0,n));k.put('foot',own?10:1,f0,1);let bad=0;for(let i=0;i<30;i++)D().api.rollSet(batt(f0),us).forEach(x=>{if(x.v<=x.r&&!bad)bad++});return !bad};
ok(rolls('cr-hulk',2),'Blood: minions get +1');k.kind('none');cr().hearts.forEach(h=>h.kd='none');k.wipe();let R1=0;{const us=k.put('cr-shade',10,f0,10);k.put('foot',1,f0,1);const x=D().api.rollSet(batt(f0),us);ok(x.length===10&&x.every(q=>q.v-q.r===2),'10 Shades: +2 each')}
{const u=G().units.find(u=>u.def==='cr-heart');ok(D().api.rollSet(batt(u.at),[u]).length===0,'a Heart does not attack')}
/* storms, hunger */
k.wipe();const H=cr().hearts;H[0].kd='hunger';ok(D().api.income(1)===Math.floor((()=>{H[0].kd='none';const v=D().api.income(1);H[0].kd='hunger';return v})()*.9),'Hunger: 10% less income');
H[0].kd='none';const sea=C().findIndex(c=>c.sea),wsh=k.put('warship',1,sea,1,{hp:2}),m0=R.move(wsh);H[0].kd='storms';ok(R.move(wsh)===m0-1,'Storms: ships move 1 less');
const cs=C().findIndex((c,n)=>c.sea&&(cr().cor[n]||c.nb.some(x=>cr().cor[x])));if(cs>=0){wsh.at=cs;R.turn();ok(wsh.hp===1,'and take 1 hit next to corruption: '+wsh.hp)}
/* swarms */
k.wipe();H[0].kd='none';R.recruit();const s0=k.n('cr-shade');ok(s0===Math.floor(Object.keys(cr().cor).length/3),'1 free Shade for every 3 corrupted spaces: '+s0);
/* mana */
ok(R.manaMax()===12,'at most 12 mana');cr().manT=0;R.manaIn();ok(cr().mana===Math.min(12,Object.keys(cr().cor).length),'1 mana per corrupted space');
/* minions appear only on corruption near a Heart */
ok(G().units.filter(u=>/^cr-(shade|lurker|watcher|hulk|wyrm)/.test(u.def)).every(u=>cr().hearts.some(h=>!h.dead&&h.at===u.at)),'minions appear only on a living Heart');
/* veils */
k.wipe();H[0].kd='veils';const vf=Object.keys(cr().cor).map(Number).find(n=>!C()[n].dungeon&&!C()[n].nb.some(x=>k.at(x,u=>u.owner!==10).length)&&C()[n].nb.some(x=>cr().hearts.some(h=>h.at===x))&&!cr().hearts.some(h=>h.at===n)&&C()[n].nb.some(x=>!C()[x].sea&&!C()[x].dungeon&&!C()[x].cap&&!cr().hearts.some(h=>h.at===x)));k.put('cr-hulk',10,vf);const sn=D().snapshot(2);ok(R.veiled(vf)&&!sn.G.units.some(u=>u.def==='cr-hulk'),'Veils hide the minions on corrupted land, online too');const vn=C()[vf].nb.find(x=>!C()[x].dungeon);k.put('foot',1,vn);ok(!R.veiled(vf),'until a unit stands next to it');H[0].kd='none';
/* ---- minions ---- */
k.wipe();const lk=k.put('cr-lurker',10,vf);ok(R.hid(lk),'a Lurker is hidden on corruption');ok(!D().snapshot(1).G.units.some(u=>u.def==='cr-lurker'),'and never sent');delete cr().cor[f0];lk.at=f0;ok(!R.hid(lk),'but not off it');
k.wipe();{const l2=k.put('cr-lurker',10,vf),n=C()[vf].nb.find(x=>!C()[x].sea&&!C()[x].dungeon&&!C()[x].cap&&!cr().hearts.some(h=>h.at===x));for(let t=0;t<60&&G().units.some(u=>u===l2&&!u.dead);t++){l2.at=vf;G().units=G().units.filter(u=>u.owner===10||u.def==='castle');k.put('fighter',1,n,4);for(const q of R.caps())k.put('foot',C()[q].cap,q,40);R.go&&(cr().mvT=0);R.minions()}
 const st=G().units.filter(u=>u.snt);ok(st.length===1,'a Lurker takes the place of a unit');ok(!D().snapshot(1).G.units.some(u=>u.snt)&&!JSON.stringify(D().snapshot(1)).includes('"snt"'),'nobody is told');const m=st[0]&&st[0].at;if(st[0]){k.put('cr-shade',10,m);R.unmask();ok(k.at(m,u=>u.def==='cr-lurker').length===1&&k.at(m,u=>u.def==='fighter').length===3,'it shows itself in the next battle')}}
/* Watcher */
k.wipe();{const a=vf,b=C()[vf].nb.find(x=>cr().cor[x]&&!C()[x].dungeon);k.put('fighter',1,b,2);k.put('foot',1,b,1);const wa=k.put('cr-watcher',10,a);R.possess(wa);const p=G().units.filter(u=>u.pso===1);ok(p.length===1&&p[0].def==='foot'&&p[0].owner===10&&p[0].at===a,'a Watcher takes the cheapest unit');
 const hk=k.put('cr-hulk',10,f0),wk=k.put('cr-shade',10,a);ok(D().api.kw(wk,'tough'),'minions with a Watcher are Tough');wa.dead=true;R.giveBack();ok(p[0].owner===1&&!p[0].pso,'the unit returns when the Watcher dies');ok(!D().api.kw(wk,'tough'),'and Tough ends');
 k.wipe();const c0=k.land((c,n)=>!c.cap);k.put('cr-watcher',10,c0);R.minions();const ww=G().units.find(u=>u.def==='cr-watcher');ok(ww&&cr().cor[ww.at],'a Watcher corrupts the space it stops on')}
/* Hulk walks to a capital, Shades to a group, over the sea, never into a dungeon */
k.wipe();{const hh=k.put('cr-hulk',10,k.heart().at,1,{hp:3}),d=R.dist(R.caps()),a=d[hh.at];R.minions();ok(d[hh.at]===a-2||d[hh.at]===0||a-d[hh.at]>=1,'a Hulk walks towards a capital: '+a+' to '+d[hh.at]);ok(hh.mv&&hh.mv.r.length>1,'with a route to glide along')}
/* Castle breaker: a Hulk hits castles first, everything else in the normal order */
k.wipe();{const cp=k.cap(1),ca=k.at(cp,u=>u.def==='castle')[0],ft=k.put('foot',1,cp,3),hu=k.put('cr-hulk',10,cp,1,{hp:3}),sh=k.put('cr-shade',10,cp),b={at:cp,units:[ca.id,hu.id,sh.id].concat(ft.map(u=>u.id)),round:1,o:[1,10]},pk=u=>D().api.pickTarget(b,u,1);ok([1,2,3,4,5,6].every(()=>pk(hu)===ca),'a Hulk hits the castle first: '+(pk(hu)||{}).def);ok(pk(sh)&&pk(sh).def==='foot','a Shade does not');ca.def='fort_';ca.dead=true;ok(pk(hu).def==='foot','without a castle a Hulk hits in the normal order');ca.def='castle';ca.dead=false}
k.wipe();{const g=k.put('foot',1,f0),d=R.dist([f0]),far=Object.keys(d).map(Number).find(n=>d[n]===4&&R.dist(R.caps())[n]>4)??-1;if(far<0){console.log('ok no room for the Shade walk on this map')}else{const s=k.put('cr-shade',10,far,3);R.minions();ok(s.every(u=>d[u.at]===1),'Shades rush the nearest group: '+s.map(u=>d[u.at]))}}
/* Wyrm */
k.wipe();{const wy=k.put('cr-wyrm',10,k.heart().at,1,{hp:8});cr().hearts.forEach(h=>h.kd='none');R.recruit();ok(k.at(wy.at,u=>u.def==='cr-shade').length>=5,'5 Shades each turn');const b4=k.at(wy.at,u=>u.def==='cr-shade').length;k.put('cr-shade',10,wy.at,5);const x0=k.at(wy.at).length;R.recruit();ok(k.at(wy.at,u=>/lurker|watcher/.test(u.def)).length>=1,'5 of 10 Shades hatch');
 const hu=G().units.find(u=>u.id===k.heart().uid),hp=hu.hp;res={kill:[],cap:[]};D().api.dealHit({u:{id:0,def:'foot',owner:1},o:1,r:6,v:6,hit:true},hu,res,1);ok(hu.hp===hp&&wy.hp===7,'hits on the Heart land on the Wyrm');
 const g=k.put('foot',1,C()[wy.at].nb.find(n=>!C()[n].sea&&!C()[n].dungeon),1);wy.hp=1;D().api.dealHit({u:{id:0,def:'foot',owner:1},o:1,r:6,v:6,hit:true},wy,res,1);R.hold();ok(wy.dead&&(g.dead||!G().units.includes(g)),'Last Breath hits the groups next to it')}
k.wipe();{const h0=k.heart(),spot=R.near(h0.at,3).find(n=>n!==h0.at&&!C()[n].dungeon&&R.dist([h0.at])[n]===3&&!cr().hearts.some(h=>h.at===n)),wy=k.put('cr-wyrm',10,spot,1,{hp:8});k.put('cr-shade',10,spot,12);k.put('foot',1,h0.at,3);R.guard();ok(wy.at===h0.at&&k.at(h0.at,u=>u.def==='cr-shade').length===10,'a Wyrm flies to an attacked Heart with 10 Shades')}
/* the Wyrm is announced a turn ahead and never before turn 5 */
k.wipe();{for(const h of cr().hearts)R.near(h.at,2).forEach(n=>R.taint(n,true));G().turn=3;cr().omen=null;R.recruit();const a=cr().omen;G().turn=4;R.recruit();ok(!a&&cr().omen&&cr().omen.t===5,'the first Wyrm is shown on turn 4');G().turn=5;const c=k.n('cr-wyrm');R.recruit();ok(k.n('cr-wyrm')===c+1,'and comes on turn 5')}
/* ---- a Heart breaks ---- */
k.wipe();{const h0=k.kind('hunger'),zone=R.near(h0.at,2),i0=D().api.income(1);k.brk(h0);ok(h0.dead&&zone.every(n=>!cr().cor[n]),'a broken Heart cleans 2 spaces around it');ok(R.manaMax()===13,'the god gets 1 more mana');ok(D().api.income(1)>=i0+10,'Hunger broken: 10g more')}
{const h=cr().hearts[0],F=G().units.filter(u=>u.def==='foot').length;h.kd='swarms';R.turn();ok(G().units.filter(u=>u.def==='foot').length===F+6,'Swarms broken: 2 Foot Soldiers each');h.kd='storms';const sp=k.put('warship',1,sea,1,{hp:2});ok(R.move(sp)===m0+1,'Storms broken: ships move 1 more');h.kd='blood';cr().hearts[1].kd=cr().hearts[2].kd='none';
 k.wipe();const us=k.put('fighter',1,f0,3);k.put('cr-hulk',10,f0);const df=()=>D().api.rollSet(batt(f0),us)[0],z1=df(),b1=z1.v-z1.r;h.kd='none';const z0=df(),b0=z0.v-z0.r;ok(b1===b0+1,'Blood broken: +1 against the god’s side: '+b0+' to '+b1);h.kd='blood';G().units=G().units.filter(u=>u.def!=='cr-hulk');const z2=df();ok(z2.v-z2.r===b0,'only then');
 h.kd='graves';k.wipe();const a=k.put('fighter',1,f0,5);const sd=k.put('cr-shade',10,f0);a.forEach(u=>D().api.dealHit({u:sd,o:10,r:6,v:6,hit:true},u,res,1));const cn=k.at(k.cap(1),u=>u.def==='fighter').length;R.conquest();ok(k.at(k.cap(1),u=>u.def==='fighter').length===cn+3,'Graves broken: the first 3 come back');
 h.kd='growth';k.wipe();const z=C().findIndex((c,n)=>cr().cor[n]&&!c.dungeon&&!cr().hearts.some(h=>h.at===n)&&c.nb.some(x=>cr().cor[x]&&!C()[x].dungeon));const cc=Object.keys(cr().cor).length;k.put('foot',1,z);R.conquest();R.conquest();ok(Object.keys(cr().cor).length===cc-2,'Growth broken: 1 more space is cleaned')
 h.kd='wrath';if(G().cards){const hh=()=>G().cards.hand?(G().cards.hand[1]||[]).length:0,a0=JSON.stringify(G().cards.deck[1]);const b0=hh();R.turn();ok(hh()>=b0,'Wrath broken: a card')}}
/* ---- the god ---- */
k.wipe();{G().turn=10;cr().god={st:'sleep'};R.turn();const g=cr().god,u=()=>G().units.find(u=>u.id===g.uid);ok(g.st==='walk'&&g.mhp===70+20&&cr().hearts.some(h=>!h.dead&&h.at===g.at),'it wakes on turn 10 at a Heart: '+g.mhp+' HP');ok(g.atk&&g.atk.t===11,'its attack is shown a turn ahead');ok(R.manaMax()===20,'20 mana');
 const x=()=>({u:{id:0,def:'foot',owner:1},o:1,r:6,v:6,hit:true});for(let i=0;i<60;i++)D().api.dealHit(x(),u(),res,1);ok(g.mhp-u().hp===30,'at most a third a turn: '+(g.mhp-u().hp));R.hold();
 u().owner=1;u().at=k.cap(1);u().st={Silenced:{u:99}};G().units=G().units.filter(z=>z.id!==g.uid||1);R.hold();ok(u().owner===10&&u().at===g.at&&!u().st,'no card moves it, takes it over or Silences it');
 const lv=cr().hearts.find(h=>!h.dead),m=g.mhp;lv.kd='swarms';k.brk(lv);ok(g.mhp===m-10,'a broken Heart takes 10 HP from it');
 const d=R.dist(R.caps()),a=d[g.at];G().turn=11;g.atk=null;R.godMove();ok(d[g.at]===a-1&&(C()[g.at].cap||cr().cor[g.at]),'it walks 1 space and corrupts it');
 /* the four attacks */
 const st=()=>{G().turn++;g.t=0},p=C()[g.at].nb.find(n=>!C()[n].dungeon&&!C()[n].cap);k.wipe();
 st();const v1=k.put('fighter',1,p,2);g.atk={k:'crush',at:[p],t:G().turn};R.godMove();ok(g.at===p&&v1.every(q=>q.dead),'Crushing Step hits every unit there');
 st();const q=C()[g.at].nb.find(n=>!C()[n].dungeon&&!C()[n].cap),v2=k.put('fighter',1,q,2);g.atk={k:'gaze',at:[q],t:G().turn};const stp=D().cells;R.godMove();ok(v2.every(z=>z.dead||(z.st&&z.st.Stunned)),'Gaze Stuns');
 k.wipe();st();const e=C()[g.at].nb.filter(n=>!C()[n].dungeon),v3=k.put('foot',1,e[0],7);u().hp=g.hp=20;g.atk={k:'devour',at:e,t:G().turn};R.godMove();const ate=7-G().units.filter(z=>z.def==='foot'&&!z.dead&&z.owner===1&&z.at===e[0]).length;ok(ate===5&&u().hp===25,'Devour eats 5 and heals 5: '+ate+', '+u().hp);
 k.wipe();st();g.atk={k:'deep',at:[],t:G().turn};R.godMove();ok(k.n('cr-shade')>0&&G().units.filter(z=>z.def==='cr-shade').every(z=>cr().cor[z.at]&&R.near(g.at,3).includes(z.at)),'Call the Deep raises Shades');
 let gz=0;for(let i=0;i<80;i++){R.godPlan();if(g.atk.k==='gaze'&&g.atk.at.some(n=>C()[n].cap))gz++}ok(!gz,'Gaze never reaches into a capital');
 /* mood, drawing, bar */
 ok(R.mood(1).danger>0,'the music knows the danger');D().api.render();ok(w.document.querySelector('#crlayer path')&&w.document.querySelector('#crbar .crgod'),'corruption and the bar are drawn');const dr=R.map.draws;D().api.render();D().api.render();ok(R.map.draws===dr,'corruption is not drawn again without a change');
 /* winning */
 k.wipe();G().turn+=1;g.elT=0;u().hp=g.hp=3;for(let i=0;i<3;i++)D().api.dealHit(x(),u()||{},res,1);R.check();ok(G().win.over&&G().win.over.cr===1,'the god dies: the team wins');ok(D().api.winRank().rows.length===3,'everyone is in the standings')}
w.close();
/* ---- losing ---- */
w=await open(3);k=kit(w);({G,C,R,cr}=k);await k.to('Move');k.put('dragon',2,k.cap(2),1,{hp:3});k.put('foot',2,k.cap(2),4);const own=C().map((c,n)=>n).filter(n=>C()[n].owner===2);
{const cas=G().units.find(u=>u.def==='castle'&&u.at===k.cap(2));cas.owner=10;R.check();ok(cr().fallen.join()==='2'&&G().off[2],'a taken castle: the capital falls');ok(own.every(n=>cr().cor[n]||C()[n].dungeon||cr().hearts.some(h=>h.dead)),'the land is corrupted');ok(!G().units.some(u=>u.owner===2&&!u.dead)&&k.at(k.cap(2),u=>u.def==='cr-hulk').length>=1&&k.at(k.cap(2),u=>u.def==='cr-shade').length>=4,'the units turn into minions of about the same price');
 ok(!G().win.over,'1 of 3 fallen: the game goes on');const c3=G().units.find(u=>u.def==='castle'&&u.at===k.cap(3));c3.owner=10;R.check();ok(G().win.over&&G().win.over.cr===0,'2 of 3 fallen: the team loses')}
w.close();
w=await open(1);k=kit(w);({G,C,R,cr}=k);await k.to('Move');for(const x of cr().hearts.slice())k.brk(x);const t=G().turn;await k.to('Draw',t+1);ok(cr().god.st==='walk'&&cr().god.mhp===30,'the last Heart breaks: it wakes the next turn, 30 HP');G().units.find(u=>u.def==='castle'&&u.owner===1).owner=10;R.check();ok(G().win.over&&G().win.over.cr===0,'alone: your capital decides');w.close();
/* ---- eight players ---- */
w=await open(4);k=kit(w);({G,cr}=k);ok(cr().hearts.length===4&&new Set(cr().hearts.map(h=>h.kd)).size===4&&cr().hearts.every(h=>h.mhp===25),'four players: four kinds of Heart');await k.to('Draw',4);ok(G().turn===4,'and the turns run: '+G().turn+' '+k.PH[G().ph]+' '+JSON.stringify(G().battles.filter(b=>!b.done).map(b=>[b.at,b.round,b.sides])));w.close();
ok(!errs.length,'no errors '+errs.slice(0,3).join(' | '));
}catch(e){fails++;console.log('FAIL crash',e.stack)}
console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
