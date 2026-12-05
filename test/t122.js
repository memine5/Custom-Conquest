const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,G=()=>w.RealmDebug().G,SP=w.RealmSpark,FX=w.RealmSparkFx;
ok(!!FX&&typeof FX.sparkDrawFx==='function'&&typeof FX.sparkDisc==='function'&&typeof FX.sparkMapBurst==='function','Spark animation functions exist');
const anims=[];const stub=function(kf,o){anims.push(1);return {cancel(){}}};
w.Element.prototype.animate=w.Element.prototype.animate||stub;
const calls=[];w.Element.prototype.animate=function(kf,o){calls.push(this.className&&this.className.baseVal!==undefined?this.className.baseVal:this.className);return {cancel(){},finished:Promise.resolve()}};
// draw: Kindling adds flames and embers into the layer
const L=w.document.createElement('div');w.document.body.appendChild(L);FX.sparkDrawFx(L,122,168,2300);
ok(L.children.length>=15,'Kindling builds sparks, flames, glow, embers and a ring ('+L.children.length+')');
ok(FX.SPARKKF.length===3&&FX.SPARKKF[0].opacity===0&&FX.SPARKKF[2].opacity===1,'draw keyframes hide the card until the flame dies down');
// discard: Flash fire returns a duration and fades the card
const L2=w.document.createElement('div');w.document.body.appendChild(L2);const c=w.document.createElement('div');let cardKf=null;
const T=FX.sparkDisc(c,L2,122,168,(e,kf,o)=>{if(e===c)cardKf=kf;return e.animate(kf,o)},(cls,css,txt)=>{const e=w.document.createElement('i');e.className=cls;e.style.cssText=css;L2.appendChild(e);return e});
ok(T>=1000&&cardKf&&cardKf[cardKf.length-1].opacity===0,'Burn to ash fades the card out and returns its length ('+T+')');
ok(L2.querySelectorAll('*').length>=40,'Burn to ash adds char, flame row, glow, embers and ash ('+L2.querySelectorAll('*').length+')');
// map burst
const svg=w.document.createElementNS('http://www.w3.org/2000/svg','g');w.document.body.appendChild(svg);let n=0;FX.sparkMapBurst(svg,50,50,(e,kf,o)=>{n++});
ok(n>=19&&svg.querySelectorAll('path').length===6,'map burst: glow, 6 flames and 12 embers animate ('+n+')');
// marks
const g2=w.document.createElementNS('http://www.w3.org/2000/svg','g');FX.sparkMark(g2,10,10);
ok(g2.querySelectorAll('.sp-fl').length===6&&g2.querySelectorAll('.sp-em').length===3,'ignite mark: 3 flames (2 shapes each) and 3 embers');
const a={p:[0,0]},b={p:[100,0]};const g3=w.document.createElementNS('http://www.w3.org/2000/svg','g');FX.sparkWallLine(g3,a,b);
ok(g3.querySelectorAll('.sp-fl').length>=6&&g3.querySelector('line'),'fire wall: a line of flames along the edge');
// real render: an ignited space shows flames
const cap=C.findIndex(x=>x.cap===1),sp=C[cap].nb.find(x=>!C[x].sea&&!C[x].dungeon);
SP.spIgnite(sp,1,3);w.RealmDebug().render&&w.RealmDebug().render();
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
