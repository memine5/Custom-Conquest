// The published (shrunk) copy of the game: every painted frame and every piece of the deck look is really on the screen. Looks at dist/, not at build/.
const{chromium}=require('playwright'),path=require('path');
(async()=>{let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};
const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM,args:['--no-sandbox']});
for(const f of ['realm-map.min.html','index.html'])for(const [w,h] of [[1400,900],[390,844]]){const n=f+' '+w+': ',p=await b.newPage({viewport:{width:w,height:h}}),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__LOBFAST=true;window.__NOKO=true});await p.goto('file://'+path.join(__dirname,'../../dist',f));
// boxes of this kind that can be seen, and those whose frame the browser really draws
const fr=async(s,t,min)=>{await p.waitForTimeout(t||900);const r=await p.evaluate(s=>{const E=[...document.querySelectorAll(s)].filter(e=>e.offsetWidth&&/dlp-(pop|panel|seat|tile|arena)/.test(e.className));return[E.length,E.filter(e=>/^url/.test(getComputedStyle(e).borderImageSource)||getComputedStyle(e).backgroundColor!=='rgba(0, 0, 0, 0)').length,E.filter(e=>/^url/.test(getComputedStyle(e).borderImageSource)).length]},s);ok(r[0]>=(min||1)&&r[2]===r[0],n+s+' '+r[2]+' of '+r[0]+' frames')};
await fr('#menu .mp',1500);await p.evaluate(()=>document.getElementById('m-settings').click());await fr('#setov .hpnl');await p.evaluate(()=>document.querySelector('#setov .hphd button').click());
await p.evaluate(()=>document.getElementById('m-codex').click());await fr('#helpov .hpnl');await p.evaluate(()=>document.querySelector('#helpov .hphd button').click());
await p.evaluate(()=>document.getElementById('m-local').click());await fr('#lobby .mprev,#lobby .gset',1500,2);
await p.evaluate(()=>{for(let k=3;k<=8;k++){const x=document.querySelectorAll('#lobby .sc')[k-1];const c=x&&[...x.querySelectorAll('input[type=checkbox]')].find(i=>/Remove/.test(i.parentNode.textContent));if(c&&!c.checked)c.click()}document.querySelectorAll('#lobby .rdy').forEach(x=>{if(!x.disabled&&!x.hidden)x.click()});document.getElementById('l-start').click()});
await p.waitForTimeout(1500);await p.evaluate(()=>{const k=document.querySelector('#intro .iskip');k&&k.click()});await p.waitForTimeout(1200);
const g=await p.evaluate(()=>{const E=[...document.querySelectorAll('.dskb')].filter(e=>e.offsetWidth&&!e.closest('details:not([open])'));return[E.length,E.filter(e=>e.querySelector('.dskcv')||/url/.test(getComputedStyle(e).backgroundImage)).length,document.querySelectorAll('#handbar .hcard').length]});ok(g[0]>5&&g[1]===g[0],n+'game screen: '+g[1]+' of '+g[0]+' pieces');
ok(!errs.length,n+'no page errors '+errs.slice(0,2));await p.close()}
await b.close();console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e);process.exit(1)})
