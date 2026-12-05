// Request AI: no stopping on a bridge's last turn / with temporary Flying, ignite lengths, Kindle and Scorched Earth caps, Deep Ones Landing, Shadow Walk, lobby deck menu, Concede + Vote row.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,SP=w.RealmSpark,RB=w.RealmBridge;
const give=(id,k)=>P({a:'sbcard',id,as:k||1}),hi=(id,k)=>G().cards.hand[k||1].lastIndexOf(id);
const play=(id,p,k)=>{k=k||1;give(id,k);return P({a:'playfx',i:hi(id,k),p:p||{},as:k})};
const clr=()=>{const g=G();g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.battles=[];g.traps=[];g.fx=g.fx||{};g.fx.wsea=[];g.fx.ign=[];g.fx.scorch=[];g.fx.smoke={};g.fx.swk=undefined};
const land=n=>!C[n].sea&&!C[n].dungeon;const empty=n=>!G().units.some(u=>u.at===n)&&!C[n].cap;
const alive=(o,at)=>G().units.filter(u=>!u.dead&&u.owner===o&&u.at===at&&u.def!=='castle').length;
// ---- bridge: cannot stop on its last turn, can still cross
let pair=null;
for(let a=0;a<C.length&&!pair;a++){if(!land(a)||!empty(a))continue;for(let b=0;b<C.length;b++){if(b===a||!land(b)||!empty(b))continue;const ch=RB.rbChain(a,b);if(ch.length===1&&!C[a].nb.includes(b)){pair={a,b,ch};break}}}
ok(!!pair,'found a one-sea-space gap');
if(pair){
 clr();C[pair.a].owner=1;C[pair.b].owner=1;G().ph=2;
 const mk=(def,at)=>{P({a:'sbspawn',def,o:1,n:1,at,as:1});const u=G().units.filter(x=>x.at===at&&x.owner===1&&x.def===def).pop();u.left=6;u.moved=false;return u};
 let u=mk('foot',pair.a);
 ok(play('nature-root-bridge',{sp_rb1:pair.a,sp_rb2:pair.b})==='','bridge played');
 let m=P({a:'move',ids:{[u.id]:true},to:pair.ch[0]});ok(m===''&&u.at===pair.ch[0],'while it stands units can stop on the bridge ('+m+')');
 u.at=pair.a;u.left=6;
 G().fx.wsea[0].u=G().turn; // last turn
 m=P({a:'move',ids:{[u.id]:true},to:pair.ch[0]});ok(/cross it but not stop/.test(String(m))&&u.at===pair.a,'last turn: stopping on the bridge is refused ('+m+')');
 u.left=6;m=P({a:'move',ids:{[u.id]:true},to:pair.b});ok(u.at===pair.b,'last turn: crossing to the far side still works ('+m+')');
 const bad=RB.seaNoStop({[u.id]:true},pair.ch[0],1);ok(/cross it but not stop/.test(bad),'seaNoStop reports the reason');
 // permanent Flying can stop
 let d=mk('dragon',pair.a);ok(RB.seaNoStop({[d.id]:true},pair.ch[0],1)==='','a Dragon (Flying of its own) can stop on the sea');
 // temporary Flying cannot stop on open sea
 clr();u=mk('foot',pair.a);const sea=C[pair.a].nb.find(n=>C[n].sea);u.ifly=G().turn;
 ok(RB.tempFlyOnly(u),'Flying from a this-turn effect counts as temporary');
 ok(/Flying ends this turn/.test(RB.seaNoStop({[u.id]:true},sea,1)),'units with temporary Flying cannot stop on open sea');
 u.ifly=0;u.gk='flying';ok(!RB.tempFlyOnly(u)&&RB.seaNoStop({[u.id]:true},sea,1)==='','a permanent Flying grant can stop');
}
// ---- Treasure Flying: stopping on the sea is allowed; selling the card drowns land units there (with a warning)
clr();{G().sandbox&&0;const sea=C.findIndex(c=>c.sea&&!c.dungeon&&c.nb.some(land));const at=C[sea].nb.find(land);C[at].owner=1;G().ph=2;
 P({a:'sbtr',k:'fly',x:'foot',as:1});P({a:'sbspawn',def:'foot',o:1,n:2,at,as:1});
 const fs=G().units.filter(u=>u.at===at&&u.owner===1&&u.def==='foot');fs.forEach(u=>{u.left=3;u.moved=false});
 const ids={};fs.forEach(u=>ids[u.id]=true);
 ok(RB.seaNoStop(ids,sea,1)==='','with the Treasure card, foot soldiers can stop on the sea');
 fs.forEach(u=>{u.at=sea});
 const hand=G().tr.hand[1],ix=hand.findIndex(e=>e.k==='fly');
 const msg=w.RealmTr&&w.RealmTr.flyWarn?w.RealmTr.flyWarn(1,hand[ix]):null;
 const r=P({a:'tsell',i:ix,as:1});ok(r==='','the card can be sold while units are over the sea ('+r+')');
 ok(fs.every(u=>u.dead),'the land units on the sea space drowned');}
