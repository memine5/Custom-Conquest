// Request KX: the new sounds of units, battles, dice, map, turns, gold and menus in the real game: they belong to the right moment, the hit lands with the picture, at most three moves at once, of others only the hit,
// switches off or nothing ready = the sounds of before. PHONE=1 = as a phone slowed down 4 times; prints how smoothly it runs (with and without the new sounds). ONLY=fight,boss,small,offs
const pw=require('playwright'),{openGame}=require('./solo');
(async()=>{let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)},PHONE=process.env.PHONE,ONLY=(process.env.ONLY||'fight,boss,small,offs').split(',');
const b=await pw.chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined,args:['--autoplay-policy=no-user-gesture-required']});
const open=async(ph)=>{const p=await openGame(b,Object.assign({deck:'spark',deck2:'stone',ph},PHONE?{w:844,h:390,ctx:{isMobile:true,hasTouch:true}}:{}));
if(PHONE){const c=await p.context().newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:4})}
await p.evaluate(()=>{const s=RealmSettings.st;s.cscn=s.ddeal=s.dcard=s.dscr=s.enh=true;s.gest=true;window.__NODECK=window.__NOSCENE=window.__NOHQ=false;RealmSound.setOn(true);s.on=true;
 window.LOG=[];const Q=RealmHQ.st,T=window.T0=performance.now();Q.log.push=function(x){LOG.push([Math.round(performance.now()-T),x]);return Array.prototype.push.call(this,x)};
 window.put=(L,at)=>{const G=RealmDebug().G;for(const [d,o,n,x] of L)for(let i=0;i<n;i++)G.units.push(Object.assign({id:G.nid++,def:d,owner:o,at,hp:1,left:0},x||{}))};
 window.near=k=>{const c=RealmDebug().cells,cap=c.findIndex(x=>x&&x.cap===k);return c[cap].nb.find(n=>c[n]&&!c[n].sea&&!c[n].dungeon)};
 window.ready=async(ms)=>{const t=Date.now();while(Date.now()-t<ms){if(!Q.q.length&&!Q.job&&Object.keys(Q.b).length>5)break;await new Promise(r=>setTimeout(r,200))}return Date.now()-t}});
return p};
const errs=async(p,k)=>{const e=await p.evaluate(()=>[RealmHQ.st.err,RealmSoundWorld.st.err,RealmFigBattle.st.err,RealmAbil.st.err].map(x=>x&&(x.stack||x.message)).filter(Boolean));ok(!p.errs.length&&!e.length,k+': no errors '+p.errs.slice(0,2)+e.slice(0,2))};
const fight=async(off,mine)=>{const p=await open('Move'),k=off?'fight, sounds of before':mine?'fight':'fight of others';
 const R=await p.evaluate(async([off,mine])=>{if(off)window.__NOHQ=1;const D=RealmDebug(),G=D.G,at=near(1);if(!mine){const c0=window.RealmSoundWorld;window.__OTH=1}
  put([['hydra',1,1],['foot',1,4],['rogue',2,3],['monster',2,1],['dragon',2,1,{hp:2}],['wizard',1,2]],at);D.perform({a:'zz'});
  const wait=await ready(off?1500:38000),Q=RealmHQ.st,b0={made:Object.keys(Q.b).length,want:RealmHQ.hands().length,mem:+(Q.mem/1e6).toFixed(1),cap:RealmHQ.cap()/1e6,wait};LOG.length=0;const m0=Q.made,w0=RealmHQ.want;let wt=0;
  let fr=[],l=performance.now(),on=1;(function f(){const n=performance.now();fr.push(n-l);l=n;if(on)requestAnimationFrame(f)})();
  for(let i=0;i<14&&!document.getElementById('arena');i++){D.perform({a:'next',as:1});await new Promise(r=>setTimeout(r,500))}
  const t1=Date.now();let q=0;while(Date.now()-t1<40000&&q<15){const o=document.querySelector('.arpkopt');if(o)o.dispatchEvent(new MouseEvent('click',{bubbles:true}));const g=document.querySelector('.ftgo');if(g&&g.offsetParent)g.click();q=document.getElementById('arena')?0:q+1;await new Promise(r=>setTimeout(r,100))}
  on=0;await new Promise(r=>setTimeout(r,1200));fr.sort((a,b)=>b-a);return{b0,log:LOG,last:RealmLast.st.log.length,mem:Q.mem,cap:RealmHQ.cap(),fps:Math.round(1000*fr.length/fr.reduce((a,b)=>a+b)),made:Q.made-m0,worst:fr.slice(0,3).map(Math.round)}},[off,mine]);
 const L=R.log.map(x=>x[1]),n=f=>L.filter(x=>f.test(x)).length,olds=L.filter(x=>/^old/.test(x));
 console.log(k,JSON.stringify(R.b0),'fps',R.fps,'mixed meanwhile',R.made,'longest stops',R.worst.join(),'| new',L.length-olds.length,'before',olds.join(' '));if(process.env.V)console.log(R.log.map(x=>x.join(' ')).join('\n'));
 const t=f=>{const x=R.log.filter(q=>f.test(q[1])).pop();return x?x[0]+(+(/@(-?\d+)/.exec(x[1])||[])[1]||0):0};if(!off)ok(t(/battle-(won|lost|none)/)>t(/-(atk|last)\|/),k+': the result comes after the last attack');
 if(off)ok(!L.length&&R.last>2,k+': nothing new plays');
 else{ok(R.b0.made>=R.b0.want*.8||R.mem>R.cap*.6,k+': what it needs is ready before');ok(R.mem<=R.cap,k+': within the limit');ok(n(/^units\/\w+-(atk|last)\|hit/)>=3,k+': hits '+n(/^units\/\w+-(atk|last)\|hit/));ok(n(/\|pre/)>=3,k+': the swing before them');ok(n(/-die/)>=1,k+': falls '+n(/-die/));ok(n(/^units\/dice-\d/)>=1&&n(/^units\/dice-(hit|miss)/)>=1,k+': dice');ok(n(/^units\/(mom-clash|battle-)/)>=2,k+': start and end');ok(olds.length<=2,k+': hardly any sound of before '+olds)}
 await errs(p,k);await p.close();return R};
