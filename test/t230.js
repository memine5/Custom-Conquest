// Request FO: a card added to the hand keeps #handbar open (class hdo) until its draw animation has played plus 2 s.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const d=w.document,D=()=>w.RealmDebug();
w.HTMLElement.prototype.animate=function(){return{cancel(){},finish(){},onfinish:null,addEventListener(){}}};
const P=it=>D().perform(it);
D().G.cards.hand[1]=['stars-nebula'];D().api.render();await sleep(300);
const bar=d.getElementById('handbar');
D().G.cards.hand[1].push('stars-twin-stars');D().api.render();await sleep(100);
ok(bar.classList.contains('hdo'),'the hand is held open while the new card shows its draw animation');
ok(typeof w.RealmChoice.pbPlace==='function','pop-up placement still there');
console.log(fails?'FAILED':'PASS');process.exit(fails?1:0)})();
