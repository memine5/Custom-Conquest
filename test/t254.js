// Request HE: lobby defaults follow the deck order (deck, colour swatch, themed name per seat).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const DD=w.RealmDeckDefaults;ok(!!DD,'hooks exist');
const ds=w.RealmCards.get().decks.filter(d=>d.id!=='chaos'&&d.id!=='none'&&!d.kind).map(d=>d.id);
w.document.getElementById('m-local').click();await sleep(20);
const L=()=>w.RealmDebug().NET.lobby;
ok(ds.slice(0,3).join()==='blood,greed,stone','deck list starts Blood, Greed, Stone ('+ds.slice(0,3)+')');
for(let k=1;k<=8;k++){const c=L().cfg[k];ok(c.dk===ds[k-1],'seat '+k+' deck '+c.dk);ok(c.kn===DD.names[ds[k-1]],'seat '+k+' name '+c.kn);
 const pal=DD.pal();ok(pal[c.col]&&pal[c.col].dk===ds[k-1],'seat '+k+' colour is the '+ds[k-1]+' swatch')}
const seats=[...w.document.querySelectorAll('#l-seats .sc')],btn=(k,v)=>seats[k-1].querySelector('.botrow button[data-bot="'+v+'"]');
btn(2,'easy').click();await sleep(20);ok(L().cfg[2].dk==='none','bot seat: No deck');
btn(2,'').click();await sleep(20);ok(L().cfg[2].dk===ds[1]&&L().cfg[2].kn===DD.names[ds[1]],'back to a person: default deck and name again ('+L().cfg[2].dk+', '+L().cfg[2].kn+')');
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();await sleep(50);
const G=w.RealmDebug().G;ok(G.intro&&G.intro.dk&&G.intro.dk[1]===ds[0],'game: seat 1 plays '+(G.intro&&G.intro.dk&&G.intro.dk[1]));
ok(!errs.length,'no errors '+errs.join(' | '));
console.log(fails?'FAILED '+fails:'PASS');process.exit(fails?1:0);
})();
