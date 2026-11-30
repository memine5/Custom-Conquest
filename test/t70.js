const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-local').click();for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}try{w.RealmDebug().G.autoSkip=false}catch(e){}
const D=w.RealmDebug(),A=D.api,G=D.G,C=D.cells;
D.perform({a:'next'});
const set=(k,...es)=>{G.tr.hand[k]=es};
const mu=(def,o,at,x={})=>{const u=Object.assign({id:G.nid++,def,owner:o,at,hp:1,left:0},x);G.units.push(u);return u};
const free=C.map((c,n)=>n).filter(n=>!C[n].sea&&!C[n].dungeon&&!C[n].cap&&![n,...C[n].nb].some(z=>G.units.some(u=>u.at===z)));
const X=free[0];
// pile hidden to guests
const H=w.RealmIllusion().hidSweep;
const far=free.find(n=>!C[X].nb.includes(n)&&n!==X&&!C[n].nb.some(m=>C[X].nb.includes(m)));
const hu=mu('foot',3,X,{hid:true});H();ok(hu.hid,'hidden with no enemies near');
const e=mu('foot',1,far);H();ok(hu.hid,'distant enemy does not reveal');
e.at=C[X].nb.find(n=>!C[n].sea);H();ok(!hu.hid,'adjacent enemy reveals');
const a=mu('foot',3,X,{hid:true,hidx:1});H();ok(a.hid,'ambush unit stays hidden next to enemy');
const ph=mu('foot',3,X,{ph:1});const s=mu('foot',3,X,{hid:true,ilc:ph.id});H();ok(s.hid,'linked unit ignores adjacency while copy lives');
ph.dead=true;H();ok(!s.hid&&(G.ilpf||[]).some(p=>p.at===X),'linked unit revealed with puff when copy dies');
{const FX=w.RealmIllusion().FX;const Y=free.find(n=>n!==X&&!C[X].nb.includes(n));const cs=mu('castle',3,Y,{ofo:2});mu('foot',3,X);mu('foot',3,X);const r=FX['blood-blood-gate'](3,{at:X,to:Y});ok(/captured/.test(r),'blood gate refuses captured castle: '+r);cs.ofo=3;const r2=FX['blood-blood-gate'](3,{at:X,to:Y});ok(r2==='','blood gate works on own castle: '+r2);}
console.log('fails',fails,errs.join(';'));process.exit(fails?1:0)})();
