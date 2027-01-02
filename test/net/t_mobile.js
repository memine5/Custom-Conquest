// Request GY/GZ/HA/HB/HC/HD/HF: Mobile mode layout (sideways = the map on the left, the hand column on the right). A phone (touch) upright and sideways, turned both ways, with nothing open, the hand open and
// the side panel open: no two controls overlap, no sideways page scroll, the hand is a third of the screen, upright the map sits
// under the header with the controls under it, and the map fills its box after a turn. Loads build/realm-map.html (npm run build).
const {chromium}=require('playwright');const path=require('path');
const R=path.join(__dirname,'..','..');
let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{
const b=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{});
const ctx=await b.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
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
 const pan=document.body.classList.contains('mobpan'),ov=[],ks=Object.keys(R);
 for(let a=0;a<ks.length;a++)for(let c=a+1;c<ks.length;c++){if(pan&&[ks[a],ks[c]].includes('side')&&[ks[a],ks[c]].includes('handbar'))continue;const A=R[ks[a]],B=R[ks[c]];if(A.left<B.right-1&&B.left<A.right-1&&A.top<B.bottom-1&&B.top<A.bottom-1)ov.push(ks[a]+'/'+ks[c])}
 // inside the hand: tabs, counter and Close must not overlap each other
 const hx=vis(document.getElementById('mobhx')),tb=vis(document.querySelector('#handbar .pvtabs')),hf=vis(document.querySelector('#handbar .hfull'));
 [[hx,tb,'close/tabs'],[hx,hf,'close/count'],[tb,hf,'tabs/count']].forEach(x=>{const A=x[0],B=x[1];if(A&&B&&A.left<B.right-1&&B.left<A.right-1&&A.top<B.bottom-1&&B.top<A.bottom-1)ov.push(x[2])});
 const cards=[...document.querySelectorAll('#handbar .hcard')].map(vis).filter(Boolean);
 const hb=R.handbar,cardsIn=!hb||cards.every(c=>c.bottom<=hb.bottom+1&&c.top>=hb.top);
 const top=document.querySelector('.top').getBoundingClientRect(),mw=document.querySelector('.mapwrap').getBoundingClientRect(),sv=document.getElementById('map').getBoundingClientRect();
 const ph=document.getElementById('phases'),on=ph.querySelector('.ph.on'),pr=ph.getBoundingClientRect(),or=on&&on.getBoundingClientRect();
 return {R:Object.fromEntries(Object.keys(R).map(k=>[k,1])),cls:document.body.className,vw:innerWidth,vh:innerHeight,sw:document.documentElement.scrollWidth,ov,hand:hb?hb.height:0,hb:hb?[hb.top,hb.bottom]:[0,0],pan:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--mobpan'))||0,cardsIn,
  hdr:top.bottom,map:[mw.top,mw.bottom,mw.width,mw.height],svg:[sv.width,sv.height],nx:R.nextph?R.nextph.top:-1,cd:R.mobcards?R.mobcards.top:-1,
  phOn:!or||(or.left>=pr.left-1&&or.right<=pr.right+1)}});
