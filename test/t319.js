// Request JZ: Honeyed Terms and Whispering Glass ask with tiles, Grand Design links two stars, the Castle button works with a chosen space, Boons pick on the map, quick hits, Neutron Star for a whole constellation, minions prefer land, corruption is cleaned at once.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const errs=[];
const page=async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:false,media:q,addEventListener(){},addListener(){},removeEventListener(){}});w.console.error=(...a)=>errs.push(String(a[0])+' '+(a[1]&&a[1].stack||a[1]||'').toString().slice(0,300))}}).window;await sleep(150);return w};
const part=async(n,f)=>{try{await f()}catch(e){ok(false,n+': '+(e.stack||e).toString().slice(0,500))}};
(async()=>{
let w=await page();w.document.getElementById('m-sand').click();await sleep(20);
const D=()=>w.RealmDebug(),G=()=>D().G,C=()=>D().cells,PH=w.RealmSim().PH,P=it=>D().perform(it),id=n=>w.RealmCards.get().cards.find(c=>c.name===n).id;
const land=n=>!C()[n].sea&&!C()[n].dungeon,add=(def,at,o,n=1,x)=>{const r=[];for(let i=0;i<n;i++){const u=Object.assign({id:G().nid++,def,owner:o,at,hp:1,left:3},x);G().units.push(u);r.push(u)}return r};
const clr=()=>{G().units=G().units.filter(u=>u.def==='castle');G().battles=[];G().traps=[]};
/* ---- a card's extra question must not be a click on the map ---- */
await part('tiles',async()=>{P({a:'deck',deck:'pact'});G().ph=PH.indexOf('Draw');
 for(const [n,q] of [['Honeyed Terms',/Gain 15g/],['Whispering Glass',/hand/]]){G().cards.hand[1]=[id(n)];w.RealmPact.st&&(w.RealmPact.st(1).on=true);D().api.render();
  const c=[...w.document.querySelectorAll('#handbar .hcard')].find(e=>e.textContent.includes(n)),b=c&&[...c.querySelectorAll('button')].find(b=>/play/i.test(b.textContent));ok(!!b,n+' has a Play button');b&&b.click();await sleep(5);
  ok(!w.document.body.classList.contains('fxpick'),n+' asks for no space');const X=w.document.getElementById('fxtiles')||w.document.getElementById('cd-fx');ok(X&&q.test(X.textContent)||!G().cards.hand[1].length,n+' shows its choices, or plays at once when there is only one');w.RealmCardPick.cancel()}});
/* ---- the Castle button with a space already chosen ---- */
await part('castle',async()=>{G().ph=PH.indexOf('Recruit');G().gold[1]=200;G().castleBought=[];const n=C().findIndex((c,n)=>c.owner===1&&land(n)&&!c.cap&&!G().units.some(u=>u.at===n));w.RealmDebug().api.select?w.RealmDebug().api.select(n):C()[n].g.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));D().api.render();
 const b=[...w.document.querySelectorAll('#buildrow button')].find(b=>/castle/i.test(b.textContent));ok(!!b,'there is a Castle button');b&&b.click();ok(G().units.some(u=>u.def==='castle'&&u.at===n&&u.owner===1),'it builds on the chosen space')});
