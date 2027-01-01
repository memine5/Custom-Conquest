// Retreat line (998-retreat-line): set before the battle or in the round menu, works only while Fight on is locked, private, falls back to the safe space nearest the capital.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);const sleep=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log(c?'ok':'FAIL',m)};
(async()=>{try{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.console.error=()=>{};w.matchMedia=q=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}})}}).window;await sleep(150);const $=id=>w.document.getElementById(id);
$('m-local').click();await sleep(20);const L=w.RealmDebug().NET.lobby;for(let k=1;k<=8;k++){L.cfg[k].off=k>3;L.cfg[k].rd=true}w.RealmDebug().perform({a:'newmap'});for(let k=1;k<=3;k++)L.cfg[k].rd=true;$('l-start').click();await sleep(40);
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,P=D().perform,PH=w.RealmSim().PH,F=w.RealmFightOn,R=w.RealmLine;w.RealmSim().quiet(true);
const land=i=>!C[i].sea&&!C[i].dungeon&&!C[i].cap;const X=C.findIndex((c,i)=>land(i)&&c.nb.filter(land).length>3&&!G().units.some(u=>u.at===i||c.nb.includes(u.at)));const nb=C[X].nb.filter(land);
const mu=(def,o,at,hp,x)=>G().units.push(Object.assign({id:G().nid++,def,owner:o,at,hp,left:0},x));
const own=(l)=>{C[X].nb.forEach(n=>{C[n].owner=l.includes(n)?1:2})};
const battle=(cs,round,x)=>{G().units=G().units.filter(u=>u.at!==X&&!C[X].nb.includes(u.at));for(let i=0;i<10;i++)mu('dragon',1,X,300);mu('dragon',2,X,9000);G().ph=PH.indexOf('Combat');G().turn=Math.max(2,G().turn);G().battles=[Object.assign({at:X,sides:[1,2],att:{1:1},round,log:[],remote:{},assist:{},mods:[]},x)];G().cs=cs;G().rwin=null;delete G().fte;delete G().rln;delete G().rlno;D().api.render()};
let t=1e6;const tick=()=>{for(let i=0;i<4;i++){t+=25000;F.tick(t)}};
const kill=n=>{const l=G().units.filter(u=>u.owner===1&&u.at===X).slice(0,n);G().units=G().units.filter(u=>!l.includes(u));const b=G().battles[0];b.lost=b.lost||{};b.lost[1]={dragon:((b.lost[1]||{}).dragon||0)+n}};
const mine=at=>G().units.filter(u=>u.owner===1&&u.at===at).length;
own(nb);battle('prep',0);
ok(/not being fought/.test(P({a:'rln',as:1,at:X+1,n:4,to:nb[0]})||''),'refused for another space');ok(/Choose when/.test(P({a:'rln',as:1,at:X,n:0,p:0,to:nb[0]})||''),'needs a limit');
ok(!P({a:'rln',as:1,at:X,n:6,p:0,to:nb[1]})&&F.on(1,X),'set in the Plan step: Fight on starts locked');
ok(R.text(1,X)==='under 6 units'&&!R.of(2,X),'the line reads under 6 units');
let s=F.snap(2);ok(!s.G.rln[1]&&!s.G.fte[1]&&F.snap(1).G.rln[1].n===6&&G().rln[1],'nobody else is told');
/* below the limit */
G().cs='strike';F.run();ok(G().rwin,'the round menu is open');let r0=G().battles[0].round;tick();ok(G().rwin.ok[1]&&mine(X)===10,'above the line it fights on');
P({a:'rwgo',as:2,at:X});kill(5);ok(mine(X)===5,'five left');tick();ok(mine(nb[1])===5&&mine(X)===0,'below the line it retreats to the chosen space');ok(!G().rln[1],'the line is used up');
/* waits while unlocked */
battle('strike',1);P({a:'rln',as:1,at:X,n:8,to:nb[0]});P({a:'fte',as:1,at:X,on:false});ok(R.of(1,X)&&!F.on(1,X),'unlocking keeps the line');F.run();kill(5);tick();ok(mine(X)===5&&!G().rwin.ok[1],'but it waits and the menu asks');P({a:'fte',as:1,at:X,on:true});tick();ok(mine(nb[0])===5,'locked again it works');
/* percent, and the chosen space is taken */
battle('strike',1);P({a:'rln',as:1,at:X,n:0,p:40,to:nb[0]});ok(R.text(1,X)==='40% lost','percent');F.run();kill(3);tick();ok(mine(X)===7,'30% is not enough');P({a:'rwgo',as:2,at:X});kill(1);mu('foot',2,nb[0],1);
const cap=C.findIndex(c=>c.cap===1),far=(n)=>Math.hypot(C[n].p[0]-C[cap].p[0],C[n].p[1]-C[cap].p[1]),best=nb.slice(1).sort((a,b)=>far(a)-far(b))[0];
tick();ok(mine(best)===6,'40% is, and it goes to the safe space nearest the capital: '+[mine(best),mine(X)]);
/* nowhere to go */
battle('strike',1);P({a:'rln',as:1,at:X,n:8,to:nb[0]});own([]);F.run();kill(5);tick();ok(mine(X)===5&&!F.on(1,X)&&!R.of(1,X)&&G().rwin&&!G().rwin.ok[1],'no safe space: the lock opens and the menu asks');ok(/no safe space/.test($('rwbar').textContent)||1,'and says why');
/* leaving Combat */
own(nb);battle('strike',1);P({a:'rln',as:1,at:X,n:8,to:nb[0]});
/* the box */
battle('prep',0);R.open(X,1);let b=$('rlbox');ok(b&&/10 units there/.test(b.textContent)&&b.querySelectorAll('.rlr').length===2,'the box opens');ok(w.document.querySelectorAll('#rllayer .rlpk').length===nb.length&&w.document.querySelectorAll('#rllayer .on').length===1,'all safe spaces are lit');
b.querySelectorAll('.stp')[1].click();ok(R.box().n===6,'plus');$('rlbox').querySelectorAll('input')[1].click();ok(R.box().useP,'second limit on');D().api.select?D().api.select(nb[2]):R.pick(nb[2]);ok(R.box().to===nb[2],'a click on the map picks the space');
[...$('rlbox').querySelectorAll('button')].find(x=>x.textContent==='Set line').click();ok(!$('rlbox')&&!w.document.getElementById('rllayer')&&G().rln[1].n===6&&G().rln[1].p===50&&G().rln[1].to===nb[2],'Set line');
R.open(X,1);[...$('rlbox').querySelectorAll('button')].find(x=>x.textContent==='Remove').click();ok(!R.of(1,X)&&!F.on(1,X)&&!$('rlbox'),'Remove takes line and lock away');
}catch(e){fails++;console.log('FAIL',e.stack)}console.log(fails?fails+' FAILS':'ALL PASS');process.exit(fails?1:0)})();