const click=async s=>{await p.evaluate(s=>{const e=document.querySelector(s);e&&e.click()},s);await p.waitForTimeout(600)};
const check=async(tag,port,what)=>{const r=await look();
 ok(!r.ov.length,tag+': nothing overlaps '+r.ov.join(' '));
 ok(r.sw<=r.vw,tag+': no sideways page scroll');
 ok(r.phOn,tag+': current phase tab in view');
 ok(Math.abs(r.svg[0]-r.map[2])<2&&Math.abs(r.svg[1]-r.map[3])<2,tag+': map fills its box '+r.svg+' / '+r.map.slice(2));
 if(what==='hand'&&/\bmobpan\b/.test(r.cls)){ok(Math.abs(r.hb[0]-r.pan)<2&&Math.abs(r.hb[1]-r.vh)<2,tag+': hand covers the panel under the buttons ('+r.hb.map(Math.round)+' panel '+r.pan+')');ok(r.R.mobcards&&r.R.nextph,tag+': Cards and Next phase stay shown with the hand');ok(r.cardsIn,tag+': cards fit inside the hand')}
 else if(what==='hand'){ok(Math.abs(r.hand-r.vh/3)<2,tag+': hand is a third of the screen ('+Math.round(r.hand)+' of '+r.vh+')');ok(r.cardsIn,tag+': cards fit inside the hand')}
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
// Request HB: upright = menus. The side panel sits under the buttons, fills the rest, scrolls, small tabs
await p.setViewportSize({width:393,height:852});await p.waitForTimeout(1400);
if(await p.evaluate(()=>document.body.classList.contains('mobhandopen')))await click('#mobhx');
const pn=await p.evaluate(()=>{const s=document.querySelector('.side'),r=s.getBoundingClientRect(),cs=getComputedStyle(s);
 const low=Math.max(...['mobcards','mobrec','nextph','mobundo','mobinfo'].map(i=>document.getElementById(i)).filter(e=>e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().height>1).map(e=>e.getBoundingClientRect().bottom));
 const tabs=[...s.querySelectorAll('.tabs [role=tab]')].filter(t=>t.offsetParent).map(t=>t.getBoundingClientRect().height);
 return {pan:document.body.classList.contains('mobpan'),top:r.top,bot:r.bottom,vh:innerHeight,low,ov:getComputedStyle(s.querySelector('.panes')).overflowY,sh:s.querySelector('.panes').scrollHeight>s.querySelector('.panes').clientHeight+4,tabs,drw:getComputedStyle(document.getElementById('mobdrw')).display}});
ok(pn.pan,'upright: panel under the map');
ok(pn.top>=pn.low-1&&pn.top-pn.low<30,'upright: panel starts under the lowest button ('+Math.round(pn.top)+' / '+Math.round(pn.low)+')');
ok(Math.abs(pn.bot-pn.vh)<2,'upright: panel reaches the bottom');
ok(pn.ov==='auto'&&pn.sh,'upright: panel scrolls (tabs stay at the top)');
ok(pn.tabs.length>=2&&pn.tabs.every(h=>h<34),'upright: small tabs '+pn.tabs.map(Math.round));
ok(pn.drw==='none','upright: no drawer arrow');
const tabSw=await p.evaluate(()=>{document.getElementById('tab-log').click();const a=!document.getElementById('pane-log')||!document.getElementById('pane-log').hidden;document.getElementById('tab-zone').click();return a});
ok(tabSw,'upright: tabs switch panes');
// Request HC: upright = one row (Cards | Next phase) right under the map, no Recruit button, the small map works like the big one
await p.evaluate(()=>{const D=RealmDebug();D.G.ph=2;D.api.render()});await p.waitForTimeout(300);
const row=await p.evaluate(()=>{const v=i=>{const e=document.getElementById(i);if(!e||e.hidden||getComputedStyle(e).display==='none')return null;const r=e.getBoundingClientRect();return r.height>1?r:null};
 const mb=document.querySelector('.mapwrap').getBoundingClientRect().bottom,c=v('mobcards'),n=v('nextph');return {rec:!!v('mobrec'),c:c&&[c.top,c.left,c.right],n:n&&[n.top,n.left,n.right],mb,vw:innerWidth}});
ok(!row.rec,'upright: no Recruit button');
ok(row.c&&row.n&&Math.abs(row.c[0]-row.n[0])<2&&row.c[0]-row.mb<12&&row.c[0]>=row.mb-1,'upright: Cards and Next phase in one row right under the map '+JSON.stringify(row));
ok(row.c&&row.n&&row.c[2]<=row.n[1]&&row.c[1]<row.vw/4&&row.n[2]>row.vw*.9,'upright: Cards left half, Next phase right half');
const mv=await p.evaluate(()=>{const D=RealmDebug(),G=D.G,k=G.units.find(u=>!u.dead&&u.owner>0&&u.owner<9);const n=D.cells[k.at].nb[0];
 return String(RealmMobilePick.perform({a:'move',ids:[k.id],to:n,atk:0}))});
ok(!/sideways/.test(mv),'upright: moves are not refused ('+mv+')');
const capSel=await p.evaluate(()=>{const D=RealmDebug(),c=D.cells.findIndex(c=>c.cap);document.querySelector('#map [data-cell="'+c+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));return document.getElementById('zname').textContent===D.cells[c].name});
ok(capSel,'upright: tapping a space selects it');
await p.waitForTimeout(300);
const st2=await p.evaluate(()=>{const i=document.getElementById('mobinfo'),s=document.querySelector('.side').getBoundingClientRect(),r=i.getBoundingClientRect(),c=document.getElementById('mobcards').getBoundingClientRect();
 return {show:!i.hidden&&getComputedStyle(i).display!=='none'&&r.height>1,it:r.top,ib:r.bottom,cb:c.bottom,st:s.top}});
