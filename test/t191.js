// Request DS: boss keywords and hover text.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=true;D0.NET.lobby.set.bigboss=false;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById("l-start").click();{const k=w.document.querySelector("#intro .iskip");if(k)k.click()}
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,B=w.RealmBosses,K=w.RealmBossKw;
const L=G().bs.lairs;
function as(i,dk){const l=L[i],u=B.unit(l);l.bi=B.pool.findIndex(b=>b.dk===dk);u.def=B.pool[l.bi].id;u.mhp=B.mhp(B.pool[l.bi],G().turn);u.hp=u.mhp;u.bd={n:B.dice(B.pool[l.bi],G().turn),d:B.pool[l.bi].d};u.at=l.mid;return u}
const mk=(o,at,def='foot')=>{const u={id:G().nid++,def,owner:o,at,hp:1,left:0};G().units.push(u);return u};
const res=()=>({kill:[],cap:[]});
// Bulwark
ok(K.shield(1)===6&&K.shield(5)===10&&K.shield(15)===18,'shield curve');
const bw=as(0,'stone');bw.shm=K.shield(G().turn);bw.sh=bw.shm;const hp0=bw.hp,sh0=bw.sh;
const f=mk(2,bw.at);K.hit0({u:f,o:2},bw,res(),2);ok(bw.sh===sh0-2&&bw.hp===hp0,'shield takes hits first');
K.hit0({u:f,o:2},bw,res(),sh0+1);ok(bw.sh===0&&bw.hp===hp0-3,'extra hits go through to HP');
bw.sh=3;const nb=L[0].cells.find(n=>n!==bw.at&&C[bw.at].nb.includes(n))||C[bw.at].nb[0];
G().ph=w.RealmSim().PH.indexOf('Move');
const msg=K.move(bw.at,nb,2);ok(/holds this space/.test(msg||''),'shield stops enemies leaving the space: '+msg);
const t=K.tip(bw,K.defOf(bw.def));ok(t.kw.some(x=>x.n==='Shield'),'hover shows the shield');
bw.sh=0;const msg2=K.move(bw.at,nb,2);ok(!/holds this space/.test(msg2||''),'broken shield lets them go');
// Overgrowth
const og=as(1,'nature');G().traps=[];const nT=()=>G().traps.filter(t=>t.o===9&&L[1].cells.includes(t.at)).length;
G().turn++;K.newTurn();ok(nT()===1,'a trap is planted '+nT());
ok(G().traps.every(t=>['sinkhole','brambles','ambush'].includes(t.t)),'Nature trap in the lair');
for(let i=0;i<40;i++){G().turn++;K.newTurn()}ok(nT()<=L[1].cells.length,'at most one per space '+nT());
const tp=G().traps.find(t=>t.o===9&&L[1].cells.includes(t.at));const v=mk(3,tp.at);tp.t='sinkhole';
K.trig(tp.at,3,[v]);ok(v.dead||G().traps.every(x=>x!==tp),'trap fires and is used up');
// Ambush summons guardians scaling with strength
const gcount=at=>G().units.filter(u=>u.def==='guardian'&&u.at===at&&!u.dead).length;
const am=G().traps.find(t=>t.o===9&&L[1].cells.includes(t.at))||(G().traps.push({id:G().nid++,t:'ambush',o:9,at:L[1].cells[0],hid:true}),G().traps[G().traps.length-1]);am.t='ambush';
G().turn=1;K.trig(am.at,3,[]);ok(gcount(am.at)===1,'Ambush summons 1 guardian early '+gcount(am.at));
G().traps=G().traps.filter(t=>t.at!==L[1].cells[0]);G().traps.push({id:G().nid++,t:'ambush',o:9,at:L[1].cells[0],hid:true});const before=gcount(L[1].cells[0]);G().turn=30;K.trig(L[1].cells[0],3,[]);ok(gcount(L[1].cells[0])-before===3,'Ambush summons 3 guardians at turn 30');
// Reflect
const rf=as(2,'illusion');const cp0=()=>G().units.filter(u=>u.ph&&u.lair===rf.lair&&!u.dead).length;
const c00=cp0();G().turn++;K.newTurn();ok(cp0()-c00===2,'two copies per turn '+(cp0()-c00));G().turn++;K.newTurn();ok(cp0()-c00===4,'no cap');
const cpy=G().units.find(u=>u.ph&&u.lair===rf.lair&&!u.dead);ok(!!cpy&&K.tip(cpy,K.defOf(cpy.def)).hp===cpy.mhp,'copy hover matches the boss');
// reinforce: copy at a different space, strong boss
rf.at=L[2].mid;const far=L[2].cells.find(n=>n!==rf.at);cpy.at=far;G().units.filter(u=>u!==cpy&&u.ph&&u.lair===rf.lair).forEach(u=>u.dead=true);
const en=mk(1,far);en.hp=1;const bat={at:far,sides:[1,9],att:{1:1},round:0,log:[],done:false};
w.Math.random=()=>0.6;try{K.fight(bat)}catch(e){}
ok(rf.at!==far,'the boss usually stays out (50%)');
rf.at=L[2].mid;if(!G().units.includes(cpy))G().units.push(cpy);cpy.dead=false;cpy.at=far;en.dead=false;if(!G().units.includes(en))G().units.push(en);bat.done=false;w.Math.random=()=>0;try{K.fight(bat)}catch(e){}
ok(rf.at===far&&cpy.at===L[2].mid,'the boss steps in to the battle (50%) and swaps places with the copy');
// copies and traps vanish when the boss is beaten
rf.dead=true;G().bs.lk[rf.id]=1;K.rewards();K.newTurn();ok(cp0()===0,'copies vanish with the boss');
console.log(fails?'fails '+fails:'fails 0');process.exit(fails?1:0)}catch(e){console.log('ERR',e.stack);process.exit(1)}})()
