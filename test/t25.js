const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;
setTimeout(()=>{const $=i=>w.document.getElementById(i);$('m-local').click();
const vis=[...w.document.querySelectorAll('#l-seats .sc')[0].querySelectorAll('.swr button')].filter(b=>b.style.display!=='none').length;console.log('visible swatches',vis);
const cb=$('ls-fog');cb.checked=true;cb.dispatchEvent(new w.Event('change'));
console.log('viewer control',$('l-pvw')&&!$('l-pvw').hidden, [...w.document.querySelectorAll('#l-pvw option')].map(o=>o.textContent).join(','));
const caps=()=>w.document.querySelectorAll('#l-prev circle[r="24"]').length;
console.log('capital markers shown in preview:',caps());
const sel=w.document.querySelector('#l-pvw select');if(sel){sel.value=sel.options[1].value;sel.dispatchEvent(new w.Event('change'));console.log('after switching viewer:',caps())}
process.exit(0)},300)
