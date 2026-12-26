// Shared detector for t_corner.js: flags scale or rotate animations on the map whose turning point is far from the picture
// (such a picture swings in from the corner of the map). window.__F = what it found, window.__cid = the card being played.
module.exports=()=>{window.__F={};window.__cid=window.__cid||'';const see=(el,kfs,how)=>{const E0=new Error(),cid0=window.__cid;setTimeout(()=>{try{if(!(el instanceof SVGElement)||/^svg$/i.test(el.tagName))return;const s=JSON.stringify(kfs).replace(/hue-rotate/g,'hue');if(!/scale|rotate|skew/.test(s))return;
 const c=getComputedStyle(el);let bb;try{bb=el.getBBox()}catch(e){return}
 if(!bb.width&&!bb.height)return;const om=/transformOrigin":"([\-\d.]+)px ([\-\d.]+)px/.exec(s),or=om?[+om[1],+om[2]]:c.transformOrigin.split(' ').map(parseFloat);
 const fb=c.transformBox==='fill-box';const cx=bb.width/2+(fb?0:bb.x),cy=bb.height/2+(fb?0:bb.y),d=Math.hypot(or[0]-cx,or[1]-cy),lim=Math.max(30,1.2*Math.hypot(bb.width,bb.height));
 if(d>lim){ /* self-made turning point inside the transform: translate(x) scale() translate(-x) */ if(/translate\([^)]*\) ?(scale|rotate)\([^)]*\) ?translate\(/.test(s))return;
 const st=(E0.stack||'').split('\n').slice(3,7).map(x=>x.trim().split(' ')[1]).join('<');const k=how+' '+st+' '+el.tagName+(fb?' fb':'')+(how==='css'?'.'+(el.getAttribute('class')||''):'');(window.__F[k]=window.__F[k]||{n:0,c:{},eg:s.slice(0,110),d:Math.round(d)}).n++;window.__F[k].c[cid0]=1}}catch(e){}},0)};
 const A=Element.prototype.animate;Element.prototype.animate=function(kf,o){see(this,kf,'js');return A.apply(this,arguments)};
 document.addEventListener('animationstart',e=>{try{const a=e.target.getAnimations().find(x=>x.animationName===e.animationName);if(a)see(e.target,a.effect.getKeyframes(),'css')}catch(x){}},true)};
module.exports.show=async(p)=>{const F=await p.evaluate(()=>window.__F);for(const k in F)console.log(F[k].n,k,'d='+F[k].d,Object.keys(F[k].c).slice(0,8).join(','),'|',F[k].eg)};
