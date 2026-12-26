// Request CE: recruit animations for every unit + moves and units sounds.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.Element.prototype.animate=function(){return {cancel(){},finish(){},finished:Promise.resolve()}};
let nodes=0;const par=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}});
const node=()=>({connect(){},start(){nodes++},stop(){},frequency:par(),gain:par(),Q:par(),threshold:par(),knee:par(),ratio:par(),attack:par(),release:par()});
w.AudioContext=function(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination={};this.createGain=node;this.createOscillator=node;this.createBufferSource=node;this.createBiquadFilter=node;this.createDynamicsCompressor=node;this.createConvolver=node;this.createDelay=node;this.createWaveShaper=node;this.createBuffer=(c,n)=>({getChannelData:()=>new Float32Array(n)})};
const S=w.RealmSound,R=w.RealmSettings,RC=w.RealmRecruit,M=w.RealmMoveSound;
ok(!!RC&&!!M&&typeof S.mv==='function','recruit and move sound modules exist');
w.document.getElementById('m-sand').click();
w.document.dispatchEvent(new w.Event('pointerdown'));
const D=w.RealmDebug(),G=D.G,cells=D.cells,api=D.api,d=w.document;
// every roster unit has its own recruit picture
const ids=w.RealmRoster().map(u=>u.id);
ok(ids.every(i=>typeof RC.RCP[i]==='function'),'every roster unit has a recruit picture ('+ids.filter(i=>!RC.RCP[i])+' missing)');
ok(ids.every(i=>Array.isArray(RC.recipe(i))&&RC.recipe(i)[0].length>=3),'every roster unit has a token entrance');
const tr=Object.fromEntries(['foot','fighter','wizard','warship','monster','siege','storm','dragon','castle','fort','hydra','maelstrom','faceless'].map(i=>[i,RC.tier(i)]));
ok(tr.foot===0&&tr.fighter===0&&tr.wizard===0&&tr.warship===0&&tr.monster===1&&tr.siege===1&&tr.storm===1&&tr.dragon===2&&tr.castle===2&&tr.fort===2&&tr.hydra===3&&tr.maelstrom===3&&tr.faceless===3,'entrance tier follows the base cost: '+JSON.stringify(tr));
ok(RC.type('hydra')==='dragon'&&RC.type('maelstrom')==='storm'&&RC.type('archmage')==='wizard'&&RC.type('citadel')==='castle','elites use their base unit scene');
{const L=w.document.getElementById('pfxt')||w.document.querySelector('svg');const cnt={};ids.forEach(i=>{const g=w.document.createElementNS('http://www.w3.org/2000/svg','g');L.appendChild(g);let bad='';try{RC.scene(i,g,100,100,'#c33',1000)}catch(e){bad=e.message}cnt[i]=g.querySelectorAll('*').length;ok(!bad,'scene for '+i+' draws without errors '+bad);g.remove()});
ok(cnt.dragon>cnt.foot&&cnt.hydra>cnt.dragon&&cnt.maelstrom>cnt.storm&&cnt.citadel>cnt.fort,'higher tiers draw more layers: '+JSON.stringify(cnt));}
ok(!w.document.querySelector('.tokpop'),'no token pop class is used any more');
ok(RC.recipe('hydra')===RC.RCT.dragon&&RC.recipe('raider')===RC.RCT.fighter&&RC.recipe('airship')===RC.RCT.airship,'elites reuse their base unit entrance (airship has its own)');
const X=cells.findIndex(c=>!c.sea&&!c.dungeon);
const sigs={};const counts={};
for(const id of ids){const L=d.createElementNS('http://www.w3.org/2000/svg','g');d.getElementById('map').appendChild(L);
 const before=d.querySelectorAll('#map *').length;
 RC.play(id,1,cells[X].p[0],cells[X].p[1]);
 const g=d.getElementById('pfxt');const n=g?g.querySelectorAll('*').length:0;counts[id]=n;
 sigs[id]=g?[...g.querySelectorAll('*')].map(e=>e.tagName).join(','):'';
 if(g)g.innerHTML='';L.remove();}
