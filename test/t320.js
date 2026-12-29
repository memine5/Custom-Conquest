// Request KA: Enhanced visuals, figures on the map and in the battle window: every unit has a figure or a planned token, places, crew on deck, guardian looks, pace, switching
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2],{enh:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const errs=[];
const page=async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:false,media:q,addEventListener(){},addListener(){},removeEventListener(){}});w.console.error=(...a)=>errs.push(String(a[0]))}}).window;await sleep(60);return w};
(async()=>{try{
const w=await page();w.document.getElementById('m-sand').click();await sleep(20);
const D=()=>w.RealmDebug(),G=()=>D().G,C=()=>D().cells,F=w.RealmFigures,draw=()=>D().api.render();
const add=(def,at,o,n=1,x)=>{const r=[];for(let i=0;i<n;i++){const u=Object.assign({id:G().nid++,def,owner:o,at,hp:1,left:3},x);G().units.push(u);r.push(u)}return r};
const clr=()=>{G().units=G().units.filter(u=>u.def==='castle')};G().fogOn=false;
const tok=(at,o,d)=>w.document.querySelector('[data-tok="'+at+'|'+o+'|'+d+'"]');
const land=C().map((c,i)=>i).filter(i=>!C()[i].sea&&!C()[i].dungeon&&!C()[i].cap),A=land[3],sea=C().findIndex(c=>c.sea);
ok(w.RealmEnhanced.on(),'the switch is on');
/* every unit of the game */
const K=F.kit(),none=[],round=['castle','citadel','fort'];
w.RealmRoster().map(d=>d.id||d).concat(Object.keys(K.UNITART).map(i=>K.UNITART[i].game).filter(Boolean)).forEach(id=>{const f=F.of({id:1,def:id,owner:1,at:A},1,id);if(!f&&!round.includes(id))none.push(id);if(f)for(const t of ['ATK','DEFN','DIE','MOVE'])if(!K[t][f.id]&&!(t==='MOVE'&&K.UNITART[f.id].ct))none.push(id+' '+t)});
ok(!none.length,'every unit has a figure with attack, block, death and move '+none.join());
ok(['cr-shade','cr-hulk','cr-wyrm','cr-heart','cr-god'].every(d=>!F.of({id:1,def:d,owner:10,at:A},10,d)),'the army of the god keeps its round tokens');
/* on the map */
add('foot',A,1,3);add('wizard',A,1);const gen=add('general',A,1,1,{hp:5})[0];draw();
let t=tok(A,1,'foot');ok(t&&t.classList.contains('figtok')&&t.querySelector('image')&&/^3/.test(t.querySelector('.lbl').textContent),'a stack is a figure with its number');
ok(!tok(A,1,'wizard').querySelector('.lbl'),'a single unit has no number');
const all=[...w.document.querySelectorAll('.figtok')].map(e=>e.getAttribute('data-tok')).filter(k=>k.startsWith(A+'|'));ok(all[0]===A+'|1|general','the elite stands behind the others: '+all);
ok(!tok(A,1,'general').querySelector('.fghp'),'no HP on an elite that is not hurt');gen.hp=2;draw();ok(/2/.test((tok(A,1,'general').querySelector('.fghp')||{}).textContent||''),'HP shows when it is hurt');
/* off and on again */
const set=v=>{w.RealmSettings.close();w.RealmSettings.open();const s=w.document.getElementById('set-enh');s.checked=v;s.dispatchEvent(new w.Event('change'))};
set(false);ok(!w.document.querySelector('.figtok')&&tok(A,1,'foot'),'off: round tokens at once');set(true);ok(w.document.querySelectorAll('.figtok[data-tok^="'+A+'|"]').length===3,'on: figures at once');
/* crowded spaces */
clr();const many=['foot','fighter','wizard','dragon','monster','siege','rogue','priest'];many.forEach(d=>add(d,A,1));draw();
ok(w.document.querySelectorAll('.figtok').length===8,'8 stacks are figures');
const xs=many.map(d=>[+tok(A,1,d).getAttribute('data-x'),+tok(A,1,d).getAttribute('data-y')]);ok(new Set(xs.map(String)).size===8,'each has a place of its own');
add('storm',A,1);draw();ok(!w.document.querySelector('.figtok')&&tok(A,1,'storm'),'9 stacks are round tokens');
/* crew on deck */
clr();const ship=add('warship',sea,1,1,{hp:2})[0],crew=()=>F.crew(sea,1,'warship').map(f=>f.id);
ok(!crew().length,'an empty ship has an empty deck');add('foot',sea,1,2,{on:ship.id});add('wizard',sea,1,1,{on:ship.id});ok(crew().join()==='foot,foot,wizard','3 aboard, 3 on deck');
add('fighter',sea,1,2,{on:ship.id});ok(crew().length===5,'5 aboard');add('monster',sea,1,3,{on:ship.id});ok(crew().length===5,'8 aboard show the first 5');
clr();const s2=add('warship',sea,2,1,{hp:2})[0];add('foot',sea,2,2,{on:s2.id});add('foot',sea,2,1,{on:s2.id,hid:1});G().hideUnits=true;
ok(F.crew(sea,2,'warship').length<=2,'units this player can not see are not on deck');G().hideUnits=false;
/* guardians */
const L=new Set();let same=true;for(let i=0;i<60;i++){const u={id:1000+i,def:'guardian',owner:9,at:A,dice:[8],full:[8]};const a=F.guard(u);L.add(a);if(F.guard(JSON.parse(JSON.stringify(u)))!==a)same=false}
ok(L.size>=7&&same,'guardians have many looks and each keeps its own: '+L.size);ok(F.guard({id:5,def:'guardian',pk:1})==='gwolf','what the Beast boss calls is a Dire Wolf');
const sz=d=>F.of({id:7,def:'guardian',owner:9,at:A,dice:[d],full:[d]},9,'guardian').z;ok(sz(8)<sz(12)&&sz(12)<sz(20),'the highest die sets the size');
/* the battle window */
clr();G().hideUnits=false;add('foot',A,1,4);add('general',A,1,1,{hp:5});add('fighter',A,2,3);add('hydra',A,2,1,{hp:4});const list=w.RealmArena.groups(A,null,null);
list.forEach(e=>{e.fig=F.of(e.u||{def:e.d,owner:e.o,at:A},e.o,e.d)});const P=w.RealmFigBattle.place([[1],[2]],list,2),at=k=>P.at.find(p=>p.e.d===k);
ok(at('foot').x<380&&at('fighter').x>380&&at('foot').dir===1&&at('fighter').dir===-1,'two sides face each other');
ok(at('general').x<at('foot').x&&at('hydra').x>at('fighter').x,'elites stand behind');ok(P.at.every(p=>p.x>0&&p.x<760&&p.y<320),'everyone is inside the window');
const big=[];for(const o of [1,2])for(const d of many.concat('storm','warship','general','hydra','lich'))big.push({o,d,fig:F.of({def:d,owner:o,at:A},o,d)});const Q=w.RealmFigBattle.place([[1],[2]],big,2);
ok(Q.at.every(p=>p.x>0&&p.x<760)&&new Set(Q.at.map(p=>Math.round(p.x)+','+Math.round(p.y))).size===big.length&&Q.B<P.B,'26 stacks fit, smaller, each in its own place');
ok(!errs.filter(e=>!/Not impl/.test(e)).length,'no errors '+errs.filter(e=>!/Not impl/.test(e)).slice(0,2));
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