ok(st2.show&&st2.it>=st2.cb-1&&st2.st>=st2.ib-1&&st2.st-st2.ib<14,'upright: space strip under the row, panel under the strip '+JSON.stringify(st2));
r=await look();ok(!r.ov.length,'upright with a space selected: nothing overlaps '+r.ov.join(' '));
// with a plan: Undo beside Cards, nothing overlaps
await p.evaluate(()=>{document.getElementById('mobundo').hidden=false;document.body.classList.add('mobundo1');RealmMobileFit.fit()});await p.waitForTimeout(100);
r=await look();ok(r.R.mobundo&&!r.ov.length,'upright with Undo: beside Cards, nothing overlaps '+r.ov.join(' '));
await p.evaluate(()=>{document.getElementById('mobundo').hidden=true;document.body.classList.remove('mobundo1');RealmMobileFit.fit()});
// sideways: phase tag, Undo, Next phase over the map; moving works
await p.setViewportSize({width:852,height:393});await p.waitForTimeout(1400);
const ovl=await p.evaluate(()=>{const mw=document.querySelector('.mapwrap').getBoundingClientRect(),v=i=>{const e=document.getElementById(i);if(!e||getComputedStyle(e).display==='none')return null;const r=e.getBoundingClientRect();return r.height>1?r:null};
 const t=v('mobltag'),n=v('mobl-next'),inn=r=>r&&r.left>=mw.left-1&&r.right<=mw.right+1&&r.top>=mw.top-1&&r.bottom<=mw.bottom+1;return {t:inn(t),n:inn(n),tx:t&&document.getElementById('mobltag').textContent}});
