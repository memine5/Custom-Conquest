// Request EO: Heart of the Mountain = Tough, Smoke Bomb timing, Choking Smoke spreads twice
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById("l-start").click();{const k=w.document.querySelector("#intro .iskip");if(k)k.click()}
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,SM=w.RealmSmoke;
const f=G().fx||(G().fx={});f.smoke={};
const cp=C.findIndex(c=>c.cap===1);
const mkE=(o,at,e)=>{f.smoke[at]=Object.assign({o,ow:C[at].owner||0,rv:{}},e)};
G().turn=3;G().ph=5;
// Smoke Bomb: not at the start of the next turn, but when the same phase starts
const A=C.findIndex(c=>!c.sea&&!c.dungeon&&c.nb.filter(x=>!C[x].dungeon).length>=2&&!c.cap);
mkE(1,A,{bomb:3,bph:5});G().turn=4;G().ph=1;SM.smkTick();ok(!f.smoke[A].spd,'bomb: not at the start of the next turn');
G().ph=5;SM.smkTick();ok(f.smoke[A].spd&&C[A].nb.filter(x=>!C[x].dungeon).every(x=>f.smoke[x]),'bomb: spreads when the phase it was played in starts');
// Choking Smoke: two spreads, one a turn, then stops
f.smoke={};mkE(1,cp,{ch:1,gr:2,gt:3,gp:5,gc:[cp]});
G().turn=4;G().ph=1;SM.smkTick();ok(Object.keys(f.smoke).length===1,'choking: waits one turn');
G().ph=5;SM.smkTick();const n1=Object.keys(f.smoke).length;ok(n1===1+C[cp].nb.filter(x=>!C[x].dungeon).length&&f.smoke[cp].gr===1,'choking: first spread covers the adjacent spaces ('+n1+')');
G().turn=5;G().ph=1;SM.smkTick();ok(Object.keys(f.smoke).length===n1,'choking: second spread also waits');
G().ph=5;SM.smkTick();const n2=Object.keys(f.smoke).length;ok(n2>n1&&f.smoke[cp].gr===0,'choking: second spread grows the ring ('+n2+')');
G().turn=9;G().ph=6;SM.smkTick();ok(Object.keys(f.smoke).length===n2,'choking: stops after two spreads');
console.log(fails?'fails '+fails:'fails 0');process.exit(fails?1:0)}catch(e){console.log('ERR',e.stack);process.exit(1)}})()
