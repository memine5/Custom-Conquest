const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{for(let rep=0;rep<4;rep++){
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,250));
const $=i=>w.document.getElementById(i);$('m-local').click();
const fills=()=>[...w.document.querySelectorAll('#l-prev path')].map(p=>p.getAttribute('fill'));
const D0=w.RealmDebug(),c0=D0.cells;const before=fills();const homeBefore=before.filter((f,n)=>w.document.querySelectorAll('#l-prev path')[n].getAttribute('fill-opacity')).length;
$('ls-expand').checked=true;$('ls-expand').dispatchEvent(new w.Event('change'));
const after=fills(),ps=[...w.document.querySelectorAll('#l-prev path')];
const homeAfter=ps.filter(p=>p.getAttribute('fill-opacity')).length;
const land=c0.filter(c=>!c.sea&&!c.dungeon).length;
ok(homeAfter===land&&homeBefore<land,'preview shows all land as homeland (before '+homeBefore+', after '+homeAfter+'/'+land+')');
// fog per-player preview
$('ls-fog').checked=true;$('ls-fog').dispatchEvent(new w.Event('change'));
const fp=[...w.document.querySelectorAll('#l-prev path')];const vis=fp.filter(p=>p.getAttribute('fill-opacity')).length;ok(vis>5&&vis<land,'fog preview shows only own expanded homeland ('+vis+'/'+land+')');
$('ls-fog').checked=false;$('ls-fog').dispatchEvent(new w.Event('change'));
const snap=[...w.document.querySelectorAll('#l-prev path')].map(p=>p.getAttribute('fill'));
for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});$('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}const D=w.RealmDebug(),c=D.cells;
const pal=D.G&&null;
// compare owners with preview colour grouping: cells with same preview fill must share owner
const byFill={};let consistent=true;c.forEach((x,n)=>{if(x.sea||x.dungeon)return;const f=snap[n];if(byFill[f]===undefined)byFill[f]=x.owner;else if(byFill[f]!==x.owner)consistent=false});
ok(consistent&&Object.keys(byFill).length===4,'preview matches the final game ownership exactly');
// info panel text
D.select?0:0;
}
console.log('fails',fails);process.exit(0)})()
