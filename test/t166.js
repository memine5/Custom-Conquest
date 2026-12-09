// Request CD: battle and dice sounds (recipes, unit families, arena hooks, switches, reduced motion).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.Element.prototype.animate=function(){return {cancel(){},finish(){},finished:Promise.resolve()}};
w.HTMLCanvasElement.prototype.getContext=function(){return new Proxy({}, {get:(t,k)=>k in t?t[k]:(k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{}),set:(t,k,v)=>{t[k]=v;return true}})};
let nodes=0;const par=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}});
const node=()=>({connect(){},start(){nodes++},stop(){},frequency:par(),gain:par(),Q:par(),threshold:par(),knee:par(),ratio:par(),attack:par(),release:par()});
w.AudioContext=function(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination={};this.createGain=node;this.createOscillator=node;this.createBufferSource=node;this.createBiquadFilter=node;this.createDynamicsCompressor=node;this.createConvolver=node;this.createDelay=node;this.createWaveShaper=node;this.createBuffer=(c,n)=>({getChannelData:()=>new Float32Array(n)})};
const S=w.RealmSound,R=w.RealmSettings,B=w.RealmBattleSound;
ok(!!S&&!!B&&typeof S.bt==='function','battle sound module exists');
w.document.getElementById('m-sand').click();
w.document.dispatchEvent(new w.Event('pointerdown'));
const D=w.RealmDebug(),G=D.G,cells=D.cells,api=D.api,d=w.document;
const run=(key,...a)=>{nodes=0;S.st.voice={};S.bt(key,...a);return nodes};
// recipes
const keys=['open','die','retreatWin','retreatFail','menu','dungeon'];
for(const k of keys)ok(run(k)>0&&run(k)<60,k+' makes sound ('+run(k)+' voices)');
ok(run('dice',2,6,750,0)>0,'dice rattle');
ok(run('dice',12,6,750,0)>run('dice',2,6,750,0),'more dice = a longer rattle (more clicks)');
ok(run('dice',4,6,750,4)>run('dice',4,6,750,0),'hits add clinks');
ok(run('dice',4,6,750,9)===run('dice',4,6,750,4),'at most 4 clinks');
ok(run('dice',3,6,0,0)>0,'no flip time still lands');
ok(run('retreatRoll',800)>0,'retreat roll rattles');
ok(run('castle','new',1400)>run('castle','other',1400),'the new owner gets the fanfare, bystanders a tick');
ok(run('castle','old',1400)>0,'old owner gets the sour note');
ok(run('summary',true)>0&&run('summary',false)>0,'summary win and lose');
ok(run('summary',null)>0,'summary rustle for nobody');
ok(run('die',true)>run('die',false),'big units rumble');
// families
const ids=w.RealmRoster().map(u=>u.id);
const fams=new Set(ids.map(i=>B.family(i)));
ok(!fams.has('plain'),'every roster unit has a family ('+[...fams].join(',')+')');
ok(fams.size===8,'8 families ('+fams.size+')');
ok(B.family('nonsense')==='plain','unknown unit = plain thud');
const famN=['blade','magic','siege','beast','dragon','storm','ship','air','plain'].map(f=>run('attack',f,1,400,false));
ok(famN.every(n=>n>0),'every family makes sound ('+famN+')');
ok(new Set(famN.slice(0,8)).size>=3,'families sound different (voice counts '+famN+')');
ok(run('attack','blade',2,400,false)===run('attack','blade',1,400,false)||run('attack','blade',2,400,false)>=run('attack','blade',1,400,false),'heavier hit is at least as full');
ok(run('attack','blade',1,400,true)>run('attack','blade',1,400,false),'elites add a heavier thud');
ok(run('attack','blade',1,400,false)===(run('attack','blade',1,400,false)),'stable');
// no stacking: two attacks in 150 ms are one voice
nodes=0;S.st.voice={};S.bt('attack','blade',1,300,false);const one=nodes;S.bt('attack','blade',1,300,false);ok(nodes===one,'two attacks at once do not stack');
// hooks in a real arena
api.showScreen('game');
G.units=G.units.filter(u=>u.owner===9||u.def==='castle');G.traps=[];
const X=cells.map((c,i)=>i).filter(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap&&!G.units.some(u=>u.at===n))[3];
const add=(def,at,o,hp)=>{const u={id:G.nid++,def,owner:o,at,hp:hp||3,left:3};G.units.push(u);return u};
add('foot',X,1);for(let i=0;i<8;i++)add('foot',X,2);
G.ph=w.RealmSim().PH.indexOf('Combat');G.turn=1;
const b={at:X,att:{1:1},round:0,log:[],done:false,sides:[1,2],remote:{},assist:{}};G.battles=[b];
const log=[];
const dispatch=w.RealmSound;const orig=S.bt;
// count which battle sound kinds play through btSound by spying on voices keys
const seen=[];const sp=new Proxy({},{set(t,k,v){seen.push(k);t[k]=v;return true}});S.st.voice=sp;
api.fightRound(b);api.render();await sleep(1000);
ok(seen.includes('bt-open'),'the arena opening plays the war drum');
w.RealmArena.state().play=true;
B.rolls(X,[{ao:1,ad:'foot',s:6,v:6,hit:1},{ao:1,ad:'foot',s:6,v:2,hit:0},{ao:2,ad:'foot',s:6,v:5,hit:0}],0);
ok(seen.includes('bt-dice'),'rolling dice plays the rattle');
B.hit({ao:1,ad:'foot',to:2,td:'foot',a:1},1);
ok(seen.includes('bt-atk'),'an attack plays its swing and hit');
B.die({g:{animate(){},parentNode:null},e:{k:'2|foot',d:'foot',el:false}},1);
ok(seen.includes('bt-die'),'a death plays the pop');
const cnt=k=>seen.filter(x=>x===k).length;
ok(cnt('bt-open')===1,'the drum plays once');
// switches
R.st.kinds.battle=false;seen.length=0;S.st.voice=new Proxy({},{set(t,k,v){seen.push(k);t[k]=v;return true}});
B.hit({ao:1,ad:'foot',to:2,td:'foot',a:1},1);await sleep(50);
ok(seen.length===0,'Battle sounds switched off = silent');R.st.kinds.battle=true;
S.setOn(false);R.st.on=false;B.hit({ao:1,ad:'foot',to:2,td:'foot',a:1},1);await sleep(50);ok(seen.length===0,'Sound off = silent');R.st.on=true;S.setOn(true);
// plain hit when the attacker has no animation, also under reduced motion
seen.length=0;S.st.voice=new Proxy({},{set(t,k,v){seen.push(k);t[k]=v;return true}});
B.hit({ao:1,ad:'nonexistent',to:2,td:'foot',a:1},1);await sleep(50);ok(seen.includes('bt-atk'),'a unit without an animation still gets a plain hit');
w.matchMedia=()=>({matches:true,addListener(){},removeListener(){},addEventListener(){}});
seen.length=0;S.st.voice=new Proxy({},{set(t,k,v){seen.push(k);t[k]=v;return true}});B.hit({ao:1,ad:'foot',to:2,td:'foot',a:1},1);await sleep(50);ok(seen.includes('bt-atk'),'reduced motion still plays');
// retreat, castle, dungeon, summary, menu
seen.length=0;S.st.voice=new Proxy({},{set(t,k,v){seen.push(k);t[k]=v;return true}});
try{B.retreat(b,{o:1,eo:[2],to:X,r1:5,f1:2,r2:3,f2:1,rr:0,caught:0,n:1},()=>{})}catch(e){}
await sleep(1100);ok(seen.includes('bt-retreat'),'retreat roll and result play');
try{B.castle(X,{o:2,n:1},()=>{})}catch(e){}ok(seen.includes('bt-castle'),'castle capture plays');
try{B.dungeon({at:X,k:1,gold:5},()=>{})}catch(e){}ok(seen.includes('bt-dungeon'),'dungeon reward plays');
try{B.sum(b,{win:1,wins:[1],all:[1,2]},()=>{})}catch(e){}ok(seen.includes('bt-sum'),'summary bar plays');
ok(errs.length===0,'no errors '+errs.slice(0,2));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
