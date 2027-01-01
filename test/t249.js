// Request GS: Mobile mode stage 2
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
const B=w.document.body;
w.document.getElementById('m-local').click();
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
const D=()=>w.RealmDebug(),G=()=>D().G;
ok(!w.document.getElementById('mobcards'),'desktop: no mobile hand strip');
// turn Mobile mode on, landscape
Object.defineProperty(w,'innerWidth',{value:844,configurable:true});Object.defineProperty(w,'innerHeight',{value:390,configurable:true});
w.RealmSettings.st.mob='on';
const M=w.RealmMobile,C=w.RealmMobileCards;M.apply();
ok(!!w.document.getElementById('mobcards')&&!!w.document.getElementById('mobrec')&&!w.document.getElementById('mobsplit'),'stage 2 elements exist in landscape');
// visible area variables follow visualViewport
w.visualViewport={height:333,offsetTop:12,addEventListener(){}};M.vh();
ok(w.document.documentElement.style.getPropertyValue('--mobvh')==='333px'&&w.document.documentElement.style.getPropertyValue('--mobtop')==='12px','--mobvh / --mobtop follow the visible area');
// hand fan: sideways is map-only (Request GZ), so no hand there; upright it opens
C.hand(true);ok(!B.classList.contains('mobhandopen'),'sideways: the hand stays closed');
Object.defineProperty(w,'innerWidth',{value:390,configurable:true});Object.defineProperty(w,'innerHeight',{value:844,configurable:true});M.apply();
C.hand(true);ok(B.classList.contains('mobhandopen'),'fan opens');C.hand(false);ok(!B.classList.contains('mobhandopen'),'fan closes');
// recruit sheet moves #buybox and restores it
const box=w.document.getElementById('buybox'),home=box.parentNode;
C.recruit(true);ok(B.classList.contains('mobrec')&&box.parentNode===B,'recruit sheet opens (buybox moved to the body)');
C.recruit(false);ok(!B.classList.contains('mobrec')&&box.parentNode===home,'recruit sheet closes and buybox goes back');
// go to Move with a unit
const PH=D().PH||['Setup','Draw','Move','Combat','Conquest','Recruit','Income'];
const me=1;const mk=(at,def,n)=>{for(let i=0;i<n;i++)G().units.push({id:G().nid++,def,owner:me,at,hp:1,left:1})};
let at=G().units.find(u=>u.owner===me&&u.def!=='guardian'&&!u.dead);const spot=at?at.at:0;
G().ph=PH.indexOf('Move');G().ms='go';
mk(spot,'foot',3);
const st=G().units.filter(u=>u.at===spot&&u.owner===me&&u.def==='foot'&&!u.dead&&u.left>0);ok(st.length>=3,'stack has the movable units ('+st.length+')');
// select all
w.RealmDebug&&0;
const sel0=Object.keys(D().moveSel||{}).length;
D().api.render();
// press and hold a stack: its details
C.hold(spot,'foot',w.document.querySelector('[data-tok="'+spot+'|1|foot"]'));ok(!w.document.getElementById('utip').hidden&&/Foot/.test(w.document.getElementById('utip').textContent),'press and hold shows the details of the stack');
// Undo: plan step
G().ms='prep';G().plans=[{id:7,o:me,ids:[st[0].id],from:spot,to:spot,mid:[],stops:[]},{id:8,o:me,ids:[st[1].id],from:spot,to:spot,mid:[],stops:[]}];
D().NET.seats=D().NET.seats||{};
w.RealmMobile.apply();
ok(!w.document.getElementById('mobundo').hidden,'Undo button shows in the Plan step with a plan');
C.undo();
ok(!(G().plans||[]).some(p=>p.id===8)&&(G().plans||[]).some(p=>p.id===7),'Undo removes only the last plan');
C.sync();G().plans=[];C.sync();ok(w.document.getElementById('mobundo').hidden,'Undo hides with no plans');
G().ms='go';G().plans=[{id:9,o:me,ids:[st[0].id],from:spot,to:spot,mid:[],stops:[]}];C.sync();ok(w.document.getElementById('mobundo').hidden,'no Undo outside the Plan step');
G().ms='go';
// leaving Mobile mode cleans up
w.RealmSettings.st.mob='off';M.apply();
ok(!B.classList.contains('mob')&&!B.classList.contains('mobhandopen'),'Off removes the mobile classes');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
