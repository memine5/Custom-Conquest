// Request KE: everything that stands or lies on the painted map (998-map-things.js, 998-map-things-move.js). The canvas is a stand-in, so this checks WHAT is painted, not how it looks.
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
await start(3,{},'cont','m',['stone','smoke','stars']);
const T=w.RealmMapThings,MV=w.RealmMapMove;let G=D().G,c=D().cells;const render=()=>D().api.render(),L_=()=>T.st.L,all=()=>L_().ways.concat(L_().builds),of=k=>all().filter(x=>x.k===k);
ok(T.on(),'the things of the map are painted');G.traps=G.traps||[];
const late=function(){const D=w.RealmDebug(),G=D.G,c=D.cells,f=G.fx=G.fx||{},T=G.turn;
 const land=c.map((x,n)=>n).filter(n=>!c[n].sea&&!c[n].dungeon&&!c[n].cap),sea=c.map((x,n)=>n).filter(n=>c[n].sea&&c[n].nb.some(w=>!c[w].sea&&!c[w].dungeon));
 const used={},take=(L,k=1)=>{const o=[];for(const n of L){if(used[n]||c[n].cap!==undefined&&c[n].cap)continue;if(G.units.some(u=>u.at===n&&!u.dead))continue;used[n]=1;o.push(n);if(o.length>=k)break}return o};
 const near=(n,k,ok)=>{const o=[n];for(let i=0;i<o.length&&o.length<k;i++)for(const w of c[n=o[i]].nb)if(o.length<k&&!o.includes(w)&&ok(w))o.push(w);return o};
 const isL=w=>!c[w].sea&&!c[w].dungeon;
 // own some land
 [1,2,3,4].forEach(k=>{if(!c.some(x=>x.owner===k))return;let q=c.map((x,n)=>n).filter(n=>c[n].owner===k);q.slice().forEach(n=>c[n].nb.forEach(w=>{if(isL(w)&&!c[w].owner)c[w].owner=k}))});
 f.roads=[[],[],[],[],[]];[1,2].forEach(k=>{const cap=c.findIndex(x=>x.owner===k&&isL(c.indexOf(x)));const p=[cap];for(let i=0;i<6;i++){const w=c[p[p.length-1]].nb.find(z=>!p.includes(z)&&!c[z].dungeon);if(w===undefined)break;p.push(w)}f.roads[k]=p.slice(1).map((n,i)=>[p[i],n])});
 const own=c.map((x,n)=>n).filter(n=>c[n].owner===1&&isL(n));
 G.traps=G.traps||[];['sinkhole','brambles','ambush','gas','rot','ember','fumes','snare','eyes'].forEach((t,i)=>{const n=take(land)[0];G.traps.push({id:9000+i,t,o:1+i%2,at:n,hid:false})});
 const s=take(sea,3);['seamon','iceberg','hunted'].forEach((t,i)=>s[i]!==undefined&&G.traps.push({id:9100+i,t,o:1,at:s[i],hid:false}));
 f.wmk=[0,1,2].map(i=>({at:take(land)[0],t:T-i,o:1+i,c:12+i*9})).concat([{at:take(sea)[0],t:T,o:2,c:20}]);
 const L4=take(land,3);f.ign=(f.ign||[]).concat(L4.map(n=>({at:n,o:2,u:T+2})));
 const wa=take(land)[0],wb=c[wa].nb.find(isL);if(wb!==undefined)f.wall=[{a:wa,b:wb,o:3,u:T+2}];
 const rg=[...new Set(land.filter(n=>!c[n].owner).map(n=>c[n].reg))];f.scorch=[{r:rg[0],o:2,u:T+1,g:0,pd:{}}];f.fstorm=[{r:rg[1],o:2,u:T+1}];f.blz=[{r:rg[2],o:4,u:T}];
 f.gas=[{at:take(land)[0],o:1,t:T}];f.rot=[{at:take(land)[0],o:2,t:T}];
 f.iwall=[];[10,5,2].forEach((hp,i)=>{const a=c.findIndex((x,n)=>x.owner===1+i&&!x.cap&&isL(n)&&!used[n]);if(a<0)return;used[a]=1;f.iwall.push({id:8000+i,a,ns:c[a].nb.filter(w=>c[w].owner!==1+i&&!c[w].dungeon).slice(0,3),hp,o:1+i})});
 f.dome=[15,4].map((hp,i)=>{const a=c.map((x,n)=>n).filter(n=>c[n].owner===1+i&&isL(n)&&!c[n].cap).pop();return{id:8100+i,c:a,cells:[a].concat(c[a].nb.filter(w=>!c[w].dungeon)),hp,o:1+i}});
 [1,2,3].forEach(k=>{const l=c.map((x,n)=>n).filter(n=>c[n].owner===k&&isL(n)&&!c[n].cap);f.nb=f.nb||[];while(f.nb.length<5)f.nb.push(null);if(l.length<3)return;const a=l[2],q=near(a,5,w=>c[w].owner===k&&isL(w)&&!c[w].cap),st={};q.forEach((n,i)=>st[n]=['red','white','brown','neutron','nebula','hole'][(i+k)%6]);f.nb[k]={on:1,st,gd:0}});
 f.wsea=(f.wsea||[]);const sp=sea.filter(n=>c[n].nb.filter(isL).length>1);if(sp[0]!==undefined)f.wsea.push({cells:[sp[0]],o:1,u:T+4,kind:'ice',a:sp[0],b:sp[0]});if(sp[3]!==undefined){const l=c[sp[3]].nb.filter(isL);f.wsea.push({a:l[0],b:l[l.length-1],cells:[sp[3]],o:3,u:T+(sp[3]%2?0:1),kind:'root'})}
 G.win.m.koth=1;G.win.hill=take(land)[0];
 const fo=own[own.length>>1];G.units.push({id:7001,def:'fort',owner:1,at:fo,hp:2});
 return JSON.stringify([f.nb,f.iwall,rg.slice(0,3)])};

