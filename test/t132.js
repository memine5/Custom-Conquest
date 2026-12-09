// Request AB: one map effect per Spark/Sleet/Smoke card (929-fx-kit.js) and the smoke fill animation.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const F=w.RealmFx;
let n=0;w.Element.prototype.animate=function(){n++;return {cancel(){},finished:Promise.resolve()}};
const ids={spark:['ignite','hurl-torch','wildfire','scorched-earth','wall-of-fire','fireball','firestorm','ember-trap','rising-heat','kindle','blaze-of-glory','volcanic-fumes','smouldering-ruins','backflash','napalm'],
sleet:['abyssal-aid','deep-ones-landing','rime-of-r-lyeh','ice-wall','tsunami','tentacle-snare','frozen-gaze','whispering-blizzard','snowglobe','iceberg','shatter','defrost','gift-of-the-deep','trawl','spreading-madness'],
smoke:['shroud-of-night','shadow-walk','night-wind','vanish','backstab','choking-smoke','shadow-step','smoke-bomb','watching-eyes','jumpscare','assassinate','smoke-trail','creeping-shadow','cloak-of-shadows','shadow-leap','thieves-cut','twin-shadows']};
const NS='http://www.w3.org/2000/svg';
for(const d in ids)for(const i of ids[d]){const id=d+'-'+i;ok(!!F.FXKIT[id],id+' has its own map effect');
 const g=w.document.createElementNS(NS,'g');w.document.body.appendChild(g);const before=n;let err=null,k=0;
 try{F.fxCardBurst(g,60,60,(e,kf,o)=>{k++;e.animate&&e.animate(kf,o)},id,{at:[0,1],cid:id},0);F.fxCardBurst(g,90,60,(e,kf,o)=>{k++},id,{at:[0,1],cid:id},1)}catch(e){err=e.message}
 ok(!err&&g.childNodes.length>1&&k>=3,id+' draws '+g.childNodes.length+' elements, '+k+' animations'+(err?' '+err:''))}
// Blaze of Glory is far bigger than a Fireball
const a=w.document.createElementNS(NS,'g'),b=w.document.createElementNS(NS,'g');
w.document.body.appendChild(a);F.fxMega(a,0,0,()=>{},0);
const early=a.childNodes.length,earlyTags=[...a.childNodes].map(n=>n.tagName).join();
ok(early<=6&&!/BOOM/.test(a.textContent)&&!a.querySelector('text'),'during the build-up only the dim and the star exist (no ring, no debris): '+early+' parts');
ok([...a.querySelectorAll('rect')].length===1,'no debris boxes during the build-up');
await new Promise(r=>setTimeout(r,2150));
F.fxBlast(b,0,0,1.5,()=>{},0);
ok(a.childNodes.length>b.childNodes.length*2,'Blaze of Glory has over twice the parts of a Fireball ('+a.childNodes.length+' vs '+b.childNodes.length+')');
ok(!!a.querySelector('text')&&/BOOM/.test(a.textContent),'Blaze of Glory shows BOOM');
// smoke fill: clip path bound to the cell shape
const D=w.RealmDebug();const cl=D.cells.findIndex(c=>c&&c.g&&c.g.firstChild);
const t=w.document.getElementById('pfx')?1:0;
let dur=0;try{dur=F.fxSmokeFill(cl,null,1500)}catch(e){errs.push('fill '+e.message)}
const layer=w.document.getElementById('pfxt')||w.document.getElementById('pfx');
ok(dur>0&&layer&&layer.querySelector('clipPath path'),'created smoke grows inside a clip path of the space ('+dur+')');
const near=D.cells[cl].p;const before=layer.querySelectorAll('circle').length;
F.fxSmokeFill(cl,[near[0]+80,near[1]],1500);
ok(layer.querySelectorAll('circle').length>before,'spread smoke fill from a neighbouring smoke space draws too');
// render hook: new smoke plays the fill once, not again on re-render
const R=w.RealmSmoke;D.G.fx=D.G.fx||{};D.G.fx.smoke=D.G.fx.smoke||{};
F.drawTrapIcons();const c0=layer.querySelectorAll('clipPath').length;
const sp=D.cells.findIndex((c,i)=>i!==cl&&c&&c.g&&c.g.firstChild);
let o=0;for(;o<4;o++){D.G.fx.smoke={};F.drawTrapIcons();D.G.fx.smoke[sp]={o,ow:o,rv:-9};const q=layer.querySelectorAll('clipPath').length;F.drawTrapIcons();if(layer.querySelectorAll('clipPath').length>q){console.log('owner',o);break}if(o<3)w.eval('0')}
const c1=layer.querySelectorAll('clipPath').length;console.log('c',c0,c1);F.drawTrapIcons();const c2=layer.querySelectorAll('clipPath').length;
ok(c1>c0,'a newly covered space queues one fill ('+c0+'->'+c1+')');ok(c2===c1,'re-render does not replay it');
// Request AC: ignition at play, star then BOOM at the blast, hits delayed, trail
{const ig=w.document.createElementNS(NS,'g');F.FXKIT['spark-blaze-of-glory'](ig,10,10,()=>{},{at:[0]},0);
ok(ig.childNodes.length>5&&!/BOOM/.test(ig.textContent),'playing Blaze of Glory only ignites the Wizard (no explosion)');
const mg=w.document.createElementNS(NS,'g');w.document.body.appendChild(mg);F.fxMega(mg,0,0,()=>{},0);await new Promise(r=>setTimeout(r,2150));
ok(!!mg.querySelector('polygon')&&/BOOM/.test(mg.textContent),'the explosion starts with a star and ends with BOOM');
const dr=mg.querySelector('rect');ok(dr&&+dr.getAttribute('width')>10000,'the dim covers the whole map');
const lay=w.document.createElementNS(NS,'g');w.document.body.appendChild(lay);
let T=0;try{F.bzTrail(0,1);T=1}catch(e){errs.push('trail '+e.message)}ok(T===1,'a flame trail between two spaces draws');
const G=D.G,wz=G.units.find(u=>u.def==='wizard')||null;
const sp=w.RealmSpark;
if(sp&&sp.spBlaze){const u=G.units.find(x=>!x.dead);u.st={Primed:{u:G.turn}};const on=G.oa?G.oa.n:0;sp.spBlaze();
 ok(G.fx.bzq&&G.fx.bzq.length>=1,'the blast is queued for every player to see');
 ok(!G.oa||G.oa.ev.filter(e=>e.n>on).every(e=>e.dl===2300),'hit playback waits 2.3 s for the star');ok(!G.oa||G.oa.ev.filter(e=>e.n>on).every(e=>e.nocam===1),'the Blaze hits do not open the action cam')}}
ok(errs.length===0,'no page errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
