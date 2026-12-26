// Requests FZ/GA/GB/GC: hand cap a third, lobby "View deck in Codex", Codex previews for the five new decks, Lasting cards first.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const doc=w.document;
w.Element.prototype.animate=function(){return {cancel(){},finish(){}}};w.Element.prototype.getAnimations=function(){return []};
// hand cap is a third of the map
const mw=doc.querySelector('.mapwrap');Object.defineProperty(mw,'clientHeight',{value:900,configurable:true});
ok(w.RealmHandFit.cap()>260&&w.RealmHandFit.cap()<=300,'hand cap is a third of the map: '+w.RealmHandFit.cap());
// previews exist for every card of the five decks and run without errors
const lib=w.RealmCards.get().cards.filter(c=>['beast','chord','eclipse','stars','arcana'].includes(c.deck));
ok(lib.length===75,'75 cards in the five decks: '+lib.length);
const PV=w.RealmNatureFx2.PREVS;const NS='http://www.w3.org/2000/svg';
let bad=[];
for(const c of lib){const P=PV[c.id];if(!P||!P.run||!P.cap2){bad.push(c.id);continue}
 const svg=doc.createElementNS(NS,'svg'),fx=doc.createElementNS(NS,'g'),toks=doc.createElementNS(NS,'g');svg.appendChild(fx);svg.appendChild(toks);doc.body.appendChild(svg);
 const S={svg,fx,toks,tok:{},tmp:[]};
 try{const d=P.run(S);if(!(d>2000))bad.push(c.id+' duration');if(!fx.childNodes.length)bad.push(c.id+' draws nothing')}catch(e){bad.push(c.id+' '+e.message)}
 svg.remove()}
ok(!bad.length,'every card has a preview that draws: '+bad.join(', '));
const NINE=['turning-sky','watchfire','harvest-moon','rally-at-dusk','tithe-of-light','fickle-fate','solar-flare','stand-at-first-light','long-shadow'];
ok(NINE.every(n=>PV['eclipse-'+n].run.toString().indexOf('Night')>=0)&&PV['eclipse-twilight-pact'].cap2,'Eclipse day/night cards have a Night pass');
// Codex Decks tab: previews show, Lasting cards come first
doc.getElementById('m-codex').click();await sleep(50);
doc.querySelector('[data-cx=decks]').click();await sleep(50);
const det=[...doc.querySelectorAll('details.cxdeck')];
ok(det.length>10,'Codex lists the decks');
const arc=det.find(d=>d.dataset.dk==='arcana');
ok(arc&&arc.querySelectorAll('.cxprev').length===21,'Arcana: 21 previews in the Codex: '+(arc&&arc.querySelectorAll('.cxprev').length));
const SEAL=lib.length&&w.RealmCardTab?null:null;
let firstBad='';
for(const d of det){const names=[...d.querySelectorAll('.cxcard')].map(c=>({n:c.querySelector('b').textContent.replace(/ ×\d+$/,''),l:!!c.querySelector('.cxseal,.seal,[class*=seal]')&&/Lasting/i.test(c.textContent.slice(0,200))}));
 let seenNon=false;for(const x of names){if(!x.l)seenNon=true;else if(seenNon)firstBad=d.dataset.dk+':'+x.n}}
ok(!firstBad,'Lasting cards come first in every deck: '+firstBad);
const smk=det.find(d=>d.dataset.dk==='smoke');
const first=smk&&smk.querySelector('.cxcard b');
ok(first&&/Choking Smoke/.test(first.textContent),'Smoke lists Choking Smoke (Lasting) first: '+(first&&first.textContent));
// lobby button
doc.querySelector('#helpov').hidden=true;
const loc=doc.getElementById('m-local');loc&&loc.click();await sleep(100);
const vb=doc.querySelector('.lp .vbtn')||doc.querySelector('.vbtn');
ok(vb&&vb.textContent==='View deck in Codex','lobby button text: '+(vb&&vb.textContent));
if(vb){w.RealmDebug().NET.lobby.cfg.forEach(c=>{if(c)c.dk='beast'});vb.disabled=false;vb.click();await sleep(50);const ov=doc.getElementById('helpov');
 ok(ov&&!ov.hidden&&doc.querySelector('[data-cx=decks]').getAttribute('aria-selected')==='true','button opens the Codex on the Decks tab');
 const op=ov.querySelector('details.cxdeck[open]');ok(op&&op.dataset.dk==='beast','the chosen deck is open in the Codex: '+(op&&op.dataset.dk))}
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
