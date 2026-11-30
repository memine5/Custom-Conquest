const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const rows=[];for(const type of ['continent','ring','arch'])for(const off of [[],[4],[2,3]])for(const ex of [false,true]){
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,100));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));w.document.getElementById('m-local').click();
const $=i=>w.document.getElementById(i),ch=(i,v)=>{const e=$(i);if(e.type==='checkbox')e.checked=v;else e.value=v;e.dispatchEvent(new w.Event('change'))};
ch('l-mtype',type);const secs=[...w.document.querySelectorAll('#l-seats section')];off.forEach(k=>{const c=[...secs[k-1].querySelectorAll('label')].find(l=>/Remove this/.test(l.textContent)).querySelector('input');c.checked=true;c.dispatchEvent(new w.Event('change'))});
ch('ls-expand',ex);ch('ls-w_koth',true);for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});$('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}
const D=w.RealmDebug(),G=D.G,C=D.cells;const hill=G.win.hill;const caps=C.map((c,n)=>c.cap?n:-1).filter(n=>n>=0);
const bfs=s0=>{const d=C.map(()=>1e9),q=[s0];d[s0]=0;for(let i=0;i<q.length;i++){const x=q[i];C[x].nb.forEach(y=>{if(d[y]>d[x]+1){d[y]=d[x]+1;q.push(y)}})}return d};
const BF=caps.map(c=>bfs(c));const ds=BF.map(d=>d[hill]);const spr=n=>{const v=BF.map(d=>d[n]);return Math.max(...v)-Math.min(...v)};const land=C.map((c,n)=>n).filter(n=>!C[n].sea&&!C[n].dungeon&&!C[n].cap);const bestAny=Math.min(...land.map(spr));rows.push(type+' '+(4-off.length)+'p'+(ex?' expand':'')+': distances '+ds.join(',')+(C[hill].owner?' OWNED':'')+(C[hill].sea?' SEA':'')+' | best possible spread on any land '+bestAny);
ok(errs.length===0&&hill>=0&&!C[hill].sea&&!C[hill].owner&&Math.max(...ds)-Math.min(...ds)<=Math.max(2,bestAny),rows[rows.length-1]);w.close()}
console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
