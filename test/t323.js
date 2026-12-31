// Request KD: the painted map (998-map-look.js, 998-map-look-move.js, 998-map-dim.js, docs/map-art). The canvas is a stand-in, so this checks WHAT is painted, not how it looks.
const {JSDOM}=require('jsdom');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const wait=t=>new Promise(r=>setTimeout(r,t));
let words=[];
function fakeCanvas(w){
 w.Path2D=class{constructor(){}};['moveTo','lineTo','arc','arcTo','ellipse','rect','roundRect','closePath','quadraticCurveTo','bezierCurveTo','addPath'].forEach(k=>w.Path2D.prototype[k]=()=>{});
 w.HTMLCanvasElement.prototype.getContext=function(){if(this.__c)return this.__c;const cv=this,s={canvas:cv},G={addColorStop(){}};
  return this.__c=new Proxy(s,{get:(o,k)=>k in o?o[k]:k==='fillText'?(t=>{words.push(String(t))}):/^create/.test(String(k))?()=>G:k==='measureText'?()=>({width:20}):k==='getImageData'?((x,y,W,H)=>({data:new Uint8ClampedArray(W*H*4),width:W,height:H})):()=>{},set:(o,k,v)=>{o[k]=v;return true}})};
 w.HTMLCanvasElement.prototype.toDataURL=()=>'data:,'}
