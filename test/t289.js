// Request JC: private marks: placing, numbers, sharing, when they vanish, what others get sent.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2],{ko:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const start=async(n,set)=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}})}}).window;await sleep(120);
 w.document.getElementById('m-local').click();await sleep(20);const L=w.RealmDebug().NET.lobby;L.sz=n>6?'l':n>4?'m':L.sz;for(let k=1;k<=8;k++)L.cfg[k].off=k>n;Object.assign(L.set,{bosses:false,bigboss:false},set||{});w.RealmDebug().perform({a:'newmap'});for(let k=1;k<=n;k++)L.cfg[k].rd=true;w.document.getElementById('l-start').click();await sleep(30);
 const D=()=>w.RealmDebug(),x={w,D,G:()=>D().G,C:D().cells,PH:w.RealmSim().PH,KO:w.RealmKO,M:w.RealmMoments};
 x.cas=k=>x.G().units.filter(u=>u.owner===k&&u.def==='castle'&&!u.dead);
 x.mu=(def,o,at,e)=>{const u=Object.assign({id:x.G().nid++,def,owner:o,at,hp:1,left:2},e||{});x.G().units.push(u);return u};
 x.play=p=>{x.G().ph=x.PH.indexOf(p||'Move');x.G().turn=Math.max(3,x.G().turn)};
 x.see=()=>{x.KO.check();D().api.render()};x.off=k=>!!x.G().off[k];return x};
