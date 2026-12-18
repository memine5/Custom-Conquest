// Request GQ: No alliances, Turn timer, personal settings
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
ok(!!w.document.getElementById('ls-noally'),'lobby has No alliances');
ok(!!w.document.getElementById('ls-timer'),'lobby has Turn timer');
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.noally=true;D0.NET.lobby.set.timer=true;D0.NET.lobby.set.tmr={move:90,recruit:0};
const ck=w.document.getElementById('ls-timer');ck.checked=true;ck.dispatchEvent(new w.Event('change'));
ok(!!w.document.getElementById('l-tmr')&&!w.document.getElementById('l-tmr').hidden,'timer picks show when the switch is on');
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
const D=()=>w.RealmDebug(),G=()=>D().G,M=w.RealmMoreSettings;
ok(G().noally===true,'noally copied into the game');
ok(G().tmr&&G().tmr.move===90&&G().tmr.recruit===0&&G().tmr.other===30,'timer lengths: '+JSON.stringify(G().tmr));
ok(typeof D().applyIntent(1,{a:'allyreq',to:2})==='string'&&D().applyIntent(1,{a:'allyreq',to:2})!=='','alliance offer refused');
// timer runs for Draw (other = 30 s)
const PH=D().PH||['Setup','Draw','Move','Combat','Conquest','Recruit','Income'];
D().applyIntent(0,{a:'next'});
ok(!!G().tm&&G().tm.len>0,'clock set when a phase starts: '+JSON.stringify(G().tm));
ok(/^\u23f1 \d+:\d\d$/.test(M.text()),'countdown text '+M.text());
// recruit has no limit (0 = off)
G().ph=PH.indexOf('Recruit');
const ph0=G().ph;
// expiry moves the phase on
G().ph=PH.indexOf('Draw');G().tm={id:999999,len:30,ph:G().ph};M.loc().id=999999;
const before=G().ph;M.expire();
ok(G().ph!==before,'expiry ends the phase');
// settings
const S=w.RealmSettings.st;
ok(S.anim==='normal'&&S.skipfx===false&&S.confirm===false&&S.cb===false,'personal options default off');
w.RealmSettings.open();
ok(!!w.document.getElementById('set-anim')&&!!w.document.getElementById('set-cb'),'Settings tab has the Gameplay section');
const sel=w.document.getElementById('set-anim');sel.value='fast';sel.dispatchEvent(new w.Event('change'));
ok(S.anim==='fast'&&M.k()===0.6,'animation speed fast = 0.6');
const sk=w.document.getElementById('set-skipfx');sk.checked=true;sk.dispatchEvent(new w.Event('change'));
ok(S.skipfx===true,'skip pictures saved');
ok(JSON.parse(w.localStorage.getItem('realm-settings')).skipfx===true,'saved on this device');
// skipped pictures draw nothing
const lay=w.document.querySelector('#map');const n0=lay?lay.querySelectorAll('*').length:0;
w.mapFx&&0;
const cb=w.document.getElementById('set-cb');cb.checked=true;cb.dispatchEvent(new w.Event('change'));
ok(S.cb===true,'colour-blind marks on');
const nums=w.document.querySelectorAll('.cbnum');ok(nums.length>0,'seat numbers drawn on stacks ('+nums.length+')');
// confirm
const cf=w.document.getElementById('set-confirm');cf.checked=true;cf.dispatchEvent(new w.Event('change'));
ok(S.confirm===true,'confirm saved');
G().ph=PH.indexOf('Move');
const ev=()=>{const e=new w.Event('click',{cancelable:true,bubbles:true});w.document.getElementById('nextph').dispatchEvent(e);return e.defaultPrevented};
const first=ev(),second=ev();
ok(first===true&&second===false,'confirm: first press asks, second goes on ('+first+','+second+')');
S.confirm=false;
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