if(ONLY.includes('fight')){const [a,z]=PHONE?[await fight(0,1),await fight(1,1)]:await Promise.all([fight(0,1),fight(1,1)]);console.log('frames a second: new '+a.fps+', before '+z.fps)}
if(ONLY.includes('boss')){const p=await open('Move');
 const R=await p.evaluate(async()=>{const D=RealmDebug(),G=D.G,C=D.cells,cap=C.findIndex(x=>x&&x.cap===2),Q=RealmHQ.st;G.units=G.units.filter(u=>u.at!==cap||u.def==='castle');G.units.forEach(u=>{if(u.at===cap)u.hp=1});
  put([['boss-oath',1,1,{hp:20,mhp:20}],['archmage',1,1,{hp:3,school:'evo'}],['general',1,1,{hp:3}],['priest',1,2],['foot',2,3]],cap);D.perform({a:'zz'});await ready(30000);LOG.length=0;
  for(let i=0;i<14&&!document.getElementById('arena');i++){D.perform({a:'next',as:1});await new Promise(r=>setTimeout(r,500))}
  const t1=Date.now();let q=0;while(Date.now()-t1<45000&&q<25){const o=document.querySelector('.arpkopt');if(o)o.dispatchEvent(new MouseEvent('click',{bubbles:true}));const g=document.querySelector('.ftgo');if(g&&g.offsetParent)g.click();q=document.getElementById('arena')?0:q+1;await new Promise(r=>setTimeout(r,100))}return LOG.map(x=>x[1])});
 console.log('boss',R.join(' '));ok(R.some(x=>/^units\/oath-(atk|last)\d?\|hit/.test(x)),'boss: its attack');ok(R.some(x=>/castle-(taken|die|def|atk|last)|mom-capital/.test(x)),'boss: the castle');ok(R.filter(x=>/^old/.test(x)).length<3,'boss: hardly any sound of before '+R.filter(x=>/^old/.test(x)));await errs(p,'boss');await p.close()}
