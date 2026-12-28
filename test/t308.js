// Corruption (step 5): volunteering, the draw, the map without the god's homeland, every choice of the god's player and what is refused, all 20 spells.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const errs=[];
const lob=async(n,vol)=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.console.error=(...a)=>errs.push(String(a[0])+' '+(a[1]&&a[1].stack||a[1]||'').toString().slice(0,400))}}).window;await sleep(120);
 w.__CRPOP=1;w.document.getElementById('m-local').click();await sleep(10);w.document.querySelector('.crpb.cr').click();await sleep(20);
 const L=w.RealmDebug().NET.lobby;L.ms=n>6?'l':n>4?'m':'s';for(let k=1;k<=8;k++){L.cfg[k].off=k>n;L.cfg[k].dk=['','blood','stone','greed','nature','spark','smoke','fate','momentum'][k]}w.RealmDebug().perform({a:'newmap'});
 for(const k of vol)w.document.querySelectorAll('.crvol')[k-1].click();for(let k=1;k<=n;k++)L.cfg[k].rd=true;return w};
const go=async w=>{w.document.getElementById('l-start').click();await sleep(40);return w};
const kit=(w,g)=>{const D=()=>w.RealmDebug(),G=()=>D().G,C=()=>D().cells,R=w.RealmCr,cr=()=>G().cr,PH=w.RealmSim().PH;
 return {D,G,C,R,cr,PH,P:w.RealmGod,U:w.RealmGodUi,
  put:(def,owner,at,n=1,x={})=>{const o=[];for(let i=0;i<n;i++){const u=Object.assign({id:G().nid++,def,owner,at,hp:1,left:2},x);G().units.push(u);o.push(u)}return n===1?o[0]:o},
  at:(n,f)=>G().units.filter(u=>u.at===n&&!u.dead&&(!f||f(u))),
  wipe:()=>{G().units=G().units.filter(u=>u.def==='castle'||u.def==='cr-heart'||u.def==='cr-god');G().battles=[]},
  god:it=>D().perform(Object.assign({a:'crgod',as:g},it)),
  see:v=>{const s=w.document.getElementById('actsel');s.value=v===10?String(100+g):String(v);s.dispatchEvent(new w.Event('change'));D().api.render()},
  next:()=>D().perform({a:'next',as:g===1?2:1}),
  to:async function(ph,sub){w.RealmSim().quiet(true);for(let i=0;i<120;i++){const p=PH[G().ph];if(i&&p===ph&&(!sub||(ph==='Move'?G().ms:G().cs)===sub)){w.RealmSim().quiet(false);return true}this.wipe();if(ph==='Move'){const t=g===1?2:1;this.put('foot',t,C().findIndex(c=>c.cap===t))}G().cards.chc={};(G().tr.hand||[]).forEach(q=>(q||[]).forEach(z=>{if(z&&!z.k)z.k='x'}));if(G().cr.run)G().cr.run=null;if(G().cr.barg)G().cr.barg=null;if(G().cr.ppk&&!G().cr.ppk.id)this.god({c:'part',id:w.RealmParts.score(G().cr.ppk.r)[0].id});const e=this.next();if(i%8===7)await sleep(1)}console.log('FAIL-TO',ph,sub,G().turn,PH[G().ph],G().ms,G().cs);return false}}};
