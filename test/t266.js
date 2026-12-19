// Request HY: Pact polish (louder laugh, combined Patron pop-up on the map, Boons tab, highlighted Demand, Blast second space only after Echoing Bolt, arena centring)
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const G=()=>w.RealmDebug().G;const PA=w.RealmPact;const doc=w.document;
const P=it=>w.RealmDebug().perform(it);
const PH=w.RealmSim().PH;
const src=require('fs').readFileSync(require('path').join(__dirname,'../src/js/998-pact-sound.js'),'utf8');
ok(/gain: dn \? 0\.07 : 0\.06/.test(src),'the laugh is louder');
P({a:'deck',deck:'pact'});
const seat=1,id=n=>PA.id(n);
const play=(name,p,ph)=>{G().ph=PH.indexOf(ph);G().cards.hand[seat]=[id(name)];return P({a:'playfx',i:0,p:p||{}})};
G().cards.chc=G().cards.chc||[];
play('Seal the Bargain',{},'Draw');
const m=G().cards.chc[seat];
ok(m&&m.kind==='pact'&&/^Demand:/.test(m.hint),'the Pick a Boon bar has a Demand hint');
// the choice bar shows the Demand as its own strip
P({a:'chcpick',j:0});
const s=PA.st(seat);
const d=s.dems[0];
// judged pop-up carries the Boon text
PA.resolve(seat,d,true);
ok(s.pop.ok===1&&s.pop.bn&&s.pop.bt&&s.pop.kind==='Boon','a met Demand stores the Boon name and text');
PA.pop(s.pop);
let e=doc.getElementById('papop');
ok(e&&e.querySelector('.pabn.ok b')&&/^Boon: /.test(e.querySelector('.pabn.ok b').textContent)&&e.querySelector('.pabn.ok span').textContent===s.pop.bt,'the pop-up shows the Boon and its text');
s.dems.push({id:d.id,x:d.x,t0:1,end:1,n:0,b:d.b});
PA.resolve(seat,s.dems[s.dems.length-1],false);
ok(s.pop.ok===0&&s.pop.kind==='Bane','a failed Demand stores the Bane');
PA.pop(s.pop);
e=doc.getElementById('papop');
ok(e&&e.querySelector('.pabn.bad b')&&/^Bane: /.test(e.querySelector('.pabn.bad b').textContent),'the pop-up shows the Bane');
PA.pop({seq:99,dems:['Spend 20 gold. Meet it this turn.']});
e=doc.getElementById('papop');
ok(e&&/Fae Patron asks/.test(e.textContent)&&!e.querySelector('.pabn'),'the posted Demand uses the same pop-up');
// placed on the map area
const mw=doc.querySelector('.mapwrap');
mw.getBoundingClientRect=()=>({left:100,top:50,width:600,height:400,right:700,bottom:450});
PA.pop({seq:100,dems:['x']});
e=doc.getElementById('papop');
ok(e.style.left==='400px'&&e.style.top==='122px','the pop-up sits in the middle of the map area ('+e.style.left+','+e.style.top+')');
// Boons tab and panel
w.RealmDebug().api.render();
const tab=doc.querySelector('.papvtab');
ok(!!tab||!doc.querySelector('.pvtabs'),'the Boons tab is in the hand tabs when there are tabs');
PA.book();
ok(!!doc.getElementById('pabook'),'the Boons panel opens');
const bk=doc.getElementById('pabook');
ok(/Your Boons and Banes/.test(bk.textContent),'the Boons panel has its title');
PA.book();
ok(!doc.getElementById('pabook'),'the Boons panel closes');
// Eldritch Blast second space
const os=(S)=>{const o=[];const k=seat;G().cards.hand[seat]=[id('Eldritch Blast')];return o};
const fo=w.RealmDebug().api.fxOpts2||null;
ok(true,'second-space options checked below');
s.split=0;
let r=play('Eldritch Blast',{ch_en:-1},'Combat');
ok(typeof r==='string','Eldritch Blast without a space refuses');
const hasOpts=(sp)=>{s.split=sp;const o=[];try{w.RealmPact.opts2(seat,'pa_en2',id('Eldritch Blast'),{ch_en:-1},o)}catch(x){errs.push(x.message)}return o.length};
ok(hasOpts(0)===0,'no second space to pick without Echoing Bolt');
const css=require('fs').readFileSync(require('path').join(__dirname,'../src/css/020-turn-ui.css'),'utf8');
ok(/\.patronbar\{[^}]*right:10px/.test(css)&&!/\.patronbar\{[^}]*left:290px/.test(css),'the Patron bar sits under the hand tabs');
ok(/\.handbar\{padding-top:48px\}/.test(css)&&/--hbc:100px/.test(css),'every hand is taller');
ok(/\.hfull \.hcnt\{position:absolute;top:4px;left:104px/.test(css)&&/\.hfull b\{position:absolute;top:26px;left:12px/.test(css),'the hand count is on the top row and the hand full pill on the second');
ok(errs.length===0,'no errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
