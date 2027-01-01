// The order of the hand (998-hand-order), the line and its light on a greyed card, and the picture shop (998-shop). node test/t340.js [file]
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);const sleep=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log(c?'ok':'FAIL',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.console.error=()=>{};w.matchMedia=q=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}})}}).window;await sleep(150);const doc=w.document;
doc.getElementById('m-local').click();await sleep(20);const L=w.RealmDebug().NET.lobby;L.ms='s';for(let k=1;k<=8;k++){L.cfg[k].off=k>2;L.cfg[k].dk=['','blood','stone'][k]||''}w.RealmDebug().perform({a:'newmap'});for(let k=1;k<=2;k++)L.cfg[k].rd=true;doc.getElementById('l-start').click();await sleep(60);
const D=()=>w.RealmDebug(),G=()=>D().G,PH=w.RealmSim().PH,R=()=>D().api.render(),q=s=>[...doc.querySelectorAll(s)],O=w.RealmHandOrder;
for(let i=0;i<60&&!(G().turn===2&&PH[G().ph]==='Move');i++)D().perform({a:'next',as:1});
const names=()=>q('#handbar .hcard[data-key]').filter(d=>/^t?h:/.test(d.dataset.key)).map(d=>d.querySelector('b').textContent),keys=()=>q('#handbar .hcard[data-key]').map(d=>d.dataset.key),btn=()=>doc.querySelector('.hosort');
const ph=n=>{G().ph=PH.indexOf(n);R()};
const H=['greed-mercenary','oath-pilgrimage','fate-omen','momentum-taxes','stone-dig-in','fate-omen'];G().cards.hand[1]=H.slice();G().cards.th&&(G().cards.th[1]=[]);ph('Move');const nm=names();
ok(nm.length===6&&btn()&&/As drawn/.test(btn().textContent),'starts as drawn: '+nm.join(', '));ok(keys().slice(0,6).join()==='h:0,h:1,h:2,h:3,h:4,h:5','in the order of the hand');
btn().click();let a=names();const pl=q('#handbar .hcard[data-key]').slice(0,6).map(d=>!d.classList.contains('nop'));ok(/Playable first/.test(btn().textContent)&&pl.join().replace(/(true,?)+(false,?)+/,'')==='','playable first: '+a.join(', ')+' '+pl);
ok(a.slice().sort().join()===nm.slice().sort().join()&&new Set(keys()).size===keys().length,'no card is lost or doubled');
G().cards.hand[1].push('oath-pilgrimage');R();ok(names()[6]===nm[1],'a new card waits at the end');R();ok(names()[6]===nm[1],'also after another redraw');
ph('Conquest');a=names();ok(a[6]!==nm[1]||a[5]===nm[1],'and is sorted in when the phase changes: '+a.join(', '));
G().cards.hand[1].splice(0,1);R();ok(names().length===6&&!names().includes(nm[0]),'a played card leaves, the others keep their order');ok(names().join()===a.filter(x=>x!==nm[0]).join(),'same order');
btn().click();ok(/By phase/.test(btn().textContent),'by phase');const P=names().map(n=>{const c=w.RealmSim().cardById(G().cards.hand[1][+keys()[names().indexOf(n)].split(':')[1]]);return PH.indexOf(c.phase)});ok(P.join()===P.slice().sort((x,y)=>x-y).join(),'phases in order: '+P);ok(JSON.parse(JSON.stringify(w.localStorage.getItem('realm-handsort')))==='phase','remembered on this device');
const g0=JSON.stringify(G());btn().click();ok(JSON.stringify(G())===g0,'sorting changes nothing in the game');ok(keys().slice(0,6).join()==='h:0,h:1,h:2,h:3,h:4,h:5','as drawn again');
// dragging: give the cards places side by side
const rc=(l)=>({left:l,top:500,width:100,height:150,right:l+100,bottom:650,x:l,y:500});const place=()=>q('#handbar .hcard[data-key]').forEach((d,i)=>{d.getBoundingClientRect=()=>rc(i*110);Object.defineProperty(d,'offsetLeft',{value:i*110,configurable:true})});
const ev=(t,x,y,o)=>{const e=new w.MouseEvent(t,Object.assign({bubbles:true,cancelable:true,clientX:x,clientY:y,button:0},o));Object.defineProperty(e,'pointerType',{value:'mouse'});return e};
place();const b4=names(),d0=q('#handbar .hcard[data-key]')[0];let under=q('#handbar .hcard[data-key]')[3];doc.elementFromPoint=()=>under;
d0.querySelector('b').dispatchEvent(ev('pointerdown',50,560));w.dispatchEvent(ev('pointermove',80,560));w.dispatchEvent(ev('pointermove',410,560));ok(doc.querySelector('.homark'),'a mark shows the place');w.dispatchEvent(ev('pointerup',410,560));await sleep(20);
ok(names().join()===[b4[1],b4[2],b4[3],b4[0],b4[4],b4[5]].join(),'dragged between two cards: '+names().join(', '));ok(/Your order/.test(btn().textContent)&&!doc.querySelector('.homark')&&!doc.querySelector('.hdrag'),'your order, nothing is left behind');
ph('Draw');ok(names().join()===[b4[1],b4[2],b4[3],b4[0],b4[4],b4[5]].join(),'and it stays in the next phase');btn().click();ok(/Playable first/.test(btn().textContent),'the button ends it');
// a greyed card
ph('Draw');const w1=q('#handbar .hcard.nop .hwhy').find(b=>/ phase only$/.test(b.textContent));ok(w1&&/ phase only$/.test(w1.textContent),'a greyed card says why: '+(w1&&w1.textContent));w1.dispatchEvent(new w.MouseEvent('mouseenter'));const lit=q('.ph.wnlit').map(e=>e.textContent).join();ok(lit&&w1.textContent.startsWith(lit),'its phase lights up: '+lit);w1.dispatchEvent(new w.MouseEvent('mouseleave'));ok(!q('.wnlit').length,'and goes out');
ok(q('#handbar .hcard.nop').every(d=>[...d.querySelectorAll('button')].some(b=>b.textContent==='Discard')),'Discard stays');ok(q('#handbar .hcard:not(.nop)[data-card]').every(d=>!d.querySelector('.hwhy')),'playable cards have no such line');
// shop
ph('Recruit');G().gold[1]=40;R();const tiles=()=>q('#buy .sht');ok(tiles().length>6&&!q('#buy button').some(b=>/Foot Soldier . /.test(b.textContent)),'the shop shows pictures: '+tiles().length);
const T=n=>tiles().find(t=>t.textContent.includes(n)||(t.getAttribute('aria-label')||'').includes(n)),cnt=()=>G().units.filter(u=>u.owner===1&&!u.dead&&u.def==='fighter').length;const g1=G().gold[1],c0=cnt();
T('Fighter').click();ok(cnt()===c0+1&&G().gold[1]<g1,'a click buys');T('Fighter').dispatchEvent(new w.MouseEvent('contextmenu',{bubbles:true,cancelable:true}));ok(cnt()===c0&&G().gold[1]===g1,'a right-click takes it back');
G().gold[1]=0;R();const f=T('Fighter');ok(f&&/short/.test(f.textContent),'too dear: says how much is missing: '+(f&&f.textContent));const c1=cnt();f.click();ok(cnt()===c1,'and nothing is bought');
ph('Move');const bx=doc.getElementById('buybox');ok(bx.hidden||!bx.open,'the shop is closed outside Recruit');
console.log(fails?fails+' FAILS':'ALL PASS');process.exit(fails?1:0)})();
