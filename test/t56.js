const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{let bad=0,badNb=0,maps=0;
for(const type of ['continent','ring','arch'])for(let i=0;i<6;i++){
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,120));
w.document.getElementById('m-local').click();const sel=w.document.getElementById('l-mtype');sel.value=type;sel.dispatchEvent(new w.Event('change'));
w.document.getElementById('l-map').click();
const C=w.RealmDebug().cells;maps++;
const polys=c=>c.d.split('M').filter(Boolean).map(s=>s.replace('Z','').split('L').map(q=>q.trim().split(' ').map(Number)));
const key=v=>v[0].toFixed(1)+','+v[1].toFixed(1);
C.forEach(c=>{if(c.sites.length<2)return;const ps=polys(c);// every piece must touch another piece
ps.forEach((pp,i)=>{const ks=new Set(pp.map(key));const touch=ps.some((q,j)=>j!==i&&q.filter(v=>ks.has(key(v))).length>=2);if(!touch)bad++})});
C.forEach((c,n)=>{const mine=polys(c).flat();c.nb.forEach(m=>{const sh=polys(C[m]).flat().filter(v=>mine.some(u=>Math.abs(u[0]-v[0])<.35&&Math.abs(u[1]-v[1])<.35));if(new Set(sh.map(key)).size<2){badNb++;if(!global.__nb){global.__nb=1;console.log('DBG pair',n,m,type,sh.length)}}})});
w.close()}
ok(bad===0,'no sea space made of disconnected pieces ('+bad+' across '+maps+' maps)');ok(badNb===0,'every neighbour shares an edge ('+badNb+')');
console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
