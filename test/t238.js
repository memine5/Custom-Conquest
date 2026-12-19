// Request GE: homeland scenery per deck (maGlyph, castle and house themes)
const {JSDOM}=require('jsdom');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(require('./lib').html(),{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const A=w.RealmAJ,H=w.RealmHomeland,MADT=A.MADT;
const types=[...new Set(Object.values(MADT))];
ok(['beast','chord','eclipse','arcana'].every(d=>MADT[d]===d),'new decks have a scenery theme');
ok(MADT.pact==='pact'&&MADT.oath==='oath','Oath and Pact have a scenery theme');
function rng(seed){let a=seed;return()=>{a=(a*1664525+1013904223)%4294967296;return a/4294967296}}
for(const ty of types){
 let bad=0,drawn=0;
 for(let i=0;i<30;i++){const D={dk:'',lt:'',st:'',sl:'',ex:'',fl:'',tk:'',bn:'',x:[]};
  try{H.glyph(D,ty,50,50,1,rng(i+7));}catch(e){bad++;console.log(ty,e.message)}
  if(D.dk+D.lt+D.st+D.sl+D.ex+D.fl+D.tk+D.bn||D.x.length)drawn++;
  const all=D.dk+D.lt+D.ex+D.tk+D.x.map(q=>q.d).join('');if(/NaN|undefined/.test(all))bad++;}
 ok(!bad&&drawn===30,ty+' draws every time ('+drawn+'/30, bad '+bad+')');
}
// castle and house for every theme and level
const mk=(tag,at,par)=>{const e=w.document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in at)e.setAttribute(k,at[k]);if(par)par.appendChild(e);return e};
for(const ty of types){let bad=0;
 for(let lv=1;lv<=8;lv++){const g=mk('g',{});try{A.cityCastle(mk,g,{x:0,y:8,lv,th:ty,col:'#4a7dff'});A.cityHouse(mk,g,10,10,1,{th:ty,col:'#4a7dff'},rng(lv));}catch(e){bad++;console.log(ty,lv,e.message)}
  if(/NaN/.test(g.innerHTML))bad++}
 ok(!bad,ty+' castle and houses draw at levels 1-8');}
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