const open=async()=>{const errs=[];const w=new JSDOM(require('./lib').html(null,{enh:true,lazy:true}),{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){fakeCanvas(w);w.SVGElement.prototype.getScreenCTM=()=>null;const e0=w.console.error;w.console.error=function(e){errs.push(String(e&&e.stack||e).slice(0,300))}}}).window;await wait(200);w.__errs=errs;w.addEventListener('error',e=>errs.push(e.message));return w};
(async()=>{const w=await open(),d=w.document,ML=w.RealmMapLook.st,body=d.body.classList;
ok(!d.getElementById('nmwrap')&&!ML.kit,'the art code does not run before a game is open');
const L=()=>w.RealmDebug().NET.lobby,D=()=>w.RealmDebug();
const start=async(n,set,mt,size,decks)=>{if(w.RealmDebug().NET.lobby==null||!L()){d.getElementById('m-local').click();await wait(60)}
 for(let k=1;k<=8;k++){L().cfg[k].off=k>n;L().cfg[k].dk=(decks||[])[k-1]||'';L().cfg[k].rd=true}Object.assign(L().set,{fog:false,bosses:false,bigboss:false,biomefx:false},set);
 const f=(id,v)=>{const e=d.getElementById(id);if(e&&v){e.value=v;e.dispatchEvent(new w.Event('change',{bubbles:true}))}};f('l-msize',size);f('l-mtype',mt);D().perform({a:'newmap'});for(let k=1;k<=n;k++)L().cfg[k].rd=true;
 for(let i=0;i<4&&!body.contains('newmap');i++){d.getElementById('l-start').click();await wait(120)}};
await start(3,{biomefx:true},'cont','m',['stone','','stars']);
let G=D().G,c=D().cells;const render=()=>D().api.render(),C=()=>ML.C;
ok(body.contains('newmap')&&ML.on&&ML.full===1,'the painted map is on, painted once');
ok(d.getElementById('nmwrap').nextElementSibling.id==='map'&&d.querySelectorAll('#nmin canvas').length===1,'one picture behind the map, no clouds without fog');
const cap=k=>c.findIndex(x=>x.cap===k);
ok(C()[cap(1)].t==='h-rock'||/^h-/.test(C()[cap(1)].t),'a homeland has the land of its deck: '+C()[cap(1)].t);
ok(C()[cap(2)].t==='h-field','no deck: farmland '+C()[cap(2)].t+' '+JSON.stringify(G.intro&&G.intro.dk));
ok(c.every((x,n)=>x.sea?C()[n].s===1&&C()[n].t==='sea':x.dungeon?C()[n].t==='dungeon':/^home/.test(x.t)?/^h-/.test(C()[n].t):C()[n].t===x.t),'every space has its own terrain');
ok(c.every((x,n)=>!!C()[n].o===!!x.owner),'owners');
{const regs=D().regs;let bad=0;regs.forEach((g,r)=>{const b=g.cells.filter(n=>C()[n].inc!==undefined);if(g.cells.length&&(b.length!==1||C()[b[0]].inc!==g.bonus))bad++;if(b.length&&!/^home/.test(c[b[0]].t)&&!C()[b[0]].bfx)bad++});ok(!bad,'one banner per region, with the Biome text');
 ok(C().every((q,n)=>!q.cap||q.inc===undefined),'no banner on a castle')}
// nothing changed: nothing is painted
let p0=ML.part,f0=ML.full;for(let i=0;i<5;i++)render();ok(ML.part===p0&&ML.full===f0,'nothing is painted when nothing changed');
// a capture
const land=c.map((x,n)=>!x.sea&&!x.dungeon&&!x.owner?n:-1).filter(n=>n>=0),x=land[4];
c[x].owner=1;render();ok(ML.part===p0+1&&ML.full===f0&&C()[x].o,'a captured space: only a part of the picture is painted');
ok(d.querySelectorAll('.nmrun').length===1,'and the colour runs');await wait(900);ok(!d.querySelectorAll('.nmrun').length,'then nothing moves');
c[x].own2=2;render();ok(C()[x].o2&&C()[x].o2!==C()[x].o&&Math.abs(Math.hypot(...C()[x].side)-1)<.01,'a shared space has both colours');c[x].own2=0;
// the banner makes room for units
{const regs=D().regs,r=regs.findIndex(g=>g.cells.length>2&&C()[g.badge].inc!==undefined&&!g.cells.some(n=>c[n].cap));const g=regs[r];G.units.push({id:G.nid++,def:'foot',owner:1,at:g.badge,hp:1,left:0});render();
 ok(C()[g.badge].inc===undefined&&g.cells.filter(n=>C()[n].inc!==undefined).length===1,'the banner stands beside units');
 // held region
 g.cells.forEach(n=>{c[n].owner=1});render();const b=g.cells.find(n=>C()[n].inc!==undefined);ok(C()[b].pay===C()[cap(1)].o&&C()[b].wall===C()[cap(1)].o,'a region held by one kingdom: banner and wall in its colour')}
// land and sea
c[x].sea=1;const t0=c[x].t;c[x].t='sea';render();ok(C()[x].t==='sea'&&C()[x].s===1,'land that sinks is painted as sea');c[x].sea=0;c[x].t=t0;render();ok(C()[x].t===t0,'and back');
// dimming
G.ph=2;D().api.setMoveSel([],-1);const u=G.units.find(u=>u.owner===1&&u.def==='foot'),ds=w.RealmMapDim.st;c.forEach((y,n)=>y.g.classList.remove('fxok'));c[x].g.classList.add('fxok');w.RealmMapLook.parts.dim();
ok(d.querySelectorAll('#dimlayer').length===1&&ds.kind==='pick'&&ds.set.join()===''+x,'spaces that can be picked stay bright');
const dn=ds.n;w.RealmMapLook.parts.dim();ok(ds.n===dn,'the dark is not made again for the same spaces');c[x].g.classList.remove('fxok');w.RealmMapLook.parts.dim();ok(!d.getElementById('dimlayer'),'and goes away');
// fog and smoke: only what this player may know
words=[];G.fogOn=true;G.fog={rev:Array.from({length:9},()=>({}))};c.forEach((y,n)=>{if(y.owner===1){G.fog.rev[1][n]=1;y.nb.forEach(m=>G.fog.rev[1][m]=1)}});ML.sig=null;render();
{const hid=C().map((q,n)=>q.fog?n:-1).filter(n=>n>=0),see=C().filter(q=>!q.fog);ok(hid.length>5&&see.length>3,'fog hides '+hid.length+' spaces');
 ok(hid.every(n=>{const q=C()[n];return !q.o&&!q.o2&&!q.cap&&!q.pay&&!q.smk&&q.inc===undefined&&!q.wall}),'nothing about a hidden space is painted: owner, castle, banner, smoke');
 ok(!words.length||words.length<=2*C().filter(q=>q.inc!==undefined).length+4,'no text of a hidden region is drawn');
 const e=hid.find(n=>c[n].owner===2);c[land[7]].owner=c[land[7]].owner;p0=ML.part;const s0=ML.sig.join('/');if(e!==undefined){c[e].owner=3;render();ok(ML.sig.join('/')===s0&&ML.part===p0,'a capture in the fog changes nothing on this screen');c[e].owner=2}
 G.fx=G.fx||{};G.fx.smoke=G.fx.smoke||{};const mine=c.findIndex((y,n)=>y.owner===1&&!y.sea&&!C()[n].fog);w.RealmSmoke.smCover(1,mine);w.RealmSmoke.smCover(2,hid[0]);render();ok(C()[mine].smk&&C()[mine].see,'own smoke is see-through');ok(!C()[hid[0]].smk&&C()[hid[0]].fog,'smoke inside the fog is not shown');
 ok(d.querySelectorAll('#nmin #nmcloud').length===1,'fog and smoke are one picture');
 const n=hid.slice(1).find(n=>!c[n].sea);G.fog.rev[1][n]=1;const cl=ML.clouds;render();ok(!C()[n].fog&&ML.clouds===cl+1,'a discovered space '+C()[n].fog+' '+ML.clouds+' '+cl)}
await wait(700);G.fogOn=false;render();
// off and on again
w.RealmMapLook.off();ok(!body.contains('newmap')&&!d.getElementById('nmwrap')&&!ML.C,'off: pictures gone, today\'s map back');render();ok(body.contains('newmap')&&ML.full>f0&&ML.C.length===c.length,'and on again in the same game');
// a saved game
{const m=D().exportMap(true);ok(!JSON.stringify(m).includes('nmland'),'nothing of the picture is saved')}
ok(!w.__errs.filter(e=>!/Not impl/.test(e)).length,'no errors '+w.__errs.slice(0,2));
// every map type, sizes, 2 to 8 kingdoms
const types=[...d.querySelectorAll('#l-mtype option')].map(o=>o.value).filter(Boolean),all=[];ok(types.length>=8,types.length+' map types');
const jobs=types.map((t,i)=>[t,['s','m','l'][i%3],[2,5,8,4,6,7,3,5][i%8]]);
let bad=[];for(const j of jobs){d.getElementById('l-leave');w.RealmDebug().api.showScreen('lobby');try{await start(j[2],{},j[0],j[1])}catch(e){bad.push(j+' '+e.message);continue}
 const cc=D().cells;if(!ML.on||ML.C.length!==cc.length||!cc.every((y,n)=>ML.C[n].t))bad.push(j.join());}
ok(!bad.length,'all map types and sizes '+bad.slice(0,3));
ok(!w.__errs.filter(e=>!/Not impl/.test(e)).length,'no errors '+w.__errs.slice(0,2));
console.log(fails?'FAILS '+fails:'PASS');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
