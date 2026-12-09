// Request BJ: Salt animations (draw "Eyes in the deep", discard "Dragged under").
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const FX=w.RealmSleetFx;
ok(!!FX&&typeof FX.sleetDrawFx==='function'&&typeof FX.sleetDisc==='function','Sleet animation functions exist');
const calls=[];w.Element.prototype.animate=function(kf,o){calls.push(this);return {cancel(){},finished:Promise.resolve()}};
const L=w.document.createElement('div');w.document.body.appendChild(L);FX.sleetDrawFx(L,122,168,1900);
ok(L.children.length===23,'Eyes in the deep: water, 12 bubbles, 3 tentacles and 7 eyes ('+L.children.length+')');
ok(FX.SLEETKF.length===3&&FX.SLEETKF[0].opacity===0&&/saturate/.test(FX.SLEETKF[1].filter)&&FX.SLEETKF[2].filter==='none','the card rises from the dark water and clears at the end');
const L2=w.document.createElement('div');w.document.body.appendChild(L2);const c=w.document.createElement('div');c.innerHTML='<b>x</b>';L2.appendChild(c);
const T=FX.sleetDisc(c,L2,122,168,(e,kf,o)=>e.animate(kf,o),(cls,css,txt)=>{const e=w.document.createElement('i');e.className=cls;L2.appendChild(e);return e});
ok(T>=1000&&L2.querySelectorAll('.dslt').length===30,'Dragged under: 3 tentacles, 5 eyes and 22 bubbles, length '+T);
ok(calls.length>=31,'the card, tentacles, eyes and bubbles are animated');
ok(errs.length===0,'no page errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
