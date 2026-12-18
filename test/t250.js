// Request GT: Mobile mode stage 3 (text size, wake lock, portrait)
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
const B=w.document.body,S=w.RealmSettings.st;
let wl=0,rel=0;
w.navigator.wakeLock={request:async()=>{wl++;return {release(){rel++},addEventListener(){}}}};
w.document.getElementById('m-local').click();
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
const M=w.RealmMobile;
ok(S.mobsz==='normal','default: Normal text');
// desktop: no buzz, no wake lock
await new Promise(r=>setTimeout(r,100));ok(wl===0,'no wake lock outside Mobile mode');
// portrait Mobile mode
Object.defineProperty(w,'innerWidth',{value:390,configurable:true});Object.defineProperty(w,'innerHeight',{value:844,configurable:true});
S.mob='on';M.apply();
ok(B.classList.contains('mob')&&B.classList.contains('mobport')&&!B.classList.contains('moblan'),'portrait classes');
ok(!!w.document.getElementById('mobmenu')&&!!w.document.getElementById('mobcards')&&!!w.document.getElementById('mobrec'),'portrait has menu, cards strip and recruit button');
ok(w.document.querySelector('.top').contains(w.document.getElementById('sidehud')),'portrait: gold bar in the header');
await new Promise(r=>setTimeout(r,100));ok(wl===1,'wake lock requested once in a game');
// text size
S.mobsz='large';M.apply();ok(B.classList.contains('mobsz2')&&!B.classList.contains('mobsz1'),'Large text class');
S.mobsz='small';M.apply();ok(B.classList.contains('mobsz0'),'Small text class');
S.mobsz='xlarge';M.apply();ok(B.classList.contains('mobsz3'),'Extra large text class');
S.mobsz='normal';M.apply();ok(B.classList.contains('mobsz1'),'Normal text class');
// leaving the game releases the wake lock
S.mob='off';M.apply();ok(rel>=0,'Mobile off ok');
await new Promise(r=>setTimeout(r,50));ok(rel===1,'wake lock released when Mobile mode is off');
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0);
}catch(e){console.log('ERR',e.stack);process.exit(1)}})();
