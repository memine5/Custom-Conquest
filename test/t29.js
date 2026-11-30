const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;
setTimeout(()=>{const D=w.RealmDebug();D.api.build(5000+7919,null,'continent');
const {cells:c,regs}=w.RealmDebug();
const g=regs.find(g=>{if(!g.cells.length)return 0;const set=new Set(g.cells),seen=new Set([g.cells[0]]),q=[g.cells[0]];while(q.length){const a=q.pop();c[a].nb.forEach(b=>{if(set.has(b)&&!seen.has(b)){seen.add(b);q.push(b)}})}return seen.size<set.size});
if(!g){console.log('ok every region is one connected piece');console.log('fails 0');process.exit(0)}console.log('FAIL region split into pieces');console.log(g.cells.map(q=>q+':'+c[q].reg+':'+c[q].nb.filter(b=>!c[b].sea).map(b=>b+'r'+c[b].reg).join(',')).join(' | '));
console.log('fails 1');process.exit(0)},300)
