// Request HO: Oath sounds (choir, bells, chimes) are registered and run without errors; the clips page uses the real draw durations.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const S=w.RealmSound,O=w.RealmOath;
const ids=O.data.map(c=>O.id(c[2]));
ok(ids.length===16&&ids.every(i=>S.reg[i]&&typeof S.reg[i].one==='function'),'every Oath card has a sound recipe');
let played=0;
ids.forEach(i=>{[1,2,3].forEach(t=>{try{S.reg[i].one(t,1,0);played++}catch(e){errs.push(i+' '+t+' '+e.message)}})});
ok(played===48,'all 48 recipes run for sizes 1-3');
try{S.deck('oath','draw');S.deck('oath','disc');ok(true,'draw and discard sounds run')}catch(e){errs.push('deck '+e.message)}
ok(typeof w.RealmOathSound==='object','module exposed');
const fs=require('fs');const html=fs.readFileSync(require('path').join(__dirname,'../docs/effect-clips.html'),'utf8');
ok(/var DRAWDUR = \{[^}]*oath: 2100/.test(html),'the clips page knows the Oath draw duration');
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
