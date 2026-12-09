// Request BR: Salt effects per size + Salt sounds.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.Element.prototype.animate=function(){return {cancel(){},finished:Promise.resolve()}};
w.document.getElementById('m-sand').click();const F=w.RealmFx,T=w.RealmFxTier,P=w.RealmSparkPolish,S=w.RealmSound;
const NS='http://www.w3.org/2000/svg';
const ids=['abyssal-aid','deep-ones-landing','tsunami','tentacle-snare','frozen-gaze','whispering-blizzard','iceberg','gift-of-the-deep','trawl','spreading-madness','siren-song','delirium','drowned-dominion','sea-monster','abyssal-ascension'].map(i=>'sleet-'+i);
for(const id of ids){
 const plays=P.plays(id);ok(plays.length>=1,id+' plays sizes '+plays);
 const counts=plays.map(t=>{T.setT(t);const g=w.document.createElementNS(NS,'g');w.document.body.appendChild(g);let err=null;
  try{F.fxCardBurst(g,60,60,(e,kf,o)=>{},id,{at:[0,1,2],cid:id,k:1},0)}catch(e){err=e.message}T.setT(0);if(err)errs.push(id+' '+err);return g.querySelectorAll('*').length});
 ok(counts.every((n,i)=>n>0&&(i===0||n>=counts[i-1])),id+' draws and does not shrink with the tier: '+counts);
}
ok(P.plays('sleet-tsunami').join()==='1,2,3','Tsunami scales with the spaces');
ok(P.plays('sleet-siren-song').join()==='1','Siren Song plays only Small');
ok(w.RealmSaltPolish&&Object.keys(w.RealmSaltPolish.wrapped).length===15,'15 Salt pictures reworked');
// sounds
let nodes=0;const par=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}});
const node=()=>({connect(){},start(){nodes++},stop(){},frequency:par(),gain:par(),Q:par(),threshold:par(),knee:par(),ratio:par(),attack:par(),release:par()});
w.AudioContext=function(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination={};this.createGain=node;this.createOscillator=node;this.createBufferSource=node;this.createBiquadFilter=node;this.createDynamicsCompressor=node;this.createConvolver=node;this.createDelay=node;this.createWaveShaper=node;this.createBuffer=(c,n)=>({getChannelData:()=>new Float32Array(n)})};
S.setOn(true);
const run=(id,t,n,who)=>{nodes=0;S.st.voice={};S.play(id,t,{n,who});return nodes};
for(const id of ids.concat(['sleet-abyssal-ascension#2','sleet-abyssal-ascension#3','sleet-abyssal-ascension#4'])){const m=run(id,2,3,'mine');ok(m>0&&m<80,id+' makes sound ('+m+' voices)')}
ok(run('sleet-tsunami',3,12)>=run('sleet-tsunami',1,1),'Big Tsunami has at least the layers of Small');
ok(run('sleet-tsunami',2,3,'far')>0,'an enemy Salt effect far from you still plays (everyone hears every sound)');
ok(errs.length===0,'no errors '+errs.slice(0,2));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
