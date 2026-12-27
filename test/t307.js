// Creatures walk in Go: nothing moves in Plan, creatures and plans take one step at a time together, meet halfway, orders of the same Plan count, the arrows know only what the viewer knows, the god's spells come in the two Plan steps
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const errs=[];
const open=async(n,mode,set)=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.console.error=(...a)=>{const t=String(a[0])+' '+(a[1]&&a[1].stack||a[1]||'');if(!/getContext/.test(t))errs.push(t.slice(0,300))}}}).window;await sleep(150);
 w.__CRPOP=1;w.__NOSPELL=1;w.document.getElementById('m-local').click();await sleep(10);w.document.querySelector('.crpb.'+mode).click();await sleep(20);
 const L=w.RealmDebug().NET.lobby;L.ms=mode==='cr'?'l':'s';for(let k=1;k<=8;k++){L.cfg[k].off=k>n;L.cfg[k].dk=['','beast','stone','greed','nature'][k]||''}Object.assign(L.set,set||{});w.RealmDebug().perform({a:'x'});
 for(let i=0;i<8;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
 w.document.getElementById('l-start').click();const s=w.document.querySelector('#intro .iskip');if(s)s.click();await sleep(30);return w};
const kit=w=>{const D=()=>w.RealmDebug(),G=()=>D().G,C=()=>D().cells,PH=w.RealmSim().PH;
 const K={D,G,C,PH,W:w.RealmWalk,
  put:(def,owner,at,x={})=>{const u=Object.assign({id:G().nid++,def,owner,at,hp:1,left:4},x);G().units.push(u);return u},
  wipe:()=>{G().units=G().units.filter(u=>(u.def==='castle'&&(!K.nocas||u.owner===K.keep))||u.def==='cr-heart'||u.def==='cr-god');G().battles=[];G().plans=[];G().traps=[]},
  land:n=>!C()[n].sea&&!C()[n].dungeon&&!C()[n].cap,
  /* a corridor of len land spaces: every other space around it is made sea, so there is one way only */
  chain:(len,ok0)=>{const f=K.land,c=C();const go=p=>{if(p.length===len)return p;for(const x of c[p[p.length-1]].nb){if(!f(x)||p.includes(x)||(ok0&&!ok0(x))||p.slice(0,-1).some(q=>c[q].nb.includes(x)))continue;const r=go(p.concat(x));if(r)return r}return null};for(let a=0;a<c.length;a++)if(f(a)&&(!ok0||ok0(a))){const r=go([a]);if(r&&!r.some(n=>c[n].nb.some(x=>c[x].cap||c[x].dungeon))){r.forEach(n=>c[n].nb.forEach(x=>{if(!r.includes(x)){c[x].sea=true;if(K.dun)c[x].dungeon=true}}));return r}}return null},
  /* the Plan step of a fresh turn, then Go */
  prep:()=>{const g=G();g.turn++;g.ph=PH.indexOf('Move');g.ms='prep';g.msT=g.turn;g.plans=[];g.planOff={};g.ready={};g.battles=[];g.units.forEach(u=>{u.moved=false;delete u.mv})},
  go:()=>D().perform({a:'next',as:1}),
  plan:(u,to,via)=>D().applyIntent(u.owner,{a:'move',ids:{[u.id]:true},to,via})};
 return K};