if(ONLY.includes('small')){const p=await open('Move');
 const R=await p.evaluate(async()=>{const D=RealmDebug(),G=D.G,c=D.cells,W=RealmSoundWorld,O={},Q=RealmHQ.st,take=async(k,f,ms)=>{LOG.length=0;Q.last={};await f();await new Promise(r=>setTimeout(r,ms||500));O[k]=LOG.map(x=>x[1])};
  const at=near(1),U=['foot','fighter','wizard','monster','rogue','priest'];put(U.map(u=>[u,1,1,{left:3,hp:3}]),at);D.perform({a:'zz'});await ready(40000);
  O.sig=RealmHQ.hands().length;
  await take('click',()=>{const x=document.querySelector('#ovbtn');x&&x.click()},400);await take('close',()=>{const x=[...document.querySelectorAll('.ov:not([hidden]) button')].find(z=>/close|✕|×/i.test(z.textContent+z.className+z.id));x&&x.click()},400);
  // six kinds set off at once
  const to=c[at].nb.find(n=>!c[n].sea&&!c[n].dungeon&&!c[n].cap);for(let i=0;i<3&&G.ms!=='move';i++){D.perform({a:'next',as:1});await new Promise(r=>setTimeout(r,300))}
  await take('moves',async()=>{const ids={};G.units.filter(u=>u.at===at&&u.owner===1).forEach(u=>{u.left=3;ids[u.id]=1});O.err=D.perform({a:'move',ids,to,atk:0})||'';O.mv=G.mvseq},2500);
  const s=W.snd;
  await take('turn',()=>s.ui.phase('Combat'));await take('gold',()=>s.ui.goldUp(10));await take('pay',()=>s.ui.goldDown());await take('lock',()=>s.ui.lock());await take('flag',()=>s.mv.flag(3),900);await take('event',()=>s.ev.frost(0),1600);await take('capital',()=>W.mom('capital','new'),1500);await take('clash',()=>W.mom('banner',500),900);await take('come',()=>RealmDebug(),10);
  RealmSettings.st.dscr=false;await take('clickoff',()=>s.uim.click());RealmSettings.st.dscr=true;RealmSettings.st.enh=false;await take('flagoff',()=>s.mv.flag(1));RealmSettings.st.enh=true;RealmSettings.st.kinds.ui=false;await take('kindoff',()=>document.querySelector('#ovbtn').click());RealmSettings.st.kinds.ui=true;return O});
 if(process.env.V)console.log(JSON.stringify(R,null,1));const h=(k,f)=>(R[k]||[]).some(x=>f.test(x));
 ok(h('click',/^units\/ui-spark-open/),'a pop-up opens with the material of the deck '+R.click);ok(h('close',/^units\/ui-spark-(close|click)/),'and closes '+R.close);
 const M=(R.moves||[]).filter(x=>/-mv/.test(x));ok(M.length>=2&&M.length<=3,'six kinds walk: three are heard at most '+R.err+' '+R.moves);
 ok(h('turn',/turn-combat/),'phase '+R.turn);ok(h('gold',/gold-up2/),'gold '+R.gold);ok(h('pay',/gold-pay/),'paying');ok(h('lock',/^spark\/pick/),'locking in = the sound of the deck '+R.lock);ok(h('flag',/map-spaces/),'flags '+R.flag);ok(h('event',/ev-frost/),'map event '+R.event);ok(h('capital',/mom-capital1/),'a capital falls '+R.capital);ok(h('clash',/mom-clash/),'the blades '+R.clash);
 ok(!R.clickoff.length&&!R.flagoff.length&&!R.kindoff.length,'switches off: nothing new '+R.clickoff+R.flagoff+R.kindoff);await errs(p,'small');await p.close()}
if(ONLY.includes('offs')){const p=await open('Recruit');
 const R=await p.evaluate(async()=>{const D=RealmDebug(),G=D.G,Q=RealmHQ.st,O={},c=D.cells,cap=c.findIndex(x=>x&&x.cap===1);G.gold[1]=60;D.perform({a:'zz'});await ready(30000);LOG.length=0;Q.last={};O.err=D.perform({a:'buy',def:'foot',at:cap,as:1})||'';await new Promise(r=>setTimeout(r,2500));O.buy=LOG.map(x=>x.join(' '));return O});
 ok(R.buy.some(x=>/foot-come/.test(x)),'a unit that is bought '+R.err+' '+R.buy);await errs(p,'buy');await p.close()}
await b.close();console.log(bad?'FAILS '+bad:'PASS');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
