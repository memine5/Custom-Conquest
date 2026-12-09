// Request BS: Smoke effects per size + Smoke sounds; every player hears every sound.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.Element.prototype.animate=function(){return {cancel(){},finished:Promise.resolve()}};
w.document.getElementById('m-sand').click();const F=w.RealmFx,T=w.RealmFxTier,P=w.RealmSparkPolish,S=w.RealmSound;
const NS='http://www.w3.org/2000/svg';
const ids=['shroud-of-night','smoke-bomb','creeping-shadow','smoke-trail','choking-smoke','shadow-walk','night-wind','vanish','shadow-step','shadow-leap','backstab','assassinate','cloak-of-shadows','watching-eyes','jumpscare','thieves-cut','twin-shadows'].map(x=>'smoke-'+x);
for(const id of ids){
 const plays=P.plays(id);ok(plays.length>=1,id+' plays sizes '+plays);
 const counts=plays.map(t=>{T.setT(t);const g=w.document.createElementNS(NS,'g');w.document.body.appendChild(g);let err=null;
  try{F.fxCardBurst(g,60,60,(e,kf,o)=>{},id,{at:[0,1,2],cid:id,k:1},0)}catch(e){err=e.message}T.setT(0);if(err)errs.push(id+' '+err);return g.querySelectorAll('*').length});
 ok(counts.every((n,i)=>n>0&&(i===0||n>=counts[i-1])),id+' draws and does not shrink with the tier: '+counts);
}
ok(P.plays('smoke-shroud-of-night').join()==='1,2,3','Shroud of Night scales with the region');
ok(P.plays('smoke-backstab').join()==='1,2','Backstab = Small cast + Medium strike');
ok(P.plays('smoke-watching-eyes').join()==='2','Watching Eyes plays Medium');
ok(P.plays('smoke-choking-smoke').join()==='1,3','Choking Smoke = Small tick + Big on play');
ok(w.RealmSmokePolish&&Object.keys(w.RealmSmokePolish.wrapped).length===17,'17 Smoke pictures reworked');
// sounds
let nodes=0;const par=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}});
const node=()=>({connect(){},start(){nodes++},stop(){},frequency:par(),gain:par(),Q:par(),threshold:par(),knee:par(),ratio:par(),attack:par(),release:par()});
w.AudioContext=function(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination={};this.createGain=node;this.createOscillator=node;this.createBufferSource=node;this.createBiquadFilter=node;this.createDynamicsCompressor=node;this.createConvolver=node;this.createDelay=node;this.createWaveShaper=node;this.createBuffer=(c,n)=>({getChannelData:()=>new Float32Array(n)})};
S.setOn(true);
const run=(id,t,n,who)=>{nodes=0;S.st.voice={};S.play(id,t,{n,who});return nodes};
for(const id of ids){const m=run(id,2,3,'mine');ok(m>0&&m<80,id+' makes sound ('+m+' voices)')}
ok(run('smoke-shroud-of-night',3,12)>=run('smoke-shroud-of-night',1,1),'Big Shroud has at least the layers of Small');
ok(run('smoke-backstab',2,1)>run('smoke-backstab',1,1),'the Backstab strike sounds fuller than the cast');
ok(run('smoke-vanish',2,3,'far')>0,'an enemy Smoke effect far from you still plays (everyone hears every sound)');
ok(run('smoke-jumpscare',2,1)>0,'Jumpscare has its sting');
const runP=(id,o)=>{nodes=0;S.st.voice={};S.play(id,2,o);return nodes};
ok(runP('smoke-jumpscare',{mine:false})===0,'a secret card is silent for other players');
ok(runP('smoke-jumpscare',{mine:true})>0,'a secret card still sounds for its owner');
ok(runP('smoke-watching-eyes',{mine:false,place:true})===0,'a hidden trap being placed is silent for other players');
ok(runP('smoke-watching-eyes',{mine:false})>0,'a trap going off is heard by everyone');
ok(errs.length===0,'no errors '+errs.slice(0,2));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