const f0=ML.full;late();render();G=D().G;const f=G.fx;
for(const k of ['road','roots','pontoon','wall','dome','fort','star','burn','firewall','burnt','fstorm','whisper','gas','rot','hill','trap','war'])ok(of(k).length,'painted: '+k+' '+of(k).length);
{const o=[['#roadlayer *','roads'],['#ponlayer *','pontoons'],['#fortlayer *','forts'],['#starlayer *','stars'],['.trapic','traps'],['.bdg','badges']];const left=o.filter(z=>d.querySelectorAll('#map '+z[0]).length).map(z=>z[1]+' '+d.querySelectorAll('#map '+z[0]).length);console.log('   old shapes left:',left.join(', ')||'none');ok(!left.some(x=>/roads|pontoons|stars/.test(x)),'the old drawings are not made')}
const wl=f.iwall.find(z=>of('wall').some(x=>x.c===z.a)),wa=of('wall').find(x=>x.c===wl.a);ok(wa&&wa.hp===wl.hp&&wa.mx>=10&&wa.cs.join()===''+wl.a,'a Wall with its HP');
ok(c[wl.a].mtt&&/HP/.test(c[wl.a].mtt.textContent),'and its hover text');
{const o=JSON.stringify(D().exportMap(true));ok(!/mtt/.test(o),'nothing of it is saved')}
for(let i=0;i<30&&(MV.st.L.length||d.querySelectorAll('.nmrun').length);i++)await wait(200);ok(!MV.st.L.length&&!d.querySelectorAll('.nmrun').length,'build-ups end, nothing keeps moving '+MV.st.L.length+' '+d.querySelectorAll('.nmrun').length);
// nothing changed
let p0=ML.part,f1=ML.full;for(let i=0;i<5;i++)render();ok(ML.part===p0&&ML.full===f1&&!MV.st.L.length,'nothing is painted when nothing changed');
// damage: a new look, nothing to play
wl.hp-=4;render();ok(ML.part>p0&&ML.full===f1&&of('wall').find(x=>x.c===wl.a).hp===wl.hp&&!MV.st.L.length,'damage: painted again, only that part, no build-up');
// gone
p0=ML.part;f.iwall=f.iwall.filter(z=>z!==wl);render();ok(ML.part>p0&&!of('wall').find(x=>x.c===wl.a)&&MV.st.L.length>0,'a destroyed Wall crumbles');await wait(1300);ok(!MV.st.L.length,'and is gone');
ok(!(c[wl.a].mtt&&/Wall \(/.test(c[wl.a].mtt.textContent)),'no hover text left');
// traps: only who may see them
const vis=(t,k)=>{D().api.setActing?D().api.setActing(k):0;return T.list().builds.some(x=>x.k==='trap'&&x.id==='trap:'+t.id)};
const free=c.findIndex((x,n)=>!x.sea&&!x.dungeon&&!x.cap&&!G.units.some(u=>u.at===n)&&!G.traps.some(t=>t.at===n));
G.traps=[{id:1,t:'ambush',o:2,at:free,hid:true},{id:2,t:'ambush',o:1,at:free,hid:true}];render();
ok(!of('trap').some(x=>x.id==='trap:1')&&of('trap').some(x=>x.id==='trap:2'),'a hidden trap of another player is not in the list, the own one is');
{const s=JSON.stringify(ML.sig)+JSON.stringify(all());G.traps=G.traps.filter(t=>t.id!==1);const a=ML.part;render();ok(JSON.stringify(ML.sig)+JSON.stringify(all())===s&&ML.part===a,'removing it changes nothing on this screen')}
f.trail=[{o:2,r:[free,c[free].nb[0]],t:G.turn}];render();ok(!of('trail').length,'nor the way of an enemy Infiltrator');f.trail=[{o:1,r:[free,c[free].nb[0]],t:G.turn}];render();ok(of('trail').length===1,'only the own way');f.trail=[];
// fog
G.fogOn=true;G.fog={rev:Array.from({length:9},()=>({}))};c.forEach((y,n)=>{if(y.owner===1){G.fog.rev[1][n]=1;y.nb.forEach(m=>G.fog.rev[1][m]=1)}});render();
{const hid=n=>ML.C[n].fog;const leak=all().filter(x=>!x.over&&x.k!=='slip'&&x.k!=='wind').filter(x=>['road','roots','pontoon','trail'].includes(x.k)?x.c.some((n,i)=>hid(n)&&(i+1>=x.c.length||hid(x.c[i+1]))&&(!i||hid(x.c[i-1]))):x.k==='wall'?hid(x.c)&&x.n.every(hid):x.cs.some(hid));ok(c.some((x,n)=>hid(n))&&!leak.length,'nothing under the fog is in the list '+JSON.stringify(leak.slice(0,2)));
 const e=c.findIndex((x,n)=>hid(n)&&!x.sea&&!x.dungeon&&x.nb.every(hid)),s=JSON.stringify(all().map(x=>x.sg));f.ign.push({at:e,o:2,u:G.turn+3});f.iwall.push({id:9,a:e,ns:c[e].nb.slice(0,2),hp:10,o:2});f.wmk.push({at:e,t:G.turn,o:2,c:20});G.traps.push({id:77,t:'ambush',o:2,at:e,hid:false});f.roads[2].push([e,c[e].nb[0]]);f.nb[2]&&(f.nb[2].st[e]='red');const a=ML.part;render();
 ok(JSON.stringify(all().map(x=>x.sg))===s&&ML.part===a,'new things in the fog paint nothing here')}
G.fogOn=false;render();
// map events and lairs
const E=w.RealmMapEvents,bad=[];for(const id of Object.keys(E.mark)){try{E.init();G.mev.nx=Object.assign({id,from:G.turn+1,to:G.turn+5},E.mark[id]());render();const ch=of('chalk').length;G.mev.cur=Object.assign({},G.mev.nx,{from:G.turn,to:G.turn+4});G.mev.nx=null;if(E.start[id])E.start[id](G.mev.cur);E.sync();render();if(!ML.on||ML.bad)bad.push(id);console.log('   ',id,'chalk',ch,'|',[...new Set(all().filter(x=>x.over).map(x=>x.k))].join())}catch(e){bad.push(id+' '+e.message)}}
ok(!bad.length,'all map events, announced and running '+bad);
G.mev=null;render();ok(!all().some(x=>x.over),'and gone');
ok(!w.__errs.filter(e=>!/Not impl/.test(e)).length,'no errors '+w.__errs.slice(0,2));
// off and on in the middle
w.RealmMapLook.off();ok(!MV.st.L.length&&!T.st.L,'off');render();ok(all().length>10,'on again: '+all().length);
// cards that place something: only the build-up
ok(MV.placed({cid:'stone-build-wall',k:1})&&MV.placed({cid:'stars-wormhole',k:2})&&!MV.placed({cid:'spark-fireball',k:1}),'cards that place something skip the old picture');
await start(3,{bosses:true},'cont','l',['stone','spark','stars']);G=D().G;c=D().cells;
ok(G.bs&&of('lair').length===G.bs.lairs.filter(l=>l.cells.length).length,'lairs '+of('lair').length);
{const l=G.bs.lairs[0],u=G.units.find(u=>w.RealmBosses&&!u.dead&&/^boss/.test(u.def)&&l.cells.includes(u.at));if(u){u.dead=1;G.units=G.units.filter(x=>x!==u);l.resp=G.turn+5;render();const x=of('lair').find(x=>x.id==='lair:0');ok(x.away===5&&!x.fresh,'the boss is away: '+x.away)}else ok(0,'no boss')}
ok(!w.__errs.filter(e=>!/Not impl/.test(e)).length,'no errors '+w.__errs.slice(0,2));
console.log(fails?'FAILS '+fails:'PASS');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
