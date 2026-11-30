const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));w.document.getElementById('m-local').click();
const $=i=>w.document.getElementById(i),ch=(i,v)=>{const e=$(i);if(e.type==='checkbox')e.checked=v;else e.value=v;e.dispatchEvent(new w.Event('change'))};
ch('ls-fog',true);ch('ls-w_dom',true);ch('ls-w_dom_n',50);ch('la-foot',4);ch('la-fighter',0);
$('lm-name').value='Big War';$('lm-save').click();
const opts=[...$('lm-sel').options].map(o=>o.textContent);ok(opts.some(t=>/Big War/.test(t)),'saved mode listed: '+opts.join('|'));
ok(/Fog of war on/.test($('lm-desc').textContent)&&/Domination 50%/.test($('lm-desc').textContent)&&/starting army of 4/.test($('lm-desc').textContent),'description: '+$('lm-desc').textContent);
ok(!$('lm-del').hidden,'delete shown for saved mode');
ch('lm-sel','classic');ch('ls-fog',false);ch('la-foot',0);
const k=[...$('lm-sel').options].find(o=>/Big War/.test(o.textContent)).value;ch('lm-sel',k);
ok($('ls-fog').checked&&$('ls-w_dom_n').value==='50'&&$('la-foot').value==='4','picking the saved mode restores its settings');
ok(JSON.parse(w.localStorage.getItem('realm-modes')).length===1,'stored on device');
w.document.querySelectorAll('#lobby .rdy').forEach(function(b){if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});$('l-start').click();const G=w.RealmDebug().G;ok(G.fogOn&&G.win&&G.win.m.dom===50,'game uses saved settings');
ok(errs.length===0,errs.join('|'));console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
