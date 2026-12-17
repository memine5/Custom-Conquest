// Request GD: Arcane Gate, Magic Missile, Disintegrate and Meteor Shower play the old Stars pictures recoloured to indigo.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.Element.prototype.animate=function(){return {cancel(){},finish(){}}};
const doc=w.document,NS='http://www.w3.org/2000/svg';
const MP=w.RealmArcanaMapFx.picts;
const an=()=>({cancel(){}});
function hue(c){let m=/^#([0-9a-f]{6})$/i.exec(c);let r,g,b;if(m){r=parseInt(m[1].slice(0,2),16);g=parseInt(m[1].slice(2,4),16);b=parseInt(m[1].slice(4,6),16)}else{m=/rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/.exec(c);if(!m)return null;r=+m[1];g=+m[2];b=+m[3]}
 const mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(mx===mn)return null;const l=(mx+mn)/510,s=(mx-mn)/255/(1-Math.abs(2*l-1));if(s<.15||l>.97||l<.04)return null;
 let hh;const d=mx-mn;if(mx===r)hh=((g-b)/d)%6;else if(mx===g)hh=(b-r)/d+2;else hh=(r-g)/d+4;hh*=60;if(hh<0)hh+=360;return hh}
function badColours(g){const bad=[];g.querySelectorAll('*').forEach(e=>['fill','stroke','stop-color'].forEach(p=>{const v=e.getAttribute(p);if(!v)return;const hh=hue(v);if(hh!==null&&(hh<215||hh>255))bad.push(p+'='+v)}));return bad}
function paint(cid,t,fx,si){w.RealmFxTier.setT(t);const g=doc.createElementNS(NS,'g');doc.body.appendChild(g);try{MP[cid](g,100,100,an,fx,si||0)}finally{w.RealmFxTier.setT(0)}return g}
const cells=w.RealmDebug().cells;console.log('map cells',cells&&cells.length);
const CASES={'arcana-arcane-gate':[{at:[1,2],q:{s_w1:1,s_w2:2},x:{}}],
 'arcana-magic-missile':[{at:[1,2],q:{s_wz:1,s_lt:2},x:{}}],
 'arcana-disintegrate':[{at:[1],q:{s_hit:1},x:{h:1}},{at:[1],q:{s_hit:1},x:{h:4}}],
 'arcana-meteor-shower':[{at:[1],q:{s_hit:1},x:{h:2,spl:[2]}},{at:[1],q:{s_hit:1},x:{h:4,spl:[2]}}]};
for(const cid of Object.keys(CASES)){
 for(const fx of CASES[cid])for(const t of [1,2,3]){let g;try{g=paint(cid,t,Object.assign({cid,k:1},fx))}catch(e){ok(false,cid+' t'+t+' paints: '+e.message);continue}
  await sleep(30);
  ok(g.querySelectorAll('*').length>8,cid+' t'+t+' draws '+g.querySelectorAll('*').length+' parts');
  const bad=badColours(g);ok(!bad.length,cid+' t'+t+' has no pink or orange left '+bad.slice(0,3).join(' '));
  g.remove()}
}
// the gate draws a portal on each of its spaces
const g1=paint('arcana-arcane-gate',2,{cid:'arcana-arcane-gate',k:1,at:[1,2],q:{s_w1:1,s_w2:2},x:{}},0),g2=paint('arcana-arcane-gate',2,{cid:'arcana-arcane-gate',k:1,at:[1,2],q:{s_w1:1,s_w2:2},x:{}},1);
ok(g1.querySelectorAll('ellipse').length>=2&&g2.querySelectorAll('ellipse').length>=2,'a portal (ellipses) is drawn on every space');
// parts the old helpers make later are recoloured too
const gb=paint('arcana-disintegrate',3,{cid:'arcana-disintegrate',k:1,at:[1],q:{},x:{h:4}});await sleep(1800);
const bad2=badColours(gb);ok(!bad2.length,'the big shooting star is indigo after its delayed parts appear: '+bad2.slice(0,3).join(' '));
// Truesight: the eye squashes around its own middle (no fly-in from the map corner)
const gt=paint('arcana-truesight',2,{cid:'arcana-truesight',k:1,at:[1],q:{},x:{}});
const eye=[...gt.querySelectorAll('path')].find(p=>p.style.transformBox);
ok(eye&&eye.style.transformBox==='fill-box'&&eye.style.transformOrigin==='50% 50%','Truesight eye opens and closes in place');
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
