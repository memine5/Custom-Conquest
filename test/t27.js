const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,300));
const $=i=>w.document.getElementById(i);$('m-local').click();
ok($('gs-h').textContent==='Game modifiers','heading renamed: '+$('gs-h').textContent);
const sel=w.document.querySelector('#l-seats select');sel.value=sel.options[2].value;sel.dispatchEvent(new w.Event('change',{bubbles:true}));
const cb=$('ls-nocards');ok(cb&&!cb.checked,'disable-cards off by default');cb.checked=true;cb.dispatchEvent(new w.Event('change'));
ok(sel.disabled,'deck dropdown disabled when cards off');ok(/disabled/i.test(w.document.querySelector('#l-seats .ddesc').textContent),'desc says disabled');
for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});$('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}const D=w.RealmDebug();ok(D.G.noCards===true,'noCards set');ok(!D.G.cards.deck[1],'no deck assigned despite pick');
ok(D.applyIntent(1,{a:'deck',deck:sel.options[2].value})!=='','deck choice rejected');ok(D.applyIntent(1,{a:'draw'})!=='','draw rejected');
ok($('handbar').hidden===true&&$('cd-mine').hidden===true,'hand bar and deck box hidden');
// cards on: normal
const w2=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,300));
const $2=i=>w2.document.getElementById(i);$2('m-local').click();const s2=w2.document.querySelector('#l-seats select');s2.value=s2.options[2].value;s2.dispatchEvent(new w2.Event('change',{bubbles:true}));for(let __i=0;__i<4;__i++)w2.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});$2('l-start').click();
ok(!!w2.RealmDebug().G.cards.deck[1]&&!w2.RealmDebug().G.noCards,'cards work normally when setting off');
console.log('fails',fails);process.exit(0)})()
