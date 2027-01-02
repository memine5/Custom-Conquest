// A unit that dies plays its own attack first in the arena.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
setTimeout(async()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api,d=w.document;
api.showScreen('game');
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().traps=[];
const lands=cells.map((c,i)=>i).filter(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap&&!G().units.some(u=>u.at===n));
const X=lands[3];
const add=(def,at,o)=>{const u={id:G().nid++,def,owner:o,at,hp:3,left:3};G().units.push(u);return u};
add('foot',X,1);add('foot',X,2);G().ph=w.RealmSim().PH.indexOf('Combat');G().turn=1;
const b={at:X,att:{1:1},round:0,log:[],done:false,sides:[1,2],remote:{},assist:{}};G().battles=[b];
api.fightRound(b);api.render();await sleep(850);
const R=w.RealmArena,st=R.state();
ok(!!st,'arena open');
console.log(Object.keys(st.tok),st.play);st.play=true;R.out('1|foot',1);
R.hit({ao:2,ad:'foot',to:1,td:'foot',a:3,k:1},1);await sleep(700);console.log('after1',!!w.RealmArena.state(),Object.keys((w.RealmArena.state()||{tok:{}}).tok),JSON.stringify(G().units.map(u=>[u.owner,u.hp,u.dead])));
ok(!!d.querySelector('#arena [data-ar="1|foot"]'),'dying unit stays until its own attack lands');
R.hit({ao:1,ad:'foot',to:2,td:'foot',a:3,k:1},1);await sleep(1800);
ok(!d.querySelector('#arena [data-ar="1|foot"]'),'then it goes down');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)},600);
