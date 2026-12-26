// Request JD: unmoved stacks: which count, the number on Next phase, dots, jumping, Stay, the setting.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}})}}).window;await sleep(120);const doc=w.document;
doc.getElementById('m-local').click();await sleep(20);const L=w.RealmDebug().NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>2;Object.assign(L.set,{bosses:false,bigboss:false,fog:false});w.RealmDebug().perform({a:'newmap'});for(let k=1;k<=2;k++)L.cfg[k].rd=true;doc.getElementById('l-start').click();await sleep(30);
const D=()=>w.RealmDebug(),G=D().G,C=D().cells,PH=w.RealmSim().PH,U=w.RealmUnmoved,S=w.RealmTips.set,R=()=>D().api.render();S.confirm=false;
for(let i=0;i<9&&PH[G.ph]!=='Move';i++)D().perform({a:'next',as:1});
ok(PH[G.ph]==='Move'&&G.ms==='prep','in Plan: '+PH[G.ph]+' '+G.ms);ok(G.mv0!==undefined,'the start of the phase is noted');
const land=i=>!C[i].sea&&!C[i].dungeon,ok2=i=>land(i)&&C[i].nb.filter(land).length>1&&!C[i].cap,sp=C.map((c,i)=>i).filter(i=>ok2(i)&&!C[i].owner);
G.units=G.units.filter(u=>u.def==='castle');G.traps=[];
const mu=(def,at,e)=>{const u=Object.assign({id:G.nid++,def,owner:1,at,hp:1,left:2},e||{});G.units.push(u);return u};
const A=sp[0],B=sp.find(i=>i!==A&&!C[A].nb.includes(i)),E=sp.find(i=>i!==A&&i!==B&&!C[A].nb.includes(i)&&!C[B].nb.includes(i));
const a1=mu('fighter',A),a2=mu('fighter',A),b1=mu('archer',B),n=()=>U.list().length,ids=()=>U.list().map(e=>e.ids.join('+')).join(' '),dots=()=>doc.querySelectorAll('#umlayer circle').length,lab=()=>doc.getElementById('nextph').textContent;
R();ok(n()===2,'two stacks: '+ids());ok(!dots()&&!/unmoved/.test(lab()),'nothing shown in Plan: '+lab());
/* Plan: a planned stack is off the list */
const to=C[A].nb.find(i=>land(i)&&i!==B);D().perform({a:'move',ids:{[a1.id]:1},to,as:1});ok(G.plans.length===1&&ids()===a2.id+' '+b1.id,'the planned unit is off, the rest of the stack stays: '+ids());
D().perform({a:'planx',id:G.plans[0].id});ok(ids()===a1.id+'+'+a2.id+' '+b1.id,'plan taken back: back on the list');
/* Go */
D().perform({a:'next',as:1});ok(G.ms==='move','Go');R();ok(/^Go: Next Combat2 unmoved$/.test(lab()),'the button: '+lab());ok(dots()===2,'a dot each');
const l0=doc.getElementById('umlayer');R();ok(l0===doc.getElementById('umlayer'),'not drawn again when nothing changed');
/* what must not count */
const no=(e,m)=>{const u=mu('fighter',E,e);R();ok(n()===2,m);G.units=G.units.filter(x=>x!==u)};
no({left:0},'no moves left');no({st:{Frozen:{u:0}}},'frozen');no({dead:true},'dead');no({owner:2},'someone else’s');no({cd:1},'only being built');
{const u=mu('fighter',E),f=mu('fighter',E,{owner:2});R();ok(n()===2,'held by a battle');G.units=G.units.filter(x=>x!==u&&x!==f)}
{const sea=C.findIndex(c=>c.sea&&c.nb.filter(q=>C[q].sea).length>1),s=mu('warship',sea,{left:2}),c=mu('fighter',sea,{on:s.id});R();const e=U.list().find(q=>q.at===sea);ok(!U.list().some(q=>q.ids.includes(c.id)),'the crew does not count');ok(!!e&&e.ids[0]===s.id,'the ship does: '+ids());G.units=G.units.filter(x=>x!==c&&x!==s)}
ok(!U.list().some(e=>e.def==='castle'),'no castles');
/* jumping */
const S1=()=>U.picked().join('+');
R();U.next();const f=S1();U.next();const g=S1();U.next();const k=S1();ok(f&&g&&f!==g&&k===f,'goes round: '+[f,g,k]);ok(U.at()>=0,'and picks the space');
/* the number on the button never ends the phase */
doc.querySelector('.umn').click();ok(G.ms==='move'&&PH[G.ph]==='Move'&&S1()===g,'clicking the number only jumps');
/* Stay */
while(S1()!==String(b1.id))U.next();const st=()=>doc.querySelector('#ulistz .umstay');ok(!!st()&&st().getAttribute('aria-pressed')==='false','the Stay button');st().click();ok(n()===1&&ids()===a1.id+'+'+a2.id,'stays: off the list');ok(S1()===a1.id+'+'+a2.id,'and on to the next');ok(dots()===1,'its dot is gone');
w.RealmReach.tok(B,1,'archer');ok(st().getAttribute('aria-pressed')==='true','shown as staying');st().click();ok(n()===2,'Stay again undoes it');
/* moving */
const er=D().perform({a:'move',ids:{[a1.id]:1},to,as:1});ok(!er&&a1.at===to&&ids()===a2.id+' '+b1.id,'a moved unit is off, even with a move left; the split rest counts '+er+' '+ids()+' '+a1.left);
/* the setting */
S.umnext=true;const D1=C[to].nb.find(i=>land(i)&&i!==A&&!G.units.some(u=>u.at===i));a2.left=1;D().perform({a:'move',ids:{[a2.id]:1},to,as:1});await sleep(20);ok(S1()===String(b1.id),'setting on: jumps by itself: '+S1());S.umnext=false;
D().perform({a:'move',ids:{[b1.id]:1},to:C[B].nb.find(land),as:1});ok(n()===0&&!dots()&&!/unmoved/.test(lab()),'all moved: nothing left '+lab());ok(U.next()===false,'nowhere to jump');
/* nowhere to go: every neighbour blocked */
const z=mu('fighter',E);const nb=C[E].nb.slice();const sv=nb.map(i=>[i,C[i].dungeon,C[i].sea]);nb.forEach(i=>{C[i].dungeon=false;C[i].sea=true});R();ok(n()===0,'nowhere to go: '+ids());sv.forEach(q=>{C[q[0]].dungeon=q[1];C[q[0]].sea=q[2]});G.units.push();U.st.ver++;ok(n()===1,'free again');
/* an older save without the note */
delete G.mv0;U.st.ver++;ok(n()>=1,'older save: works');
/* speed */
for(let i=0;i<200;i++)mu(['fighter','archer','mage'][i%3],sp[i%sp.length]);U.st.ver++;n();ok(U.st.ms<120,'200 units: '+U.st.ms.toFixed(1)+' ms (jsdom)');
D().perform({a:'next',as:1});R();ok(!doc.getElementById('umlayer'),'no dots outside Move');
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
