// Request BV: draw and discard sounds per deck + the clips page shows both clips for each deck.
const {JSDOM}=require('jsdom');const fs=require('fs');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const S=w.RealmSound;
let nodes=0;const par=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}});
const node=()=>({connect(){},start(){nodes++},stop(){},frequency:par(),gain:par(),Q:par(),threshold:par(),knee:par(),ratio:par(),attack:par(),release:par()});
w.AudioContext=function(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination={};this.createGain=node;this.createOscillator=node;this.createBufferSource=node;this.createBiquadFilter=node;this.createDynamicsCompressor=node;this.createConvolver=node;this.createDelay=node;this.createWaveShaper=node;this.createBuffer=(c,n)=>({getChannelData:()=>new Float32Array(n)})};
S.setOn(true);
ok(typeof S.deck==='function','deck sound entry exists');
const run=(dk,k)=>{nodes=0;S.st.voice={};S.deck(dk,k);return nodes};
for(const dk of ['spark','sleet','smoke','stone','nature']){
 const a=run(dk,'draw'),b=run(dk,'disc');
 ok(a>0&&a<60,dk+' draw makes sound ('+a+' voices)');ok(b>0&&b<60,dk+' discard makes sound ('+b+' voices)');
 nodes=0;S.st.voice={};S.deck(dk,'draw');const first=nodes;S.deck(dk,'draw');ok(nodes===first,dk+' draw does not stack when played twice at once');
}
ok(run('none','draw')===0,'a deck without a recipe stays silent');
const page=fs.readFileSync(require('path').join(__dirname,'../docs/effect-clips.html'),'utf8');
ok(/deckClips/.test(page)&&/drawCardAnim/.test(page)&&/dcPlay/.test(page),'clips page has the draw and discard code');
ok(/"nature":\{/.test(page)&&/"stone":\{/.test(page),'clips page has a sample card per deck');
ok(errs.length===0,'no errors '+errs.slice(0,2));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
