// Request BZ: Greed + Plague/Undead effects per size + sounds (+ draw/discard sounds, clips page tabs).
const {JSDOM}=require('jsdom');const fs=require('fs');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.Element.prototype.animate=function(){return {cancel(){},finished:Promise.resolve()}};
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=w.RealmSparkPolish,S=w.RealmSound,T=w.RealmFxTier;
const LIB=w.RealmSpark.LIB;const FXT0=w.RealmFxTier;
const land=C.map((c,i)=>i).filter(i=>!C[i].sea&&!C[i].dungeon).slice(0,6);
const gc=LIB.cards.filter(c=>c.deck==='greed').map(c=>c.id),uc=LIB.cards.filter(c=>c.deck==='undead').map(c=>c.id);
ok(gc.length===16,'Greed cards: '+gc.length);ok(uc.length===16,'Undead cards: '+uc.length);
const svg=w.document.getElementById('map');
const ex=(f,t)=>{const g=w.document.createElementNS('http://www.w3.org/2000/svg','g');svg.appendChild(g);let err=null;try{f(g,[100,100],t)}catch(e){err=e.message}if(err)errs.push(err);const n=g.querySelectorAll('*').length;g.remove();return n};
for(const [nm,f] of [['Greed',w.RealmGreedPolish.extras],['Undead',w.RealmUndeadPolish.extras]]){const n=[1,2,3].map(t=>ex(f,t));ok(n[0]===0&&n[1]>0&&n[2]>n[1],nm+' layers: Small none, Medium adds, Big adds more: '+n)}
ok(T.tier('greed-truce',{},'play')===3&&T.tier('undead-famine',{},'play')===3,'Truce and Famine are Big');
let nodes=0;const par=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}});
const node=()=>({connect(){},start(){nodes++},stop(){},frequency:par(),gain:par(),Q:par(),threshold:par(),knee:par(),ratio:par(),attack:par(),release:par()});
w.AudioContext=function(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination={};this.createGain=node;this.createOscillator=node;this.createBufferSource=node;this.createBiquadFilter=node;this.createDynamicsCompressor=node;this.createWaveShaper=node;this.createConvolver=node;this.createDelay=node;this.createBuffer=(c,n)=>({getChannelData:()=>new Float32Array(n)});this.resume=()=>{}};
S.setOn(true);
const run=(id,t,n)=>{nodes=0;S.st.voice={};S.play(id,t,{n});return nodes};
for(const id of gc.concat(uc)){const m=run(id,2,3);ok(m>0&&m<120,id+' makes sound ('+m+' voices)')}
ok(run('greed-plunder',3,1)>run('greed-plunder',1,1),'Big Greed sound has more layers than Small');
ok(run('undead-rot',3,1)>run('undead-rot',1,1),'Big Undead sound has more layers than Small');
const dr=(dk,k)=>{nodes=0;S.st.voice={};S.deck(dk,k);return nodes};
for(const dk of ['greed','undead']){const a=dr(dk,'draw'),b=dr(dk,'disc');ok(a>0&&a<60,dk+' draw sound ('+a+')');ok(b>0&&b<60,dk+' discard sound ('+b+')');
 nodes=0;S.st.voice={};S.deck(dk,'draw');const f=nodes;S.deck(dk,'draw');ok(nodes===f,dk+' draw does not stack')}
const page=fs.readFileSync(require('path').join(__dirname,'../docs/effect-clips.html'),'utf8');
ok(/"greed":\{/.test(page)&&/"undead":\{/.test(page),'clips page has Greed and Plague tabs');
ok(errs.length===0,'no errors '+errs.slice(0,3));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
