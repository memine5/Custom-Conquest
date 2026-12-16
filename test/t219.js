// Request FA: Beast animations and sounds (14 map pictures, tiers, draw, discard, sounds).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const doc=w.document;
const lib=w.RealmCards.get();
const cards=lib.cards.filter(c=>c.deck==='beast');
const TIER={'call-of-the-wild':1,'lair-sense':1,'scent-trail':1,'tame-the-brood':1,'trapper-s-cache':1,'tribal-drums':1,'trophy-pelts':1,'beastbreaker':2,'bloodscent':2,'hidden-nest':2,'monster-hunter-s-creed':2,'pack-instinct':2,'prowl':2,'unleash-the-pack':3};
const FX=w.RealmFx.FXKIT,T=w.RealmFxTier,S=w.RealmSound;
ok(cards.length===14,'14 Beast cards');
cards.forEach(c=>{
  const k=c.id.replace(/^beast-/,'');
  ok(typeof FX[c.id]==='function','picture for '+c.id);
  ok(T.tiers[c.id]===TIER[k],'tier of '+c.id+' = '+TIER[k]+' (got '+T.tiers[c.id]+')');
  ok(typeof S.reg[c.id]==='object'&&typeof S.reg[c.id].one==='function','sound for '+c.id);
  // draw the picture at every size it can have
  [1,2,3].forEach(t=>{const g=doc.createElementNS('http://www.w3.org/2000/svg','g');let e=null;try{w.RealmFxTier.setT(t);FX[c.id](g,100,100,function(){return ''});}catch(x){e=x}finally{w.RealmFxTier.setT(null)}
    if(e)ok(false,c.id+' size '+t+' draws ('+e.message+')');});
});
ok(typeof S.deck==='function','deck sound player exists');
ok(/beast/.test(JSON.stringify(w.RealmCards.get().decks.map(d=>d.id))),'deck listed');
// draw + discard animations
w.Element.prototype.animate=function(kf,o){this.__an=(this.__an||[]);this.__an.push({kf,o});return {cancel(){},finished:Promise.resolve()}};
const B=w.RealmBeastFx;
ok(B&&typeof B.beastDrawFx==='function'&&typeof B.beastDisc==='function','animation hooks exported');
const L=doc.createElement('div');doc.body.appendChild(L);
B.beastDrawFx(L,200,260,2300);
ok(L.querySelectorAll('.dbst').length>=20,'draw: grass blades and eyes ('+L.querySelectorAll('.dbst').length+')');
const eyes=[...L.querySelectorAll('.dbst')].filter(e=>e.children.length===2);
ok(eyes.length===1,'draw: one pair of eyes');
ok(parseInt(eyes[0].style.left)===89&&parseInt(eyes[0].style.top)<40,'draw: eyes at the top middle of the card ('+eyes[0].style.left+','+eyes[0].style.top+')');
ok(/translateY\(-/.test(JSON.stringify(B.BEASTKF)),'draw: the card leaps up out of the grass');
const mkA=()=>{const r=[];const an=(e,kf,o)=>{r.push(e)};return {r,an}};
{const g1=doc.createElementNS('http://www.w3.org/2000/svg','g');const m1=mkA();
 const cs=w.RealmDebug().cells;const sp=cs.map((c,n)=>n).filter(n=>cs[n].p).slice(0,3);
 w.RealmFx.FXKIT['beast-bloodscent'](g1,100,100,m1.an,{x:{gd:sp}},0);
 ok([...g1.querySelectorAll('path')].filter(p=>p.getAttribute('pathLength')==='1').length===3,'bloodscent: one red ribbon per guardian space');
 const g2=doc.createElementNS('http://www.w3.org/2000/svg','g'),g3=doc.createElementNS('http://www.w3.org/2000/svg','g');
 w.RealmFx.FXKIT['beast-unleash-the-pack'](g2,100,100,m1.an,{},0);w.RealmFx.FXKIT['beast-unleash-the-pack'](g3,150,100,m1.an,{},1);
 ok(g2.querySelectorAll('rect[width="18000"]').length===1&&g3.querySelectorAll('rect[width="18000"]').length===0,'unleash: the dim plays once, the doors on every space');}
const L2=doc.createElement('div');doc.body.appendChild(L2);
const card=doc.createElement('div');card.innerHTML='<b>Prowl</b><div class="ht">text</div>';
const An=[];const A=(e,kf,o)=>{An.push({e,kf,o});e.animate(kf,o);return e};
const E=(cls,css,txt)=>{const i=doc.createElement('i');i.className=cls;i.style.cssText=css;if(txt)i.textContent=txt;L2.appendChild(i);return i};
const Tm=B.beastDisc(card,L2,200,260,A,E);
const strips=[...L2.children].filter(e=>e.style&&e.style.clipPath&&/polygon/.test(e.style.clipPath));
ok(strips.length===4,'discard: card splits into 4 strips ('+strips.length+')');
const svg=L2.querySelector('svg');
ok(svg&&svg.innerHTML.match(/<path/g).length===3,'discard: three slashes');
ok(svg.__an&&svg.__an.length===1&&!(svg.__an[0].o.delay),'discard: slashes appear at once (no delay)');
ok(strips.every(s=>!(An.find(a=>a.e===s).o.delay)),'discard: strips fall apart at once');
ok(L2.querySelectorAll('.dbst').length>=20,'discard: blood drops and splats');
ok(Tm>0,'discard returns its length ('+Tm+')');
ok(errs.length===0,'no page errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'t219 ok');process.exit(fails?1:0)})();