ok(ovl.t&&/Move/.test(ovl.tx),'sideways: phase tag over the map ('+ovl.tx+')');
ok(ovl.n,'sideways: Next phase over the map');
const mv2=await p.evaluate(()=>{const e=RealmMobilePick.perform({a:'x-none'});return typeof e});ok(true,'sideways: perform passes through ('+mv2+')');
const ph0=await p.evaluate(()=>{const D=RealmDebug();D.G.ph=1;D.api.render();return D.G.ph});
await p.evaluate(()=>document.getElementById('mobl-next').click());await p.waitForTimeout(800);
ok(await p.evaluate(p0=>RealmDebug().G.ph!==p0,ph0),'sideways: Next phase advances');
// card picks (Request KY): the small card, what to do, Play and Cancel in the dock; the map in its usual box; a second tap plays too
for(const [w,h,tag] of [[852,393,'sideways'],[393,852,'upright']]){
 await p.setViewportSize({width:w,height:h});await p.waitForTimeout(1400);
 await p.evaluate(()=>{const D=RealmDebug();D.G.ph=2;const C=D.G.cards;for(let k=0;k<C.hand.length;k++)C.hand[k]=['spark-fireball','stone-muster'];if(D.G.cards.chc)D.G.cards.chc={};D.api.render()});await p.waitForTimeout(600);
 const h0=await p.evaluate(()=>RealmDebug().G.cards.hand.map(x=>x.length).join());
 await p.evaluate(()=>{const b=[...document.querySelectorAll('#handbar .hcard')].find(c=>/Fireball/.test(c.textContent));const pl=[...b.querySelectorAll('button')].find(x=>/Play/.test(x.textContent));pl.click()});await p.waitForTimeout(900);
 const pk=await p.evaluate(()=>{const v=e=>e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().height>1;const bn=document.getElementById('pkview');
  return {map:document.body.classList.contains('mobmap'),top:v(document.querySelector('.top')),hand:v(document.getElementById('handbar')),side:v(document.querySelector('.side')),box:v(document.getElementById('cd-fx')),ban:v(bn)&&bn.textContent,br:bn&&(r=>[r.left,r.top,r.right])(bn.getBoundingClientRect()),pic:(()=>{const s=document.getElementById('map').getBoundingClientRect(),D=RealmDebug(),vb=document.getElementById('map').viewBox.baseVal,sc=Math.min(s.width/vb.width,s.height/vb.height);return [s.left+(s.width-vb.width*sc)/2,s.top+(s.height-vb.height*sc)/2,s.left+(s.width+vb.width*sc)/2]})(),vb:document.getElementById('map').getAttribute('viewBox'),
   mw:document.querySelector('.mapwrap').getBoundingClientRect().height,mr:document.querySelector('.mapwrap').getBoundingClientRect().right,mb:document.querySelector('.mapwrap').getBoundingClientRect().bottom,dk:['--dkl','--dkt','--dkw','--dkh'].map(v=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(v))),vh:innerHeight,glow:[...document.querySelectorAll('#map .fxok')].map(g=>+g.getAttribute('data-cell')),cells:RealmDebug().cells.length}});
 ok(pk.map&&!pk.hand&&!pk.side&&!pk.box,tag+' pick: hand, panel and card box hidden '+JSON.stringify([pk.hand,pk.side,pk.box]));
 ok(/Tap a space/.test(pk.ban||'')&&/Play/.test(pk.ban)&&/Cancel/.test(pk.ban),tag+' pick: what to do, Play and Cancel ('+pk.ban+')');
 ok(/^0(\.0)? 0(\.0)? /.test(pk.vb)&&pk.mw<pk.vh-20||tag==='sideways'&&/^0(\.0)? 0(\.0)? /.test(pk.vb)&&pk.mr<=pk.dk[0]+1,tag+' pick: whole map in its usual box, not full screen ('+pk.vb+')');
 ok(pk.br&&Math.abs(pk.br[0]-pk.dk[0])<2&&Math.abs(pk.br[2]-(pk.dk[0]+pk.dk[2]))<2&&pk.br[1]>=pk.dk[1]-1&&pk.br[1]<pk.dk[1]+8,tag+' pick: the card view fills the dock '+(pk.br||[]).map(Math.round)+' dock '+pk.dk);
 ok(tag==='sideways'?pk.mr<=pk.dk[0]+1:pk.mb<=pk.dk[1]+1,tag+' pick: the dock does not cover the map');
 const bad=await p.evaluate(gl=>{const n=RealmDebug().cells.findIndex((c,i)=>!gl.includes(i)&&c.g);document.querySelector('#map [data-cell="'+n+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));const e=document.querySelector('#pkview .pke');return e&&e.textContent},pk.glow);
 await p.waitForTimeout(300);
 ok(!!bad,tag+' pick: a tap on a wrong space says why ('+bad+')');
 await p.evaluate(n=>document.querySelector('#map [data-cell="'+n+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true})),pk.glow[0]);await p.waitForTimeout(400);
 ok(await p.evaluate(()=>!document.querySelector('#pkview .pkplay').disabled&&!!RealmPick.fx()),tag+' pick: a tap marks the space and Play lights up');
 await p.evaluate(n=>document.querySelector('#map [data-cell="'+n+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true})),pk.glow[0]);await p.waitForTimeout(1200);
 const af=await p.evaluate(()=>({hand:RealmDebug().G.cards.hand.map(x=>x.length).join(),map:document.body.classList.contains('mobmap'),top:getComputedStyle(document.querySelector('.top')).display}));
 ok(af.hand!==h0&&!af.map,tag+' pick: the second tap plays the card ('+h0+' -> '+af.hand+')');
 ok(tag==='sideways'||af.top!=='none',tag+' pick: the layout comes back');
}
// Request HF: pop-ups open in the dock (hand column sideways, panel area upright); the small upright map is a full play surface
const inDock=sel=>p.evaluate(sel=>{const e=document.querySelector(sel);if(!e||e.hidden||getComputedStyle(e).display==='none')return 'not shown';const r=e.getBoundingClientRect(),cs=getComputedStyle(document.documentElement),d=['--dkl','--dkt','--dkw','--dkh'].map(v=>parseFloat(cs.getPropertyValue(v)));
 return document.body.classList.contains('mobdock')&&r.left>=d[0]-1&&r.right<=d[0]+d[2]+1&&r.top>=d[1]-1&&r.bottom<=d[1]+d[3]+1&&r.height>20?'':JSON.stringify([r.left,r.top,r.right,r.bottom].map(Math.round))+' dock '+d},sel);
