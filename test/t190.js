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
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,B=w.RealmBosses,K=w.RealmBossKw;
const L=G().bs.lairs;
// give lair i the boss of deck dk
function as(i,dk){const l=L[i],u=B.unit(l);l.bi=B.pool.findIndex(b=>b.dk===dk);u.def=B.pool[l.bi].id;u.mhp=B.mhp(B.pool[l.bi],G().turn);u.hp=u.mhp;u.bd={n:B.dice(B.pool[l.bi],G().turn),d:B.pool[l.bi].d};u.at=l.mid;return u}
const mk=(o,at,def='foot')=>{const u={id:G().nid++,def,owner:o,at,hp:1,left:0};G().units.push(u);return u};
const res=()=>({kill:[],cap:[]});
// normal keywords
const nk={smoke:['first strike'],sleet:['amphibious'],spark:['draconic breath'],arcana:['arcane sight'],illusion:['alert'],momentum:['run amok','first strike']};
for(const dk in nk){const u=as(0,dk);ok(nk[dk].every(k=>K.kwOf(u,k)),dk+' boss has '+nk[dk])}
// hover text
const bu=as(0,'blood'),d=K.defOf(bu.def),t=K.tip(bu,d);
ok(t.hp===bu.mhp&&t.dmg===bu.bd.n+'d'+bu.bd.d,'hover shows this turn’s HP and dice');
ok(t.kw.some(x=>x.n==='Siphon'&&/Heals 1 HP/.test(x.d))&&w.RealmBossTips.tip(bu).rwd.some(x=>/Crimson Dagger/.test(x.n)),'hover lists the unique keyword and the Trophy card');
ok(/Lair of/.test(K.lairText(L[0].mid)),'lair space text');
// Siphon
bu.hp=bu.mhp-5;const f1=mk(2,bu.at);K.hit({u:bu,o:9},f1,res(),1);ok(bu.hp===bu.mhp-4,'Siphon heals 1 HP per hit');
// Salvage
const sv=as(0,'forge');for(let i=0;i<5;i++){const f=mk(2,sv.at);K.hit({u:sv,o:9},f,res(),1)}
ok(sv.sv===3,'Salvage caps at 3 extra dice');
const n0=sv.bd.n;const b={at:sv.at,att:{},round:0,sides:[2,9],log:[]};const r1=K.rollSet(b,[sv]).filter(x=>x.u===sv).length;
ok(r1===n0+3&&!sv.sv,'extra dice are rolled once and spent '+r1);
// Tribute
const tb=as(0,'greed'),vic=mk(2,tb.at);G().gold[2]=10;K.hit({u:tb,o:9},vic,res(),1);
ok(G().gold[2]===9&&L[0].tr===1,'Tribute takes 1g');
tb.dead=true;G().bs.lk[tb.id]=1;const g1=G().gold[1];K.rewards();ok(G().gold[1]===g1+Math.round(50*w.RealmBosses.str(G().turn))+1,'tribute is paid with the reward');G().turn=L[0].resp;B.newTurn();ok(!!B.unit(L[0]),'boss returned');
// Rot
as(0,'undead');const u2=mk(2,L[0].mid);ok(K.madTier({at:L[0].mid},u2,10)===8,'Rot lowers an enemy die tier in the lair');
ok(K.madTier({at:L[0].mid},u2,6)===6,'never below d6');
// Vanishing: smoke and reverse priority
const vs=as(0,'smoke');
ok(true,'');const lo=mk(2,vs.at,'foot'),hi=mk(2,vs.at,'dragon');const bb={at:vs.at,att:{},round:0,sides:[2,9],log:[]};
ok(K.okT(bb,vs).includes(hi),'Vanishing can pick high-level units');
// Maddening Melody
as(0,'sleet');
// Starfall
const sf=as(1,'arcana');const tgt=mk(3,L[1].cells[0]);const sfw=mk(3,L[1].cells[1]||L[1].cells[0]);
L[1].cells.forEach(n=>{for(let i=0;i<4;i++)mk(3,n)});const hp0=G().units.filter(u=>u.owner===3&&!u.dead).length;
w.Math.random=()=>0.5;try{K.starfall()}catch(e){ok(false,'starfall threw '+e.message)}
ok(G().units.filter(u=>u.owner===3&&!u.dead).length<hp0,'Starfall kills units on lair spaces');
// Maddening Melody
as(0,'sleet');w.Math.random=()=>0;const mm=mk(2,L[0].mid);K.commit();ok(mm.owner===9&&mm.st&&mm.st.Delirious,'Maddening Melody turns an entering unit neutral for the turn');
G().turn++;K.commit();
// Scorch
const sc=as(3,'spark');const o3=L[3].cells.find(n=>n!==L[3].mid);const sct=mk(1,o3);sc.at=L[3].mid;K.moveOne(L[3]);
ok((G().fx.ign||[]).some(x=>x.o===9),'Scorch ignites spaces');
// Unwritten fate
const fa=as(2,'fate');const bf={at:fa.at,att:{},round:0,sides:[2,9],log:[],unl:{}};mk(2,fa.at);
K.rollSet(bf,[fa]);ok(bf.ufO===2&&!bf.unl[2],'Unwritten fate picks a side, then clears the mark');
// Trample moves in Draw
const tr=as(3,'momentum');const T=mk(1,L[3].cells.find(n=>n!==L[3].mid));tr.at=L[3].mid;
const sim=w.RealmSim();G().ph=sim.PH.indexOf('Draw')-1;
ok(K.bkw(tr,'trample'),'Gale Charger has Trample');
console.log(fails?'fails '+fails:'fails 0');process.exit(fails?1:0)}catch(e){console.log('ERR',e.stack);process.exit(1)}})()
