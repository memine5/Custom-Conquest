// Request EF: declared battles no longer animate forever
const fs=require('fs');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const css=fs.readFileSync(__dirname+'/../src/css/020-turn-ui.css','utf8');
const rule=css.match(/\.declpulse\{[^}]*\}/)[0];
ok(!/infinite/.test(rule)&&/declPulse 1\.2s ease-out 1 both/.test(rule),'the declared-battle pulse plays once');
ok(/#declbat\.declstill \.declpulse/.test(css),'a still group does not replay it');
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
const D=w.RealmDebug(),G=D.G,C=D.cells;G.ph=2;
const land=C.map((c,i)=>i).filter(i=>!C[i].sea&&!C[i].cap&&!C[i].dungeon);
for(let b=0;b<3;b++)[1,2].forEach(o=>G.units.push({id:G.nid++,def:'foot',owner:o,at:land[b*3],hp:1,left:0}));
D.api.render();
const n0=w.document.getElementById('declbat');ok(!!n0&&n0.querySelectorAll('.declpulse').length===3,'three declared battles are drawn');
const p0=n0.querySelector('.declpulse');
D.api.render();ok(w.document.getElementById('declbat')===n0&&n0.querySelector('.declpulse')===p0,'a repeat render keeps the same picture');
const svg=w.document.getElementById('map');const extra=w.document.createElementNS('http://www.w3.org/2000/svg','g');svg.appendChild(extra);
D.api.render();const n1=w.document.getElementById('declbat');ok(n1===n0&&n1===svg.lastChild&&/declstill/.test(n1.getAttribute('class')||''),'moved back on top without replaying');
}catch(e){fails++;console.log('ERR',e&&e.stack||e)}
console.log('fails',fails);process.exit(fails?1:0)})();
