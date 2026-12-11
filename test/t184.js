// Request DL: Castle button without a chosen space = pick a space; Fortification only for Stone
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),B=w.RealmBuild;
let g=D.G;g.sandbox=false;g.ph=5;g.gold[1]=300;g.intro=g.intro||{};g.intro.dk=g.intro.dk||{};g.intro.dk[1]='spark';
w.document.getElementById('buybox')&&0;
D.perform&&0;
const own=D.cells.map((c,n)=>n).filter(n=>!D.cells[n].sea&&D.cells[n].owner===1&&!D.G.units.some(u=>u.def==='castle'&&u.at===n))[0];
// render once so the row exists
B.pick('fort');B.pick('fort');
const btns=()=>[...w.document.querySelectorAll('#buildrow button')].map(b=>b.textContent);
w.dispatchEvent(new w.Event('resize'));
const cb=[...w.document.querySelectorAll('#buildrow button')].find(b=>/Castle/.test(b.textContent));
ok(!!cb,'castle button in Build row: '+btns().join('|'));
ok(!btns().some(t=>/Fortification|Wall|Shield|Pontoon/.test(t)),'no constructions for a Spark player');
cb.click();
ok(B.caspk(),'castle button without a space starts the pick');
ok(!!w.document.getElementById('buildrow-h'),'hint shown under the row');
B.select(own);
const n=w.RealmDebug().G.units.filter(u=>u.def==='castle'&&u.owner===1).length;
ok(!B.caspk()&&n===2,'clicking an owned space places the Castle ('+n+')');
// a refused Castle click says why right under the Build row
{const g2=w.RealmDebug().G;g2.gold[1]=0;B.pick('fort');B.pick('fort');
const cb2=[...w.document.querySelectorAll('#buildrow button')].find(b=>/Castle/.test(b.textContent));cb2.click();
const hn=w.document.getElementById('buildrow-h');ok(hn&&/afford/.test(hn.textContent),'a refused Castle click explains why under the row: '+(hn&&hn.textContent));}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
