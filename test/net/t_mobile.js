// Request GY/GZ/HA: Mobile mode layout (sideways = the map on the left, the hand column on the right). A phone (touch) upright and sideways, turned both ways, with nothing open, the hand open and
// the side panel open: no two controls overlap, no sideways page scroll, the hand is a third of the screen, upright the map sits
// under the header with the controls under it, and the map fills its box after a turn. Loads build/realm-map.html (npm run build).
const {chromium}=require('playwright');const path=require('path');
const R=path.join(__dirname,'..','..');
let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{
const b=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{});
const ctx=await b.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*cdnjs*/**',r=>r.fulfill({path:path.join(R,'node_modules/d3/dist/d3.min.js')}));
await p.addInitScript(()=>{window.__LOBFAST=true});
await p.goto('file://'+path.join(R,'build/realm-map.html'));await p.waitForTimeout(800);
await p.evaluate(()=>document.querySelector('#m-local').click());await p.waitForTimeout(400);
await p.evaluate(()=>document.querySelectorAll('.rdy').forEach(x=>x.click()));await p.waitForTimeout(200);
await p.evaluate(()=>document.querySelector('#l-start').click());await p.waitForTimeout(1500);
await p.evaluate(()=>{var s=document.querySelector('#intro .iskip');s&&s.click()});await p.waitForTimeout(600);
await p.evaluate(()=>{const D=RealmDebug(),C=D.G.cards;const ids=RealmCards.get().cards.slice(0,5).map(c=>c.id);for(let k=0;k<C.hand.length;k++)C.hand[k]=ids.slice();D.api.render();});
await p.waitForTimeout(2500);
const look=()=>p.evaluate(()=>{
 const vis=e=>{if(!e)return null;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return null;const r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth)return null;return r};
 const R={};['mobmenu','phases','nextph','mobundo','mobcards','mobrec','mobdrw','mobinfo','handbar'].forEach(i=>{const r=vis(document.getElementById(i));if(r)R[i]=r});
 const sd=vis(document.querySelector('.side'));if(sd&&sd.left<innerWidth-4)R.side=sd;
 const ov=[],ks=Object.keys(R);
 for(let a=0;a<ks.length;a++)for(let c=a+1;c<ks.length;c++){const A=R[ks[a]],B=R[ks[c]];if(A.left<B.right-1&&B.left<A.right-1&&A.top<B.bottom-1&&B.top<A.bottom-1)ov.push(ks[a]+'/'+ks[c])}
 // inside the hand: tabs, counter and Close must not overlap each other
 const hx=vis(document.getElementById('mobhx')),tb=vis(document.querySelector('#handbar .pvtabs')),hf=vis(document.querySelector('#handbar .hfull'));
 [[hx,tb,'close/tabs'],[hx,hf,'close/count'],[tb,hf,'tabs/count']].forEach(x=>{const A=x[0],B=x[1];if(A&&B&&A.left<B.right-1&&B.left<A.right-1&&A.top<B.bottom-1&&B.top<A.bottom-1)ov.push(x[2])});
 const cards=[...document.querySelectorAll('#handbar .hcard')].map(vis).filter(Boolean);
 const hb=R.handbar,cardsIn=!hb||cards.every(c=>c.bottom<=hb.bottom+1&&c.top>=hb.top);
 const top=document.querySelector('.top').getBoundingClientRect(),mw=document.querySelector('.mapwrap').getBoundingClientRect(),sv=document.getElementById('map').getBoundingClientRect();
 const ph=document.getElementById('phases'),on=ph.querySelector('.ph.on'),pr=ph.getBoundingClientRect(),or=on&&on.getBoundingClientRect();
 return {R:Object.fromEntries(Object.keys(R).map(k=>[k,1])),cls:document.body.className,vw:innerWidth,vh:innerHeight,sw:document.documentElement.scrollWidth,ov,hand:hb?hb.height:0,cardsIn,
  hdr:top.bottom,map:[mw.top,mw.bottom,mw.width,mw.height],svg:[sv.width,sv.height],nx:R.nextph?R.nextph.top:-1,cd:R.mobcards?R.mobcards.top:-1,
  phOn:!or||(or.left>=pr.left-1&&or.right<=pr.right+1)}});
const click=async s=>{await p.evaluate(s=>{const e=document.querySelector(s);e&&e.click()},s);await p.waitForTimeout(600)};
const check=async(tag,port,what)=>{const r=await look();
 ok(!r.ov.length,tag+': nothing overlaps '+r.ov.join(' '));
 ok(r.sw<=r.vw,tag+': no sideways page scroll');
 ok(r.phOn,tag+': current phase tab in view');
 ok(Math.abs(r.svg[0]-r.map[2])<2&&Math.abs(r.svg[1]-r.map[3])<2,tag+': map fills its box '+r.svg+' / '+r.map.slice(2));
 if(what==='hand'){ok(Math.abs(r.hand-r.vh/3)<2,tag+': hand is a third of the screen ('+Math.round(r.hand)+' of '+r.vh+')');ok(r.cardsIn,tag+': cards fit inside the hand')}
 if(port&&what==='none'){ok(Math.abs(r.map[0]-r.hdr)<3,tag+': map right under the header');ok(r.cd>=r.map[1]&&r.nx>=r.map[1],tag+': controls under the map');ok(r.cd-r.map[1]<80,tag+': controls close to the map ('+Math.round(r.cd-r.map[1])+'px)')}
 return r};
const round=async(tag,port)=>{
 if(await p.evaluate(()=>document.body.classList.contains('mobhandopen')))await click('#mobhx');
 await check(tag,port,'none');
 await click('#mobcards');await check(tag+' hand',port,'hand');await click('#mobhx');
 await click('#mobdrw');await check(tag+' side panel',port,'side');await click('#mobdrw');};
await round('upright',true);
await p.setViewportSize({width:852,height:393});await p.waitForTimeout(1400);
let r,c=await p.evaluate(()=>document.body.className);ok(/moblan/.test(c)&&!/mobport/.test(c),'turned sideways: landscape classes');
// sideways = the map alone (Request GZ): no header or buttons, the map fills the screen and shows the whole map
const mapOnly=async(tag)=>{const r=await look();
 const sh=await p.evaluate(()=>{const v=e=>e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().height>1;
  const hb=document.getElementById('handbar'),h=hb.getBoundingClientRect(),mw=document.querySelector('.mapwrap').getBoundingClientRect(),tb=hb.querySelector('.pvtabs');
  const cards=[...hb.querySelectorAll('.hcard')].map(c=>c.getBoundingClientRect());
  return {top:v(document.querySelector('.top')),side:v(document.querySelector('.side')),hand:document.body.classList.contains('mobhandopen'),dr:document.body.classList.contains('mobdr'),vb:document.getElementById('map').getAttribute('viewBox'),
   col:v(hb),h:[h.left,h.top,h.right,h.bottom],mw:[mw.left,mw.right],tabs:!!tb&&v(tb)&&tb.getBoundingClientRect().top>=h.top-1,
   cardsIn:cards.every(c=>c.left>=h.left-1&&c.right<=h.right+1),scroll:hb.scrollHeight>hb.clientHeight+4,n:cards.length}});
 const other=Object.keys(r.R||{}).filter(k=>k!=='handbar');
 ok(!other.length&&!sh.top&&!sh.side,tag+': no header, buttons or side panel shown '+JSON.stringify(other));
 ok(Math.abs(r.map[3]-r.vh)<2&&Math.abs(sh.mw[0])<2,tag+': map on the left at full height ('+Math.round(r.map[3])+' of '+r.vh+')');
 ok(Math.abs(r.svg[0]-r.map[2])<2&&Math.abs(r.svg[1]-r.map[3])<2,tag+': map fills its box');
 ok(sh.col&&Math.abs(sh.h[2]-r.vw)<2&&Math.abs(sh.h[0]-sh.mw[1])<2&&Math.abs(sh.h[1])<2&&Math.abs(sh.h[3]-r.vh)<2,tag+': hand column on the right fills the rest '+sh.h.map(Math.round)+' map ends '+Math.round(sh.mw[1]));
 ok(sh.h[2]-sh.h[0]>=219,tag+': hand column at least 220px wide');
 ok(sh.tabs,tag+': Hand / Discard / Deck tabs at the top of the column');
 ok(sh.n>0&&sh.cardsIn,tag+': cards inside the column ('+sh.n+')');
 ok(sh.scroll,tag+': column scrolls with more cards than fit');
 ok(!sh.hand&&!sh.dr,tag+': upright hand sheet and side panel closed');
 ok(/^0(\.0)? 0(\.0)? /.test(sh.vb),tag+': whole map in view ('+sh.vb+')');
 ok(r.sw<=r.vw,tag+': no sideways page scroll');return r};
await mapOnly('sideways');
// a card space pick still shows its banner sideways
const bn=await p.evaluate(()=>{document.body.classList.add('mobpick');let b=document.getElementById('fxbanner');let made=0;if(!b){b=document.createElement('div');b.id='fxbanner';document.body.appendChild(b);made=1}const h=b.hidden;b.hidden=false;b.textContent='Pick a space';const r=b.getBoundingClientRect(),cs=getComputedStyle(b);const ok=cs.display!=='none'&&r.height>0&&r.top>=0&&r.top<60;b.hidden=h;if(made)b.remove();document.body.classList.remove('mobpick');return ok});
ok(bn,'sideways: card pick banner still shows at the top');
await p.setViewportSize({width:393,height:852});await p.waitForTimeout(1400);
c=await p.evaluate(()=>document.body.className);ok(/mobport/.test(c)&&/mobunder/.test(c),'turned upright again: portrait classes');
await round('upright again',true);
// side panel open while turning sideways: it closes and only the map shows
await click('#mobdrw');await p.setViewportSize({width:852,height:393});await p.waitForTimeout(1400);
await mapOnly('turned with the side panel open');
// hand open while turning sideways
await p.setViewportSize({width:393,height:852});await p.waitForTimeout(1400);
await click('#mobcards');await p.setViewportSize({width:852,height:393});await p.waitForTimeout(1400);
await mapOnly('turned with the hand open');
await p.setViewportSize({width:393,height:852});await p.waitForTimeout(1400);
await click('#mobcards');await check('upright with the hand open',true,'hand');
// the current phase tab is scrolled into view (Conquest, the last tab)
await p.evaluate(()=>{const D=RealmDebug();D.G.ph=4;D.api.render()});await p.waitForTimeout(300);
r=await look();const hasOn=await p.evaluate(()=>!!document.querySelector('#phases .ph.on'));ok(hasOn&&r.phOn,'Conquest tab scrolled into view');
await p.evaluate(()=>{const D=RealmDebug();D.G.ph=0;D.api.render()});
// a small phone
await click('#mobhx');await p.setViewportSize({width:360,height:640});await p.waitForTimeout(1400);await check('small phone',true,'x');
await p.setViewportSize({width:640,height:330});await p.waitForTimeout(1400);await mapOnly('small phone sideways');
ok(!errs.length,'no page errors '+errs.join(' | '));
await b.close();console.log(bad?'FAILED '+bad:'PASS');process.exit(bad?1:0);
})();
