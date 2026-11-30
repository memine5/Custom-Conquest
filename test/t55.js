const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-local').click();for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}
const D=w.RealmDebug(),G=D.G;G.cards.hand[1]=['greed-bribe','greed-interest'];
D.perform({a:'next'});
ok(G.ph===1,'Draw stays open while a player could discard (ph '+G.ph+')');
const bs=[...w.document.querySelectorAll('#handbar .hcard button')].filter(b=>b.textContent==='Discard');
ok(bs.length===2&&bs.every(b=>!b.disabled),'discard buttons enabled in Draw');
ok(D.perform({a:'discard',i:0,as:1})==='','first discard ok');ok(G.cards.hand[1].length===1&&G.cards.disc[1].includes('greed-bribe'),'card moved to discard');
ok(D.perform({a:'discard',i:0,as:1})!=='','second discard this turn refused');
const bs2=[...w.document.querySelectorAll('#handbar .hcard button')].filter(b=>b.textContent==='Discard');ok(bs2.every(b=>b.disabled),'buttons disabled after discarding');
G.autoSkip=false;D.perform({a:'next'});ok(D.perform({a:'discard',i:0,as:1})!=='','discard refused outside Draw');
ok(errs.length===0,errs.join('|'));console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
