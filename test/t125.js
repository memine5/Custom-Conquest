// Request Q: Smoke animations (draw "Shade and form", discard "Shredded by wind").
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const FX=w.RealmSmokeFx;
ok(!!FX&&typeof FX.smokeDrawFx==='function'&&typeof FX.smokeDisc==='function','Smoke animation functions exist');
const calls=[];w.Element.prototype.animate=function(kf,o){calls.push(this);return {cancel(){},finished:Promise.resolve()}};
const L=w.document.createElement('div');w.document.body.appendChild(L);FX.smokeDrawFx(L,122,168,1900);
ok(L.children.length===31,'Shade and form: a shade, 22 smoke particles and 8 puffs ('+L.children.length+')');
ok(FX.SMOKEKF.length===3&&FX.SMOKEKF[0].opacity===0&&FX.SMOKEKF[2].opacity===1,'the card stays hidden until the shade has slid into it');
const L2=w.document.createElement('div');w.document.body.appendChild(L2);const c=w.document.createElement('div');c.innerHTML='<b>x</b>';L2.appendChild(c);
const T=FX.smokeDisc(c,L2,122,168,(e,kf,o)=>e.animate(kf,o),(cls,css,txt)=>{const e=w.document.createElement('i');e.className=cls;L2.appendChild(e);return e});
ok(T>=1000&&L2.querySelectorAll('.dsmo').length===7,'Shredded by wind: 7 strips, length '+T);
ok([...L2.querySelectorAll('.dsmo')].every(s=>/inset\(/.test(s.style.clipPath)),'every strip shows a slice of the card');
ok(errs.length===0,'no page errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
