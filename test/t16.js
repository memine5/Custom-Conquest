const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;
setTimeout(()=>{const D=w.RealmDebug();let bad=0;const rows=[];
for(let s=1;s<=60;s++){D.api.build(1000+s*7919,null,'ring');const c=w.RealmDebug().cells;
const land=c.filter(x=>!x.sea).length;
const cor=[[0,0],[1000,0],[0,640],[1000,640]].map(q=>c.filter(x=>!x.sea&&Math.hypot(x.p[0]-q[0],x.p[1]-q[1])<170).length).reduce((a,b)=>a+b,0);
const seen=new Set();let big=0,comps=0;c.forEach((x,i)=>{if(x.sea||seen.has(i))return;comps++;let q=[i],k=0;seen.add(i);while(k<q.length){c[q[k++]].nb.forEach(w=>{if(!c[w].sea&&!seen.has(w)){seen.add(w);q.push(w)}})}big=Math.max(big,q.length)});
const caps=c.filter(x=>x.cap).length;
rows.push([land,big,comps-1,cor,caps]);if(big<land*.7||cor>0||caps!==4||comps<2)bad++}
console.log(rows.slice(0,14).map(r=>r.join('/')).join('  '));console.log('bad',bad,'of 60 (land/main/islandcomps/cornerLand/caps)');process.exit(0)},300)
