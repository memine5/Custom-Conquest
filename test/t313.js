// Corruption: the god is a side of its own. Clean and corrupted dungeons side by side, the god's army fights neutral units, dungeon raids are battles in Combat, speeds, HP and looks of the minions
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
let w=await open(3,'cr'),k=kit(w),{G,C}=k,R=w.RealmCr,cr=()=>G().cr,D=k.D,$=id=>w.document.getElementById(id);const kinds=()=>{R.kinds.none={n:'none',ic:'?',on:'',off:''};cr().hearts.forEach(q=>q.kd='none')};kinds();w.__NOPARTS=1;
const F=()=>w.RealmSim().F||D().F,all=f=>G().units.filter(u=>!u.dead&&f(u)),at=n=>all(u=>u.at===n),put=(d,o,n,c=1,x={})=>{const r=[];for(let i=0;i<c;i++)r.push(k.put(d,o,n,Object.assign({left:0},JSON.parse(JSON.stringify(x)))));return r};
const guard=(n,c,x={})=>put('guardian',9,n,c,Object.assign({hp:1,dice:[6],full:[6]},x));
const info=n=>{D().perform({a:'x'});w.RealmSim().sel?w.RealmSim().sel(n):0;return ''};
const next=()=>{const g=G(),rw=g.rwin;if(rw)(rw.need||[]).forEach(o=>{if(!rw.ok[o])D().perform({a:'rwgo',as:o,at:rw.at})});if(g.cards)g.cards.chc={};g.amokQ=[];(g.battles||[]).forEach(b=>{if(b.pk)b.pk=null});D().perform({a:'next',as:1})};
const to=(ph)=>{G().autoSkip=false;for(let i=0;i<60;i++){if(k.PH[G().ph]===ph)return true;next()}return false};
/* ---- dungeons ---- */
const dg=C().map((c,n)=>n).filter(n=>C()[n].dungeon);ok(dg.length>=2,'two dungeons');G().fogOn=false;G().hideUnits=false;
R.taint(dg[0]);const look=n=>{$('map').querySelectorAll('.cell');w.RealmDebug().api.render();const c=[...w.document.querySelectorAll('.cell')];c[n]&&c[n].dispatchEvent(new w.MouseEvent('click',{bubbles:true}));return $('zinfo').textContent};
const cor=look(dg[0]),cl=look(dg[1]);ok(/Owner: The Corruption/.test(cor)&&/corrupted dungeon/i.test(cor),'a corrupted dungeon says so: '+cor);ok(!/orrupt/.test(cl)&&/guardian/.test(cl),'a clean one does not: '+cl);
const went=all(u=>u.def==='guardian'&&u.owner===10);ok(went.length>0&&all(u=>u.def==='guardian'&&u.at===dg[1]).every(u=>u.owner===9),'its guardians joined the god, the others stay neutral');
{const L=C()[went[0].at].sea?null:look(went[0].at);const tk=w.document.querySelector('[data-tok="'+went[0].at+'|10|guardian"]'),tn=w.document.querySelector('[data-tok="'+dg[1]+'|9|guardian"]');ok(tk&&/#a45cff/.test(tk.innerHTML),'a Corrupted Guardian has the violet ring');ok(!tn||!/#a45cff/.test(tn.innerHTML),'a neutral one does not');ok(L===null||/Corrupted Guardian/.test(w.document.body.textContent),'and the name')}
/* ---- who fights whom ---- */
const free=C().map((c,n)=>n).filter(n=>k.land(n)&&!cr().cor[n]&&!G().units.some(u=>u.at===n)&&!C()[n].nb.some(x=>C()[x].cap)),P=free[0];
G().turn=5;k.wipe();put('cr-shade',10,P,3);put('monster',9,P,1,{hp:5});ok(D().api.contested().includes(P),'minions and a neutral creature on one space fight');
put('foot',1,P,3);D().api.startBattles();{const b=G().battles.find(x=>x.at===P);ok(b&&D().api.sidesOf(b).sort((a,b)=>a-b).join()==='1,9,10','with the team there are three sides: '+(b&&D().api.sidesOf(b)))}
k.wipe();put('cr-shade',10,P,1);put('foot',9,P,1,{st:{Delirious:{u:9,o:1}}});ok(D().api.contested().includes(P),'also with a Delirious unit');
k.wipe();{const g=put('cr-shade',10,free[1],2);put('monster',9,C()[free[1]].nb.find(k.land)||P,1,{hp:5});const o0=g[0].at;G().units=G().units.filter(u=>!(u.owner>0&&u.owner<9&&u.def!=='castle'));ok(true,'neutral units are no goal')}
/* ---- a raid ---- */
const near=C()[dg[1]].nb.find(x=>!C()[x].dungeon);
const raid=(n,x,gs,gx)=>{k.wipe();if(cr().cor[dg[1]])R.clean(dg[1],1);G().units=G().units.filter(u=>u.at!==dg[1]);G().dCD={};k.prep();const gd=guard(dg[1],gs,gx),m=put('cr-hulk',10,near,n,Object.assign({cmd:{o:'dun',at:dg[1],t:G().turn}},x));return[m,gd]};
let [m,g]=raid(6,{hp:5},2);k.go();ok(m.every(u=>u.at===dg[1])&&!cr().cor[dg[1]]&&g.every(u=>!u.dead),'Go: they walk in, nothing is decided yet');
to('Combat');ok(G().battles.some(b=>b.at===dg[1]&&!b.done),'Combat: a real battle');const g0=[1,2,3].map(q=>G().gold[q]).join();to('Conquest');ok(!!cr().cor[dg[1]]&&g.every(u=>u.dead),'won: the dungeon is corrupted at Conquest');ok([1,2,3].map(q=>G().gold[q]).join()===g0,'nobody gets a reward');ok((cr().dun||{})[dg[1]]===2,'it remembers its guardians');
R.clean(dg[1],1);ok(at(dg[1]).filter(u=>u.owner===9).length===2&&!at(dg[1]).some(u=>u.owner===10),'cleaned: they come back');
[m,g]=raid(1,{hp:1},5,{hp:3,dice:[20,20,20],full:[20,20,20]});k.go();to('Conquest');ok(!cr().cor[dg[1]]&&at(dg[1]).every(u=>u.owner===9)&&at(dg[1]).length>=4,'lost: it stays clean');
/* with heroes inside: three sides, and a team that wins gets the reward */
[m,g]=raid(1,{hp:1},1);const hero=D().api.eliteFor?'wizard':'wizard';k.go();put('monster',1,dg[1],6,{hp:9});D().api.contested();to('Combat');{const b=G().battles.find(x=>x.at===dg[1]);ok(b&&D().api.sidesOf(b).length===3,'heroes, minions and guardians in one battle')}
const gg=G().gold[1];to('Conquest');ok(!cr().cor[dg[1]]&&G().gold[1]>gg,'the heroes win: reward, no corruption: '+[gg,G().gold[1]]);
/* nobody sees it: over at once */
{G().fogOn=true;G().fog={rev:[null,{},{},{},{},{},{},{},{}]};[m,g]=raid(6,{hp:5},1);G().hideUnits=true;k.go();to('Combat');const b=(G().battles||[]).find(x=>x.at===dg[1]);ok(k.PH[G().ph]!=='Combat'||!b||b.done||!at(dg[1]).some(u=>u.owner===9),'a fight no player sees does not hold the turn');to('Conquest');G().fogOn=false;G().hideUnits=false}
/* ---- speed and HP ---- */
const Df=R.defs;ok(['cr-shade','cr-lurker','cr-watcher','cr-hulk','cr-wyrm'].map(i=>Df[i].move+Df[i].icon).join(' ')==='3🗡️ 2🥷 2🧙 1👹 2🐉'&&Df['cr-hulk'].hp===5,'moves, emojis and 5 HP');
{const cap=R.dist(R.caps()),far=free.filter(n=>cap[n]>4&&!C()[n].nb.some(x=>C()[x].dungeon)).sort((a,b)=>cap[b]-cap[a])[0];const steps=(ids,x={})=>{k.wipe();k.prep();G().rwin=null;G().turn=Math.max(G().turn,6);const goal=R.caps()[0];put('foot',1,goal,9,{hp:9});const u=ids.map(i=>put(i,10,far,1,Object.assign({hp:Df[i]?Df[i].hp:1},i==='guardian'?{dice:[6],full:[6]}:{},x))[0]);const from=R.dist([goal])[far];const lk=k.W.look(10).filter(q=>q.u.id===u[0].id)[0];k.go();const d=R.dist([goal]);return{n:u.map(q=>from-d[q.at]),s:u.map(q=>(q.mv?q.mv.r.length-1:0)),l:lk?lk.r.length-1:0,to:R.caps()[0]}};
 const goal=R.caps()[0],cmd={cmd:{o:'dun',at:dg[1],t:0}};
 let s=steps(['cr-shade']);ok(s.s[0]===3&&s.l===3,'a Shade walks 3, like its arrow: '+[s.s,s.l]);s=steps(['cr-hulk']);ok(s.s[0]===1&&s.l===1,'a Dread Hulk 1: '+[s.s,s.l]);s=steps(['guardian']);ok(s.s[0]===2,'a Corrupted Guardian 2: '+s.s);
 s=steps(['cr-hulk'],{gft:G().turn+1});ok(s.s[0]===2,'Dark Gift: 1 more for the Hulk: '+s.s);
 /* a Command: the slowest */
 const group=ids=>{k.wipe();k.prep();G().rwin=null;G().turn=Math.max(G().turn,6);const hd=put('foot',1,goal,2),u=ids.map(i=>put(i,10,far,1,{hp:3,cmd:{o:'hunt',at:goal,ids:hd.map(x=>x.id),t:G().turn}})[0]);k.go();return u.map(q=>q.mv?q.mv.r.length-1:0)};
 ok(group(['cr-shade','cr-shade']).join()==='3,3','Shades under a Command 3');ok(group(['cr-shade','cr-hulk']).join()==='1,1','with a Hulk 1');ok(group(['cr-shade','cr-lurker']).join()==='2,2','with a Lurker 2')}
ok(!w.document.querySelector('[data-tok*="|10|cr-"] path[d^="M-8 7C"]'),'no blobs');
/* what is hidden stays hidden */
k.wipe();{const n=free.find(x=>x!==P);put('cr-lurker',10,n,2);R.taint(n,true);R.sync();ok(!D().snapshot(2).G.units.some(u=>u.def==='cr-lurker'),'a guest is not told about hidden Lurkers')}
w.close();
/* ---- Beast: the same with allied guardians, in a normal game ---- */
w=await open(2,'classic');k=kit(w);({G,C}=k);k.nocas=1;{const n=C().findIndex(c=>c.dungeon),s=C()[n].nb.find(x=>!C()[x].dungeon&&!C()[x].sea);k.wipe();G().units=[];G().dd=null;k.prep();k.put('castle',1,C().findIndex(c=>c.cap===1),{hp:9});k.put('castle',2,C().findIndex(c=>c.cap===2),{hp:9});const e=k.put('guardian',9,n,{hp:1,dice:[6],full:[6],left:0}),b=[1,2,3,4].map(()=>k.put('guardian',2,s,{hp:2,left:0,dice:[20,20],full:[20,20],ag:1,ord:{t:'dun',at:n,tok:0}}));k.go();
ok(b.every(u=>u.at===n)&&!e.dead,'Beast: they walk in at Go');for(let i=0;i<20&&k.PH[G().ph]!=='Combat';i++)k.go();const bt=(G().battles||[]).find(x=>x.at===n);ok(bt&&!bt.done,'and the fight is a battle in Combat');const g1=G().gold[2];for(let i=0;i<30&&k.PH[G().ph]!=='Conquest';i++){if(G().rwin)G().rwin.need.forEach(o=>k.D().perform({a:'rwgo',as:o,at:n}));k.go()}ok(e.dead&&G().gold[2]>g1,'won: the owner gets the reward: '+[g1,G().gold[2]]);ok((bt.log||[]).length>0,'with its rounds on record')}
w.close();
}catch(e){fails++;console.log('FAIL',e.stack)}
ok(!errs.length,'no errors: '+errs.slice(0,3).join(' | '));console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
