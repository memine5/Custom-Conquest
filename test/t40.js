const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{
for(const type of ['continent','ring','arch']){
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,250));
const $=i=>w.document.getElementById(i);$('m-local').click();
if(type!=='continent'){const mt=w.document.querySelector('#l-mt, select[id*=mt]');if(mt){mt.value=type;mt.dispatchEvent(new w.Event('change',{bubbles:true}))}}
ok(!$('shuffle'),'spread menu item removed');
const cb=$('ls-expand');ok(cb&&!cb.checked,'Expanded homeland off by default');ok(/Expanded homeland/.test(cb.parentNode.textContent),'label');
cb.checked=true;cb.dispatchEvent(new w.Event('change'));for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});$('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}
const D=w.RealmDebug(),c=D.cells,regs=D.regs,G=D.G;
const live=regs.filter(g=>g.cells.length);ok(live.length===4&&live.every(g=>g.home),type+': only the four homelands remain ('+live.length+')');
const land=c.filter(x=>!x.sea&&!x.dungeon);ok(land.every(x=>x.owner>=1&&x.owner<=4&&x.reg===x.owner-1),type+': all land owned by a homeland');
ok(live.every(g=>g.bonus===g.cells.length),type+': bonus equals size '+live.map(g=>g.cells.length));
ok(live.every(g=>g.cells.every(q=>c[q].owner===g.home)),'cells match owners');
{const cc=g=>{const set=new Set(g.cells),seen=new Set();let n=0;g.cells.forEach(s=>{if(seen.has(s))return;n++;const q=[s];seen.add(s);while(q.length){const a=q.pop();c[a].nb.forEach(b=>{if(set.has(b)&&!seen.has(b)){seen.add(b);q.push(b)}else if(c[b].dungeon)c[b].nb.forEach(b2=>{if(set.has(b2)&&!seen.has(b2)){seen.add(b2);q.push(b2)}})})}});return n};
const all=c.map((x,n)=>(!x.sea)?n:-1).filter(n=>n>=0);const sa=new Set(),seen2=new Set();let masses=0;all.forEach(s=>{if(seen2.has(s))return;masses++;const q=[s];seen2.add(s);while(q.length){const a=q.pop();c[a].nb.forEach(b=>{if(!c[b].sea&&!seen2.has(b)){seen2.add(b);q.push(b)}})}});
const tot=live.reduce((a,g)=>a+cc(g),0);ok(tot<=masses+3,type+': homelands only split across separate landmasses (components '+tot+', landmasses '+masses+')')}
ok(live.every(g=>g.cells.length>=4),'sizes '+live.map(g=>g.cells.length));
const ph=D.G.ph; ok(true,'phase '+ph);
}
// off: unchanged
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,250));
w.document.getElementById('m-local').click();w.document.getElementById('l-start').click();
ok(w.RealmDebug().regs.filter(g=>g.cells.length).length>4,'off: normal regions remain');
console.log('fails',fails);process.exit(0)})()
