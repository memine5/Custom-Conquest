// Request JF: plays every card's map effect (and the builds) with the map zoomed in; flags scale/rotate animations whose picture swings away from its place
const {chromium}=require('playwright'),path=require('path').resolve(__dirname,'../../build/realm-map.html');
const part=async(b,part,of)=>{const p=await (await b.newContext({viewport:{width:1300,height:900}})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>{window.__LOBFAST=true;window.__cid='boot'});await p.addInitScript(require('./cornerdet.js'));
await p.goto('file://'+path);await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('#m-local').click());await p.waitForTimeout(200);
await p.evaluate(()=>{const L=RealmDebug().NET.lobby;L.set.bosses=false;L.set.bigboss=false;for(let k=3;k<=8;k++)L.cfg[k].off=true;document.querySelectorAll('.rdy').forEach(x=>x.click());document.querySelector('#l-start').click()});await p.waitForTimeout(700);
await p.evaluate(()=>{const s=document.querySelector('#intro .iskip');s&&s.click()});await p.waitForTimeout(400);
const ids=await p.evaluate(()=>RealmCardTargets.all().concat(['stone-build-fort','stone-build-wall','stone-build-shield','stone-build-pontoon','stone-build-road']));
const mine=ids.filter((x,i)=>i%of===part);let n=0;
for(const id of mine){await p.evaluate(id=>{window.__cid=id;const D=RealmDebug(),G=D.G,C=D.cells;G.sandbox=true;const cap=C.findIndex(c=>c.cap===1),e=C.findIndex(c=>c.cap===2),nb=C[cap].nb.find(i=>!C[i].sea&&!C[i].dungeon),sea=C.findIndex(c=>c.sea);
 if(!G.units.some(u=>u.at===nb))for(const o of [1,2])for(let i=0;i<3;i++)G.units.push({id:G.nid++,def:'foot',owner:o,at:nb,hp:1,left:2});const u=G.units.find(u=>u.at===nb);
 const q=new Proxy({},{});['own','bat','bbat','gat','at','tat','dun','st_own','sl_wt','sl_dom','st_con','oa_en'].forEach(k=>q[k]=nb);q.sl_sea=sea;q.pl=q.bpl=2;q.auid=u.id;(window.specOf?specOf(id):[]).forEach(k=>{if(q[k]===undefined)q[k]=nb});
 G.cfx={t:'z'+Math.random(),cid:id,k:1,at:[nb,e],aff:[],sac:[],q:q,grp:null,x:{paths:[[nb,cap]],stars:[nb],cover:[nb],h:3,u:5}};D.api.render()},id);await p.waitForTimeout(330);n++}
await p.waitForTimeout(1500);const F=await p.evaluate(()=>window.__F);await p.close();return{n,F}};
/* a game that plays itself for a while: recruits, moves, landings, battles, captures, on a PC and on a phone */
const live=async(b,how)=>{const p=await(await b.newContext(how==='phone'?{viewport:{width:844,height:390},hasTouch:true,isMobile:true}:{viewport:{width:1300,height:900}})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>{window.__LOBFAST=true;window.__cid='live'});await p.addInitScript(require('./cornerdet.js'));await p.goto('file://'+path);await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('#m-local').click());await p.waitForTimeout(200);
await p.evaluate(()=>{const L=RealmDebug().NET.lobby;L.ms='s';for(let k=5;k<=8;k++)L.cfg[k].off=true;document.querySelectorAll('.rdy').forEach(x=>x.click());document.querySelector('#l-start').click()});await p.waitForTimeout(900);
await p.evaluate(()=>{const s=document.querySelector('#intro .iskip');s&&s.click();const G=RealmDebug().G;for(let k=1;k<=4;k++)G.gold[k]+=60;G.bot={1:'normal',2:'normal',3:'hard',4:'easy'}});await p.waitForTimeout(75000);
const F=await p.evaluate(()=>window.__F);console.log('ok live game on '+how+': turn '+await p.evaluate(()=>RealmDebug().G.turn));await p.close();return{n:0,F}};
(async()=>{const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined});const r=await Promise.all([0,1,2].map(i=>part(b,i,3)).concat(live(b,'pc'),live(b,'phone')));await b.close();
let n=0,bad=0;r.forEach(x=>{n+=x.n;for(const k in x.F){if(/\.fcell/.test(k)||/hue-rotate/.test(x.F[k].eg))continue;/* a colour turn, nothing moves */bad++;console.log('FAIL swings from the corner:',k,Object.keys(x.F[k].c).slice(0,8).join(','),x.F[k].eg)}});
console.log(n>250?'ok '+n+' effects played':'FAIL only '+n+' effects played');console.log(bad||n<=250?'FAILED':'ALL OK');process.exit(bad||n<=250?1:0)})();
