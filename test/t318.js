// Request JY: new castles and towns on the map (998-castle-look.js, docs/boss-art/castle-art.js, castle-styles.js, town-art.js)
const {JSDOM}=require('jsdom');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const wait=t=>new Promise(r=>setTimeout(r,t));
(async()=>{const w=new JSDOM(require('./lib').html(),{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await wait(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const K=w.RealmCastle.kit(),d=w.document;
// the art itself: every style, every step
const sq=(x,y)=>[[x-28,y-26],[x+28,y-26],[x+28,y+26],[x-28,y+26]];
const st=Object.keys(K.CSTY);ok(st.length===20&&st.every(s=>K.TOWNW[s]),'20 styles, each with its own path and wall');
ok(Object.values(w.RealmAJ.MADT).every(s=>K.CSTY[s]),'every deck has a castle style');
for(const s of st){let bad=0,n=[];for(let lv=0;lv<8;lv++){const T=K.townArt({st:s,lv,col:'#123456',x:0,y:0,cap:sq(0,0),sp:[{poly:sq(56,0),c:[56,0]},{poly:sq(56,52),c:[56,52]}]}),a=T.back+T.front+T.defs+K.castleArt(T.form,s,'#123456',T.bare);
  if(/NaN|undefined|"@"/.test(a))bad++;if(T.form!==(lv>=7?'cap3':lv>=4?'cap2':'cap1'))bad++;n.push((T.back+T.front).split('<use').length-1);
  if(lv<2&&T.back.includes('stroke-width="5"'))bad++;}
 ok(!bad&&n[0]===0&&n[1]>=1&&n[2]>n[1]&&n[7]>=n[3],s+' draws at every step, houses '+n.join(' '));}
{const o={st:'rock',lv:3,col:'#111111',x:0,y:0,cap:sq(0,0),sp:[{poly:sq(56,0),c:[56,0]}]};ok(K.townArt(o).front===K.townArt(o).front,'the same town is always drawn the same');
 const h=K.townArt.outline([sq(0,0),sq(56,0)],0)[0].length;ok(h===6,'the wall goes around both spaces together ('+h+' corners)');}
// a real game
w.document.getElementById('m-local').click();await wait(60);
for(let i=0;i<3&&w.RealmDebug().G.units.length<4;i++){d.getElementById('l-start').click();await wait(150);}
const D=w.RealmDebug(),G=D.G,c=D.cells,CL=w.RealmCastle.CL,render=D.api.render;
render();
const cap=c.findIndex(x=>x.cap===1),q=n=>d.querySelector('#map [data-castle="'+n+'"]'),look=n=>q(n)&&q(n).querySelector('.clcastle').getAttribute('data-look').split('|');
ok(look(cap)&&look(cap)[0]==='cap1','a capital starts as the small castle');
const s1=look(cap)[1],c1=look(cap)[2];ok(s1===w.RealmAJ.MADT[G.intro&&G.intro.dk?G.intro.dk[1]:'']||K.CSTY[s1],'in the style of its deck: '+s1);
ok(/^#[0-9a-f]{6}$/i.test(c1),'its roof has the colour of the kingdom '+c1);
const made=CL.made,el0=q(cap);for(let i=0;i<5;i++)render();ok(CL.made===made&&q(cap)===el0,'nothing is drawn again when nothing changed');
G.city={lv:[0,4,0,0,0,0,0,0,0],sp:[0,3,0,0,0,0,0,0,0],t:Array(9).fill(G.turn),sg:Array(9).fill(G.turn)};render();
ok(look(cap)[0]==='cap2'&&q(cap).querySelectorAll('image[data-pic^="town"]').length>=1,'step 4: the big castle and one picture for the town');
const other=c.findIndex(x=>x.cap===2);
await wait(1500);ok(!d.querySelector('.cllive')&&q(cap).querySelectorAll('image').length===2,'after the scene only the still pictures are left');
G.city.lv[1]=7;render();ok(look(cap)[0]==='cap3','step 7: the grand castle');
// captured capital
const cu=G.units.find(u=>u.at===cap&&u.def==='castle');cu.owner=2;c[cap].owner=2;render();await wait(2600);w.RealmCastle.draw();
ok(look(cap)[1]===s1&&look(cap)[2]===look(other)[2]&&look(cap)[2]!==c1,'captured: same style, roofs of the new owner');
ok(q(cap).querySelector('[data-pic^="town"]').getAttribute('data-pic').includes(c1),'the town keeps the first kingdom\'s colour');
cu.owner=1;c[cap].owner=1;render();await wait(2600);
// built castles
const free=c.map((x,n)=>!x.sea&&!x.cap&&!x.dungeon&&!G.units.some(u=>u.at===n)?n:-1).filter(n=>n>=0),b=free[5];
const mk=(def,o,at,x)=>{const u=Object.assign({id:G.nid++,def,owner:o,at,hp:x&&x.hp||10,left:0},x);G.units.push(u);return u};
const mx=cu.hp;const u1=mk('castle',1,b,{hp:mx,bld:1});c[b].owner=1;render();
ok(look(b)&&look(b)[0]==='castle'&&look(b)[1]===s1,'a built castle has the style of its builder');
const tk=()=>[...d.querySelectorAll('#map [data-tok]')].find(t=>t.getAttribute('data-tok').startsWith(b+'|')&&t.getAttribute('data-tok').includes('|castle'));
ok(tk()&&tk().style.opacity==='0','its round token is hidden');
D.api.setMoveSel([],b);render();ok(tk().style.opacity!=='0','the token shows when the space is selected');D.api.setMoveSel([],-1);render();ok(tk().style.opacity==='0','and is hidden again');
ok(!q(b).querySelector('text.lbl'),'no HP while it is whole');u1.hp=mx-1;render();ok(q(b).querySelector('text.lbl').textContent==='♥'+(mx-1),'HP shows when it is damaged');u1.hp=mx;
u1.owner=2;c[b].owner=2;render();await wait(3500);w.RealmCastle.draw();ok(look(b)[1]===s1&&look(b)[2]===look(other)[2],'captured: the style stays, the roof is new');
const vis=w.RealmCastle.plan().some(p=>p.n===b);u1.owner=9;render();ok(vis&&w.RealmCastle.plan().find(p=>p.n===b),'a neutral castle is drawn too');
u1.dead=1;G.units=G.units.filter(u=>u!==u1);render();ok(!q(b),'a destroyed castle is gone from the map');
ok(Object.keys(CL.pic).length===new Set([...d.querySelectorAll('#map image[data-pic]')].map(e=>e.getAttribute('data-pic'))).size,'pictures nobody shows are dropped');
{const r=D.applyIntent;G.ph=5;G.gold[1]=500;G.castleBought[1]=0;c[free[8]].owner=1;const n0=G.units.length;const m=r(1,{a:'buy',def:'castle',at:free[8]});const u=G.units.find(u=>u.def==='castle'&&u.at===free[8]);ok(u&&u.bld===1&&G.units.length>n0,'a bought castle remembers its builder '+(u?'':'(not bought: '+m+')'));}
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
