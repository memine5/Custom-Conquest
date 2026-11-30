const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;
setTimeout(()=>{const D=w.RealmDebug();let bad=[],rows=[];
for(let s=1;s<=80;s++){try{D.api.build(70000+s*104729,null,'arch')}catch(e){bad.push(s+':ERR '+e.message);continue}
const {cells:c,regs}=w.RealmDebug();
const comp=new Array(c.length).fill(-1);let nc=0;c.forEach((x,i)=>{if(x.sea||comp[i]>=0)return;let q=[i],k=0;comp[i]=nc;while(k<q.length){c[q[k++]].nb.forEach(w=>{if(!c[w].sea&&comp[w]<0){comp[w]=nc;q.push(w)}})}nc++});
const sizes=Array(nc).fill(0);comp.forEach(v=>{if(v>=0)sizes[v]++});
let span=0,multi=0;const per={};regs.forEach(g=>{if(!g.cells.length)return;const cs=new Set(g.cells.map(q=>comp[q]));if(cs.size>1)span++;cs.forEach(k=>{per[k]=(per[k]||0)+1})});
Object.values(per).forEach(v=>{if(v>1)multi++});
const caps=c.filter(x=>x.cap).length,capc=new Set(c.filter(x=>x.cap).map(x=>comp[c.indexOf(x)])).size,dun=c.filter(x=>x.dungeon).length;
rows.push([nc,Math.min(...sizes),Math.max(...sizes),(sizes.reduce((a,b)=>a+b)/nc).toFixed(1),span,multi,caps,capc,dun].join('/'));
if(caps!==4||capc!==4||span>0||nc!==10||dun!==5)bad.push(s+':'+rows[rows.length-1])}
console.log('islands/min/max/spanRegs/multiRegIslands/caps/capIslands/dungeons');console.log(rows.slice(0,12).join('  '));console.log('bad',bad.length,bad.slice(0,8).join(' '));process.exit(0)},300)