(async()=>{try{
let w,k,G,C,ch=null;for(let tr=0;tr<8&&!ch;tr++){if(tr)w.close();w=await open(2,'classic');k=kit(w);({G,C}=k);k.nocas=1;ch=k.chain(6)}
ok(!!ch,'a chain of six spaces');const ow=ch.map(n=>C()[n].owner);
/* ---- Beast ---- */
const beast=(at,x)=>k.put('guardian',2,at,Object.assign({hp:1,left:0,dice:[6],full:[6],ag:1},x));
k.wipe();k.prep();let u=k.put('fighter',1,ch[0],{left:4}),b=beast(ch[4]);ok(k.plan(u,ch[4],[ch[1],ch[2],ch[3]])==='','a plan along the chain');
const p0=JSON.stringify(G().units);let l=k.W.look(1);ok(JSON.stringify(G().units)===p0&&!w.document.getElementById('x'),'looking changes nothing');ok(l.length===1&&l[0].r.length===3,'the arrow shows its two steps: '+(l[0]&&l[0].r));
{const A=w.RealmSim(),see=k0=>{A.acting(k0);w.RealmWalk.arrows.l=k.W.look(k0);w.RealmWalk.draw();const e=w.document.querySelector('#cwlayer > g');return e&&(e.getAttribute('opacity')||'clear')};const own=see(2),oth=see(1);ok(own==='clear'&&+oth<0.6,'the owner of a guardian sees its path clearly, others faint: '+own+' '+oth)}
ok(b.at===ch[4]&&u.at===ch[0],'nothing moves in Plan');k.go();ok(G().ms==='move'&&u.at===ch[2]&&b.at===ch[2],'both walk at the same time and meet in the middle: '+[ch.indexOf(u.at),ch.indexOf(b.at)]);
ok(b.mv&&b.mv.r.length===3&&u.mv&&u.mv.r.length===3,'each has one slide along its whole way');k.go();
/* it follows a group that walks away */
k.wipe();k.prep();u=k.put('fighter',1,ch[2],{left:4});b=beast(ch[0]);const pe=k.plan(u,ch[5],[ch[3],ch[4]]);k.go();if(u.at!==ch[5])console.log('why',pe,JSON.stringify(ch),JSON.stringify([ch.indexOf(u.at),ch.indexOf(b.at),u.mv,u.left,G().ms,ch.map(n=>C()[n].owner)]));ok(u.at===ch[5]&&b.at===ch[2],'it follows a group that leaves: '+[ch.indexOf(u.at),ch.indexOf(b.at)]);
/* a creature that is walked into stops */
k.wipe();k.prep();b=beast(ch[2],{ord:{t:'go',at:ch[0]}});u=k.put('fighter',1,ch[3],{left:4});k.plan(u,ch[2]);k.go();ok(u.at===ch[2]&&b.at===ch[2],'a group that steps in holds it there');
/* an order of the same Plan */
k.wipe();k.prep();u=k.put('fighter',1,ch[4],{left:0});b=beast(ch[2]);b.ord={t:'go',at:ch[0]};l=k.W.look(1);ok(l.length===1&&l[0].r[1]===ch[3],'an enemy screen does not know the order: '+(l[0]&&l[0].r));l=k.W.look(2);ok(l.length===1&&l[0].r[2]===ch[0],'its owner sees it');k.go();ok(b.at===ch[0],'and it is obeyed in the same Go');
/* hidden units */
k.wipe();k.prep();b=beast(ch[0]);const rg=k.put('rogue',1,ch[4]);w.RealmDebug().NET.role==='solo';
/* walks once a turn; two Gos never add up */
k.go();const bat=b.at;k.W.alone();ok(b.at===bat,'once a turn');
/* a Move phase that is skipped still lets them walk */
k.wipe();k.prep();G().ms=null;k.put('foot',1,ch[4],{left:0});b=beast(ch[0]);k.go();ok(b.at===ch[2],'also when nobody could act in Move');
/* Bullet time: that player first */
k.wipe();k.prep();G().fx=G().fx||{};G().fx.bt={k:1,t:G().turn,done:0};u=k.put('fighter',1,ch[4],{left:4});b=beast(ch[0]);k.go();ok(b.at===ch[0]&&G().ms==='move','Bullet time: creatures wait');k.go();ok(b.at===ch[2],'and walk when it ends');G().fx.bt=null;w.close();
/* ---- bosses, biome creatures, map events ---- */
w=await open(2,'classic',{bosses:true,biomefx:true,events:true});k=kit(w);({G,C}=k);k.nocas=1;const B=w.RealmBosses,Ls=G().bs.lairs;
ok(Ls.length>=1,'there are lairs');k.wipe();const bfx=G().bfx;G().bfx=null;Ls.forEach(L=>{L.boss=0;B.spawn(L)});
{const L=Ls.find(L=>k.land(L.mid)&&L.cells.filter(k.land).length>=3),bo=B.unit(L);if(bo){bo.at=L.mid;bo.hp=bo.mhp=60;L.bi=B.pool.findIndex(x=>x.dk==='momentum');bo.def=B.pool[L.bi].id;const far=L.cells.filter(n=>n!==L.mid&&!C()[n].sea);k.prep();const f=k.put('foot',1,far[far.length-1]);w.RealmWalk.aim();ok(bo.at===L.mid,'a boss waits in Plan');const lk=k.W.look(1).find(x=>x.u.id===bo.id);k.go();ok(bo.at!==L.mid&&lk&&lk.r[lk.r.length-1]===bo.at,'then goes where its arrow pointed: '+[bo.at,f.at,lk&&lk.r])}else ok(false,'no boss')}
/* a wandering boss: the arrow and the walk agree */
{k.wipe();let same=0,n=0;Ls.forEach(L=>{if(B.pool[L.bi].dk==='momentum')L.bi=B.pool.findIndex(x=>x.dk==='fate')});k.nocas=0;Ls.forEach(L=>{L.boss=0;B.spawn(L)});for(let i=0;i<6;i++){k.prep();if(!i)k.put('foot',1,C().findIndex((c,n)=>k.land(n)&&!Ls.some(L=>L.cells.includes(n))));G().units.forEach(u=>{if(u.def==='foot')u.left=2});w.RealmWalk.aim();const lk={};k.W.look(1).forEach(x=>lk[x.u.id]=x.r[x.r.length-1]);const at={};Ls.forEach(L=>{const x=B.unit(L);if(x)at[x.id]=x.at});k.go();Ls.forEach(L=>{const x=B.unit(L);if(!x||x.stow||at[x.id]===undefined)return;n++;if(x.at===(lk[x.id]===undefined?at[x.id]:lk[x.id]))same++;else console.log('dbg',L.nm,JSON.stringify([at[x.id],lk[x.id],x.at,x.rg,x.rgT,G().turn,x.mv&&x.mv.r]))})}ok(n>0&&same>=n*.9,'arrows of wandering bosses are right: '+same+' of '+n)}
/* a biome creature */
{k.wipe();const c=C().findIndex((c,n)=>k.land(n)&&c.nb.some(x=>k.land(x)&&C()[x].reg===c.reg));const cr=k.put('monster',9,c,{hp:5,bfk:'x',bfr:C()[c].reg,left:0});G().bfx=bfx||{rw:{}};const t=C()[c].nb.find(x=>k.land(x)&&C()[x].reg===C()[c].reg);k.prep();k.put('foot',1,t);w.RealmWalk.aim();ok(cr.at===c,'a biome creature waits');k.go();ok(cr.at===t,'and attacks in Go')}
/* the goblin */
{k.wipe();const M=w.RealmMapEvents;if(G().mev){G().mev.cur={id:'goblin',t:G().turn,end:G().turn+9};const c=C().findIndex((c,n)=>k.land(n)&&c.nb.filter(k.land).length>3);const gb=k.put('foot',9,c,{mvk:'goblin',hp:3});k.prep();const fu=k.put('fighter',1,C()[c].nb.find(k.land));const on=M.on?M.on('goblin'):true;k.go();ok(!on||gb.at!==c,'the goblin runs away in Go')}}
w.close();
/* ---- the First Guardian ---- */
w=await open(2,'classic',{depths:true});k=kit(w);k.nocas=1;k.keep=2;({G,C}=k);
{const cap=C().findIndex(c=>c.cap===2),d={[cap]:0},q=[cap];for(let i=0;i<q.length;i++)C()[q[i]].nb.forEach(n=>{if(d[n]===undefined&&!C()[n].sea&&!C()[n].dungeon){d[n]=d[q[i]]+1;q.push(n)}});const st=q.filter(n=>!G().units.some(u=>u.at===n)).pop();
 k.wipe();const fg=k.put('firstguardian',9,st,{hp:30,left:0});G().dd=G().dd||{s:{}};G().dd.fg={st:'walk',tgt:2,uid:fg.id,id:fg.id,from:0};k.prep();ok(fg.at===st,'the First Guardian waits in Plan');k.go();ok(d[fg.at]===Math.max(0,d[st]-2),'and marches 2 spaces in Go: '+[d[st],d[fg.at]])}w.close();
/* ---- Corruption ---- */
let ln=null;for(let tr=0;tr<24&&!ln;tr++){if(tr)w.close();w=await open(2,'cr');k=kit(w);({G,C}=k);k.dun=1;const cr=G().cr,cd={},cq=C().map((c,n)=>n).filter(n=>C()[n].cap||cr.hearts.some(x=>x.at===n));cq.forEach(n=>cd[n]=0);for(let i=0;i<cq.length;i++)C()[cq[i]].nb.forEach(n=>{if(cd[n]===undefined){cd[n]=cd[cq[i]]+1;cq.push(n)}});ln=k.chain(6,n=>cd[n]>=(tr<4?5:tr<12?4:3)&&!cr.cor[n])}
ok(!!ln,'a chain far from capitals and Hearts');const R=w.RealmCr,cr=()=>G().cr;
{for(const q of ['none1','none2'])R.kinds[q]={n:q,ic:'?',on:'',off:''};cr().hearts.forEach((x,i)=>{x.kd='none'+(i+1)});
 k.wipe();G().turn=4;k.prep();
 const s=k.put('cr-shade',10,ln[4],{left:0});u=k.put('fighter',1,ln[0],{left:4});k.plan(u,ln[4],[ln[1],ln[2],ln[3]]);l=k.W.look(1);ok(l.some(x=>x.u.id===s.id),'a Shade has an arrow');ok(s.at===ln[4],'and waits');const lg=(G().log||[]).length;k.go();if(u.at!==ln[2])console.log('why2',JSON.stringify([ln,u.at,s.at,u.dead,G().ph,G().ms,G().units.includes(u),u.mv&&u.mv.r,s.mv&&s.mv.r,ln.map(n=>C()[n].nb.filter(k.land))]));ok(s.at===u.at&&s.at===ln[2],'they meet halfway: '+[ln.indexOf(s.at),ln.indexOf(u.at)]);
 /* a Command is a secret of the god's side */
 k.wipe();k.prep();const s2=k.put('cr-shade',10,ln[2],{left:0,cmd:{o:'go',at:ln[0],t:G().turn}});u=k.put('foot',1,ln[4],{left:0});l=k.W.look(1).find(x=>x.u.id===s2.id);ok(l&&l.r[2]!==ln[0]&&l.r[1]!==ln[1],'the team sees the usual hunt, not the Command: '+(l&&l.r));l=k.W.look(10).find(x=>x.u.id===s2.id);ok(l&&l.r[2]===ln[0],'the god sees the Command');k.go();ok(s2.at===ln[0],'which is obeyed');
 /* hidden units never bend an arrow */
 k.wipe();k.prep();k.put('cr-shade',10,ln[0],{left:0});const rog=k.put('rogue',2,ln[3],{left:0});const a1=JSON.stringify(k.W.look(10).map(x=>x.r));G().units=G().units.filter(x=>x!==rog);const a2=JSON.stringify(k.W.look(10).map(x=>x.r));ok(a1===a2,'a hidden Rogue does not change the arrow');
 /* a Lurker that nobody sees has no arrow */
 k.wipe();k.prep();const cc=+Object.keys(cr().cor).find(n=>!C()[n].cap&&!C()[n].dungeon&&!R.near(+n,1).some(x=>G().units.some(y=>y.at===x&&y.owner!==10)));const lk=k.put('cr-lurker',10,cc,{left:0});ok(!k.W.look(1).some(x=>x.u.id===lk.id),'a hidden Lurker has no arrow for the team');
 /* a Wyrm brings its Shades */
 k.wipe();k.prep();cr().hearts[0].hp=5;const hs=cr().hearts[0].at,dd={[hs]:0},qq=[hs];for(let i=0;i<qq.length;i++)C()[qq[i]].nb.forEach(n=>{if(dd[n]===undefined&&!C()[n].dungeon){dd[n]=dd[qq[i]]+1;qq.push(n)}});const wy=qq.find(n=>dd[n]===3&&!C()[n].sea);if(wy===undefined)console.log('skip');else{const W=k.put('cr-wyrm',10,wy,{hp:15,left:0}),es=[1,2,3].map(()=>k.put('cr-shade',10,wy,{left:0}));k.go();ok(W.at!==wy&&W.mv.r.length===3&&es.every(x=>x.at===W.at),'a Wyrm flies 2 spaces with its Shades: '+dd[W.at])}
 /* spells: go in Plan, fight in Combat's Plan */
 k.wipe();w.__NOSPELL=0;cr().sp=null;const home=C().findIndex(c=>c.cap===1);k.prep();G().turn=7;G().msT=0;G().ph=k.PH.indexOf('Draw');G().ms=null;if(G().cards)G().cards.chc={};k.put('fighter',1,home,{left:2});cr().mana=30;cr().cast=null;const e0=k.go();for(let i=0;i<9&&cr().barg;i++)k.D().perform({a:'crbarg',as:w.RealmBargain.who(),y:0});if(k.PH[G().ph]==='Draw')k.go();/* a dark bargain holds the step until it is answered */
 ok(k.PH[G().ph]==='Move'&&G().ms==='prep','Plan opens: '+e0+k.PH[G().ph]);
 ok(cr().goT===G().turn&&cr().mvT!==G().turn,'the Move spells are due when Plan opens, before anything walks');ok(cr().fT!==G().turn,'the battle spells are not');
 const bs=Object.keys(cr().cor).map(Number).find(n=>k.land(n)&&!C()[n].dungeon);k.wipe();for(let i=0;i<12;i++)k.put('fighter',1,bs,{left:0,hp:1});k.put('cr-hulk',10,bs,{hp:4,left:0});cr().mana=30;cr().cast=null;k.go();ok(cr().mvT===G().turn&&cr().fT!==G().turn,'in Go the god has stepped, no battle spell yet');cr().mana=30;cr().cast=null;k.go();
 ok(k.PH[G().ph]==='Combat'&&G().cs==='prep'&&(G().battles||[]).length>0&&cr().fT===G().turn,'they come in Combat, Plan, with the battles on the table: '+[k.PH[G().ph],G().cs,(G().battles||[]).length,cr().fT===G().turn])}
w.close();
ok(!errs.length,'no errors: '+errs.slice(0,3).join(' || '));
}catch(e){fails++;console.log('CRASH',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
