const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{
for(const type of ['continent','ring','arch']){
for(const offs of [[],[3],[2,4],[2,3]]){
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-local').click();
const sel=w.document.getElementById('l-mtype');sel.value=type;sel.dispatchEvent(new w.Event('change'));
const offb=[...w.document.querySelectorAll('#l-seats section')].map(s=>[...s.querySelectorAll('label')].find(l=>/Remove this kingdom/.test(l.textContent)));
for(const o of offs){const c=offb[o-1].querySelector('input');c.checked=true;c.dispatchEvent(new w.Event('change'))}
for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}
const D=w.RealmDebug(),C=D.cells,G=D.G;
const caps=C.map((c,n)=>c.cap?[c.cap,c.p]:null).filter(Boolean);
const want=[1,2,3,4].filter(k=>!offs.includes(k));
const dists=[];for(let i=0;i<caps.length;i++)for(let j=i+1;j<caps.length;j++)dists.push(Math.hypot(caps[i][1][0]-caps[j][1][0],caps[i][1][1]-caps[j][1][1]));
const mn=Math.min(...dists).toFixed(0),mx=Math.max(...dists).toFixed(0);
const own={};C.forEach(c=>{if(!c.sea&&!c.dungeon&&c.owner)own[c.owner]=(own[c.owner]||0)+1});
ok(JSON.stringify(caps.map(c=>c[0]).sort())===JSON.stringify(want)&&errs.length===0,type+' off='+JSON.stringify(offs)+' caps '+caps.map(c=>c[0])+' min/max dist '+mn+'/'+mx+' land '+JSON.stringify(own)+' '+errs.join('|'));
}}
console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
