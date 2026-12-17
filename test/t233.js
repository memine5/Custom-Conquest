// Request FT: Chord, Arcana and Eclipse have their own colours; Eclipse draw and discard are tarot cards (sun/moon, swapped at Night).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const L0=w.RealmCards.get(),decks=(L0.decks&&L0.decks.length?L0.decks:w.RealmCards.builtin().decks);
const col=d=>{const m=/^#(..)(..)(..)$/.exec(d.color||'');return m?[1,2,3].map(i=>parseInt(m[i],16)):null};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const by=id=>decks.find(d=>d.id===id);
ok(decks.length>=15,'deck list has '+decks.length+' decks');
ok(by('chord').color==='#8be04e'&&by('arcana').color==='#3d35c8'&&by('eclipse').color==='#8a1450','new colours are set');
for(const id of ['chord','arcana','eclipse']){const me=col(by(id));let min=999,who='';decks.forEach(d=>{if(d.id===id||!col(d))return;const x=dist(me,col(d));if(x<min){min=x;who=d.id}});ok(min>=70,id+' is far from every other deck colour (closest '+who+' '+min.toFixed(0)+')')}
const R=w.RealmEclipseFx;
const sun=R.ecTarot('sun',false,150,210),moon=R.ecTarot('moon',false,150,210),sunN=R.ecTarot('sun',true,150,210),moonN=R.ecTarot('moon',true,150,210);
ok(sun.kind==='sun'&&moon.kind==='moon'&&/<svg/.test(sun.svg)&&/ecrays/.test(moon.svg),'tarot backs are SVG with turning rays');
ok(sun.pal.bg0!==sunN.pal.bg0&&moon.pal.hi!==moonN.pal.hi,'Day and Night change the palette');
// the viewer's own track decides the side
const D=w.RealmDebug();D.perform({a:'deck',deck:'eclipse'});
const G=D.G;G.fx=G.fx||{};G.fx.ec=G.fx.ec||{};const ECS=[0,1,2,3,4,5,6,7];const setV=v=>ECS.forEach(i=>{G.fx.ec[i]={on:1,v:v,wt:0,lt:0,ul:{t:0,n:0}}});setV(2);
ok(R.ecNight()===false,'Day when the track is above 0');
setV(-2);ok(R.ecNight()===true,'Night when the track is below 0');
// both animations run
function layer(){const L=w.document.createElement('div');L.className='dfx';w.document.body.appendChild(L);return L}
w.Element.prototype.animate=w.Element.prototype.animate||function(){return {cancel(){},finished:Promise.resolve()}};
for(const v of [2,-2]){setV(v);
 const L=layer();R.eclipseDrawFx(L,150,210,2100);
 ok(L.querySelectorAll('svg').length>=2,'draw builds the tarot back and the ray burst at '+(v>0?'Day':'Night'));
 const L2=layer(),c=w.document.createElement('div');L2.appendChild(c);
 const A=(e,kf,o)=>{o.fill='both';return e.animate(kf,o)},E=(cls,css)=>{const e=w.document.createElement('i');e.className=cls;e.style.cssText=css;L2.appendChild(e);return e};
 const T=R.eclipseDisc(c,L2,150,210,A,E);
 ok(T===1500&&L2.querySelectorAll('svg').length>=2,'discard builds the tarot back and returns 1500 ms at '+(v>0?'Day':'Night'));
 const sv=L.querySelector('svg').innerHTML,sv2=L2.querySelector('svg').innerHTML;
 ok((v>0?/#f6c860/.test(sv)&&/#cfd6ee/.test(sv2):/#f4f7ff/.test(sv)&&/#c8b78a/.test(sv2)),'draw shows the '+(v>0?'sun':'moon')+' card and discard the '+(v>0?'moon':'sun')+' card');
}
// FU: the Eclipse map pictures use the tarot palettes (crimson-gold by Day, silver-indigo at Night) and get a tarot ring at Medium and Big
const MP=w.RealmEclipseMapFx,F=w.RealmFx.FXKIT,NSx='http://www.w3.org/2000/svg';
function paint(cid,night,t){w.RealmFxTier.setT(t);const g=w.document.createElementNS(NSx,'g');const an=(e,kf,o)=>({cancel(){}});MP.picts[cid](g,50,50,an,{x:{n:night?1:0}},false);w.RealmFxTier.setT(0);return g.innerHTML}
for(const cid of ['eclipse-watchfire','eclipse-harvest-moon','eclipse-solar-flare']){
 const d=paint(cid,false,2),n=paint(cid,true,2);
 ok(!/#f2b050|#4a5aa8|#8fa3e8/i.test(d+n),cid+' has no old gold/blue');
 ok(/#d6405a|#f6c860/i.test(d),cid+' Day is crimson-gold');
 ok(/#9aa6d8|#eef2ff/i.test(n),cid+' Night is silver-indigo');
}
const p1=paint('eclipse-tide-of-time',false,1),p2=paint('eclipse-tide-of-time',false,2),p3=paint('eclipse-tide-of-time',true,3);
ok(p2.length>p1.length&&p3.length>p1.length,'the tarot ring is added from Medium up');
// FV: Arcana discard = a mote of light that flies into the mana bar
const AR=w.RealmArcanaFx;
function dl(){const L=w.document.createElement('div');L.className='dfx';w.document.body.appendChild(L);const c=w.document.createElement('div');L.appendChild(c);return [L,c]}
const calls=[];const A2=(e,kf,o)=>{calls.push({e,kf,o});return {cancel(){}}},E2=(cl,css,tx)=>{const e=w.document.createElement('i');e.className=cl;e.style.cssText=css;if(tx)e.textContent=tx;calls.L.appendChild(e);return e};
{const [L,c]=dl();calls.L=L;const T=AR.arcanaDisc(c,L,130,150,A2,E2);ok(T===1700,'Arcana discard lasts 1700 ms (no bar)');ok(L.querySelectorAll('i').length>=7,'mote and trail are built')}
{const mb=w.document.createElement('div');mb.id='manabar';mb.innerHTML='<span class="arm"></span>';w.document.body.appendChild(mb);
 mb.querySelector('.arm').getBoundingClientRect=()=>({left:600,top:500,width:200,height:20,right:800,bottom:520});
 const [L,c]=dl();L.getBoundingClientRect=()=>({left:100,top:100,width:130,height:150,right:230,bottom:250});calls.length=0;calls.L=L;
 const T=AR.arcanaDisc(c,L,130,150,A2,E2);ok(T===1700,'discard with a bar lasts 1700 ms');
 const fl=calls.filter(x=>Array.isArray(x.kf)&&x.kf.length>=6);
 const last=fl.length&&fl[0].kf[fl[0].kf.length-1].transform;
 ok(fl.length>=1&&/translate/.test(String(last)),'the mote flight ends with a move to the bar: '+last);
}
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
