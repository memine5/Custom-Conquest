// Request BI: bigger Salt card effects, Priest evolution effects and the Faceless One's awakening.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const F=w.RealmFx,SF=w.RealmSaltFx,A=w.RealmAsc,D=w.RealmDebug,S=()=>w.RealmSim();
let n=0;w.Element.prototype.animate=function(){n++;return {cancel(){},finished:Promise.resolve()}};
const NS='http://www.w3.org/2000/svg';
const ids=['sleet-siren-song','sleet-delirium','sleet-drowned-dominion','sleet-sea-monster','sleet-spreading-madness','sleet-abyssal-ascension'];
for(const id of ids){const g=w.document.createElementNS(NS,'g');w.document.body.appendChild(g);let k=0,err=null;
 try{F.fxCardBurst(g,60,60,(e,kf,o)=>{k++},id,{at:[0,1],cid:id},0)}catch(e){err=e.message}
 ok(!err&&g.childNodes.length>=6&&k>=6,id+' draws '+g.childNodes.length+' elements, '+k+' animations'+(err?' '+err:''))}
// stages
for(const s of [1,2,3]){const g=w.document.createElementNS(NS,'g');w.document.body.appendChild(g);let k=0;SF.fxAscStage(g,50,50,s,(e,kf,o)=>{k++});
 ok(k>=8,'evolution stage '+s+' draws '+g.childNodes.length+' parts');}
{const a=w.document.createElementNS(NS,'g'),b=w.document.createElementNS(NS,'g'),c=w.document.createElementNS(NS,'g');SF.fxAscStage(a,50,50,1,()=>{});SF.fxAscStage(b,50,50,2,()=>{});SF.fxAscStage(c,50,50,3,()=>{});
 ok(a.childNodes.length<b.childNodes.length&&b.childNodes.length<c.childNodes.length,'each stage is bigger than the last ('+a.childNodes.length+','+b.childNodes.length+','+c.childNodes.length+')');}
// the awakening
{const g=w.document.createElementNS(NS,'g');w.document.body.appendChild(g);const d=SF.fxAwaken(g,()=>{});
 const t=[...g.querySelectorAll('text')].find(x=>/THE FACELESS ONE HAS AWOKEN/.test(x.textContent));
 ok(!!t,'the awakening shows the text');
 const pe=g.querySelector('ellipse');ok(t&&pe&&Math.abs(+t.getAttribute('x')-+pe.getAttribute('cx'))<1&&Math.abs(+t.getAttribute('y')-+pe.getAttribute('cy'))<60,'the text sits at the centre of the eye and map');
 ok(g.querySelectorAll('ellipse').length>=1&&g.querySelectorAll('path').length>=3&&d>=4000,'a giant eye is drawn ('+d+' ms)');}
// queue and the render hook
const g=D().G;g.sandbox=true;g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.fx=g.fx||{};g.ph=2;
S().FX['sleet-abyssal-ascension'](1,{});
const u=A.ascUnits(1)[0];
for(let i=0;i<4;i++)A.ascTick(1);ok(g.fx.evq&&g.fx.evq.length===1&&g.fx.evq[0].s===1,'Herald queues stage 1');
for(let i=0;i<5;i++)A.ascTick(1);for(let i=0;i<5;i++)A.ascTick(1);
ok(g.fx.evq.map(e=>e.s).join()==='1,2,3','Vessel and Manifestation queue stages 2 and 3');
for(let i=0;i<5;i++)A.ascTick(1);ok(g.fx.evq.map(e=>e.s).join()==='1,2,3,4','the Faceless One queues stage 4');
// hook: first look plays nothing, a new entry plays once
const ev=g.fx.evq;g.fx.evq=[];F.drawTrapIcons();F.drawTrapIcons();
const n0=n;g.fx.evq=[{id:9990,at:u.at,s:1}];F.drawTrapIcons();const n1=n;F.drawTrapIcons();
ok(n1>n0&&n===n1,'a new evolution entry plays once (not again on the next render)');
g.fx.evq=[{id:9991,at:u.at,s:4}];const n2=n;F.drawTrapIcons();ok(n>n2+5,'the Faceless One effect plays');
ok(errs.length===0,'no errors '+errs.join('|'));
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
