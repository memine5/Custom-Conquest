// Request CA: every card sound is re-timed to its picture (sound cues), clip audit tool, new Greed/Plague pictures.
const {JSDOM}=require('jsdom');const fs=require('fs');const path=require('path');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.Element.prototype.animate=function(){return {cancel(){},finished:Promise.resolve()}};
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,S=w.RealmSound,SC=w.RealmSoundCues;
const wp=SC.warp;
ok(wp([[100,300],[1000,2000]],0)===0&&wp([[100,300],[1000,2000]],100)===300,'warp: start of the first segment');
ok(Math.round(wp([[100,300],[1000,2000]],550))===1150,'warp: halfway between two anchors');
ok(wp([[100,300],[1000,2000]],1500)===2500,'warp: after the last anchor the speed stays 1');
ok(wp([],123)===123,'warp: no anchors = unchanged');
const cue=SC.cue,keys=Object.keys(cue);
ok(keys.length>100,'cue table has '+keys.length+' clips');
const LIB=w.RealmSpark.LIB,ids=new Set(LIB.cards.map(c=>c.id));
const bad=keys.filter(k=>!ids.has(k.split('|')[0])&&!S.reg[k.split('|')[0]]);ok(!bad.length,'every cue belongs to a card '+bad.slice(0,3));
ok(keys.every(k=>cue[k].every((a,i)=>isFinite(a[0])&&isFinite(a[1])&&(!i||(a[0]>cue[k][i-1][0]&&a[1]>cue[k][i-1][1])))),'anchors grow in both columns');
// a cue moves a recipe's voices
let nodes=0;const par=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}});
let starts=[];const node=()=>({connect(){},start(t){nodes++;starts.push(t||0)},stop(){},frequency:par(),gain:par(),Q:par(),threshold:par(),knee:par(),ratio:par(),attack:par(),release:par()});
w.AudioContext=function(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination={};this.createGain=node;this.createOscillator=node;this.createBufferSource=node;this.createBiquadFilter=node;this.createDynamicsCompressor=node;this.createWaveShaper=node;this.createConvolver=node;this.createDelay=node;this.createBuffer=(c,n)=>({getChannelData:()=>new Float32Array(n)});this.resume=()=>{}};
S.setOn(true);
const spy=(id,t)=>{starts=[];S.st.voice={};S.play(id,t,{n:1});return starts.slice()};
const id='greed-plunder';const saved=cue[id+'|2'];
w.__NOCUE=true;const plain=spy(id,2);w.__NOCUE=false;
cue[id+'|2']=[[0,1000]];const shifted=spy(id,2);
ok(plain.length&&shifted.length===plain.length,'same voices with and without a cue ('+plain.length+')');
ok(Math.min(...shifted)>=Math.min(...plain)+0.9,'a cue moves the first voice 1000 ms later');
cue[id+'|2']=[[0,0],[1000,500]];const sq=spy(id,2);
ok(Math.max(...sq)<Math.max(...plain),'a compressing cue shortens the sound');
if(saved)cue[id+'|2']=saved;else delete cue[id+'|2'];
// the sound kit's own functions are restored afterwards (no leftover wrapper)
const f0=w.sndTone;S.st.voice={};S.play(id,2,{n:1});ok(w.sndTone===f0,'sndTone is restored after a cued sound');
// new pictures
const svg=w.document.getElementById('map');
const ex=(f,cid,t)=>{const g=w.document.createElementNS('http://www.w3.org/2000/svg','g');svg.appendChild(g);let err=null;try{f(g,[100,100],cid,t)}catch(e){err=e.message}if(err)errs.push(err);const n=g.querySelectorAll('*').length;g.remove();return n};
for(const [nm,f,cid] of [['Truce',w.RealmGreedPolish.pic,'greed-truce'],['Black Market',w.RealmGreedPolish.pic,'greed-black-market'],['Rot',w.RealmUndeadPolish.pic,'undead-rot'],['Mounting Dread',w.RealmUndeadPolish.pic,'undead-mounting-dread']]){const n=[1,2,3].map(t=>ex(f,cid,t));ok(n.every(x=>x>5),nm+' draws its own picture at every size: '+n)}
ok(ex(w.RealmGreedPolish.pic,'greed-bribe',2)===0&&ex(w.RealmUndeadPolish.pic,'undead-wither',2)===0,'other cards are left alone by the new pictures');
// tools and page
const root=path.join(__dirname,'..');
ok(fs.existsSync(path.join(root,'scripts/clip-audit.js'))&&fs.existsSync(path.join(root,'scripts/make-sound-cues.js')),'audit and cue scripts exist');
const page=fs.readFileSync(path.join(root,'docs/effect-clips.html'),'utf8');
ok(/var MEAS=\{/.test(page)&&/window\.__NOLOOP/.test(page),'clips page times clips from the audit');
ok(errs.length===0,'no errors '+errs.slice(0,3));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
