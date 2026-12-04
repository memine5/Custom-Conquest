// A huge battle (many units on every side) doesn't freeze: building, rendering and the arena stay quick.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
setTimeout(async()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api,d=w.document;
w.Element.prototype.animate=function(){return {cancel(){},finish(){},onfinish:null,finished:Promise.resolve()}};
api.showScreen('game');
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().traps=[];
const X=cells.map((c,i)=>i).filter(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap&&!G().units.some(u=>u.at===n))[3];
const N=+process.env.N||150;
const add=(def,at,o)=>{const u={id:G().nid++,def,owner:o,at,hp:3,left:3};G().units.push(u);return u};
for(let i=0;i<N;i++){add('foot',X,1);add('foot',X,2);add('archer',X,3);add('foot',X,4)}
G().ph=w.RealmSim().PH.indexOf('Combat');G().turn=1;
const b={at:X,att:{1:1},round:0,log:[],done:false,sides:[1,2,3,4],remote:{},assist:{}};G().battles=[b];
let t=Date.now();api.render();const tr=Date.now()-t;console.log('render ms',tr);
t=Date.now();api.fightRound(b);const tf=Date.now()-t;console.log('fightRound ms',tf);
t=Date.now();api.render();console.log('render2 ms',Date.now()-t);
await sleep(1500);
const tk=d.querySelectorAll('#arena [data-ar]').length;console.log('arena tokens',tk);
ok(tf<4000,'round resolves quickly ('+tf+'ms)');
ok(tr<4000,'render quick ('+tr+'ms)');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)},600);
