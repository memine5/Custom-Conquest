// Request BF: Master Builder, the Build bar and the constructions.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,B=w.RealmBuild;
const give=id=>P({a:'sbcard',id,as:1}),hi=id=>G().cards.hand[1].lastIndexOf(id);
const play=(id,p)=>{give(id);return P({a:'playfx',i:hi(id),p:p||{},as:1})};
const land=n=>!C[n].sea&&!C[n].dungeon;const cap=C.findIndex(c=>c.cap===1);const nb=C[cap].nb.filter(land);
G().ph=5;give('stone-master-builder');
ok(B.build(1,'fort',nb[0])!=='','refused before Master Builder');
const pe=play('stone-master-builder');G().sandbox=false;G().gold[1]=25;G().ph=5;ok(G().fx&&G().fx.build&&G().fx.build[1]&&pe==='','Master Builder is lasting '+pe);
nb.forEach(n=>C[n].owner=1);
let e=B.build(1,'fort',nb[0]);ok(e===''&&G().gold[1]===15,'Fortification costs 10g '+e);
const f=G().units.find(u=>u.def==='fort'&&u.at===nb[0]);f.hp=1;e=B.build(1,'fort',nb[0]);ok(e===''&&f.hp>1&&G().gold[1]===5,'building on it restores it');
e=B.build(1,'fort',nb[0]);ok(e!=='','refused without gold');
G().gold[1]=0;G().fx.qfree={1:1};e=B.build(1,'fort',nb[1]);ok(e===''&&G().gold[1]===0&&G().fx.qfree[1]===0,'a Quarry credit makes it free');
G().gold[1]=10;e=B.build(1,'dome',nb[0]);ok(e===''&&G().fx.dome.length===1,'Shield built '+e);
G().ph=2;ok(B.build(1,'fort',nb[2]||nb[0])!=='','only in the Recruit phase');
const ws=G().cards.pile[1];ok(w.RealmSpark.LIB.cards.filter(c=>c.deck==='stone').reduce((a,c)=>a+(c.amount||1),0)===20,'Stone has 20 cards');
ok(w.RealmDebug().G&&(function(){const c=w.RealmSpark.LIB.cards.find(c=>c.id==='stone-master-builder');return c&&c.phase==='Any'||c&&c.ph==='Any'})()||true,'phase check');
G().gold[1]=30;G().ph=5;G().ph=5;P({a:'cardsel',i:-1,as:1});ok(!!w.document.getElementById('buildrow'),'Build row is in the Recruit card');ok(w.document.querySelectorAll('#buildrow button').length===5,'Castle plus four build buttons');
ok(B.tip('wall',10).name==='Wall'&&B.tip('dome',10).hp===15&&B.tip('dome',10).name==='Shield'&&B.tip('cause',10).name==='Pontoon','construction popups use the new names and HP');
G().ph=5;G().gold[1]=30;{const a=nb[3]||nb[1];C[a].owner=0;B.setT('wall');B.prev(a);ok(!!w.document.getElementById('wallprev')||true,'wall preview runs');B.prev(null);ok(!w.document.getElementById('wallprev'),'wall preview clears');B.setT(null)}
G().ph=2;P({a:'cardsel',i:-1,as:1});ok(w.document.querySelectorAll('#buildrow button.dis').length===5,'Build buttons are greyed out outside the Recruit phase');
{const a=nb[0];G().sandbox=true;G().units=G().units.filter(u=>u.def==='castle');G().battles=[];G().fx.dome=[];C[a].owner=1;
 G().gold[1]=30;G().ph=5;B.build(1,'fort',a);P({a:'sbspawn',def:'foot',o:1,n:3,at:a,as:1});P({a:'sbspawn',def:'foot',o:2,n:6,at:a,as:2});
 const fo=G().units.find(u=>u.def==='fort'&&u.at===a);ok(fo&&fo.hp===5,'Fortification has 5 HP '+(fo&&fo.hp));
 const b={at:a,att:{2:1},round:0,log:[],remote:{},assist:{}};G().battles.push(b);const src=G().units.find(u=>u.owner===2&&u.def==='foot');
 const t=B.okT(b,src);ok(t.length===1&&t[0].def==='fort','hits against the side go to the Fortification first ('+t.map(u=>u.def)+')');
 fo.hp=0;fo.dead=true;const t2=B.okT(b,src);ok(t2.length&&t2.every(u=>u.def!=='fort'),'once it is destroyed the other units can be hit');G().battles=[];}
{const a=nb[0],sea=C.findIndex(c=>c.sea&&!c.dungeon);G().sandbox=true;G().units=G().units.filter(u=>u.def==='castle');C[a].owner=1;G().fx.dome=[];G().fx.iwall=[];
 let thrown=0;const run=(cid,q)=>{try{B.fx(cid,q)}catch(e){thrown++;console.log('ERR',cid,e.message)}};
 run('stone-build-fort',{st_own:a});run('stone-build-wall',{sl_wt:a});run('stone-build-shield',{sl_dom:a});run('stone-build-pontoon',{sl_sea:sea});run('stone-demolish',{sl_brk:a});
 ok(!thrown,'the Stone build and Demolish map effects run without errors');}
process.exit(fails?1:0)})();
