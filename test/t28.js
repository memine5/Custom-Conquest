const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;
setTimeout(()=>{const D=w.RealmDebug();let tot={};
for(const ty of['continent','ring','arch'])for(let s=1;s<=60;s++){let e;try{D.api.build(5000+s*7919,null,ty)}catch(x){tot[ty+'ERR']=(tot[ty+'ERR']||0)+1;continue}
const {cells:c,regs}=w.RealmDebug();let dis=0,n=0,small=0;
regs.forEach(g=>{if(!g.cells.length)return;n++;if(g.cells.length<3&&!g.home)small++;const set=new Set(g.cells),seen=new Set([g.cells[0]]),q=[g.cells[0]];while(q.length){const a=q.pop();c[a].nb.forEach(b=>{if(set.has(b)&&!seen.has(b)){seen.add(b);q.push(b)}})}if(seen.size<set.size){dis++;tot.home=(tot.home||0)+(g.home?1:0);tot.sizes=(tot.sizes||[]).concat(g.cells.length+"/"+seen.size)}});
tot[ty]=tot[ty]||{maps:0,regs:0,dis:0,mapsDis:0,small:0};tot[ty].maps++;tot[ty].regs+=n;tot[ty].dis+=dis;tot[ty].small+=small;if(dis)tot[ty].mapsDis++}
console.log(JSON.stringify(tot));process.exit(0)},300)
