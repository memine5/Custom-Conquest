// Request JF in a real browser: result bar on the hand, card keys, single targets by key, lobby names, forts, pontoons under roads.
// SHOTS=dir also saves pictures. Loads build/realm-map.html (one player).
const {chromium}=require('playwright'),path=require('path');let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log(c?'ok':'FAIL',m)};
(async()=>{const b=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{});
const start=async(ctx,init)=>{const p=await(await b.newContext(ctx)).newPage();p.on('pageerror',e=>ok(false,'page error '+e.message));await p.addInitScript(()=>{window.__LOBFAST=true});if(init)await p.addInitScript(init);
 await p.goto('file://'+path.resolve(__dirname,'../../build/realm-map.html'));await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('#m-local').click());await p.waitForTimeout(200);return p};
const go=async(p,dk)=>{await p.evaluate(dk=>{const L=RealmDebug().NET.lobby;L.set.bosses=L.set.bigboss=false;L.ms='s';dk.forEach((d,i)=>RealmDeckDefaults.set(i+1,{dk:d}));for(let k=1;k<=8;k++)L.cfg[k].off=k>2;document.querySelectorAll('.rdy').forEach(x=>x.click());document.querySelector('#l-start').click()},dk);await p.waitForTimeout(700);
 await p.evaluate(()=>{const s=document.querySelector('#intro .iskip');s&&s.click()});await p.waitForTimeout(3000)};
const shot=(p,n)=>process.env.SHOTS&&p.screenshot({path:process.env.SHOTS+'/jf_'+n+'.png'});
{const p=await start({viewport:{width:1400,height:900}});
 const n0=await p.evaluate(()=>[...document.querySelectorAll('#l-seats .sc input[type=text]')].slice(0,2).map(x=>x.value));
 await p.evaluate(()=>RealmDeckDefaults.set(1,{dk:'pact'}));await p.waitForTimeout(100);
 const n1=await p.evaluate(()=>document.querySelector('#l-seats .sc input[type=text]').value);ok(n1==='Court of Thorns','lobby: the name field follows the deck ('+n0[0]+' -> '+n1+')');await shot(p,'lobby');
 await go(p,['stone','stone']);
 /* hand */
 await p.evaluate(()=>{const D=RealmDebug(),G=D.G;G.ph=RealmSim().PH.indexOf('Recruit');G.gold[1]=99;G.cards.hand[1]=['stone-stonemasons','stone-master-builder'];D.api.render()});await p.waitForTimeout(300);
 /* card keys show targets: use a card with several spaces */
 const id=await p.evaluate(()=>{const D=RealmDebug(),G=D.G,C=D.cells;let f='';for(const x of RealmCardTargets.all()){const c=RealmCards.get().cards.find(y=>y.id===x);if(!c||c.deck==='arcana'||c.id.startsWith('arcana'))continue;G.ph=Math.max(1,RealmSim().PH.indexOf(c.phase||'Recruit'));RealmCardTargets.st.memo={};const z=RealmCardTargets.spaces(x);if(z.length>3&&z.length<C.length){f=x;break}}G.cards.hand[1]=[f];D.api.render();return f});
 await p.mouse.move(700,200);await p.waitForTimeout(400);await p.keyboard.press('1');await p.waitForTimeout(200);
 ok(await p.evaluate(()=>!!document.getElementById('ctlayer')),'a card lifted with its key shows its targets ('+id+')');await shot(p,'key');
 await p.evaluate(()=>RealmDebug().api.render());ok(await p.evaluate(()=>!!document.getElementById('ctlayer')),'also after the board is drawn again');
 await p.keyboard.press('Escape');await p.waitForTimeout(100);ok(await p.evaluate(()=>!document.getElementById('ctlayer')),'letting go hides them');
 /* result bar rides on the hand */
 await p.evaluate(()=>{const e=document.getElementById('bsum');if(e)e.remove()});
 const gap=()=>p.evaluate(()=>{const s=document.getElementById('bsum'),h=document.getElementById('handbar');return s&&Math.round(h.getBoundingClientRect().top-s.getBoundingClientRect().bottom)});
 const has=await p.evaluate(()=>{try{RealmBottomBars.demo();return true}catch(e){return false}});
 if(has){await p.mouse.move(700,200);await p.waitForTimeout(3500);const a=await gap();const hb=await p.evaluate(()=>{const r=document.getElementById('handbar').getBoundingClientRect();return[r.left+r.width/2,r.bottom-10,r.top]});await p.mouse.move(hb[0],hb[1]);await p.waitForTimeout(900);const c=await gap(),t=await p.evaluate(()=>document.getElementById('handbar').getBoundingClientRect().top);
  ok(t<hb[2]-20,'the hand opened ('+Math.round(hb[2]-t)+' px)');ok(Math.abs(a-c)<=3&&a>=0,'the result bar rides up with it (gap '+a+' -> '+c+')');await shot(p,'bar');}
 else ok(false,'no result bar demo');
 await p.close()}
{ /* phone: a card with Faith to spend asks for it */
 const p=await start({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await go(p,['oath','stone']);
 const r=await p.evaluate(async()=>{const D=RealmDebug(),G=D.G,C=D.cells,PH=RealmSim().PH,cap=C.findIndex(c=>c.cap===1);G.fx=G.fx||{};G.fx.oa=G.fx.oa||[];const o=G.fx.oa[1]||(G.fx.oa[1]={on:1,faith:0,bag:{1:[],2:[],3:[]},c:{},own:{}});o.on=1;o.faith=3;
  const n=C.findIndex((c,i)=>!c.sea&&!c.dungeon&&!c.cap&&C[cap].nb.includes(i));for(let i=0;i<4;i++)G.units.push({id:G.nid++,def:'foot',owner:2,at:n,hp:1,left:0});
  const c=RealmCards.get().cards.find(x=>x.id==='oath-smite');G.ph=PH.indexOf(c.phase||'Conquest');G.cards.hand[1]=['oath-smite'];D.api.render();D.api.openFx(0,'oath-smite','');await new Promise(r=>setTimeout(r,300));const st=RealmAutoPick.st();if(st&&st.pick){const s=[...C.keys()].find(i=>C[i].g.classList.contains('fxok'));RealmBuild.select(s);await new Promise(r=>setTimeout(r,300))}
  return{open:!!RealmAutoPick.st(),step:!!document.querySelector('.faithstep'),mob:document.body.className}});
 ok(/\bmob\b/.test(r.mob)&&r.open&&r.step,'phone: Smite asks how much Faith to spend '+(r.open?'':'(it played at once)'));await shot(p,'phone');await p.close()}
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
