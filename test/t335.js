// Request KN: pontoons that touch are one drawn bridge (everything joined, no triangles, one landing per piece of coast, platforms at open ends and forks); dice sorted from the highest
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:true,media:q,addEventListener(){},addListener(){},removeEventListener(){}});w.console.error=()=>{}}}).window;await sleep(700);
w.document.getElementById('m-sand').click();await sleep(20);
const C=w.RealmDebug().cells,br=w.RealmMapThings.bridges,see=()=>true,land=n=>!C[n].sea&&!C[n].dungeon,seas=C.map((c,n)=>n).filter(n=>C[n].sea&&C[n].d);
ok(seas.length>3,'the map has sea: '+seas.length);
const groups=(L,nb)=>{const s=new Set(L),out=[];while(s.size){const g=[[...s][0]];s.delete(g[0]);for(let i=0;i<g.length;i++)nb(g[i]).forEach(x=>{if(s.delete(x))g.push(x)});out.push(g)}return out};
let bad=[],n=0,coasts=0,plats=0;
for(let r=0;r<60;r++){const P={};let q=[seas[(r*13)%seas.length]];for(let i=0;i<q.length&&q.length<1+r%7;i++)C[q[i]].nb.forEach(x=>{if(C[x].sea&&C[x].d&&!q.includes(x)&&q.length<1+r%7)q.push(x)});q.forEach(x=>{P[x]={o:1,l:0}});
 const W=br(P,{},[],see,land),J={};W.forEach(x=>{for(let i=1;i<x.c.length;i++){const a=x.c[i-1],b=x.c[i];if(a===b)continue;if(!C[a].nb.includes(b))bad.push('jump');(J[a]=J[a]||new Set).add(b);(J[b]=J[b]||new Set).add(a)}});
 const wet=x=>!!P[x];if(groups(q,x=>[...(J[x]||[])].filter(wet)).length!==groups(q,x=>C[x].nb.filter(wet)).length)bad.push('not joined');
 q.forEach(a=>{const L=[...(J[a]||[])].filter(wet);L.forEach(x=>L.forEach(y=>{if(x<y&&(J[x]||new Set).has(y))bad.push('triangle')}))});
 const near=[...new Set(q.flatMap(x=>C[x].nb.filter(land)))],L=Object.keys(J).map(Number).filter(land);groups(near,x=>C[x].nb.filter(land)).forEach(g=>{coasts++;const k=g.filter(x=>L.includes(x)).length;if(!k||k>2||(k>1&&q.length>1))bad.push('landings '+k)});
 const pf=new Set(W.flatMap(x=>x.p||[]));q.forEach(x=>{const k=(J[x]||new Set).size;if(k!==2&&!pf.has(x))bad.push('no platform at '+k)});plats+=pf.size;n++}
ok(!bad.length,n+' bridges, '+coasts+' pieces of coast, '+plats+' platforms '+bad.slice(0,4));
const s=w.RealmDice.sort([{v:3},{v:19},{v:7},{v:7},{v:1}]).map(x=>x.v);ok(s.join()==='19,7,7,3,1','highest first '+s);
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