(async()=>{try{
/* nobody volunteers, one alone */
{const w=await lob(1,[1]);ok(/2 players or more/.test(w.document.getElementById('l-god').textContent),'one player cannot be the god: '+w.document.getElementById('l-god').textContent);await go(w);ok(w.RealmDebug().G.cr&&!w.RealmDebug().G.cr.gp,'the game plays the god then');w.close()}
/* the draw is fair */
{const w=await lob(3,[1,3]);ok(/2 volunteers/.test(w.document.getElementById('l-god').textContent),'the lobby says it');const L=w.RealmDebug().NET.lobby,sd=JSON.stringify(w.RealmDebug().cells.map(c=>c.cap||0));await go(w);const g=w.RealmDebug().G.cr.gp;ok(g&&(g.k===1||g.k===3),'one of the two is the god: '+(g&&g.k));ok(w.RealmDebug().G.off[g.k]&&!w.RealmDebug().cells.some(c=>c.cap===g.k||c.owner===g.k),'without a kingdom');ok(w.RealmDebug().cells.filter(c=>c.cap).length===2,'two capitals');ok(w.RealmDebug().G.cr.n===2&&w.RealmDebug().G.cr.hearts.length===2,'counted for two: '+w.RealmDebug().G.cr.hearts.length+' Hearts');w.close()}
const w=await go(await lob(4,[3])),k=kit(w,3);const {G,C,R,cr,D,PH,P,U,god}=k;
ok(cr().gp.k===3&&P.on(),'seat 3 plays the god');ok(cr().hearts.length&&PH[G().ph]!=='Draw','the game waits in '+PH[G().ph]);
/* Setup: kinds */
k.see(10);ok(w.document.body.classList.contains('crgodp'),'the dark theme');ok(w.document.querySelectorAll('#crgod .crgr button').length===cr().hearts.length,'a button for each Heart');
const h0=cr().hearts.map(h=>h.kd);ok(!god({c:'heart',i:0,kd:h0[1]})&&cr().hearts[0].kd===h0[1]&&cr().hearts[1].kd===h0[0],'two Hearts trade kinds');
const free=Object.keys(R.kinds).find(x=>!h0.includes(x));ok(!god({c:'heart',i:0,kd:free})&&cr().hearts[0].kd===free,'a free kind');ok(new Set(cr().hearts.map(h=>h.kd)).size===cr().hearts.length,'all different');ok(!!god({c:'heart',i:9,kd:free}),'no such Heart');
k.see(1);const bt=w.document.getElementById('crbar').innerHTML;ok(/🖤/.test(bt)&&!bt.includes(R.kinds[free].ic),'the team sees closed Hearts');ok(!w.document.getElementById('crgod'),'and no panel');
const sn=()=>JSON.parse(JSON.stringify(D().snapshot(1))).G.cr;ok(sn().hearts.every(x=>x.kd==='shut'),'nor does a snapshot tell');ok(JSON.parse(JSON.stringify(D().snapshot(3))).G.cr.hearts[0].kd===free,'the god’s does');
ok(typeof D().perform({a:'crgod',as:1,c:'heart',i:0,kd:free})==='string','others cannot choose');ok(typeof D().perform({a:'buy',as:3,def:'foot',zone:0})==='string','the god has no other actions');
/* Draw: the glow */
await k.to('Draw');ok(cr().hearts[0].kd===free&&sn().hearts[0].kd===free,'open when Setup ends');ok(cr().fxq.some(e=>e.k==='open'),'they crack open together');
ok(sn().next.length===0&&cr().next.length>0,'the glow is secret in Draw');const fr=cr().next[0],tos=P.glowTo(fr);ok(tos.length>0&&!tos.includes(fr),tos.length+' spaces for the glow');
ok(!god({c:'glow',from:fr,to:tos[tos.length-1]})&&cr().next.includes(tos[tos.length-1])&&!cr().next.includes(fr),'moved');ok(typeof god({c:'glow',from:fr,to:tos[0]})==='string','only from a glowing space');const far=C().findIndex((c,n)=>c.cap);ok(typeof god({c:'glow',from:cr().next[0],to:far})==='string','not anywhere');
const want=cr().next.slice().sort().join();R.taint&&R.may;await k.to('Move','prep');ok(cr().next.slice().sort().join()===want,'it stays: '+cr().next+' / '+want);ok(sn().next.length>0,'the team sees it after Draw');
await k.to('Draw');ok(want.split(',').every(n=>cr().cor[n]||k.at(+n,u=>u.owner!==10).length),'and spreads there '+want);
/* spells: every one, cast through the screen's own questions with the first answers */
const team=C().map((c,n)=>n);const cor=()=>Object.keys(cr().cor).map(Number).filter(n=>!C()[n].dungeon&&!C()[n].cap&&!cr().hearts.some(h=>h.at===n));
R.kinds.none={n:'none',ic:'?',on:'',off:''};k.wipe();for(let i=0,l=0;i<C().length&&l<30;i++){const c=C()[i];if(!c.sea&&!c.dungeon&&!c.cap&&!cr().cor[i]){R.taint(i,true);l++}}
const steps={go:['Move','prep'],fight:['Combat','prep'],draw:['Draw'],conq:['Conquest'],recruit:['Recruit']};
const spells=Object.keys(R.spells);ok(spells.length===20,'20 spells');
const setup=id=>{while(cr().barg)D().perform({a:'crbarg',as:w.RealmBargain.who(),y:0});cr().cast=null;cr().peak=id==='bargain'?9999:0;k.wipe();const c=cor();cr().mana=60;cr().sp=null;cr().run=null;k.put('cr-shade',10,c[0],12);k.put('cr-hulk',10,c[1],1,{hp:3});k.put('cr-watcher',10,c[1]);const free=c.filter(n=>n!==c[0]&&n!==c[1]);k.put('foot',1,free[0],6);k.put('fighter',2,free[1]||free[0],3);cr().dead=[{n:c[2],o:1,t:G().turn},{n:c[2],o:1,t:G().turn},{n:c[2],o:1,t:G().turn}].concat(cr().dead||[]);if(/^(star|judge)$/.test(id)){const o=C().findIndex((c,n)=>!c.sea&&!c.dungeon&&!k.at(n).length&&!R.near(n,3).some(z=>C()[z].cap));k.put('fighter',2,o,5)}};
for(const st of ['draw','go','fight','conq','recruit']){const l=spells.filter(id=>R.spells[id].m.includes(st));if(!l.length)continue;
 await k.to(...steps[st]);
 for(const id of l){setup(id);const H=cr().hearts;H.forEach(x=>x.kd='none');
  if(R.spells[id].omen&&!H.some(x=>x.dead)){ok(/broken Heart/.test(P.no(id,P.look())),id+': an Omen needs a broken Heart');H[H.length-1].dead=1}
  if(id==='judge'&&cr().god.st!=='walk')R.wake();
  if(id==='rotb'){const r=H.find(x=>x.kd==='rot');if(r&&r.dead)r.kd='maw'}
  const L=P.look(),no=P.no(id,L);if(no){ok(false,id+' in '+st+': '+no);continue}
  const v=[];let x,g=0;while((x=P.next(id,P.look(),v))&&x&&g++<8){if(x.q.more&&v.length>=2)break;v.push(x.q.sp?x.o[0]:x.o[0].v)}
  const m0=cr().mana,run0=cr().cnt||0,e=god({c:'cast',id,v});ok(!e&&cr().mana<=m0-0&&(cr().cnt||0)===run0+1,id+' in '+st+' '+JSON.stringify(v)+(e?' '+e:''));
  if(!R.spells[id].omen&&id==='grasp'||id==='swallow'||id==='gift'){setup(id);const a=god({c:'cast',id,v:v}),b=god({c:'cast',id,v:v});ok(!a||!b,id+': more than once a turn ('+(a||'')+'|'+(b||'')+')')}
  if(R.spells[id].omen)ok(/One Omen/.test(P.no(id,P.look())),'one Omen at a time');
  setup(id);ok(typeof god({c:'cast',id,v:[far,far,far]})==='string'||!P.next(id,P.look(),[]),id+': a wrong target is refused');cr().mana=0;ok(P.no(id,P.look())==='Not enough mana'||R.cost(id)===0,id+': no mana');cr().mana=60;cr().sp=null;
  for(const x of H)if(x===H[H.length-1])x.dead=0;delete H[H.length-1].dead}}
ok(cr().cnt>20,'the game’s limits do not hold');
/* a spell of another step */
await k.to('Draw');cr().mana=60;ok(/Plan|Move|Combat/.test(String(god({c:'cast',id:'grasp',v:[]}))),'wrong step: '+god({c:'cast',id:'grasp',v:[]}));
/* Recruit */
await k.to('Recruit');k.wipe();cr().gq=null;cr().mana=11;const sp=P.spots(),fsh=P.shLeft();let old=k.G().units.filter(u=>u.def==='cr-shade'&&!u.dead).length;ok(sp.length>2&&fsh>0,sp.length+' spaces, '+fsh+' free Shades');
ok(!god({c:'put',d:'cr-lurker',at:sp[0]})&&!god({c:'put',d:'cr-hulk',at:sp[1]})&&P.left()===3,'mana left: '+P.left());ok(/mana/.test(god({c:'put',d:'cr-hulk',at:sp[1]})),'too dear');ok(typeof god({c:'put',d:'cr-lurker',at:far})==='string','not at a capital');
ok(!god({c:'put',d:'cr-shade',at:sp[2],n:1})&&P.shLeft()===fsh-1,'a Shade');ok(!god({c:'drop',i:1})&&P.left()===8,'the Hulk taken back');ok(!sn().gq,'the team is not told');ok(!k.at(sp[0],u=>u.def==='cr-lurker').length,'nothing stands there yet');
const cast=Object.keys(R.spells).find(id=>R.spells[id].m.includes('recruit')&&!P.no(id,P.look()));const wy=P.wyNo();ok(G().turn+1>=5?!wy:/turn/.test(wy),'Wyrm: '+(wy||'can be announced'));
if(!wy){ok(!god({c:'put',d:'cr-wyrm',at:cr().hearts[0].at}),'announced');}
k.see(10);ok(w.document.querySelectorAll('.crchip').length>=2&&w.document.getElementById('crgq'),'the chosen list, also on the map');const tip=U.tip({});ok(tip&&tip.t&&tip.w,'a tip: '+(tip&&tip.t+' '+tip.w));if(tip){ok(!god(Object.assign({},tip.it)),'it can be done');const nS=()=>k.G().units.filter(u=>u.def==='cr-shade'&&!u.dead).length,s0=nS();while(cr().barg)D().perform({a:'crbarg',as:w.RealmBargain.who(),y:0});old+=nS()-s0;ok(!cr().run,'the step goes on after a contract')}
const t0=G().turn;k.next();ok(PH[G().ph]!=='Recruit','on to '+PH[G().ph]);ok(k.at(sp[0],u=>u.def==='cr-lurker').length===1&&!k.G().units.some(u=>u.def==='cr-hulk'&&!u.dead),'the Lurker is there, the Hulk is not');ok(k.G().units.filter(u=>u.def==='cr-shade'&&!u.dead&&sp.includes(u.at)).length-old===fsh,'all free Shades came: '+k.G().units.filter(u=>u.def==='cr-shade'&&!u.dead).length+' of '+fsh);
if(!wy)ok(cr().omen&&cr().omen.at===cr().hearts[0].at,'everyone sees the Wyrm coming');
/* the attack */
await k.to('Move','prep');k.wipe();if(cr().god.st!=='walk')R.wake();R.godPlan();await k.to('Recruit');k.see(10);const ab=[...w.document.querySelectorAll('#crgod .atk button')];ok(ab.length===4,'four attacks');const en=ab.filter(b=>!b.disabled);en[en.length-1].click();ok(cr().god.atk.k===en[en.length-1].dataset.id&&cr().god.atk.t===G().turn+1,'chosen: '+cr().god.atk.k);ok(!sn().god.atk,'secret until Recruit is over');k.see(1);ok(/The god chooses/.test(w.document.getElementById('crbar').textContent),'the bar says so');const kk=cr().god.atk.k;k.next();ok(sn().god.atk&&sn().god.atk.k===kk,'then everyone sees it');
/* picking on the map */
k.see(10);await k.to('Draw');k.see(10);cr().mana=30;U.book(true);ok(w.document.querySelectorAll('#crbook .crbt').length===20,'20 tiles');const dr=[...w.document.querySelectorAll('#crbook .crbt:not(:disabled)')].map(b=>b.dataset.id);ok(dr.length>0,'castable: '+dr);
if(dr.length){U.cast(dr[0]);const c0=cr().cnt;for(let i=0;i<6&&U.pick;i++){const now=w.document.querySelector('#crask .pri');if(now){now.click();break}const p=U.pick;if(p.o)w.document.querySelector('.crako button').click();else{ok(!!w.document.getElementById('crpick'),'lit spaces');D().api.select?D().api.select(+Object.keys(p.ok)[0]):U.cell(+Object.keys(p.ok)[0])}}ok(!U.pick&&cr().cnt===c0+1,'cast from the book by clicks')}
/* giving up */
ok(!!w.document.getElementById('crquit'),'a button to give up');const cg=god({c:'quit'});ok(!cg&&!P.on()&&cr().gp.out,'given up');ok(typeof god({c:'glow',from:cr().next[0],to:0})==='string','nothing left to choose');await k.to('Recruit');ok(!w.document.getElementById('crgod'),'no panel');k.next();ok(G().turn>0,'the game goes on');
w.close();
console.log(errs.length?'ERRS '+[...new Set(errs)].slice(0,6).join('\n'):'no errors');if(errs.length)fails++;
}catch(e){fails++;console.log('CRASH',e.stack)}
console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
