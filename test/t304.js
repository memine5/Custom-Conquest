// Corruption (step 4): the four difficulties (HP of Hearts and the god, mana limit, free Shades, the lobby), every way to score, and the table at the end.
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
  to:async(ph,t)=>{w.RealmSim().quiet(true);for(let i=0;i<200;i++){if(PH[G().ph]===ph&&(t===undefined||G().turn>=t)){w.RealmSim().quiet(false);return true}G().cards.chc={};(G().tr.hand||[]).forEach(h=>(h||[]).forEach(q=>{if(q&&!q.k)q.k='x'}));G().units=G().units.filter(u=>u.owner!==9||u.chm||/heart|god|guardian/.test(u.def)&&!u.crg);D().perform({a:'next',as:1});if(i%10===9)await sleep(1)}console.log('FAIL-TO',ph,t,G().turn,PH[G().ph],G().ms,D().perform({a:'next',as:1}),JSON.stringify([G().win.over,G().amokQ,G().cr.run,G().cards.chc,(G().battles||[]).filter(b=>!b.done).length]));return false}};return K};
const fall=async(w,k,n)=>{await k.to('Move');k.G().units.find(u=>u.def==='castle'&&u.at===k.cap(n)).owner=9;k.R.check();k.D().api.render()};
(async()=>{try{
/* the four levels */
const WANT={easy:[19,.75,-2,4],normal:[25,1,0,3],hard:[32,1.25,2,3],night:[38,1.5,4,2]};
for(const id of Object.keys(WANT)){const x=await open(4,{set:{crd:id}}),k=kit(x),{cr,R,G}=k,W=WANT[id];
 ok(cr().d===id&&cr().hearts.every(h=>h.mhp===W[0]),id+': Hearts have '+W[0]+' HP: '+cr().hearts.map(h=>h.mhp));
 ok(R.manaMax()===12+W[2],id+': mana limit '+R.manaMax());
 k.wipe();cr().mana=0;const n=Object.keys(cr().cor).length;R.recruit();ok(k.n('cr-shade')===Math.floor(n/W[3]),id+': '+k.n('cr-shade')+' free Shades for '+n+' spaces');
 cr().hearts.slice().forEach(h=>k.brk(h));R.wake();const g=G().units.find(u=>u.def==='cr-god');ok(g&&g.hp===Math.ceil(90*W[1]),id+': the god has '+(g&&g.hp)+' HP');
 ok(R.manaMax()===20+W[2],id+': 20 mana when it walks, plus or minus');x.close()}
/* the lobby */
{const x=await open(2),D=x.RealmDebug();x.close();const y=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(120);y.__CRPOP=1;y.document.getElementById('m-local').click();await sleep(10);y.document.querySelector('.crpb.cr').click();await sleep(20);
 const b=y.document.querySelectorAll('#l-dif .crdb');ok(b.length===4&&y.document.querySelector('.crdb.normal').getAttribute('aria-pressed')==='true','four buttons, Normal is preset');b[3].click();await sleep(10);ok(y.RealmDebug().NET.lobby.set.crd==='night'&&/50% more HP.*4 higher.*every 2/.test(y.document.querySelector('.crds').textContent),'Nightmare says what changes: '+y.document.querySelector('.crds').textContent);
 y.close();const z=await open(2,{classic:1});ok(!z.document.getElementById('l-dif'),'nothing of it in Classic');z.close()}
/* points */
let w=await open(4),k=kit(w);const {G,C,R,cr,D,PH}=k;cr().hearts.forEach(h=>h.kd='none');R.kinds.none={n:'none',ic:'?',on:'',off:''};const P=(s=1)=>Object.assign({},cr().pts[s]);await k.to('Combat');k.wipe();
const hit=(at,t,o=1)=>D().api.dealHit({u:{id:0,owner:o,def:'foot',at,hp:1},o,r:6,v:6,hit:true},t,{kill:[],cap:[]},1),f0=k.land((c,n)=>!k.at(n).length);
let q=k.put('cr-shade',9,f0);hit(f0,q);ok(P().m===1,'a minion destroyed: 1');
q=k.put('cr-hulk',9,f0,1,{hp:3});hit(f0,q);ok(P().m===1,'a hit alone gives nothing');hit(f0,q);hit(f0,q);ok(P().m===2,'its end does, once: '+P().m);
q=k.put('hydra',9,f0,1,{chm:3,hp:1});hit(f0,q,2);ok(P(2).w===1&&!P(2).m,'a champion defeated: '+JSON.stringify(P(2)));
const H=cr().hearts[0],hu=G().units.find(u=>u.id===H.uid);hit(H.at,hu);ok(P().h===1,'a hit on a Heart: 1');hu.hp=1;hit(H.at,hu,2);ok(P(2).h===1&&P(2).l===1,'the last one: '+JSON.stringify(P(2)));
const before=JSON.stringify(cr().pts);R.check();ok(JSON.stringify(cr().pts)===before,'the spaces of a broken Heart give nothing');
D().api.dealHit({u:{id:-5,owner:3,at:f0},o:3,r:6,v:6,hit:true},q=k.put('cr-shade',9,f0),{kill:[],cap:[]},1);ok(P(3).m===1,'a hit of a card counts for its player '+JSON.stringify(P(3)));
/* cleaning */
k.wipe();const cs=C().findIndex((c,n)=>!c.sea&&!c.dungeon&&!c.cap&&cr().cor[n]&&!k.at(n).length&&!cr().hearts.some(h=>h.at===n));k.put('foot',4,cs,3);R.conquest();R.conquest();ok(!cr().cor[cs]&&P(4).c>=1,'a space cleaned: '+JSON.stringify(P(4)));
/* gold */
G().gold[1]=100;for(const n of [5,5,13]){cr().gave={};D().perform({a:'crgold',as:1,to:2,n})}ok(P().g===23,'gold given is added up: '+P().g);
/* minions of a teammate and champions score nothing */
const sum=JSON.stringify(cr().pts);q=k.put('foot',1,f0);hit(f0,q,9);ok(JSON.stringify(cr().pts)===sum,'the god’s side scores nothing');
D().api.render();const tags=[...w.document.querySelectorAll('.crpt')].map(x=>x.textContent);ok(tags.length>=4&&tags[0]==='★ '+(P().m+P().h+2)&&P().h===1,'the Players card shows points: '+tags);
/* the end */
await fall(w,k,2);await k.to('Move',G().turn+1);cr().pts={1:{m:3},2:{h:20,g:19},3:{c:5,l:1},4:{}};for(const n of [3]){G().units.find(u=>u.def==='castle'&&u.at===k.cap(n)).owner=9}R.check();G().units.find(u=>u.def==='castle'&&u.at===k.cap(4)).owner=9;R.check();D().api.render();ok(G().win.over,'the corruption wins');
/* jsdom has no animations, so no end scene: the table alone (the whole screen: net/t_champ2) */
const bx=w.document.createElement('div');R.table(bx);const tb=bx.querySelector('.crrank');if(tb){const rows=[...tb.rows].map(r=>[...r.cells].map(c=>c.textContent));ok(rows.length===5&&rows[0].length===8,'four players, six kinds and the points');ok(/^👑/.test(rows[1][0])&&/Corrupted on turn \d+/.test(rows[1][0])&&rows[1][7]==='21','a corrupted player can wear the crown: '+rows[1]);ok(rows[2][7]==='15'&&rows[3][7]==='3'&&rows[4][7]==='0','in order: '+rows.slice(2).map(r=>r[7]))}
w.close();
console.log(errs.length?'ERRS '+[...new Set(errs)].slice(0,6).join('\n'):'no errors');if(errs.length)fails++;
}catch(e){fails++;console.log('CRASH',e.stack)}
console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
