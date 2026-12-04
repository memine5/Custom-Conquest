// Card animations (Sacrificial Pact) are drawn inside the open arena, not on the map.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
setTimeout(async()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api,d=w.document;
const lib=w.RealmCards.get();const bd=lib.decks.find(x=>/blood/i.test(x.name));D().perform({a:'deck',deck:bd.id});
w.Element.prototype.animate=function(){return {cancel(){},finish(){},onfinish:null,finished:Promise.resolve()}};
api.showScreen('game');
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().traps=[];
const lands=cells.map((c,i)=>i).filter(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap&&!G().units.some(u=>u.at===n));
const X=lands[3];
const add=(def,at,o)=>{const u={id:G().nid++,def,owner:o,at,hp:3,left:3};G().units.push(u);return u};
for(let i=0;i<4;i++){add('foot',X,1);add('foot',X,2)}
G().ph=w.RealmSim().PH.indexOf('Combat');G().turn=1;
const b={at:X,att:{1:1},round:0,log:[],done:false,sides:[1,2],remote:{},assist:{}};G().battles=[b];
api.fightRound(b);api.render();await sleep(1100);
ok(!!d.getElementById('arena'),'arena is open');
G().cards.hand[1]=['blood-sacrificial-pact'];
const e=D().perform({a:'playfx',i:0,p:{at:X,n:2}});
console.log('play result',e);
api.render();
let found=0;for(let i=0;i<20&&!found;i++){await sleep(150);found=d.querySelectorAll('#arena [fill="#6e0b10"],#arena [fill="#b0141c"]').length}
ok(found>0,'blood effect is drawn inside the arena ('+found+')');
ok(!d.querySelector('#map #pfxt [fill="#6e0b10"]'),'and not on the map layer');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)},600);
