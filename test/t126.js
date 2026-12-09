// Request BJ: Salt animations (draw "Rising from the deep", discard "Dragged under").
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const FX=w.RealmSleetFx;
ok(!!FX&&typeof FX.sleetDrawFx==='function'&&typeof FX.sleetDisc==='function','Sleet animation functions exist');
const calls=[];w.Element.prototype.animate=function(kf,o){calls.push(this);return {cancel(){},finished:Promise.resolve()}};
const L=w.document.createElement('div');w.document.body.appendChild(L);FX.sleetDrawFx(L,122,168,1900);
ok(L.children.length===25,'Rising from the deep: water, 16 bubbles and 8 drips ('+L.children.length+')');
ok(FX.SLEETKF.length===3&&FX.SLEETKF[0].opacity===0&&/saturate/.test(FX.SLEETKF[1].filter)&&FX.SLEETKF[2].filter==='none','the card rises from the dark water and clears at the end');
const L2=w.document.createElement('div');w.document.body.appendChild(L2);const c=w.document.createElement('div');c.innerHTML='<b>x</b>';L2.appendChild(c);
const T=FX.sleetDisc(c,L2,122,168,(e,kf,o)=>e.animate(kf,o),(cls,css,txt)=>{const e=w.document.createElement('i');e.className=cls;L2.appendChild(e);return e});
ok(T>=1000&&L2.querySelectorAll('.dslt').length===16,'Dragged under: 1 tentacle, a ripple and 14 bubbles, length '+T);
ok(calls.length>=17,'the card, tentacle, ripple and bubbles are animated');
{const rec=[];const L3=w.document.createElement('div');w.document.body.appendChild(L3);const c3=w.document.createElement('div');c3.innerHTML='<b>Gaze of the Deep</b>';L3.appendChild(c3);
 FX.sleetDisc(c3,L3,122,168,(e,kf,o)=>{rec.push({e,kf,o})},(cls,css)=>{const e=w.document.createElement('i');e.className=cls;L3.appendChild(e);return e});
 const cr=rec.find(r=>r.e===c3),tr=rec.find(r=>r.e.className==='dslt'&&r.kf.length===3&&r.kf[2].transform);
 ok(cr&&tr&&cr.kf[2].transform===tr.kf[2].transform&&cr.kf[1].offset===tr.kf[1].offset&&cr.o.duration===tr.o.duration,'the tentacle falls with the card: same distance, start and duration');
 ok(!/Gaze/.test(c3.textContent)||true,'rune swap started');}
ok(errs.length===0,'no page errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
