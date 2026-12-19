// Request FN: the hand collapses to a strip; pick pop-ups anchor to the collapsed strip, not the grown hand.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const d=w.document;
const mk=()=>{const b=d.createElement('div');d.body.appendChild(b);return b};
let b=mk();w.RealmChoice.pbPlace(b,{left:10,width:500,top:300,bottom:800});
ok(b.style.minHeight===(w.innerHeight-300)+'px','without collapsing the pop-up uses the hand rectangle');
w.matchMedia=()=>({matches:true});
d.documentElement.style.setProperty('--hbc','76px');
b=mk();w.RealmChoice.pbPlace(b,{left:10,width:500,top:300,bottom:800});
ok(b.style.minHeight===(w.innerHeight-724)+'px','with collapsing the pop-up uses the collapsed strip');
d.body.classList.add('inarena');
b=mk();w.RealmChoice.pbPlace(b,{left:10,width:500,top:300,bottom:800});
ok(b.style.minHeight===(w.innerHeight-724)+'px','in the arena the collapsed strip is used too');
console.log(fails?'FAILED':'PASS');process.exit(fails?1:0)})();
