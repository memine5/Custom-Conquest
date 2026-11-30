const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
async function run(off){const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,300));
const $=i=>w.document.getElementById(i);$('m-local').click();const cb=$('ls-elites');ok(cb&&cb.checked,'elites checked by default');
if(off){cb.checked=false;cb.dispatchEvent(new w.Event('change'))}
w.document.querySelectorAll('#lobby .rdy').forEach(function(b){if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});$('l-start').click();const G=w.RealmDebug().G;ok(G.elites===!off,'G.elites '+G.elites+' when off='+off);
if(off){const e=w.RealmDebug().applyIntent(0,{a:'promote'});console.log('promote attempt:',e)}}
(async()=>{await run(false);await run(true);console.log('fails',fails);process.exit(0)})()
