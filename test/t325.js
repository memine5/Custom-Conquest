// Animal spirits: allied guardians of the Beast deck are one of four spirits with Enhanced visuals; dungeon guardians and the pack of the Beast boss are not
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2],{enh:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const errs=[];
const page=async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:false,media:q,addEventListener(){},addListener(){},removeEventListener(){}});w.console.error=(...a)=>errs.push(String(a[0]))}}).window;await sleep(60);return w};
(async()=>{try{
const w=await page();w.document.getElementById('m-sand').click();await sleep(20);
const D=()=>w.RealmDebug(),G=()=>D().G,C=()=>D().cells,F=w.RealmFigures,draw=()=>D().api.render();
const add=(def,at,o,n=1,x)=>{const r=[];for(let i=0;i<n;i++){const u=Object.assign({id:G().nid++,def,owner:o,at,hp:1,left:3},x);G().units.push(u);r.push(u)}return r};
const clr=()=>{G().units=G().units.filter(u=>u.def==='castle')};G().fogOn=false;
const tok=(at,o,d)=>w.document.querySelector('[data-tok="'+at+'|'+o+'|'+d+'"]');
const land=C().map((c,i)=>i).filter(i=>!C()[i].sea&&!C()[i].dungeon&&!C()[i].cap),A=land[3],sea=C().findIndex(c=>c.sea);
ok(w.RealmEnhanced.on(),'the switch is on');
const K=F.kit(),B=w.RealmBeast,SP=[...K.SPIRITS];ok(SP.join()==='swolf,sbear,sjaguar,seagle','four spirits: wolf, bear, jaguar, eagle');
SP.forEach(id=>ok(K.ATK[id]&&K.DEFN[id]&&K.DIE[id]&&K.MOVE[id]&&K.COME[id]&&F.box[id],id+' has all its moves'));
const N={};let keep=true;for(let i=0;i<80;i++){const u=B.spawn(1,A),a=F.guard(u);N[a]=(N[a]||0)+1;if(F.guard(JSON.parse(JSON.stringify(u)))!==a)keep=false}
ok(keep&&SP.every(id=>N[id]>=8)&&Object.keys(N).length===4,'every guardian of the deck is a spirit, all four come up, each keeps its look '+JSON.stringify(N));
ok(G().fx.rcq.length===30&&G().fx.rcq.every(e=>e.def==='guardian'&&e.fig),'their arrival is noted, at most 30 notes');
clr();const tame=B.spawn(1,A,{dice:[20],odice:[20],gk:'tough'});ok(SP.includes(F.guard(tame))&&tame.gk==='tough','a tamed guardian becomes a spirit and keeps its keyword');
const f=u=>F.of(u,u.owner,'guardian');ok(f(tame).col===F.of({id:1,def:'foot',owner:1,at:A},1,'foot').col&&f(tame).ring===f(tame).col,'in the colour of its kingdom');
const s6=Object.assign({},tame,{dice:[6],full:[6]});ok(f(s6).z<f(tame).z&&f(s6).id===f(tame).id,'the highest die only sets the size');
for(let i=0;i<40;i++){const u={id:2000+i,def:'guardian',owner:9,at:A,dice:[8],full:[8]};if(SP.includes(F.guard(u))){ok(false,'a dungeon guardian is a spirit');break}}
ok(F.guard({id:5,def:'guardian',owner:1,ag:1,pk:1})==='gwolf','the pack of the Beast boss stays Dire Wolves');
draw();const im=tok(A,1,'guardian');ok(im&&im.__fig&&SP.includes(im.__fig.id),'the map shows the spirit');
const cr=F.of(Object.assign({},tame,{owner:9}),9,'guardian');ok(cr.col===K.GNEU&&SP.includes(cr.id),'without a master it is grey');
ok(!errs.filter(e=>!/Not impl/.test(e)).length,'no errors '+errs.filter(e=>!/Not impl/.test(e)).slice(0,2));
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