/* ---- Nebula ---- */
await part('nebula',async()=>{const N=w.RealmNebula,S=N.st(1);P({a:'deck',deck:'stars'});S.on=true;clr();
 const L=C().map((c,n)=>n).filter(n=>land(n)&&!C()[n].cap);let ch=null;for(const a of L)for(const b of C()[a].nb)for(const c of C()[b].nb)if(!ch&&L.includes(b)&&L.includes(c)&&c!==a){const o=C()[a].nb.find(x=>L.includes(x)&&![b,c].includes(x)&&!C()[b].nb.includes(x)&&!C()[c].nb.includes(x));const far=L.find(x=>[a,b,c].every(y=>x!==y&&!C()[y].nb.includes(x)));if(o!==undefined)ch=[a,b,c,o,far]}
 const [a,b,c,out,far]=ch;[a,b,c,far].forEach(n=>C()[n].owner=1);C()[out].owner=0;
 S.st={};S.st[a]='neutron';S.st[far]='nebula';G().ph=PH.indexOf('Draw');G().cards.hand[1]=[id('Grand Design')];const e=P({a:'playfx',i:0,p:{}});ok(e==='','Grand Design with two stars: '+e);ok(N.groups(1).length===1&&N.groups(1)[0].stars.length===2,'they are one constellation this turn');D().api.render();ok(!!w.document.querySelector('#starlayer line'),'a line joins them');
 G().turn++;ok(N.groups(1).length===0,'not after the turn');G().cards.hand[1]=[id('Grand Design')];S.st={[a]:'neutron'};ok(P({a:'playfx',i:0,p:{}})!=='','one star is too few');
 /* every Neutron Star attacks, once, only on entering */
 S.st={[a]:'neutron',[b]:'neutron',[c]:'nebula'};G().turn++;G().ph=PH.indexOf('Move');const r0=w.Math.random;w.Math.random=()=>.999;
 const mv=(us,to)=>D().applyIntent(2,{a:'move',ids:Object.fromEntries(us.filter(u=>!u.dead).map(u=>[u.id,true])),to}),alive=us=>us.filter(u=>!u.dead).length;G().ms=null;
 ok(N.groups(1).length===1,'three touching stars are a constellation '+JSON.stringify([S.st,S.on,N.on(1),[a,b,c].map(n=>C()[n].owner)]));let us=add('foot',out,2,10),old=add('foot',a,2,3);let r=mv(us,a);ok(alive(us)===8,'two Neutron Stars, two hits: '+alive(us)+' '+r);ok(alive(old)===3,'units that were there are not hit');
 us.forEach(u=>u.left=3);mv(us,b);ok(alive(us)===8,'moving on inside is safe: '+alive(us));us.forEach(u=>u.left=3);mv(us,a);mv(us,out);us.forEach(u=>u.left=3);mv(us,a);ok(alive(us)===6,'leaving and coming back is not: '+alive(us));
 S.st={[a]:'neutron'};clr();us=add('foot',out,2,5);mv(us,a);ok(alive(us)===4,'a lone star attacks with one die: '+alive(us));
 w.Math.random=()=>0;clr();us=add('foot',out,2,5);const n0=G().oa.n;mv(us,a);ok(alive(us)===5&&G().oa.n===n0+1&&G().oa.ev.slice(-1)[0].q==='star'&&!G().oa.ev.slice(-1)[0].h.length,'a miss is noted for the gust');
 /* storm surge */
 w.Math.random=()=>.999;S.st={};clr();add('storm',b,1,3,{hp:3});us=add('foot',out,2,8);const n1=G().oa.n;G().ph=PH.indexOf('Move');const far2=C()[a].nb.find(x=>L.includes(x)&&x!==out&&x!==b);mv(us,a);const ev=G().oa.ev.filter(e=>e.n>n1);ok(alive(us)<8,'Storm surge hits');
 ok(ev.length&&ev.every(e=>e.q==='surge'&&!e.r.length),'it is a quick hit without dice');ok(ev.reduce((s,e)=>s+e.h.reduce((q,x)=>q+x.a,0),0)===8-alive(us)&&ev.every(e=>e.h.length<2),'its hits are one number');ok(ev[0].sf.includes(b),'it knows where it came from');
 for(let i=0;i<30;i++){clr();add('storm',b,1,1,{hp:3});mv(add('foot',out,2,1),a)}ok(G().oa.ev.filter(e=>e.q).length>=20,'a crowd of them is kept: '+G().oa.ev.length);w.Math.random=r0;
 D().api.render();await sleep(500);ok(w.RealmQuick.due()===0,'all are played');ok(!w.document.getElementById('dmgcam'),'no zoom window');ok(!w.document.querySelector('.tok.ghost')&&!G().units.some(u=>u.dead),'nothing is left lying around')});