(async()=>{try{
const x=await start(4,{fog:false,hidden:false}),R=x.w.RealmMarks,doc=x.w.document;x.play('Move');x.see();const G=x.G(),C=x.C,land=i=>!C[i].sea&&!C[i].dungeon;
G.hideUnits=false;G.fogOn=false;const free=C.map((c,i)=>i).filter(i=>land(i)&&!c0(i));function c0(i){return C[i].cap||G.units.some(u=>u.at===i)}
const at=(k,n)=>G.marks&&G.marks[k]&&G.marks[k].m[n],set=(k,n,w)=>R.do(k,{a:'set',at:n,k:w}),A=free[0],B=free[1],sw=()=>R.sweep();
/* placing */
ok(set(1,A,'trap')===''&&at(1,A).k==='trap','placed');set(1,A,'hid');ok(at(1,A).k==='hid'&&Object.keys(G.marks[1].m).length===1,'a new kind replaces the old one');

set(1,A,'hid');ok(!at(1,A),'the same kind again removes it');
const sea=C.findIndex(c=>c.sea),dg=C.findIndex(c=>c.dungeon);set(1,sea,'flag');set(1,dg,'ask');ok(at(1,sea)&&at(1,dg),'sea and dungeon spaces work');
for(const bad of [{a:'set',at:99999,k:'trap'},{a:'set',at:A,k:'__proto__'},{a:'set',at:'x',k:'trap'},{a:'set',k:'trap'},{a:'zzz'},null])R.do(1,bad);ok(Object.keys(G.marks[1].m).length===2,'nonsense is refused');
R.do(1,{a:'clear'});ok(!Object.keys(G.marks[1].m).length,'clear all');
/* who sees what */
set(1,A,'trap');set(2,B,'hid');
const snap=k=>JSON.parse(JSON.stringify(x.D().snapshot(k)));
let s1=snap(1),s2=snap(2),s3=snap(3),sp=snap(12);
ok(s1.G.marks[1].m[A].k==='trap'&&!s1.G.marks[2],'player 1 gets only their own');ok(s2.G.marks[2].m[B].k==='hid'&&!s2.G.marks[1],'player 2 too');ok(!Object.keys(s3.G.marks).length,'player 3 gets nothing');ok(!sp.G.marks,'watchers get nothing');
ok(JSON.stringify(Object.keys(s1.G.marks[1].m[A]))==='["k"]','the notes behind a mark stay on the host');
G.ally=[[1,2]];ok(!snap(1).G.marks[2],'allies see nothing until it is shared');R.do(2,{a:'on',on:true});s1=snap(1);ok(s1.G.marks[2].m[B].k==='hid'&&!snap(3).G.marks[2],'shared: only the ally');
const C2=free[2];set(2,C2,'flag');ok(!!snap(1).G.marks[2].m[C2],'new marks are shared too');
x.D().api.render();const lay=()=>[...doc.querySelectorAll('#marklayer .mrk')];ok(lay().length===3,'drawn: mine and the ally’s: '+lay().length);ok(lay().filter(g=>g.getAttribute('opacity')).length===2,'the ally’s are faded');
set(1,B,'ask');x.D().api.render();ok(R.list().filter(m=>m.at===B).length===2,'both marks on one space');ok(/Your mark: Question mark\. 📍 .+’s mark: Hidden units\./.test(R.text(B)),'and in the space info: '+R.text(B));
const l0=doc.getElementById('marklayer');x.D().api.render();ok(l0===doc.getElementById('marklayer'),'not drawn again when nothing changed');
G.ally=[];ok(!snap(1).G.marks[2],'alliance over: gone');x.D().api.render();ok(lay().length===2,'also from the screen');R.do(2,{a:'on',on:false});
/* when they vanish */
const clr=()=>[1,2,3].forEach(k=>R.do(k,{a:'clear'}));
const kinds=['trap','hid','ask','flag'],left=(n,f)=>kinds.filter(w=>{clr();G.traps=[];G.units=G.units.filter(u=>!u.__t);set(1,n,w);f&&f();sw();return !!at(1,n)}).join();
const put=(o,n,e)=>x.mu('fighter',o,n,Object.assign({__t:1},e||{}));
ok(left(A)==='trap,hid,ask,flag','nothing happens: all stay');
ok(left(A,()=>put(2,A))==='trap,flag','enemy units appear: hidden units and question mark go');
ok(left(A,()=>put(1,A))==='flag','your own units enter: only the flag stays');
ok(left(A,()=>{const u=put(1,B);u.mv={s:(G.mvseq=(G.mvseq||0)+1),r:[free[3],A,B],tp:0}})==='flag','just passing through counts');
ok(left(A,()=>{const u=put(1,B);u.mv={s:(G.mvseq=(G.mvseq||0)+1),r:[A,B],tp:0}})==='trap,hid,ask,flag','leaving does not');
ok(left(A,()=>{G.traps=[{t:'sinkhole',o:2,at:A,hid:true}]})==='trap,hid,ask,flag','a hidden trap gives nothing away');
ok(left(A,()=>{G.traps=[{t:'sinkhole',o:2,at:A,hid:false}]})==='hid,flag','a revealed trap: trap and question mark go');
ok(left(A,()=>{G.traps=[{t:'ambush',o:1,at:A,hid:true}]})==='trap,hid,ask,flag','your own trap does not count');
G.traps=[];G.units=G.units.filter(u=>!u.__t);
ok(left(A,()=>put(2,A,{hid:true}))==='trap,hid,ask,flag','a hidden enemy gives nothing away');
/* units already there when it is placed */
clr();G.units=G.units.filter(u=>!u.__t);const mine=put(1,A),his=put(2,A);set(1,A,'hid');sw();ok(at(1,A),'units that were there already do not count');mine.at=B;sw();ok(at(1,A),'they leave');mine.at=A;sw();ok(!at(1,A),'and come back: that counts');
G.units=G.units.filter(u=>!u.__t);set(1,A,'hid');x.mu('castle',2,A,{hp:3,__t:1});sw();ok(at(1,A),'a castle is not a hidden unit');G.units=G.units.filter(u=>!u.__t);
/* a trap that goes off, through a real move */
clr();const from=free.find(i=>C[i].nb.some(n=>free.includes(n))),to=C[from].nb.find(n=>free.includes(n));G.traps=[{t:'sinkhole',o:2,at:to,hid:true}];set(3,to,'trap');set(3,from,'trap');const w3=x.mu('fighter',1,from,{hp:9,left:3});C[from].owner=1;G.ms='';
const er=x.D().perform({a:'move',ids:{[w3.id]:1},to,as:1});ok(!er&&!at(3,to)&&at(3,from),'the trap goes off: its mark goes, the other stays ('+er+')');
/* out of the game, bots, saving */
G.off[3]=true;ok(set(3,A,'flag')!=='','a kingdom that is out cannot mark');sw();ok(!G.marks[3],'and its marks are gone');G.off[3]=false;
clr();set(1,A,'hid');R.do(1,{a:'on',on:true});const back=JSON.parse(JSON.stringify(x.D().snapshot()));ok(back.G.marks[1].on&&back.G.marks[1].m[A].k==='hid'&&Array.isArray(back.G.marks[1].m[A].u),'a save keeps everything');
delete G.marks;x.D().api.render();ok(!doc.getElementById('marklayer')&&!R.sweep().length,'an older save without marks is fine');
/* the wheel */
const W=x.w.RealmMarkWheel;ok(!!doc.getElementById('markbtn')&&!doc.getElementById('markbtn').hidden,'the Mark button is there');
W.arm(true);ok(doc.body.classList.contains('mkarm')&&!doc.getElementById('mkhint').hidden,'Mark asks for a space');G.win.over={w:1};x.D().api.render();ok(!doc.body.classList.contains('mkarm'),'and stops when the game ends');G.win.over=null;
console.log(fails?'FAILS '+fails:'PASS');process.exit(fails?1:0)}catch(e){console.log('FAIL exception',e&&e.stack||e);process.exit(1)}})();
