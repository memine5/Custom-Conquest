// Battle arena: opens for a battle, lanes per side, dice/hits play inside it, round menu, retreat roll, closes.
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
for(let i=0;i<3;i++){add('foot',X,1);add('foot',X,2)}
G().ph=w.RealmSim().PH.indexOf('Combat');G().turn=1;
const b={at:X,att:{1:1},round:0,log:[],done:false,sides:[1,2],remote:{},assist:{}};G().battles=[b];
api.fightRound(b);
api.render();
await sleep(1100);
const A=()=>w.RealmArena.state();
ok(A()&&d.getElementById('arena'),'the arena opens when a battle plays');
ok(d.body.classList.contains('inarena'),'body marks the arena');
const toks=d.querySelectorAll('#arena [data-ar]');
ok(toks.length>=2,'both sides have tokens in the arena ('+toks.length+')');
ok(/Battle of/.test(d.querySelector('#arena .arhd').textContent),'header names the battle');
ok(!d.querySelector('#map .rolls'),'no dice are drawn on the map');
b.pk={o:1,ad:'foot',opts:[{o:2,d:'foot'}]};api.render();
ok(d.querySelectorAll('#arena .arpkopt').length===1&&d.querySelectorAll('#arena .arpkatk').length===1,'a hit pick marks the targets in the arena');
delete b.pk;api.render();
ok(!d.querySelector('#arena .arpkopt'),'marks go away after the pick');
let dice=0;for(let i=0;i<60&&!dice;i++){await sleep(150);dice=d.querySelectorAll('#arena polygon.dieshape').length}
ok(dice>0,'dice are drawn inside the arena');
// wait for the animation to finish
for(let i=0;i<40&&(api.animBusy&&api.animBusy());i++)await sleep(250);
ok(!(api.animBusy&&api.animBusy()),'the animation finishes');
// retreat roll through the queue
const R={t:'zz1',o:1,from:X,to:lands[4],n:3,r1:12,f1:3,r2:7,f2:2,gd:0,rr:0,caught:0,eo:[2]};
G().rtroll=R;api.render();
await sleep(300);
ok(!!d.getElementById('arena')&&/tries to retreat/.test(d.getElementById('arena').textContent),'retreat roll shows in the arena');
await sleep(1200);
ok(/Retreat succeeds/.test(d.getElementById('arena').textContent)&&/\+ 3 Move = 15/.test(d.getElementById('arena').textContent),'roll shows modifiers and result');
await sleep(2600);
ok(!d.getElementById('arena'),'arena closes after a successful retreat');
// tidy
w.RealmArena.kill();
ok(!d.body.classList.contains('inarena'),'killed arena clears the body class');
console.log('done');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)},600);
