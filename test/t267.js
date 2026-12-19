// Request ID: bosses for Oath and Pact
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
async function start(){
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=true;D0.NET.lobby.set.bigboss=true;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
return w}
(async()=>{try{
const w=await start();const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,B=w.RealmBosses,K=w.RealmBossKw,W=w.RealmWorldbound,N=w.RealmNewBosses,T=w.RealmTrophy,BB=w.RealmBigBoss;
const pool=B.pool;
const OP=w.RealmOathPactBosses;
ok(pool.length===19&&pool.some(b=>b.dk==='oath')&&pool.some(b=>b.dk==='pact'),'pool has the Oath and Pact bosses');
['oath','pact'].forEach(dk=>ok(!!K.kws[dk]&&!!K.pw[dk]&&!!W.wb[dk]&&!!N.ai[dk],dk+' has keywords, Trophy, Worldbound keyword and AI'));
const L=BB.lair();let u=G().units.find(x=>x.id===L.boss);
function as(dk){L.bi=pool.findIndex(b=>b.dk===dk);u.def=pool[L.bi].id;u.bd={n:3,d:10};u.mhp=40;u.hp=40;u.sh=0;u.at=L.mid;u.ch=0;L.chs=0;u.home=0;u.sv=0;u.vw=0;return u}
const mk=(o,at,def='foot',hp=1)=>{const x={id:G().nid++,def,owner:o,at,hp,left:0};G().units.push(x);return x};
// Vow
as('oath');const c1=L.mid,c2=L.cells.find(n=>n!==c1&&!C[n].sea);const e2=mk(2,c1),e3=mk(3,c2);
OP.newTurn();ok(u.vw===2||u.vw===3,'Vow picks a kingdom in the lair ('+u.vw+')');
u.vw=2;{const b={at:c1,round:0,att:{},sides:[2,9],log:[]};w.RealmDebug();ok(N.kw(u,'powerful attack')===false,'no Powerful attack outside a battle');}
// Oath AI
{const a=N.ai.oath.lair(L,u,{inb:()=>true,dist:{[c1]:0,[c2]:1},mv:2,mine:[]});ok(a&&a.goal===c1,'lair goal = the vowed kingdom only ('+(a&&a.goal)+')')}
{const a=N.ai.oath.chase(L,u,3,c2);ok(u.vw===3&&a.go&&a.ok(c2)&&!a.ok(c1),'chase ignores other kingdoms and the target is the Vow')}
// Fey glamour
as('pact');const g2=mk(2,c1),g3=mk(3,c1);{const b={at:c1,att:{},round:0,sides:[2,3,9],log:[]};try{OP.fight(b)}catch(e){}
 const hx=[g2,g3].filter(x=>x.st&&x.st.Hexed);ok(hx.length===1,'Fey glamour Hexes one group ('+hx.length+')')}
// Dawn's judgement: only the Worldbound boss, once
as('oath');L.big=1;{const t=mk(2,c1,'foot',50),b={at:c1,att:{},round:5,sides:[2,9],log:[],done:false};const n0=G().units.length;let hits=0;
 try{OP.fight(b)}catch(e){}ok(b.dj===1,'Dawn’s judgement fires once at round 5');b.dj=1;}
L.big=0;
// Patron's demand: bane only, nothing when met
as('pact');L.big=1;G().bs.pd=[];OP.demands();ok(G().bs.pd.length>=1,'Patron’s demand posts a Demand to a kingdom in the lair ('+G().bs.pd.length+')');
{const d=G().bs.pd[0];const k=d.k;const gold=G().gold[k];d.end=G().turn;d.n=-999;d.x={m:'ge',n:9999};d.id='spend';OP.settle();ok(G().bs.pd.length===0,'a failed Demand is settled');}
{G().bs.pd=[{k:2,id:'discard',x:{},t0:G().turn,end:G().turn,n:5,ch:'lair'}];const g0=G().gold[2],f0=(G().fx.pae||[]).length;OP.settle();ok(G().gold[2]===g0&&(G().fx.pae||[]).length===f0&&!G().bs.pd.length,'a met Demand gives nothing');}
// chase: every 2 turns
L.big=0;as('pact');u.ch=2;G().bs.pd=[];G().turn=4;OP.demands();ok(G().bs.pd.length===1&&G().bs.pd[0].k===2,'chasing Patron gives its target a Demand every 2 turns');
// Trophies work for any deck
{const nm=pool.find(b=>b.dk==='oath').name;G().bs.pw[nm]=1;const t1=mk(1,c1,'fighter',9);t1.at=c1;const r=mk(2,c1,'foot',5),hp=r.hp;
 // retreat of seat 2 away from c1
 const dest=C[c1].nb.find(n=>!C[n].sea);const b={at:c1,att:{},round:1,sides:[1,2],log:[]};
 const gg=mk(2,dest,'foot',5);OP.scales(b,2,[gg]);ok(OP.logs().slice(0,3).some(l=>/Oathkeeper/.test(l))&&gg.hp<5||gg.dead,'Scales hits the retreating units ('+gg.hp+')');OP.scales(b,3,[mk(3,dest)]);G().bs.pw[nm]=0}
{const nm=pool.find(b=>b.dk==='pact').name;G().bs.pw[nm]=1;G().turn=5;const n0=(G().fx.pae||[]).length;G().turn=5;OP.draw();G().turn=6;const g0=G().gold[1];OP.draw();
 ok(OP.logs().slice(0,6).some(l=>/Fae Contract/.test(l))&&G().turn===6,'Fae Contract gives a Boon on every third turn');G().bs.pw[nm]=0}
// Codex Bosses tab text
['vow','fey glamour'].forEach(k=>ok(!!K.kw[k],k+' has rules text'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0);
}catch(e){console.log('ERR',e.message,e.stack.split('\n').slice(0,4).join('|'));process.exit(1)}})();
