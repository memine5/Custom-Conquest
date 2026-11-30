const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;
const $=i=>w.document.getElementById(i),fire=(el,t)=>el.dispatchEvent(new w.Event(t,{bubbles:true}));
setTimeout(()=>{$('m-local').click();const kn=w.document.querySelector('#l-seats .sc input');kn.value='Dawnlands';fire(kn,'change');for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});$('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}
const b=w.document.body;const walker=w.document.createTreeWalker(b,4);let n;while(n=walker.nextNode()){if(n.textContent.includes('Crown of Valen')){let e=n.parentElement,c=[];while(e&&c.length<5){c.push(e.tagName+'#'+e.id+'.'+e.className);e=e.parentElement}console.log(c.join(' < '))}}
w.document.querySelectorAll('[title],[aria-label]').forEach(e=>{if((e.title+e.getAttribute('aria-label')).includes('Crown'))console.log('attr',e.tagName)});
process.exit(0)},300)