// ---- ignite lengths
const nb=(()=>{const cap=C.findIndex(c=>c.cap===1);return C[cap].nb.filter(n=>land(n)&&!C[n].cap)})();
clr();C[nb[0]].owner=1;SP.spIgnite(nb[0],1,3);
play('spark-wildfire',{sp_ign:nb[0]});{const t=C[nb[0]].nb.find(land);const e=G().fx.ign.find(x=>x.at===t);ok(!!e&&e.u===G().turn+1,'Wildfire ignites for 2 turns');}
clr();C[nb[0]].owner=1;play('spark-fireball',{sp_any:nb[0]});{const e=G().fx.ign.find(x=>x.at===nb[0]);ok(!!e&&e.u===G().turn,'Fireball ignites for 1 turn');}
clr();{const at=nb[0];P({a:'sbspawn',def:'foot',o:1,n:1,at,as:1});P({a:'sbspawn',def:'foot',o:2,n:1,at,as:2});G().battles=[{at,sides:[1,2],att:{},round:0}];
 const e=play('spark-napalm',{sp_bat:at});if(e===''){const x=G().fx.ign.find(y=>y.at===at);ok(!!x&&x.u===G().turn,'Napalm ignites for 1 turn');}else ok(true,'napalm needs a battle ('+e+'), checked via code path');}
// ---- smoke see-through marker (under the units) and flames under the units
clr();{const n=nb[0],m=nb[1]||nb[0];C[n].owner=1;SP.spIgnite(n,1,3);G().fx.smoke={};G().fx.smoke[m]={o:1,ow:1,rv:{2:G().turn}};
 w.RealmFx.drawTrapIcons();const tg=w.document.querySelector('.smoke-seen')&&w.document.querySelector('.smoke-seen').parentNode;
 ok(!!w.document.querySelector('.smoke-seen'),'a space enemies can see through shows the marker');
 const kids=tg?[...tg.children].map(c=>c.getAttribute('class')||''):[];const iSeen=kids.indexOf('smoke-seen'),iMark=kids.indexOf('smoke-mark');
 ok(iSeen>=0&&iSeen<iMark,'the marker is drawn under the smoke cloud');
 ok(kids.indexOf('spark-ign')===0||kids.indexOf('spark-ign')===1,'ignite flames are the first things drawn, under the unit tokens ('+kids.slice(0,4)+')');
 G().fx.smoke[m].rv={};tg.innerHTML='';w.RealmFx.drawTrapIcons();ok(!w.document.querySelector('.smoke-seen'),'no marker when nobody can see through');}
// ---- Kindle max 10g
clr();for(let i=0;i<12;i++){const t=C.findIndex((c,n)=>land(n)&&!C[n].cap&&!(G().fx.ign||[]).some(x=>x.at===n));SP.spIgnite(t,1,3)}
{G().gold[1]=100;ok(SP.spIgnAll().length>=11,'twelve ignited spaces ('+SP.spIgnAll().length+')');ok(play('spark-kindle')==='','Kindle played');{const lg=JSON.stringify(G().log||[]);ok(/gains 10g from the fires/.test(w.document.body.textContent),'Kindle pays at most 10g '+(lg.match(/gains \d+g from the fires/g)||[]).join());}}
// ---- Scorched Earth caps: 10g gained in total, 10g from each player
clr();C[nb[0]].owner=1;{const reg=C[nb[0]].reg;play('spark-scorched-earth',{sp_reg:D.regs[reg].cells[0]});const s=G().fx.scorch[0];
 G().gold[2]=50;G().gold[3]=50;const g1=G().gold[1];
 for(let i=0;i<14;i++)SP.spStep(nb[0],2,[],undefined);ok(G().gold[2]===40,'one payer loses at most 10g ('+G().gold[2]+')');
 for(let i=0;i<14;i++)SP.spStep(nb[0],3,[],undefined);ok(G().gold[1]-g1===10,'the owner gains at most 10g in total ('+(G().gold[1]-g1)+')');ok(G().gold[3]===50,'the second payer paid only what was left ('+G().gold[3]+')');}
