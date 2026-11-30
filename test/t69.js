const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync(process.argv[2]||'build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,api=()=>w.RealmDebug().api,RI=()=>w.RealmIllusion();
const land=n=>!C[n].sea&&!C[n].dungeon;const cap=C.findIndex(c=>c.cap===1);const nb=C[cap].nb.filter(n=>land(n)&&!C[n].cap&&!C[n].nb.some(m=>C[m].cap&&C[m].cap!==1));
const give=(id,k)=>P({a:'sbcard',id,as:k||1}),hi=(id,k)=>G().cards.hand[k||1].lastIndexOf(id);
const play=(id,p,k)=>{k=k||1;give(id,k);return P({a:'playfx',i:hi(id,k),p:p||{},as:k})};
const clr=()=>{const g=G();g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.battles=[];g.traps=[];g.ilban=[]};
const lg=()=>w.document.getElementById('log').textContent;
const mine=(d,at,k)=>G().units.filter(u=>!u.dead&&u.owner===(k||1)&&u.def===d&&(at===undefined||u.at===at));
ok(RI().LIB.cards.filter(c=>c.deck==='illusion').reduce((a,c)=>a+(c.amount||1),0)===20,'illusion has 20 cards');
ok(RI().LIB.cards.filter(c=>c.deck==='illusion').every(c=>RI().FX[c.id]),'every illusion card has an effect');
clr();P({a:'sbspawn',def:'fighter',o:1,n:1,at:nb[0],as:1});
// stunt double
let f=mine('fighter',nb[0])[0];let e=play('illusion-stunt-double',{usp:nb[0],il_u:f.id});ok(e==='','stunt double '+e);ok(f.hid&&mine('fighter',nb[0]).filter(u=>u.ph&&u.sd).length===1,'unit hidden, phantom stunt double left');
ok(!(G().cp&&G().cp.cid==='illusion-stunt-double'),'no popup for the stunt double');
// phantom dies on any hit and deals no damage
{const ph=mine('fighter',nb[0]).find(u=>u.ph);const b={at:nb[0],att:{},round:0,log:[],remote:{},assist:{},rx:[],hx:[]};const res={kill:[],cap:[]};api().dealHit({u:{owner:2,def:'foot'},o:2},ph,res,1);ok(ph.dead&&res.kill.length===0,'illusory copy pops when hit, not counted as a kill');RI().hidSweep();ok(!f.hid&&!(G().cp&&G().cp.cid==='illusion-stunt-double'),'stunt double unit revealed (no card popup) when its copy dies');
P({a:'sbspawn',def:'foot',o:2,n:3,at:nb[0],as:2});const ph2=RI().FX['illusion-doppelgangers'];}
w.eval||0;RI().revertTransforms();G().units=G().units.filter(u=>!u.dead);
// doppelgangers
clr();P({a:'sbspawn',def:'monster',o:1,n:1,at:nb[0],as:1});let cv=G().units.find(u=>u.owner===1&&u.at===nb[0]&&u.def!=='castle');e=play('illusion-doppelgangers',{usp:nb[0],il_u:cv.id});ok(e===''&&G().units.filter(u=>u.ph&&u.at===nb[0]).length===2,'two phantoms '+e);
{const ph=G().units.find(u=>u.ph);const b={at:nb[0],att:{},round:0,log:[],remote:{},assist:{},rx:[]};P({a:'sbspawn',def:'foot',o:2,n:1,at:nb[1]||cap,as:2});const en=G().units.find(u=>u.owner===2&&u.def==='foot');en.at=nb[0];const hp0=en.hp;api().applyHits(b,[{u:ph,r:6,v:6,hit:true,o:1}],null);ok(en.hp===hp0&&!en.dead,'phantom rolls deal no damage');ok(b.rx[0]&&b.rx[0].hit===true,'phantom roll still shows as a hit');}
// snapshot hides phantoms
{const s2=RI().snapshot(2).G;ok(s2.units.filter(u=>u.ph).length===0,'enemies cannot tell phantoms apart');}
// battle: copies vanish before the first round
{const bt=G().battles||[];P({a:'sbspawn',def:'foot',o:2,n:1,at:nb[0],as:2});const b=(G().battles||[]).find(x=>x.at===nb[0]&&!x.done);ok(!!b,'battle started');if(b){api().fightRound(b,true);ok(G().units.filter(u=>u.ph&&!u.dead&&u.at===nb[0]).length===0&&true,'copies vanish before the fighting')}G().battles=[];}
// glamor
clr();e=play('illusion-glamor',{});ok(e==='','glamor '+e);e=P({a:'buy',def:'foot',at:cap,as:1});ok(e===''&&(G().ilgq||[]).length===1,'buy queues a disguise choice '+e);const nf=G().units[G().units.length-1];e=P({a:'ilgl',u:nf.id,d:'dragon',as:1});ok(e===''&&nf.gl==='dragon','disguise chosen');ok(RI().ilLook(nf,2)==='dragon'&&RI().ilLook(nf,1)===null,'others see a dragon, owner sees truth');ok(RI().snapshot(2).G.units.find(u=>u.id===nf.id).def==='dragon','guest snapshot carries the disguise');
// sleight of hand
e=play('illusion-sleight-of-hand',{});ok(e==='','sleight '+e);const n0=G().units.length;e=P({a:'buy',def:'foot',at:cap,as:1});const nb2=G().units.slice(n0);ok(e===''&&nb2.length===2&&nb2.some(u=>u.hid)&&nb2.some(u=>u.ph),'bought unit hidden with phantom stand-in');
// parlour game
e=play('illusion-parlour-game',{il_pl:2,il_rps:'r'});ok(e==='','rps '+e);let q=G().ilq[0];ok(q&&q.need[0]===2,'player 2 must answer');ok(RI().snapshot(2).G.ilq[0].a===null,'challenger throw hidden from player 2');
const g1=G().gold[1],g2=G().gold[2];e=P({a:'ilans',id:q.id,v:'r',as:2});ok(e===''&&G().ilq[0]&&G().ilq[0].need.length===2,'draw is replayed');e=P({a:'ilans',id:q.id,v:'p',as:1});e=P({a:'ilans',id:q.id,v:'r',as:2});ok(!G().ilq.length&&/wins 10g/.test(lg()),'paper beats rock: 10g');
// mind reader
e=play('illusion-mind-reader',{il_pl:2,il_n:4});q=G().ilq[0];e=P({a:'ilans',id:q.id,v:2,as:2});ok(/gains 8g/.test(lg()),'wrong guess pays double');
// pick a card
G().cards.hand[2]=['greed-bribe','stone-quarry'];e=play('illusion-pick-a-card',{il_pl:2,il_ci:0});ok(e==='','pick a card '+e);q=G().ilq[0];e=P({a:'ilans',id:q.id,v:1,as:2});ok(G().cards.hand[1].indexOf('greed-bribe')>=0&&G().cards.hand[2].indexOf('greed-bribe')<0,'different card: stolen');
// levitation
clr();P({a:'sbspawn',def:'foot',o:1,n:2,at:nb[0],as:1});e=play('illusion-levitation',{il_grp:nb[0]});ok(e===''&&mine('foot',nb[0]).every(u=>api().kw(u,'flying')),'group flies '+e);
// masquerade + revert
const fo=mine('foot',nb[0])[0];P({a:'sbspawn',def:'dragon',o:1,n:1,at:nb[0],as:1});const dr=mine('dragon',nb[0])[0];e=play('illusion-masquerade',{usp:nb[0],il_u:dr.id,il_to:'monster'});ok(e===''&&dr.def==='monster','dragon masquerades as monster '+e);
// polymorph
P({a:'sbspawn',def:'fighter',o:2,n:1,at:nb[1]||cap,as:2});const ef=G().units.find(u=>u.owner===2&&u.def==='fighter');e=play('illusion-polymorph',{usp:ef.at,il_eu:ef.id});ok(e===''&&ef.def==='foot','enemy polymorphed '+e);
P({a:'sbround',as:1});ok(dr.def==='dragon'&&ef.def==='fighter','transformations wear off next round');
// smoke and mirrors
e=play('illusion-smoke-and-mirrors',{});ok(e==='','smoke '+e);ok(RI().ilLook(dr,2)!==null&&RI().ilLook(dr,1)===null,'enemies see random units, owner sees truth');
// banish
clr();P({a:'sbspawn',def:'foot',o:1,n:2,at:nb[0],as:1});e=play('illusion-banish',{il_grp:nb[0]});ok(e===''&&mine('foot',nb[0]).length===0&&G().ilban.length===2,'group banished '+e);P({a:'sbround',as:1});ok(mine('foot',nb[0]).length===2&&!G().ilban.length,'group returns next turn');
// misdirection
{P({a:'sbspawn',def:'foot',o:2,n:4,at:nb[0],as:2});const us=G().units.filter(u=>u.at===nb[0]&&!u.dead);G().battles=[{at:nb[0],att:{},round:0,log:[],remote:{},assist:{},sides:[1,2]}];e=play('illusion-misdirection',{il_eg:nb[0]+'|2'});ok(e==='','misdirection '+e);const rolls=RI().rollSet(G().battles[0],us);const r2=rolls.filter(x=>x.o===2).length;ok(r2>0&&r2<=2,'only half the enemy group rolls ('+r2+')');G().battles=[]}
// encore repeats the last illusion card
clr();P({a:'sbspawn',def:'foot',o:1,n:1,at:nb[0],as:1});const ft=mine('foot',nb[0])[0];e=play('illusion-doppelgangers',{usp:nb[0],il_u:ft.id});e=play('illusion-encore',{usp:nb[0],il_u:ft.id});ok(e===''&&G().units.filter(u=>u.ph&&u.at===nb[0]).length===4,'encore repeats doppelgangers '+e);ok(JSON.stringify(RI().specOf('illusion-encore'))===JSON.stringify(RI().specOf('illusion-doppelgangers')),'encore uses that card’s targets');
// hall of mirrors
clr();P({a:'sbspawn',def:'foot',o:1,n:2,at:nb[0],as:1});e=play('illusion-hall-of-mirrors',{il_grp:nb[0]});ok(e==='','hall of mirrors '+e);{const real=G().units.filter(u=>u.owner===1&&u.def==='foot'&&!u.ph);const phs=G().units.filter(u=>u.ph);const sp={};phs.forEach(u=>sp[u.at]=1);ok(real.length===2&&real[0].at===real[1].at&&phs.length>=2&&!sp[real[0].at],'real group in one space, phantoms in the others');ok(RI().mvOf(real[0])===0,'group cannot move');P({a:'sbround',as:1});ok(G().units.filter(u=>u.ph&&!u.dead).length===0,'mirror phantoms fade next turn')}
ok(errs.length===0,'no errors '+errs.join('|'));console.log('fails',fails);process.exit(0)})();
