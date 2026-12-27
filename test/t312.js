// Corruption: Hearts far from every homeland on every map type, 4 kingdoms and a god, size by players, minions only on Hearts or the god, calm first turns
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};const errs=[];
const lob=async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.console.error=(...a)=>{const t=String(a[0])+(a[1]||'');if(!/getContext/.test(t))errs.push(t.slice(0,300))};w.addEventListener('error',e=>errs.push(String(e.error&&e.error.stack||e.message).slice(0,500)))}}).window;await sleep(80);
 w.__CRPOP=1;w.document.getElementById('m-local').click();await sleep(10);w.document.querySelector('.crpb.cr').click();await sleep(20);return w};
const seats=(w,n)=>{const L=w.RealmDebug().NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>n;return L};
const start=async(w,n)=>{const L=w.RealmDebug().NET.lobby;for(let k=1;k<=n;k++)L.cfg[k].rd=true;w.document.getElementById('l-start').click();await sleep(40)};
const bfs=(C,s)=>{const d={},q=s.slice();s.forEach(x=>d[x]=0);for(let i=0;i<q.length;i++)C[q[i]].nb.forEach(m=>{if(d[m]===undefined&&!C[m].dungeon){d[m]=d[q[i]]+1;q.push(m)}});return d};
const ids=(C,f)=>C.map((c,n)=>f(c,n)?n:-1).filter(n=>n>=0);
(async()=>{try{
let w=await lob(),D=()=>w.RealmDebug();
/* ---- the maps ---- */
let tot=0,far4=0,min=99,gap2=0,ms=0;
for(const mt of ['continent','ring','arch','twin','spine','cring','fjord','mirror']){let bad=[];for(const n of [1,2,3,4])for(let i=0;i<3;i++){const L=seats(w,n);L.mt=mt;const t0=Date.now();D().perform({a:'newmap'});ms+=Date.now()-t0;const C=D().cells,H=ids(C,c=>c.hrt),home=ids(C,c=>c.owner>0),caps=ids(C,c=>c.cap),dh=bfs(C,home);tot++;
  if(caps.length!==n)bad.push(n+': '+caps.length+' capitals');if(H.length!==Math.max(2,n))bad.push(n+': '+H.length+' Hearts');const f=Math.min(...H.map(x=>dh[x]===undefined?99:dh[x]));min=Math.min(min,f);if(f>=4)far4++;
  if(mt!=='arch'&&home.length!==n*(n>2?12:10))bad.push(n+': homelands '+home.length);if((C.filter(c=>!c.sea).length>105)!==(n>2)&&mt!=='ring')bad.push(n+': size '+C.filter(c=>!c.sea).length);
  if(H.some(x=>C[x].dungeon||C[x].sea||C[x].owner||C[x].nb.some(y=>C[y].dungeon)))bad.push(n+': a Heart next to a dungeon');if(!C.some(c=>c.dungeon))bad.push(n+': no dungeon');
  const near=caps.map(c=>{const d=bfs(C,[c]);return Math.min(...H.map(x=>d[x]))});if(Math.max(...near)-Math.min(...near)<=2)gap2++;
  if((mt==='arch'||mt==='cring')&&n<3){const isl={};let q0=0;C.forEach((c,s)=>{if(c.sea||isl[s]!==undefined)return;const q=[s];isl[s]=q0;while(q.length)C[q.pop()].nb.forEach(m=>{if(!C[m].sea&&isl[m]===undefined){isl[m]=q0;q.push(m)}});q0++});const hs=H.map(x=>isl[x]);if(new Set(hs).size<hs.length||home.some(x=>hs.includes(isl[x])))bad.push(n+': shared island')}}
 ok(!bad.length,mt+': kingdoms, Hearts, homelands, dungeons '+bad.slice(0,4).join('; '))}
ok(far4>=tot*.95&&min>=3,'Hearts at least 4 spaces from every homeland on '+far4+' of '+tot+' maps, never closer than '+min);ok(gap2>=tot*.93,'no kingdom is much closer to a Heart: '+gap2+' of '+tot);ok(ms/tot<2500,'a map takes '+Math.round(ms/tot)+' ms');
/* ---- the lobby ---- */
const $=id=>w.document.getElementById(id);let L=seats(w,2);L.mt='ring';D().perform({a:'newmap'});D().api.render();
ok($('l-msize').hidden,'no size menu');const sc=(k,p)=>w.RealmDebug().perform(Object.assign({a:'lobby',seat:k},p)),oc=k=>[...w.document.querySelectorAll('#l-seats input[type=checkbox]')];
L=seats(w,5);D().perform({a:'newmap'});ok(ids(D().cells,c=>c.cap).length===5,'a fifth player gets in');
await start(w,5);ok(D().NET.lobby&&/volunteer/.test($('l-status').textContent),'5 without a volunteer do not start: '+$('l-status').textContent);
w.document.querySelectorAll('.crvol')[2].click();await start(w,5);ok(!D().NET.lobby&&D().G.cr&&D().G.cr.gp.k===3&&D().G.cr.n===4&&D().G.cr.hearts.length===4,'with one: 4 kingdoms and a god');ok(ids(D().cells,c=>c.cap).length===4,'4 homelands');w.close();
/* ---- one player ---- */
w=await lob();await start(w,1);let G=()=>D().G,cr=()=>G().cr,R=w.RealmCr;ok(cr().hearts.length===2&&cr().hearts.every(x=>x.mhp===10)&&ids(D().cells,c=>c.cap).length===1,'alone: 2 Hearts with 10 HP');
R.kinds.none={n:'none',ic:'?',on:'',off:''};cr().hearts.forEach(x=>x.kd='none');cr().mana=0;for(let i=0,l=ids(D().cells,(c,n)=>!c.sea&&!c.dungeon&&!c.cap&&!cr().cor[n]);Object.keys(cr().cor).length<12;i++)R.taint(l[i],true);
const nS=()=>G().units.filter(u=>u.def==='cr-shade'&&!u.dead).length;R.recruit();ok(nS()===Math.floor(Object.keys(cr().cor).length/6),'alone: 1 free Shade for every 6 corrupted spaces');w.close();
/* ---- minions ---- */
w=await lob();seats(w,3);D().perform({a:'newmap'});await start(w,3);w.RealmSim().quiet(true);const PH=w.RealmSim().PH,C=()=>D().cells;R=w.RealmCr;R.kinds.none={n:'none',ic:'?',on:'',off:''};cr().hearts.forEach(x=>x.kd='none');
const put=(def,owner,at,n=1,x={})=>{const o=[];for(let i=0;i<n;i++){const u=Object.assign({id:G().nid++,def,owner,at,hp:1,left:2},x);G().units.push(u);o.push(u)}return o},wipe=()=>{G().units=G().units.filter(u=>u.def==='castle'||u.def==='cr-heart'||u.def==='cr-god');G().battles=[]};
const mins=()=>G().units.filter(u=>/^cr-(shade|lurker|watcher|hulk|wyrm)/.test(u.def)&&!u.dead);
const H=cr().hearts;wipe();cr().mana=12;R.recruit();ok(mins().length>3&&mins().every(u=>H.some(x=>x.at===u.at)),mins().length+' minions, all on Hearts');
wipe();put('foot',1,H[0].at);put('foot',1,H[1].at);cr().mana=12;R.recruit();ok(mins().length&&mins().every(u=>u.at===H[2].at),'units on a Heart block it');
wipe();H.forEach(x=>put('foot',1,x.at));cr().mana=12;R.recruit();ok(!mins().length&&cr().mana===12,'every Heart blocked: nothing comes, the mana stays: '+cr().mana);
/* ---- the calm turns ---- */
const walk=()=>{for(let i=0;i<6;i++){cr().mvT=0;mins().forEach(u=>{delete u.crm;u.left=2});R.minions()}};
const free=ids(C(),(c,n)=>!c.sea&&!c.dungeon&&!c.cap&&!cr().cor[n]),edge=ids(C(),(c,n)=>!c.sea&&!c.dungeon&&cr().cor[n]&&c.nb.some(x=>free.includes(x)))[0];
for(const id of ['cr-shade','cr-hulk','cr-lurker','cr-watcher','cr-wyrm']){let out=0;for(const t of [1,2,3]){G().turn=t;wipe();put(id,9,edge,2,{hp:2});const f=C()[edge].nb.find(x=>free.includes(x));put('foot',1,f,1);walk();out+=mins().filter(u=>!cr().cor[u.at]).length}ok(!out,id+' stays on corruption in turns 1 to 3')}
{G().turn=2;wipe();const g=put('cr-shade',9,edge,5),f=C()[edge].nb.find(x=>free.includes(x)),o=put('foot',1,f,1);R.happen(R.castNow('command',{key:'x',o:'hunt',from:edge,to:f,at:[f],ks:[1],ids:[o[0].id],us:g}));walk();ok(mins().every(u=>cr().cor[u.at]),'a Command does not break the calm')}
{G().turn=2;cr().mana=40;cr().cast=null;ok(!['go'].some(m=>{for(let i=0;i<20;i++){const p=R.pick&&R.pick(m);if(p&&/command|gift/.test(p.id))return true}return false}),'the game does not waste Command or Dark Gift then')}
{G().turn=2;wipe();put('guardian',9,edge,2,{crg:1,hp:1,dice:[6],full:[6]});const f=C()[edge].nb.find(x=>free.includes(x));put('foot',1,f,1);cr().mvT=0;R.minions();ok(G().units.filter(u=>u.def==='guardian'&&u.crg&&!u.dead).every(u=>cr().cor[u.at]),'nor do guardians that hunt')}
D().api.render();ok(/until turn 4/.test($2('crbar')),'the bar says it');function $2(i){const e=w.document.getElementById(i);return e?e.textContent:''}
{G().turn=4;wipe();const f=C()[edge].nb.find(x=>free.includes(x));put('cr-shade',9,edge,2);put('foot',1,f,1);walk();ok(mins().some(u=>!cr().cor[u.at]),'from turn 4 they walk');D().api.render();ok(!/until turn 4/.test($2('crbar')),'and the bar is quiet')}
w.close();
ok(!errs.length,'no errors '+[...new Set(errs)].slice(0,3).join('\n'));
}catch(e){fails++;console.log('FAIL crash',e.stack)}
console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
