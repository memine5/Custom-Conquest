// Request CK: the map stays hidden behind the menu and lobby until a game opens.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(300);
const d=w.document,b=d.body;
ok(!b.classList.contains('booted'),'not booted on the menu after start-up');
ok(!d.getElementById('menu').hidden,'menu is showing');
d.getElementById('m-sand').click();await sleep(100);
ok(b.classList.contains('booted'),'booted once a game opens');
d.getElementById('sbmenu').click();await sleep(100);
ok(b.classList.contains('booted')&&!d.getElementById('menu').hidden,'stays booted when back on the menu');
console.log(fails?'FAILED':'PASS');process.exit(fails?1:0)})();