ok(ids.every(i=>counts[i]>5),'every picture adds elements ('+ids.map(i=>i+':'+counts[i]).join(' ')+')');
ok(new Set(ids.map(i=>sigs[i])).size>=ids.length-4,'the pictures differ ('+new Set(ids.map(i=>sigs[i])).size+' different of '+ids.length+')');
ok(counts.faceless>counts.abherald,'bigger Abyssal forms draw more');
ok(counts.raider>8,'elites add a gold ring');
// buying queues one entry
G.sandbox=true;
const k=1;const castle=G.units.find(u=>u.def==='castle'&&u.owner===k);
const at=castle?castle.at:X;
G.gold[k]=500;G.ph=w.RealmSim().PH.indexOf('Recruit');
const n0=(G.fx&&G.fx.rcq||[]).length;
const err=api.perform?api.perform({a:'buy',def:'foot',at}):D.perform({a:'buy',def:'foot',at});
ok(!err,'a purchase goes through ('+err+')');
ok(((G.fx&&G.fx.rcq)||[]).length===n0+1,'buying queues exactly one recruit entry');
const e=G.fx.rcq[G.fx.rcq.length-1];ok(e.def==='foot'&&e.at===at&&e.o===k,'the entry has def, space and owner');
// render hook plays once
const pt=()=>{const g=d.getElementById('pfxt');return g?g.querySelectorAll('*').length:0};
RC.st.last=-1;RC.check();ok(pt()===0,'the first look is silent');
G.fx.rcq.push({id:G.nid++,at,def:'wizard',o:k});
const seen=[];const sp=new Proxy({},{set(t,kk,v){seen.push(kk);t[kk]=v;return true}});S.st.voice=sp;
RC.check();await sleep(300);
ok(pt()>=2,'a new entry draws its ground effect');
ok(seen.includes('mv-recruit'),'and plays the recruit sound');
const c1=pt();RC.check();await sleep(200);ok(pt()===c1,'the same entry is not played twice');
// reduced motion: no picture but sound
w.matchMedia=()=>({matches:true,addListener(){},removeListener(){},addEventListener(){}});
d.getElementById('pfxt')&&(d.getElementById('pfxt').innerHTML='');
G.fx.rcq.push({id:G.nid++,at,def:'dragon',o:k});S.st.voice=new Proxy({},{set(t,kk,v){seen.push(kk);t[kk]=v;return true}});seen.length=0;
RC.check();await sleep(300);ok(pt()===0,'reduced motion draws no picture');ok(seen.includes('mv-recruit'),'but the recruit sound still plays');
w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){}});
// the very first purchase of a game (no G.fx yet) is not swallowed as the first look
{d.getElementById('pfxt')&&(d.getElementById('pfxt').innerHTML='');const fx0=G.fx;G.fx=undefined;RC.st.last=-1;RC.check();
G.fx={rcq:[{id:G.nid++,at,def:'dragon',o:k}]};RC.check();await sleep(300);ok(pt()>=2,'the first purchase of a game still plays its entrance');G.fx=fx0;}

// sounds
const run=(key,...a)=>{nodes=0;S.st.voice={};S.mv(key,...a);return nodes};
for(const key of ['teleport','board','bad','select','flag'])ok(run(key)>0&&run(key)<40,key+' makes sound ('+run(key)+')');
const gl=['foot','horse','ship','fly'].map(x=>run('glide',x));ok(gl.every(n=>n>0)&&new Set(gl).size>=3,'glide kinds differ ('+gl+')');
ok(run('drop',true)>0&&run('drop',false)>0,'drop thuds');
const fams=['blade','magic','siege','beast','dragon','storm','ship','air','plain'].map(f=>run('recruit',f,false));
ok(fams.every(n=>n>0)&&new Set(fams.slice(0,8)).size>=3,'recruit families differ ('+fams+')');
ok(run('recruit','blade',true)>run('recruit','blade',false),'elites add a thud');
nodes=0;S.st.voice={};S.mv('glide','foot');const one=nodes;S.mv('glide','foot');ok(nodes===one,'no stacking');
// hooks: moves, refused, select
G.sandbox=true;
const u=G.units.find(x=>x.owner===k&&!x.dead&&x.def!=='castle');
const seen2=[];const p2=()=>{S.st.voice=new Proxy({},{set(t,kk,v){seen2.push(kk);t[kk]=v;return true}});seen2.length=0};
if(u){G.ph=w.RealmSim().PH.indexOf('Move');M.check();p2();
 const nb=cells[u.at].nb.find(n=>!cells[n].sea)||u.at;
 const ids2={};ids2[u.id]=1;
 const mm0=w.matchMedia;w.matchMedia=q=>({matches:/reduce/.test(q),addListener(){},addEventListener(){}});/* without animations the thud plays at once; otherwise it plays on landing (t287) */
 const r2=D.perform({a:'move',ids:ids2,to:nb});await sleep(50);w.matchMedia=mm0;
 ok(seen2.includes('mv-drop')||!!r2,'a move plays the drop thud (or is refused: '+r2+')');
 p2();const bad=D.perform({a:'move',ids:{999999:1},to:nb});await sleep(30);ok(!!bad?seen2.includes('mv-bad'):true,'a refused move buzzes');
}
p2();const bz=D.perform({a:'buy',def:'nonexistent',at});await sleep(30);ok(!!bz&&seen2.includes('mv-bad'),'a refused purchase buzzes');
R.st.kinds.move=false;p2();D.perform({a:'buy',def:'nonexistent',at});await sleep(30);ok(seen2.length===0,'Move sounds switched off = silent');R.st.kinds.move=true;
S.setOn(false);R.st.on=false;p2();D.perform({a:'buy',def:'nonexistent',at});await sleep(30);ok(seen2.length===0,'Sound off = silent');R.st.on=true;S.setOn(true);
ok(errs.length===0,'no errors '+errs.slice(0,2));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
