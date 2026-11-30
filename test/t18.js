const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;
setTimeout(()=>{const D=w.RealmDebug();let bad=[],rows=[];
for(let s=1;s<=60;s++){D.api.build(5000+s*7919,null,'ring');const c=w.RealmDebug().cells;
const land=c.filter(x=>!x.sea).length,sea=c.filter(x=>x.sea).length;
const seen=new Set(),comps=[];c.forEach((x,i)=>{if(x.sea||seen.has(i))return;let q=[i],k=0;seen.add(i);while(k<q.length){c[q[k++]].nb.forEach(w=>{if(!c[w].sea&&!seen.has(w)){seen.add(w);q.push(w)}})}comps.push(q.length)});
comps.sort((a,b)=>b-a);const isl=comps.length-1;
const corner=[[0,0],[1000,0],[0,640],[1000,640]].filter(pt=>c.some(x=>!x.sea&&Math.hypot(x.p[0]-pt[0],x.p[1]-pt[1])<90)).length;
const caps=c.filter(x=>x.cap).length;
rows.push([land,sea,isl,corner,caps].join('/'));if(isl<1||isl>3||corner<4||caps!==4||comps[0]<land*.8||sea<15)bad.push(s+':'+[land,sea,isl,corner,caps,comps[0]].join('/'))}
console.log(rows.slice(0,10).join('  '));console.log('bad',bad.length,bad.slice(0,8).join(' '),'(land/sea/islands/corners/caps)');process.exit(0)},300)
