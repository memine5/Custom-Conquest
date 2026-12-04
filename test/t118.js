// Bash animations: every unit type has an attack animation, elites fall back to their base, automatic hits merge, picked hits don't.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
setTimeout(async()=>{try{
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api,d=w.document,B=w.RealmBashFx;
w.Element.prototype.animate=function(){return {cancel(){},finish(){},onfinish:null,finished:Promise.resolve()}};
let calls=0;const bfxErr=[];w.console.log=(...a)=>{if(a[0]==='bfx')bfxErr.push(a.join(' '))};
w.HTMLCanvasElement.prototype.getContext=function(){return new Proxy({}, {get:(t,k)=>k in t?t[k]:(k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{calls++}),set:(t,k,v)=>{t[k]=v;return true}})};
ok(!!B,'bash fx module is loaded');
const ids=w.RealmRoster().map(u=>u.id);
ok(ids.length>=19&&ids.every(i=>B.animOf(i)),'every roster unit has an attack animation ('+ids.length+')');
ok(B.animOf('nonexistent-unit')===null,'an unknown unit keeps the plain lunge');
// merging
const base={ao:1,ad:'foot',to:2,td:'foot'};
const m=B.merge([Object.assign({a:1},base),Object.assign({a:1,k:1},base),Object.assign({a:2,k:1},base),Object.assign({a:1},base,{td:'fighter'}),Object.assign({a:1,pk:1},base),Object.assign({a:1},base),{ao:1,ad:'foot',to:2,td:'foot',a:1,ic:'x'}]);
ok(m.length===5,'automatic hits merge, picked and different-target hits do not ('+m.length+')');
ok(m[0].a===4&&m[0].kn===2&&m[0].k===1,'merged hit carries all the damage and both kills ('+m[0].a+','+m[0].kn+')');
ok(m[2].pk===1&&m[2].a===1,'a picked hit stays on its own');
ok(!('kn' in m[3])||m[3].kn===undefined,'unmerged hit has no kill count');
// in the arena
api.showScreen('game');
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().traps=[];
const X=cells.map((c,i)=>i).filter(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap&&!G().units.some(u=>u.at===n))[3];
const add=(def,at,o,hp)=>{const u={id:G().nid++,def,owner:o,at,hp:hp||3,left:3};G().units.push(u);return u};
add('foot',X,1);for(let i=0;i<8;i++)add('foot',X,2);
G().ph=w.RealmSim().PH.indexOf('Combat');G().turn=1;
const b={at:X,att:{1:1},round:0,log:[],done:false,sides:[1,2],remote:{},assist:{}};G().battles=[b];
api.fightRound(b);api.render();await sleep(900);
const R=w.RealmArena,st=R.state();
ok(!!st,'arena open');
st.play=true;
const cnt=()=>d.querySelectorAll('#arena .arboom').length;
const before=cnt();
R.hit({ao:1,ad:'siege',to:2,td:'foot',a:2},1);
await sleep(80);const early=cnt();
await sleep(700);const late=cnt();
ok(early===before&&late>early,'a ranged hit shows its damage after the projectile arrives ('+before+' / '+early+' / '+late+')');
for(const id of ids){R.hit({ao:1,ad:id,to:2,td:'foot',a:1},1);await sleep(40)}
await sleep(300);
const cv=d.querySelectorAll('#arena foreignObject canvas');
ok(cv.length===1&&cv[0].width===1520,'one effects canvas is laid over the arena');
ok(calls>200,'effects were drawn ('+calls+' canvas calls)');
ok(bfxErr.length===0,'no unit animation throws '+[...new Set(bfxErr)].join(' | '));
ok(errs.length===0,'no page errors '+errs.join('|'));
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)},600);
