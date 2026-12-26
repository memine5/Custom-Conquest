// Requests IZ and JH: Fight on that locks, waiting names and tab title, enemy reach by clicking a stack, the log by turn, last setup, first game tips, Slowed.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const page=async store=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});for(const k in store||{})w.localStorage.setItem(k,store[k])}}).window;await sleep(150);return w};
const start=async(w,n)=>{w.document.getElementById('m-local').click();await sleep(20);const L=w.RealmDebug().NET.lobby;for(let k=1;k<=8;k++){L.cfg[k].off=k>n;L.cfg[k].rd=true}w.RealmDebug().perform({a:'newmap'});for(let k=1;k<=n;k++)L.cfg[k].rd=true;w.document.getElementById('l-start').click();await sleep(30)};
(async()=>{try{
const w=await page(),$=id=>w.document.getElementById(id);await start(w,3);
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,P=D().perform,PH=w.RealmSim().PH,R=()=>D().api.render();
ok(!D().NET.lobby,'game started');
const land=C.map((c,i)=>i).filter(i=>!C[i].sea&&!C[i].dungeon&&!C[i].cap);
const mu=(def,o,at,x)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:3,left:0},x||{});G().units.push(u);return u};
/* ---- fight to the end ---- */
const X=land.find(i=>C[i].nb.some(j=>land.includes(j)&&C[j].nb.length>3)&&!G().units.some(u=>u.at===i));
const F=w.RealmFightOn;
const battle=()=>{G().units=G().units.filter(u=>u.at!==X);for(let i=0;i<4;i++){mu('dragon',1,X,{hp:300});mu('dragon',2,X,{hp:300})}
 G().ph=PH.indexOf('Combat');G().turn=Math.max(2,G().turn);G().battles=[{at:X,sides:[1,2],att:{1:1},round:0,log:[],remote:{},assist:{},mods:[]}];G().cs='strike';G().rwin=null;F.run()};
