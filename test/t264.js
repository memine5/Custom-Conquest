// Request HW: Pact pictures, sounds, tiers, size by amount (Eldritch Blast, Unseelie Muster), secret Wicked Reflection, draw/discard animations
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const D0=w.RealmDebug();const G=()=>w.RealmDebug().G;const PA=w.RealmPact;
const P=it=>w.RealmDebug().perform(it);
const F=w.RealmFx.FXKIT,MP=w.RealmPactMapFx,NSx='http://www.w3.org/2000/svg';
const ids=PA.data.map(c=>PA.id(c[2]));
ok(ids.length===16&&ids.every(i=>typeof F[i]==='function'&&MP.picts[i]===F[i]),'every Pact card has a map picture');
const TI=w.RealmFxTier.tiers;
const want={'pact-seal-the-bargain':3,'pact-unweave':3,'pact-hex':2,'pact-wicked-reflection':2,'pact-gift-unbidden':2,'pact-fey-surge':2,'pact-whispering-glass':2};
ok(ids.every(i=>TI[i]===(want[i]||1)),'tiers match the sheet: Big 2, Medium 5, Small 9');
const draw=(i,t,x)=>{w.RealmFxTier.setT(t);const g=w.document.createElementNS(NSx,'g');try{F[i](g,50,50,()=>({cancel(){}}),{x:x||{},at:[1],q:{}},false)}catch(e){errs.push(i+' '+t+' '+e.message)}w.RealmFxTier.setT(0);return g.innerHTML};
for(const i of ids)for(const t of [1,2,3]){const s=draw(i,t);if(!s||/NaN|undefined/.test(s))errs.push(i+' '+t+' empty or bad')}
ok(ids.every(i=>draw(i,3).length>draw(i,1).length),'bigger tiers add layers');
const bl=(h)=>draw('pact-eldritch-blast',h>=6?3:h>=3?2:1,{h});
ok(bl(1)!==bl(3)&&bl(3)!==bl(6)&&bl(6).length>bl(3).length&&bl(3).length>bl(1).length,'Eldritch Blast looks different at 1, 3 and 6 hits');
const mu=(u)=>draw('pact-unseelie-muster',u>=30?3:u>=15?2:1,{u});
ok(mu(5)!==mu(15)&&mu(15)!==mu(30)&&mu(30).length>mu(15).length&&mu(15).length>mu(5).length,'Unseelie Muster looks different at 5, 15 and 30 Foot Soldiers');
// sounds
const R=w.RealmSound.reg;
ok(ids.every(i=>R[i]&&typeof R[i].one==='function'),'every Pact card has a sound');
ok(w.RealmSound.deck&&true,'sound kit present');
const html=require('fs').readFileSync(require('path').join(__dirname,'../build/realm-map.html'),'utf8');
ok(ids.every(i=>html.indexOf('"'+i+'": ["bbr"')>=0),'every Pact card has a Codex preview');
ok(typeof w.RealmPactFx.pactDrawFx==='function'&&typeof w.RealmPactFx.pactDisc==='function'&&w.RealmPactFx.PACTKF.length>=3,'draw and discard animations exist');
// ---- play: size by amount
P({a:'deck',deck:'pact'});
const seat=1,cells=D0.cells,PH=w.RealmSim().PH;
const play=(name,p,ph)=>{G().ph=PH.indexOf(ph);G().cards.hand[seat]=[PA.id(name)];G().cfx=null;return P({a:'playfx',i:0,p:p||{}})};
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const cap=G().units.find(u=>u.def==='castle'&&u.owner===seat);
const land=cells.map((c,n)=>n).filter(n=>!cells[n].sea&&!cells[n].dungeon);
const A=land.find(n=>n!==cap.at&&!cells[n].cap);
const add=(def,at,o,x)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:def==='foot'?1:3,left:3},x||{});G().units.push(u);return u};
let r=play('Seal the Bargain',{},'Draw');const s=PA.st(seat);ok(r===''&&PA.on(seat),'Pact is sworn '+r);
G().cards.chc[seat]=null;s.pq=[];s.dems=[];
ok(G().cfx&&G().cfx.cid==='pact-seal-the-bargain','Seal the Bargain announces itself');
const tierOf=()=>G().cfx&&G().cfx.tier;
for(const [met,t] of [[0,1],[2,2],[5,3]]){
  add('foot',A,3);s.met=met;s.pbank=0;r=play('Eldritch Blast',{ch_en:A},'Combat');
  ok(r===''&&tierOf()===t&&G().cfx.at[0]===A&&G().cfx.x.h===1+met,'Eldritch Blast with '+(1+met)+' hits is tier '+t+' ('+r+' tier '+tierOf()+')');
}
for(const [met,t] of [[1,1],[3,2],[6,3]]){
  s.met=met;r=play('Unseelie Muster',{},'Recruit');
  ok(r===''&&tierOf()===t&&G().cfx.x.u===5*met,'Unseelie Muster with '+(5*met)+' soldiers is tier '+t+' ('+r+' tier '+tierOf()+')');
}
// ---- Wicked Reflection is secret
const seen=[];const logN=G().log?G().log.length:0;
ok(w.RealmDebug().api.cardSeals&&w.RealmDebug().api.cardSeals(PA.id('Wicked Reflection'),'h').some(x=>x==='secret'||x.t==='Secret'||/secret/i.test(JSON.stringify(x))),'Wicked Reflection has the Secret stamp');
add('fighter',A,seat);G().cfx=null;
r=play('Wicked Reflection',{gat:A},'Combat');
ok(r===''&&s.reb&&s.reb.length===1,'Wicked Reflection marks the group '+r);
ok(!G().cfx,'nothing is announced when it is played');
const lines=(G().log||[]).slice(logN).map(l=>typeof l==='string'?l:JSON.stringify(l));
ok(!lines.some(l=>/Wicked Reflection/.test(l)&&!/only you/.test(l)),'the log line is private');
PA.reveal(seat,{at:A,n:2});
ok(G().cfx&&G().cfx.cid==='pact-wicked-reflection'&&G().cfx.at[0]===A,'it is revealed with its picture when it hits back');
ok(w.RealmFxTier.tier('pact-wicked-reflection',{},'play')===2,'revealed at Medium');
ok(errs.length===0,'no page errors '+errs.slice(0,3));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
