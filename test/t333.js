// Request KM: figures stand in the middle of their space in rows by level, elites and bosses behind them; two sides share a space; attacks land after 1, 1.2 or 1.5 seconds; no mouths on the Blood screen
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2],{enh:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:false,media:q,addEventListener(){},addListener(){},removeEventListener(){}});w.console.error=()=>{}}}).window;await sleep(900);
w.document.getElementById('m-sand').click();await sleep(20);
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,draw=()=>D().api.render();G().fogOn=false;G().hideUnits=false;
const A=C.findIndex(c=>!c.sea&&!c.dungeon&&!c.cap),P=C[A].p;
const set=L=>{G().units=G().units.filter(u=>u.def==='castle');L.forEach(([def,o,n])=>{for(let i=0;i<(n||1);i++)G().units.push({id:G().nid++,def,owner:o,at:A,hp:1,left:3})});draw()};
const all=()=>[...w.document.querySelectorAll('.figtok[data-tok^="'+A+'|"]')],t=(o,d)=>all().find(e=>e.getAttribute('data-tok')===A+'|'+o+'|'+d),n=(e,a)=>+e.getAttribute('data-'+a);
const mid=e=>[n(e,'x'),(n(e,'ft')+n(e,'tp'))/2];
for(const d of ['foot','wizard','dragon','priest','monster']){set([[d,1]]);const m=mid(t(1,d));ok(Math.abs(m[0]-P[0])<1&&Math.abs(m[1]-P[1])<3,d+' alone stands in the middle '+[m[0]-P[0],m[1]-P[1]].map(x=>x.toFixed(1)))}
set([['priest',1],['foot',1,3],['wizard',1,2],['general',1]]);const f=['foot','wizard','priest','general'].map(d=>n(t(1,d),'ft'));ok(f[0]>f[1]&&f[1]>f[2]&&f[2]>f[3],'level 1 in front, then level 2, then level 3, then the elite: '+f.map(x=>(x-P[1]).toFixed(1)));
ok(all().map(e=>e.getAttribute('data-tok').split('|')[2]).join()==='general,priest,wizard,foot','those in front are drawn last');
const K=w.RealmFigures.kit();set([['general',1]]);ok(t(1,'general').__fig.z>.387*1.1,'elites are bigger');
/* any number of types */
const many=['foot','monster','fighter','wizard','rogue','siege','dragon','priest','storm','general','archmage','lich','hydra','raider'];let bad='';
for(let i=1;i<=many.length;i++){set(many.slice(0,i).map(d=>[d,1,2]));const L=all();if(L.length!==i)bad+=' '+i+':'+L.length;const xy=new Set(L.map(e=>Math.round(n(e,'x'))+','+Math.round(n(e,'ft'))));if(xy.size!==i)bad+=' same '+i;
 L.forEach(e=>{if(Math.abs(n(e,'x')-P[0])>32||n(e,'ft')-P[1]>42||n(e,'ft')-P[1]<-30)bad+=' '+i+e.getAttribute('data-tok')+[n(e,'x')-P[0],n(e,'ft')-P[1]].map(Math.round)})}
ok(!bad,'1 to 14 types are figures, each in its own place, all in the space'+bad);ok(all().pop().querySelectorAll('.fgn2').length===many.length-1,'the numbers of a crowd are written in front');
/* two sides */
set([['foot',1,3],['wizard',1],['general',1],['foot',2,4],['priest',2],['hydra',2]]);const a=all().filter(e=>/\|1\|/.test(e.getAttribute('data-tok'))),b=all().filter(e=>/\|2\|/.test(e.getAttribute('data-tok')));
ok(Math.max(...a.map(e=>n(e,'x')))<Math.min(...b.map(e=>n(e,'x')))&&a.every(e=>e.__fdir===1)&&b.every(e=>e.__fdir===-1),'two enemies: left and right, looking at each other');
ok(n(t(2,'foot'),'ft')>n(t(2,'priest'),'ft')&&n(t(2,'priest'),'ft')>n(t(2,'hydra'),'ft'),'each side has its own rows');
/* how fast */
const B=w.RealmFigBattle;bad='';const seen={};Object.keys(K.ATK).forEach(id=>{const U=K.UNITART[id];if(!U||!B.vs(id,{sh:'ram'}))return;const V=K.ATK[id].vs||[K.ATK[id]];V.forEach(v=>{const s=((U.ct?0:B.in)+v.hit)/B.quick(id,v),x=U.bs||id==='faceless'?1.5:U.e||U.ct?1.2:1;seen[x]=(seen[x]||0)+1;if(s>x+.01||s<x-.25)bad+=' '+id+' '+s.toFixed(2)})});
ok(!bad&&seen[1]>15&&seen[1.2]>8&&seen[1.5]>=19,'attacks land after 1, 1.2 or 1.5 seconds '+JSON.stringify(seen)+bad);
const ui=require('fs').readFileSync(__dirname+'/../docs/ui-art/ui-looks3.js','utf8');ok(!/bdmouth|maw\(|mouth\(/.test(ui),'no mouths on the Blood screen');
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