battle();
ok(G().rwin&&G().rwin.need.join()==='1,2','the round menu waits for both sides');
/* locking */
const unl=()=>{G().fte={}};for(let i=0;i<120&&F.dbg()[4];i++)await sleep(250);F.ui();const go=()=>$('rwbar').querySelector('.ftgo'),ev=(el,t,o)=>{const e=new w.MouseEvent(t,{bubbles:true,cancelable:true,clientX:9,clientY:9});Object.assign(e,o||{});el.dispatchEvent(e);return e};
ok($('rwbar').querySelectorAll('.rwr:first-of-type button').length<=4&&!/to the end/i.test($('rwbar').textContent)&&/🔓/.test(go().textContent)&&/Right-click to lock/.test(go().title),'no separate button; Fight on shows the open lock');
let e0=ev(go(),'contextmenu');ok(e0.defaultPrevented&&F.on(1,X)&&!F.on(2,X)&&G().rwin&&!G().rwin.ok[1],'right-click locks that side, no browser menu');
let lit=$('rwbar').querySelector('.ftlk');ok(lit&&/🔒/.test(lit.textContent)&&lit.dataset.o==='1'&&$('rwbar').querySelectorAll('.ftgo').length===1,'lit button beside the menu of the other side');
ev(lit,'contextmenu');ok(!F.on(1,X)&&!$('rwbar').querySelector('.ftlk'),'a right-click on it unlocks');
F.toggle();ok(F.on(1,X),'W locks');F.toggle();ok(!F.on(1,X),'W unlocks');
ev(go(),'pointerdown',{pointerType:'touch'});ok(go().classList.contains('hold'),'holding fills the button');ev(go(),'pointerup',{pointerType:'touch'});await sleep(560);ok(!F.on(1,X)&&!go().classList.contains('hold'),'letting go early does nothing');
ev(go(),'pointerdown',{pointerType:'touch'});const mv=new w.MouseEvent('pointermove',{bubbles:true,clientX:60,clientY:9});go().dispatchEvent(mv);await sleep(560);ok(!F.on(1,X),'sliding away does nothing');
ev(go(),'pointerdown',{pointerType:'touch'});await sleep(560);ok(F.on(1,X),'half a second locks');lit=$('rwbar').querySelector('.ftlk');lit.click();ok(F.on(1,X),'the end of that press does not unlock it');await sleep(720);lit=$('rwbar').querySelector('.ftlk');lit.click();ok(!F.on(1,X),'a later tap does');
unl();F.ui();
const rd=()=>G().battles[0].round;let r0=rd();
ok(/not being fought/.test(P({a:'fte',as:1,at:X+1,on:true})),'refused for another space');
ok(!P({a:'fte',as:1,at:X,on:true})&&F.on(1,X)&&!F.on(2,X),'side 1 locks Fight on');
F.tick(1e6);ok(!F.tick(1e6+100),'waits a moment');
let t=1e6;const tick=()=>{t+=25000;F.tick(t);t+=25000;return F.tick(t)};
tick();ok(rd()===r0&&G().rwin.ok[1]&&!G().rwin.ok[2],'side 1 answered, the battle still waits for side 2');
P({a:'rwgo',as:2,at:X});ok(rd()===r0+1&&!G().rwin.ok[1],'next combat round, menu open again');
P({a:'fte',as:2,at:X,on:true});r0=rd();tick();ok(rd()===r0+1,'both sides on: one combat round each time');
ok(F.mine()&&F.mine().at===X&&F.all().length===2,'both locks are known');
G().rwin&&F.ui();const bar=$('rwbar');ok(!bar||bar.hidden,'no menu while every side here fights on');
let s=F.snap(2);ok(s.G.fte[2]&&!s.G.fte[1],'another player is not told');
P({a:'fte',as:1,at:X,on:false});r0=rd();tick();ok(rd()===r0&&!F.on(1,X),'after unlocking side 1 is asked again');
G().battles[0].pk={o:1,ad:'dragon',opts:[]};P({a:'fte',as:1,at:X,on:true});r0=rd();G().battles[0].pk=null;
G().ph=PH.indexOf('Conquest');ok(!F.on(1,X),'only in Combat');G().fte={};G().rwin=null;G().battles=[];G().units=G().units.filter(u=>u.at!==X);
/* ---- waiting names and tab title ---- */
const NET=D().NET,W=w.RealmWaiting;
NET.role='host';NET.conns=[{open:true,send(){}}];NET.seats[1]={n:'Me',host:true};NET.seats[2]={n:'Bea'};NET.seats[3]={n:'Cy'};G().ph=PH.indexOf('Recruit');G().ready={1:true};R();
let b=$('nextph');ok(/^Waiting for/.test(b.textContent)&&b.querySelectorAll('.wtd').length===2&&/\(1\/3\)$/.test(b.textContent)&&b.querySelectorAll('.wtn').length===2,'names the two that are left: '+b.textContent);
const base=w.document.title;ok(!W.needs(),'title stays while others are busy');
G().ready={2:true,3:true};R();ok(/Your turn/.test(w.document.title)&&/^Ready for/.test($('nextph').textContent),'everyone waits for me: '+w.document.title);
G().ready={1:true,2:true};R();ok(w.document.title===base,'title back');
w.document.body.classList.add('mob');R();b=$('nextph');ok(!b.querySelector('.wtn')&&b.querySelectorAll('.wtd').length===1&&/\(2\/3\)/.test(b.textContent),'Mobile mode: dots and count only');w.document.body.classList.remove('mob');
G().ready={};NET.role='solo';NET.conns=[];NET.seats=NET.seats.map(()=>null);
/* ---- enemy reach ---- */
const E=w.RealmReach;G().ph=PH.indexOf('Recruit');G().units=G().units.filter(u=>u.owner===9||u.def==='castle');const A=X,e=mu('foot',2,A,{hp:1,left:0}),d2=mu('dragon',2,A,{left:0});R();
const before=JSON.stringify(G());E.tok(A,2,'foot');const L=()=>$('erlayer');
ok(E.st.pick===A+'|2|foot'&&L()&&L().querySelectorAll('path').length===2,'a click on an enemy stack shows its reach');
ok(JSON.stringify(G())===before,'nothing in the game changed');
const set=E.st.data.set.slice();
G().turn++;G().ph=PH.indexOf('Move');e.left=2;const real=[];{const o=w.RealmSim();}
const m=C[A].nb.filter(n=>!C[n].sea&&!C[n].dungeon);ok(m.every(n=>set.includes(n))&&!set.includes(A),'covers every land space next to it');
e.left=1;R();ok(E.st.data.set.every(n=>C[A].nb.includes(n))&&E.st.data.set.length>=m.length,'in Move it uses the moves that are left');
const far=set.find(n=>!C[n].dungeon);D().api.setMoveSel({[e.id]:true},A);ok(!P({a:'move',ids:{[e.id]:true},to:m[0],as:2})&&e.at===m[0],'and the unit can really go there');R();
ok(!E.st.pick&&!L(),'the stack moved: the tint goes away');
e.left=1;E.tok(e.at,2,'foot');const p1=E.st.pick;E.tok(e.at,2,'foot');ok(p1&&!E.st.pick&&!L(),'a second click hides it');
E.sel(A);ok(/^\d+\|2\|/.test(E.st.pick)&&L(),'a click on the space of an enemy stack works too');E.st.pick='';E.tok(A,2,'dragon');ok(E.st.pick,'another stack');E.sel(land.find(i=>i!==A&&!G().units.some(u=>u.at===i)));ok(!E.st.pick&&!L(),'a click elsewhere hides it');
E.tok(e.at,1,'foot');ok(!E.st.pick,'not for your own units');
d2.hid=true;R();ok(E.compute(A+'|2|dragon')===null,'hidden units are never shown');d2.hid=false;
G().ally=[[1,2]];E.tok(A,2,'dragon');ok(!E.st.pick,'not for allies');G().ally=[];ok(!$('erbtn'),'no extra button');
/* ---- Slowed ---- */
G().turn=5;G().ph=PH.indexOf('Draw');e.st={Slowed:{u:0}};d2.st={};G().ready={};
for(let i=0;i<6&&PH[G().ph]!=='Move';i++)P({a:'next',as:1});ok(PH[G().ph]==='Move','now in Move');
ok(d2.dead||d2.left>0,'normal unit has moves');const fm=w.RealmRoster().find(u=>u.id==='foot').move;ok(e.left===Math.max(0,fm-1),'a Slowed unit has 1 move less ('+e.left+' of '+fm+')');
/* ---- the log ---- */
const LG=w.RealmLog,name=C[A].name;
ok([['Fight at X. Red retreats.','b'],['Red plays Wither.','c'],['Red buys 2 units for 6g.','g'],['Red moves 2 units to Oak.','m']].every(x=>LG.kind(x[0])===x[1]),'kinds read from the words');
const rows=LG.rows();ok(rows.length&&rows.every(x=>!/\u0002/.test(x.h)&&typeof x.t==='number'),'every line has a turn and no hidden tag');
const lg=$('log');ok(lg.querySelectorAll('.logt').length>1&&lg.querySelector('.logt').open&&!lg.querySelectorAll('.logt')[1].open,'grouped by turn, only the newest open');
ok(!/\u0002/.test(lg.textContent),'no tag on the page');
ok(LG.parse('\u00012\u0001secret'+LG.tag('x'),1)===null&&/secret/.test(LG.parse('\u00012\u0001secret'+LG.tag('x'),2).h),'private lines stay private');
ok(LG.space('Red moves 2 units to '+name+'.')===C.findIndex(c=>c.name===name)&&LG.space('Nothing here.')===-1,'finds the space a line names');
const btn=k=>[...$('logf').children].find(x=>x.dataset.k===k);btn('m').click();ok([...lg.querySelectorAll('li')].every(l=>l.dataset.k==='m')&&lg.querySelectorAll('li').length>0,'filter: Map');
btn('').click();const all=lg.querySelectorAll('li').length;btn('me').click();ok(lg.querySelectorAll('li').length<all,'filter: Only about me');btn('me').click();
LG.go(A);
/* ---- last setup ---- */
const S=JSON.parse(w.localStorage.getItem('realm-lastsetup'));ok(S&&S.seats[3].off===false&&S.seats[4].off===true,'the setup is kept when a game starts');
S.mt='ring';S.ms='l';S.seats[1]={off:false,bot:'',kn:'Mitchland',col:5,dk:S.seats[1].dk};S.seats[2]={off:false,bot:'hard'};S.seats[5]={off:false,bot:'',col:5};S.set.fog=true;
const v=await page({'realm-lastsetup':JSON.stringify(S)});v.document.getElementById('m-local').click();await sleep(30);
let N=v.RealmDebug().NET.lobby;ok(N.ms==='m'&&!N.set.fog,'a new lobby opens with the defaults');
const lb=v.document.getElementById('lm-last');ok(lb&&!lb.hidden,'button shown');lb.click();N=v.RealmDebug().NET.lobby;
ok(N.mt==='ring'&&N.ms==='l'&&N.set.fog&&N.cfg[1].kn==='Mitchland'&&N.cfg[1].col===5&&N.cfg[2].bot==='hard'&&N.cfg[2].rd&&!N.cfg[5].off&&N.cfg[4].off,'map, rules, seats, bot and name are back');
const cols=[1,2,3,4,5,6,7,8].filter(k=>!N.cfg[k].off).map(k=>N.cfg[k].col);ok(new Set(cols).size===cols.length,'no colour twice '+cols);
v.document.getElementById('lm-name').value='Mine';v.document.getElementById('lm-save').click();const cm=JSON.parse(v.localStorage.getItem('realm-modes'))[0];ok(cm.lob&&cm.lob.mt==='ring'&&cm.lob.seats[2].bot==='hard'&&!cm.lob.seats[1].kn,'a saved mode keeps the map and bots, not names');
const u=await page();u.document.getElementById('m-local').click();await sleep(30);ok(u.document.getElementById('lm-last').hidden,'no button before the first game');
// a seat someone joined is left alone
const n2=u.RealmDebug().NET;n2.role='host';n2.seats[4]={n:'Joined'};n2.lobby.cfg[4].kn='Joined';const jc=n2.lobby.cfg[4].col;S.ms='s';S.seats[4]={off:true};S.seats[1].col=jc;u.RealmLastSetup.apply(S);N=n2.lobby;
ok(!N.cfg[4].off&&N.cfg[4].kn==='Joined'&&N.cfg[4].col===jc&&N.cfg[1].col!==jc,'a player who joined keeps seat and colour');
/* ---- tips ---- */
const z=await page();await start(z,2);const T=z.RealmTips,tl=()=>z.document.getElementById('tipline');z.RealmDebug().api.render();
ok(T.set.tips&&T.st.key==='Setup'&&tl()&&!tl().hidden&&z.document.getElementById('phelp').hidden,'first tip in the first game '+JSON.stringify([T.set.tips,T.st,tl()&&tl().hidden,z.document.getElementById('phelp').hidden,z.document.body.className]));
tl().querySelector('.tipx').click();z.RealmDebug().api.render();ok(tl().hidden&&!z.document.getElementById('phelp').hidden,'closed, the help line is back');
z.RealmDebug().perform({a:'next',as:1});ok(T.st.key&&T.st.key!=='Setup','the next phase has its own tip: '+T.st.key);
tl().querySelector('.tipoff').click();ok(!T.set.tips&&tl().hidden&&JSON.parse(z.localStorage.getItem('realm-settings')).tips===false,'turned off and saved');
z.document.getElementById('menu-settings').click();const cb=z.document.getElementById('set-tips');ok(cb&&!cb.checked,'Settings shows it off');cb.checked=true;cb.dispatchEvent(new z.Event('change'));
ok(T.set.tips&&T.st.key,'on again: tips come back');
z.RealmDebug().G.win=Object.assign(z.RealmDebug().G.win||{},{over:{w:1,rank:[1,2],why:''}});try{z.RealmDebug().api.render()}catch(e){}ok(!T.set.tips,'off after a game ends');
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?fails+' FAILS':'ALL PASS');process.exit(fails?1:0)})();