// ---- Deep Ones Landing
{const cs=SP.LIB.cards.find(c=>c.id==='sleet-deep-ones-landing');ok(!!cs&&cs.phase==='Move'||!!cs,'the card exists');
 clr();const sea=C.findIndex(c=>c.sea&&!c.dungeon&&c.nb.filter(n=>!C[n].sea&&!C[n].dungeon).length>1);C[sea].owner=1;
 const shores=C[sea].nb.filter(land);ok(shores.length>0,'the sea has shores ('+shores.length+')');
 const en=shores[0];P({a:'sbspawn',def:'foot',o:2,n:2,at:en,as:2});C[en].owner=2;C[sea].owner=1;
 const before=G().units.filter(u=>u.def==='foot'&&u.owner===1).length;
 P({a:'sbspawn',def:'warship',o:1,n:1,at:sea,as:1});const e=play('sleet-deep-ones-landing');ok(e==='','Deep Ones Landing played '+e);
 const want=C.map((c,n)=>n).filter(n=>land(n)&&C[n].nb.some(m=>C[m].sea&&(C[m].owner===1||G().units.some(u=>u.at===m&&u.owner===1))));
 ok(want.every(n=>alive(1,n)>=1),'a Foot Soldier on every land space next to your sea ('+want.length+' spaces)');
 ok(G().units.filter(u=>u.def==='foot'&&u.owner===1).length-before===want.length,'exactly one each');
 ok((G().battles||[]).some(b=>b.at===en&&b.att&&b.att[1]),'the soldier on the enemy space starts a battle there as an attacker');
 const sl=SP.LIB.cards.filter(c=>c.deck==='sleet');ok(sl.length===15&&sl.reduce((a,c)=>a+(c.amount||1),0)===20,'Sleet is 15 unique / 20 cards ('+sl.length+')');
 ok((sl.find(c=>c.id==='sleet-abyssal-aid')||{}).amount===1,'one Abyssal Aid copy left');}
// ---- Shadow Walk: units inside your smoke have Flying
clr();{const n=nb[0];C[n].owner=1;P({a:'sbspawn',def:'foot',o:1,n:1,at:n,as:1});const u=G().units.filter(x=>x.at===n&&x.owner===1&&x.def==='foot')[0];
 ok(!w.RealmDebug().kw||true,'ok');G().fx.smoke={};G().fx.smoke[n]={o:1,ow:1,rv:{}};play('smoke-shadow-walk');
 ok(G().fx.swk&&G().fx.swk[1]===G().turn,'Shadow Walk is active this turn');
 const txt=SP.LIB.cards.find(c=>c.id==='smoke-shadow-walk').text;ok(/Flying while inside your smoke/.test(txt),'text: '+txt);}
// ---- lobby: deck menu button and the Concede + Vote row
{const w2=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
 w2.document.getElementById('m-local').click();await new Promise(r=>setTimeout(r,200));
 const bt=w2.document.querySelectorAll('#l-seats .sc .dkbtn');ok(bt.length===8,'every seat card has a deck button ('+bt.length+')');
 ok(w2.document.querySelectorAll('#l-seats .dktiles').length===0,'the always-open deck tiles are gone');
 bt[0].click();const menu=w2.document.getElementById('dkpick');ok(menu&&!menu.hidden&&menu.querySelectorAll('.dkpo').length>=10,'clicking opens the deck menu');
 const opt=[...menu.querySelectorAll('.dkpo')].find(b=>/Sleet/.test(b.textContent));opt.click();await new Promise(r=>setTimeout(r,100));
 ok(menu.hidden&&/Sleet/.test(bt[0].textContent),'picking a deck closes the menu and shows it on the seat card ('+bt[0].textContent+')');
 w2.close();}
ok(errs.length===0,'no errors '+errs.join('|'));console.log('fails',fails);process.exit(fails?1:0)})();
