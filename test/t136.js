// Request AP: Firestorm flames + Scorched Earth burnt houses (play effect and lasting marks), teleport animation, Fireball from the capital.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,F=w.RealmFx,G=()=>w.RealmDebug().G;
let n=0;w.Element.prototype.animate=function(){n++;return {cancel(){},finished:Promise.resolve()}};
const NS='http://www.w3.org/2000/svg';
const land=F.fxRegLand(C.findIndex(c=>!c.sea&&!c.dungeon));ok(land.length>=1&&land.every(q=>!C[q].sea&&!C[q].dungeon),'a region has land spaces only: '+land.length);
const reg=C.findIndex(c=>!c.sea&&!c.dungeon&&F.fxRegLand(C.indexOf(c)).length>=3);const rl=F.fxRegLand(reg);
const run=(id,at,si,k)=>{const g=w.document.createElementNS(NS,'g');w.document.body.appendChild(g);let a=0;F.fxCardBurst(g,60,60,(e,kf,o)=>{a++},id,{at:[at],cid:id,k:k||1},si||0);return {g,a}};
const fs=run('spark-firestorm',reg);const fs0=(()=>{const g=w.document.createElementNS(NS,'g');return g})();
ok(fs.g.childNodes.length>rl.length*3,'Firestorm draws flames on every land space of the region ('+fs.g.childNodes.length+' elements for '+rl.length+' spaces)');
const se=run('spark-scorched-earth',reg);ok(se.g.querySelectorAll('rect').length>=rl.length,'Scorched Earth draws a burnt house on every land space ('+se.g.querySelectorAll('rect').length+' windows)');
// lasting marks
const g=G();g.fx=g.fx||{};g.fx.fstorm=[{r:C[reg].reg,o:1,u:g.turn}];g.fx.scorch=[];F.drawTrapIcons();
const mk1=w.document.querySelectorAll('.sp-fstorm').length;ok(mk1>=1,'Firestorm marks stay on the map while active ('+mk1+')');
g.fx.fstorm=[{r:C[reg].reg,o:1,u:g.turn-1}];w.document.querySelectorAll('.sp-fstorm,.sp-scorch').forEach(e=>e.remove());F.drawTrapIcons();ok(w.document.querySelectorAll('.sp-fstorm').length===0,'Firestorm marks are gone when it has ended');
w.document.querySelectorAll('.sp-fstorm,.sp-scorch').forEach(e=>e.remove());g.fx.fstorm=[];g.fx.scorch=[{r:C[reg].reg,o:1,u:g.turn,g:0,pd:{}}];F.drawTrapIcons();ok(w.document.querySelectorAll('.sp-scorch').length>=1,'Scorched Earth burnt houses stay while active');
w.document.querySelectorAll('.sp-fstorm,.sp-scorch').forEach(e=>e.remove());g.fx.scorch=[];F.drawTrapIcons();ok(w.document.querySelectorAll('.sp-scorch').length===0,'and are gone afterwards');
// fireball starts at the capital
const cap=g.units.find(u=>u.def==='castle'&&u.owner===1).at;const target=C.findIndex((c,i)=>!c.sea&&i!==cap);
const els=[];const gg=w.document.createElementNS(NS,'g');w.document.body.appendChild(gg);const frames=[];
F.fxCardBurst(gg,C[target].p[0],C[target].p[1],(e,kf,o)=>{frames.push({kf,o})},'spark-fireball',{at:[target],cid:'spark-fireball',k:1},0);
const ball=frames.find(f=>f.kf[0]&&/translate\(/.test(f.kf[0].transform||'')&&f.kf.length===4);
ok(!!ball&&ball.kf[0].transform.indexOf('translate('+C[cap].p[0]+'px,'+C[cap].p[1]+'px)')===0,'the fireball is launched from the capital');
const blast=frames.filter(f=>f.o.delay>=ball.o.duration&&f!==ball).length;ok(blast>3,'the explosion plays after the flight ('+blast+' parts)');
// teleport
n=0;F.fxTeleport(cap,target,1);ok(n>10,'a teleport plays an animation ('+n+' parts)');
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