/* ---- Boons on the map ---- */
await part('boons',async()=>{clr();const PA=w.RealmPact;G().ph=PH.indexOf('Income');G().cards.chc=[];const own=C().map((c,n)=>n).filter(n=>C()[n].owner===1&&land(n));add('foot',own[1],1,2);const en=C().findIndex((c,n)=>c.owner===2&&land(n)&&!c.cap);if(en<0)throw 'no enemy land';add('foot',en,2,3);
 const click=n=>C()[n].g.dispatchEvent(new w.MouseEvent('click',{bubbles:true})),q=()=>G().cards.chc&&G().cards.chc[1],lit=()=>C().map((c,n)=>n).filter(n=>C()[n].g.classList.contains('fxok'));
 for(const [e,at] of [['step',own[1]],['tier',en],['hedge',own[1]],['turn',en],['veil',own[1]],['hush',en]]){G().cards.chc=[];await sleep(5);if(!PA.eff[e]){ok(false,'no Boon '+e);continue}clr();add('foot',own[1],1,2);add('foot',en,2,3);PA.eff[e].boon(1);D().api.render();
  const B=w.document.getElementById('mpick');ok(!!B&&!w.document.getElementById('pickbar'),e+': a banner and no list of cards');ok(lit().includes(at)&&w.document.body.classList.contains('fxpick'),e+': the space glows');const t=q()&&q().title;click(at);ok(!q()||q().title!==t,e+': a click picks it');
  if(e==='hedge'){const s=w.document.querySelector('#mpick button');ok(s&&/skip/i.test(s.textContent),'a Skip button for the second Wall');await sleep(1600);const k=G().fx.iwall.length;w.document.querySelector('#mpick button').click();ok(!q()&&G().fx.iwall.length===k,'it skips')}
  if(e==='step'){ok(q()&&!!w.document.getElementById('mpick'),'the second step is on the map too');await sleep(1600);click(lit()[0]);ok(!q(),'and then it is done')}
  D().api.render();ok(!w.document.getElementById('mpick')&&!lit().length&&!w.document.body.classList.contains('fxpick'),e+': nothing glows afterwards')}});
w.close();
/* ---- Corruption ---- */
await part('corruption',async()=>{w=await page();w.__CRPOP=1;w.__NOSPELL=1;w.document.getElementById('m-local').click();w.document.querySelector('.crpb.cr').click();await sleep(20);const l=D().NET.lobby;for(let k=1;k<=8;k++){l.cfg[k].off=k>2;l.cfg[k].dk=['','stone','greed'][k]||''}P({a:'newmap'});for(let k=1;k<=2;k++)l.cfg[k].rd=true;w.document.getElementById('l-start').click();await sleep(40);
 const R=w.RealmCr,cr=()=>G().cr,wipe=()=>{G().units=G().units.filter(u=>u.def==='castle'||/cr-(heart|god)/.test(u.def));G().battles=[]};const n=C().findIndex((c,i)=>land(i)&&!c.cap&&!cr().cor[i]);
 wipe();R.taint(n,true);add('foot',n,1,2);add('cr-shade',n,10);R.conquest();ok(cr().cor[n],'not cleaned with an enemy there');wipe();R.conquest();ok(cr().cor[n],'nor without a group');add('foot',n,1,2);R.conquest();ok(!cr().cor[n],'cleaned in the first Conquest phase');
 /* land ways */
 let bad=0,sea=0,shorter=0;const way=R.way,d1=R.dist;ok(typeof way==='function','there is a land way');for(let g=0;g<C().length;g+=7){if(!land(g))continue;const W=way([g]),lw=d1([g],i=>!C()[i].sea),dd=d1([g]);C().forEach((c,i)=>{if(!land(i)||W[i]===undefined)return;let a=i,s=0,q=0;while(a!==g&&q++<300){const nx=C()[a].nb.filter(x=>W[x]!==undefined&&W[x]<W[a]).sort((x,y)=>W[x]-W[y])[0];if(nx===undefined){bad++;break}a=nx;if(C()[a].sea)s++}if(lw[i]!==undefined&&s)bad++;if(lw[i]===undefined&&s)sea++;if(lw[i]!==undefined&&lw[i]>dd[i])shorter++})}
 ok(!bad,'over land whenever there is a land way: '+bad);ok(sea+shorter>0,'the map has places where it matters ('+sea+' over sea, '+shorter+' longer by land)')});
ok(!errs.length,'no errors '+errs.slice(0,2).join(' | '));
console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
