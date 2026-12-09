// Request BQ: sound kit + Spark sounds (made in code). A stub AudioContext counts what gets scheduled.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
let nodes=0;const par=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){}});
const node=()=>({connect(){},start(){nodes++},stop(){},frequency:par(),gain:par(),Q:par(),threshold:par(),knee:par(),ratio:par(),attack:par(),release:par()});
w.AudioContext=function(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination={};this.createGain=node;this.createOscillator=node;this.createBufferSource=node;this.createBiquadFilter=node;this.createDynamicsCompressor=node;this.createConvolver=node;this.createDelay=node;this.createWaveShaper=node;this.createBuffer=(c,n)=>({getChannelData:()=>new Float32Array(n)})};
const S=w.RealmSound;const ids=Object.keys(S.reg);
ok(ids.length>=15,'a recipe for every Spark card (+ Blaze boom): '+ids.length);
const run=(id,t,n,who)=>{nodes=0;S.st.voice={};S.play(id,t,{n,who});return nodes};
ok(run('spark-ignite',1,1)===0,'nothing is scheduled while sound is off');
S.setOn(true);
for(const id of ids){const m=run(id,2,3,'mine');ok(m>0&&m<60,id+' makes sound ('+m+' voices)')}
const sm=run('spark-fireball',1,1),bg=run('spark-fireball',3,12);ok(bg>sm||bg===sm,'Big is not quieter in layers than Small');
ok(run('spark-ignite',2,1,'far')===0,'an enemy effect far from you is silent');
ok(run('spark-ignite',2,1,'near')>0,'an enemy effect on or next to you is heard');
ok(S.play('spark-wall-of-fire',2,{who:'far'})===null,'no lingering bed for a far enemy effect');
ok(S.play('spark-wall-of-fire',2,{who:'near'}).kind==='torch'&&S.play('spark-wall-of-fire',2,{who:'mine'}).kind==='torch','lingering blowtorch for yours and nearby enemy walls');
// no stacking: the same kind of sound twice at once is made once
nodes=0;S.st.voice={};S.play('spark-fireball',2,{n:2});const one=nodes;S.play('spark-fireball',2,{n:20});ok(nodes===one,'two fireballs at once do not add voices ('+one+' then '+nodes+')');
// beds are shared and counted
S.bedOn('crackle');S.bedOn('crackle');ok(Object.keys(S.st.beds).length===1&&S.st.beds.crackle.n===2,'two marks share one crackle bed');
S.bedOff('crackle');ok(!!S.st.beds.crackle,'bed stays while a mark remains');S.bedOff('crackle');ok(!S.st.beds.crackle,'bed stops with the last mark');
ok(errs.length===0,'no errors '+errs.slice(0,2));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
