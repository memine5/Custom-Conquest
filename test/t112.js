// Guardians show HP/dice in the arena; sealed dungeons can't be entered by heroes.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
setTimeout(async()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api,d=w.document;
w.Element.prototype.animate=function(){return {cancel(){},finish(){},onfinish:null,finished:Promise.resolve()}};
api.showScreen('game');
const dn=cells.findIndex(c=>c.dungeon);
console.log('dungeon',dn,G().units.filter(u=>u.at===dn).map(u=>u.def+':'+u.owner));
const gs=G().units.filter(u=>u.at===dn&&u.def==='guardian');
ok(gs.length>0,'dungeon has guardians');
const add=(def,at,o)=>{const u={id:G().nid++,def,owner:o,at,hp:3,left:3};G().units.push(u);return u};
add('fighter',dn,1).hp=5;
gs.forEach(g=>g.rev=true);G().ph=w.RealmSim().PH.indexOf('Combat');G().turn=1;
const b={at:dn,att:{1:1},round:0,log:[],done:false,sides:[1,9],remote:{},assist:{}};G().battles=[b];
api.fightRound(b);api.render();await sleep(1100);
const A=d.getElementById('arena');
ok(!!A,'arena open');
console.log(A&&A.textContent.slice(0,300));
console.log(JSON.stringify(gs[0]));console.log([...A.querySelectorAll('[data-ar]')].map(g=>g.getAttribute('data-ar')+' lbl='+g.querySelector('.arlbl').textContent+' hp='+g.querySelector('.arhp').textContent).join(' ; '));
// sealed dungeon: heroes can't walk in
G().battles=[];G().ph=2;G().turn=5;
const nb=cells[dn].nb.find(n=>!cells[n].sea&&!cells[n].dungeon);
G().units=G().units.filter(u=>u.at!==dn);
const hu=add('fighter',nb,1);hu.hp=5;hu.left=9;
const sel={};sel[hu.id]=true;
G().dCD={};G().dCD[dn]=G().turn+1;
const rs=D().perform({a:'move',ids:sel,to:dn,as:1});
ok(rs!==''&&hu.at===nb,'sealed dungeon refuses the hero: '+rs);
G().dCD={};hu.left=9;
const ro=D().perform({a:'move',ids:sel,to:dn,as:1});
ok(ro===''&&hu.at===dn,'open dungeon accepts the hero: '+ro);
// Run Amok waits until every battle of the phase is finished
{G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().battles=[];
const free=cells.map((c,i)=>i).filter(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap&&!G().units.some(u=>u.at===n));
const A=free[5],B=cells[A].nb.find(n=>free.includes(n)&&!cells[n].sea),Y=free.find(n=>n!==A&&n!==B&&!cells[A].nb.includes(n)&&!cells[B].nb.includes(n));
const m=add('foot',A,1);m.amok=true;add('foot',B,2);
add('foot',Y,1);add('foot',Y,3);
G().ph=w.RealmSim().PH.indexOf('Combat');G().turn=2;
const bb={at:Y,att:{1:1},round:0,log:[],done:false,sides:[1,3],remote:{},assist:{}};G().battles=[bb];
D().perform({a:'allycancel',to:3});
ok(m.at===A&&m.amok===true&&!(G().amokQ&&G().amokQ.length),'amok unit waits while a battle is unfinished');
bb.done=true;D().perform({a:'allycancel',to:3});
ok(m.at!==A||!m.amok||(G().amokQ&&G().amokQ.length>0),'amok runs once battles are done');}
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)},600);