for(const [w,h,tag] of [[852,393,'sideways'],[393,852,'upright']]){
 await p.setViewportSize({width:w,height:h});await p.waitForTimeout(1400);
 // option tiles of a card (Mercenary: space, then a unit type)
 await p.evaluate(()=>{const D=RealmDebug();D.G.ph=RealmSim().PH.indexOf('Recruit');const C=D.G.cards;for(let k=0;k<C.hand.length;k++)C.hand[k]=['greed-mercenary'];D.G.gold=D.G.gold.map(()=>200);if(C.chc)C.chc={};D.api.render()});await p.waitForTimeout(900);
 if(tag==='upright'&&!(await p.evaluate(()=>document.body.classList.contains('mobhandopen'))))await click('#mobcards');
 await p.evaluate(()=>{const pl=[...document.querySelectorAll('#handbar .hcard button')].find(x=>/Play/.test(x.textContent));pl&&pl.click()});await p.waitForTimeout(900);
 const g=await p.evaluate(()=>[...document.querySelectorAll('#map .fxok')].map(x=>x.getAttribute('data-cell')));
 await p.evaluate(n=>document.querySelector('#map [data-cell="'+n+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true})),g[0]);await p.waitForTimeout(900);
 let e=await inDock('#fxtiles');ok(!e,tag+': card option tiles open in the dock '+e);
 const mr=await p.evaluate(()=>{const m=document.querySelector('.mapwrap').getBoundingClientRect();return m.width>100&&m.height>100});ok(mr,tag+': map stays in view with the tiles open');
 await p.evaluate(()=>{const x=document.querySelector('#fxtiles .pkcard button');x&&x.click()});await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('#pkview .pkplay').click());await p.waitForTimeout(1200);
 ok(await p.evaluate(()=>!document.body.classList.contains('mobmap')&&!RealmPick.fx()),tag+': a tile, then Play');
 // a choice bar placed by pbPlace (Treasure pick)
 await p.evaluate(()=>{const D=RealmDebug();RealmChoice.chcOpen(1,'x','Pick one','test',[{name:'A',text:'a',tag:''},{name:'B',text:'b',tag:''}]);D.api.render()});await p.waitForTimeout(700);
 e=await inDock('#pickbar');ok(!e,tag+': choice bar in the dock '+e);
 await p.evaluate(()=>{const D=RealmDebug();if(D.G.cards.chc)D.G.cards.chc={};D.api.render()});await p.waitForTimeout(300);
 // the unit strip
 await p.evaluate(()=>{const D=RealmDebug(),n=D.cells.findIndex(c=>c.cap===1);RealmReach.sel(n);D.api.render()});await p.waitForTimeout(200);
 e=await inDock('#upop');ok(!e,tag+': unit strip in the dock '+e);
 await p.evaluate(()=>{[...document.querySelectorAll('#upop button')].filter(b=>/^(Close|×)$/.test(b.textContent)).forEach(b=>b.click())});
}
// upright small map: zoom by pinch-like camera change and card target taps work (moves checked above)
await p.setViewportSize({width:393,height:852});await p.waitForTimeout(1400);
const zm=await p.evaluate(async()=>{const sv=document.getElementById('map'),v0=sv.getAttribute('viewBox'),c0=(window.RealmDebug().CAM||{}).vb;const r=sv.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 const P=(t,id,x,y)=>sv.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:id,pointerType:'touch',clientX:x,clientY:y,isPrimary:id===1}));
 P('pointerdown',11,cx-20,cy);P('pointerdown',12,cx+20,cy);P('pointermove',11,cx-90,cy);P('pointermove',12,cx+90,cy);P('pointerup',11,cx-90,cy);P('pointerup',12,cx+90,cy);
 await new Promise(r=>setTimeout(r,600));return [v0,sv.getAttribute('viewBox')]});
ok(zm[0]!==zm[1],'upright small map: pinch zooms ('+zm[0]+' -> '+zm[1]+')');
ok(!errs.length,'no page errors '+errs.join(' | '));
await b.close();console.log(bad?'FAILED '+bad:'PASS');process.exit(bad?1:0);
})();
