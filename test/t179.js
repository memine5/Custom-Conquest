// Request CZ: one Lock in button in the lobby (replaces Start game), colour swatches, 5 s countdown then the game starts.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(win){win.confirm=()=>true}}).window;
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const $=i=>w.document.getElementById(i);
setTimeout(async()=>{try{
w.__LOBFAST=false;
$('m-local').click();await sleep(20);w.document.querySelector('.crpb.classic').click();await sleep(20);
const D=()=>w.RealmDebug(),L=()=>D().NET.lobby,st=$('l-start'),sw=$('l-sw');
const on=[...Array(8).keys()].map(i=>i+1).filter(k=>!L().cfg[k].off);
ok(st.textContent.indexOf('Lock in')>=0&&!st.hidden&&!st.disabled,'button reads Lock in: '+st.textContent);
ok(sw.children.length===on.length&&!sw.querySelector('i.on'),'one empty swatch per kingdom ('+sw.children.length+')');
st.click();await sleep(30);
ok(on.every(k=>L().cfg[k].rd),'one press locks every kingdom I control (solo)');
ok(sw.querySelectorAll('i.on').length===on.length,'every swatch filled');
ok(L().cdl===5&&/Starting in 5/.test(st.textContent),'countdown starts at 5: '+st.textContent);
const lg=()=>w.RealmLockin.log.join(',');ok(lg()==='tick5','first tick sounds at 5: '+lg());
await sleep(1300);ok(L().cdl<=4&&L().cdl>=3,'countdown ticks: '+L().cdl);
st.click();await sleep(30);
ok(/stop$/.test(lg()),'cancel blip: '+lg());ok(!L().cd&&!L().cdl&&on.every(k=>!L().cfg[k].rd),'clicking during the countdown unlocks and cancels it');
ok($('lobby').hidden===false,'still in the lobby');
st.click();await sleep(30);
ok(L().cdl===5,'locked again, countdown restarts');
await sleep(5600);
ok(D().G&&D().G.turn>=0&&$('lobby').hidden,'game started after the countdown');ok(/tick5,tick4,tick3,tick2,tick1,go$/.test(lg()),'ticks 5 to 1 then the go chime: '+lg());
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)},400);
