// Request KS: every Spark card but Blaze of Glory is a short strike with a soft echo: over about 0.9 s after the hit
const {JSDOM}=require('jsdom');
const w=new JSDOM(require('./lib').html(process.argv[2]),{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{console.log(c?'ok':'FAIL',m);if(!c)fails++};
setTimeout(()=>{try{
let L=[];const P=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}});
const node=()=>({connect(x){return x},disconnect(){},gain:P(),frequency:P(),Q:P(),pan:P(),delayTime:P(),detune:P(),playbackRate:P(),start(t){this.t=t},stop(t){L.push([this.t,t])}});
w.AudioContext=function(){return{currentTime:0,sampleRate:44100,state:'running',destination:{},resume(){return Promise.resolve()},suspend(){return Promise.resolve()},createGain:node,createOscillator:node,createBiquadFilter:node,createBufferSource:node,createConvolver:node,createWaveShaper:node,createDelay:node,createStereoPanner:node,createDynamicsCompressor:()=>Object.assign(node(),{threshold:P(),knee:P(),ratio:P(),attack:P(),release:P()}),createBuffer:(c,n)=>({getChannelData:()=>new Float32Array(n)})}};
const S=w.RealmSound,Q=w.RealmSoundCues.cue;S.setOn(true);
const run=(id,t)=>{L=[];S.st.voice={};S.play(id,t,{n:3});const a=Math.min(...L.map(x=>x[0])),b=Math.max(...L.map(x=>x[1]));return[a*1000|0,b*1000|0,L.length]};
const ids=Object.keys(S.reg).filter(i=>/^spark-/.test(i)&&!/blaze/.test(i));ok(ids.length===14,'14 Spark cards besides Blaze of Glory: '+ids.length);
const lead=run(ids[0],1)[0];
ids.forEach(id=>{const r=[1,2,3].map(t=>run(id,t)),hit=Q[id+'|1'][0][1];ok(r.every(x=>x[2]>1&&x[1]-hit>=600&&x[1]-hit<=1150&&x[1]-x[0]<=1950),id+' hit '+hit+' ms, sound '+r.map(x=>x[0]+' to '+x[1]).join(' / '))});
const b=run('spark-blaze-of-glory#boom',3);ok(b[1]-b[0]>5000,'the boom of Blaze of Glory keeps its long end ('+(b[1]-b[0])+' ms)');
}catch(e){fails++;console.log('FAIL',e.stack)}console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)},900);
