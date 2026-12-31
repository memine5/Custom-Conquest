// Request KJ: new card effects on the map: every card of the finished decks is played on real maps (many, few and no targets, coast, several stacks) and its scene is drawn without an error on real, visible spaces and ends cleanly; signs stay while the effect lasts; nothing hidden is told; the switch
const {JSDOM}=require('jsdom');
let fails=0,said=0;const ok=(c,m)=>{if(!c){fails++;if(said++<40)console.log('FAIL',m)}else if(m)console.log('ok',m)};
const errs=[],wait=ms=>new Promise(r=>setTimeout(r,ms));
const DECKS=['sleet','stone','smoke','spark','nature'];
const ctx=()=>new Proxy({},{get:(o,k)=>k in o?o[k]:k==='measureText'?(s=>({width:String(s).length*7,fontBoundingBoxAscent:9,fontBoundingBoxDescent:3})):/Gradient|Pattern/.test(k)?(()=>({addColorStop(){}})):k==='getTransform'?(()=>({a:1,b:0,c:0,d:1,e:0,f:0})):k==='getImageData'?((x,y,w,h)=>({data:new Uint8ClampedArray(4*w*h)})):k==='canvas'?{width:10,height:10}:()=>{},set:(o,k,v)=>{o[k]=v;return true}});
async function page(opt){const w=new JSDOM(require('./lib').html(process.argv[2],opt),{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:false,media:q,addEventListener(){},addListener(){},removeEventListener(){}});w.HTMLCanvasElement.prototype.getContext=function(){if(!this.__c){this.__c=ctx();this.__c.canvas=this}return this.__c};w.HTMLCanvasElement.prototype.toDataURL=()=>'data:,';w.SVGElement.prototype.getScreenCTM=()=>({a:1,b:0,c:0,d:1,e:0,f:0});w.Path2D=function(){return ctx()};w.console.error=(...a)=>errs.push(String(a[0])+(process.env.WHY?a[0]&&a[0].stack:''))}}).window;
await wait(120);w.document.getElementById('m-local').click();const L=w.RealmDebug().NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>2;Object.assign(L.set,{bosses:false,bigboss:false,fog:false});w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();const k=w.document.querySelector('#intro .iskip');if(k)k.click();return w}
// a homeland with many stacks, an enemy next to it, ships, a castle and a Fortification; full = false: hardly anything there
function board(w,full){const D=w.RealmDebug(),G=D.G,C=D.cells,Z=w.RealmSim(),cap=C.findIndex(c=>c.cap===1),isl=n=>!C[n].sea&&!C[n].dungeon;G.units=G.units.filter(u=>u.def==='castle'||u.def==='guardian');
const put=(def,o,at,n)=>{if(at===undefined)return;for(let i=0;i<(n||1);i++)G.units.push({id:G.nid++,def,owner:o,at,hp:(Z.def(def)||{}).hp||1,left:2})};
const near=C[cap].nb.filter(isl),r2=[...new Set(near.flatMap(n=>C[n].nb))].filter(n=>isl(n)&&n!==cap&&!near.includes(n)&&!C[n].cap),T=r2.find(n=>C[n].nb.some(x=>near.includes(x))),T2=r2.find(n=>n!==T&&C[n].nb.includes(T)),Q=C[T].nb.find(x=>near.includes(x)),S=[...new Set(near.concat(cap,r2).flatMap(n=>C[n].nb))].filter(n=>C[n].sea);
near.concat(r2,S).forEach(n=>C[n].owner=1);[T,T2].forEach(n=>{if(n!==undefined)C[n].owner=2});put('foot',2,T,3);put('foot',1,Q,3);put('foot',1,cap);
if(full){put('wizard',2,T);put('siege',2,T2);put('foot',2,T2,4);put('wizard',1,Q,2);put('fighter',1,Q);put('siege',1,Q);const o=near.filter(n=>n!==Q);put('storm',1,o[0]);put('dragon',1,o[0]);put('foot',1,o[1],8);put('castle',1,o[1]);put('fort',1,r2.find(n=>C[n].owner===1));S.slice(0,3).forEach(n=>put('warship',1,n));put('warship',2,S[4])}
return{cap,Q,T,T2,S,near,r2}}
// legal picks for a card
function picks(w,id){const Z=w.RealmSim(),spec=Z.specOf(id,1)||[],out=[];const go=(i,p)=>{if(out.length>6)return;if(i>=spec.length)return void out.push(p);let o=[];try{o=Z.fxOpts(1,spec[i],id,p)||[]}catch(e){}if(!o.length)return go(i+1,p);o=o.map(x=>x[0]);[o[0],o[o.length>>1]].filter((v,j,a)=>a.indexOf(v)===j).forEach(v=>go(i+1,Object.assign({},p,{[spec[i]]:v})))};go(0,{});return out}
(async()=>{try{
let played={},drawn=0,none={},t0=Date.now();
for(let m=0;m<2;m++){const w=await page({enh:true,scene:true}),D=w.RealmDebug(),G=()=>D.G,C=D.cells,R=w.RealmCardScenes,PH=w.RealmSim().PH;
if(!m){ok(R.on(),'on at the start');ok(!!w.document.getElementById('m-settings'),'Settings are there')}
const B=board(w,!m);D.api.render();const base=JSON.stringify(G()),own=C.map(c=>c.owner),back=()=>{const o=JSON.parse(base);Object.keys(G()).forEach(k=>delete G()[k]);Object.assign(G(),o);C.forEach((c,i)=>c.owner=own[i]);R.st.run.slice().forEach(R.stop);R.st.dec={};R.st.err=null};
const look=(W,id,why)=>{ok(!R.st.err,'');if(R.st.err)console.log(id,why,R.st.err.stack.split('\n').slice(0,3).join(' '));R.st.err=null;if(!W)return false;W.L.forEach(p=>{const s=R.scene(W.fx,W.C,W.row,p.X,p.m,{});Object.keys(p.m).forEach(n=>{if(!C[p.m[n]])ok(false,id+' '+why+': space '+p.m[n])});[0,.2,.4,.6,.8,1].forEach(u=>R.draw(s,ctx(),s.T*u));ok(s.hit>0&&s.hit<=s.T,'');if(!(s.B.every(isFinite)))ok(false,id+' '+why+': its place is '+s.B);drawn++});return true};
for(const c of w.RealmCards.get().cards.filter(c=>DECKS.includes(c.deck))){const tr=R.trap(c.id);back();let r='?';const g=G(),f=g.fx=g.fx||{},ph=c.phase==='Any'?'Move':c.phase,late=/vines|smoul|trail/.test(c.id);
g.gold[1]=99;g.ph=PH.indexOf(ph);if(ph==='Move')g.ms='move';if(c.deck==='smoke'){f.smoke={};[B.Q,B.near[1]].forEach(n=>f.smoke[n]={o:1,ow:1,rv:{}})}if(c.deck==='spark')f.ign=[B.Q,B.near[1]].map(n=>({at:n,o:1,u:g.turn+3}));if(c.deck==='stone'){f.iwall=[{id:g.nid++,a:B.Q,ns:[B.T],hp:10,o:1}];f.build=[0,1]}
f.capt={t:g.turn,by:[[],late?[B.Q,B.near[1]]:B.r2.filter(n=>C[n].owner===1).slice(0,3),[]]};if(late)C[B.T].owner=1;if(ph==='Conquest')C.forEach((x,i)=>{if(B.r2.includes(i)&&i!==B.T&&i!==B.T2)x.owner=0});if(/drowned/.test(c.id))C.forEach(x=>{if(x.sea)x.owner=0});
if(ph==='Combat')g.units.forEach(u=>{if(u.at===B.Q&&u.owner===1){u.org=u.at;u.orgT=g.turn;u.at=B.T;u.moved=true;u.mv={s:++g.mvseq,r:[B.Q,B.T]}}});
D.api.render();if(ph==='Combat')D.api.startBattles();R.st.err=null;const log=R.st.log.length;
for(const p of picks(w,c.id)){g.cards.hand[1]=[c.id];try{r=D.perform({a:'playfx',as:1,i:0,p})}catch(e){r='!'+e.stack.split('\n').slice(0,2).join(' ')}if(!r||r[0]==='!')break}
if(r&&r[0]==='!'){ok(false,c.id+' '+r);continue}
if(r){if(process.env.WHY)console.log(c.id,r);none[c.id]=1;continue}
played[c.id]=1;ok(!R.st.err,'');if(R.st.err)console.log(c.id,R.st.err.stack.split('\n').slice(0,4).join(' '));if(tr){await wait(45);if(R.st.log.length<=log)ok(false,c.id+': its owner sees nothing when it is placed');continue}
if(!g.cfx||g.cfx.cid!==c.id)continue;if(!look(R.shows(g.cfx),c.id,m?'few units':'many units')&&!m&&!/backstab|assassinate/.test(c.id))ok(false,c.id+' has no scene here')}
// traps when they spring
if(!m)for(const c of w.RealmCards.get().cards.filter(c=>DECKS.includes(c.deck)&&R.trap(c.id))){back();G().ph=PH.indexOf('Move');G().ms='go';const sea=/iceberg|monster/.test(c.id),at=sea?B.S[0]:B.near[0],us=G().units.filter(u=>u.owner===2&&(sea?u.def==='warship':u.at===B.T));if(!us.length)continue;G().units=G().units.filter(u=>u.at!==at);us.forEach(u=>{u.at=at;u.mv={s:++G().mvseq,r:[B.T,at]};u.moved=true});
G().traps=[{id:G().nid++,t:R.trap(c.id),o:1,at,hid:true,dst:C[at].nb.find(n=>C[n].sea)}];let e='';try{if(c.id==='spark-volcanic-fumes')R.ignite(at,1,2);else R.trig(at,2,us)}catch(x){e=x.stack}ok(!e,'');if(e)console.log(c.id,e.split('\n').slice(0,3).join(' '));const n=R.st.log.length;D.api.render();await wait(45);ok(!R.st.err,'');if(R.st.err)console.log(c.id,R.st.err.stack);if(R.st.log.length<=n)ok(false,c.id+': no scene when it springs')}
if(!m){// signs that stay
back();G().ph=PH.indexOf('Move');const f=G().fx=G().fx||{},t=[0,G().turn,0];Object.assign(f,{trench:t,walls:t,razor:t,dig:t,oil:t,rheat:t});G().units.forEach(u=>{if(u.owner===2&&u.def!=='castle')u.st={Frozen:{u:0}}});D.api.render();for(let i=0;i<30&&R.signs.want&&Object.keys(R.signs.sig).some(k=>R.signs.sig[k].todo);i++)await wait(20);
const S=()=>[...new Set([...w.document.querySelectorAll('.cssign')].map(e=>e.getAttribute('data-cs')))].sort().join();ok(/boiling-oil/.test(S())&&/dig-in/.test(S())&&/frozen-gaze/.test(S())&&/razorwire/.test(S())&&/rising-heat/.test(S()),'signs lie on the groups: '+S());const made=R.signs.made;D.api.render();await wait(60);ok(R.signs.made===made,'and are not painted again when nothing changes');
G().turn++;G().units.forEach(u=>delete u.st);D.api.render();await wait(40);ok(!w.document.querySelector('.cssign'),'they go with the effect');
// secrets
back();G().fx=G().fx||{};R.note('smoke-shadow-step',1,B.Q,{to:B.cap,h:[2]});ok(G().fx.csl.length===1&&D.snapshot(2).G.fx.csl.length===0&&D.snapshot(1).G.fx.csl.length===1,'a hidden group that moves is only told to its own side');ok(!/"h":/.test(JSON.stringify(D.snapshot(1).G.fx.csl)),'and nobody is told whom it is hidden from');
G().fx.csl=[];const u=G().units.find(u=>u.at===B.Q&&u.def==='wizard');u.st={Primed:{u:0}};R.blaze();ok(G().fx.csl.length===1&&G().oa.ev.some(e=>e.cf==='l'+G().fx.csl[0].id),'the explosion of Blaze of Glory is one scene with its hits');
// a card played for real: one scene, over by itself, and the switch in the middle
back();G().cards.hand[1]=['spark-fireball'];G().gold[1]=99;G().ph=PH.indexOf('Move');let r='?';for(const p of picks(w,'spark-fireball')){r=D.perform({a:'playfx',as:1,i:0,p});if(!r)break}if(!r){R.play(G().cfx);await wait(80);ok(R.st.run.length===1,'one scene runs '+R.st.run.length);w.__s=1;const cb=()=>w.document.getElementById('set-cscn');D.api.helpOpen('settings');if(cb()){cb().click();await wait(80);ok(!R.on()&&!R.st.run.length,'switched off: it stops at once');ok(!w.document.querySelector('.cssign'),'no signs either');cb().click();ok(R.on(),'on again')}}else ok(false,'Fireball: '+r)}
w.close()}
const n=Object.keys(played).length;ok(n>=70,n+' cards played, '+drawn+' scenes drawn in '+(Date.now()-t0)+' ms; not playable here: '+Object.keys(none).filter(k=>!played[k]).join());
const o=await page({enh:true});ok(!o.RealmCardScenes.on(),'the other tests keep the old effects');o.close();
ok(!errs.filter(e=>!/Not impl/.test(e)).length,'no errors '+errs.filter(e=>!/Not impl/.test(e)).slice(0,2));
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
