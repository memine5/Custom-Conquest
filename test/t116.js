// Batch H: Gladiator HP, Recruit name, Blood Gate, Rapid deployment, Blink, Strafe, Taxes, vote to end, pile tabs, elite popup, catch-up default.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api,d=w.document,S=()=>w.RealmSim();
api.showScreen('game');
const lib=w.RealmCards.get(),md=lib.decks.find(x=>/momentum/i.test(x.name));
D().perform({a:'deck',deck:md.id});
G().units=G().units.filter(u=>u.def==='castle');
const add=(def,at,o,ex)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:1,left:1},ex||{});G().units.push(u);return u};
const free=n=>!cells[n].sea&&!cells[n].dungeon&&!G().units.some(u=>u.at===n&&!u.dead);
// ---- numbers and names ----
ok(w.document.body.innerHTML.indexOf('Reinforce phase')<0,'no "Reinforce phase" text on the page');
// ---- Blink: units teleport to their move destination ----
G().ph=2;S().acting(1);
const cap=G().units.find(u=>u.def==='castle'&&u.owner===1).at;
const fi=add('fighter',cap,1,{left:2});
const bfs={[cap]:0},q=[cap];while(q.length){const c=q.shift();cells[c].nb.forEach(n=>{if(bfs[n]===undefined){bfs[n]=bfs[c]+1;q.push(n)}})}
const tgt=Object.keys(bfs).map(Number).find(n=>bfs[n]===2&&free(n));
G().cards.hand[1]=['momentum-blink'];let e=D().perform({a:'playfx',i:0,p:{}});
ok(e==='','Blink plays '+e);
// block the way with an enemy next to the castle
cells[cap].nb.forEach(n=>{if(free(n))add('foot',n,2)});
e=D().perform({a:'move',ids:{[fi.id]:true},to:tgt});ok(e===''&&fi.at===tgt,'Blink moves past enemies '+e);
// ---- Strafe: only chosen units, and into a battle ----
G().ph=3;G().battles=[];
const A=cells.map((c,i)=>i).find(n=>free(n)&&cells[n].nb.some(m=>free(m)&&!cells[m].sea));
const B=cells[A].nb.find(m=>free(m)&&!cells[m].sea&&!cells[m].dungeon);
add('foot',A,1);add('foot',A,1);add('fighter',A,1);
G().cards.hand[1]=['momentum-strafe'];
e=D().perform({a:'playfx',i:0,p:{gat:A,smix:{foot:2,fighter:0},sto:B}});
ok(e===''&&G().units.filter(u=>u.at===B&&u.owner===1&&u.def==='foot').length===2&&G().units.some(u=>u.at===A&&u.def==='fighter'),'Strafe moved 2 foot soldiers only '+e);
add('foot',A,2);
G().cards.hand[1]=['momentum-strafe'];
e=D().perform({a:'playfx',i:0,p:{gat:B,smix:{foot:1},sto:A}});
ok(e===''&&G().battles.some(b=>b.at===A&&!b.done),'Strafe into an enemy space starts a battle '+e);
// ---- Taxes cap 20 ----
G().fx=G().fx||{};G().fx.cap={t:G().turn,m:[0,25,0,0,0]};G().gold[1]=0;G().ph=6;
G().cards.hand[1]=['momentum-taxes'];e=D().perform({a:'playfx',i:0,p:{}});
ok(e===''&&G().gold[1]===20,'Taxes pay at most 20g ('+G().gold[1]+')');
// ---- Blood Gate: any friendly space, not next to enemies, units lose all their move ----
{G().battles=[];G().units=G().units.filter(u=>u.def==='castle');
 const X=cells.map((c,i)=>i).find(n=>free(n)&&cells[n].nb.some(m=>free(m)&&!cells[m].sea));
 const Yc=cells.map((c,i)=>i).find(n=>free(n)&&n!==X&&!cells[n].sea&&!cells[X].nb.includes(n)&&cells[n].nb.every(m=>!cells[m].owner||cells[m].owner===1)&&cells[n].nb.some(m=>!cells[m].sea&&free(m)));
 cells[Yc].owner=1;
 const gu=add('fighter',X,1,{left:3});add('foot',X,1);
 const foe=add('foot',cells[Yc].nb.find(m=>!cells[m].sea&&free(m)),2);
 const FXb=w.RealmIllusion().FX['blood-blood-gate'];
 let r=FXb(1,{at:X,to:Yc});ok(/next to an enemy/.test(r),'Blood Gate refuses a space next to an enemy: '+r);
 foe.dead=true;r=FXb(1,{at:X,to:Yc});
 ok(r===''&&gu.at===Yc&&gu.left===0,'Blood Gate lands on a friendly space and uses all the move: '+r);}
// ---- elite popup announcement ----
G().units.push({id:G().nid++,def:'fighter',owner:1,at:cap,hp:3,left:0});
G().art=G().art||[0,0,0,0,0];G().art[1]=1;G().gold[1]=50;G().ph=5;
const fu=G().units[G().units.length-1];
e=D().perform({a:'buy',def:'raider',at:cap});
ok(e===''&&G().annc&&G().annc.kind==='elite'&&G().annc.a===1,'buying an elite posts a popup for everyone '+e);
// ---- vote to end ----
const NET=D().NET;NET.role='host';NET.conns=[null,{open:true}];NET.seats=[null,{n:'A'},{n:'B'},null,null];
ok(w.RealmLock().doEndVote(1,true)==='','vote 1');
ok(!(G().win&&G().win.over),'one vote is not enough');
w.RealmLock().doEndVote(2,true);
ok(G().win&&G().win.over&&G().win.over.kind==='vote','everyone agreeing ends the game');
NET.role='';NET.conns=[];NET.seats=[null,null,null,null,null];
// ---- pile tabs ----
G().win.over=null;G().ph=3;
const C=G().cards;C.hand[1]=['momentum-sprint'];C.disc[1]=['momentum-taxes','momentum-blink','momentum-evasive-maneuvers'];C.pile[1]=['momentum-strafe','momentum-forced-march','momentum-bullet-time'];
S().acting(1);api.render();
const tab=[...d.querySelectorAll('.pvtab')];
ok(tab.length===3,'hand bar has three tabs');
if(tab.length===3){tab[2].click();
 const names=[...d.querySelectorAll('#handbar .hcard.pilec b')].map(x=>x.textContent);
 ok(names.length===3&&names.join('|')===names.slice().sort((a,b)=>a.localeCompare(b)).join('|'),'deck tab lists cards alphabetically: '+names);
 d.querySelectorAll('.pvtab')[1].click();
 const n2=[...d.querySelectorAll('#handbar .hcard.pilec b')].map(x=>x.textContent);
 ok(n2.length===3&&n2.join('|')===n2.slice().sort((a,b)=>a.localeCompare(b)).join('|'),'discard tab alphabetical: '+n2);
 d.querySelectorAll('.pvtab')[0].click();
 ok(d.querySelectorAll('#handbar .hcard.pilec').length===0,'hand tab shows the hand again');}
}catch(e){console.log('EXC',e.stack);fails++}
console.log('fails',fails);process.exit(fails?1:0)},1500)
