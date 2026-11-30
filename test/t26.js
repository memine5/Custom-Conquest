const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,300));
const $=i=>w.document.getElementById(i);$('m-local').click();
const lab=[...w.document.querySelectorAll('#l-set label')].map(l=>l.textContent.slice(0,20));console.log(lab.join(' | '));
ok(lab.some(t=>/Line of sight/.test(t)),'setting labelled Line of sight');
const cb=$('ls-fogu');cb.checked=true;cb.dispatchEvent(new w.Event('change'));for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});$('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}
const D=w.RealmDebug(),G=D.G,cells=D.cells;ok(G.hideUnits===true&&!G.fogOn,'LOS on, fog off');
// distances from seat-1 sources
const src=new Set();G.units.filter(u=>u.owner===1).forEach(u=>src.add(u.at));
const dist={};let q=[...src];q.forEach(n=>dist[n]=0);for(let i=0;i<q.length;i++){const n=q[i];if(dist[n]>=3)continue;cells[n].nb.forEach(w2=>{if(dist[w2]===undefined){dist[w2]=dist[n]+1;q.push(w2)}})}
const at2=cells.findIndex((c,i)=>dist[i]===2&&!c.sea),at3=cells.findIndex((c,i)=>dist[i]===3&&!c.sea);
if(at2<0||at3<0){console.log('skip: this random map has no land 2 and 3 spaces away');console.log('fails',fails);process.exit(0)}
const mk=(at,id)=>{G.units.push({id:900+id,def:'foot',owner:2,at,hp:1,left:1})};mk(at2,1);mk(at3,2);
const sn=D.snapshot(1);ok(sn.G.units.some(u=>u.id===901),'enemy 2 spaces away visible');ok(!sn.G.units.some(u=>u.id===902),'enemy 3 spaces away hidden');
console.log('fails',fails);process.exit(0)})()
