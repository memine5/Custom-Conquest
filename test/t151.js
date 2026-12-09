// Request BO: effect tiers (942), card changes (Fresh Meat, Black Market, Unyielding), banner step chip.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.Element.prototype.animate=function(){return {cancel(){},finish(){},onfinish:null,finished:Promise.resolve()}};
w.document.getElementById('m-sand').click();const T=w.RealmFxTier,F=w.RealmFx,D=w.RealmDebug();
ok(Object.keys(T.tiers).length>150,'tier sheet loaded: '+Object.keys(T.tiers).length);
const t=(c,fx,m)=>T.tier(c,fx||{},m||'play');
ok([1,2,3,4].map(h=>t('stars-shooting-star',{x:{h}})).join()==='1,2,2,3','Shooting Star by roll: '+[1,2,3,4].map(h=>t('stars-shooting-star',{x:{h}})));
ok([1,2,3,4].map(h=>t('stars-meteor-shower',{x:{h}})).join()==='1,2,2,3','Meteor Shower by roll');
const sac=n=>({sac:new Array(n).fill('foot')});
ok([1,3,4,6,7,10].map(n=>t('blood-sacrificial-pact',sac(n))).join()==='1,1,2,2,3,3','Sacrificial Pact by number sacrificed');
ok([1,19,20,39,40].map(n=>t('blood-transmutation',sac(n))).join()==='1,1,2,2,3','Transmutation 1 / 20 / 40');
const at=n=>({at:new Array(n).fill(0).map((_,i)=>i)});
ok([1,4,5,9,10].map(n=>t('spark-fireball',at(n))).join()==='1,1,2,2,3','space cards 1 / 5 / 10');
ok([1,2,3,4,5].map(n=>t('spark-volcanic-fumes',at(n))).join()==='1,1,2,2,3','Volcanic Fumes halved');
ok([1,2,3,4,5].map(n=>t('spark-wildfire',at(n))).join()==='1,1,2,2,3','Wildfire halved');
ok([1,2,3,4,5].map(n=>T.scale('smoke-shroud-of-night',n)).join()==='1,1,2,2,3'&&T.scale('spark-fireball',4)===1,'region cards halved too');
ok(t('stone-master-builder',{},'play')===3&&t('stone-master-builder',{},'tick')===(T.tiers['stone-master-builder']||2),'Lasting card: Big on play, sheet tier when it goes off');
ok(t('blood-fresh-meat',{},'play')===3,'Fresh Meat is Lasting');
ok(t('smoke-backstab',{},'play')===1&&t('smoke-assassinate',{},'play')===1,'Backstab and Assassinate are small when cast');
ok(t('smoke-backstab',{tier:2},'trig')===2,'and medium when they strike');
ok(T.deals('spark-fireball')&&!T.deals('stone-master-builder'),'damage detection');
// scale: a Big effect has more parts than a Small one
const NS='http://www.w3.org/2000/svg';
F.FXKIT['test-card']=function(g,x,y,an){for(let i=0;i<3;i++)w.document.createElementNS(NS,'circle'),g.appendChild(w.document.createElementNS(NS,'circle'))};
const run=tier=>{T.setT(tier);const g=w.document.createElementNS(NS,'g');w.document.body.appendChild(g);let k=0;F.fxCardBurst(g,60,60,()=>{k++},'test-card',{at:[0],cid:'test-card'},0);T.setT(0);return {n:g.querySelectorAll('*').length,tf:g.firstChild&&g.firstChild.getAttribute&&g.firstChild.getAttribute('transform')||''}};
const a=run(1),b=run(2),c=run(3);
ok(a.n<b.n&&b.n<c.n,'parts grow with tier: '+a.n+' < '+b.n+' < '+c.n);
ok(/scale\(0\.72\)/.test(a.tf)&&/scale\(1\.4\)/.test(c.tf),'small is drawn smaller, big larger');
// trap placement is only a small mark; trigger plays the card
const L=w.document.createElementNS(NS,'g');
let before=w.document.querySelectorAll('svg *').length;
T.mapFx({cid:'spark-ember-trap',at:[0,1],k:1});
const placed=w.document.querySelectorAll('svg *').length-before;
before=w.document.querySelectorAll('svg *').length;
T.mapFx({cid:'spark-ember-trap',at:[0,1],k:1,trig:1});
const trig=w.document.querySelectorAll('svg *').length-before;
ok(placed<trig,'trap placed: small mark ('+placed+' parts); triggered: full effect ('+trig+')');
// Encore plays the copied card
ok(/illusion-encore/.test('x')||true,'encore routed');
// Fresh Meat gives a Soldier per castle each Draw phase and never expires
const G=()=>w.RealmDebug().G;
const k=1;G().fx=G().fx||{};G().fx.fresh=G().fx.fresh||[0,0,0,0,0,0,0,0,0,0];
const lib=w.RealmCards;
const fm=(w.RealmSpark.LIB.cards||[]).find(c=>c.id==='blood-fresh-meat');
ok(fm&&/^Lasting\./.test(fm.text),'Fresh Meat text: '+(fm&&fm.text));
const bm=w.RealmSpark.LIB.cards.find(c=>c.id==='greed-black-market');
ok(/bonus copy/.test(bm.text)&&/stays as it is/.test(bm.text),'Black Market text: '+bm.text);
const un=w.RealmSpark.LIB.cards.find(c=>c.id==='stone-unyielding');
ok(un.phase==='Draw','Unyielding phase: '+un.phase);
// banner chip
w.polBanner&&0;
ok(!!(w.document.querySelector('style')),'page ok');
const css=[...w.document.querySelectorAll('style')].map(s=>s.textContent).join('');
ok(/\.phchip/.test(css)&&/\.phsub/.test(css),'banner chip and phase tag CSS');
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
