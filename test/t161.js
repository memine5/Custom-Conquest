// Request BY: Momentum + Blood effects per size + sounds (+ draw/discard sounds, clips page tabs).
const {JSDOM}=require('jsdom');const fs=require('fs');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.Element.prototype.animate=function(){return {cancel(){},finished:Promise.resolve()}};
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=w.RealmSparkPolish,S=w.RealmSound,T=w.RealmFxTier,MP=w.RealmMomentumPolish,BP=w.RealmBloodPolish;
const LIB=w.RealmSpark.LIB;const FXT0=w.RealmFxTier;
const land=C.map((c,i)=>i).filter(i=>!C[i].sea&&!C[i].dungeon).slice(0,6);
const mc=LIB.cards.filter(c=>c.deck==='momentum').map(c=>c.id),bc=LIB.cards.filter(c=>c.deck==='blood').map(c=>c.id);
ok(mc.length>=14,'Momentum cards: '+mc.length);ok(bc.length>=13,'Blood cards: '+bc.length);
const svg=w.document.getElementById('map');
const an=(e,kf,o)=>{};
const pic=(id,t)=>{const g=w.document.createElementNS('http://www.w3.org/2000/svg','g');svg.appendChild(g);T.setT(t);let err=null;try{MP.picts[id](g,100,100,an)}catch(e){err=e.message}T.setT(0);if(err)errs.push(id+' '+err);const n=g.querySelectorAll('*').length;g.remove();return n};
for(const id of mc){const n=[1,2,3].map(t=>pic(id,t));ok(n[0]>0&&n[2]>=n[1]&&n[1]>=n[0],id+' draws and does not shrink: '+n)}
const ex=(t)=>{const g=w.document.createElementNS('http://www.w3.org/2000/svg','g');svg.appendChild(g);let err=null;try{BP.extras(g,[100,100],t)}catch(e){err=e.message}if(err)errs.push('blood '+err);const n=g.querySelectorAll('*').length;g.remove();return n};
const bn=[1,2,3].map(ex);ok(bn[0]===0&&bn[1]>0&&bn[2]>bn[1],'Blood layers: Small none, Medium adds, Big adds more: '+bn);
ok(T.tier('momentum-bullet-time',{},'play')===3&&T.tier('momentum-sprint',{},'play')===2,'Bullet Time Big, Sprint Medium');
ok(P.plays('blood-offering').join()==='1','Offering is Small');
let nodes=0;const par=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}});
const node=()=>({connect(){},start(){nodes++},stop(){},frequency:par(),gain:par(),Q:par(),threshold:par(),knee:par(),ratio:par(),attack:par(),release:par()});
w.AudioContext=function(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination={};this.createGain=node;this.createOscillator=node;this.createBufferSource=node;this.createBiquadFilter=node;this.createDynamicsCompressor=node;this.createWaveShaper=node;this.createConvolver=node;this.createDelay=node;this.createBuffer=(c,n)=>({getChannelData:()=>new Float32Array(n)});this.resume=()=>{}};
S.setOn(true);
const run=(id,t,n)=>{nodes=0;S.st.voice={};S.play(id,t,{n});return nodes};
for(const id of mc.concat(bc)){const m=run(id,2,3);ok(m>0&&m<120,id+' makes sound ('+m+' voices)')}
ok(run('blood-offering',3,1)>run('blood-offering',1,1),'Big Blood sound has more layers than Small');
ok(run('momentum-sprint',3,1)>run('momentum-sprint',1,1),'Big Momentum sound has more layers than Small');
const dr=(dk,k)=>{nodes=0;S.st.voice={};S.deck(dk,k);return nodes};
for(const dk of ['momentum','blood']){const a=dr(dk,'draw'),b=dr(dk,'disc');ok(a>0&&a<60,dk+' draw sound ('+a+')');ok(b>0&&b<60,dk+' discard sound ('+b+')');
 nodes=0;S.st.voice={};S.deck(dk,'draw');const f=nodes;S.deck(dk,'draw');ok(nodes===f,dk+' draw does not stack')}
const page=fs.readFileSync(require('path').join(__dirname,'../docs/effect-clips.html'),'utf8');
ok(/"momentum":\{/.test(page)&&/"blood":\{/.test(page),'clips page has Momentum and Blood tabs');
ok(errs.length===0,'no errors '+errs.slice(0,3));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
