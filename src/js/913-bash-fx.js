/* ===== Bash animations: every unit type has its own attack in the battle arena =====
   Melee units step in and strike (slash, claw, bite, slam); ranged units stay put and send fire, rocks, arrows, bolts
   or breath across; elites get a bigger impact (flash, shockwaves, debris, shake). The effects are drawn on a canvas
   laid over the arena (same coordinates as the arena). The damage lands when the effect arrives: arHit asks bfxPlay for
   the lead time. An elite without its own animation uses its base unit's; a unit with neither keeps the plain lunge.
   Automatic hits (nobody chose the target) from one attacker type onto one target type are merged into one bigger hit
   (bfxMerge); hits a player placed stay separate. Visual only: the rules and the battle data are untouched. */
var bfx = (function () {
  var AX = 62,
    TX = 258,
    Y = 112,
    FLASHA = 0,
    PT0 = 0.55,
    TS = 0.7,
    FN = {},
    HIT = {},
    MELEE = { foot: 1, fighter: 1, rogue: 1, monster: 1, raider: 1, general: 1, infiltrator: 1, chimera: 1, abomination: 1 },
    SCH = { nec: 0, div: 1, evo: 2, abj: 3, enc: 4 };
  function cl(x) {
    return x < 0 ? 0 : x > 1 ? 1 : x;
  }
  function ez(x) {
    x = cl(x);
    return x * x * (3 - 2 * x);
  }
  function rnd(i) {
    var s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function seg(t, a, b) {
    return cl((t - a) / (b - a));
  }
  function shake(t, hit, amp) {
    var u = (t - hit) / 0.4;
    return u > 0 && u < 1 ? [Math.sin(u * 40) * amp * (1 - u), Math.cos(u * 33) * amp * (1 - u)] : [0, 0];
  }
  function reg(id, hit, fn) {
    FN[id] = fn;
    HIT[id] = hit;
  }

function burst(c,t,t0,x,y,col,n,sp,dur,sz){var u=(t-t0)/dur;if(u<0||u>1)return;for(var i=0;i<n;i++){var a=rnd(i)*6.283,s=sp*(.4+rnd(i+50)),r=(sz||3)*(1-u)+.5;c.globalAlpha=1-u;c.fillStyle=Array.isArray(col)?col[i%col.length]:col;c.beginPath();c.arc(x+Math.cos(a)*s*u,y+Math.sin(a)*s*u+u*u*14,r,0,6.283);c.fill()}c.globalAlpha=1}
function ring(c,t,t0,x,y,r,col,dur,w){var u=(t-t0)/dur;if(u<0||u>1)return;c.globalAlpha=1-u;c.strokeStyle=col;c.lineWidth=w||3;c.beginPath();c.ellipse(x,y,r*u+2,(r*u+2)*.45,0,0,6.283);c.stroke();c.globalAlpha=1}
function flash(c,t,t0,x,y,r,col,dur){var u=(t-t0)/dur;if(u<0||u>1)return;var g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,255,255,0)');c.globalAlpha=1-u;c.fillStyle=g;c.beginPath();c.arc(x,y,r*(.5+u*.5),0,6.283);c.fill();c.globalAlpha=1}
function arcPos(u,x0,y0,x1,y1,h){return[x0+(x1-x0)*u,y0+(y1-y0)*u-Math.sin(u*Math.PI)*h]}
function orb(c,x,y,r,col,glow){var g=c.createRadialGradient(x,y,0,x,y,r*2.2);g.addColorStop(0,'#fff');g.addColorStop(.35,col);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r*2.2,0,6.283);c.fill()}
function trail(c,pts,col,w){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();pts.forEach(function(p,i){i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});c.stroke()}
function slash(c,t,t0,x,y,col,ang,len,dur){var u=(t-t0)/dur;if(u<0||u>1)return;var p=Math.min(1,u*2.2),f=1-Math.max(0,(u-.45)/.55);c.globalAlpha=f;c.strokeStyle=col;c.lineWidth=5*f+1;c.lineCap='round';var dx=Math.cos(ang)*len/2,dy=Math.sin(ang)*len/2;c.beginPath();c.moveTo(x-dx,y-dy);c.lineTo(x-dx+dx*2*p,y-dy+dy*2*p);c.stroke();c.globalAlpha=1}
function rock(c,x,y,r,rot){c.save();c.translate(x,y);c.rotate(rot);c.fillStyle='#8a8576';c.strokeStyle='#4d493f';c.lineWidth=1.5;c.beginPath();c.moveTo(-r,-r*.3);c.lineTo(-r*.3,-r);c.lineTo(r*.8,-r*.6);c.lineTo(r,r*.4);c.lineTo(r*.1,r);c.lineTo(-r*.8,r*.6);c.closePath();c.fill();c.stroke();c.restore()}
function bolt(c,x0,y0,x1,y1,col,seed,w){var n=8,pts=[[x0,y0]];for(var i=1;i<n;i++){var u=i/n;pts.push([x0+(x1-x0)*u+(rnd(seed+i)-.5)*22,y0+(y1-y0)*u+(rnd(seed+i+30)-.5)*22])}pts.push([x1,y1]);c.shadowColor=col;c.shadowBlur=12;trail(c,pts,'#fff',w||2.5);c.shadowBlur=0;trail(c,pts,col,(w||2.5)+2);c.globalAlpha=.9;trail(c,pts,'#fff',(w||2.5)*.6);c.globalAlpha=1}
function arrow(c,x,y,ang){c.save();c.translate(x,y);c.rotate(ang);c.strokeStyle='#e8dcc0';c.lineWidth=2;c.beginPath();c.moveTo(-9,0);c.lineTo(6,0);c.stroke();c.fillStyle='#ccc';c.beginPath();c.moveTo(8,0);c.lineTo(3,-3);c.lineTo(3,3);c.fill();c.restore()}
function spark(c,t,t0,x,y,n,col){burst(c,t,t0,x,y,col||'#ffe9a0',n||6,22,.3,2)}
/* actor drawing: icon with offset */
function icon(){}
/* melee lunge offset: step forward and back */
function lunge(t,a,b,dist){var u=seg(t,a,b);return Math.sin(u*Math.PI)*dist*(u<.5?1:1)}

/* elite power layer: bigger flash, shockwaves, debris, afterglow, stronger shake, extra per-unit flourishes */
var ELITE={'lich':{col:'#7dffb0',ty:0},'infiltrator':{col:'#b48aff',ty:0},'juggernaut':{col:'#cfc8b4',ty:8},'chimera':{col:'#c9a24a',ty:0},'raider':{col:'#ffd25a',ty:0},'general':{col:'#ff5a4a',ty:0},'archmage':{col:null,ty:0},'airship':{col:'#ff8a1e',ty:6},'maelstrom':{col:'#6ac0ff',ty:6},'hydra':{col:'#7aff4a',ty:4},'citadel':{col:'#ffe27a',ty:12},'faceless':{col:'#37e08a',ty:0}};
function eliteFx(c,t,u,n){var e=ELITE[u.n];if(!e)return;var col=e.col;if(!col){var pal=e.pal||['#5ae04a','#b07aff','#ff7a2a','#4aa8ff','#2ad8c8'];col=pal[Math.floor(n)%pal.length]}
 var h=u.hit+(u.n=='hydra'?0:0),x=TX,y=Y+e.ty,d=t-h;
 /* charge-up glow on the attacker */
 var cu=seg(t,h-.7,h-.1);if(cu>0&&cu<1&&t<h){c.globalAlpha=.55*cu;var g=c.createRadialGradient(AX,Y,0,AX,Y,60);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(AX,Y,60,0,6.283);c.fill();c.globalAlpha=1}
 if(d>0&&d<1.1){
  FLASHA=Math.max(FLASHA,Math.max(0,1-d/.25)*.5);
  flash(c,t,h,x,y,90,'#fff',.3);flash(c,t,h,x,y,70,col,.55);
  burst(c,t,h,x,y,[col,'#fff',col],26,82,.8,5);
  ring(c,t,h,x,y+10,110,'#fff',.5,5);ring(c,t,h+.08,x,y+12,86,col,.6,5);ring(c,t,h+.18,x,y+14,60,col,.6,3);
  /* light rays */
  var r=seg(t,h,h+.4);if(r>0&&r<1){c.globalAlpha=(1-r)*.7;c.strokeStyle=col;c.lineWidth=3;for(var i=0;i<10;i++){var a=i*.628+.3;c.beginPath();c.moveTo(x+Math.cos(a)*22,y+Math.sin(a)*22);c.lineTo(x+Math.cos(a)*(30+r*70),y+Math.sin(a)*(30+r*70));c.stroke()}c.globalAlpha=1}
  /* afterglow embers */
  var gl=seg(t,h+.2,h+1.1);if(gl>0&&gl<1){c.globalAlpha=(1-gl)*.8;c.fillStyle=col;for(var k=0;k<8;k++){c.beginPath();c.arc(x-30+k*8,y+12-gl*40-rnd(k)*18,2.5,0,6.283);c.fill()}c.globalAlpha=1}}
 /* per-unit extra flourish */
 if(u.n=='raider'){slash(c,t,h+.1,x-4,y-10,'#fff',-.8,90,.35);slash(c,t,h+.2,x+2,y+6,'#ffd25a',.7,90,.35);slash(c,t,h+.3,x,y-2,'#fff',.2,90,.3)}
 if(u.n=='general'){slash(c,t,h+.12,x,y-4,'#fff',-.9,100,.35);if(d>0&&d<.6){c.globalAlpha=1-d/.6;c.fillStyle='#c33';for(var i=0;i<4;i++)c.fillRect(x-60+i*34,Y+24-(d*80)%1,14,10+d*40);c.globalAlpha=1}}
 if(u.n=='archmage'){var rs=seg(t,.3,1.0);if(rs>0&&t<h+.3){c.globalAlpha=Math.min(1,rs)*.8;c.strokeStyle=col;c.lineWidth=2;c.save();c.translate(AX,Y+22);c.scale(1,.35);c.rotate(t*2);c.beginPath();c.arc(0,0,38,0,6.283);c.stroke();c.beginPath();for(var i=0;i<6;i++){var a=i*1.047;c.lineTo(Math.cos(a)*38,Math.sin(a)*38)}c.closePath();c.stroke();c.restore();c.globalAlpha=1}}
 if(u.n=='airship'){for(var b=1;b<3;b++){var uu=seg(t,1.0+b*.18,1.4+b*.18);if(uu>0&&uu<1){var bx=TX-34+b*34;c.fillStyle='#222';c.beginPath();c.arc(bx,56+(Y-56)*uu*uu,6,0,6.283);c.fill()}if(t>1.4+b*.18){flash(c,t,1.4+b*.18,TX-34+b*34,Y,50,'#ffb347',.35);burst(c,t,1.4+b*.18,TX-34+b*34,Y,['#ff7a1a','#ffc23a','#555'],12,40,.6,4)}}}
 if(u.n=='maelstrom'&&d>0&&d<1){c.globalAlpha=(1-d)*.7;c.fillStyle='#8ad0ff';c.beginPath();c.ellipse(TX,Y-10-d*20,18+d*14,50*Math.min(1,d*4),0,0,6.283);c.fill();c.globalAlpha=1;for(var k=0;k<10;k++){var a=d*16+k*.63;c.fillStyle='#e6f6ff';c.beginPath();c.arc(TX+Math.cos(a)*26,Y+10-k*6+Math.sin(a)*6,2.5,0,6.283);c.fill()}}
 if(u.n=='citadel'&&d>0&&d<1){c.globalAlpha=(1-d)*.75;c.fillStyle='#bdb7a6';for(var k=0;k<5;k++){c.beginPath();c.ellipse(TX-40+k*20,Y+14-d*30,14+d*10,10+d*10,0,0,6.283);c.fill()}c.globalAlpha=1;for(var k=0;k<7;k++){var yy=Y+16-Math.sin(Math.min(1,d/.65)*Math.PI)*(30+rnd(k)*34);rock(c,TX-60+k*18,yy,4+rnd(k)*5,d*7)}}
}

reg('foot',1.0,function(c,t){
 for(var i=0;i<3;i++){var o=i*.12,d=lunge(t,.7+o,1.2+o,70);icon(c,'🗡️',AX-18+i*18,Y-14+i*14,26,d,0,false);if(t>1.0+o&&t<1.4+o)spark(c,t,1.0+o,TX-28,Y-14+i*14,4)}});
reg('fighter',1.05,function(c,t){
 icon(c,'🐴',AX,Y,44,lunge(t,.7,1.3,80),0,false);slash(c,t,1.0,TX-6,Y-4,'#fff',.9,70,.4);spark(c,t,1.05,TX-6,Y,6)});
reg('rogue',1.1,function(c,t){
 var s=seg(t,.2,.75);if(s>0&&s<1){c.globalAlpha=1-s;c.fillStyle='#8a8f9c';for(var i=0;i<9;i++){c.beginPath();c.arc(AX+Math.cos(i*.7)*26*s,Y+Math.sin(i*1.9)*14*s,9+s*10,0,6.283);c.fill()}c.globalAlpha=1}
 icon(c,'🥷',AX,Y,44,lunge(t,.6,1.3,90),0,false);
 slash(c,t,.95,TX-6,Y-4,'#e8eefc',.8,58,.3);slash(c,t,1.12,TX-4,Y+2,'#c8a8ff',-.8,58,.3);spark(c,t,1.1,TX-6,Y,7,'#e8eefc')});
reg('infiltrator',1.1,function(c,t){
 var s=seg(t,.15,.6);if(s>0&&s<1){c.globalAlpha=1-s;c.fillStyle='#3a2f52';for(var i=0;i<11;i++){c.beginPath();c.arc(AX+Math.cos(i*.6)*30*s,Y+Math.sin(i*1.7)*16*s,10+s*12,0,6.283);c.fill()}c.globalAlpha=1}
 if(t<.55)icon(c,'🥷',AX,Y,44,0,0,false);else icon(c,'🥷',TX+48,Y,44,-lunge(t,.75,1.35,40),0,false);
 slash(c,t,.95,TX,Y-6,'#e8eefc',.7,66,.3);slash(c,t,1.08,TX+2,Y+4,'#b48aff',-.7,66,.3);slash(c,t,1.2,TX,Y,'#fff',0,78,.3);spark(c,t,1.1,TX,Y,9,'#d9c6ff')});
/* soul drain: green threads pull motes out of the target into the Lich's skull */
reg('lich',1.2,function(c,t){
 icon(c,'💀',AX,Y,46,0,0,false);flash(c,t,.35,AX,Y-6,36,'#7dffb0',.5);ring(c,t,.45,AX,Y+14,40,'#7dffb0',.6,3);
 var u=seg(t,.55,1.2);if(u>0&&u<1){for(var i=0;i<5;i++){var p=[],h=-40+i*20;for(var j=0;j<=10;j++){var s=u*j/10;p.push(arcPos(s,AX+16,Y-8,TX,Y+(i-2)*7,h))}trail(c,p,'rgba(90,255,170,.55)',3);var q=p[p.length-1];orb(c,q[0],q[1],4,'#5affb0')}}
 flash(c,t,1.2,TX,Y,46,'#2aff90',.4);burst(c,t,1.2,TX,Y,['#d8fff0','#5affb0','#1a3a2a'],16,50,.6,4);
 var b=seg(t,1.3,1.9);if(b>0&&b<1){for(var k=0;k<4;k++){var m=arcPos(b,TX,Y,AX,Y-8,26-k*16);c.globalAlpha=1-b*.6;orb(c,m[0],m[1],3.5,'#d8fff0')}c.globalAlpha=1}});
reg('priest',1.15,function(c,t){
 icon(c,'📿',AX,Y,44,0,0,false);flash(c,t,.5,AX,Y-10,34,'#ffe9a8',.45);flash(c,t,.95,TX,Y,40,'#fff6d0',.35);
 burst(c,t,1.05,TX,Y,['#fff6d0','#ffe9a8','#ffffff'],12,44,.55,3)});
reg('wizard',1.25,function(c,t){
 icon(c,'🧙',AX,Y,44,0,0,false);flash(c,t,.6,AX+22,Y-20,30,'#ffd27a',.4);
 var u=seg(t,.8,1.25);if(u>0&&u<1){var p=arcPos(u,AX+22,Y-20,TX,Y,38);var pts=[];for(var i=0;i<6;i++){var q=arcPos(Math.max(0,u-i*.04),AX+22,Y-20,TX,Y,38);pts.push(q)}trail(c,pts,'rgba(255,120,30,.7)',7);orb(c,p[0],p[1],7,'#ff8a1e')}
 burst(c,t,1.25,TX,Y,['#ff7a1a','#ffc23a','#ff4a1a'],16,50,.6,4);flash(c,t,1.25,TX,Y,44,'#ffb347',.35)});
/* Abyssal Ascension forms: tide wave, tentacle lash, both together, and eyes that corrupt */
function tide(c,t,t0,x0,x1,y,dur){var u=seg(t,t0,t0+dur);if(u<=0||u>=1.25)return;var f=Math.min(1,u),fe=u>1?Math.max(0,1-(u-1)/.25):1,xe=x0+(x1-x0)*f,top=[],bot=[];for(var i=0;i<=14;i++){var x=x0+(xe-x0)*i/14,w=Math.sin(x*.09-t*9)*7+(i/14)*14;top.push([x,y-18-w*.6+Math.sin(x*.2)*3]);bot.push([x,y+22+Math.sin(x*.07+t*5)*3])}c.globalAlpha=.8*fe;c.fillStyle='#0b3a3f';c.beginPath();top.forEach(function(p,i){i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});for(var j=bot.length-1;j>=0;j--)c.lineTo(bot[j][0],bot[j][1]);c.closePath();c.fill();c.strokeStyle='#8fe8d4';c.lineWidth=2.5;c.beginPath();top.forEach(function(p,i){i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});c.stroke();c.fillStyle='#d8fff4';for(var k=0;k<6;k++){var q=top[Math.min(14,k*3)];c.beginPath();c.arc(q[0]-4,q[1]-2+Math.sin(t*12+k)*2,2.2,0,6.283);c.fill()}c.globalAlpha=1}
function tent(c,t,t0,t1,bx,by,tx,ty,col,w,sw){var u=seg(t,t0,t0+.4),r=1-seg(t,t1-.3,t1);var p=ez(u)*r;if(p<=0)return;var lash=seg(t,t0+.4,t0+.62),n=14,pts=[];var sx=tx-sw*(1-lash)+sw*lash*.9,ex=tx+sw*(lash-.5)*1.1;var kx=bx+(sx-bx)*.5-26*(1-lash),ky=by-(by-ty)*.9;for(var i=0;i<=n;i++){var s=i/n*p,m=1-s;var x=m*m*bx+2*m*s*kx+s*s*(sx*(1-lash)+ex*lash),y=m*m*by+2*m*s*ky+s*s*(ty-6+lash*10);x+=Math.sin(i*.7+t*7)*3*(1-lash);pts.push([x,y,w*(1-i/n*.8)])}c.lineCap='round';c.strokeStyle=col;for(var j=1;j<pts.length;j++){c.lineWidth=pts[j][2];c.beginPath();c.moveTo(pts[j-1][0],pts[j-1][1]);c.lineTo(pts[j][0],pts[j][1]);c.stroke()}c.fillStyle='rgba(180,255,210,.7)';for(var k=2;k<pts.length-1;k+=3){c.beginPath();c.arc(pts[k][0],pts[k][1]+1,1.6,0,6.283);c.fill()}}
function slime(c,t,t0,x,y,n){var u=seg(t,t0,t0+1);if(u<=0||u>=1)return;c.globalAlpha=1-u;c.fillStyle='#8fe04a';for(var i=0;i<n;i++){var xx=x-22+i*(44/Math.max(1,n-1)),dy=u*u*(26+rnd(i)*20);c.beginPath();c.ellipse(xx,y-6+dy,2.4,3.6+u*4,0,0,6.283);c.fill()}c.globalAlpha=1}
function eye(c,x,y,sc,open,col){if(open<=0)return;c.save();c.translate(x,y);c.scale(sc,sc*open);c.fillStyle='#e8ffe6';c.beginPath();c.moveTo(-12,0);c.quadraticCurveTo(0,-11,12,0);c.quadraticCurveTo(0,11,-12,0);c.fill();c.fillStyle=col;c.beginPath();c.arc(0,0,6,0,6.283);c.fill();c.fillStyle='#021a0e';c.beginPath();c.ellipse(0,0,1.6,5.2,0,0,6.283);c.fill();c.strokeStyle='#021a0e';c.lineWidth=1.4;c.beginPath();c.moveTo(-12,0);c.quadraticCurveTo(0,-11,12,0);c.quadraticCurveTo(0,11,-12,0);c.stroke();c.restore()}
reg('abherald',1.2,function(c,t){
 flash(c,t,.5,AX+20,Y,30,'#5affc8',.4);tide(c,t,.6,AX+20,TX,Y,.6);
 var h=seg(t,1.2,1.7);if(h>0&&h<1){c.globalAlpha=(1-h)*.6;c.fillStyle='#0b3a3f';c.beginPath();c.ellipse(TX,Y+6,30+h*30,16+h*8,0,0,6.283);c.fill();c.globalAlpha=1}
 burst(c,t,1.2,TX,Y,['#8fe8d4','#d8fff4','#2a8a8a'],16,48,.6,4);ring(c,t,1.2,TX,Y+14,56,'#8fe8d4',.6,4)});
reg('abvessel',1.1,function(c,t){
 flash(c,t,.4,TX-10,Y+34,28,'#5affc8',.4);tent(c,t,.5,1.6,TX-14,Y+40,TX,Y,'#1f6a52',9,40);
 slash(c,t,1.05,TX,Y-4,'#baffd8',.4,70,.3);burst(c,t,1.1,TX,Y,['#8fe8d4','#1f6a52','#d8fff4'],12,40,.5,3.5);ring(c,t,1.1,TX,Y+14,44,'#8fe8d4',.5,3)});
reg('abmanif',1.4,function(c,t){
 flash(c,t,.4,AX+20,Y,34,'#5affc8',.4);tide(c,t,.5,AX+20,TX-40,Y,.55);
 tent(c,t,.85,2.0,TX-44,Y+40,TX,Y,'#2e7a3a',11,48);slime(c,t,1.3,TX,Y,6);
 burst(c,t,1.4,TX,Y,['#8fe04a','#2e7a3a','#d8fff4'],20,56,.7,4.5);ring(c,t,1.4,TX,Y+14,64,'#8fe04a',.6,4);flash(c,t,1.4,TX,Y,50,'#b6ff7a',.4)});
reg('faceless',1.5,function(c,t){
 var N=6,col='#37e08a';
 for(var i=0;i<N;i++){var a=i/N*6.283+.4,ex=TX+Math.cos(a)*52,ey=Y+Math.sin(a)*26-4,o=.35+i*.13,op=seg(t,o,o+.18),fade=1-seg(t,1.9,2.3);if(op>0&&fade>0){c.globalAlpha=fade;var ov=op<1?(op<.7?op/.7*1.15:1.15-(op-.7)/.3*.15):1;eye(c,ex,ey,1.15,ov,col);c.globalAlpha=1;if(t>1.2&&t<1.9){var g=seg(t,1.2,1.5);c.globalAlpha=.55*(1-seg(t,1.6,1.9));c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();c.moveTo(ex,ey);c.lineTo(ex+(TX-ex)*g,ey+(Y-ey)*g);c.stroke();c.globalAlpha=1}}}
 var d=seg(t,1.3,1.7);if(d>0){c.globalAlpha=Math.min(.55,d*.55)*(1-seg(t,2.0,2.4));c.fillStyle='#02140c';c.beginPath();c.ellipse(TX,Y+4,34,30,0,0,6.283);c.fill();c.globalAlpha=1}
 flash(c,t,1.5,TX,Y,70,'#8affc0',.5);burst(c,t,1.5,TX,Y,[col,'#d8fff4','#0c5a38'],22,60,.8,4);ring(c,t,1.5,TX,Y+12,80,col,.7,4)});
reg('warship',1.2,function(c,t){
 icon(c,'⛵',AX,Y,44,Math.sin(t*3)*0+(t>.8&&t<1.0?-4:0),Math.sin(t*3)*2,false);burst(c,t,.8,AX+24,Y-4,['#ddd','#bbb','#999'],8,26,.5,4);
 var u=seg(t,.85,1.2);if(u>0&&u<1){var p=arcPos(u,AX+24,Y-4,TX,Y,22);c.fillStyle='#222';c.beginPath();c.arc(p[0],p[1],5,0,6.283);c.fill()}
 ring(c,t,1.2,TX,Y+14,40,'#9fd4f5',.5);burst(c,t,1.2,TX,Y+4,['#fff','#9fd4f5','#ccc'],12,36,.5,3)});
reg('monster',1.0,function(c,t){
 icon(c,'👹',AX,Y,46,lunge(t,.6,1.25,85),0,false);
 var u=seg(t,.95,1.4);if(u>0){c.globalAlpha=1-u;c.strokeStyle='#ff3a2a';c.lineWidth=3;c.lineCap='round';for(var i=0;i<3;i++){var o=(i-1)*10,p=Math.min(1,u*3);c.beginPath();c.moveTo(TX-22+o,Y-26);c.lineTo(TX-22+o+30*p,Y-26+52*p);c.stroke()}c.globalAlpha=1}});
reg('siege',1.35,function(c,t){
 var s=seg(t,.7,.85),r=seg(t,.85,1.2);var rot=-.9*ez(s)*(1-ez(r))+0;icon(c,'💣',AX,Y,44,t>.8&&t<.95?-5:0,0,false);
 var u=seg(t,.85,1.35);if(u>0&&u<1){var p=arcPos(u,AX+14,Y-14,TX,Y+6,95);rock(c,p[0],p[1],7,u*9)}
 if(t>1.35){burst(c,t,1.35,TX,Y+14,['#9a9486','#6a6558','#bdb7a6'],14,44,.55,4);ring(c,t,1.35,TX,Y+20,42,'#cfc8b4',.5)}});
reg('storm',1.0,function(c,t){
 icon(c,'🌪️',AX,Y,46,0,Math.sin(t*5)*2,false);
 if(t>.8&&t<1.3&&Math.floor(t*30)%2==0)bolt(c,AX+16,Y-8,TX,Y,'#7fc4ff',Math.floor(t*30),2.5);
 flash(c,t,1.0,TX,Y,48,'#bfe3ff',.4);burst(c,t,1.0,TX,Y,['#bfe3ff','#fff'],10,34,.4,2)});
reg('dragon',.9,function(c,t){
 icon(c,'🐉',AX,Y-4,56,0,0,false);var u=seg(t,.7,1.5);
 if(u>0&&u<1){var len=190*Math.min(1,u*3)*(1-Math.max(0,(u-.7)/.3)*.5);for(var i=0;i<26;i++){var q=rnd(i+t*0)*1,p=(((t*2.5+i/26)%1)),a=(rnd(i)-.5)*.5*p,x=AX+26+Math.cos(a)*len*p,y=Y-8+Math.sin(a)*len*p+ (p*16);if(x>TX+18)continue;c.globalAlpha=(1-p)*.9;c.fillStyle=['#ff4a1a','#ff8a1e','#ffd23a'][i%3];c.beginPath();c.arc(x,y,3+p*9,0,6.283);c.fill()}c.globalAlpha=1}
 if(t>1.1&&t<1.9){flash(c,t,1.1,TX,Y,50,'#ffb347',.5);burst(c,t,1.1,TX,Y+6,['#ff7a1a','#ffc23a'],14,40,.7,4)}});
reg('castle',1.4,function(c,t){
 icon(c,'🏰',AX,Y-6,60,0,0,false);var u=seg(t,.8,1.4);
 if(u>0&&u<1){var p=arcPos(u,AX+10,Y-34,TX,Y+4,80);rock(c,p[0],p[1],9,u*7)}
 if(t>1.4){var s=shake(t,1.4,0);burst(c,t,1.4,TX,Y+14,['#9a9486','#6a6558','#bdb7a6'],18,50,.6,5);ring(c,t,1.4,TX,Y+20,50,'#cfc8b4',.55,4)}});
reg('juggernaut',1.3,function(c,t){
 icon(c,'💣',AX,Y,54,lunge(t,.7,1.3,90),0,false);
 if(t>1.3){burst(c,t,1.3,TX,Y+14,['#9a9486','#6a6558','#bdb7a6'],18,50,.6,5);ring(c,t,1.3,TX,Y+20,54,'#cfc8b4',.55,4)}});
reg('chimera',1.0,function(c,t){
 var sp=seg(t,.6,1.0);icon(c,'👹',AX,Y,48,lunge(t,.6,1.3,80),0,false);
 slash(c,t,1.0,TX-6,Y-8,'#ffd25a',-.7,80,.4);slash(c,t,1.1,TX-2,Y+4,'#fff',.6,80,.4);burst(c,t,1.05,TX,Y,['#c9a24a','#fff3b0'],12,36,.5,3)});
reg('abomination',1.0,function(c,t){
 var sp=seg(t,.6,1.0);icon(c,'🧟',AX,Y,48,lunge(t,.6,1.3,80),0,false);
 slash(c,t,1.0,TX-6,Y-8,'#7bd36a',-.7,80,.4);slash(c,t,1.1,TX-2,Y+4,'#fff',.6,80,.4);burst(c,t,1.05,TX,Y,['#7bd36a','#d6ffb0'],12,36,.5,3)});
reg('raider',.9,function(c,t){
 var sp=seg(t,.7,1.1);icon(c,'🗡️',AX,Y,44,lunge(t,.7,1.35,80),0,false);
 if(sp>0&&sp<1){c.save();c.translate(AX+lunge(t,.7,1.35,80),Y);c.rotate(sp*12.5);c.strokeStyle='rgba(255,215,90,.7)';c.lineWidth=4;c.beginPath();c.arc(0,0,34,0,2.4);c.stroke();c.restore()}
 slash(c,t,1.1,TX-6,Y-6,'#ffd25a',-.8,76,.4);burst(c,t,1.15,TX,Y,['#ffd25a','#fff3b0'],12,38,.5,3);ring(c,t,1.15,TX,Y+6,36,'#ffd25a',.4)});
reg('general',1.25,function(c,t){
 var up=ez(seg(t,.4,.8));icon(c,'🚩',AX,Y,46,lunge(t,.85,1.4,85),-up*4,false);
 if(t>.4&&t<1.0){c.fillStyle='#ffd25a';c.font='18px serif';c.fillText('⚔️',AX+10,Y-34-up*8)}
 slash(c,t,1.25,TX-6,Y-4,'#fff',.9,90,.4);if(t>1.25&&t<1.7){c.globalAlpha=1-(t-1.25)/.45;c.fillStyle='#c33';c.fillRect(TX-26,Y-48,26,16);c.fillStyle='#fff';c.fillRect(TX-26,Y-50,3,40);c.globalAlpha=1}spark(c,t,1.25,TX-6,Y,8,'#fff')});
reg('archmage',1.3,function(c,t,n){
 var sch=Math.floor(n)%5,cols=['#5ae04a','#b07aff','#ff7a2a','#4aa8ff','#2ad8c8'],col=cols[sch];icon(c,'🧙',AX,Y,46,0,0,false);flash(c,t,.6,AX+22,Y-24,34,col,.5);
 var u=seg(t,.85,1.3);
 if(u>0&&u<1){var p=arcPos(u,AX+22,Y-24,TX,Y,sch==0?-20:sch==1?10:30);
  if(sch==0){for(var i=0;i<5;i++){var q=arcPos(Math.max(0,u-i*.06),AX+22,Y-24,TX,Y,-20);c.globalAlpha=1-i*.18;c.font='14px serif';c.fillText('💀',q[0]-6,q[1]+(i%2?5:-5))}c.globalAlpha=1}
  else if(sch==1){orb(c,p[0],p[1],7,col);for(var i=0;i<4;i++){var a=u*12+i*1.57;c.fillStyle='#fff';c.fillRect(p[0]+Math.cos(a)*14-1.5,p[1]+Math.sin(a)*14-1.5,3,3)}}
  else if(sch==2){orb(c,p[0],p[1],8,col);trail(c,[arcPos(Math.max(0,u-.12),AX+22,Y-24,TX,Y,30),p],'rgba(255,100,20,.7)',7)}
  else if(sch==3){c.strokeStyle=col;c.lineWidth=3;c.globalAlpha=.8;c.beginPath();c.arc(p[0],p[1],10+u*6,0,6.283);c.stroke();c.globalAlpha=1}
  else{for(var q=0;q<10;q++){var a2=u*16+q*.63,r2=3+q*1.6;c.fillStyle=col;c.globalAlpha=1-q/12;c.beginPath();c.arc(p[0]+Math.cos(a2)*r2*.5,p[1]+Math.sin(a2)*r2,3,0,6.283);c.fill()}c.globalAlpha=1}}
 burst(c,t,1.3,TX,Y,[col,'#fff'],16,46,.6,4);ring(c,t,1.3,TX,Y+8,46,col,.55);});
reg('airship',1.4,function(c,t){
 var fx=TX-10-Math.sin(seg(t,0,1.4)*0)*0;icon(c,'⛵',AX,Y,0,0,0,false);
 
 var u=seg(t,1.0,1.4);if(u>0&&u<1){c.fillStyle='#222';c.beginPath();c.arc(TX,56+(Y-56)*u*u,6,0,6.283);c.fill()}
 if(t>1.4){flash(c,t,1.4,TX,Y,56,'#ffb347',.4);burst(c,t,1.4,TX,Y,['#ff7a1a','#ffc23a','#555'],18,50,.7,5);var a=(t-1.4)/.9;if(a<1){c.globalAlpha=.6*(1-a);c.fillStyle='#555';c.beginPath();c.ellipse(TX,Y-10-a*34,12+a*12,18+a*12,0,0,6.283);c.fill();c.globalAlpha=1}}});
reg('maelstrom',1.2,function(c,t){
 icon(c,'🌀',AX,Y,46,0,0,false);var u=seg(t,.7,1.2);
 if(u>0&&u<1){var x=AX+24+(TX-AX-24)*u;for(var i=0;i<12;i++){var a=u*14+i*.52,r=6+i*1.3;c.fillStyle='rgba(120,200,255,'+(1-i/14)+')';c.beginPath();c.arc(x+Math.cos(a)*r*.4,Y+Math.sin(a)*r,3,0,6.283);c.fill()}}
 if(t>1.2){for(var k=0;k<3;k++)ring(c,t,1.2+k*.1,TX,Y+10,34+k*8,'#8ad0ff',.6,3);burst(c,t,1.2,TX,Y,['#8ad0ff','#e6f6ff'],16,40,.6,3)}});
reg('hydra',1.1,function(c,t){
 icon(c,'🐉',AX-6,Y+4,56,0,0,false);
 var H=[{x:AX+62,y:Y-46,col:['#ff2a0a','#ff7a1a','#ffd23a','#fff1a0'],ty:-8},{x:AX+74,y:Y-4,col:['#6ac0ff','#bfe9ff','#fff','#8ad0ff'],ty:0},{x:AX+62,y:Y+38,col:['#5aff2a','#2a9a1a','#c7ff6a','#8aff4a'],ty:8}];
 var pop=ez(seg(t,.35,.6)),pw=seg(t,.75,.85);
 H.forEach(function(h,i){if(pop<=0)return;var bob=Math.sin(t*5+i*2)*2.5+(t>.8&&t<1.9?Math.sin(t*50+i)*1.8:0),hx=AX+18+(h.x-AX-18)*pop,hy=Y-4+(h.y-Y+4)*pop+bob;
  c.strokeStyle='#3f7a35';c.lineWidth=8*pop;c.lineCap='round';c.beginPath();c.moveTo(AX+12,Y-4);c.quadraticCurveTo((AX+hx)/2+4,Y-22+i*10,hx,hy);c.stroke();
  c.save();c.globalAlpha=pop;c.font='28px serif';c.textAlign='center';c.textBaseline='middle';c.translate(hx,hy);c.fillText('🐲',0,0);c.restore();
  var u=seg(t,.75,1.95);
  if(u>0&&u<1){var fx=hx+16,fy=hy+2,reach=Math.min(1,seg(t,.75,1.0));var ex=TX-8,ey=Y+h.ty;
   for(var k=0;k<44;k++){var p=((t*4.5+k/44)%1)*reach,sp=(rnd(k+i*9)-.5),x=fx+(ex-fx)*p+sp*10*p*(1+p),y=fy+(ey-fy)*p+(rnd(k+i*3+60)-.5)*26*p;
    var sz=3+p*(i==1?9:12);c.globalAlpha=(1-p*.7)*Math.min(1,(1-u)*5)*.9;c.fillStyle=h.col[k%4];
    if(i==1){c.save();c.translate(x,y);c.rotate(k*1.3+t*6);c.fillRect(-sz/2,-sz/2,sz,sz);c.restore()}else{c.beginPath();c.arc(x,y,sz,0,6.283);c.fill()}}
   c.globalAlpha=1;c.shadowColor=h.col[1];c.shadowBlur=18;c.strokeStyle=h.col[3];c.globalAlpha=.55*Math.min(1,(1-u)*5);c.lineWidth=6;c.beginPath();c.moveTo(fx,fy);c.lineTo(fx+(ex-fx)*reach,fy+(ey-fy)*reach);c.stroke();c.shadowBlur=0;c.globalAlpha=1;
   flash(c,t,.75,fx,fy,26,h.col[1],.25)}
  if(t>1.0&&t<2.0){flash(c,t,1.0+i*.05,TX,Y+h.ty,52,h.col[1],.55);burst(c,t,1.0+i*.05,TX,Y+h.ty,h.col,14,52,.6,4)}});
 if(t>1.0){ring(c,t,1.0,TX,Y+14,60,'#fff',.45,4);ring(c,t,1.2,TX,Y+16,72,'#ffb347',.55,3)}
 if(t>1.9&&t<2.4){var a=(t-1.9)/.5;c.globalAlpha=1-a;c.fillStyle='#ff4a1a';c.fillRect(TX-26,Y+30,10,2);c.fillStyle='#8ad0ff';c.fillRect(TX-8,Y+30,10,2);c.fillStyle='#7aff4a';c.fillRect(TX+10,Y+30,10,2);c.globalAlpha=1}});
reg('citadel',1.5,function(c,t){
 icon(c,'🏰',AX,Y,64,0,0,false);
 for(var i=0;i<7;i++){var o=i*.06,u=seg(t,.75+o,1.2+o);if(u>0&&u<1){var tx=TX-6+(i%3)*6,ty=Y-20+i*5,p=arcPos(u,AX+14,Y-40+i*4,tx,ty,55),q=arcPos(Math.min(1,u+.04),AX+14,Y-40+i*4,tx,ty,55);arrow(c,p[0],p[1],Math.atan2(q[1]-p[1],q[0]-p[0]))}
  if(t>1.2+o&&t<2.4)arrow(c,TX-6+(i%3)*6,Y-20+i*5,.3+i*.1)}
 if(t>1.2&&t<1.5)spark(c,t,1.2,TX,Y,8,'#fff');
 var u=seg(t,.8,1.5);if(u>0&&u<1){var p=arcPos(u,AX+10,Y-38,TX,Y+4,90);rock(c,p[0],p[1],12,u*6)}
 if(t>1.5){burst(c,t,1.5,TX,Y+14,['#9a9486','#6a6558','#bdb7a6'],22,58,.65,6);ring(c,t,1.5,TX,Y+20,64,'#cfc8b4',.6,5)}});
reg('fort',1.2,function(c,t){
 icon(c,'🧱',AX,Y,50,0,0,false);
 for(var i=0;i<6;i++){var o=i*.08,u=seg(t,.7+o,1.15+o);if(u>0&&u<1){var p=arcPos(u,AX+20,Y-24+i*3,TX-4+(i%3)*4,Y-18+i*6,60);var q=arcPos(Math.min(1,u+.04),AX+20,Y-24+i*3,TX-4+(i%3)*4,Y-18+i*6,60);arrow(c,p[0],p[1],Math.atan2(q[1]-p[1],q[0]-p[0]))}
  if(t>1.15+o&&t<2.3){arrow(c,TX-4+(i%3)*4,Y-18+i*6,.3+i*.1)}}
 spark(c,t,1.2,TX,Y,8,'#fff')});

  /* a dungeon guardian attacks like the unit that matches its highest die (animation only; its token stays the guardian) */
  var GKIND = { 6: "fighter", 8: "siege", 10: "monster", 12: "storm", 20: "dragon" };
  function guardKind(uid) {
    var u = null;
    if (uid && typeof G !== "undefined" && G)
      u = G.units.filter(function (x) {
        return x.id === uid;
      })[0];
    var dc = (u && (u.full || u.dice)) || [6];
    return GKIND[Math.max.apply(null, dc)] || "fighter";
  }
  function animOf(id) {
    if (/^(abherald|abvessel|abmanif|faceless)$/.test(id) && !FN[id]) id = "wizard";
    for (var n = 0; n < 4 && id; n++) {
      if (FN[id]) return id;
      var d = typeof def === "function" ? def(id) : null;
      id = d && d.base;
    }
    return null;
  }
  function canvasOf() {
    if (!ARN) return null;
    if (ARN.bfxC !== undefined) return ARN.bfxC;
    ARN.bfxC = null;
    try {
      var fo = arEl("foreignObject", { x: 0, y: 0, width: ARW, height: ARH, "pointer-events": "none" }, ARN.svg),
        cv = document.createElement("canvas");
      cv.width = ARW * 2;
      cv.height = ARH * 2;
      cv.style.cssText = "width:100%;height:100%;display:block;pointer-events:none";
      fo.appendChild(cv);
      var c = cv.getContext("2d");
      if (c) ARN.bfxC = { c: c, cv: cv, fo: fo, q: [], run: false };
      else fo.parentNode.removeChild(fo);
    } catch (e) {}
    return ARN.bfxC;
  }
  /* the preview drawings are laid out along a 196-wide line from attacker to target; this maps that line onto the real two tokens */
  function matrix(A, B) {
    var dx = B.x - A.x,
      dy = B.y - A.y,
      len = Math.sqrt(dx * dx + dy * dy) || 1,
      a,
      b,
      c,
      d;
    if (Math.abs(dx) >= len * 0.35) {
      var kx = Math.max(0.6, Math.min(3, Math.abs(dx) / 196)),
        ky = Math.max(0.8, Math.min(1.8, 1 + (kx - 1) * 0.4));
      a = (dx < 0 ? -1 : 1) * kx;
      b = dy / 196;
      c = 0;
      d = ky;
    } else {
      var s = Math.max(0.6, Math.min(3, len / 196));
      a = (dx / len) * s;
      b = (dy / len) * s;
      c = -b;
      d = a;
    }
    return [a, b, c, d, A.x - (a * AX + c * Y), A.y - (b * AX + d * Y)];
  }
  function frame(Q) {
    if (!Q.fo.parentNode) return;
    var c = Q.c,
      now = performance.now();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, Q.cv.width, Q.cv.height);
    FLASHA = 0;
    Q.q = Q.q.filter(function (e) {
      var pt = PT0 + ((now - e.t0) / 1000) * e.sp / TS;
      if (pt > e.end) return false;
      var m = e.m;
      c.save();
      c.setTransform(2 * m[0], 2 * m[1], 2 * m[2], 2 * m[3], 2 * m[4], 2 * m[5]);
      try {
        FN[e.id](c, pt, e.sch);
        eliteFx(c, pt, { n: e.id, hit: HIT[e.id] }, e.sch);
      } catch (er) {
        console.log("bfx", e.id, er.message);
      }
      c.restore();
      return true;
    });
    if (FLASHA > 0) {
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = Math.min(0.5, FLASHA);
      c.fillStyle = "#fff";
      c.fillRect(0, 0, Q.cv.width, Q.cv.height);
      c.restore();
    }
    if (Q.q.length) requestAnimationFrame(function () {
      frame(Q);
    });
    else Q.run = false;
  }
  function wobble(g, amp, ms) {
    if (!g || !g.animate) return;
    try {
      g.animate(
        [
          { transform: "translate(0,0)" },
          { transform: "translate(" + amp + "px," + -amp * 0.4 + "px)", offset: 0.2 },
          { transform: "translate(" + -amp + "px," + amp * 0.3 + "px)", offset: 0.45 },
          { transform: "translate(" + amp * 0.5 + "px,0)", offset: 0.7 },
          { transform: "translate(0,0)" },
        ],
        { duration: ms },
      );
    } catch (e) {}
  }
  function play(h, Atk, T, sp) {
    var id = h.ad === "guardian" ? guardKind(h.au) : animOf(h.ad);
    if (!id || !ARN) return null;
    sp = sp || 1;
    var lead = Math.max(60, ((HIT[id] - PT0) * TS * 1000) / sp),
      elite = !!ELITE[id];
    if (Atk.g && Atk.g.animate) {
      try {
        if (MELEE[id]) {
          var dx = (T.x - Atk.x) * 0.78,
            dy = (T.y - Atk.y) * 0.78;
          Atk.g.animate(
            [
              { transform: "translate(0,0)", easing: "cubic-bezier(.3,0,.6,1)" },
              { transform: "translate(" + dx + "px," + dy + "px) scale(1.12)", offset: 0.5 },
              { transform: "translate(0,0)" },
            ],
            { duration: lead * 2 },
          );
        } else
          Atk.g.animate(
            [{ transform: "scale(1)" }, { transform: "scale(1.14)", offset: 0.35 }, { transform: "scale(1)" }],
            { duration: Math.max(200, lead * 0.9) },
          );
      } catch (e) {}
    }
    setTimeout(function () {
      wobble(T.g, elite ? 7 : 2.5, 380 / sp);
    }, lead);
    var Q = canvasOf();
    if (Q) {
      var sch = 0;
      if (id === "boss-eclipse" && typeof gfNight === "function") sch = gfNight() ? 1 : 0;
      if (id === "archmage" && typeof archmages === "function") {
        var am = archmages(h.ao)[0];
        sch = am && SCH[am.el] !== undefined ? SCH[am.el] : 1;
      }
      Q.q.push({ id: id, t0: performance.now(), sp: sp, end: HIT[id] + 1.25, sch: sch, m: matrix({ x: Atk.x, y: Atk.y }, { x: T.x, y: T.y }) });
      if (!Q.run) {
        Q.run = true;
        requestAnimationFrame(function () {
          frame(Q);
        });
      }
    }
    return { lead: lead, dur: lead + (elite ? 650 : 450) / sp, melee: !!MELEE[id] };
  }
  /* automatic hits from one attacker type onto one target type become one hit with all the damage and kills */
  function merge(hs) {
    var out = [];
    (hs || []).forEach(function (h) {
      var m = out[out.length - 1];
      if (m && !m.pk && !h.pk && !m.ic && !h.ic && !m.ph && !h.ph && m.ao === h.ao && m.ad === h.ad && m.to === h.to && m.td === h.td && m.fa === h.fa && m.au === h.au && m.tu === h.tu) {
        m.a = (m.a || 1) + (h.a || 1);
        if (h.k) {
          m.kn = (m.kn || (m.k ? 1 : 0)) + 1;
          m.k = 1;
        }
        return;
      }
      var c = {};
      Object.keys(h).forEach(function (k) {
        c[k] = h[k];
      });
      out.push(c);
    });
    return out;
  }
  return {
    play: play,
    merge: merge,
    animOf: animOf,
    guardKind: guardKind,
    fn: FN,
    hit: HIT,
    kit: { reg: reg, ELITE: ELITE, MELEE: MELEE, burst: burst, ring: ring, flash: flash, slash: slash, orb: orb, trail: trail, bolt: bolt, rock: rock, arcPos: arcPos, seg: seg, ez: ez, rnd: rnd, cl: cl, spark: spark, AX: AX, TX: TX, Y: Y },
  };
})();
function bfxPlay(h, Atk, T, sp) {
  return bfx.play(h, Atk, T, sp);
}
function bfxMerge(hs) {
  return bfx.merge(hs);
}
window.RealmBashFx = bfx;
