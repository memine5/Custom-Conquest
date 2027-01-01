// Request GR: Mobile mode, stage 1
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
let coarse=false;
w.matchMedia=(q)=>({matches:/pointer:coarse/.test(q)?coarse:false,addListener(){},addEventListener(){}});
const M=w.RealmMobile,S=w.RealmSettings.st,B=w.document.body;
ok(S.mob==='auto','default is Auto');
ok(M.on()===false&&!B.classList.contains('mob'),'desktop (mouse) = not mobile');
coarse=true;w.matchMedia=w.matchMedia.bind(w);Object.defineProperty(w,'innerWidth',{value:844,configurable:true});Object.defineProperty(w,'innerHeight',{value:390,configurable:true});w.dispatchEvent(new w.Event('resize'));
M.apply();ok(M.on()&&B.classList.contains('mob')&&B.classList.contains('moblan'),'Auto turns on for a small touch screen (landscape)');
Object.defineProperty(w,'innerWidth',{value:390,configurable:true});Object.defineProperty(w,'innerHeight',{value:844,configurable:true});w.dispatchEvent(new w.Event('resize'));
M.apply();ok(B.classList.contains('mob')&&!B.classList.contains('moblan')&&B.classList.contains('mobport'),'portrait: mob + mobport');
Object.defineProperty(w,'innerWidth',{value:1400,configurable:true});Object.defineProperty(w,'innerHeight',{value:900,configurable:true});w.dispatchEvent(new w.Event('resize'));
M.apply();ok(!B.classList.contains('mob'),'Auto stays off on a big screen');
S.mob='on';M.apply();ok(B.classList.contains('mob'),'On forces it');
S.mob='off';coarse=true;w.matchMedia=w.matchMedia.bind(w);Object.defineProperty(w,'innerWidth',{value:844,configurable:true});Object.defineProperty(w,'innerHeight',{value:390,configurable:true});w.dispatchEvent(new w.Event('resize'));M.apply();ok(!B.classList.contains('mob'),'Off forces it off');
S.mob='on';M.apply();
ok(!!w.document.getElementById('mobmenu')&&!!w.document.getElementById('mobdrw')&&!!w.document.getElementById('mobinfo'),'menu, drawer button and info strip exist');
// start a game
w.document.getElementById('m-local').click();
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
M.apply();
ok(w.document.querySelector('.top').contains(w.document.getElementById('sidehud')),'gold bar sits in the header');
M.drawer();ok(B.classList.contains('mobdr'),'drawer opens');M.drawer();ok(!B.classList.contains('mobdr'),'drawer closes');
// info strip follows the selected space
w.document.getElementById('zname').textContent='Wynhollow';w.document.getElementById('zinfo').textContent='Owner: Unclaimed.';M.info();
ok(!w.document.getElementById('mobinfo').hidden&&/Wynhollow/.test(w.document.getElementById('mobinfo').textContent),'info strip shows the space');
w.RealmTips.off();w.document.getElementById('zname').textContent='No space selected';M.info();ok(w.document.getElementById('mobinfo').hidden,'info strip hidden when nothing is selected');
// menu sheet opens
w.document.getElementById('mobmenu').click();ok(!w.document.getElementById('mobsheet').hidden,'Menu sheet opens');
// settings select
w.RealmSettings.open();const sel=w.document.getElementById('set-mob');ok(!!sel,'Settings has Mobile mode');
sel.value='off';sel.dispatchEvent(new w.Event('change'));ok(S.mob==='off'&&!B.classList.contains('mob'),'Off in Settings removes the mode');
ok(w.document.querySelector('.top').contains(w.document.getElementById('sidehud'))===false,'gold bar goes back to the side panel');
ok(JSON.parse(w.localStorage.getItem('realm-settings')).mob==='off','saved on this device');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
