// Request KS: wind tunnels = one main line inland per landmass with branches, slipstreams = one ring out at sea (or an open line), no web
const {JSDOM}=require('jsdom');
const w=new JSDOM(require('./lib').html(process.argv[2]),{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c)fails++;if(!c||!/^~/.test(m))console.log(c?'ok':'FAIL',m.replace(/^~/,''))};
setTimeout(()=>{try{
w.document.getElementById('m-sand').click();const D=()=>w.RealmDebug(),B=w.RealmMapStyles,M=w.RealmMS;
const T=['continent','ring','arch','twin','spine','cring','fjord','mirror'],SZ={2:'s',3:'s',4:'s',5:'m',6:'m',7:'l',8:'l'};let n=0,rings=0,lines=0,coast=0,main=0,lc=0,lm=0,slow=0,web=0,turn=15;
for(let seed=1;n<64;seed++)for(const t of T){const k=2+n%7;n++;try{B.build(t,SZ[k],k,seed*97+n)}catch(e){continue}
 const G=D().G,C=D().cells;G.milestone=true;G.off={};for(let i=1;i<9;i++)G.off[i]=i>k;G.turn=++turn;const id=t+' '+k+' seed '+(seed*97+n);
 const t0=Date.now(),L=M.edges().map(e=>e.slice()),S=M.slip().map(e=>e.slice());slow=Math.max(slow,Date.now()-t0);
 G.turn=++turn;ok(JSON.stringify([M.edges(),M.slip()])===JSON.stringify([L,S]),'~same result twice: '+id);
 const caps=C.map((c,i)=>c.cap&&c.cap<=k?i:-1).filter(i=>i>=0);
 const comp=E=>{const p={};const f=x=>p[x]===x?x:(p[x]=f(p[x]));E.forEach(e=>e.slice(0,2).forEach(x=>{if(p[x]===undefined)p[x]=x}));E.forEach(e=>p[f(e[0])]=f(e[1]));const V=Object.keys(p);return {V,f,roots:new Set(V.map(x=>f(+x))).size}};
 for(const [E,sea] of [[L,false],[S,true]]){if(!E.length)continue;
  ok(E.every(e=>C[e[0]].nb.includes(e[1])&&!!C[e[0]].sea===sea&&!!C[e[1]].sea===sea&&!C[e[0]].dungeon&&!C[e[1]].dungeon),'~'+id+': every step is over '+(sea?'sea':'land'));
  ok(new Set(E.map(e=>Math.min(e[0],e[1])+'-'+Math.max(e[0],e[1]))).size===E.length,'~'+id+': no step twice');
  const q=comp(E),loops=E.length-q.V.length+q.roots;if(loops>(sea?1:0))web++;
  // the main route alone: one piece per connected route, no forks
  const m=E.filter(e=>e[2]),dg={};m.forEach(e=>e.slice(0,2).forEach(x=>dg[x]=(dg[x]||0)+1));ok(Object.values(dg).every(x=>x<3),'~'+id+': the main route has no forks');if(m.length)ok(comp(m).roots<=q.roots,'~'+id+': one main route each');
  const near=x=>C[x].nb.some(y=>!!C[y].sea!==sea);Object.keys(dg).forEach(x=>{if(sea){main++;if(near(+x))coast++}else{lm++;if(near(+x))lc++}});
  if(sea){ok(q.roots===1,'~'+id+': one network at sea');loops?rings++:lines++}
  else{// capitals on one landmass are on one network
   const g={};C.forEach((c,i)=>{if(c.sea||c.dungeon||g[i]!==undefined)return;const Q=[i];g[i]=i;for(const x of Q)C[x].nb.forEach(y=>{if(!C[y].sea&&!C[y].dungeon&&g[y]===undefined){g[y]=i;Q.push(y)}})});
   caps.forEach(a=>caps.forEach(b=>{if(a<b&&g[a]===g[b])ok(q.V.includes(''+a)&&q.V.includes(''+b)&&q.f(a)===q.f(b),'~'+id+': capitals '+a+' and '+b+' are linked')}))}}}
ok(web===0,'never more than one loop at sea and none on land ('+web+' maps)');
ok(rings>lines,'rings '+rings+', open lines '+lines);
ok(coast/main<0.45,'of the ring only '+Math.round(100*coast/main)+'% lies beside a coast');
ok(lc/lm<0.5,'of the main line on land only '+Math.round(100*lc/lm)+'% lies beside the sea');
ok(slow<250,'slowest map '+slow+' ms (once per turn)');
const G=D().G;G.milestone=false;G.mev=null;ok(!M.edges().length&&!M.slip().length,'nothing without the modifier');
}catch(e){fails++;console.log('FAIL',e.stack)}console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)},900);
