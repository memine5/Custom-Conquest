const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;
setTimeout(()=>{const $=i=>w.document.getElementById(i);$('m-local').click();const m=$('l-mtype');m.value='arch';m.dispatchEvent(new w.Event('change'));
let n=0;const t=setInterval(()=>{if(++n>3){clearInterval(t)}},1);
for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});$('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}
fs.writeFileSync('arch.html','<body style="margin:0;background:#000"><meta charset="utf-8">'+$('map').outerHTML.replace('<svg','<svg width="1000" height="640"')+'</body>');
console.log('mt',JSON.parse(w.localStorage.getItem('realm-map20')).mt);process.exit(0)},300)
