// Request CG: How to play rework + deck complexity tags.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const d=w.document,C=w.RealmComplexity,lib=w.RealmCards.get();
ok(!!C,'complexity module exists');
ok(lib.decks.every(k=>C.map[k.kind==='chaos'?'chaos':k.kind==='none'?'none':k.id]),'every deck has a complexity ('+lib.decks.filter(k=>!C.map[k.id]).map(k=>k.id)+')');
ok(Object.values(C.map).every(x=>['Simple','Moderate','Complex'].includes(x.l)&&x.w.length>10&&/\.$/.test(x.w)),'levels valid, reasons are sentences');
ok(['Simple','Moderate','Complex'].every(l=>Object.values(C.map).some(x=>x.l===l)),'all three levels used');
d.getElementById('m-codex').click();
const body=d.getElementById('hp-body');
ok(body.querySelector('.hwstart'),'first game card');
ok(body.querySelectorAll('.hwdk').length>=3,'decks to start with lists Simple decks ('+body.querySelectorAll('.hwdk').length+')');
ok([...body.querySelectorAll('.hwdk .cplx')].every(x=>x.textContent==='Simple'),'only Simple decks are recommended');
const cards=body.querySelectorAll('.hpsec.hwcard');
ok(cards.length>=10,'a card per topic ('+cards.length+')');
ok(cards[0].querySelector('h3')&&[...cards].every(c=>c.querySelector('.hwbody').textContent.length>40),'no empty cards');
const txt=body.textContent;
for(const k of ['Conquer','Spread','Plan','Strike','Auto lock-in','Settings','Hand','Statuses','Concede','Vote to end'])ok(txt.includes(k),'mentions '+k);
ok(!/Reinforce phase/.test(txt),'no old Reinforce phase');
ok(body.querySelectorAll('.hwnav button').length===cards.length,'a jump button per card');
// decks tab shows the chips
d.querySelector('[data-cx=decks]').click();
ok(d.querySelectorAll('#hp-body details.cxdeck .cplx').length>=lib.decks.length-0,'Decks tab shows a chip on each deck ('+d.querySelectorAll('#hp-body .cplx').length+')');
ok(errs.length===0,'no errors '+errs.slice(0,2));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
