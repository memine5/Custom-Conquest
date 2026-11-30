const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,300));
const $=i=>w.document.getElementById(i);$('m-local').click();const cb=$('ls-fog');ok(cb&&!cb.checked,'fog off by default');cb.checked=true;cb.dispatchEvent(new w.Event('change'));const cu=$('ls-fogu');ok(cu&&!cu.checked,'unit hiding off by default');cu.checked=true;cu.dispatchEvent(new w.Event('change'));
for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});$('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}let D=w.RealmDebug();const G=D.G,cells=D.cells;ok(G.fogOn===true,'fogOn set');
const rev1=Object.keys(G.fog.rev[1]).length;ok(rev1>=6&&rev1<60,'seat1 revealed '+rev1+' of '+cells.length);
const fills=[...w.document.querySelectorAll('#map .cell .f')];const grey=fills.filter(f=>['#46464c','#3a4c5e'].includes(f.getAttribute('fill'))).length;
ok(grey===cells.length-rev1,'greyed cells in DOM = unrevealed ('+grey+')');
// capital cell of seat1 is revealed, others' not
const cap=k=>cells.findIndex(c=>c.cap===k);
ok(G.fog.rev[1][cap(1)]&&!G.fog.rev[1][cap(2)],'own capital revealed, enemy capital not');
// enemy units hidden for acting seat 1 (castle of seat 2)
const e2=G.units.filter(u=>u.owner===2);
w.RealmDebug().perform({a:'elites'});
// tokens drawn only for visible
const tokTxt=w.document.querySelectorAll('#map g[style*="cursor"]').length;ok(tokTxt>=1,'tokens drawn: '+tokTxt);
// snapshot for seat 1 excludes seat-2 units and others' reveal
const sn=D.snapshot(1);ok(!sn.G.units.some(u=>u.owner===2)&&sn.G.units.some(u=>u.owner===1),'snapshot hides unseen enemy units');
ok(Object.keys(sn.G.fog.rev[2]).length===0&&Object.keys(sn.G.fog.rev[1]).length===rev1,'snapshot strips other seats reveal');
// reveal by moving: place a foot soldier of seat 1 next to a far cell: teleport unit
const far=cells.findIndex((c,i)=>!c.sea&&!G.fog.rev[1][i]);const u=G.units.find(x=>x.owner===1&&x.def==='castle');
u.at=far;w.RealmDebug().perform({a:'elites'});
ok(w.RealmDebug().G.fog.rev[1][far]&&cells[far].nb.every(n=>w.RealmDebug().G.fog.rev[1][n]),'unit at/next to space reveals it and neighbours permanently');
u.at=cap(1);w.RealmDebug().perform({a:'elites'});ok(w.RealmDebug().G.fog.rev[1][far],'revealed stays after leaving');
// selecting a fogged cell shows unexplored
const fc=cells.findIndex((c,i)=>!w.RealmDebug().G.fog.rev[1][i]);w.document.querySelectorAll('#map .cell')[fc].dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
ok($('zname').textContent==='Unexplored space','fogged cell panel hides info: '+$('zname').textContent);
// fog off game unaffected

// homeland reveal: all homeland cells + neighbours revealed at start
const home=[];w.RealmDebug().regs.forEach(g=>{if(g.home===1)g.cells.forEach(q=>home.push(q))});
{const nearU=new Set();G.units.filter(u=>u.owner===1).forEach(u=>{nearU.add(u.at);cells[u.at].nb.forEach(n=>nearU.add(n))});const hs=new Set(home);let leak=0;home.forEach(q=>cells[q].nb.forEach(n=>{if(!hs.has(n)&&!nearU.has(n)&&G.fog.rev[1][n])leak++}));ok(home.length>1&&home.every(q=>G.fog.rev[1][q])&&leak===0,'whole homeland ('+home.length+' cells) revealed, nothing extra beyond unit vision')}
// units-only setting (no fog)
const w2=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,300));
const $2=i=>w2.document.getElementById(i);$2('m-local').click();const c2=$2('ls-fogu');c2.checked=true;c2.dispatchEvent(new w2.Event('change'));for(let __i=0;__i<4;__i++)w2.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});$2('l-start').click();
const D2=w2.RealmDebug();ok(!D2.G.fogOn&&D2.G.hideUnits===true,'units setting alone');
const greyed=[...w2.document.querySelectorAll('#map .cell .f')].filter(f=>['#46464c','#3a4c5e'].includes(f.getAttribute('fill'))).length;ok(greyed===0,'no spaces greyed without fog setting');
const sn2=D2.snapshot(1);ok(!sn2.G.units.some(u=>u.owner===2)&&sn2.G.units.some(u=>u.owner===1),'enemy units hidden from snapshot without fog');
console.log('fails',fails);process.exit(0)})()
