// Corruption (step 4), more about champions: Slip away, the Maelstrom among minions, Truce and other cards, the game playing one, just watching, giving up and an online seat.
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
  to:async(ph,t)=>{w.RealmSim().quiet(true);for(let i=0;i<200;i++){if(PH[G().ph]===ph&&(t===undefined||G().turn>=t)){w.RealmSim().quiet(false);return true}G().cards.chc={};(G().tr.hand||[]).forEach(h=>(h||[]).forEach(q=>{if(q&&!q.k)q.k='x'}));G().units=G().units.filter(u=>u.owner!==10||u.chm||/heart|god|guardian/.test(u.def)&&!u.crg);D().perform({a:'next',as:1});if(i%10===9)await sleep(1)}console.log('FAIL-TO',ph,t,G().turn,PH[G().ph],G().ms,D().perform({a:'next',as:1}),JSON.stringify([G().win.over,G().amokQ,G().cr.run,G().cards.chc,(G().battles||[]).filter(b=>!b.done).length]));return false}};return K};
const fall=async(w,k,n)=>{await k.to('Move');k.G().units.find(u=>u.def==='castle'&&u.at===k.cap(n)).owner=10;k.R.check();k.D().api.render()};
(async()=>{try{
const w=await open(4),k=kit(w),{G,C,R,cr,D,PH}=k,CH=w.RealmChamp;cr().hearts.forEach(h=>h.kd='none');R.kinds.none={n:'none',ic:'?',on:'',off:''};
const u=q=>CH.unit(q),s=q=>CH.seat(q),only=()=>{G().units=G().units.filter(x=>x.def==='castle'||/heart|god/.test(x.def)||x.chm);G().battles=[];G().rwin=null;G().pend=null};
const P=(o)=>D().perform(o);
await fall(w,k,2);await fall(w,k,3);
P({a:'crchamp',as:2,id:'infiltrator'});ok(/already/.test(P({a:'crchamp',as:3,id:'infiltrator'})),'one of each');P({a:'crchamp',as:3,id:'maelstrom'});ok(s(3).id==='maelstrom','another one is fine');
await k.to('Move',G().turn+1);ok(u(2)&&u(3),'the two rise');
/* seen by the team only when it is not hidden */
only();const far=k.land((c,n)=>!k.at(n).length&&R.near(n,1).every(q=>!k.at(q,x=>x.owner!==10).length));u(2).at=far;const has=q=>D().snapshot(q).G.units.some(x=>x.chm===2);ok(R.hid(u(2))&&!has(1),'the hidden Infiltrator is on no screen of the team');ok(has(3),'the other champions see it');
const f1=k.put('foot',1,far);ok(has(1),'seen while an enemy unit is in its space');
/* slip away */
G().units=G().units.filter(x=>x!==f1);G().ph=PH.indexOf('Combat');G().cs='strike';k.put('foot',1,far,6);const mn=k.put('cr-shade',10,far,2);u(2).hp=20;u(2).mhp=20;D().api.startBattles();const b=G().battles.find(q=>q.at===far&&!q.done);b.round=1;b.rs=null;const op=w.RealmIf?w.RealmIf.opts(b,2):C()[far].nb;let e='x',to;for(const n of C()[far].nb){e=P({a:'slip',as:2,at:far,dest:n});if(!e){to=n;break}}
ok(!e&&u(2).at===to&&mn.every(m=>m.at===far),'it slips out alone: '+e+' '+to);
/* the Maelstrom: the team is silenced and surged, minions are not */
only();u(3).at=far;u(3).left=2;const ft=k.put('foot',1,far),sh=k.put('cr-shade',10,far);const sil=x=>D().api.hasSt?D().api.hasSt(x,'Silenced'):w.RealmElite&&w.RealmElite.silenced?w.RealmElite.silenced(x):null;ok(sil(ft)&&!sil(sh),'it Silences the team, not the minions '+[sil(ft),sil(sh)]);
/* cards */
only();const vb=PH.indexOf('Move');G().ph=vb;u(3).at=far;
G().fx.truce=G().fx.truce||[];
/* the game plays a champion without a player */
G().bot=G().bot||{};G().bot[3]=3;only();const b0=u(3).at;ok(!CH.here(3),'nobody sits behind it');G().ms='prep';G().plans=[];u(3).left=2;delete u(3).crm;CH.play(3);ok(u(3).at===b0&&G().plans.length===1,'it plans like everyone');G().ms='move';w.RealmPlanRun.run();ok(u(3).at!==b0,'the game moves it: '+b0+' to '+u(3).at);ok(!C()[u(3).at].dungeon,'not into a dungeon');
CH.keep();ok(CH.waits(2)&&!CH.waits(3),'the team waits for people only');
only();u(3).at=far;hit3();function hit3(){G().units=G().units.filter(x=>x!==u(3))}CH.keep();ok(s(3).st==='dead','it dies');only();ok(await k.to('Move',s(3).back),'on to turn '+s(3).back);ok(u(3)&&u(3).def==='maelstrom','and returns by itself');
/* watching, and giving up online: the land falls, the seat stays and picks */
w.close();{const w=await open(4),k=kit(w),{G,C,R,cr,D,PH}=k,CH=w.RealmChamp,u=q=>CH.unit(q),s=q=>CH.seat(q),P=o=>D().perform(o);
await fall(w,k,4);ok(P({a:'crchamp',as:4,watch:1})===''&&s(4).st==='watch'&&!!P({a:'crchamp',as:4,id:'hydra'}),'just watching is for good');await k.to('Move',G().turn+1);ok(!u(4),'the watcher does not rise');
const N=D().NET;N.role='host';N.conns=[];N.conns[3]={open:true,send(){}};N.seats=[null,'A','B','E','','','','',''];await k.to('Move');const n0=cr().fallen.length;const ce=P({a:'concede',as:3});ok(cr().fallen.length===n0+1&&s(3).st==='pick'&&!G().units.some(x=>x.owner===3),'giving up: the kingdom falls and picks a champion '+JSON.stringify(s(3)));ok(!cr().ch[3].id,'nothing is picked yet');ok(N.seats[3]==='E','it keeps its place');
N.conns=[];N.role='solo';w.close();}
console.log(errs.length?'ERRS '+[...new Set(errs)].slice(0,6).join('\n'):'no errors');if(errs.length)fails++;
}catch(e){fails++;console.log('CRASH',e.stack)}
console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
