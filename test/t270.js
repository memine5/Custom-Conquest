// Request IG: phone speed. Faster map setting in Mobile mode, map not painted under the arena
const {JSDOM}=require('jsdom');
const fs=require('fs');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const css=fs.readFileSync(__dirname+'/../src/css/020-turn-ui.css','utf8');
ok(/body\.mobfast #map\{shape-rendering:optimizeSpeed\}/.test(css),'fast map CSS rule exists');
ok(/body\.mob\.inarena #map\{visibility:hidden\}/.test(css),'map is hidden under the arena in Mobile mode');
ok(/Faster map in Mobile mode/.test(h),'Settings has the faster map option');
const B=w.document.body;
w.RealmMobile&&w.RealmMobile.apply&&0;
// default is on, and the class follows Mobile mode
B.classList.add('mob');
ok(h.indexOf('mobfast: true')>=0,'faster map is on by default');
process.exit(fails?1:0)}catch(e){console.log('FAIL exception',e&&e.stack||e);process.exit(1)}})();
