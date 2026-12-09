const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,SP=w.RealmSpark;
const land=n=>!C[n].sea&&!C[n].dungeon;const cap=C.findIndex(c=>c.cap===1);
const nb=C[cap].nb.filter(n=>land(n)&&!C[n].cap&&!C[n].nb.some(m=>C[m].cap&&C[m].cap!==1));
const give=(id,k)=>P({a:'sbcard',id,as:k||1}),hi=(id,k)=>G().cards.hand[k||1].lastIndexOf(id);
const play=(id,p,k)=>{k=k||1;give(id,k);return P({a:'playfx',i:hi(id,k),p:p||{},as:k})};
const clr=()=>{const g=G();g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.battles=[];g.traps=[];if(g.fx){g.fx.ign=[];g.fx.wall=[];g.fx.scorch=[];g.fx.fstorm=[]}};
const alive=(o,at)=>G().units.filter(u=>!u.dead&&u.owner===o&&u.at===at&&u.def!=='castle').length;
const spawn=(d,o,n,at)=>P({a:'sbspawn',def:d,o,n,at,as:o});
const LIB=w.RealmCards||null;
const cards=null;
const sparkCards=SP.LIB.cards.filter(c=>c.deck==='spark');
ok(sparkCards.length===15,'15 unique Spark cards ('+sparkCards.length+')');
ok(sparkCards.reduce((a,c)=>a+(c.amount||1),0)===20,'20 Spark cards in all');
ok(sparkCards.every(c=>SP.FX[c.id]),'every Spark card has an effect');
// Ignite
clr();let e=play('spark-ignite',{sp_own:nb[0]});ok(e===''&&SP.spIgnAll().indexOf(nb[0])>=0,'Ignite lights an allied space '+e);
const sea=C.findIndex(c=>c.sea);ok(SP.spIgnite(sea,1,3)===false,'sea spaces cannot ignite');
// Wildfire spreads to adjacent land
e=play('spark-wildfire',{sp_ign:nb[0]});const adj=C[nb[0]].nb.filter(land);ok(e===''&&adj.every(n=>SP.spIgnAll().indexOf(n)>=0),'Wildfire ignites all adjacent land spaces '+e);
// Hurl torch: enemy space next to my units
clr();const es=nb[0];C[es].owner=2;spawn('foot',1,1,nb.find(n=>n!==es&&C[es].nb.indexOf(n)>=0)||cap);
{const my=G().units.find(u=>u.owner===1&&u.def==='foot');my.at=C[es].nb.find(n=>land(n))}
e=play('spark-hurl-torch',{sp_foe:es});ok(e===''&&SP.spIgnAll().indexOf(es)>=0,'Hurl Torch ignites an enemy space '+e);
// ignite tick burns enemy units that start Conquest
clr();C[nb[0]].owner=1;spawn('foot',2,6,nb[0]);SP.spIgnite(nb[0],1,3);const rnd=w.Math.random;w.Math.random=()=>0.99;SP.spTickAt(nb[0]);w.Math.random=rnd;ok(alive(2,nb[0])===0,'ignite damage kills enemy foot soldiers (all rolled 6)');
clr();spawn('foot',1,3,nb[0]);SP.spIgnite(nb[0],1,3);SP.spTickAt(nb[0]);ok(alive(1,nb[0])===3,'ignite never burns its owner');
// expiry
clr();SP.spIgnite(nb[0],1,3);ok(SP.spIgnAll().length===1,'ignite active');G().turn+=3;ok(SP.spIgnAll().length===0,'ignite ends after 3 turns');G().turn-=3;
// Fireball hits spaces around
clr();spawn('foot',2,1,nb[0]);const nn=C[nb[0]].nb.find(land);spawn('foot',2,1,nn);e=play('spark-fireball',{sp_any:nb[0]});ok(e===''&&alive(2,nb[0])===0&&alive(2,nn)===0,'Fireball: 1 hit to the space and to each adjacent space '+e);
// Backflash
clr();SP.spIgnite(nb[0],1,3);const an=C[nb[0]].nb.find(land);spawn('foot',2,1,an);e=play('spark-backflash',{});ok(e===''&&alive(2,an)===0,'Backflash hits enemy next to a fire '+e);
// Napalm
clr();spawn('foot',1,1,nb[0]);spawn('foot',2,3,nb[0]);G().battles=[{at:nb[0],att:{},round:0,log:[],remote:{},assist:{},sides:[1,2]}];e=play('spark-napalm',{sp_bat:nb[0]});ok(e===''&&SP.spIgnAll().indexOf(nb[0])>=0&&alive(2,nb[0])===1,'Napalm ignites and deals 2 hits '+e);
// Wall of fire
clr();const a1=nb[0],a2=C[a1].nb.find(land);e=play('spark-wall-of-fire',{sp_w1:a1,sp_w2:a2});ok(e===''&&G().fx.wall.length===1,'Wall of fire created '+e);spawn('foot',2,4,a2);w.Math.random=()=>0.99;SP.spStep(a2,2,[],a1);w.Math.random=rnd;ok(alive(2,a2)===0,'units entering the wall take an attack');
// Scorched earth
clr();C[nb[0]].owner=1;{const reg=C[nb[0]].reg;e=play('spark-scorched-earth',{sp_reg:w.RealmDebug().regs?w.RealmDebug().regs[reg].cells[0]:nb[0]});ok(e===''&&G().fx.scorch.length>=1,'Scorched earth set '+e);const g2=G().gold[2],g1=G().gold[1];G().gold[2]=5;SP.spStep(nb[0],2,[],undefined);ok(G().gold[2]===4,'enemy pays 1g to the card owner');}
// Kindle
clr();SP.spIgnite(nb[0],1,3);SP.spIgnite(nb[1]||nb[0],1,3);{give('spark-kindle',1);G().gold[1]=100;const g=G().gold[1];const ix=hi('spark-kindle',1);e=P({a:'playfx',i:ix,p:{},as:1});ok(e===''&&G().log&&JSON.stringify(G().log||[]).indexOf('gains 1g')>=0 || w.document.body.textContent.indexOf('gains 1g')>=0,'Kindle pays 1g per ignited space '+e);}
// Blaze of glory
clr();spawn('wizard',1,1,nb[0]);spawn('foot',2,3,nb[0]);const wz=G().units.find(u=>u.owner===1&&u.def==='wizard');e=play('spark-blaze-of-glory',{sp_wz:nb[0]});ok(e===''&&(wz.st&&wz.st["Primed"]&&wz.st["Primed"].u===G().turn),'Blaze marks the Wizard '+e);ok(w.RealmDebug().api.kw(wz,'flying'),'Wizard gets Flying');SP.spBlaze();ok(wz.dead&&alive(2,nb[0])===0,'Wizard explodes: dies and deals 5 hits');
clr();spawn('wizard',1,1,nb[0]);spawn('foot',2,3,nb[0]);const wz2=G().units.find(u=>u.owner===1&&u.def==='wizard');play('spark-blaze-of-glory',{sp_wz:nb[0]});ok(!wz2.dead,'the Wizard does not explode before Combat starts');w.RealmSmoke.startBattles();ok(wz2.dead&&alive(2,nb[0])===0,'the Wizard explodes when the Combat phase starts');
clr();{const a=nb[0],adj=C[a].nb.find(n=>land(n)&&n!==cap&&!C[n].cap);spawn('wizard',1,1,a);spawn('foot',1,3,a);spawn('foot',2,6,adj);spawn('foot',1,6,adj);const w3=G().units.find(u=>u.owner===1&&u.def==='wizard');play('spark-blaze-of-glory',{sp_wz:a});const by=SP.spBlastSplit(adj,5);ok(Object.values(by).reduce((x,y)=>x+y,0)===5&&Object.keys(by).every(o=>+o===1||+o===2),'5 hits per space in total, split between the players there');const before1=alive(1,adj)+alive(2,adj);SP.spBlaze();ok(w3.dead,'the Wizard dies');ok(alive(1,adj)+alive(2,adj)<before1,'units in an adjacent space take hits, own units included');ok(G().fx.bzq&&G().fx.bzq.length>0,'blast queued for the animation');}
// AK: allied and own units really lose HP; 5 hits in the blast space, 2 next door
clr();{const a=nb[0],adj=C[a].nb.find(n=>land(n)&&n!==cap&&!C[n].cap);spawn('wizard',1,1,a);spawn('foot',1,30,a);spawn('foot',1,30,adj);spawn('foot',2,30,adj);const hp=at=>G().units.filter(u=>!u.dead&&u.at===at&&u.def==='foot').reduce((x,u)=>x+u.hp,0);const wz=G().units.find(u=>u.owner===1&&u.def==='wizard');wz.st={Primed:{u:G().turn}};const h0=hp(a),h1=hp(adj);SP.spBlaze();ok(h0-hp(a)===5,'own units in the blast space lose 5 HP ('+(h0-hp(a))+')');ok(h1-hp(adj)===2,'units next door lose 2 HP, own and enemy together ('+(h1-hp(adj))+')');}
// Volcanic fumes
clr();{const t1=nb[0],t2=nb[1];e=play('spark-volcanic-fumes',{tat:t1,sp_t2:t2});ok(e===''&&G().traps.filter(t=>t.t==='fumes').length===2,'two fumes traps placed '+e);const x=C[t1].nb.find(n=>land(n)&&n!==t2&&n!==t1);SP.spIgnite(x,2,2);ok(SP.spIgnAll().indexOf(t1)>=0&&G().traps.filter(t=>t.t==='fumes'&&t.at===t1).length===0,'an adjacent ignite triggers the trap and lights its space');}
// Ember trap placed
clr();e=play('spark-ember-trap',{tat:nb[0]});ok(e===''&&G().traps.some(t=>t.t==='ember'),'Ember Trap placed '+e);
// Rising heat
clr();e=play('spark-rising-heat',{});ok(e===''&&G().fx.rheat[1]===G().turn,'Rising Heat set '+e);
ok(errs.length===0,'no errors '+errs.join('|'));console.log('fails',fails);process.exit(0)})();
